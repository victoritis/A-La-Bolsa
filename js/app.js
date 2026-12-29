{
const $ = id => document.getElementById(id);
const { normalizar, clave, seccion, buscar, interpretar, cambiarCantidad } = Catalogo;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const SECS = Object.keys(SECCIONES);
const BASICOS = ['Leche', 'Pan', 'Huevos', 'Tomates', 'Plátanos', 'Yogures', 'Pollo', 'Arroz', 'Aceite de oliva', 'Papel higiénico', 'Manzanas', 'Patatas', 'Cebollas', 'Queso', 'Macarrones', 'Café', 'Agua', 'Detergente'];
const icono = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const MAS = icono('M12 5v14M5 12h14'), OK = icono('M5 12.5l4.5 4.5L19 7.5'), ABAJO = icono('M6 9l6 6 6-6');

const RECIENTES = 'Recientes';
let filtro = 'Todos', pestana = RECIENTES, grupo = null, recientes = [], seccionAuto, editando = null, deshacer = null, reloj;

const almacen = crearAlmacen({
  alCambiar: () => { pintar(); reabrir(); },
  alFallar: () => avisar('No se ha podido guardar. Revisa la conexión.'),
  alEstado: t => { $('msg').textContent = t; $('msg').hidden = !t; },
});
const guardar = almacen.guardar;
// «Otros» es de versiones anteriores: se vuelve a mirar en el catálogo.
const secDe = x => x.sec === 'Otros' ? seccion(x.name) : SECCIONES[x.sec] ? x.sec : SIN_SECCION;
const con = st => [...almacen.items].filter(([, x]) => x.st === st)
  .sort(([, a], [, b]) => SECS.indexOf(secDe(a)) - SECS.indexOf(secDe(b)) || String(a.name).localeCompare(String(b.name), 'es'));

/* ---------- Dibujo ---------- */
const dibujo = Dibujos.de;
// No toca la pantalla si no hay cambios: así no se pierde una pulsación a medias.
const escritos = new Map();
const escribir = (id, html) => { if (escritos.get(id) !== html) { escritos.set(id, html); $(id).innerHTML = html; } };
const chips = (accion, valores, actual) => valores.map(v => `<button data-${accion}="${v}" aria-pressed="${v === actual}">${SECCIONES[v]?.corto || v}</button>`).join('');
// Tocar la tarjeta abre la edición; el círculo marca.
const tarjeta = ([id, x]) => `<li${x.st === 'cart' ? ' class="hecho"' : ''}>${dibujo(x.name, secDe(x))}
  <button class="detalle" data-editar="${esc(id)}" aria-label="Editar ${esc(x.name)}"><span>${esc(x.name)}</span>${x.qty ? `<small>${esc(x.qty)}</small>` : ''}</button>
  <button class="tick" role="checkbox" aria-checked="${x.st === 'cart'}" data-marcar="${esc(id)}" aria-label="${esc(x.name)}"><i>${OK}</i></button></li>`;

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
  escribir('filtros', chips('filtro', ['Todos', ...presentes], filtro));
  escribir('list', faltan.filter(([, x]) => filtro === 'Todos' || secDe(x) === filtro).map(tarjeta).join(''));
  escribir('done', carro.map(tarjeta).join(''));
  $('cart').hidden = !carro.length;
  $('empty').hidden = total > 0;
  sugerir();
  pintarHoja();
  if (foco) document.querySelector(`[data-${foco[0]}="${CSS.escape(foco[1])}"]`)?.focus({ preventScroll: true });
}

function sugerir() {
  // «Pan» no se sugiere si ya está «Pan de hogaza».
  const enLista = [...con('need'), ...con('cart')].map(([, x]) => `${clave(x.name)} `);
  const comprados = con('out').map(([, x]) => x).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => x.name);
  const nombres = [...new Map([...comprados, ...BASICOS].map(n => [clave(n), n])).values()]
    .filter(n => !enLista.some(l => l.startsWith(`${clave(n)} `))).slice(0, 4);
  const mios = porClave(), sec = n => { const x = mios.get(clave(n)); return x ? secDe(x[1]) : seccion(n); };
  $('habituales').hidden = !nombres.length;
  escribir('sugeridos', nombres.map(n => `<button data-rapido="${esc(n)}">${dibujo(n, sec(n))}<span>${esc(n)}</span>${MAS}</button>`).join(''));
}

