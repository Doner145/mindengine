# J.A.R.V.I.S.

Asistente personal estilo Jarvis en el navegador, impulsado por Claude.

- **Conversación con IA**: personalidad de mayordomo británico, respuestas breves pensadas para voz.
- **Voz**: habla con el micrófono (botón, clic en el núcleo o barra espaciadora) y Jarvis responde en voz alta.
  Modo *escucha continua*: solo reacciona cuando oye «Jarvis…».
- **Memoria**: recuerda datos sobre ti entre sesiones (`data/memory.json`). Puedes verlos y borrarlos en el panel ☰.
- **Herramientas**: hora y fecha, clima (Open-Meteo), recordatorios con aviso hablado, búsqueda web y abrir páginas.
- **Ampliable**: cada habilidad es un archivo en `tools/`. Añade uno y reinicia.

## Puesta en marcha

Necesitas Node.js 22 o superior.

```bash
cd jarvis
npm install
cp .env.example .env      # y pon tu ANTHROPIC_API_KEY (o usa `ant auth login`)
npm start
```

Abre **http://localhost:3000** en **Chrome o Edge** (el reconocimiento de voz no funciona en Firefox).
La primera vez el navegador te pedirá permiso para el micrófono.

## Configuración (`.env`)

| Variable | Por defecto | Qué hace |
|---|---|---|
| `ANTHROPIC_API_KEY` | — | Tu clave de la API de Anthropic |
| `JARVIS_MODEL` | `claude-opus-5-5` | Modelo de Claude |
| `JARVIS_EFFORT` | `low` | `low` (rápido, ideal para voz), `medium` o `high` (más razonamiento) |
| `JARVIS_TIMEZONE` | la del sistema | Zona horaria IANA, p. ej. `America/Mexico_City` |
| `JARVIS_USER_NAME` | `señor` | Cómo te llama Jarvis |
| `PORT` / `HOST` | `3000` / `127.0.0.1` | `HOST=0.0.0.0` lo abre a tu red local (no tiene contraseña: cualquiera en la red podría usarlo) |

## Añadir habilidades nuevas

Copia `tools/_plantilla.js.txt` como `tools/mi_habilidad.js`:

```js
import { z } from "zod";

export default {
  name: "encender_luces",
  description: "Enciende las luces de una habitación.",
  input: z.object({ habitacion: z.string() }),
  async run({ habitacion }, ctx) {
    // llama aquí a tu API de domótica, a un script, a otra web...
    return `Luces de ${habitacion} encendidas`;
  },
};
```

Reinicia (`npm start`) y Jarvis ya sabrá usarla: Claude lee la descripción y decide cuándo llamarla.
`ctx.emit({...})` envía eventos al navegador (mira `tools/abrir_web.js`).

Ideas: domótica (Home Assistant), Spotify, correo, calendario, notas, controlar el PC, consultar tus documentos.

## Estructura

```
server.js          servidor web y API
src/agent.js       cerebro: personalidad, bucle de herramientas con Claude
src/tools.js       carga automática de habilidades desde tools/
src/store.js       memoria y recordatorios en archivos JSON (data/)
tools/             habilidades
public/            interfaz (HTML, CSS, JS): núcleo animado, chat y voz
```
