// Genera las imágenes de docs/capturas: npm run capturas
const { chromium } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
const simular = require('./tests/almacen-simulado');

const EJEMPLO = [
  ['Tomates', '1 kg', 'Fruta y verdura'], ['Plátanos', '6', 'Fruta y verdura'], ['Lechuga', '', 'Fruta y verdura'], ['Carne picada', '500 g', 'Carne y pescado'],
  ['Merluza', '', 'Carne y pescado'], ['Leche', '6', 'Lácteos y huevos'], ['Huevos', '12', 'Lácteos y huevos'], ['Yogures', '', 'Lácteos y huevos'], ['Pan de molde', '', 'Panadería'],
  ['Macarrones', '2', 'Despensa'], ['Café molido', '', 'Despensa'], ['Aceite de oliva', '1 l', 'Despensa'], ['Pizza barbacoa', '', 'Platos preparados'], ['Agua mineral', '6', 'Bebidas'],
  ['Detergente', '', 'Limpieza y hogar'], ['Papel higiénico', '', 'Higiene'], ['Pienso para gatos', '', 'Mascotas'], ['Regalo para Ana', '', 'Ninguna'],
];
const EN_CARRO = ['Lechuga', 'Yogures', 'Macarrones'];
const datos = Object.fromEntries(EJEMPLO.map(([name, qty, sec], i) => [`p${i}`, { name, qty, sec, st: EN_CARRO.includes(name) ? 'cart' : 'need', n: 1, t: i * 7919 % 97 }]));

const abrir = p => p.click('#abrir');
const pestana = (p, nombre) => p.locator('#pestanas').getByRole('button', { name: nombre }).click();
const PANTALLAS = {
  '1-lista': {},
  '2-carro': { ver: p => p.evaluate(() => scrollTo(0, 1e5)) },
  '3-recientes': { ver: abrir },
  '4-buscar': { ver: async p => { await abrir(p); await p.fill('#nuevo', '2 kg pat'); } },
  '5-secciones': { ver: async p => { await abrir(p); await pestana(p, 'Despensa'); } },
  '6-productos': { ver: async p => { await abrir(p); await pestana(p, 'Fruta y verdura'); await p.click('[data-grupo=fruta]'); } },
  '7-editar': { ver: p => p.getByRole('button', { name: 'Editar Leche' }).click() },
  '8-vacia': { datos: {} },
  '9-oscuro': { colorScheme: 'dark' },
  '10-ordenador': { viewport: { width: 1280, height: 800 } },
};

(async () => {
  const navegador = await chromium.launch();
  await Promise.all(Object.entries(PANTALLAS).map(async ([nombre, { ver, datos: propios = datos, ...opciones }]) => {
    const p = await navegador.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, ...opciones });
    await p.addInitScript(simular, propios);
    await p.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
    await p.locator('#abrir:enabled').waitFor();
    await ver?.(p);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
    await p.screenshot({ path: path.join(__dirname, 'docs', 'capturas', `${nombre}.jpg`), type: 'jpeg', quality: 85 });
  }));
  await navegador.close();
})();
