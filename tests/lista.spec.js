const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
const URL_APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

let errores;
test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.route(/^https?:/, r => r.abort());
  // Almacén simulado con la misma interfaz que usa la aplicación.
  await page.addInitScript(() => {
    const datos = new Map();
    let avisar = () => {};
    const id = ruta => ruta.split('/')[1];
    const db = {
      collection: () => ({ onSnapshot: cb => {
        avisar = () => cb({ metadata: { fromCache: false }, docs: [...datos].map(([k, v]) => ({ id: k, data: () => v })) });
        avisar();
      } }),
      doc: ruta => ({
        set: async v => { datos.set(id(ruta), v); avisar(); },
        delete: async () => { datos.delete(id(ruta)); avisar(); },
      }),
    };
    window.datos = datos;
    window.claude = { use: async () => db };
  });
  await page.goto(URL_APP);
  await expect(page.locator('#nuevo')).toBeEnabled();
});
test.afterEach(() => expect(errores).toEqual([]));

const anadir = async (page, texto) => { await page.fill('#nuevo', texto); await page.press('#nuevo', 'Enter'); };
const casilla = (page, nombre) => page.getByRole('checkbox', { name: nombre });
const guardado = (page, id) => page.evaluate(i => window.datos.get(i), id);

for (const [texto, name, qty, sec] of [
  ['2 kg patatas', 'Patatas', '2 kg', 'Fruta y verdura'],
  ['leche x6', 'Leche', '6', 'Lácteos y huevos'],
  ['500g carne picada', 'Carne picada', '500 g', 'Carne y pescado'],
  ['3 latas de atún', 'Atún', '3 latas', 'Despensa'],
  ['zumo de naranja', 'Zumo de naranja', '', 'Bebidas'],
  ['pasta de dientes', 'Pasta de dientes', '', 'Higiene'],
  ['7up', '7up', '', 'Otros'],
]) test(`interpreta «${texto}»`, async ({ page }) => {
  await anadir(page, texto);
  await expect(page.locator('#list section', { hasText: sec })).toContainText(name);
  expect(await page.evaluate(() => [...window.datos.values()])).toMatchObject([{ name, qty, sec }]);
});

test('no duplica un producto que ya está', async ({ page }) => {
  await anadir(page, 'Plátanos');
  await anadir(page, 'platanos');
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
  await page.getByRole('button', { name: 'Editar Patatas' }).click();
  await page.fill('#en', 'Patatas nuevas');
  await page.fill('#eq', '3 kg');
  await page.selectOption('#es', 'Otros');
  await page.getByRole('button', { name: 'Guardar' }).click();
  expect(await guardado(page, 'patatas')).toMatchObject({ name: 'Patatas nuevas', qty: '3 kg', sec: 'Otros' });
  await page.getByRole('button', { name: 'Editar Patatas nuevas' }).click();
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(casilla(page, 'Patatas nuevas')).toBeVisible();
});

test('termina la compra, deshace y sugiere lo comprado', async ({ page }) => {
  await anadir(page, 'quinoa');
  await casilla(page, 'Quinoa').click();
  await page.getByRole('button', { name: 'Terminar compra' }).click();
  await expect(page.locator('#cart')).toBeHidden();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(page.locator('#cart')).toContainText('Quinoa');
  await page.getByRole('button', { name: 'Terminar compra' }).click();
  await page.locator('#sug').getByRole('button', { name: 'Quinoa' }).click();
  await expect(page.locator('#list')).toContainText('Quinoa');
});

for (const colorScheme of ['light', 'dark']) test(`cabe en 360 px (${colorScheme})`, async ({ page }) => {
  await page.emulateMedia({ colorScheme });
  await anadir(page, '2 paquetes de servilletas de papel extragrandes para la cena');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
