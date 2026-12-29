const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
const simular = require('./almacen-simulado');
const URL_APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

let errores;
test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.route(/^https?:/, r => r.abort());
  await page.addInitScript(simular);
  await page.goto(URL_APP);
  await expect(page.locator('#abrir')).toBeEnabled();
});
test.afterEach(() => expect(errores).toEqual([]));

const anadir = async (page, ...textos) => {
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  for (const t of textos) { await page.fill('#nuevo', t); await page.press('#nuevo', 'Enter'); }
  await page.locator('#hoja [data-cerrar]').click();
};
const casilla = (page, nombre) => page.getByRole('checkbox', { name: nombre });
const guardado = (page, id) => page.evaluate(i => window.datos.get(i), id);

for (const [texto, name, qty, sec] of [
  ['2 kg patatas', 'Patatas', '2 kg', 'Fruta y verdura'],
  ['leche x6', 'Leche', '6', 'Lácteos y huevos'],
  ['500g carne picada', 'Carne picada', '500 g', 'Carne y pescado'],
  ['3 latas de atún', 'Atún', '3 latas', 'Despensa'],
  ['zumo de naranja', 'Zumo de naranja', '', 'Bebidas'],
  ['pasta de dientes', 'Pasta de dientes', '', 'Higiene'],
  ['7up', '7up', '', 'Bebidas'],
  ['leche entera Asturiana', 'Leche entera Asturiana', '', 'Lácteos y huevos'],
  ['pimenton', 'Pimentón', '', 'Despensa'],
  ['bolsa de patatas', 'Bolsa de patatas', '', 'Fruta y verdura'],
  ['pienso para gatos', 'Pienso para gatos', '', 'Mascotas'],
  ['regalo para Ana', 'Regalo para Ana', '', 'Ninguna'],
  ['medio kilo de carne picada', 'Carne picada', '0,5 kg', 'Carne y pescado'],
  ['una docena de huevos', 'Huevos', '12', 'Lácteos y huevos'],
  ['cuarto y mitad de jamón york', 'Jamón york', '375 g', 'Carne y pescado'],
  ['litro y medio de leche', 'Leche', '1,5 l', 'Lácteos y huevos'],
  ['dos barras de pan', 'Pan', '2 barras', 'Panadería'],
  ['un melón', 'Melón', '', 'Fruta y verdura'],
  ['3/4 kg ternera', 'Ternera', '0,75 kg', 'Carne y pescado'],
]) test(`interpreta «${texto}»`, async ({ page }) => {
  await anadir(page, texto);
  await expect(page.locator('#list')).toContainText(name);
  expect(await page.evaluate(() => [...window.datos.values()])).toMatchObject([{ name, qty, sec }]);
});

test('no duplica un producto que ya está', async ({ page }) => {
  await anadir(page, 'Plátanos', 'platanos', 'plátano');
  await expect(page.getByRole('checkbox')).toHaveCount(1);
});

test('pasa al carro y vuelve a la lista', async ({ page }) => {
  await anadir(page, 'leche');
  await casilla(page, 'Leche').click();
  await expect(page.locator('#cart')).toContainText('Leche');
  await casilla(page, 'Leche').click();
  await expect(page.locator('#list')).toContainText('Leche');
});

test('edita y elimina, con opción de deshacer', async ({ page }) => {
  await anadir(page, 'patatas');
  await page.getByRole('button', { name: 'Editar Patatas', exact: true }).click();
  await page.fill('#en', 'Patatas nuevas');
  await page.fill('#eq', '3 kg');
  await page.selectOption('#es', 'Ninguna');
  await page.getByRole('button', { name: 'Guardar' }).click();
  expect(await guardado(page, 'patatas')).toMatchObject({ name: 'Patatas nuevas', qty: '3 kg', sec: 'Ninguna' });
  await page.getByRole('button', { name: 'Editar Patatas nuevas' }).click();
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(casilla(page, 'Patatas nuevas')).toBeVisible();
});

test('no permite dos productos con el mismo nombre al editar', async ({ page }) => {
  await anadir(page, 'leche', 'pan');
  await page.getByRole('button', { name: 'Editar Pan' }).click();
  await page.fill('#en', 'leches');
  await expect(page.locator('#es')).toHaveValue('Lácteos y huevos'); // la sección sigue al nombre
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.locator('#dlg')).toBeVisible();
  expect(await page.locator('#en').evaluate(e => e.validationMessage)).toContain('ya está en la lista');
  expect((await guardado(page, 'pan')).name).toBe('Pan');
});

