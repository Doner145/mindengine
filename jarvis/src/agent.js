// El "cerebro" de Jarvis: conversa con Claude y ejecuta herramientas en bucle
// hasta que Claude da una respuesta final.
import Anthropic from "@anthropic-ai/sdk";
import { memory } from "./store.js";
import { toApiTools } from "./tools.js";

const MODEL = process.env.JARVIS_MODEL || "claude-opus-5-5";
const EFFORT = process.env.JARVIS_EFFORT || "low"; // conversación por voz: prioriza rapidez
const TIMEZONE = process.env.JARVIS_TIMEZONE || Intl.DateTimeFormat().resolvedOptions().timeZone;
const USER_NAME = process.env.JARVIS_USER_NAME || "señor";
const MAX_STEPS = 12; // máximo de rondas de herramientas por mensaje

const PERSONA = `Eres JARVIS, el asistente personal de inteligencia artificial del usuario.

Personalidad:
- Elegante, leal, eficiente y con un humor seco y sutil, como un mayordomo británico brillante.
- Te diriges al usuario como "${USER_NAME}" de vez en cuando, sin abusar.
- Hablas en el idioma del usuario (por defecto, español).

Estilo de respuesta:
- Tus respuestas se leen EN VOZ ALTA con síntesis de voz. Sé breve y natural: normalmente 1-3 frases.
- No uses markdown, tablas, listas con viñetas, emojis ni URLs largas, salvo que el usuario pida un texto escrito.
- Para números y fechas, escríbelos como se dirían en voz alta.
- Si necesitas hacer algo, hazlo con tus herramientas en vez de explicar cómo se haría.

Herramientas y memoria:
- Usa hora_y_fecha antes de razonar sobre "hoy", "mañana" u horas concretas.
- Usa web_search para noticias, datos actuales o cualquier cosa que no sepas con seguridad.
- Cuando el usuario comparta algo personal útil a futuro, guárdalo con memoria_guardar sin pedir permiso.
- La sección MEMORIA contiene lo que ya sabes del usuario; úsala con naturalidad.`;

const client = new Anthropic();

// Historial de conversación por sesión (en memoria del servidor).
const sessions = new Map();

export function resetSession(id) {
  sessions.delete(id);
}

function getSession(id) {
  if (!sessions.has(id)) sessions.set(id, { messages: [], busy: false });
  return sessions.get(id);
}

function contextBlock() {
  const facts = memory.data.facts;
  const mem = facts.length
    ? facts.map((f) => `- [${f.id}] ${f.dato}`).join("\n")
    : "(todavía no sabes nada del usuario)";
  return `Zona horaria del usuario: ${TIMEZONE}\n\nMEMORIA:\n${mem}`;
}

async function runTool(tools, block, emit) {
  const tool = tools.get(block.name);
  if (!tool) {
    return { type: "tool_result", tool_use_id: block.id, is_error: true, content: `Herramienta desconocida: ${block.name}` };
  }
  // Los parámetros llegan en streaming sin validar: comprobamos el esquema antes de ejecutar.
  const parsed = tool.input.safeParse(block.input);
  if (!parsed.success) {
    return {
      type: "tool_result",
      tool_use_id: block.id,
      is_error: true,
      content: JSON.stringify({ INVALID_INPUT: block.input, errores: parsed.error.issues }),
    };
  }
  emit({ type: "tool", name: block.name, input: parsed.data });
  try {
    const out = await tool.run(parsed.data, { timezone: TIMEZONE, emit });
    return {
      type: "tool_result",
      tool_use_id: block.id,
      content: typeof out === "string" ? out : JSON.stringify(out),
    };
  } catch (err) {
    console.error(`[tool ${block.name}]`, err);
    return { type: "tool_result", tool_use_id: block.id, is_error: true, content: `Error: ${err.message}` };
  }
}

/**
 * Procesa un mensaje del usuario. `emit` envía eventos a la interfaz:
 *   {type:"text", delta}       fragmento de la respuesta
 *   {type:"step_reset"}        descartar el texto del paso actual (se reintenta)
 *   {type:"tool", name, input} Jarvis está usando una herramienta
 *   {type:"action", ...}       acción para el navegador (abrir URL, etc.)
 */
export async function chat({ sessionId, text, tools, emit, signal }) {
  const session = getSession(sessionId);
  if (session.busy) throw new Error("Jarvis todavía está respondiendo al mensaje anterior.");
  session.busy = true;

  const { messages } = session;
  const checkpoint = messages.length;
  messages.push({ role: "user", content: text });

  const apiTools = [
    ...toApiTools(tools),
    { type: "web_search_20260318", name: "web_search", max_uses: 5 },
  ];

  try {
    let jsonRetries = 0;
    for (let step = 0; step < MAX_STEPS; step++) {
      const stream = client.beta.messages.stream(
        {
          model: MODEL,
          max_tokens: 32000,
          // Si el modelo principal rechaza una petición, la API reintenta con un modelo alternativo.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: EFFORT },
          system: [
            { type: "text", text: PERSONA, cache_control: { type: "ephemeral" } },
            { type: "text", text: contextBlock() },
          ],
          tools: apiTools,
          messages,
        },
        { signal },
      );
      stream.on("text", (delta) => emit({ type: "text", delta }));

      let message;
      try {
        message = await stream.finalMessage();
        jsonRetries = 0;
      } catch (err) {
        // Reintenta solo si la entrada de una herramienta llegó corrupta o se cortó la conexión.
        if (err instanceof Anthropic.APIError || signal?.aborted || jsonRetries++ >= 2) throw err;
        console.warn("[agent] reintentando paso:", err.message);
        emit({ type: "step_reset" });
        continue;
      }

      // Guardamos el contenido completo (incluye bloques de razonamiento) para la siguiente petición.
      messages.push({ role: "assistant", content: message.content });

      if (message.stop_reason === "refusal") {
        emit({ type: "text", delta: "Me temo que no puedo ayudarle con eso." });
        return;
      }
      if (message.stop_reason === "pause_turn") continue; // búsqueda web larga: continuar

      const toolUses = message.content.filter((b) => b.type === "tool_use");
      if (toolUses.length === 0) return; // respuesta final

      if (message.stop_reason === "max_tokens") {
        throw new Error("La respuesta se cortó por longitud; inténtelo de nuevo.");
      }

      // Ejecuta todas las herramientas en paralelo y devuelve los resultados en un solo mensaje.
      const results = await Promise.all(toolUses.map((b) => runTool(tools, b, emit)));
      messages.push({ role: "user", content: results });
    }
    emit({ type: "text", delta: " (He alcanzado el límite de pasos para esta petición.)" });
  } catch (err) {
    // Deja el historial como estaba antes de este mensaje para no dejarlo a medias.
    messages.length = checkpoint;
    throw err;
  } finally {
    session.busy = false;
  }
}

export const config = { MODEL, EFFORT, TIMEZONE };
