{
const $ = id => document.getElementById(id);
const { normalizar, clave, seccion, coincide, alPeso, interpretar } = Catalogo;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const SECS = Object.keys(SECCIONES);
const icono = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PUNTOS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.500" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="12" cy="18.500" r="1.500"/></svg>';
const MAS = icono('M12 5v14M5 12h14'), OK = icono('M5 12.5l4.5 4.5L19 7.5'), LUPA = icono('M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13M16 16l4 4');

let filtro = 'Todos', deshacer = null, reloj;

// Varios cambios seguidos se pintan una sola vez.
let porPintar = false;
const repintar = () => {
  if (porPintar) return;
  porPintar = true;
  queueMicrotask(() => { porPintar = false; pintar(); reabrir(); });
};
const almacen = crearAlmacen({
  alCambiar: repintar,
  alFallar: () => avisar('No se ha podido guardar. Revisa la conexión.'),
  alEstado: t => { $('msg').textContent = t; $('msg').hidden = !t; },
});
const guardar = almacen.guardar;
const porClave = () => new Map([...almacen.items].map(([id, x]) => [clave(x.name), [id, x]]));
// «Otros» es de versiones anteriores: se vuelve a mirar en el diccionario.
const secDe = x => x.sec === 'Otros' ? seccion(x.name) : SECCIONES[x.sec] ? x.sec : SIN_SECCION;
const enCesta = x => x.st === 'need' || x.st === 'cart';
const cesta = () => [...almacen.items].filter(([, x]) => enCesta(x))
  .sort(([, a], [, b]) => SECS.indexOf(secDe(a)) - SECS.indexOf(secDe(b)) || String(a.name).localeCompare(String(b.name), 'es'));

/* ---------- Cantidades: uds, litros y kilos, solo las que se indiquen ---------- */
const numero = n => String(n).replace('.', ',');
// Las versiones anteriores guardaban la cantidad en un texto: «2 kg».
const medidas = x => x.qty ? interpretar(`${x.qty} de cosa`) || {} : x;
const cuanto = x => {
  const { uds, litros, kilos } = medidas(x);
  return [uds && `${numero(uds)} ${uds === 1 ? 'ud.' : 'uds.'}`, litros && `${numero(litros)} L`, kilos && `${numero(kilos)} kg`].filter(Boolean).join(' · ') || x.qty || '';
};
// Solo lo que se haya rellenado.
const limpio = ({ name, sec, uds, litros, kilos }) => Object.fromEntries(Object.entries({ name, sec, uds, litros, kilos }).filter(([, v]) => v));

// Fuera de la cesta, pero se recuerda para sugerirlo.
const fuera = (x, veces = 0) => ({ name: x.name, sec: secDe(x), st: 'out', n: (x.n || 0) + veces, t: x.t || 0 });

const productos = n => n === 1 ? '1 producto' : `${n} productos`;
// «Leche, Pan y Huevos»; si son más de seis, «Leche, Pan, Huevos, Arroz, Sal y 9 más».
const algunos = l => l.length > 6 ? l.slice(0, 5) : l;
const resto = l => l.length - algunos(l).length;
const nombres = l => new Intl.ListFormat('es').format([...algunos(l).map(x => x.name), ...resto(l) ? [`${resto(l)} más`] : []]);

/* ---------- Dibujo ---------- */
const dibujo = Dibujos.de;
// No toca la pantalla si no hay cambios: así no se pierde una pulsación a medias.
const escritos = new Map();
const escribir = (id, html) => { if (escritos.get(id) !== html) { escritos.set(id, html); $(id).innerHTML = html; } };
const chips = (accion, valores, actual) => valores.map(v => `<button data-${accion}="${v}" aria-pressed="${v === actual}">${SECCIONES[v]?.corto || v}</button>`).join('');
// Tocar la tarjeta la selecciona; los puntos abren la ficha.
const tarjeta = (id, x) => `<button class="elegir" role="checkbox" data-marcar="${esc(id)}"><span class="foto">${dibujo(x.name, secDe(x))}<i class="marca">${OK}</i></span>
  <span class="texto"><b>${esc(x.name)}</b>${cuanto(x) ? `<small>${esc(cuanto(x))}</small>` : ''}</span>${etiqueta(secDe(x))}</button>
  <button class="puntos" data-editar="${esc(id)}" aria-label="Editar ${esc(x.name)}">${PUNTOS}</button>`;
const etiqueta = sec => sec === SIN_SECCION ? '' : `<span class="etiqueta s-${SECCIONES[sec].color}" aria-hidden="true">${SECCIONES[sec].corto || sec}</span>`;

// Solo se tocan las tarjetas que cambian: así la selección se anima y no se pierde una pulsación a medias.
const tarjetas = new Map(); // id → { html, li }
function pintarTarjetas(ul, l) {
  const li = l.map(([id, x]) => {
    const html = tarjeta(id, x), t = tarjetas.get(id) || { li: document.createElement('li') };
    if (t.html !== html) { t.html = t.li.innerHTML = html; t.li.className = 'tarjeta'; tarjetas.set(id, t); }
    t.li.classList.toggle('si', x.st === 'cart');
    t.li.firstElementChild.setAttribute('aria-checked', x.st === 'cart');
    return t.li;
  });
  for (const viejo of [...ul.children]) if (!li.includes(viejo)) viejo.remove();
  li.forEach((nuevo, i) => { if (ul.children[i] !== nuevo) ul.insertBefore(nuevo, ul.children[i] || null); });
}

const visibles = l => l.filter(([, x]) => filtro === 'Todos' || secDe(x) === filtro);
const marcado = ([, x]) => x.st === 'cart';

function pintar() {
  if (!almacen.listo) return;
  const foco = Object.entries(document.activeElement?.dataset || {})[0];
  const l = cesta(), total = l.length, listos = l.filter(marcado).length;
  const presentes = SECS.filter(s => l.some(([, x]) => secDe(x) === s));
  if (!presentes.includes(filtro)) filtro = 'Todos';

  $('estado').hidden = !total;
  $('total').textContent = productos(total);
  $('faltan').hidden = !listos;
  $('faltan').textContent = listos === total ? 'Todo listo' : `Faltan ${total - listos}`;
  $('count').hidden = !total;
  $('count').textContent = 'Toca lo que vayas comprando';
  $('todos').hidden = !total;
  $('todos').textContent = visibles(l).every(marcado) ? 'Quitar selección' : 'Seleccionar todo';
  $('filtros').hidden = presentes.length < 2;
  escribir('filtros', chips('filtro', ['Todos', ...presentes], filtro));
  pintarTarjetas($('list'), visibles(l));
  $('empty').hidden = total > 0;
  $('abrir').disabled = false;
  $('barra').className = listos ? 'con' : '';
  $('comprados').hidden = !listos;
  $('comprados').lastElementChild.textContent = listos === 1 ? 'Marcar como comprado' : `Marcar ${listos} como comprados`;
  $('avance').innerHTML = `Llevas <b>${listos}</b> de ${total}`;
  $('relleno').style.width = `${total ? listos / total * 100 : 0}%`;
  pintarAnadir();
  if (foco) document.querySelector(`[data-${foco[0]}="${CSS.escape(foco[1])}"]`)?.focus({ preventScroll: true });
}

// Salen de la cesta, tras confirmarlo.
async function comprar() {
  const l = cesta().filter(marcado), n = l.length, x = l.map(([, x]) => x);
  const r = await preguntar(x, n === 1 ? '¿Marcar como comprado?' : `¿Marcar ${n} productos como comprados?`, `${nombres(x)} ${n === 1 ? 'saldrá' : 'saldrán'} de la cesta.`, 'Confirmar');
  if (r !== 'si') return;
  l.forEach(([id, x]) => guardar(id, fuera(x, 1)));
  avisar(n === 1 ? '1 producto comprado' : `${n} productos comprados`, () => l.forEach(([id, x]) => guardar(id, x)));
}

function avisar(texto, alDeshacer) {
  clearTimeout(reloj);
  ($('anadir').open ? $('anadir') : document.body).append($('toast'));
  $('tt').textContent = texto;
  deshacer = alDeshacer || null;
  $('undo').hidden = !alDeshacer;
  $('toast').hidden = false;
  reloj = setTimeout(() => { $('toast').hidden = true; }, alDeshacer ? 7000 : 3500);
}

// Pide confirmación sobre unos productos. Devuelve 'si', 'no' o '' si se cierra sin elegir.
const preguntar = (l, titulo, texto, si, no = 'Cancelar') => new Promise(alCerrar => {
  const d = $('pregunta');
  $('pd').innerHTML = algunos(l).map(x => dibujo(x.name, secDe(x))).join('') + (resto(l) ? `<b>+${resto(l)}</b>` : '');
  [$('pt').textContent, $('px').textContent, $('psi').textContent, $('pno').textContent] = [titulo, texto, si, no];
  d.returnValue = '';
  d.onclose = () => { if (!d.open) alCerrar(d.returnValue); }; // el aviso de cierre llega algo después: puede haberse abierto otra vez
  d.showModal();
});

/* ---------- Apartado «Añadir»: se preparan varios productos y pasan juntos a la cesta ---------- */
const porConfirmar = new Map(); // clave → { name, sec, uds, litros, kilos }
let historia = []; // ids de lo añadido otras veces, lo más reciente primero

// Lo que falta por confirmar se recuerda en el móvil, por si se cierra la página a medias.
try { for (const p of JSON.parse(localStorage.getItem('porConfirmar')) || []) if (p?.name) porConfirmar.set(clave(p.name), p); } catch {}
function recordarBorrador() {
  try { localStorage.setItem('porConfirmar', JSON.stringify([...porConfirmar.values()])); } catch {}
  recordar();
}

// Solo se sugiere lo que ya se ha añadido alguna vez: lo último o, al escribir, lo que coincida.
function pintarAnadir() {
  if (!$('anadir').open) return;
  const texto = $('nuevo').value, p = interpretar(texto), mios = porClave();
  const opcion = x => {
    const listo = porConfirmar.get(clave(x.name)), y = listo || x, ya = !listo && enCesta(x);
    const nota = cuanto(y) || (listo ? 'Añadido' : ya ? 'En la cesta' : '');
    return `<button class="tarjeta${listo ? ' si' : ya ? ' ya' : ''}" data-elegir="${esc(x.name)}">${dibujo(y.name, secDe(y))}<span class="texto"><b>${esc(y.name)}</b>${nota ? `<small>${esc(nota)}</small>` : ''}</span><i class="marca">${listo || ya ? OK : MAS}</i></button>`;
  };
  const grupo = (titulo, l) => l.length ? `<h3>${titulo}</h3><div class="tarjetas">${l.slice(0, 60).map(opcion).join('')}</div>` : '';
  const nota = (titulo, t) => `<p class="vacio"><b>${titulo}</b>${t}</p>`;
  const estrenos = [...porConfirmar.values()].filter(x => !mios.has(clave(x.name))).reverse();
  const conocidos = [...estrenos, ...historia.map(id => almacen.items.get(id)).filter(Boolean)];
  if (p) {
    const c = clave(p.name), mio = porConfirmar.get(c) || mios.get(c)?.[1];
    escribir('lupa', mio || Catalogo.grupo(p.name) ? dibujo(p.name, mio ? secDe(mio) : seccion(p.name)) : LUPA);
    const otro = x => !normalizar(x.name).startsWith(normalizar(p.name));
    escribir('opciones', grupo('Añadidos antes', conocidos.filter(x => coincide(x.name, p.name)).sort((x, y) => otro(x) - otro(y)))
      || nota(`«${esc(p.name)}» es nuevo`, 'Pulsa Añadir y la próxima vez saldrá aquí.'));
  } else {
    const aparte = x => enCesta(x) && !porConfirmar.has(clave(x.name));
    escribir('lupa', LUPA);
    escribir('opciones', grupo('Últimos añadidos', conocidos.filter(x => !aparte(x))) + grupo('Ya en la cesta', conocidos.filter(aparte))
      || nota('Escribe el primer producto', 'Los que vayas añadiendo saldrán aquí la próxima vez.'));
  }
  $('poner').disabled = !p;
  $('borrar').hidden = !texto;
  $('contador').hidden = !porConfirmar.size;
  $('confirmar').dataset.n = porConfirmar.size;
  $('cuantos').textContent = porConfirmar.size === 1 ? '1 producto añadido' : `${porConfirmar.size} productos añadidos`;
  $('cuales').textContent = nombres([...porConfirmar.values()].reverse());
}
function abrirAnadir() {
  $('toast').hidden = true;
  historia = [...almacen.items].sort(([, a], [, b]) => (b.t || 0) - (a.t || 0) || (b.n || 0) - (a.n || 0)).map(([id]) => id);
  $('anadir').showModal();
  pintarAnadir();
  $('nuevo').focus();
  recordar();
}
// Vacía el buscador y lo deja listo para el siguiente.
function siguiente(conTeclado) {
  $('nuevo').value = '';
  $('opciones').scrollTop = 0;
  pintarAnadir();
  if (conTeclado) $('nuevo').focus();
  recordar();
}
function confirmar() {
  const mios = porClave(), n = porConfirmar.size;
  let t = Date.now();
  for (const [c, p] of porConfirmar) {
    const [conocido, x] = mios.get(c) || [];
    let id = conocido || normalizar(p.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'p';
    if (!conocido && almacen.items.has(id)) id += '-' + Math.random().toString(36).slice(2, 8);
    guardar(id, { ...limpio(p), st: 'need', n: x?.n || 0, t: t++ });
  }
  porConfirmar.clear();
  filtro = 'Todos';
  cerrarAnadir();
  scrollTo(0, 0);
  avisar(`${productos(n)} más en la cesta`);
}
function cerrarAnadir() {
  $('nuevo').value = '';
  $('anadir').close();
  soltarFoco();
  recordarBorrador();
  pintar();
}
async function volver() {
  const n = porConfirmar.size;
  const l = [...porConfirmar.values()];
  const r = n ? await preguntar(l, `¿Añadir ${n === 1 ? 'el producto' : `los ${n} productos`} a la cesta?`, `Sin confirmar: ${nombres(l)}.`, 'Añadir', 'Descartar') : 'no';
  if (r === 'si') confirmar();
  if (r === 'no') { porConfirmar.clear(); cerrarAnadir(); }
}

/* ---------- Ficha: cantidad, nombre y sección de un producto ---------- */
let ficha = null; // { modo: 'anadir' | 'editar', id, de: clave de partida, auto: la sección sigue al nombre }
const CAMPOS = ['fn', 'fs', 'fu', 'fm'];
const leer = id => { const n = parseFloat($(id).value.replace(',', '.')); return n > 0 ? Math.round(n * 1000) / 1000 : undefined; };
const poner = (id, n) => { $(id).value = n > 0 ? numero(Math.round(n * 1000) / 1000) : ''; };
// Botón de la izquierda: qué más se puede hacer con el producto.
const extra = () => {
  const { modo, id, de } = ficha, [suyo, x] = id ? [id, almacen.items.get(id)] : porClave().get(de) || [];
  if (modo === 'editar') return ['Quitar de la cesta', () => { guardar(id, fuera(x)); avisar(`Fuera de la cesta: ${x.name}`, () => guardar(id, x)); }];
  if (porConfirmar.has(de)) return ['Quitar', () => { porConfirmar.delete(de); recordarBorrador(); }];
  if (x?.st === 'out') return ['No sugerir más', () => { guardar(suyo, null); avisar(`Ya no se sugerirá: ${x.name}`, () => guardar(suyo, x)); }];
  return ['Cancelar', () => {}];
};
function abrirFicha(modo, x, id) {
  // El teclado solo sale si ya estaba abierto: quien va tocando sugerencias usa los botones.
  ficha = { modo, id, de: clave(x.name), teclado: document.activeElement === $('nuevo') };
  const { uds, litros, kilos } = medidas(x);
  $('fn').value = x.name;
  $('fn').setCustomValidity('');
  $('fs').value = x.sec ? secDe(x) : seccion(x.name);
  ficha.auto = $('fs').value === seccion(x.name);
  poner('fu', uds);
  poner('fm', litros || kilos);
  $(kilos || (!litros && alPeso(x.name)) ? 'kilos' : 'litros').checked = true;
  $('fq').textContent = extra()[0];
  $('fok').textContent = modo === 'anadir' ? 'OK' : 'Guardar';
  pintarFicha();
  $('ficha').showModal();
  $(ficha.teclado ? 'fu' : 'ficha').focus();
  recordar();
}
function pintarFicha() {
  const sec = $('fs').value;
  escribir('fd', dibujo($('fn').value || '?', sec));
  $('fe').className = `etiqueta s-${SECCIONES[sec].color}`;
  $('fe').firstElementChild.textContent = sec === SIN_SECCION ? 'Sin sección' : sec;
  for (const b of document.querySelectorAll('#ficha [data-paso^="-"]')) b.disabled = !leer(b.dataset.campo);
  $('fm').ariaLabel = $('kilos').checked ? 'Kilos' : 'Litros';
}
// Desde «Añadir»: lo escrito o una sugerencia. Si ya está en la cesta, sale con lo que tenga.
function elegir({ name, ...cantidad }) {
  const c = clave(name), mio = porClave().get(c)?.[1];
  const x = porConfirmar.get(c) || (mio && (mio.st === 'out' ? { name: mio.name, sec: secDe(mio) } : { ...medidas(mio), name: mio.name, sec: secDe(mio) })) || { name };
  abrirFicha('anadir', { ...x, ...cantidad });
}
$('ff').onsubmit = e => {
  e.preventDefault();
  const name = $('fn').value.trim(), { modo, id, de, teclado } = ficha;
  if (!name) return;
  const p = limpio({ name, sec: $('fs').value, uds: leer('fu'), [$('kilos').checked ? 'kilos' : 'litros']: leer('fm') });
  if (modo === 'anadir') {
    porConfirmar.delete(de);
    porConfirmar.set(clave(name), p);
    recordarBorrador();
    $('ficha').close();
    return siguiente(teclado);
  }
  const x = almacen.items.get(id), igual = [...almacen.items].find(([otro, y]) => otro !== id && clave(y.name) === clave(name));
  if (igual && igual[1].st !== 'out') {
    $('fn').setCustomValidity(`${igual[1].name} ya está en la cesta`);
    return $('fn').reportValidity();
  }
  if (igual) guardar(igual[0], null);
  if (x) guardar(id, { ...p, st: x.st, n: Math.max(x.n || 0, igual?.[1].n || 0), t: x.t || 0 });
  $('ficha').close();
};
$('fs').innerHTML = [SIN_SECCION, ...SECS.slice(0, -1)].map(s => `<option>${s}</option>`).join('');
$('fs').onchange = () => { ficha.auto = false; };
// Mientras no se elija una sección a mano, sigue al nombre.
$('fn').oninput = () => { $('fn').setCustomValidity(''); if (ficha.auto) $('fs').value = seccion($('fn').value); };
for (const id of ['fu', 'fm']) $(id).oninput = () => { $(id).value = $(id).value.replace(/[^\d.,]/g, ''); };
$('ff').oninput = () => { pintarFicha(); recordar(); };
$('fq').onclick = () => { extra()[1](); $('ficha').close(); };
$('ficha').onclose = () => { if ($('ficha').open) return; if (ficha?.modo === 'editar') soltarFoco(); ficha = null; pintarAnadir(); recordar(); };

// Al cerrar, el foco vuelve al botón de partida. Con el dedo sobra; con teclado hace falta.
let conDedo = false;
addEventListener('pointerdown', () => { conDedo = true; }, true);
addEventListener('keydown', () => { conDedo = false; }, true);
function soltarFoco() { if (conDedo) document.activeElement?.blur(); }

/* ---------- Acciones ---------- */
const ACCIONES = {
  marcar: id => { const x = almacen.items.get(id); if (x) guardar(id, { ...x, st: x.st === 'cart' ? 'need' : 'cart' }); },
  editar: id => abrirFicha('editar', almacen.items.get(id), id),
  elegir: name => { const { name: _, ...cantidad } = interpretar($('nuevo').value) || {}; elegir({ name, ...cantidad }); },
  paso: (n, { campo }) => { poner(campo, (leer(campo) || 0) + +n); pintarFicha(); recordar(); },
  filtro: s => { filtro = s; pintar(); recordar(); },
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-cerrar]') || e.target.matches('dialog')) {
    const d = e.target.closest('dialog'), r = d.getBoundingClientRect();
    if (e.target !== d || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    return;
  }
  const b = e.target.closest('button');
  if (b) for (const [k, v] of Object.entries(b.dataset)) ACCIONES[k]?.(v, b.dataset);
});
$('comprados').onclick = comprar;
$('todos').onclick = () => {
  const l = visibles(cesta()), st = l.every(marcado) ? 'need' : 'cart';
  for (const [id, x] of l) if (x.st !== st) guardar(id, { ...x, st });
};
$('abrir').onclick = abrirAnadir;
$('volver').onclick = volver;
$('anadir').oncancel = e => { e.preventDefault(); volver(); };
// Tocar un botón no cierra el teclado: así nada se mueve bajo el dedo.
$('anadir').onmousedown = $('ficha').onmousedown = e => { if (e.target.closest('button')) e.preventDefault(); };
$('buscador').onsubmit = e => { e.preventDefault(); const p = interpretar($('nuevo').value); if (p) elegir(p); };
$('nuevo').oninput = () => { $('opciones').scrollTop = 0; pintarAnadir(); recordar(); };
$('borrar').onclick = () => siguiente(true);
// En el móvil, si el teclado tapa la parte de abajo en vez de encoger la página, «Confirmar» pasa arriba.
let ancho = innerWidth, alto = innerHeight;
function colocarConfirmar() {
  if (innerWidth !== ancho) [ancho, alto] = [innerWidth, innerHeight];
  alto = Math.max(alto, innerHeight);
  if (!$('ficha').open) $('anadir').classList.toggle('escribiendo', document.activeElement === $('nuevo') && innerHeight > alto - 120);
}
$('nuevo').onfocus = $('nuevo').onblur = () => setTimeout(colocarConfirmar);
addEventListener('resize', colocarConfirmar);
$('confirmar').onclick = confirmar;
$('psi').onclick = () => $('pregunta').close('si');
$('pno').onclick = () => $('pregunta').close('no');
$('undo').onclick = () => { $('toast').hidden = true; deshacer?.(); };

