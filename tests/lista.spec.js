const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
const simular = require('./almacen-simulado');
const URL_APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

let errores;
const cargar = async (page, datos) => {
  await page.addInitScript(simular, datos);
  await page.goto(URL_APP);
  await expect(page.locator('#abrir')).toBeEnabled();
};
test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.route(/^https?:/, r => r.abort());
});
test.afterEach(() => expect(errores).toEqual([]));

const boton = (page, nombre) => page.getByRole('button', { name: nombre, exact: true });
const casilla = (page, nombre) => page.getByRole('checkbox', { name: nombre });
const guardado = (page, id) => page.evaluate(i => window.datos.get(i), id);
const cuantos = page => page.evaluate(() => window.datos.size);
const abrir = page => page.locator('#abrir').click();
const sugeridos = page => page.locator('#opciones [data-elegir]').evaluateAll(l => l.map(e => e.dataset.elegir));
// Escribe un producto, rellena la ficha y da a OK.
const preparar = async (page, texto, { uds, litros, kilos } = {}) => {
  await page.fill('#nuevo', texto);
  await boton(page, 'Añadir').click();
  if (uds) await page.fill('#fu', uds);
  if (litros || kilos) await page.locator('.medida label', { hasText: litros ? 'Litros' : 'Kilos' }).click();
  if (litros || kilos) await page.fill('#fm', litros || kilos);
  await boton(page, 'OK').click();
};
const anadir = async (page, ...textos) => {
  await abrir(page);
  for (const t of textos) await preparar(page, t);
  await boton(page, 'Confirmar').click();
};
const producto = (name, sec, st = 'out', resto = {}) => ({ name, sec, st, n: 1, t: 1, ...resto });

/* ---------- Añadir ---------- */
test('añade varios seguidos y los lleva juntos a la cesta', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await expect(page.locator('#contador')).toBeHidden();
  let n = 0;
  for (const [texto, cantidad] of [['leche', { litros: '0,5' }], ['pan', {}], ['huevos', { uds: '12' }], ['agua', { uds: '6', litros: '1.5' }]]) {
    await preparar(page, texto, cantidad);
    await expect(page.locator('#nuevo')).toHaveValue('');
    await expect(page.locator('#nuevo')).toBeFocused();
    await expect(page.locator('#cuantos')).toHaveText(++n === 1 ? '1 producto añadido' : `${n} productos añadidos`);
  }
  expect(await cuantos(page)).toBe(0); // nada llega a la cesta hasta confirmar
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#anadir')).toBeHidden();
  await expect(page.locator('#list li')).toHaveCount(4);
  await expect(page.locator('#abrir')).not.toBeFocused(); // sin anillo de foco al usar el dedo
  // Solo se registra lo que se ha rellenado.
  const comun = { st: 'need', n: 0, t: expect.any(Number) };
  expect(await page.evaluate(() => Object.fromEntries(window.datos))).toEqual({
    leche: { name: 'Leche', sec: 'Lácteos y huevos', litros: 0.5, ...comun },
    pan: { name: 'Pan', sec: 'Panadería', ...comun },
    huevos: { name: 'Huevos', sec: 'Lácteos y huevos', uds: 12, ...comun },
    agua: { name: 'Agua', sec: 'Bebidas', uds: 6, litros: 1.5, ...comun },
  });
});

test('solo sugiere lo que se ha añadido antes, según se escribe', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await expect(page.locator('#opciones')).toContainText('Escribe el primer producto');
  await page.fill('#nuevo', 'lech');
  expect(await sugeridos(page)).toEqual([]);
  await expect(page.locator('#opciones')).toContainText('«Lech» es nuevo');
  for (const t of ['leche', 'pan de molde', 'limones', 'comida para gatos']) await preparar(page, t);
  await boton(page, 'Confirmar').click();
  await abrir(page);
  for (const [texto, esperado] of [['l', ['Limones', 'Leche']], ['le', ['Leche']], ['limon', ['Limones']], ['pa', ['Pan de molde']], ['mol', ['Pan de molde']], ['comida pa', ['Comida para gatos']], ['kiwi', []]]) {
    await page.fill('#nuevo', texto);
    expect(await sugeridos(page), texto).toEqual(esperado);
  }
});

