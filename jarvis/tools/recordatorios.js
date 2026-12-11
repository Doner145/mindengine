import { z } from "zod";
import { reminders, newId } from "../src/store.js";

// La interfaz web consulta los recordatorios vencidos y Jarvis los anuncia en voz alta.
export default [
  {
    name: "recordatorio_crear",
    description:
      "Crea un recordatorio para una fecha y hora. Calcula la fecha exacta antes con hora_y_fecha " +
      "si el usuario habla en términos relativos ('en 10 minutos', 'mañana a las 9').",
    input: z.object({
      texto: z.string().min(1).describe("Qué hay que recordar"),
      cuando_iso: z
        .string()
        .describe("Momento del aviso en ISO 8601 con zona horaria, p. ej. '2026-12-12T09:00:00+01:00'"),
    }),
    async run({ texto, cuando_iso }) {
      const when = new Date(cuando_iso);
      if (Number.isNaN(when.getTime())) return { error: `Fecha inválida: ${cuando_iso}` };
      const item = { id: newId(), texto, cuando: when.toISOString(), avisado: false };
      reminders.data.items.push(item);
      reminders.save();
      return { creado: item };
    },
  },
  {
    name: "recordatorio_listar",
    description: "Lista los recordatorios pendientes.",
    input: z.object({}),
    async run() {
      return reminders.data.items.filter((r) => !r.avisado);
    },
  },
  {
    name: "recordatorio_borrar",
    description: "Borra un recordatorio por su id.",
    input: z.object({ id: z.string() }),
    async run({ id }) {
      reminders.data.items = reminders.data.items.filter((r) => r.id !== id);
      reminders.save();
      return `Recordatorio ${id} borrado`;
    },
  },
];
