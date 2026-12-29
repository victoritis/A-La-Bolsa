// Convierte las ilustraciones en imágenes. Se añade un contorno oscuro para que todas parezcan de la misma mano.
window.Dibujos = (() => {
  const BORDE = '<filter id="borde" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#4a3426"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  const pieza = i => `<g filter="url(#borde)">${ILUSTRACIONES[i].dibujo}</g>`;
  const hechas = {};
  const direccion = (id, contenido) => hechas[id] ??= URL.createObjectURL(new Blob(
    [`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-5 -5 138 138">${BORDE}${contenido()}</svg>`], { type: 'image/svg+xml' }));
  const recuadro = (fondo, src) => `<span class="dibujo f-${fondo}" aria-hidden="true"><img alt="" src="${src}"></span>`;

  // Ilustración propia del producto; si no, la genérica de su grupo; si no se reconoce, la de su sección.
  const de = (nombre, sec) => {
    const i = Catalogo.ilustracion(nombre);
    if (i) return recuadro(ILUSTRACIONES[i].fondo, direccion(i, () => pieza(i)));
    return generica(Catalogo.grupo(nombre) || Object.keys(SECCIONES[sec].grupos)[0]);
  };
  const generica = g => {
    const { fondo, partes } = GENERICAS[g];
    return recuadro(fondo, direccion('g-' + g, () => partes.map(([i, x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${pieza(i)}</g>`).join('')));
  };
  return { de, generica };
})();
