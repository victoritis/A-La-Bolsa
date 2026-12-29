{
const $ = id => document.getElementById(id);
const { normalizar, clave, seccion, coincide, alPeso, decimal, interpretar } = Catalogo;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const SECS = Object.keys(SECCIONES);
const icono = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PUNTOS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.500" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="12" cy="18.500" r="1.500"/></svg>';
const MAS = icono('M12 5v14M5 12h14'), OK = icono('M5 12.5l4.5 4.5L19 7.5'), LUPA = icono('M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13M16 16l4 4');

let filtro = 'Todos', deshacer = null, reloj;

const almacen = crearAlmacen({
  alCambiar: () => { pintar(); reabrir(); },
  // Si era algo para la cesta y ya no está en ella, vuelve a quedar preparado en «Añadir».
  alFallar: (id, x) => {
    const vuelve = x && enCesta(x) && !enCesta(almacen.items.get(id) || {});
    if (vuelve) { porConfirmar.set(clave(x.name), limpio(x)); recordarBorrador(); }
    avisar(vuelve ? 'No se ha podido guardar. Sigue en «Añadir», sin confirmar.' : 'No se ha podido guardar el cambio.');
  },
  alEstado: t => { $('msg').textContent = t; $('msg').hidden = !t; },
});
const guardar = almacen.guardar;
const porClave = () => new Map([...almacen.items].map(([id, x]) => [clave(x.name), [id, x]]));
const secDe = x => SECCIONES[x.sec] ? x.sec : SIN_SECCION;
const enCesta = x => x.st === 'need' || x.st === 'cart';
const cesta = () => [...almacen.items].filter(([, x]) => enCesta(x))
  .map(([id, x]) => [id, x, SECS.indexOf(secDe(x)), normalizar(x.name)])
  .sort((a, b) => a[2] - b[2] || (a[3] < b[3] ? -1 : +(a[3] > b[3])));

/* ---------- Cantidades: uds, litros y kilos, solo las que se indiquen ---------- */
const numero = n => String(n).replace('.', ',');
const cuanto = ({ uds, litros, kilos }) => [uds && `${numero(uds)} ${uds === 1 ? 'ud.' : 'uds.'}`, litros && `${numero(litros)} L`, kilos && `${numero(kilos)} kg`].filter(Boolean).join(' · ');
// Solo lo que se haya rellenado.
const limpio = ({ name, sec, uds, litros, kilos }) => Object.fromEntries(Object.entries({ name, sec, uds, litros, kilos }).filter(([, v]) => v));

// Fuera de la cesta, pero se recuerda para sugerirlo.
const fuera = (x, veces = 0) => ({ name: x.name, sec: secDe(x), st: 'out', n: (x.n || 0) + veces, t: x.t || 0 });

const productos = n => n === 1 ? '1 producto' : `${n} productos`;
// «Leche, Pan y Huevos»; si son más de seis, «Leche, Pan, Huevos, Arroz, Sal y 9 más».
const algunos = l => l.length > 6 ? l.slice(0, 5) : l;
const resto = l => l.length - algunos(l).length;
let enumerar;
const nombres = l => (enumerar ??= new Intl.ListFormat('es')).format([...algunos(l).map(x => x.name), ...resto(l) ? [`${resto(l)} más`] : []]);

/* ---------- Dibujo ---------- */
const dibujo = (nombre, sec) => { const { src, fondo } = Catalogo.imagen(nombre, sec); return `<img class="dibujo f-${fondo}" src="${src}" alt="">`; };
// No tocan la pantalla si no hay cambios.
const escritos = new Map();
const escribir = (id, html) => { if (escritos.get(id) !== html) { escritos.set(id, html); $(id).innerHTML = html; } };
const decir = (id, texto) => { if ($(id).textContent !== texto) $(id).textContent = texto; };
const atributo = (e, k, v) => { if (e.getAttribute(k) !== String(v)) e.setAttribute(k, v); };

/* ---------- Animaciones: breves, y ninguna si el móvil pide reducir el movimiento ---------- */
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const animar = (e, pasos, duration) => quieto.matches ? null : e?.animate(pasos, { duration, easing: 'cubic-bezier(.2, .8, .2, 1)' });
const botar = (e, ...pasos) => animar(e, { scale: [...pasos, 1] }, 260);
// Las tarjetas que se van se desvanecen, y las demás se deslizan hasta su nuevo sitio.
// Primero se mide todo y luego se mueve: a la vez, el navegador recolocaría la página con cada tarjeta.
function deslizar(caja, colocar) {
  if (quieto.matches || $('anadir').open) return colocar();
  const antes = [...caja.children].map(e => [e, e.getBoundingClientRect()]);
  for (const [e] of antes) e.viaje?.cancel();
  colocar();
  const marco = caja.parentNode.getBoundingClientRect(), seVe = r => r.bottom > 0 && r.top < innerHeight;
  const viajes = [], copias = [];
  for (const [e, a] of antes) {
    if (e.isConnected) {
      const b = e.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top;
      if ((x || y) && (seVe(a) || seVe(b))) viajes.push([e, `${x}px ${y}px`]);
    } else if (e.hecho && seVe(a)) {
      const copia = e.cloneNode(true);
      copia.inert = true;
      copia.style = `position: absolute; transition: none; opacity: 0; left: ${a.left - marco.left}px; top: ${a.top - marco.top}px; width: ${a.width}px; height: ${a.height}px`;
      copias.push(copia);
    }
  }
  caja.parentNode.append(...copias);
  for (const [e, desde] of viajes) e.viaje = animar(e, { translate: [desde, '0 0'] }, 280);
  for (const e of copias) animar(e, { opacity: [1, 0], scale: [1, 0.9] }, 200).onfinish = () => e.remove();
}

// Deja en la caja un elemento por producto y solo toca los que cambian: así se animan y no se pierde el foco ni una pulsación a medias.
const hechos = new Map(); // caja → clave → elemento
function pintarLista(caja, etiqueta, l, mover = (_, colocar) => colocar()) { // l: { k: clave, html, y si acaso clase y datos }
  if (!hechos.has(caja)) hechos.set(caja, new Map());
  const suyos = hechos.get(caja);
  const lista = l.map(({ k, html, clase, datos }) => {
    const e = suyos.get(k) || document.createElement(etiqueta);
    suyos.set(k, e);
    if (e.hecho !== html) e.innerHTML = e.hecho = html;
    if (clase) atributo(e, 'class', clase);
    for (const d in datos) atributo(e, `data-${d}`, datos[d]);
    return e;
  });
  if (caja.children.length !== lista.length || lista.some((e, i) => caja.children[i] !== e)) mover(caja, () => {
    const quedan = new Set(lista);
    for (const e of [...caja.children]) if (!quedan.has(e)) e.remove();
    lista.forEach((e, i) => { if (caja.children[i] !== e) caja.insertBefore(e, caja.children[i] || null); });
  });
  return lista;
}

const etiqueta = sec => sec === SIN_SECCION ? '' : `<span class="etiqueta s-${SECCIONES[sec].color}" aria-hidden="true">${SECCIONES[sec].corto || sec}</span>`;
// Tocar la tarjeta la selecciona; los puntos abren la ficha.
const tarjeta = ([id, x]) => ({
  k: id, clase: `tarjeta${marcado([id, x]) ? ' si' : ''}`,
  html: `<button class="elegir" role="checkbox" data-marcar="${esc(id)}"><span class="foto">${dibujo(x.name, secDe(x))}<i class="marca">${OK}</i></span>
  <span class="texto"><b>${esc(x.name)}</b>${cuanto(x) ? `<small>${esc(cuanto(x))}</small>` : ''}</span>${etiqueta(secDe(x))}</button>
  <button class="puntos" data-editar="${esc(id)}" aria-label="Editar ${esc(x.name)}">${PUNTOS}</button>`,
});

const visibles = l => l.filter(([, x]) => filtro === 'Todos' || secDe(x) === filtro);
const marcado = ([, x]) => x.st === 'cart';

// Repinta sin que quien usa teclado pierda el sitio.
const conFoco = pintar => {
  const [k, v] = Object.entries(document.activeElement?.dataset || {})[0] || [];
  pintar();
  if (k && document.activeElement?.dataset[k] !== v) document.querySelector(`[data-${k}="${CSS.escape(v)}"]`)?.focus({ preventScroll: true });
};
const pintar = () => { if (almacen.listo) conFoco(pintarCesta); };
function pintarCesta() {
  const l = cesta(), total = l.length, listos = l.filter(marcado).length;
  const presentes = SECS.filter(s => l.some(([, x]) => secDe(x) === s));
  if (!presentes.includes(filtro)) filtro = 'Todos';
  const aLaVista = visibles(l);

  $('estado').hidden = !total;
  decir('total', productos(total));
  $('faltan').hidden = !listos;
  decir('faltan', listos === total ? 'Todo listo' : `Faltan ${total - listos}`);
  $('count').hidden = !total;
  decir('count', 'Toca lo que vayas comprando');
  $('todos').hidden = !total;
  decir('todos', aLaVista.every(marcado) ? 'Quitar selección' : 'Seleccionar todo');
  $('filtros').hidden = presentes.length < 2;
  const secciones = ['Todos', ...presentes];
  pintarLista($('filtros'), 'button', secciones.map(s => ({ k: s, html: SECCIONES[s]?.corto || s, datos: { filtro: s } })))
    .forEach((e, i) => atributo(e, 'aria-pressed', secciones[i] === filtro));
  pintarLista($('list'), 'li', aLaVista.map(tarjeta), deslizar)
    .forEach((e, i) => atributo(e.firstElementChild, 'aria-checked', marcado(aLaVista[i])));
  $('empty').hidden = total > 0;
  $('abrir').disabled = false;
  // Lo que se dejó a medias en «Añadir» se ve en su botón.
  const n = porConfirmar.size;
  n ? $('abrir').dataset.n = n : delete $('abrir').dataset.n;
  $('abrir').ariaLabel = n ? `Añadir a la cesta: ${n} sin confirmar` : null;
  $('barra').className = listos ? 'con' : '';
  $('comprados').hidden = !listos;
  escribir('hechos', listos === 1 ? 'Marcar como comprado' : `Marcar ${listos} como comprados`);
  escribir('avance', `Llevas <b>${listos}</b> de ${total}`);
  for (const e of [$('relleno'), document.querySelector('header')]) e.style.setProperty('--hecho', total ? listos / total : 0);
  if ($('anadir').open) pintarOpciones(); else prepararAnadir();
}

// Salen de la cesta, tras confirmarlo.
async function comprar() {
  const l = cesta().filter(marcado), n = l.length, x = l.map(([, x]) => x);
  const r = await preguntar(x, n === 1 ? '¿Marcar como comprado?' : `¿Marcar ${n} productos como comprados?`, `${nombres(x)} ${n === 1 ? 'saldrá' : 'saldrán'} de la cesta.`, 'Confirmar');
  // Mientras se pregunta, otro móvil puede haber cambiado algo: solo cuenta lo que siga seleccionado.
  const comprados = l.map(([id]) => [id, almacen.items.get(id)]).filter(([, x]) => x?.st === 'cart');
  if (r !== 'si' || !comprados.length) return;
  comprados.forEach(([id, x]) => guardar(id, fuera(x, 1)));
  avisar(comprados.length === 1 ? '1 producto comprado' : `${comprados.length} productos comprados`, () => comprados.forEach(([id, x]) => guardar(id, x)));
}

function avisar(texto, alDeshacer) {
  clearTimeout(reloj);
  ($('anadir').open ? $('anadir') : document.body).append($('toast'));
  $('tt').textContent = texto;
  deshacer = alDeshacer || null;
  $('undo').hidden = !alDeshacer;
  $('toast').hidden = false;
  reloj = setTimeout(() => { $('toast').hidden = true; }, alDeshacer ? 7000 : 3500);
}

// Pide confirmación sobre unos productos. Devuelve 'si', 'no' o '' si se cierra sin elegir.
const preguntar = (l, titulo, texto, si, no = 'Cancelar') => new Promise(alCerrar => {
  const d = $('pregunta');
  $('pd').innerHTML = algunos(l).map(x => dibujo(x.name, secDe(x))).join('') + (resto(l) ? `<b>+${resto(l)}</b>` : '');
  [$('pt').textContent, $('px').textContent, $('psi').textContent, $('pno').textContent] = [titulo, texto, si, no];
  d.returnValue = '';
  d.onclose = () => { if (!d.open) alCerrar(d.returnValue); }; // el aviso de cierre llega algo después: puede haberse abierto otra vez
  d.showModal();
});

/* ---------- Apartado «Añadir»: se preparan varios productos y pasan juntos a la cesta ---------- */
const porConfirmar = new Map(); // clave → { name, sec, uds, litros, kilos }
const A_LA_VISTA = 30; // sugerencias de cada tipo; las demás salen al escribir
let historia = []; // claves de lo añadido otras veces, lo más reciente primero

// Lo que falta por confirmar se recuerda en el móvil, por si se cierra la página a medias.
try { for (const p of JSON.parse(localStorage.getItem('porConfirmar')) || []) if (p?.name) porConfirmar.set(clave(p.name), p); } catch {}
function recordarBorrador() {
  try { localStorage.setItem('porConfirmar', JSON.stringify([...porConfirmar.values()])); } catch {}
  recordar();
}

// Solo se sugiere lo que ya se ha añadido alguna vez: lo último o, al escribir, lo que coincida.
const pintarAnadir = () => conFoco(pintarOpciones);
function pintarOpciones() {
  const texto = $('nuevo').value, p = interpretar(texto), mios = porClave(), c = p && clave(p.name);
  const opcion = x => {
    const listo = porConfirmar.get(clave(x.name)), y = listo || x, ya = !listo && enCesta(x);
    const nota = cuanto(y) || (listo ? 'Añadido' : ya ? 'En la cesta' : '');
    return {
      k: clave(x.name), clase: `tarjeta${listo ? ' si' : ya ? ' ya' : ''}`, datos: { elegir: x.name },
      html: `${dibujo(y.name, secDe(y))}<span class="texto"><b>${esc(y.name)}</b>${nota ? `<small>${esc(nota)}</small>` : ''}</span><i class="marca">${listo || ya ? OK : MAS}</i>`,
    };
  };
  const grupo = (id, titulo, l) => {
    $(id).hidden = !l.length;
    if (l.length) $(id).firstElementChild.textContent = titulo;
    pintarLista($(id).lastElementChild, 'button', l.slice(0, A_LA_VISTA).map(opcion));
  };
  const estrenos = [...porConfirmar.values()].filter(x => !mios.has(clave(x.name))).reverse();
  const conocidos = [...estrenos, ...historia.map(c => mios.get(c)?.[1]).filter(Boolean)];
  if (p) {
    const mio = porConfirmar.get(c) || mios.get(c)?.[1];
    escribir('lupa', mio || Catalogo.grupo(p.name) ? dibujo(p.name, mio ? secDe(mio) : seccion(p.name)) : LUPA);
    const escrito = normalizar(p.name), otro = x => !normalizar(x.name).startsWith(escrito);
    grupo('ultimos', 'Añadidos antes', conocidos.filter(x => coincide(x.name, p.name)).sort((x, y) => otro(x) - otro(y)));
    grupo('puestos', '', []);
  } else {
    escribir('lupa', LUPA);
    grupo('ultimos', 'Últimos añadidos', conocidos.filter(x => !enCesta(x)));
    grupo('puestos', 'Ya en la cesta', conocidos.filter(enCesta));
  }
  $('nota').hidden = !($('ultimos').hidden && $('puestos').hidden);
  escribir('nota', p ? `<b>«${esc(p.name)}» es nuevo</b>Pulsa Añadir y la próxima vez saldrá aquí.` : '<b>Escribe el primer producto</b>Los que vayas añadiendo saldrán aquí la próxima vez.');
  $('poner').disabled = !p;
  $('borrar').hidden = !texto;
  const n = porConfirmar.size;
  $('contador').hidden = !n;
  if (!n) return;
  atributo($('confirmar'), 'data-n', n);
  decir('cuantos', n === 1 ? '1 producto añadido' : `${n} productos añadidos`);
  decir('cuales', nombres([...porConfirmar.values()].reverse()));
}
// Se deja listo de antemano, en un rato libre, para que se abra al instante.
function ordenarHistoria() {
  historia = [...porClave()].sort(([, [, a]], [, [, b]]) => (b.t || 0) - (a.t || 0) || (b.n || 0) - (a.n || 0)).map(([c]) => c);
}
let preparando = false;
function prepararAnadir() {
  if (preparando) return;
  preparando = true;
  (window.requestIdleCallback || setTimeout)(() => {
    preparando = false;
    nombres([{ name: 'a' }, { name: 'b' }]); // la primera enumeración es lenta
    if (!$('anadir').open) { ordenarHistoria(); pintarOpciones(); }
  });
}
function abrirAnadir() {
  $('toast').hidden = true;
  ordenarHistoria();
  pintarOpciones();
  $('anadir').showModal();
  $('nuevo').focus();
  recordar();
}
// Vacía el buscador y lo deja listo para el siguiente.
function siguiente(conTeclado) {
  $('nuevo').value = '';
  $('opciones').scrollTop = 0;
  pintarAnadir();
  if (conTeclado) $('nuevo').focus();
  recordar();
}
async function confirmar() {
  // Lo escrito sin pulsar «Añadir» no se descarta sin más: se pregunta.
  const escrito = interpretar($('nuevo').value), p = escrito && propuesta(escrito);
  if (p && JSON.stringify(p) !== JSON.stringify(porConfirmar.get(clave(p.name)))) {
    const r = await preguntar([p], `¿Añadir también «${p.name}»?`, 'Lo has escrito, pero no lo has añadido.', 'Añadir', 'No');
    if (!r) return;
    if (r === 'si') porConfirmar.set(clave(p.name), p);
  }
  const mios = porClave(), n = porConfirmar.size;
  const nuevos = [];
  let t = Date.now();
  for (const [c, p] of porConfirmar) {
    const [conocido, x] = mios.get(c) || [];
    let id = conocido || normalizar(p.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'p';
    if (!conocido && almacen.items.has(id)) id += '-' + Math.random().toString(36).slice(2, 8);
    guardar(id, { ...limpio(p), st: 'need', n: x?.n || 0, t: t++ });
    nuevos.push(id);
  }
  porConfirmar.clear();
  filtro = 'Todos';
  cerrarAnadir();
  scrollTo(0, 0);
  // Un halo que se apaga enseña dónde ha quedado cada uno.
  for (const id of nuevos) {
    const e = hechos.get($('list')).get(id);
    e.toggleAttribute('nueva', true);
    setTimeout(() => e.removeAttribute('nueva'), 1600);
  }
  avisar(`${productos(n)} más en la cesta`);
}
// El móvil también puede cerrarlo por su cuenta, al volver atrás dos veces seguidas: no se pierde lo preparado.
$('anadir').onclose = () => { if (!$('anadir').open) { $('nuevo').value = ''; pintar(); recordar(); } };
function cerrarAnadir() {
  $('nuevo').value = '';
  $('anadir').close();
  soltarFoco();
  recordarBorrador();
  pintar();
}
async function volver() {
  const n = porConfirmar.size;
  const l = [...porConfirmar.values()];
  const r = n ? await preguntar(l, `¿Añadir ${n === 1 ? 'el producto' : `los ${n} productos`} a la cesta?`, `Sin confirmar: ${nombres(l)}.`, 'Añadir', 'Descartar') : 'no';
  if (r === 'si') confirmar();
  if (r === 'no') { porConfirmar.clear(); cerrarAnadir(); }
}

/* ---------- Ficha: cantidad, nombre y sección de un producto ---------- */
let ficha = null; // { modo: 'anadir' | 'editar', id, x: el producto al abrirla, de: su clave, auto: la sección sigue al nombre }
const CAMPOS = ['fn', 'fs', 'fu', 'fm'];
const leer = id => { const n = parseFloat(decimal($(id).value, id === 'fu')); return n > 0 ? Math.round(n * 1000) / 1000 : undefined; };
const poner = (id, n) => { $(id).value = n > 0 ? numero(Math.round(n * 1000) / 1000) : ''; };
// Botón de la izquierda: qué más se puede hacer con el producto.
const extra = () => {
  const { modo, id, de } = ficha, [suyo, x] = id ? [id, almacen.items.get(id)] : porClave().get(de) || [];
  if (modo === 'editar') return ['Quitar de la cesta', () => { if (x) { guardar(id, fuera(x)); avisar(`Fuera de la cesta: ${x.name}`, () => guardar(id, x)); } }];
  if (porConfirmar.has(de)) return ['Quitar', () => { porConfirmar.delete(de); recordarBorrador(); }];
  if (x?.st === 'out') return ['No sugerir más', () => { guardar(suyo, null); avisar(`Ya no se sugerirá: ${x.name}`, () => guardar(suyo, x)); }];
  return ['Cancelar', () => {}];
};
function abrirFicha(modo, x, id) {
  // El teclado solo sale si ya estaba abierto: quien va tocando sugerencias usa los botones.
  ficha = { modo, id, x, de: clave(x.name), teclado: document.activeElement === $('nuevo') };
  const { uds, litros, kilos } = x;
  $('fn').value = x.name;
  $('fn').setCustomValidity('');
  // Lo que ya está en la cesta se renombra desde ella: aquí se haría otro producto.
  $('fn').readOnly = modo === 'anadir' && enCesta(porClave().get(ficha.de)?.[1] || {});
  $('fs').value = secDe(x);
  ficha.auto = $('fs').value === seccion(x.name);
  poner('fu', uds);
  poner('fm', litros || kilos);
  $(kilos || (!litros && alPeso(x.name)) ? 'kilos' : 'litros').checked = true;
  $('fq').textContent = extra()[0];
  $('fok').textContent = modo === 'anadir' ? 'OK' : 'Guardar';
  pintarFicha();
  $('ficha').showModal();
  $(ficha.teclado ? 'fu' : 'ficha').focus();
  recordar();
}
function pintarFicha() {
  const sec = $('fs').value;
  escribir('fd', dibujo($('fn').value || '?', sec));
  $('fe').className = `etiqueta s-${SECCIONES[sec].color}`;
  $('fe').firstElementChild.textContent = sec === SIN_SECCION ? 'Sin sección' : sec;
  for (const b of document.querySelectorAll('#ficha [data-paso^="-"]')) b.disabled = !leer(b.dataset.campo);
  $('fm').ariaLabel = $('kilos').checked ? 'Kilos' : 'Litros';
}
// Desde «Añadir»: lo escrito o una sugerencia. Si ya está preparado o en la cesta, sale con lo que tenga; la cantidad escrita manda.
function propuesta({ name, ...cantidad }) {
  const c = clave(name), mio = porClave().get(c)?.[1] || { name }, sec = secDe(mio);
  const x = porConfirmar.get(c) || { ...mio, sec: sec === SIN_SECCION ? seccion(mio.name) : sec }; // puede que ahora se reconozca
  if (cantidad.litros || cantidad.kilos) cantidad = { litros: 0, kilos: 0, ...cantidad };
  return limpio({ ...x, ...cantidad });
}
const elegir = escrito => abrirFicha('anadir', propuesta(escrito));
$('ff').onsubmit = e => {
  e.preventDefault();
  const name = $('fn').value.trim(), { modo, id, de, teclado } = ficha, c = clave(name), [otro, igual] = c !== de && porClave().get(c) || [];
  if (!name) return;
  const preparado = modo === 'anadir' && c !== de && porConfirmar.get(c);
  const repetido = preparado ? `${preparado.name} ya está añadido` : igual && enCesta(igual) ? `${igual.name} ya está en la cesta` : '';
  if (repetido) {
    $('fn').setCustomValidity(repetido);
    return $('fn').reportValidity();
  }
  const p = limpio({ name, sec: $('fs').value, uds: leer('fu'), [$('kilos').checked ? 'kilos' : 'litros']: leer('fm') });
  if (modo === 'anadir') {
    porConfirmar.delete(de);
    porConfirmar.set(c, p);
    recordarBorrador();
    $('ficha').close();
    siguiente(teclado);
    botar(document.querySelector(`[data-elegir="${CSS.escape(name)}"] .marca`), 0.6, 1.2);
    botar($('confirmar'), 1, 1.06);
    return;
  }
  // Si otro móvil lo ha borrado entretanto, vale lo que se ha editado aquí.
  const x = almacen.items.get(id) || ficha.x, y = { ...p, st: x.st, n: Math.max(x.n || 0, igual?.n || 0), t: x.t || 0 };
  if (igual) guardar(otro, null);
  guardar(id, enCesta(y) ? y : fuera(y));
  $('ficha').close();
};
$('fs').innerHTML = [SIN_SECCION, ...SECS.slice(0, -1)].map(s => `<option>${s}</option>`).join('');
$('fs').onchange = () => { ficha.auto = false; };
// Mientras no se elija una sección a mano, sigue al nombre.
$('fn').oninput = () => { $('fn').setCustomValidity(''); if (ficha.auto) $('fs').value = seccion($('fn').value); };
for (const id of ['fu', 'fm']) $(id).oninput = () => { $(id).value = $(id).value.replace(/[^\d.,]/g, ''); };
$('ff').oninput = () => { pintarFicha(); recordar(); };
$('fq').onclick = () => { extra()[1](); $('ficha').close(); };
$('ficha').onclose = () => { if ($('ficha').open) return; if (ficha?.modo === 'editar') soltarFoco(); ficha = null; pintarAnadir(); recordar(); };

// Al cerrar, el foco vuelve al botón de partida. Con el dedo sobra; con teclado hace falta.
let conDedo = false, apoyo = null;
addEventListener('pointerdown', e => { conDedo = true; apoyo = e; }, true);
addEventListener('keydown', () => { conDedo = false; }, true);
function soltarFoco() { if (conDedo) document.activeElement?.blur(); }

// La segunda de dos pulsaciones seguidas no debe caer en lo que aparece debajo al abrir o cerrar algo.
let anterior = null;
addEventListener('click', e => {
  if (!e.detail || e.target.matches('input, select')) return; // con teclado no hay sitio que confundir; un campo no hace nada por sí solo
  const pieza = e.target.closest('button, label, dialog'), a = anterior;
  if (a?.pieza && e.timeStamp - a.t < 350 && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 24 && pieza !== a.pieza) { e.stopImmediatePropagation(); e.preventDefault(); }
  else anterior = { pieza, x: e.clientX, y: e.clientY, t: e.timeStamp };
}, true);

/* ---------- Acciones ---------- */
const ACCIONES = {
  marcar: id => { const x = almacen.items.get(id); if (x) guardar(id, { ...x, st: x.st === 'cart' ? 'need' : 'cart' }); },
  editar: id => abrirFicha('editar', almacen.items.get(id), id),
  elegir: name => { const { name: _, ...cantidad } = interpretar($('nuevo').value) || {}; elegir({ name, ...cantidad }); },
  paso: (n, { campo }) => { poner(campo, (leer(campo) || 0) + +n); pintarFicha(); recordar(); },
  filtro: s => {
    filtro = s;
    pintar();
    recordar();
    document.querySelector('#filtros [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest', behavior: quieto.matches ? 'auto' : 'smooth' });
  },
};
// Tocar el fondo cierra, pero no si se empezó dentro: por ejemplo, al seleccionar el nombre con el ratón.
const enElFondo = e => {
  if (!e?.target.matches('dialog')) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-cerrar]') || (enElFondo(e) && enElFondo(apoyo))) return e.target.closest('dialog').close();
  const b = e.target.closest('button');
  if (b) for (const [k, v] of Object.entries(b.dataset)) ACCIONES[k]?.(v, b.dataset);
});
$('comprados').onclick = comprar;
$('todos').onclick = () => {
  const l = visibles(cesta()), st = l.every(marcado) ? 'need' : 'cart';
  for (const [id, x] of l) if (x.st !== st) guardar(id, { ...x, st });
};
$('abrir').onclick = abrirAnadir;
$('volver').onclick = volver;
$('anadir').oncancel = e => { e.preventDefault(); volver(); };
// Tocar un botón no cierra el teclado: así nada se mueve bajo el dedo.
$('anadir').onmousedown = $('ficha').onmousedown = e => { if (e.target.closest('button')) e.preventDefault(); };
$('buscador').onsubmit = e => { e.preventDefault(); const p = interpretar($('nuevo').value); if (p) elegir(p); };
$('nuevo').oninput = () => { $('opciones').scrollTop = 0; pintarAnadir(); recordar(); };
$('borrar').onclick = () => siguiente(true);
// En el móvil, si el teclado tapa la parte de abajo en vez de encoger la página, «Confirmar» pasa arriba.
let ancho = innerWidth, alto = innerHeight;
function colocarConfirmar() {
  if (innerWidth !== ancho) [ancho, alto] = [innerWidth, innerHeight];
  alto = Math.max(alto, innerHeight);
  if (!$('ficha').open) $('anadir').classList.toggle('escribiendo', document.activeElement === $('nuevo') && innerHeight > alto - 120);
}
$('nuevo').onfocus = $('nuevo').onblur = () => setTimeout(colocarConfirmar);
addEventListener('resize', colocarConfirmar);
$('confirmar').onclick = confirmar;
$('psi').onclick = () => $('pregunta').close('si');
$('pno').onclick = () => $('pregunta').close('no');
$('undo').onclick = () => { $('toast').hidden = true; deshacer?.(); };

