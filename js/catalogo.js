// Secciones en el orden en que se recorre el supermercado. Para cambiarlo, mueve las líneas.
// clave: color en estilos.css. grupos: los de productos.js que incluye; el primero da la imagen si no se conoce el producto.
window.SIN_SECCION = 'Ninguna';
window.SECCIONES = {
  'Fruta y verdura': { corto: 'Fruta y verdura', clave: 'huerta', grupos: ['verdura', 'fruta'] },
  'Carne y pescado': { corto: 'Carne y pescado', clave: 'frescos', grupos: ['carne', 'embutido', 'pescado'] },
  'Lácteos y huevos': { corto: 'Lácteos', clave: 'lacteos', grupos: ['leche', 'huevos', 'yogur', 'queso'] },
  'Panadería': { corto: 'Panadería', clave: 'pan', grupos: ['pan', 'bolleria'] },
  'Despensa': { corto: 'Despensa', clave: 'despensa', grupos: ['conserva', 'grano', 'cafe', 'desayuno', 'dulce', 'aperitivo', 'salsa', 'aceite', 'especia'] },
  'Platos preparados': { corto: 'Preparados', clave: 'platos', grupos: ['plato', 'sopa'] },
  'Bebidas': { corto: 'Bebidas', clave: 'bebidas', grupos: ['bebida', 'alcohol'] },
  'Congelados': { corto: 'Congelados', clave: 'congelados', grupos: ['congelado'] },
  'Limpieza y hogar': { corto: 'Hogar', clave: 'hogar', grupos: ['limpieza', 'hogar'] },
  'Higiene': { corto: 'Higiene', clave: 'higiene', grupos: ['higiene', 'botiquin', 'bebe'] },
  'Mascotas': { corto: 'Mascotas', clave: 'mascotas', grupos: ['mascota'] },
  [SIN_SECCION]: { corto: 'Sin sección', clave: 'ninguna', grupos: ['ninguno'] },
};