/* ---------- Conserva lo que se está haciendo si la página se actualiza ---------- */
let porAbrir = null;
const hot = window.claude?.hot;
function recordar() {
  hot?.snapshot?.(() => ({
    texto: $('nuevo').value, anadir: $('anadir').open, filtro, borrador: [...porConfirmar.values()],
    ficha: ficha && { modo: ficha.modo, id: ficha.id, de: ficha.de, v: CAMPOS.map(c => $(c).value), kilos: $('kilos').checked },
  }));
}
function reabrir() {
  if (!porAbrir || !almacen.listo) return;
  const p = porAbrir;
  porAbrir = null;
  for (const x of p.borrador || []) porConfirmar.set(clave(x.name), x);
  $('nuevo').value = p.texto || '';
  if (p.filtro) filtro = p.filtro;
  pintar();
  if (p.anadir) abrirAnadir();
  if (!p.ficha || (p.ficha.id && !almacen.items.has(p.ficha.id))) return;
  abrirFicha(p.ficha.modo, { name: p.ficha.v[0] }, p.ficha.id);
  ficha.de = p.ficha.de;
  CAMPOS.forEach((c, i) => { $(c).value = p.ficha.v[i]; });
  $(p.ficha.kilos ? 'kilos' : 'litros').checked = true;
  $('fq').textContent = extra()[0];
  pintarFicha();
}
const recuperar = d => { if (d && Object.keys(d).length) { porAbrir = d; reabrir(); } };
hot?.ready ? hot.ready(recuperar) : recuperar(hot?.data);

almacen.iniciar();
}