test('enseña primero los últimos añadidos y aparte lo que ya está en la cesta', async ({ page }) => {
  await cargar(page, { a: producto('Arroz', 'Despensa', 'out', { t: 5 }), b: producto('Pan', 'Panadería', 'out', { t: 9 }), c: producto('Leche', 'Lácteos y huevos', 'need', { t: 7, uds: 2 }) });
  await abrir(page);
  await expect(page.locator('#opciones h3')).toHaveText(['Últimos añadidos', 'Ya en la cesta']);
  expect(await sugeridos(page)).toEqual(['Pan', 'Arroz', 'Leche']);
  // Al elegir uno, se marca sin cambiar de sitio y sin que salte el teclado.
  await page.locator('#nuevo').blur();
  await boton(page, 'Arroz').click();
  await boton(page, 'Más unidades').click();
  await boton(page, 'OK').click();
  await expect(page.locator('.si')).toHaveText('Arroz1 ud.');
  await expect(page.locator('#nuevo')).not.toBeFocused();
  expect(await sugeridos(page)).toEqual(['Pan', 'Arroz', 'Leche']);
});

test('al escribir y borrar no se rehacen las sugerencias', async ({ page }) => {
  await cargar(page, { a: producto('Arroz', 'Despensa'), b: producto('Pan', 'Panadería') });
  await abrir(page);
  await page.locator('[data-elegir="Arroz"]').evaluate(e => { window.arroz = e; });
  await page.fill('#nuevo', 'pa');
  expect(await sugeridos(page)).toEqual(['Pan']);
  await boton(page, 'Borrar lo escrito').click();
  expect(await page.locator('[data-elegir="Arroz"]').evaluate(e => e === window.arroz)).toBe(true);
});

test('si ya está en la cesta, cambia su cantidad en vez de repetirlo', async ({ page }) => {
  await cargar(page, { leche: producto('Leche', 'Lácteos y huevos', 'need', { uds: 2 }) });
  await abrir(page);
  await page.fill('#nuevo', 'leches');
  await page.press('#nuevo', 'Enter');
  await expect(page.locator('#fn')).toHaveValue('Leche');
  await expect(page.locator('#fu')).toHaveValue('2');
  await page.fill('#fu', '3');
  await page.press('#fu', 'Enter');
  await boton(page, 'Confirmar').click();
  expect(await cuantos(page)).toBe(1);
  expect(await guardado(page, 'leche')).toMatchObject({ uds: 3, st: 'need', n: 1 });
});

test('al salir sin confirmar pregunta qué hacer', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await preparar(page, 'leche');
  await boton(page, 'Volver a la cesta').click();
  await expect(page.locator('#pregunta')).toContainText('Sin confirmar: Leche.');
  await page.keyboard.press('Escape');
  await expect(page.locator('#anadir')).toBeVisible();
  await page.keyboard.press('Escape');
  await boton(page, 'Descartar').click();
  await expect(page.locator('#anadir')).toBeHidden();
  expect(await cuantos(page)).toBe(0);
  await abrir(page);
  await expect(page.locator('#contador')).toBeHidden();
  await preparar(page, 'pan');
  await boton(page, 'Volver a la cesta').click();
  await page.locator('#pregunta').getByRole('button', { name: 'Añadir' }).click();
  await expect(casilla(page, 'Pan')).toBeVisible();
  // Sin nada pendiente, vuelve directamente. Con teclado, el foco vuelve al botón.
  await abrir(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#anadir')).toBeHidden();
  await expect(page.locator('#abrir')).toBeFocused();
});

test('lo que falta por confirmar no se pierde al cerrar la página', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await preparar(page, 'leche', { uds: '6' });
  await page.reload();
  await abrir(page);
  await expect(page.locator('#cuantos')).toHaveText('1 producto añadido');
  await expect(page.locator('.si')).toHaveText('Leche6 uds.');
  await page.locator('.si').click();
  await boton(page, 'Quitar').click();
  await expect(page.locator('#contador')).toBeHidden();
});

test('se puede dejar de sugerir un producto', async ({ page }) => {
  await cargar(page, { a: producto('Lecje', 'Ninguna') });
  await abrir(page);
  await boton(page, 'Lecje').click();
  await boton(page, 'No sugerir más').click();
  expect(await sugeridos(page)).toEqual([]);
  await boton(page, 'Deshacer').click();
  expect(await sugeridos(page)).toEqual(['Lecje']);
});

test('«Confirmar» queda a la vista mientras se escribe con el teclado del móvil', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await preparar(page, 'leche');
  const y = async () => (await boton(page, 'Confirmar').boundingBox()).y;
  await expect.poll(y).toBeLessThan(60); // el teclado taparía la parte de abajo
  await page.locator('#nuevo').blur();
  await expect.poll(y).toBeGreaterThan(700);
  await page.focus('#nuevo');
  await expect.poll(y).toBeLessThan(60);
  await page.setViewportSize({ width: 360, height: 480 }); // el teclado encoge la página
  await expect.poll(y).toBeGreaterThan(400);
});

