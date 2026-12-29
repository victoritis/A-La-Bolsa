// Genera las imágenes de docs/capturas: npm run capturas
const { chromium } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
const simular = require('./tests/almacen-simulado');

const EN_CESTA = [
  ['Tomates', 'Fruta y verdura', { kilos: 1 }], ['Plátanos', 'Fruta y verdura', { uds: 6 }], ['Lechuga', 'Fruta y verdura'], ['Carne picada', 'Carne y pescado', { kilos: 0.5 }],
  ['Merluza', 'Carne y pescado'], ['Leche', 'Lácteos y huevos', { uds: 6 }], ['Huevos', 'Lácteos y huevos', { uds: 12 }], ['Yogures', 'Lácteos y huevos'],
  ['Pan de molde', 'Panadería'], ['Macarrones', 'Despensa', { uds: 2 }], ['Café molido', 'Despensa'], ['Aceite de oliva', 'Despensa', { litros: 1 }],
  ['Detergente', 'Limpieza y hogar'], ['Regalo para Ana', 'Ninguna'],
];
const DE_ANTES = [
  ['Patatas', 'Fruta y verdura'], ['Pan', 'Panadería'], ['Queso rallado', 'Lácteos y huevos'], ['Papel higiénico', 'Higiene'], ['Agua mineral', 'Bebidas'], ['Pizza barbacoa', 'Platos preparados'],
  ['Manzanas', 'Fruta y verdura'], ['Cerveza', 'Bebidas'], ['Pavo en lonchas', 'Carne y pescado'], ['Pienso para gatos', 'Mascotas'], ['Arroz', 'Despensa'], ['Zumo de naranja', 'Bebidas'],
];
const datos = Object.fromEntries([...EN_CESTA.map(p => [...p.slice(0, 2), p[2] || {}, 'need']), ...DE_ANTES.map(p => [...p, {}, 'out'])]
  .map(([name, sec, cantidad, st], i) => [`p${i}`, { name, sec, ...cantidad, st, n: 1, t: 100 - i }]));

const anadir = async (p, ...productos) => {
  await p.click('#abrir');
  for (const [texto, uds, medida] of productos) {
    await p.fill('#nuevo', texto);
    await p.click('#poner');
    if (uds) await p.fill('#fu', uds);
    if (medida) await p.fill('#fm', medida);
    await p.click('#fok');
  }
};
const comprar = async p => { for (const n of ['Lechuga', 'Tomates', 'Yogures']) await p.getByRole('checkbox', { name: n }).click(); };
const PANTALLAS = {
  '1-cesta': {},
  '2-anadir': { ver: p => anadir(p) },
  '3-buscar': { ver: async p => { await anadir(p, ['cerveza', '6'], ['zumo de piña', '', '1']); await p.fill('#nuevo', 'pa'); } },
  '4-cantidad': { ver: async p => { await anadir(p); await p.fill('#nuevo', 'leche de avena'); await p.click('#poner'); await p.fill('#fm', '0,5'); } },
  '5-confirmar': { ver: async p => { await anadir(p, ['cerveza', '6'], ['patatas', '', '2'], ['zumo de piña', '', '1']); await p.locator('#nuevo').blur(); } },
  '6-seleccion': { ver: async p => { await comprar(p); } },
  '7-comprados': { ver: async p => { await comprar(p); await p.click('#comprados'); } },
  '8-editar': { ver: p => p.getByRole('button', { name: 'Editar Leche', exact: true }).click() },
  '9-vacia': { datos: {} },
  '10-oscuro': { colorScheme: 'dark' },
  '11-ordenador': { ver: comprar, viewport: { width: 1280, height: 800 }, hasTouch: false },
};

(async () => {
  const navegador = await chromium.launch();
  await Promise.all(Object.entries(PANTALLAS).map(async ([nombre, { ver, datos: propios = datos, ...opciones }]) => {
    const p = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, ...opciones });
    await p.addInitScript(simular, propios);
    await p.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    await p.locator('#abrir:enabled').waitFor();
    await ver?.(p);
    await p.waitForTimeout(400); // deja acabar las transiciones
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
    await p.screenshot({ path: path.join(__dirname, 'docs', 'capturas', `${nombre}.jpg`), type: 'jpeg', quality: 85 });
  }));
  await navegador.close();
})();
