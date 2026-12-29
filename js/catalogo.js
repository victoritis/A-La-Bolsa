// Secciones en el orden en que se recorre el supermercado. Para cambiarlo, mueve las líneas.
// color: el de su etiqueta en estilos.css. grupos: los de productos.js que incluye; el primero da la imagen si no se conoce el producto.
window.SIN_SECCION = 'Ninguna';
window.SECCIONES = {
  'Fruta y verdura': { color: 'verde', grupos: ['verdura', 'fruta'] },
  'Carne y pescado': { color: 'rojo', grupos: ['carne', 'embutido', 'pescado'] },
  'Lácteos y huevos': { corto: 'Lácteos', color: 'azul', grupos: ['leche', 'huevos', 'yogur', 'queso'] },
  'Panadería': { color: 'naranja', grupos: ['pan', 'bolleria'] },
  'Despensa': { color: 'teja', grupos: ['conserva', 'grano', 'cafe', 'desayuno', 'dulce', 'aperitivo', 'salsa', 'aceite', 'especia'] },
  'Platos preparados': { corto: 'Preparados', color: 'amarillo', grupos: ['plato', 'sopa'] },
  'Bebidas': { color: 'turquesa', grupos: ['bebida', 'alcohol'] },
  'Congelados': { color: 'indigo', grupos: ['congelado'] },
  'Limpieza y hogar': { corto: 'Hogar', color: 'lila', grupos: ['limpieza', 'hogar'] },
  'Higiene': { color: 'rosa', grupos: ['higiene', 'botiquin', 'bebe'] },
  'Mascotas': { color: 'marron', grupos: ['mascota'] },
  [SIN_SECCION]: { corto: 'Sin sección', color: 'gris', grupos: ['ninguno'] },
};

