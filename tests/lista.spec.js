const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');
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
const abrir = page => boton(page, 'Añadir a la cesta').click();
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
      sinImagen: Object.values(SECCIONES).flatMap(s => s.grupos).filter(g => !GENERICAS[g]),
    };
  });
  expect(r).toEqual({ repetidos: 0, sueltos: [], sinImagen: [] });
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

test('entiende las cantidades y secciones de versiones anteriores', async ({ page }) => {
  await cargar(page, { a: producto('Tomates', 'Fruta y verdura', 'need', { qty: '2 kg' }), b: producto('Quinoa', 'Otros', 'need', { qty: '' }) });
  await expect(page.locator('#list li', { hasText: 'Tomates' })).toContainText('2 kg');
  await boton(page, 'Editar Tomates').click();
  await expect(page.locator('#kilos')).toBeChecked();
  await expect(page.locator('#fm')).toHaveValue('2');
  await boton(page, 'Cerrar').click();
  await boton(page, 'Editar Quinoa').click();
  await expect(page.locator('#fs')).toHaveValue('Despensa');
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

test('si no se puede guardar, vuelve atrás y avisa', async ({ page }) => {
  await cargar(page);
  await anadir(page, 'leche');
  await page.evaluate(() => { window.datos.set = () => { throw new Error('sin red'); }; });
  await casilla(page, 'Leche').click();
  await expect(page.locator('#toast')).toContainText('No se ha podido guardar');
  await expect(casilla(page, 'Leche')).not.toBeChecked();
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
