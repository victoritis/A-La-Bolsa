// Se ejecuta en la página antes de cargarla. Base de datos en memoria con la misma interfaz que usa js/almacen.js.
// window.red permite simular fallos: error (código con el que falla al guardar), espera (ms que tarda en guardar), retraso (ms que
// tarda en avisar del cambio) y copia (solo entrega lo guardado de otra visita). window.volver() recupera la conexión.
module.exports = iniciales => {
  const datos = new Map(Object.entries(iniciales || {}));
  const red = { error: null, espera: 0, retraso: 0, copia: false, aLaVez: 0, maximo: 0, ...window.red };
  let avisar = () => {};
  const id = ruta => ruta.split('/')[1];
  const escribir = async cambio => {
    red.maximo = Math.max(red.maximo, ++red.aLaVez);
    if (red.espera) await new Promise(r => setTimeout(r, red.espera));
    red.aLaVez--;
    if (red.error) throw { code: red.error };
    cambio();
    red.retraso ? setTimeout(avisar, red.retraso) : avisar();
  };
  const db = {
    collection: () => ({ onSnapshot: cb => {
      avisar = () => cb({ metadata: { fromCache: red.copia }, docs: [...datos].map(([k, v]) => ({ id: k, data: () => v })) });
      avisar();
    } }),
    doc: ruta => ({
      set: v => escribir(() => datos.set(id(ruta), v)),
      delete: () => escribir(() => datos.delete(id(ruta))),
    }),
  };
  window.datos = datos;
  window.red = red;
  window.volver = () => { red.error = null; red.copia = false; avisar(); dispatchEvent(new Event('online')); };
  // Un cambio hecho desde otro móvil.
  window.otroMovil = (k, v) => { v ? datos.set(k, v) : datos.delete(k); avisar(); };
  window.claude = { use: async () => db };
};