/* ---------- Lo que se escribe ---------- */
for (const [texto, esperado] of [
  ['2 kg patatas', { name: 'Patatas', sec: 'Fruta y verdura', kilos: 2 }],
  ['leche x6', { name: 'Leche', sec: 'Lácteos y huevos', uds: 6 }],
  ['500g carne picada', { name: 'Carne picada', sec: 'Carne y pescado', kilos: 0.5 }],
  ['3 latas de atún', { name: 'Latas de atún', sec: 'Despensa', uds: 3 }],
  ['0,5l nata', { name: 'Nata', sec: 'Lácteos y huevos', litros: 0.5 }],
  ['33 cl cerveza', { name: 'Cerveza', sec: 'Bebidas', litros: 0.33 }],
  ['medio kilo de carne picada', { name: 'Carne picada', sec: 'Carne y pescado', kilos: 0.5 }],
  ['una docena de huevos', { name: 'Huevos', sec: 'Lácteos y huevos', uds: 12 }],
  ['cuarto y mitad de jamón york', { name: 'Jamón york', sec: 'Carne y pescado', kilos: 0.375 }],
  ['litro y medio de leche', { name: 'Leche', sec: 'Lácteos y huevos', litros: 1.5 }],
  ['3/4 kg ternera', { name: 'Ternera', sec: 'Carne y pescado', kilos: 0.75 }],
  ['zumo de naranja', { name: 'Zumo de naranja', sec: 'Bebidas' }],
  ['pasta de dientes', { name: 'Pasta de dientes', sec: 'Higiene' }],
  ['7up', { name: '7up', sec: 'Bebidas' }],
  ['cuatro quesos', { name: 'Cuatro quesos', sec: 'Ninguna' }],
  ['leche entera Asturiana', { name: 'Leche entera Asturiana', sec: 'Lácteos y huevos' }],
  ['pimenton', { name: 'Pimentón', sec: 'Despensa' }],
  ['bolsa de patatas', { name: 'Bolsa de patatas', sec: 'Fruta y verdura' }],
  ['pienso para gatos', { name: 'Pienso para gatos', sec: 'Mascotas' }],
  ['regalo para Ana', { name: 'Regalo para Ana', sec: 'Ninguna' }],
]) test(`entiende «${texto}»`, async ({ page }) => {
  await cargar(page);
  await anadir(page, texto);
  expect(await page.evaluate(() => [...window.datos.values()])).toEqual([{ ...esperado, st: 'need', n: 0, t: expect.any(Number) }]);
});

test('con solo una cantidad no deja añadir', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  for (const t of ['', '2', 'medio kilo', '0,5 l']) {
    await page.fill('#nuevo', t);
    await expect(boton(page, 'Añadir'), t).toBeDisabled();
  }
});

test('cada producto conocido tiene su sección y su imagen', async ({ page }) => {
  await cargar(page);
  const r = await page.evaluate(() => {
    const nombres = Object.values(PRODUCTOS).flatMap(l => l.split(';').map(n => n.trim()));
    return {
      repetidos: nombres.length - new Set(nombres.map(Catalogo.clave)).size,
      sueltos: nombres.filter(n => Catalogo.seccion(n) === SIN_SECCION),
      sinColor: Object.values(SECCIONES).flatMap(s => s.grupos).filter(g => !GENERICAS[g]),
      imagenes: { productos: Object.keys(ILUSTRACIONES).sort(), grupos: Object.keys(GENERICAS).sort() },
    };
  });
  // Cada ilustración tiene su archivo, y no sobra ninguno.
  const archivos = carpeta => fs.readdirSync(path.join(__dirname, '..', 'img', carpeta)).map(f => f.replace('.svg', '')).sort();
  expect(r).toEqual({ repetidos: 0, sueltos: [], sinColor: [], imagenes: { productos: archivos('productos'), grupos: archivos('grupos') } });
});

test('usa la imagen propia, la genérica del grupo o la común', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'plátanos', 'chirimoya', 'cosa rara', 'otra cosa');
  const imagen = n => page.locator('#list li', { hasText: n }).locator('img');
  for (const n of ['Plátanos', 'Chirimoya', 'Cosa rara']) await expect.poll(() => imagen(n).evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  const src = n => imagen(n).getAttribute('src');
  expect(await src('Plátanos')).not.toBe(await src('Chirimoya'));
  expect(await src('Cosa rara')).toBe(await src('Otra cosa'));
});

