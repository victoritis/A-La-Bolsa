// Guarda los productos. Cada uno es un documento: { name, sec, st, n, t } y, solo si se indicaron, uds, litros o kilos.
// st: need (en la cesta), cart (en la cesta y seleccionado) u out (fuera, pero se sugiere al añadir).
// n: veces comprado. t: cuándo se añadió por última vez.
// Los cambios se ven al momento y esperan en una cola, que se recuerda en el móvil hasta que quedan guardados.
window.crearAlmacen = ({ alCambiar, alFallar, alEstado }) => {
  const A_LA_VEZ = 3; // el servidor rechaza demasiados cambios simultáneos
  const SIN_REMEDIO = ['invalid_argument', 'quota_exceeded', 'transform_error']; // los demás errores son cortes: se repite
  let db = null, remoto = new Map(), items = new Map();
  let listo = false; // hay algo que enseñar, aunque sea la copia de otra visita
  let alDia = false; // el servidor ya ha contestado: hasta entonces no se le envía nada
  let cortado = false, roto = false, fallos = 0, pausa = null, anunciado = false;
  const cola = new Map(), enviando = new Set(); // cola: id → lo que falta por guardar; null lo borra
  try { for (const [id, v] of JSON.parse(localStorage.getItem('porGuardar')) || []) cola.set(id, v); } catch {}

  // Varios cambios seguidos se anuncian una sola vez.
  const anunciar = () => {
    if (anunciado) return;
    anunciado = true;
    queueMicrotask(() => {
      anunciado = false;
      if (db) try { cola.size ? localStorage.setItem('porGuardar', JSON.stringify([...cola])) : localStorage.removeItem('porGuardar'); } catch {}
      alCambiar();
    });
  };
  // Lo guardado y, encima, lo que sigue en la cola.
  const aplicar = () => {
    items = new Map(remoto);
    for (const [id, v] of cola) v ? items.set(id, v) : items.delete(id);
    anunciar();
  };

  const estado = () => alEstado(
    roto ? 'No se puede conectar con la lista. Cierra y vuelve a abrir la página.'
      : !cortado ? ''
        : listo ? 'Sin conexión. Puedes seguir usando la lista: se guardará en cuanto vuelva.'
          : 'Está tardando en cargar. Comprueba que tienes conexión y que has iniciado sesión en Claude.');
  const corte = si => { cortado = si; estado(); };

  const enviar = () => {
    if (alDia && !pausa) for (const id of cola.keys()) if (enviando.size < A_LA_VEZ && !enviando.has(id)) mandar(id);
  };
  const mandar = async id => {
    const v = cola.get(id), tarda = setTimeout(corte, 5000, true);
    enviando.add(id);
    let error = null;
    try { const doc = db.doc('items/' + id); await (v ? doc.set(v) : doc.delete()); } catch (e) { error = e?.code || 'unavailable'; }
    clearTimeout(tarda);
    enviando.delete(id);
    const perdido = SIN_REMEDIO.includes(error);
    if (error && !perdido) {
      // Cada vez se espera más, y un poco al azar para no coincidir con otros móviles.
      if (!pausa) pausa = setTimeout(reanudar, Math.min(30000, 500 * 2 ** ++fallos) * (0.5 + Math.random() / 2));
      if (fallos > 1) corte(true);
      return;
    }
    fallos = 0;
    if (cortado) corte(false);
    if (!error) v ? remoto.set(id, v) : remoto.delete(id);
    if (cola.get(id) === v) cola.delete(id); // si no, ha cambiado mientras se guardaba: se envía otra vez
    if (perdido) { aplicar(); alFallar(id, v); } else anunciar();
    enviar();
  };
  const reanudar = () => { clearTimeout(pausa); pausa = null; enviar(); };

  const guardar = (id, v) => {
    v ? items.set(id, v) : items.delete(id);
    if (db) cola.set(id, v);
    anunciar();
    enviar();
  };

  const iniciar = async () => {
    const tarda = setTimeout(corte, navigator.onLine === false ? 0 : 10000, true);
    try { db = await window.claude?.use?.('db') || null; } catch {}
    if (!db) {
      clearTimeout(tarda);
      listo = true;
      alEstado('Modo de prueba: puedes usar la lista, pero no se guardará al cerrar. Ábrela con tu sesión de Claude iniciada para guardarla.');
      return alCambiar();
    }
    addEventListener('online', () => { corte(false); reanudar(); });
    addEventListener('offline', () => corte(true));
    db.collection('items').onSnapshot(s => {
      const copia = !alDia && s.metadata?.fromCache;
      if (copia && !s.docs.length) return; // una copia vacía no dice si hay algo guardado
      listo = true;
      remoto = new Map(s.docs.map(d => [d.id, d.data()]));
      if (!copia && !alDia) { alDia = true; clearTimeout(tarda); corte(false); }
      aplicar();
      enviar();
    }, () => { clearTimeout(tarda); roto = true; estado(); });
  };

  return { iniciar, guardar, get items() { return items; }, get listo() { return listo; } };
};
