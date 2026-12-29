// Se ejecuta en la página antes de cargarla. Base de datos en memoria con la misma interfaz que usa js/almacen.js.
module.exports = iniciales => {
  const datos = new Map(Object.entries(iniciales || {}));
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
};