/* ---------- Ficha ---------- */
test('edita y quita de la cesta, con opción de deshacer', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'patatas');
  await boton(page, 'Editar Patatas').click();
  await page.fill('#fn', 'Patatas nuevas');
  await page.fill('#fm', '3');
  await page.selectOption('#fs', 'Ninguna');
  await boton(page, 'Guardar').click();
  await expect(page.locator('#list')).toContainText('3 kg'); // al peso, salen elegidos los kilos
  expect(await guardado(page, 'patatas')).toMatchObject({ name: 'Patatas nuevas', kilos: 3, sec: 'Ninguna' });
  await boton(page, 'Editar Patatas nuevas').click();
  await boton(page, 'Quitar de la cesta').click();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await boton(page, 'Deshacer').click();
  await expect(casilla(page, 'Patatas nuevas')).toBeVisible();
  await boton(page, 'Editar Patatas nuevas').click();
  await boton(page, 'Quitar de la cesta').click();
  await abrir(page);
  expect(await sugeridos(page)).toEqual(['Patatas nuevas']);
});

test('no permite dos productos con el mismo nombre al editar', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'leche', 'pan');
  await boton(page, 'Editar Pan').click();
  await page.fill('#fn', 'leches');
  await expect(page.locator('#fs')).toHaveValue('Lácteos y huevos'); // la sección sigue al nombre
  await boton(page, 'Guardar').click();
  await expect(page.locator('#ficha')).toBeVisible();
  expect(await page.locator('#fn').evaluate(e => e.validationMessage)).toContain('ya está en la cesta');
  expect((await guardado(page, 'pan')).name).toBe('Pan');
});

test('los botones cambian unidades y litros, y vuelven a dejarlos vacíos', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await page.fill('#nuevo', 'leche');
  await boton(page, 'Añadir').click();
  await expect(page.locator('#fu')).toHaveValue('');
  await expect(page.locator('#fm')).toHaveValue('');
  await expect(boton(page, 'Menos unidades')).toBeDisabled();
  for (let i = 0; i < 3; i++) await boton(page, 'Más unidades').click();
  await boton(page, 'Menos unidades').click();
  await expect(page.locator('#fu')).toHaveValue('2');
  await boton(page, 'Más cantidad').click();
  await expect(page.locator('#fm')).toHaveValue('0,5');
  await boton(page, 'Menos cantidad').click();
  await expect(page.locator('#fm')).toHaveValue('');
  await boton(page, 'OK').click();
  await expect(page.locator('.si')).toHaveText('Leche2 uds.');
});

/* ---------- Cesta ---------- */
test('se seleccionan tocando la tarjeta y se quedan en su sitio', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'leche', 'pan', 'tomates');
  const orden = await page.locator('#list b').allTextContents();
  await expect(boton(page, 'Marcar como comprado')).toBeHidden();
  await page.locator('#list li', { hasText: 'Leche' }).getByText('Leche').click();
  await expect(casilla(page, 'Leche')).toBeChecked();
  await expect(page.locator('#faltan')).toHaveText('Faltan 2');
  await expect(boton(page, 'Marcar como comprado')).toBeVisible();
  await expect(boton(page, 'Añadir a la cesta')).toBeVisible();
  expect(await page.locator('#list b').allTextContents()).toEqual(orden);
  await casilla(page, 'Leche').click();
  await expect(casilla(page, 'Leche')).not.toBeChecked();
  await expect(boton(page, 'Marcar como comprado')).toBeHidden();
  // Marcar no rehace la tarjeta: así se anima y no se pierde el foco.
  await page.locator('#list li').first().evaluate(e => { window.primera = e; });
  await page.getByRole('checkbox').first().click();
  expect(await page.locator('#list li').first().evaluate(e => e === window.primera && e.contains(document.activeElement))).toBe(true);
});

test('marca como comprados tras confirmarlo, con opción de deshacer', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'leche', '2 kg patatas', 'pan');
  await casilla(page, 'Leche').click();
  await casilla(page, 'Patatas').click();
  await boton(page, 'Marcar 2 como comprados').click();
  await expect(page.locator('#pregunta')).toContainText('Patatas y Leche saldrán de la cesta.');
  await boton(page, 'Cancelar').click();
  await expect(page.locator('#list li')).toHaveCount(3);
  await boton(page, 'Marcar 2 como comprados').click();
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#list li')).toHaveCount(1);
  expect(await guardado(page, 'patatas')).toEqual({ name: 'Patatas', sec: 'Fruta y verdura', st: 'out', n: 1, t: expect.any(Number) });
  await boton(page, 'Deshacer').click();
  await expect(page.locator('#list li')).toHaveCount(3);
  await expect(casilla(page, 'Patatas')).toBeChecked();
  expect(await guardado(page, 'patatas')).toMatchObject({ kilos: 2, n: 0 });
  // Lo comprado se sugiere la próxima vez, sin la cantidad de antes.
  await boton(page, 'Marcar 2 como comprados').click();
  await boton(page, 'Confirmar').click();
  await abrir(page);
  expect(await sugeridos(page)).toEqual(['Patatas', 'Leche', 'Pan']);
  await boton(page, 'Patatas').click();
  await expect(page.locator('#fm')).toHaveValue('');
});