test('con solo una cantidad pide el producto', async ({ page }) => {
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await page.fill('#nuevo', 'medio kilo');
  await page.press('#nuevo', 'Enter');
  await expect(page.locator('#aviso')).toHaveText('Falta el producto');
  await expect(page.locator('#nuevo')).toHaveValue('medio kilo');
  expect(await page.evaluate(() => window.datos.size)).toBe(0);
});

test('termina la compra, deshace y sugiere lo comprado', async ({ page }) => {
  await anadir(page, 'quinoa');
  await casilla(page, 'Quinoa').click();
  await page.getByRole('button', { name: 'Terminar compra' }).click();
  await expect(page.locator('#cart')).toBeHidden();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.locator('#cart')).toContainText('Quinoa');
  await page.getByRole('button', { name: 'Terminar compra' }).click();
  await page.locator('#habituales').getByRole('button', { name: 'Quinoa' }).click();
  await expect(page.locator('#list')).toContainText('Quinoa');
});

test('el catálogo es amplio y cada producto queda en su sección', async ({ page }) => {
  const r = await page.evaluate(() => ({
    total: Catalogo.productos.length,
    repetidos: Catalogo.productos.length - new Set(Catalogo.productos.map(p => Catalogo.clave(p.name))).size,
    sueltos: Catalogo.productos.filter(p => Catalogo.seccion(p.name) === SIN_SECCION).map(p => p.name),
    sinImagen: Object.values(SECCIONES).flatMap(s => Object.keys(s.grupos)).filter(g => !GENERICAS[g]),
  }));
  expect(r.total).toBeGreaterThan(2000);
  expect(r).toMatchObject({ repetidos: 0, sueltos: [], sinImagen: [] });
});

test('usa la imagen propia, la genérica del grupo o la común', async ({ page }) => {
  await anadir(page, 'plátanos', 'chirimoya', 'papaya verde', 'cosa rara', 'otra cosa');
  const imagen = n => page.locator('#list li', { hasText: n }).locator('img');
  await expect.poll(() => imagen('Plátanos').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  await expect.poll(() => imagen('Cosa rara').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  const src = n => imagen(n).getAttribute('src');
  expect(await src('Plátanos')).not.toBe(await src('Chirimoya'));
  expect(await src('Cosa rara')).toBe(await src('Otra cosa'));
});

test('un producto antiguo en «Otros» se vuelve a clasificar', async ({ page }) => {
  await page.evaluate(() => window.claude.use().then(db => db.doc('items/x').set({ name: 'Quinoa', qty: '', sec: 'Otros', st: 'need', n: 0 })));
  await page.getByRole('button', { name: 'Editar Quinoa' }).click();
  await expect(page.locator('#es')).toHaveValue('Despensa');
});

test('cambia la cantidad en el panel de edición', async ({ page }) => {
  await anadir(page, '2 kg patatas', 'leche');
  await page.getByRole('button', { name: 'Editar Leche' }).click();
  await expect(page.locator('#menos')).toBeDisabled();
  for (let i = 0; i < 3; i++) await page.locator('#mas').click();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: 'Editar Patatas' }).click();
  await page.locator('#menos').click();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect.poll(async () => [(await guardado(page, 'leche')).qty, (await guardado(page, 'patatas')).qty]).toEqual(['4', '1,5 kg']);
  await expect(page.locator('#list')).toContainText('1,5 kg');
});

test('muestra dos productos por fila en tarjetas bajas', async ({ page }) => {
  await anadir(page, '2 paquetes de servilletas de papel extragrandes para la cena', 'leche', '6 huevos camperos');
  const c = await page.locator('#list li').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [r.left, r.top, r.height]));
  expect(c[0][1]).toBe(c[1][1]);
  expect(c[0][0]).toBeLessThan(c[1][0]);
  for (const [, , alto] of c) expect(alto).toBeLessThan(70);
});

test('filtra por sección y muestra el progreso', async ({ page }) => {
  await anadir(page, 'leche', 'pan', 'huevos', 'agua');
  await page.getByRole('button', { name: 'Lácteos' }).click();
  await expect(page.locator('#list li')).toHaveCount(2);
  await casilla(page, 'Leche').click();
  await expect(page.locator('#avance')).toHaveText('1 de 4');
  await casilla(page, 'Huevos').click();
  await expect(page.locator('#list li')).toHaveCount(2); // sin lácteos, vuelve a «Todos»
});

test('si no se puede guardar, vuelve atrás y avisa', async ({ page }) => {
  await anadir(page, 'leche');
  await page.evaluate(() => { window.datos.set = () => { throw new Error('sin red'); }; });
  await casilla(page, 'Leche').click();
  await expect(page.locator('#toast')).toContainText('No se ha podido guardar');
  await expect(page.locator('#cart')).toBeHidden();
});

