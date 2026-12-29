{
const $ = id => document.getElementById(id);
const { normalizar, seccion, ilustracion, interpretar, cambiarCantidad } = Catalogo;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const SECS = Object.keys(SECCIONES);
const BASICOS = ['Leche', 'Pan', 'Huevos', 'Tomates', 'Plátanos', 'Yogures', 'Pollo', 'Arroz', 'Aceite de oliva', 'Papel higiénico'];
const icono = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const MAS = icono('M12 5v14M5 12h14'), MENOS = icono('M5 12h14'), OK = icono('M5 12.5l4.5 4.5L19 7.5');

let filtro = 'Todos', editando = null, deshacer = null, reloj;

const almacen = crearAlmacen({
  alCambiar: () => { pintar(); reabrir(); },
  alFallar: () => avisar('No se ha podido guardar. Revisa la conexión.'),
  alEstado: t => { $('msg').textContent = t; $('msg').hidden = !t; },
});
const guardar = almacen.guardar;
const secDe = x => SECS.includes(x.sec) ? x.sec : 'Otros';
const con = st => [...almacen.items].filter(([, x]) => x.st === st)
  .sort(([, a], [, b]) => SECS.indexOf(secDe(a)) - SECS.indexOf(secDe(b)) || String(a.name).localeCompare(String(b.name), 'es'));

/* ---------- Dibujo ---------- */
// Se añade un contorno oscuro para que todas parezcan de la misma mano. Sin ilustración conocida, se muestra la inicial.
const BORDE = '<filter id="borde" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#4a3426"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
const imagenes = {};
const imagen = i => imagenes[i] ??= `<img alt="" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-5 -5 138 138">${BORDE}<g filter="url(#borde)">${ILUSTRACIONES[i].dibujo}</g></svg>`)}">`;
const dibujo = (name, sec) => {
  const i = ilustracion(name);
  return i
    ? `<span class="dibujo f-${ILUSTRACIONES[i].fondo}" aria-hidden="true">${imagen(i)}</span>`
    : `<span class="dibujo inicial ${SECCIONES[sec].clave}" aria-hidden="true">${esc([...String(name)][0])}</span>`;
};
const etiqueta = sec => `<span class="etiqueta ${SECCIONES[sec].clave}">${SECCIONES[sec].corto}</span>`;
// El dibujo y el nombre abren la edición; el círculo marca.
const detalle = (id, x) => `<button class="detalle" data-editar="${esc(id)}" aria-label="Editar ${esc(x.name)}"><span>${esc(x.name)}</span></button>`;
const marca = (id, x, si) => `<button class="tick" role="checkbox" aria-checked="${si}" data-marcar="${esc(id)}" aria-label="${esc(x.name)}"><i>${OK}</i></button>`;

const pasos = (id, x) => {
  const menos = cambiarCantidad(x.qty, -1), mas = cambiarCantidad(x.qty, 1);
  if (mas === null) return `<div class="pasos libre"><b>${esc(x.qty)}</b></div>`;
  return `<div class="pasos"><button data-menos="${esc(id)}" aria-label="Quitar cantidad de ${esc(x.name)}"${menos === null ? ' disabled' : ''}>${MENOS}</button><b>${esc(x.qty || '1')}</b><button data-mas="${esc(id)}" aria-label="Añadir cantidad de ${esc(x.name)}">${MAS}</button></div>`;
};
const tarjeta = ([id, x]) => `<li>${dibujo(x.name, secDe(x))}${detalle(id, x)}${marca(id, x, false)}
  <div class="fila">${pasos(id, x)}${etiqueta(secDe(x))}</div></li>`;
const enCarro = ([id, x]) => `<li>${dibujo(x.name, secDe(x))}${detalle(id, x)}<small>${esc(x.qty)}</small>${marca(id, x, true)}</li>`;

