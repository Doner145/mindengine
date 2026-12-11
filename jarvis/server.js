// Servidor web de Jarvis: sirve la interfaz y expone una API sencilla.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { chat, resetSession, config } from "./src/agent.js";
import { loadTools } from "./src/tools.js";
import { memory, reminders } from "./src/store.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(here, "public");
const PORT = Number(process.env.PORT || 3000);
// Por defecto solo escucha en este ordenador. Usa HOST=0.0.0.0 para abrirlo a tu red local
// (cuidado: cualquiera en la red podría usar tu clave de API).
const HOST = process.env.HOST || "127.0.0.1";

const tools = await loadTools();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw new Error("Petición demasiado grande");
  }
  return raw ? JSON.parse(raw) : {};
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.normalize(path.join(PUBLIC_DIR, urlPath === "/" ? "index.html" : urlPath));
  if (!file.startsWith(PUBLIC_DIR + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end("No encontrado");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}

function friendlyError(err) {
  if (err instanceof Anthropic.AuthenticationError)
    return "No tengo credenciales válidas. Configure ANTHROPIC_API_KEY en el archivo .env.";
  if (err instanceof Anthropic.RateLimitError) return "Demasiadas peticiones; espere un momento.";
  if (err instanceof Anthropic.APIConnectionError) return "No consigo conectar con mis servidores.";
  if (err instanceof Anthropic.APIError) return `Error de la API (${err.status}): ${err.message}`;
  return err.message || "Error desconocido";
}

async function handleChat(req, res) {
  const { sessionId, text } = await readJson(req);
  if (!sessionId || typeof text !== "string" || !text.trim()) {
    return sendJson(res, 400, { error: "Faltan sessionId o text" });
  }

  // Respuesta en streaming (Server-Sent Events sobre POST).
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  const emit = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);

  const abort = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) abort.abort();
  });

  try {
    await chat({ sessionId, text: text.trim(), tools, emit, signal: abort.signal });
    emit({ type: "done" });
  } catch (err) {
    if (!abort.signal.aborted) {
      console.error("[chat]", err);
      emit({ type: "error", message: friendlyError(err) });
    }
  }
  res.end();
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  try {
    if (req.method === "POST" && pathname === "/api/chat") return await handleChat(req, res);

    if (req.method === "POST" && pathname === "/api/reset") {
      const { sessionId } = await readJson(req);
      resetSession(sessionId);
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "GET" && pathname === "/api/status") {
      return sendJson(res, 200, {
        model: config.MODEL,
        effort: config.EFFORT,
        timezone: config.TIMEZONE,
        tools: [...tools.keys(), "web_search"],
      });
    }

    // Recordatorios vencidos: la interfaz los consulta cada pocos segundos y los anuncia.
    if (req.method === "GET" && pathname === "/api/reminders/due") {
      const now = Date.now();
      const due = reminders.data.items.filter((r) => !r.avisado && new Date(r.cuando).getTime() <= now);
      if (due.length) {
        due.forEach((r) => (r.avisado = true));
        reminders.save();
      }
      return sendJson(res, 200, due);
    }

    if (req.method === "GET" && pathname === "/api/reminders") {
      return sendJson(res, 200, reminders.data.items.filter((r) => !r.avisado));
    }

    if (req.method === "GET" && pathname === "/api/memory") {
      return sendJson(res, 200, memory.data.facts);
    }

    const memDel = pathname.match(/^\/api\/memory\/([\w-]+)$/);
    if (req.method === "DELETE" && memDel) {
      memory.data.facts = memory.data.facts.filter((f) => f.id !== memDel[1]);
      memory.save();
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "GET") return serveStatic(req, res);
    res.writeHead(405).end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) sendJson(res, 500, { error: err.message });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  J.A.R.V.I.S. en línea → http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  console.log(`  Modelo: ${config.MODEL} (esfuerzo ${config.EFFORT}) · Zona horaria: ${config.TIMEZONE}`);
  console.log(`  Habilidades: ${[...tools.keys(), "web_search"].join(", ")}\n`);
});