/* ---------- Panel «Añadir» ---------- */
const porClave = () => new Map([...almacen.items].map(([id, x]) => [clave(x.name), [id, x]]));
const ultimos = () => [...almacen.items].sort(([, a], [, b]) => (b.t || 0) - (a.t || 0) || (b.n || 0) - (a.n || 0)).slice(0, 30).map(([id]) => id);

// Sin texto: lo último que se añadió o el catálogo por secciones. Con texto: lo escrito tal cual y lo que se le parece.
function pintarHoja() {
  if (!$('hoja').open) return;
  const mios = porClave(), p = interpretar($('nuevo').value);
  const renglon = (name, clase = '', titulo = name) => {
    const [, x] = mios.get(clave(name)) || [], si = x?.st === 'need';
    const detalle = p?.qty || (si ? x.qty : x?.st === 'cart' && 'en el carro');
    return `<button class="renglon ${clase}" aria-pressed="${si}" data-poner="${esc(name)}">${dibujo(name, x ? secDe(x) : seccion(name))}<span>${esc(titulo)}${detalle ? ` <small>${esc(detalle)}</small>` : ''}</span><i>${si ? OK : MAS}</i></button>`;
  };
  const lista = (nombres, clase) => nombres.map(n => renglon(n, clase)).join('');
  let html;
  if (p) {
    const hallados = buscar(p.name, [...mios.values()].map(([, x]) => x.name));
    const exacto = hallados.some(n => clave(n) === clave(p.name));
    html = (exacto ? '' : renglon(p.name, '', `Añadir «${p.name}»`)) + lista(hallados.slice(0, 40));
  } else if (pestana === RECIENTES) {
    const nombres = recientes.map(id => almacen.items.get(id)?.name).filter(Boolean);
    const yaSalen = new Set(nombres.map(clave)), basicos = BASICOS.filter(n => !yaSalen.has(clave(n))).slice(0, 10);
    html = (nombres.length ? `<h3>Últimos añadidos</h3>${lista(nombres)}` : '')
      + (nombres.length < 8 && basicos.length ? `<h3>Lo más habitual</h3>${lista(basicos)}` : '');
  } else {
    const grupos = Object.entries(SECCIONES[pestana].grupos);
    html = grupos.map(([g, titulo]) => {
      const abierto = grupos.length === 1 || g === grupo;
      return (grupos.length === 1 ? '' : `<button class="renglon" data-grupo="${g}" aria-expanded="${abierto}">${Dibujos.generica(g)}<span>${titulo}</span><i>${ABAJO}</i></button>`)
        + (abierto ? lista(Catalogo.productos.filter(x => x.grupo === g).map(x => x.name), grupos.length > 1 ? 'dentro' : '') : '');
    }).join('');
  }
  $('pestanas').hidden = !!p;
  escribir('pestanas', chips('pestana', [RECIENTES, ...SECS.slice(0, -1)], pestana));
  escribir('opciones', html);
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
function anadir({ name, qty }) {
  const igual = porClave().get(clave(name)), t = Date.now();
  if (!igual || filtro !== secDe(igual[1])) filtro = 'Todos'; // que se vea lo que se acaba de añadir
  if (igual) {
    const [id, x] = igual;
    if (x.st === 'need' && (!qty || qty === x.qty)) return avisar(`${x.name} ya está`);
    guardar(id, { ...x, qty: qty || (x.st === 'need' ? x.qty : ''), st: 'need', t });
  } else {
    let id = normalizar(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'p';
    if (almacen.items.has(id)) id += '-' + Math.random().toString(36).slice(2, 8);
    guardar(id, { name, qty, sec: seccion(name), st: 'need', n: 0, t });
  }
  avisar(`Añadido: ${name}`);
}
// Lo escrito ya se ha usado: se vacía el campo y lo nuevo pasa a ser lo más reciente.
function vaciarCampo() {
  $('nuevo').value = '';
  recientes = ultimos();
  $('opciones').scrollTop = 0;
  pintarHoja();
  $('nuevo').focus();
  recordar();
}
// Botones − y + del panel de edición. Se desactivan si el texto no es una cantidad.
const pasos = () => { for (const b of [$('menos'), $('mas')]) b.disabled = cambiarCantidad($('eq').value, +b.dataset.paso) === null; };
function abrirHoja() {
  $('aviso').textContent = '';
  $('toast').hidden = true;
  recientes = ultimos();
  $('hoja').showModal();
  pintarHoja();
  $('nuevo').focus();
  recordar();
}
function abrirEdicion(id, valores) {
  const x = almacen.items.get(id);
  if (!x) return;
  editando = id;
  [$('en').value, $('eq').value, $('es').value] = valores || [x.name, x.qty || '', secDe(x)];
  $('en').setCustomValidity('');
  seccionAuto = $('es').value === seccion($('en').value);
  pasos();
  $('dlg').showModal();
  recordar();
}

const ACCIONES = {
  marcar: id => { const x = almacen.items.get(id); if (x) guardar(id, { ...x, st: x.st === 'cart' ? 'need' : 'cart' }); },
  editar: id => abrirEdicion(id),
  paso: n => { $('eq').value = cambiarCantidad($('eq').value, +n) || '1'; pasos(); recordar(); },
  filtro: s => { filtro = s; pintar(); recordar(); },
  rapido: name => anadir({ name, qty: '' }),
  // En el panel, tocar lo que ya está en la lista lo quita.
  poner: name => {
    const p = interpretar($('nuevo').value), [id, x] = porClave().get(clave(name)) || [];
    if (x?.st === 'need' && !p?.qty) { guardar(id, { ...x, st: 'out' }); avisar(`Quitado: ${x.name}`); }
    else anadir({ name, qty: p?.qty || '' });
    if (p) vaciarCampo();
  },
  pestana: s => { pestana = s; grupo = null; recientes = ultimos(); $('opciones').scrollTop = 0; pintar(); recordar(); },
  grupo: g => { grupo = grupo === g ? null : g; pintar(); document.querySelector(`[data-grupo="${g}"]`).scrollIntoView({ block: 'start' }); recordar(); },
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
$('add').onsubmit = e => {
  e.preventDefault();
  const p = interpretar($('nuevo').value);
  if (!p) return $('nuevo').value.trim() && avisar('Falta el producto');
  anadir(p);
  vaciarCampo();
};
$('nuevo').oninput = () => { $('aviso').textContent = ''; $('opciones').scrollTop = 0; pintarHoja(); recordar(); };
$('clear').onclick = () => {
  const c = con('cart');
  c.forEach(([id, x]) => guardar(id, { ...x, st: 'out', n: (x.n || 0) + 1 }));
  avisar('Compra terminada', () => c.forEach(([id, x]) => guardar(id, x)));
};
$('undo').onclick = () => { $('toast').hidden = true; deshacer?.(); };
$('es').innerHTML = [SIN_SECCION, ...SECS.slice(0, -1)].map(s => `<option>${s}</option>`).join('');
$('es').onchange = () => { seccionAuto = false; };
// Mientras no se elija una sección a mano, sigue al nombre.
$('en').oninput = () => { $('en').setCustomValidity(''); if (seccionAuto) $('es').value = seccion($('en').value); };
$('ef').oninput = () => { pasos(); recordar(); };
$('ef').onsubmit = e => {
  e.preventDefault();
  const x = almacen.items.get(editando), name = $('en').value.trim();
  if (!name) return;
  const igual = [...almacen.items].find(([id, y]) => id !== editando && clave(y.name) === clave(name));
  if (igual && igual[1].st !== 'out') {
    $('en').setCustomValidity(`${igual[1].name} ya está en la lista`);
    return $('en').reportValidity();
  }
  if (igual) guardar(igual[0], null);
  if (x) guardar(editando, { ...x, name, qty: $('eq').value.trim(), sec: $('es').value, n: Math.max(x.n || 0, igual?.[1].n || 0) });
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
function recordar() { hot?.snapshot?.(() => ({ t: $('nuevo').value, hoja: $('hoja').open, filtro, pestana, grupo, id: editando, v: [$('en').value, $('eq').value, $('es').value] })); }
function reabrir() {
  if (!porAbrir || !almacen.listo) return;
  const p = porAbrir;
  porAbrir = null;
  $('nuevo').value = p.t || '';
  if (p.filtro) filtro = p.filtro;
  if (SECCIONES[p.pestana]) { pestana = p.pestana; grupo = p.grupo; }
  pintar();
  if (p.hoja) abrirHoja(); else if (p.id) abrirEdicion(p.id, p.v);
}
const recuperar = d => { if (d && Object.keys(d).length) { porAbrir = d; reabrir(); } };
hot?.ready ? hot.ready(recuperar) : recuperar(hot?.data);

almacen.iniciar();
}
