// Interfaz de Jarvis: chat, voz (reconocimiento + síntesis), recordatorios y panel.
const $ = (id) => document.getElementById(id);
const log = $("log");
const core = $("core");
const input = $("input");

const sessionId = (() => {
  let id = sessionStorage.getItem("jarvis-session");
  if (!id) sessionStorage.setItem("jarvis-session", (id = crypto.randomUUID()));
  return id;
})();

let busy = false;

// ---------------------------------------------------------------------------
// Estado visual
// ---------------------------------------------------------------------------
const LABELS = { idle: "En espera", listening: "Escuchando", thinking: "Procesando", speaking: "Hablando", error: "Error" };
function setState(s) {
  core.className = `core ${s}`;
  $("stateLabel").textContent = LABELS[s] ?? s;
}

function addMsg(kind, text = "") {
  const el = document.createElement("div");
  el.className = `msg ${kind}`;
  if (kind === "jarvis") el.innerHTML = '<span class="who">JARVIS</span><span class="tools"></span><span class="body"></span>';
  else el.textContent = text;
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

// ---------------------------------------------------------------------------
// Síntesis de voz (Jarvis habla)
// ---------------------------------------------------------------------------
const synth = window.speechSynthesis;
let voices = [];
let pendingUtterances = 0;
let speechBuffer = "";

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("es"));
  const sel = $("voiceSelect");
  const saved = localStorage.getItem("jarvis-voice");
  sel.innerHTML = voices.map((v) => `<option value="${v.name}">${v.name} (${v.lang})</option>`).join("");
  if (saved && voices.some((v) => v.name === saved)) sel.value = saved;
  sel.hidden = voices.length === 0;
}
if (synth) {
  loadVoices();
  synth.onvoiceschanged = loadVoices;
}
$("voiceSelect").onchange = (e) => localStorage.setItem("jarvis-voice", e.target.value);

function cleanForSpeech(t) {
  return t
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_#`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(text) {
  const clean = cleanForSpeech(text);
  if (!clean || !synth || !$("ttsToggle").checked) return;
  const u = new SpeechSynthesisUtterance(clean);
  const voice = voices.find((v) => v.name === $("voiceSelect").value) || voices[0];
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "es-ES";
  u.rate = 1.05;
  u.pitch = 0.9;
  pendingUtterances++;
  stopListening(); // que Jarvis no se escuche a sí mismo
  setState("speaking");
  u.onend = u.onerror = () => {
    pendingUtterances = Math.max(0, pendingUtterances - 1);
    if (pendingUtterances === 0 && !busy) afterReply();
  };
  synth.speak(u);
}

// Habla frase a frase según llega el texto, para que la respuesta empiece antes.
function feedSpeech(delta, flush = false) {
  speechBuffer += delta;
  const re = /^([\s\S]*?[.!?…:;])(\s+)/;
  let m;
  while ((m = speechBuffer.match(re))) {
    speak(m[1]);
    speechBuffer = speechBuffer.slice(m[0].length);
  }
  if (flush && speechBuffer.trim()) {
    speak(speechBuffer);
    speechBuffer = "";
  }
}

function afterReply() {
  setState("idle");
  if ($("wakeToggle").checked) startListening("wake");
}

