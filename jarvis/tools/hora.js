import { z } from "zod";

export default {
  name: "hora_y_fecha",
  description:
    "Devuelve la fecha y hora actuales. Úsala siempre que necesites saber qué día u hora es, " +
    "o para calcular fechas relativas (mañana, el viernes, dentro de 2 horas).",
  input: z.object({
    zona_horaria: z
      .string()
      .optional()
      .describe("Zona horaria IANA, p. ej. 'America/Mexico_City'. Si se omite, la del usuario."),
  }),
  async run({ zona_horaria }, ctx) {
    const tz = zona_horaria || ctx.timezone;
    const now = new Date();
    const legible = new Intl.DateTimeFormat("es-ES", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: tz,
    }).format(now);
    return { zona_horaria: tz, legible, iso_utc: now.toISOString() };
  },
};