function pintar() {
  if (!almacen.listo) return;
  const foco = Object.entries(document.activeElement?.dataset || {})[0];
  const faltan = con('need'), carro = con('cart'), total = faltan.length + carro.length;
  const presentes = SECS.filter(s => faltan.some(([, x]) => secDe(x) === s));
  if (!presentes.includes(filtro)) filtro = 'Todos';

  $('abrir').disabled = false;
  $('count').textContent = !total ? 'La lista está vacía' : !faltan.length ? 'Ya está todo en el carro' : faltan.length === 1 ? 'Falta 1 producto' : `Faltan ${faltan.length} productos`;
  $('resumen').hidden = !carro.length;
  const hecho = total ? Math.round(carro.length / total * 100) : 0;
  $('estado').hidden = !total;
  $('avance').textContent = `${carro.length} de ${total}`;
  $('porcentaje').textContent = `${hecho} %`;
  $('relleno').style.width = `${hecho}%`;
  $('rf').textContent = faltan.length;
  $('rc').textContent = carro.length;
  $('filtros').hidden = presentes.length < 2;
  $('filtros').innerHTML = ['Todos', ...presentes].map(s => `<button data-filtro="${s}" aria-pressed="${s === filtro}">${SECCIONES[s]?.corto || s}</button>`).join('');
  $('list').innerHTML = faltan.filter(([, x]) => filtro === 'Todos' || secDe(x) === filtro).map(tarjeta).join('');
  $('done').innerHTML = carro.map(enCarro).join('');
  $('cart').hidden = !carro.length;
  $('empty').hidden = total > 0;
  sugerir();
  if (foco) document.querySelector(`[data-${foco[0]}="${CSS.escape(foco[1])}"]`)?.focus({ preventScroll: true });
}

function sugerir() {
  const q = normalizar($('nuevo').value);
  // «Pan» no se sugiere si ya está «Pan de hogaza».
  const enLista = [...con('need'), ...con('cart')].map(([, x]) => `${normalizar(x.name)} `);
  const comprados = con('out').map(([, x]) => x).sort((a, b) => (b.n || 0) - (a.n || 0));
  const conocidos = new Set(comprados.map(x => normalizar(x.name)));
  const todos = [...comprados, ...BASICOS.filter(b => !conocidos.has(normalizar(b))).map(name => ({ name, sec: seccion(name) }))]
    .filter(x => !enLista.some(n => n.startsWith(`${normalizar(x.name)} `)));
  const html = l => l.map(x => `<button data-rapido="${esc(x.name)}">${dibujo(x.name, secDe(x))}<span>${esc(x.name)}</span>${MAS}</button>`).join('');
  $('habituales').hidden = !todos.length;
  for (const caja of document.querySelectorAll('[data-sug]')) {
    const buscar = $('hoja').contains(caja) && q;
    caja.innerHTML = html(todos.filter(x => !buscar || normalizar(x.name).includes(q)).slice(0, +caja.dataset.sug));
  }
  const p = interpretar($('nuevo').value);
  $('previa').hidden = !p;
  if (p) $('previa').innerHTML = `${dibujo(p.name, seccion(p.name))}<span>${esc(p.name)}${p.qty ? ` · ${esc(p.qty)}` : ''}</span>${etiqueta(seccion(p.name))}`;
}

function avisar(texto, alDeshacer) {
  clearTimeout(reloj);
  $('aviso').textContent = texto;
  if ($('hoja').open) return;
  $('tt').textContent = texto;
  deshacer = alDeshacer || null;
  $('undo').hidden = !alDeshacer;
  $('toast').hidden = false;
  reloj = setTimeout(() => { $('toast').hidden = true; }, 6000);
}