/* ---------- Conserva lo que se está haciendo si la página se actualiza ---------- */
let porAbrir = null;
const hot = window.claude?.hot;
function recordar() {
  hot?.snapshot?.(() => ({
    texto: $('nuevo').value, anadir: $('anadir').open, filtro, borrador: [...porConfirmar.values()],
    ficha: ficha && { modo: ficha.modo, id: ficha.id, de: ficha.de, v: CAMPOS.map(c => $(c).value), kilos: $('kilos').checked },
  }));
}
function reabrir() {
  if (!porAbrir || !almacen.listo) return;
  const p = porAbrir;
  porAbrir = null;
  for (const x of p.borrador || []) porConfirmar.set(clave(x.name), x);
  $('nuevo').value = p.texto || '';
  if (p.filtro) filtro = p.filtro;
  pintar();
  if (p.anadir) abrirAnadir();
  if (!p.ficha || (p.ficha.id && !almacen.items.has(p.ficha.id))) return;
  abrirFicha(p.ficha.modo, { ...almacen.items.get(p.ficha.id), name: p.ficha.v[0] }, p.ficha.id);
  ficha.de = p.ficha.de;
  CAMPOS.forEach((c, i) => { $(c).value = p.ficha.v[i]; });
  $(p.ficha.kilos ? 'kilos' : 'litros').checked = true;
  ficha.auto = $('fs').value === seccion($('fn').value);
  $('fq').textContent = extra()[0];
  pintarFicha();
}
const recuperar = d => { if (d && Object.keys(d).length) { porAbrir = d; reabrir(); } };
hot?.ready ? hot.ready(recuperar) : recuperar(hot?.data);

almacen.iniciar();
}