for (const colorScheme of ['light', 'dark']) test(`cabe en 360 px (${colorScheme})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme });
  await anadir(page, '2 paquetes de servilletas de papel extragrandes para la cena');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('las sugerencias no parten palabras en 360 px', async ({ page }) => {
  expect(await page.evaluate(async () => (await document.fonts.load('15px Inter')).length)).toBe(1);
  const altos = await page.locator('#sugeridos span:not(.dibujo)').evaluateAll(l =>
    l.map(e => [e.textContent, Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)), e.textContent.split(' ').length]));
  expect(altos.length).toBe(4);
  for (const [nombre, lineas, palabras] of altos) expect(lineas, nombre).toBeLessThanOrEqual(palabras);
});

const abrirPanel = page => page.getByRole('button', { name: 'Añadir producto' }).click();
const nombres = page => page.locator('#opciones [data-poner]').evaluateAll(l => l.map(e => e.dataset.poner));

test('al abrir «Añadir» salen los últimos añadidos, el más nuevo primero', async ({ page }) => {
  await anadir(page, 'leche', 'pan', 'regalo para Ana');
  await abrirPanel(page);
  await expect(page.locator('#opciones h3').first()).toHaveText('Últimos añadidos');
  expect((await nombres(page)).slice(0, 3)).toEqual(['Regalo para Ana', 'Pan', 'Leche']);
  // Tocar uno que ya está lo quita y, al repetir, lo devuelve, sin que se mueva de sitio.
  const leche = page.locator('#opciones').getByRole('button', { name: 'Leche' });
  await leche.click();
  await expect(leche).toHaveAttribute('aria-pressed', 'false');
  expect((await guardado(page, 'leche')).st).toBe('out');
  await leche.click();
  await expect(leche).toHaveAttribute('aria-pressed', 'true');
  expect((await nombres(page)).slice(0, 3)).toEqual(['Regalo para Ana', 'Pan', 'Leche']);
});

test('busca en el catálogo y respeta la cantidad escrita', async ({ page }) => {
  await abrirPanel(page);
  await page.fill('#nuevo', 'pat');
  expect((await nombres(page))[0]).toBe('Patatas');
  await page.fill('#nuevo', '3 kg pata');
  expect((await nombres(page)).slice(0, 2)).toEqual(['Pata', 'Patatas']);
  await page.locator('#opciones').getByRole('button', { name: 'Patatas 3 kg', exact: true }).click();
  await expect(page.locator('#nuevo')).toHaveValue('');
  await expect(page.locator('#nuevo')).toBeFocused();
  expect(await guardado(page, 'patatas')).toMatchObject({ name: 'Patatas', qty: '3 kg', sec: 'Fruta y verdura', st: 'need' });
  await page.fill('#nuevo', 'huev');
  expect((await nombres(page))[1]).toBe('Huevos');
});

test('explora el catálogo por secciones sin perder el sitio', async ({ page }) => {
  await abrirPanel(page);
  await page.locator('#pestanas').getByRole('button', { name: 'Fruta y verdura' }).click();
  await page.locator('#opciones').getByRole('button', { name: 'Fruta', exact: true }).click();
  const higos = page.locator('#opciones').getByRole('button', { name: 'Higos', exact: true });
  await higos.scrollIntoViewIfNeeded();
  const antes = await higos.boundingBox();
  await higos.click();
  await expect(higos).toHaveAttribute('aria-pressed', 'true');
  expect(await higos.boundingBox()).toEqual(antes);
  await page.locator('#hoja [data-cerrar]').click();
  await expect(casilla(page, 'Higos')).toBeVisible();
});

test('no sugiere lo que ya está en la lista', async ({ page }) => {
  await anadir(page, 'pan de hogaza');
  const sugeridos = page.locator('#habituales');
  await expect(sugeridos.getByRole('button', { name: 'Leche' })).toBeVisible();
  await expect(sugeridos.getByRole('button', { name: 'Pan', exact: true })).toHaveCount(0);
});

test('la cabecera sigue visible y lleva al carro', async ({ page }) => {
  await anadir(page, 'leche', 'pan', 'huevos', 'agua', 'arroz', 'tomates', 'pollo', 'café');
  await casilla(page, 'Leche').click();
  await page.locator('#estado').click();
  await expect(page.locator('#cart')).toBeInViewport();
  await expect(page.locator('#estado')).toBeInViewport();
});