// ---------------------------------------------------------------------------
// Conversación con el servidor (streaming)
// ---------------------------------------------------------------------------
async function send(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  if (synth) synth.cancel();
  pendingUtterances = 0;
  speechBuffer = "";
  stopListening();
  addMsg("user", text);
  const msg = addMsg("jarvis");
  const body = msg.querySelector(".body");
  const toolsEl = msg.querySelector(".tools");
  let stepStart = 0;
  setState("thinking");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, text }),
    });
    if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error || `HTTP ${res.status}`);

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let idx;
      while ((idx = buf.indexOf("\n\n")) >= 0) {
        const line = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (!line.startsWith("data: ")) continue;
        const ev = JSON.parse(line.slice(6));
        handleEvent(ev);
      }
    }
  } catch (err) {
    handleEvent({ type: "error", message: err.message });
  }

  function handleEvent(ev) {
    switch (ev.type) {
      case "text":
        if (body.textContent && stepStart === body.textContent.length && !/\s$/.test(body.textContent)) {
          body.textContent += " ";
        }
        body.textContent += ev.delta;
        feedSpeech(ev.delta);
        break;
      case "step_reset":
        body.textContent = body.textContent.slice(0, stepStart);
        break;
      case "tool": {
        stepStart = body.textContent.length;
        const chip = document.createElement("div");
        chip.className = "tool-chip";
        chip.textContent = describeTool(ev);
        toolsEl.appendChild(chip);
        break;
      }
      case "action":
        if (ev.action === "open_url") window.open(ev.url, "_blank", "noopener");
        break;
      case "error":
        addMsg("system", `⚠ ${ev.message}`);
        setState("error");
        break;
    }
    log.scrollTop = log.scrollHeight;
  }

  feedSpeech("", true);
  busy = false;
  if (!body.textContent) msg.remove();
  refreshPanel();
  if (pendingUtterances === 0 && !core.classList.contains("error")) afterReply();
  else if (core.classList.contains("error")) setTimeout(afterReply, 2500);
}

function describeTool({ name, input }) {
  const names = {
    hora_y_fecha: "Consultando la hora",
    clima: `Consultando el tiempo en ${input?.ciudad ?? ""}`,
    memoria_guardar: "Guardando en memoria",
    memoria_olvidar: "Borrando de memoria",
    recordatorio_crear: "Creando recordatorio",
    recordatorio_listar: "Revisando recordatorios",
    recordatorio_borrar: "Borrando recordatorio",
    abrir_web: "Abriendo navegador",
  };
  return names[name] || `Usando ${name}`;
}

// ---------------------------------------------------------------------------
// Reconocimiento de voz (el usuario habla)
// ---------------------------------------------------------------------------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let recMode = null; // "command" | "wake" | null
let awaitingCommand = false;
const WAKE = /\b(jarvis|yarvis|harvis|jarvi)\b[,.!]?/i;

if (SR) {
  rec = new SR();
  rec.lang = "es-ES";
  rec.interimResults = true;

  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (!r.isFinal) { interim += r[0].transcript; continue; }
      handleUtterance(r[0].transcript);
    }
    if (interim && (recMode === "command" || awaitingCommand)) input.value = interim;
  };

  rec.onend = () => {
    const mode = recMode;
    recMode = null;
    $("micBtn").classList.remove("on");
    if (!busy && pendingUtterances === 0) {
      if ($("wakeToggle").checked) setTimeout(() => startListening("wake"), 250);
      else if (mode) setState("idle");
    }
  };

  rec.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      $("wakeToggle").checked = false;
      addMsg("system", "⚠ No tengo permiso para usar el micrófono.");
    }
  };
}

function handleUtterance(text) {
  text = text.trim();
  if (!text) return;
  if (recMode === "command" || awaitingCommand) {
    awaitingCommand = false;
    input.value = "";
    send(text);
    return;
  }
  // Modo escucha continua: solo reacciona si oye la palabra clave.
  const m = text.match(WAKE);
  if (!m) return;
  const rest = text.slice(m.index + m[0].length).trim();
  if (rest.length > 2) send(rest);
  else {
    awaitingCommand = true;
    speak("¿Sí, señor?");
  }
}

function startListening(mode) {
  if (!rec || busy || recMode) return;
  recMode = mode;
  rec.continuous = mode === "wake";
  try {
    rec.start();
    if (mode === "command") {
      $("micBtn").classList.add("on");
      setState("listening");
    } else {
      setState(awaitingCommand ? "listening" : "idle");
      $("stateLabel").textContent = awaitingCommand ? "Escuchando" : "Esperando «Jarvis»";
    }
  } catch {
    recMode = null;
  }
}

function stopListening() {
  if (rec && recMode) {
    recMode = null;
    try { rec.abort(); } catch {}
  }
}