window.Catalogo = (() => {
  const normalizar = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();

  // Clave de un nombre: sin tildes, plurales ni palabras de enlace. «Tomate» y «tomates» dan la misma.
  const ENLACES = new Set('de del la el los las con en para y a al'.split(' '));
  const raiz = p => p.length <= 3 ? p.replace(/(..)s$/, '$1') : p.replace(/^yogurt/, 'yogur').replace(/z$/, 'c').replace(/(es|s|e)$/, '');
  const raices = nombre => {
    const p = normalizar(nombre).split(' ').filter(Boolean), r = p.filter(x => !ENLACES.has(x));
    return (r.length ? r : p).map(raiz);
  };
  const clave = nombre => raices(nombre).join(' ');

  const seccionDe = {};
  for (const [s, { grupos }] of Object.entries(SECCIONES)) for (const g of grupos) seccionDe[g] = s;

  // Productos del catálogo: { name, grupo, sec, texto }
  const productos = [], porClave = new Map();
  for (const [grupo, lista] of Object.entries(PRODUCTOS)) for (const trozo of lista.split(';')) {
    const name = trozo.replace(/\s+/g, ' ').trim();
    const p = { name, grupo, sec: seccionDe[grupo], texto: normalizar(name) };
    productos.push(p);
    if (!porClave.has(clave(name))) porClave.set(clave(name), p);
  }

  for (const [grupo, lista] of Object.entries(OTROS_NOMBRES)) for (const n of lista.split(';')) if (!porClave.has(clave(n))) porClave.set(clave(n), { grupo });

  // Busca el principio más largo del nombre que esté en el índice: «Leche entera Asturiana» → «leche entera».
  const porPrincipio = (indice, r) => {
    for (let n = r.length; n > 0; n--) { const v = indice.get(r.slice(0, n).join(' ')); if (v) return v; }
    return null;
  };
  // «Bolsa de patatas»: si no se conoce tal cual, se mira lo que lleva dentro.
  const ENVASES = new Set('bolsa bote lata paquete caja botella brik tarro sobre pack tarrina bandeja malla'.split(' ').map(raiz));
  const contenido = r => ENVASES.has(r[0]) ? r.slice(1) : [];
  const recordar = f => { const m = new Map(); return n => { if (!m.has(n)) m.set(n, f(n)); return m.get(n); }; };
  const grupo = recordar(nombre => {
    const r = raices(nombre), p = porPrincipio(porClave, r);
    if (p) return p.grupo;
    const g = porPrincipio(porClave, contenido(r))?.grupo || null;
    return r[0] === 'lata' && /^(pescado|verdura)$/.test(g) ? 'conserva' : g;
  });
  const seccion = nombre => seccionDe[grupo(nombre)] || SIN_SECCION;

  // Ilustración propia del producto, si la hay para su grupo: «sardinas» es pescado o lata según el caso.
  const dibujos = new Map();
  for (const [i, { palabras, grupos }] of Object.entries(ILUSTRACIONES)) for (const p of palabras.split(',').filter(Boolean)) for (const g of grupos) dibujos.set(`${g} ${clave(p)}`, i);
  const ilustracion = recordar(nombre => {
    const g = grupo(nombre), r = raices(nombre);
    if (!g) return null;
    for (const parte of [r, contenido(r)]) for (let n = parte.length; n > 0; n--) {
      const i = dibujos.get([g, ...parte.slice(0, n)].join(' '));
      if (i) return i;
    }
    return null;
  });

  // Productos cuyas palabras empiezan por lo escrito, primero los que más se parecen.
  const puntuar = (texto, q) => {
    const pal = texto.split(' ');
    if (!q.every(b => pal.some(p => p.startsWith(b)))) return null;
    return (raiz(pal[0]) === raiz(q[0]) ? 0 : pal[0].startsWith(q[0]) ? 100 : 200) + texto.length;
  };
  const buscar = consulta => {
    const q = normalizar(consulta).split(' ').filter((p, i, t) => p && (t.length === 1 || !ENLACES.has(p)));
    if (!q.length) return [];
    // «limones» encuentra «Limón» y al revés.
    const qq = q.map(b => b.length > 4 ? b.replace(/(es|s)$/, '') : b);
    return productos.map(p => [puntuar(p.texto, qq), p]).filter(([n]) => n !== null).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  };

  // «2 kg patatas» → { name: 'Patatas', qty: '2 kg' }; «leche x6» → { name: 'Leche', qty: '6' }
  const interpretar = texto => {
    let t = texto.replace(/\s+/g, ' ').trim(), qty = '', m;
    if ((m = t.match(/^(\d+(?:[.,/]\d+)?)(?:\s*(kilos?|kg|gramos|gr|g|litros?|l|ml|cl|paquetes?|botes?|latas?|botellas?|cajas?|bolsas?|docenas?|packs?|bricks?|barras?))?\s+(?:de\s+)?(\D.*)$/i))) {
      qty = m[1] + (m[2] ? ' ' + m[2] : ''); t = m[3];
    } else if ((m = t.match(/^(.+?)\s+x\s?(\d+)$/i))) { t = m[1]; qty = m[2]; }
    if (!t) return null;
    // Si solo faltan tildes, se escribe como en el catálogo.
    const p = porClave.get(clave(t));
    return { name: p?.name && p.texto === normalizar(t) ? p.name : t[0].toUpperCase() + t.slice(1), qty };
  };

  // Suma o resta un paso a la cantidad. Devuelve null si no se puede (texto libre o ya en el mínimo).
  const cambiarCantidad = (qty, sentido) => {
    const m = String(qty || '1').match(/^(\d+(?:[.,]\d+)?)\s*(\D*)$/);
    if (!m) return null;
    const unidad = m[2].trim(), u = normalizar(unidad);
    const paso = /^(kg|kilos?|l|litros?)$/.test(u) ? 0.5 : /^(g|gr|gramos|ml)$/.test(u) ? 100 : u === 'cl' ? 10 : 1;
    const n = Math.round((parseFloat(m[1].replace(',', '.')) + sentido * paso) * 100) / 100;
    if (n <= 0) return null;
    return unidad ? `${String(n).replace('.', ',')} ${unidad}` : n === 1 ? '' : String(n).replace('.', ',');
  };

  return { normalizar, clave, grupo, seccion, ilustracion, productos, buscar, interpretar, cambiarCantidad };
})();