/* ---------- Acciones ---------- */
function anadir(texto) {
  const p = almacen.listo && interpretar(texto);
  if (!p) return;
  const igual = [...almacen.items].find(([, x]) => normalizar(x.name) === normalizar(p.name));
  if (igual) {
    const [id, x] = igual;
    if (x.st === 'need' && (!p.qty || p.qty === x.qty)) return avisar(`${x.name} ya está en la lista`);
    guardar(id, { ...x, qty: p.qty || (x.st === 'need' ? x.qty : ''), st: 'need' });
  } else {
    let id = normalizar(p.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'p';
    if (almacen.items.has(id)) id += '-' + Math.random().toString(36).slice(2, 8);
    guardar(id, { ...p, sec: seccion(p.name), st: 'need', n: 0 });
  }
  avisar(`Añadido: ${p.name}`);
}
const vaciarCampo = () => { $('nuevo').value = ''; sugerir(); recordar(); };
const cantidad = (id, sentido) => {
  const x = almacen.items.get(id), qty = x && cambiarCantidad(x.qty, sentido);
  if (x && qty !== null) guardar(id, { ...x, qty });
};
function abrirHoja() { $('aviso').textContent = ''; $('toast').hidden = true; $('hoja').showModal(); $('nuevo').focus(); recordar(); }
function abrirEdicion(id, valores) {
  const x = almacen.items.get(id);
  if (!x) return;
  editando = id;
  [$('en').value, $('eq').value, $('es').value] = valores || [x.name, x.qty || '', secDe(x)];
  $('dlg').showModal();
  recordar();
}

const ACCIONES = {
  marcar: id => { const x = almacen.items.get(id); if (x) guardar(id, { ...x, st: x.st === 'cart' ? 'need' : 'cart' }); },
  editar: id => abrirEdicion(id),
  mas: id => cantidad(id, 1),
  menos: id => cantidad(id, -1),
  filtro: s => { filtro = s; pintar(); recordar(); },
  rapido: n => { anadir(n); vaciarCampo(); },
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-cerrar]') || e.target.matches('dialog')) {
    const d = e.target.closest('dialog'), r = d.getBoundingClientRect();
    if (e.target !== d || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    return;
  }
  const b = e.target.closest('button');
  if (b) for (const [k, v] of Object.entries(b.dataset)) ACCIONES[k]?.(v);
});
$('estado').onclick = e => { e.preventDefault(); ($('cart').hidden ? $('principal') : $('cart')).scrollIntoView({ block: 'start' }); };
$('abrir').onclick = abrirHoja;
$('add').onsubmit = e => { e.preventDefault(); anadir($('nuevo').value); vaciarCampo(); $('nuevo').focus(); };
$('nuevo').oninput = () => { $('aviso').textContent = ''; sugerir(); recordar(); };
$('clear').onclick = () => {
  const c = con('cart');
  c.forEach(([id, x]) => guardar(id, { ...x, st: 'out', n: (x.n || 0) + 1 }));
  avisar('Compra terminada', () => c.forEach(([id, x]) => guardar(id, x)));
};
$('undo').onclick = () => { $('toast').hidden = true; deshacer?.(); };
$('es').innerHTML = SECS.map(s => `<option>${s}</option>`).join('');
$('ef').oninput = () => recordar();
$('ef').onsubmit = e => {
  e.preventDefault();
  const x = almacen.items.get(editando), name = $('en').value.trim();
  if (!name) return;
  if (x) guardar(editando, { ...x, name, qty: $('eq').value.trim(), sec: $('es').value });
  $('dlg').close();
};
$('del').onclick = () => {
  const id = editando, x = almacen.items.get(id);
  $('dlg').close();
  if (x) { guardar(id, null); avisar(`Eliminado: ${x.name}`, () => guardar(id, x)); }
};
$('dlg').onclose = () => { editando = null; recordar(); };
$('hoja').onclose = () => recordar();

/* ---------- Conserva lo que se está escribiendo si la página se actualiza ---------- */
let porAbrir = null;
const hot = window.claude?.hot;
function recordar() { hot?.snapshot?.(() => ({ t: $('nuevo').value, hoja: $('hoja').open, filtro, id: editando, v: [$('en').value, $('eq').value, $('es').value] })); }
function reabrir() {
  if (!porAbrir || !almacen.listo) return;
  const p = porAbrir;
  porAbrir = null;
  $('nuevo').value = p.t || '';
  if (p.filtro) filtro = p.filtro;
  pintar();
  if (p.hoja) abrirHoja(); else if (p.id) abrirEdicion(p.id, p.v);
}
const recuperar = d => { if (d && Object.keys(d).length) { porAbrir = d; reabrir(); } };
hot?.ready ? hot.ready(recuperar) : recuperar(hot?.data);

almacen.iniciar();
}
