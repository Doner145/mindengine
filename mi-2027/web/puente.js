// Puente local: misma forma que la base del prototipo (collection().onSnapshot, doc().set, doc().delete),
// pero los datos viven en el celular. `Android` lo pone Puente.kt; cada método devuelve '' o un mensaje de error.
(() => {
  const A = window.Android, oyentes = {};
  let datos = null;
  if (!A) return;
  const leer = () => {
    const r = JSON.parse(A.leerTodo());
    if (r.error) throw new Error(r.error);
    datos = r;
  };
  const emitir = c => (oyentes[c] || []).forEach(f => f({
    docs: Object.entries(datos[c] || {}).map(([id, d]) => ({ id, data: () => d })),
    metadata: { fromCache: false }
  }));
  const exigir = error => { if (error) throw new Error(error); };
  window.puente = {
    db: {
      collection: c => ({
        onSnapshot(f, falla) {
          try { if (!datos) leer(); } catch (e) { return falla?.(e); }
          (oyentes[c] ||= []).push(f);
          emitir(c);
        }
      }),
      doc(ruta) {
        const i = ruta.indexOf('/'), c = ruta.slice(0, i), id = ruta.slice(i + 1);
        return {
          async set(d) { exigir(A.guardar(c, id, JSON.stringify(d))); (datos[c] ||= {})[id] = structuredClone(d); emitir(c); },
          async delete() { exigir(A.borrar(c, id)); delete datos[c]?.[id]; emitir(c); }
        };
      }
    },
    ...(A.pedirClima ? { pedirClima: () => A.pedirClima() } : {}),
    recargar() { leer(); Object.keys(oyentes).forEach(emitir); },
    ...(A.dictar ? { dictar: () => A.dictar() } : {}),
    exportar: () => A.exportar(),
    importar: () => A.importar(),
    // Archivo elegido y ya revisado por la app, a la espera de que el usuario confirme. null si no hay.
    importacionPendiente: () => JSON.parse(A.importacionPendiente() || 'null'),
    confirmarImportacion: () => exigir(A.confirmarImportacion())
  };
})();
