// Almacenamiento sencillo en archivos JSON dentro de ./data
// Suficiente para un asistente personal; se puede cambiar por una base de datos más adelante.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(here, "..", "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

export class JsonStore {
  constructor(name, defaults) {
    this.file = path.join(DATA_DIR, `${name}.json`);
    this.data = structuredClone(defaults);
    if (fs.existsSync(this.file)) {
      try {
        this.data = JSON.parse(fs.readFileSync(this.file, "utf8"));
      } catch (err) {
        console.warn(`[store] No se pudo leer ${this.file}, se empieza de cero:`, err.message);
      }
    }
  }

  save() {
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }
}

// Memoria a largo plazo: datos sobre el usuario que Jarvis recuerda entre sesiones.
export const memory = new JsonStore("memory", { facts: [] });

// Recordatorios con fecha/hora.
export const reminders = new JsonStore("reminders", { items: [] });

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}
