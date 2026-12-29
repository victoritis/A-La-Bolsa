// Secciones en el orden en que se recorre el supermercado. Para cambiarlo, mueve las líneas.
// grupos: los de productos.js que incluye y su nombre; el primero da la imagen si no se conoce el producto.
window.SIN_SECCION = 'Ninguna';
window.SECCIONES = {
  'Fruta y verdura': { corto: 'Fruta y verdura', grupos: { verdura: 'Verdura', fruta: 'Fruta' } },
  'Carne y pescado': { corto: 'Carne y pescado', grupos: { carne: 'Carne', embutido: 'Embutido y fiambre', pescado: 'Pescado y marisco' } },
  'Lácteos y huevos': { corto: 'Lácteos', grupos: { leche: 'Leche, nata y mantequilla', huevos: 'Huevos', yogur: 'Yogures y postres', queso: 'Queso' } },
  'Panadería': { corto: 'Panadería', grupos: { pan: 'Pan', bolleria: 'Bollería y tartas' } },
  'Despensa': { corto: 'Despensa', grupos: {
    conserva: 'Conservas y encurtidos', grano: 'Arroz, pasta y legumbres', cafe: 'Café e infusiones', desayuno: 'Desayuno y untables', dulce: 'Galletas y dulces',
    aperitivo: 'Aperitivos y frutos secos', salsa: 'Salsas', aceite: 'Aceite y vinagre', especia: 'Especias y sal',
  } },
  'Platos preparados': { corto: 'Preparados', grupos: { plato: 'Platos y ensaladas', sopa: 'Sopas, caldos y cremas' } },
  'Bebidas': { corto: 'Bebidas', grupos: { bebida: 'Agua, zumos y refrescos', alcohol: 'Cerveza, vino y licores' } },
  'Congelados': { corto: 'Congelados', grupos: { congelado: 'Congelados' } },
  'Limpieza y hogar': { corto: 'Hogar', grupos: { limpieza: 'Limpieza', hogar: 'Cocina y casa' } },
  'Higiene': { corto: 'Higiene', grupos: { higiene: 'Aseo personal', botiquin: 'Botiquín', bebe: 'Bebé' } },
  'Mascotas': { corto: 'Mascotas', grupos: { mascota: 'Mascotas' } },
  [SIN_SECCION]: { corto: 'Sin sección', grupos: { ninguno: '' } },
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
  const clave = nombre => raices(nombre).join(' ') || String(nombre).trim().toLowerCase();

  const seccionDe = {};
  for (const [s, { grupos }] of Object.entries(SECCIONES)) for (const g in grupos) seccionDe[g] = s;

  // Productos del catálogo: { name, grupo, texto, orden }. En cada grupo, los más habituales van primero.
  const productos = [], porClave = new Map();
  for (const [grupo, lista] of Object.entries(PRODUCTOS)) for (const [orden, trozo] of lista.split(';').entries()) {
    const name = trozo.replace(/\s+/g, ' ').trim();
    const p = { name, grupo, texto: normalizar(name), orden };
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

  // Nombres cuyas palabras empiezan por lo escrito, primero los que más se parecen. Los del usuario tienen preferencia.
  const puntuar = (texto, q) => {
    const pal = texto.split(' ');
    if (!q.every(b => pal.some(p => p.startsWith(b)))) return null;
    return (pal[0] === q[0] || (q[0].length > 3 && raiz(pal[0]) === raiz(q[0])) ? 0 : pal[0].startsWith(q[0]) ? 100 : 200) + texto.length / 2;
  };
  const buscar = (consulta, propios = []) => {
    // «limones» encuentra «Limón» y al revés.
    const q = normalizar(consulta).split(' ').filter((p, i, t) => p && (t.length === 1 || !ENLACES.has(p))).map(b => b.length > 4 ? b.replace(/(es|s)$/, '') : b);
    if (!q.length) return [];
    const hallados = new Map();
    const mirar = (name, texto, ventaja) => { const n = puntuar(texto, q), c = clave(name); if (n !== null && !hallados.has(c)) hallados.set(c, [n - ventaja, name]); };
    for (const name of propios) mirar(name, normalizar(name), 50);
    for (const p of productos) mirar(p.name, p.texto, -p.orden / 2);
    return [...hallados.values()].sort((a, b) => a[0] - b[0]).map(([, name]) => name);
  };

  // Cantidades en palabras, traducidas a cifras: «medio kilo de» → «0,5 kilo de».
  const NUMEROS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12 };
  const PALABRAS = [
    [/^cuarto y mitad /i, '375 g '],
    [/^(un )?cuarto de kilo /i, '250 g '],
    [/^tres cuartos de kilo /i, '750 g '],
    [/^(?:un )?(kilo|litro) y medio /i, '1,5 $1 '],
    [/^medi[oa] /i, '0,5 '],
    [new RegExp(`^(${Object.keys(NUMEROS).join('|')}) `, 'i'), (_, n) => NUMEROS[n.toLowerCase()] + ' '],
  ];
  const MEDIDAS = 'kilos?|kg|gramos|gr|g|litros?|l|ml|cl|docenas?', ENVASADO = 'paquetes?|botes?|latas?|botellas?|cajas?|bolsas?|packs?|bricks?|briks?|barras?|manojos?|tarrinas?|bandejas?';
  const ABREVIATURA = [[/^kilos?$/i, 'kg'], [/^(gramos|gr)$/i, 'g'], [/^litros?$/i, 'l']];
  const CANTIDAD = new RegExp(`^(\\d+(?:[.,/]\\d+)?)(?:\\s*(${MEDIDAS}|${ENVASADO}|x)\\.?)?\\s+(?:de\\s+)?(\\D.*)$`, 'i');

  // «2 kg patatas» → { name: 'Patatas', qty: '2 kg' }; «leche x6» → { name: 'Leche', qty: '6' }. Sin producto, null.
  const interpretar = texto => {
    let t = texto.replace(/\s+/g, ' ').trim(), qty = '', m;
    if (!porClave.get(clave(t))?.name) for (const [de, a] of PALABRAS) if (de.test(t + ' ')) { t = (t + ' ').replace(de, a).trim(); break; }
    if ((m = t.match(CANTIDAD))) {
      let [, n, unidad = '', resto] = m;
      if (unidad.toLowerCase() === 'x') unidad = '';
      if (n.includes('/')) { const [a, b] = n.split('/'); if (+b) n = String(Math.round(a / b * 100) / 100).replace('.', ','); }
      if (/^docenas?$/i.test(unidad)) { n = String(parseFloat(n.replace(',', '.')) * 12); unidad = ''; }
      for (const [de, a] of ABREVIATURA) unidad = unidad.replace(de, a);
      qty = unidad ? `${n} ${unidad}` : n === '1' ? '' : n;
      t = resto;
    } else if ((m = t.match(/^(.+?)\s+x\s?(\d+)$/i))) { t = m[1]; qty = m[2]; }
    if (!t || new RegExp(`^(\\d+(?:[.,/]\\d+)?\\s*)?(${MEDIDAS})?( de)?$`, 'i').test(t)) return null;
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