test('selecciona todo, o solo la sección elegida', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'leche', 'pan', 'huevos', 'agua');
  await boton(page, 'Lácteos').click();
  await expect(page.locator('#list li')).toHaveCount(2);
  await boton(page, 'Seleccionar todo').click();
  await expect(boton(page, 'Marcar 2 como comprados')).toBeVisible();
  await boton(page, 'Todos').click();
  await boton(page, 'Seleccionar todo').click();
  await expect(page.locator('#faltan')).toHaveText('Todo listo');
  await boton(page, 'Quitar selección').click();
  await expect(page.locator('#list li.si')).toHaveCount(0);
  // Al vaciar una sección, vuelve a «Todos».
  await boton(page, 'Lácteos').click();
  await boton(page, 'Seleccionar todo').click();
  await boton(page, 'Marcar 2 como comprados').click();
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#list li')).toHaveCount(2);
  await expect(boton(page, 'Todos')).toHaveAttribute('aria-pressed', 'true');
});

test('muestra dos productos por fila en tarjetas bajas', async ({ page }) => {
  await cargar(page);
  await anadir(page, '2 paquetes de servilletas de papel extragrandes para la cena', 'leche', '6 huevos camperos', 'pan', 'café molido');
  const c = await page.locator('#list li').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [r.left, r.top, r.height]));
  expect(c[0][1]).toBe(c[1][1]);
  expect(c[0][0]).toBeLessThan(c[1][0]);
  for (const [, , alto] of c.slice(0, 4)) expect(alto).toBeLessThan(66);
  expect(c[4][2]).toBeLessThan(90); // el nombre largo se lee entero
});

