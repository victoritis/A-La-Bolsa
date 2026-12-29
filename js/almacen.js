// Guarda los productos. Cada uno es un documento: { name, sec, st, n, t } y, solo si se indicaron, uds, litros o kilos.
// st: need (en la cesta), cart (en la cesta y seleccionado) u out (fuera, pero se sugiere al añadir).
// n: veces comprado. t: cuándo se añadió por última vez.
// Los cambios se ven al momento; si no se pueden guardar, se vuelve a lo último guardado.
window.crearAlmacen = ({ alCambiar, alFallar, alEstado }) => {
  let db = null, listo = false, remoto = new Map(), items = new Map();
  const pendientes = new Map(), ocupados = new Set();

  const aplicar = () => {
    const nuevo = new Map(remoto);
    // No pisa lo que aún se está guardando.
    for (const id of new Set([...ocupados, ...pendientes.keys()])) items.has(id) ? nuevo.set(id, items.get(id)) : nuevo.delete(id);
    items = nuevo;
    alCambiar();
  };

  // Una escritura a la vez por producto; si se acumulan, solo se envía la última.
  const enviar = async id => {
    ocupados.add(id);
    let fallo = false;
    while (pendientes.has(id)) {
      const v = pendientes.get(id);
      pendientes.delete(id);
      try { const doc = db.doc('items/' + id); await (v ? doc.set(v) : doc.delete()); fallo = false; } catch { fallo = true; }
    }
    ocupados.delete(id);
    if (fallo) { aplicar(); alFallar(); } else setTimeout(aplicar, 1500);
  };

  const guardar = (id, v) => {
    v ? items.set(id, v) : items.delete(id);
    alCambiar();
    if (!db) return;
    pendientes.set(id, v);
    if (!ocupados.has(id)) enviar(id);
  };

  const iniciar = async () => {
    const lento = setTimeout(() => { if (!listo) alEstado('Está tardando en cargar. Comprueba que tienes conexión y que has iniciado sesión en Claude.'); }, 10000);
    try { db = await window.claude?.use?.('db') || null; } catch { db = null; }
    if (!db) {
      clearTimeout(lento);
      listo = true;
      alEstado('Modo de prueba: puedes usar la lista, pero no se guardará al cerrar. Ábrela con tu sesión de Claude iniciada para guardarla.');
      return alCambiar();
    }
    db.collection('items').onSnapshot(s => {
      if (!listo && s.metadata?.fromCache) return;
      clearTimeout(lento);
      listo = true;
      alEstado('');
      remoto = new Map(s.docs.map(d => [d.id, d.data()]));
      aplicar();
    }, () => {
      clearTimeout(lento);
      alEstado('No se puede conectar con la lista. Cierra y vuelve a abrir la página.');
    });
  };

  return { iniciar, guardar, get items() { return items; }, get listo() { return listo; } };
};
