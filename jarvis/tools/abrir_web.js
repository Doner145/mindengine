import { z } from "zod";

// Ejemplo de herramienta que actúa en el navegador del usuario:
// en lugar de hacer algo en el servidor, envía una "acción" a la interfaz web.
export default {
  name: "abrir_web",
  description:
    "Abre una página web en una pestaña nueva del navegador del usuario " +
    "(p. ej. YouTube, Google Maps, una búsqueda de Google, Spotify).",
  input: z.object({
    url: z.url({ protocol: /^https?$/ }).describe("URL completa con https://"),
  }),
  async run({ url }, ctx) {
    ctx.emit({ type: "action", action: "open_url", url });
    return `Abriendo ${url} en el navegador del usuario.`;
  },
};