for (const [width, sinFuente] of [[320], [360], [360, true], [768], [1280]]) test(`cabe en ${width} px${sinFuente ? ' sin la fuente' : ''}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 780 });
  await cargar(page, { a: producto('Desengrasante limpiacristales', 'Limpieza y hogar'), b: producto('Champiñones laminados', 'Fruta y verdura', 'cart', { uds: 100, kilos: 1.255 }), ...Object.fromEntries([...Array(12)].map((_, i) => [i, producto(`Producto ${i}`, 'Ninguna', 'cart')])) });
  if (sinFuente) await page.addStyleTag({ content: 'body { font-family: "DejaVu Sans", Verdana, sans-serif }' }); // mientras carga la nuestra puede verse otra más ancha
  const sobra = () => page.evaluate(() => ['html', '#anadir', '#opciones', '#ficha', '.linea + .linea', '#barra'].map(s => document.querySelector(s)).map(e => e.scrollWidth - e.clientWidth));
  expect(await sobra()).toEqual([0, 0, 0, 0, 0, 0]);
  await abrir(page);
  await preparar(page, '2 paquetes de servilletas de papel extragrandes para la cena');
  expect(await sobra()).toEqual([0, 0, 0, 0, 0, 0]);
  await boton(page, 'Desengrasante limpiacristales').click();
  expect(await sobra()).toEqual([0, 0, 0, 0, 0, 0]);
});

/* ---------- Conexión ---------- */
const CESTA = { leche: producto('Leche', 'Lácteos y huevos', 'need', { litros: 1 }), pan: producto('Pan', 'Panadería', 'need') };
const cortar = (page, red) => page.addInitScript(r => { window.red ??= r; }, red);

test('sin conexión enseña la última lista y guarda los cambios al volver', async ({ page }) => {
  await cortar(page, { copia: true, error: 'unavailable' });
  await cargar(page, CESTA);
  await page.context().setOffline(true);
  await casilla(page, 'Leche').click();
  await anadir(page, 'huevos');
  await expect(page.locator('#msg')).toContainText('Sin conexión');
  await expect(casilla(page, 'Leche')).toBeChecked();
  expect((await guardado(page, 'leche')).st).toBe('need');
  await page.context().setOffline(false);
  await page.evaluate(() => window.volver());
  await expect.poll(async () => (await guardado(page, 'leche')).st).toBe('cart');
  await expect.poll(() => cuantos(page)).toBe(3);
  await expect(page.locator('#msg')).toBeHidden();
});

test('una copia vacía no se toma por una cesta vacía', async ({ page }) => {
  await cortar(page, { copia: true });
  await page.addInitScript(simular, {});
  await page.goto(URL_APP);
  await expect(page.locator('#count')).toHaveText('Cargando la cesta…');
  await expect(page.locator('#empty')).toBeHidden();
  await page.evaluate(() => window.volver());
  await expect(page.locator('#empty')).toBeVisible();
});

test('lo que no se pudo guardar se guarda al volver a abrir', async ({ page }) => {
  await cargar(page, CESTA);
  await page.evaluate(() => { window.red.error = 'unavailable'; });
  await casilla(page, 'Pan').click();
  await anadir(page, 'huevos');
  await page.reload();
  await expect(casilla(page, 'Huevos')).toBeVisible();
  await expect.poll(async () => (await guardado(page, 'pan')).st).toBe('cart');
  await expect.poll(() => cuantos(page)).toBe(3);
});

test('guarda de pocos en pocos y repite lo que falla', async ({ page }) => {
  await cargar(page, Object.fromEntries([...Array(40)].map((_, i) => [`p${i}`, producto(`Producto ${i}`, 'Ninguna', 'need')])));
  await page.evaluate(() => { window.red.espera = 5; window.red.error = 'resource_exhausted'; setTimeout(() => { window.red.error = null; }, 60); });
  await boton(page, 'Seleccionar todo').click();
  await expect(page.locator('#list li.si')).toHaveCount(40);
  await expect.poll(() => page.evaluate(() => [...window.datos.values()].filter(x => x.st === 'cart').length), { timeout: 8000 }).toBe(40);
  expect(await page.evaluate(() => window.red.maximo)).toBeLessThan(5);
  await expect(page.locator('#toast')).toBeHidden();
});

test('si no se puede guardar, vuelve atrás, avisa y no pierde lo añadido', async ({ page }) => {
  await cargar(page, CESTA);
  await page.evaluate(() => { window.red.error = 'quota_exceeded'; });
  await casilla(page, 'Leche').click();
  await expect(page.locator('#toast')).toContainText('No se ha podido guardar');
  await expect(casilla(page, 'Leche')).not.toBeChecked();
  await anadir(page, '6 huevos');
  await expect(page.locator('#list li')).toHaveCount(2);
  await abrir(page);
  await expect(page.locator('.si')).toHaveText('Huevos6 uds.'); // sigue preparado
});

test('no parpadea mientras llega la confirmación del guardado', async ({ page }) => {
  await cargar(page, CESTA);
  await page.evaluate(() => {
    window.red.retraso = 2200;
    window.vistos = [];
    const c = document.querySelector('#list [role=checkbox]');
    new MutationObserver(() => window.vistos.push(c.getAttribute('aria-checked'))).observe(c, { attributes: true });
  });
  await casilla(page, 'Leche').click();
  await page.waitForTimeout(2600);
  expect(new Set(await page.evaluate(() => window.vistos))).toEqual(new Set(['true']));
});

/* ---------- Dos móviles a la vez ---------- */
test('al confirmar la compra respeta lo que otro móvil haya cambiado', async ({ page }) => {
  await cargar(page, CESTA);
  await boton(page, 'Seleccionar todo').click();
  await boton(page, 'Marcar 2 como comprados').click();
  await page.evaluate(() => window.otroMovil('leche', { ...window.datos.get('leche'), st: 'need', litros: 3 }));
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#list .texto')).toHaveText(['Leche3 L']);
  expect(await guardado(page, 'leche')).toMatchObject({ st: 'need', litros: 3, n: 1 });
});

test('si otro móvil borra el producto que se edita, no falla ni se pierde lo escrito', async ({ page }) => {
  await cargar(page, CESTA);
  await boton(page, 'Editar Leche').click();
  await page.evaluate(() => window.otroMovil('leche'));
  await boton(page, 'Quitar de la cesta').click();
  await expect(page.locator('#ficha')).toBeHidden();
  await boton(page, 'Editar Pan').click();
  await page.evaluate(() => window.otroMovil('pan'));
  await page.fill('#fu', '4');
  await boton(page, 'Guardar').click();
  await expect(page.locator('#list .texto')).toHaveText(['Pan4 uds.']);
});

/* ---------- Nada se pierde ni se confunde ---------- */
test('al confirmar pregunta por lo escrito sin añadir', async ({ page }) => {
  await cargar(page, CESTA);
  await abrir(page);
  await preparar(page, 'sal');
  await page.fill('#nuevo', '6 huevos');
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#pregunta')).toContainText('¿Añadir también «Huevos»?');
  await page.keyboard.press('Escape'); // sigue como estaba
  await expect(page.locator('#nuevo')).toHaveValue('6 huevos');
  await boton(page, 'Confirmar').click();
  await page.locator('#pregunta').getByRole('button', { name: 'Añadir' }).click();
  await expect(page.locator('#list li')).toHaveCount(4);
  expect(await guardado(page, 'huevos')).toMatchObject({ uds: 6, sec: 'Lácteos y huevos', st: 'need' });
  // Si ya está preparado, solo pregunta cuando cambia la cantidad.
  await abrir(page);
  await preparar(page, 'arroz');
  await page.fill('#nuevo', '3 arroz');
  await boton(page, 'Confirmar').click();
  await page.locator('#pregunta').getByRole('button', { name: 'No' }).click();
  await expect(casilla(page, 'Arroz')).toBeVisible();
  await abrir(page);
  await preparar(page, 'uvas');
  await page.fill('#nuevo', 'uva');
  await boton(page, 'Confirmar').click();
  await expect(casilla(page, 'Uvas')).toBeVisible();
});

test('la cantidad escrita manda sobre la que ya tenía', async ({ page }) => {
  await cargar(page, { a: producto('Aceitunas', 'Despensa', 'need', { uds: 2, litros: 1 }) });
  await abrir(page);
  await preparar(page, '2 kg aceitunas');
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#list .texto')).toHaveText(['Aceitunas2 uds. · 2 kg']);
});

test('desde «Añadir» no se cambia el nombre a otro que ya está', async ({ page }) => {
  await cargar(page, CESTA);
  await abrir(page);
  await page.locator('[data-elegir="Leche"]').click();
  await expect(page.locator('#fn')).not.toBeEditable(); // para cambiar el nombre de lo que está en la cesta, se edita desde allí
  await boton(page, 'Cancelar').click();
  await preparar(page, 'huevos', { uds: '12' });
  await preparar(page, 'sal');
  for (const [nombre, mensaje] of [['huevo', 'Huevos ya está añadido'], ['leches', 'Leche ya está en la cesta']]) {
    await page.locator('[data-elegir="Sal"]').click();
    await page.fill('#fn', nombre);
    await boton(page, 'OK').click();
    expect(await page.locator('#fn').evaluate(e => e.validationMessage)).toBe(mensaje);
    await boton(page, 'Cerrar').click();
  }
  await expect(page.locator('#cuantos')).toHaveText('2 productos añadidos');
});

test('entiende los miles escritos con punto', async ({ page }) => {
  await cargar(page);
  const leido = await page.evaluate(() => ['1.000 g harina', '1.500 ml agua', '1.500 kg patatas', '1.5 l leche', '1.000 servilletas'].map(Catalogo.interpretar));
  expect(leido).toEqual([{ name: 'Harina', kilos: 1 }, { name: 'Agua', litros: 1.5 }, { name: 'Patatas', kilos: 1.5 }, { name: 'Leche', litros: 1.5 }, { name: 'Servilletas', uds: 1000 }]);
});

test('reconoce productos corrientes', async ({ page }) => {
  await cargar(page);
  const sueltos = await page.evaluate(() => ['peperoni', 'nuggets', 'solomillo', 'cheddar', 'spaghetti', 'chuches', 'kit kat', 'toallitas', 'vasos', 'guantes', 'maizena', 'carbón'].filter(n => Catalogo.seccion(n) === SIN_SECCION));
  expect(sueltos).toEqual([]);
});

test('lo guardado sin sección se reconoce al volver a añadirlo', async ({ page }) => {
  await cargar(page, { a: producto('Peperoni', 'Ninguna') });
  await abrir(page);
  await page.locator('[data-elegir]').click();
  await expect(page.locator('#fs')).toHaveValue('Carne y pescado');
});

test('soltar el ratón fuera de la ficha no la cierra; tocar fuera, sí', async ({ page }) => {
  await cargar(page, CESTA);
  await boton(page, 'Editar Leche').click();
  const { x, y, height } = await page.locator('#fn').boundingBox();
  await page.mouse.move(x + 60, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(2, y + height / 2);
  await page.mouse.up();
  await expect(page.locator('#ficha')).toBeVisible();
  await page.mouse.click(180, 700);
  await expect(page.locator('#ficha')).toBeHidden();
});

test('pulsar dos veces OK no abre otra cosa ni falla', async ({ page }) => {
  await cargar(page, Object.fromEntries([...Array(30)].map((_, i) => [`p${i}`, producto(`Producto ${i}`, 'Ninguna')])));
  await abrir(page);
  await page.fill('#nuevo', 'leche');
  await boton(page, 'Añadir').click();
  await boton(page, 'OK').dblclick();
  await expect(page.locator('#cuantos')).toHaveText('1 producto añadido');
  await expect(page.locator('#ficha')).toBeHidden();
});

test('con teclado, el foco sigue en la sugerencia elegida', async ({ page }) => {
  await cargar(page, { a: producto('Arroz', 'Despensa'), b: producto('Pan', 'Panadería') });
  await abrir(page);
  await boton(page, 'Pan').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#ficha')).toBeVisible();
  await boton(page, 'OK').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cuantos')).toHaveText('1 producto añadido');
  await expect(page.locator('[data-elegir="Pan"]')).toBeFocused();
});

test('lo que queda sin confirmar se ve en el botón de añadir', async ({ page }) => {
  await cargar(page);
  await abrir(page);
  await preparar(page, 'leche');
  await page.reload();
  await expect(page.locator('#abrir')).toHaveAttribute('data-n', '1');
  await page.locator('#abrir').click();
  await boton(page, 'Confirmar').click();
  await expect(page.locator('#abrir')).not.toHaveAttribute('data-n');
});

test('si la página se actualiza, la sección elegida a mano se conserva', async ({ page }) => {
  await cargar(page, CESTA);
  await boton(page, 'Editar Leche').click();
  await page.selectOption('#fs', 'Mascotas');
  await page.addInitScript(() => {
    const use = window.claude.use;
    window.claude = { use, hot: { data: { texto: '', anadir: false, filtro: 'Todos', borrador: [], ficha: { modo: 'editar', id: 'leche', de: 'lech', v: ['Leche', 'Mascotas', '3', ''], kilos: false } } } };
  });
  await page.reload();
  await expect(page.locator('#fs')).toHaveValue('Mascotas');
  await expect(page.locator('#fu')).toHaveValue('3');
  await page.fill('#fn', 'Pan rallado');
  await expect(page.locator('#fs')).toHaveValue('Mascotas');
});

test.describe('con animaciones', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('al comprar, las demás tarjetas se deslizan a su sitio y no queda rastro de la que sale', async ({ page }) => {
    await cargar(page, { a: producto('Arroz', 'Despensa', 'cart'), b: producto('Garbanzos', 'Despensa', 'need'), c: producto('Lentejas', 'Despensa', 'need') });
    await boton(page, 'Marcar como comprado').click();
    await page.evaluate(() => {
      window.pasos = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (pasos, ...resto) { window.pasos.push([this.innerText.trim(), Object.keys(pasos).join()]); return animate.call(this, pasos, ...resto); };
    });
    await boton(page, 'Confirmar').click();
    await expect.poll(() => page.evaluate(() => window.pasos)).toEqual([['Garbanzos', 'translate'], ['Lentejas', 'translate'], ['Arroz', 'opacity,scale']]);
    await expect(page.locator('#principal > li')).toHaveCount(0);
    await expect(page.locator('#list .texto')).toHaveText(['Garbanzos', 'Lentejas']);
  });

  test('mientras se cierra una ficha ya se puede tocar lo de detrás', async ({ page }) => {
    await cargar(page, { a: producto('Arroz', 'Despensa', 'need') });
    await boton(page, 'Editar Arroz').click();
    const debajo = await page.evaluate(() => {
      document.querySelector('#ficha').close();
      const { x, y } = document.querySelector('.elegir').getBoundingClientRect();
      return { sigue: getComputedStyle(document.querySelector('#ficha')).display, toca: document.elementFromPoint(x + 60, y + 20).closest('.elegir') !== null };
    });
    expect(debajo).toEqual({ sigue: 'block', toca: true });
    await expect(page.locator('#ficha')).toBeHidden();
  });
});

test('no anima nada si el móvil pide reducir el movimiento', async ({ page }) => {
  await cargar(page, { a: producto('Arroz', 'Despensa', 'cart'), b: producto('Pan', 'Panadería', 'need') });
  const animaciones = () => page.evaluate(() => document.getAnimations().length);
  await boton(page, 'Marcar como comprado').click();
  expect(await animaciones()).toBe(0);
  await boton(page, 'Confirmar').click();
  expect(await animaciones()).toBe(0);
  await abrir(page);
  expect(await animaciones()).toBe(0);
});