function toggleMic() {
  if (!rec) {
    addMsg("system", "⚠ Este navegador no admite reconocimiento de voz. Pruebe con Chrome o Edge.");
    return;
  }
  if (synth?.speaking) { synth.cancel(); pendingUtterances = 0; }
  if (recMode === "command") stopListening();
  else {
    stopListening();
    awaitingCommand = false;
    startListening("command");
  }
}

$("micBtn").onclick = toggleMic;
core.onclick = toggleMic;

$("wakeToggle").onchange = (e) => {
  localStorage.setItem("jarvis-wake", e.target.checked ? "1" : "");
  if (e.target.checked) startListening("wake");
  else { stopListening(); setState("idle"); }
};
$("ttsToggle").onchange = (e) => {
  localStorage.setItem("jarvis-tts", e.target.checked ? "1" : "0");
  if (!e.target.checked && synth) synth.cancel();
};
$("ttsToggle").checked = localStorage.getItem("jarvis-tts") !== "0";

// Atajo: barra espaciadora (fuera del cuadro de texto) para hablar.
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && document.activeElement !== input && e.target.tagName !== "SELECT") {
    e.preventDefault();
    toggleMic();
  }
});

$("form").onsubmit = (e) => {
  e.preventDefault();
  const t = input.value;
  input.value = "";
  send(t);
};

$("resetBtn").onclick = async () => {
  await fetch("/api/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
  log.innerHTML = "";
  addMsg("system", "Nueva conversación iniciada. La memoria a largo plazo se conserva.");
};

// ---------------------------------------------------------------------------
// Panel lateral: memoria, recordatorios, habilidades
// ---------------------------------------------------------------------------
$("panelBtn").onclick = () => {
  $("panel").classList.toggle("hidden");
  refreshPanel();
};

function renderList(el, items, label, onDelete) {
  el.innerHTML = "";
  if (!items.length) {
    el.innerHTML = '<li class="empty">Vacío</li>';
    return;
  }
  for (const it of items) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = label(it);
    li.appendChild(span);
    if (onDelete) {
      const x = document.createElement("button");
      x.className = "x";
      x.textContent = "✕";
      x.title = "Borrar";
      x.onclick = async () => { await onDelete(it); refreshPanel(); };
      li.appendChild(x);
    }
    el.appendChild(li);
  }
}

async function refreshPanel() {
  if ($("panel").classList.contains("hidden")) return;
  const [mem, rems] = await Promise.all([
    fetch("/api/memory").then((r) => r.json()),
    fetch("/api/reminders").then((r) => r.json()),
  ]);
  renderList($("memoryList"), mem, (f) => f.dato, (f) => fetch(`/api/memory/${f.id}`, { method: "DELETE" }));
  renderList($("remindersList"), rems, (r) => `${new Date(r.cuando).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })} · ${r.texto}`);
}

// ---------------------------------------------------------------------------
// Avisos de recordatorios
// ---------------------------------------------------------------------------
async function checkReminders() {
  try {
    const due = await fetch("/api/reminders/due").then((r) => r.json());
    for (const r of due) {
      addMsg("system", `⏰ Recordatorio: ${r.texto}`);
      speak(`Disculpe la interrupción, señor. Le recuerdo: ${r.texto}`);
      if (Notification?.permission === "granted") new Notification("Jarvis", { body: r.texto });
    }
    if (due.length) refreshPanel();
  } catch {}
}
setInterval(checkReminders, 15000);
if ("Notification" in window && Notification.permission === "default") {
  document.addEventListener("click", () => Notification.requestPermission(), { once: true });
}

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------
(async () => {
  try {
    const s = await fetch("/api/status").then((r) => r.json());
    $("statusDot").className = "dot ok";
    $("statusText").textContent = "En línea";
    $("toolsList").innerHTML = s.tools.map((t) => `<span>${t}</span>`).join("");
  } catch {
    $("statusDot").className = "dot err";
    $("statusText").textContent = "Sin conexión con el servidor";
  }
  addMsg("system", "Sistemas en línea. Escriba, pulse el núcleo o la barra espaciadora para hablar.");
  if (localStorage.getItem("jarvis-wake") === "1" && rec) {
    $("wakeToggle").checked = true;
    startListening("wake");
  }
  checkReminders();
})();