window.Catalogo = (() => {
  const recordar = f => { const m = new Map(); return n => { if (!m.has(n)) m.set(n, f(n)); return m.get(n); }; };
  const normalizar = s => {
    s = String(s ?? '').toLowerCase();
    return /^[a-z0-9%]+(?: [a-z0-9%]+)*$/.test(s) ? s : s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();
  };

  // Clave de un nombre: sin tildes, plurales ni palabras de enlace. «Tomate» y «tomates» dan la misma.
  const ENLACES = new Set('de del la el los las con en para y a al'.split(' '));
  const raiz = p => p.length <= 3 ? p.replace(/(..)s$/, '$1') : p.replace(/^yogurt/, 'yogur').replace(/z$/, 'c').replace(/(es|s|e)$/, '');
  const raices = nombre => {
    const p = normalizar(nombre).split(' ').filter(Boolean), r = p.filter(x => !ENLACES.has(x));
    return (r.length ? r : p).map(raiz);
  };
  const clave = recordar(nombre => raices(nombre).join(' ') || String(nombre).trim().toLowerCase());

  const seccionDe = {};
  for (const [s, { grupos }] of Object.entries(SECCIONES)) for (const g of grupos) seccionDe[g] = s;

  // Diccionario: clave → { name, grupo }. No se muestra: solo da imagen y sección a lo que se escribe.
  const porClave = new Map();
  for (const [grupo, lista] of Object.entries(PRODUCTOS)) for (const trozo of lista.split(';')) {
    const name = trozo.trim(), c = clave(name);
    if (!porClave.has(c)) porClave.set(c, { name, grupo });
  }
  for (const [grupo, lista] of Object.entries(OTROS_NOMBRES)) for (const n of lista.split(';')) if (!porClave.has(clave(n))) porClave.set(clave(n), { grupo });

  // Busca el principio más largo del nombre que esté en el índice: «Leche entera Asturiana» → «leche entera».
  const porPrincipio = (indice, r, minimo = 1) => {
    for (let n = r.length; n >= minimo; n--) { const v = indice.get(r.slice(0, n).join(' ')); if (v) return v; }
    return null;
  };
  // «Bolsa de patatas»: si no se conoce tal cual, se mira lo que lleva dentro. «Bolsas» a secas son bolsas.
  const ENVASES = new Set('bolsa bote lata paquete caja botella brik tarro sobre pack tarrina bandeja malla'.split(' ').map(raiz));
  const contenido = r => ENVASES.has(r[0]) ? r.slice(1) : [];
  const grupo = recordar(nombre => {
    const r = raices(nombre), dentro = contenido(r), p = porPrincipio(porClave, r, dentro.length ? 2 : 1);
    if (p) return p.grupo;
    const g = (porPrincipio(porClave, dentro) || porPrincipio(porClave, r))?.grupo || null;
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

  // Imagen de un producto: la suya; si no, la genérica de su grupo; si no se reconoce, la de su sección.
  const imagen = (nombre, sec) => {
    const i = ilustracion(nombre), g = grupo(nombre) || SECCIONES[sec].grupos[0];
    return i ? { src: `img/productos/${i}.svg`, fondo: ILUSTRACIONES[i].fondo } : { src: `img/grupos/${g}.svg`, fondo: GENERICAS[g] };
  };

  // ¿Coincide un nombre con lo que se va escribiendo? Cada palabra escrita debe ser el principio de alguna del nombre.
  // Se empieza por una palabra con sentido: «pa» encuentra «Pan», pero no «Pienso para gatos».
  const coincide = (nombre, escrito) => {
    const palabras = normalizar(nombre).split(' '), escritas = normalizar(escrito);
    if (!escritas) return clave(nombre) === clave(escrito);
    return escritas.split(' ').every((e, i) => palabras.some(p => (i || !ENLACES.has(p)) && (p.startsWith(e) || raiz(p) === raiz(e))));
  };

  // Lo que se suele comprar al peso: en la ficha sale elegido «Kilos» en vez de «Litros».
  const AL_PESO = new Set('verdura fruta carne embutido pescado queso grano congelado mascota'.split(' '));
  const alPeso = nombre => AL_PESO.has(grupo(nombre));

  // Medidas que se entienden al escribir: a qué campo van y por cuánto se multiplican.
  const MEDIDAS = {
    kg: ['kilos', 1], kilo: ['kilos', 1], g: ['kilos', 0.001], gr: ['kilos', 0.001], gramo: ['kilos', 0.001],
    l: ['litros', 1], litro: ['litros', 1], cl: ['litros', 0.01], ml: ['litros', 0.001], docena: ['uds', 12], x: ['uds', 1],
  };
  const MEDIDA = '(kg|kilos?|g|grs?|gramos?|l|litros?|cl|ml|docenas?|x)\\.?';
  const NUMEROS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
  const PALABRAS = [
    [/^cuarto y mitad /i, '0,375 kg '],
    [/^(un )?cuarto de kilo /i, '0,25 kg '],
    [/^tres cuartos de kilo /i, '0,75 kg '],
    [/^(?:un )?(kilo|litro) y medio /i, '1,5 $1 '],
    [/^medi[oa] (?=(kilo|litro|docena) )/i, '0,5 '],
    [/^(una?|dos|tres|cuatro|cinco|seis) (?=(kilos?|litros?|docenas?) )/i, (_, n) => NUMEROS[n.toLowerCase()] + ' '],
  ];
  const CANTIDAD = new RegExp(`^(\\d+(?:[.,/]\\d+)?)\\s*(?:${MEDIDA})?\\s+(?:de\\s+)?(\\D.*)$`, 'i');
  const SOLO_CANTIDAD = new RegExp(`^(\\d+(?:[.,/]\\d+)?\\s*)?(${MEDIDA})?( de)?$`, 'i');

  // «1.000 g» son mil gramos, pero «1.500 kg» es kilo y medio.
  const decimal = (cifra, miles) => cifra.replace(/^(\d{1,3})\.(\d{3})$/, miles ? '$1$2' : '$1.$2').replace(',', '.');

  // «2 kg patatas» → { name: 'Patatas', kilos: 2 }; «leche x6» → { name: 'Leche', uds: 6 }. Sin producto, null.
  const interpretar = texto => {
    let t = texto.replace(/\s+/g, ' ').trim(), m;
    const cantidad = {};
    for (const [de, a] of PALABRAS) if (de.test(t + ' ')) { t = (t + ' ').replace(de, a).trim(); break; }
    const hayNumero = /\d/.test(t);
    if ((m = t.match(CANTIDAD))) {
      const [campo, veces] = MEDIDAS[(m[2] || 'x').toLowerCase().replace(/s$/, '')];
      const [a, b] = decimal(m[1], campo === 'uds' || veces < 1).split('/');
      cantidad[campo] = Math.round(a / (+b || 1) * veces * 1000) / 1000;
      t = m[3];
    } else if ((m = t.match(/^(.+?)\s+x\s?(\d+)$/i))) { t = m[1]; cantidad.uds = +m[2]; }
    if (!t || (hayNumero && SOLO_CANTIDAD.test(t))) return null;
    // Si solo faltan tildes, se escribe como en el diccionario.
    const p = porClave.get(clave(t));
    return { name: p?.name && normalizar(p.name) === normalizar(t) ? p.name : t[0].toUpperCase() + t.slice(1), ...cantidad };
  };

  return { normalizar, clave, grupo, seccion, imagen, coincide, alPeso, decimal, interpretar };
})();
