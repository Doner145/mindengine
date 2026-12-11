import { z } from "zod";
import { memory, newId } from "../src/store.js";

// La memoria se incluye automáticamente en el contexto de Jarvis en cada mensaje.
export default [
  {
    name: "memoria_guardar",
    description:
      "Guarda un dato duradero sobre el usuario (nombre, gustos, familia, trabajo, proyectos, preferencias). " +
      "Úsala cuando el usuario te pida recordar algo o cuando cuente algo personal útil a futuro. " +
      "No guardes datos triviales ni duplicados.",
    input: z.object({
      dato: z.string().min(1).describe("El dato, escrito como frase breve, p. ej. 'Su perro se llama Toby'"),
    }),
    async run({ dato }) {
      const fact = { id: newId(), dato, creado: new Date().toISOString() };
      memory.data.facts.push(fact);
      memory.save();
      return { guardado: fact };
    },
  },
  {
    name: "memoria_olvidar",
    description: "Borra un dato de la memoria por su id (los ids aparecen en la sección MEMORIA del contexto).",
    input: z.object({ id: z.string() }),
    async run({ id }) {
      const before = memory.data.facts.length;
      memory.data.facts = memory.data.facts.filter((f) => f.id !== id);
      memory.save();
      return before === memory.data.facts.length ? `No existe el dato ${id}` : `Dato ${id} olvidado`;
    },
  },
];
