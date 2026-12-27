// La voz y los oídos de Jarvis. Lo que dice y entiende está en dialogo.js.
// ---------- Voz del equipo ----------
const VOZ = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
const memoria = { lee: c => { try { return localStorage.getItem('jarvis_' + c); } catch { return null; } }, pon: (c, v) => { try { localStorage.setItem('jarvis_' + c, v); } catch { /* sin memoria vale lo normal */ } } };
const voces = () => (VOZ?.getVoices() || []).filter(v => /^es/i.test(v.lang)).sort((a, b) => puntos(b) - puntos(a));
// Solo si el usuario prefiere la voz del equipo: una latina y masculina primero.
const puntos = v => (/^es[-_](pe|419|mx|us|co|ar|cl)/i.test(v.lang) ? 2 : 0) + (/jorge|diego|juan|carlos|ra[uú]l|pablo|[aá]lvaro|enrique|andr[eé]s|alex|gonzalo|tom[aá]s|male\b/i.test(v.name) && !/female/i.test(v.name) ? 3 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
// Lo escrito se lee mal en voz alta: "18:30" pasa a "6 y 30 de la tarde".
const hablado1 = t => t.replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => (h % 12 || 12) + (+m ? ' y ' + (m === '30' ? 'media' : +m) : '') + (+h < 5 ? ' de la madrugada' : +h < 12 ? ' de la mañana' : +h < 13 ? ' del mediodía' : +h < 19 ? ' de la tarde' : ' de la noche'))
  .replace(/\ba las 1( |$)/g, 'a la 1$1').replace(/\blas 1( |$)/g, 'la 1$1').replace(/\b1 h\b/g, '1 hora').replace(/\bh\b/g, 'horas').replace(/\b1 min\b/g, '1 minuto').replace(/\bmin\b/g, 'minutos').replace(/\bIA\b/g, 'I A');
// En pausa a pedido del usuario: Jarvis solo escribe. Para retomarla, poner true y volver a subir web/voz/ (ver CLAUDE.md).
const CON_VOZ = memoria.lee('hablar') === '1';
let turnoV = 0, hablando = false, textoV = '';
function callar() { turnoV++; hablando = false; VOZ?.cancel(); try { propia.f?.stop(); } catch { /* ya había terminado */ } propia.f = null; }
// ---------- Su voz propia ----------
// voz.js la calcula en este equipo. Aquí se baja un poco el tono, se le da cuerpo y un eco muy leve, como si hablara desde la sala.
const propia = { w: null, c: null, hz: 22050, lista: null, va: 0, P: {}, n: 0, f: null };
const hayPropia = () => !!window.Worker && !!window.WebAssembly && location.protocol !== 'file:' && memoria.lee('voz') !== 'equipo' && !(VOZ && voces().some(v => v.voiceURI === memoria.lee('voz')));
function prepara(avance) {
  if (avance) propia.avisa = avance;
  return propia.lista ||= new Promise((si, no) => {
    const w = propia.w = new Worker('voz.js'), mal = e => { propia.lista = null; propia.w = null; w.terminate(); for (const i in propia.P) propia.P[i].no(e); propia.P = {}; no(e); };
    w.onerror = e => mal(Error(e.message || 'voz')); w.onmessage = ({ data: d }) => { if (d.va) { propia.va = d.va; propia.avisa?.(d.va); } else if (d.lista) { propia.hz = d.hz; si(); } else if (propia.P[d.id]) { const p = propia.P[d.id]; delete propia.P[d.id]; if (d.error) p.no(Error(d.error)); else p.si(d.x); } else if (d.error) mal(Error(d.error)); };
    w.postMessage({ carga: 1 });
  });
}
const genera = t => prepara().then(() => new Promise((si, no) => { const id = ++propia.n; propia.P[id] = { si, no }; propia.w.postMessage({ id, t, lento: .97 }); }));
function salida() {
  if (propia.c) return propia.c; const c = propia.c = new AudioContext(), f = (tipo, hz, db) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = hz; n.gain.value = db; return n; };
  const a = f('highpass', 65, 0), b = f('lowshelf', 170, 2.5), d = f('highshelf', 4200, 3), z = c.createDynamicsCompressor(), eco = c.createConvolver(), g = c.createGain(), n = c.sampleRate * .3 | 0, B = c.createBuffer(2, n, c.sampleRate);
  for (let q = 0; q < 2; q++) { const x = B.getChannelData(q); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.5); }
  eco.buffer = B; g.gain.value = .07; z.threshold.value = -20; z.ratio.value = 2.5; a.connect(b); b.connect(d); d.connect(z); z.connect(c.destination); d.connect(eco); eco.connect(g); g.connect(c.destination); propia.en = a; return c;
}
async function hablaPropia(L, yo, { va, fin, mudo, prep }) {
  try {
    const c = salida(); if (c.state !== 'running') await Promise.race([c.resume(), new Promise(s => setTimeout(s, 1500))]); if (yo !== turnoV) return; if (c.state !== 'running') throw Error('toque');
    if (!propia.w || propia.va < 99) prep?.(propia.va); await prepara(p => yo === turnoV && prep?.(p)); prep?.(100);
    // La siguiente frase se calcula mientras dice la actual: así no hay silencios largos.
    let sig1 = genera(hablado1(L[0]));
    for (let i = 0; i < L.length; i++) {
      const x = await sig1; if (yo !== turnoV) return; if (i + 1 < L.length) { sig1 = genera(hablado1(L[i + 1])); sig1.catch(() => {}); }
      let m = .01; for (const v of x) if (Math.abs(v) > m) m = Math.abs(v); const b = c.createBuffer(1, x.length, propia.hz), y = b.getChannelData(0), g = .8 / m; for (let j = 0; j < x.length; j++) y[j] = x[j] * g;
      const s = propia.f = c.createBufferSource(); s.buffer = b; s.playbackRate.value = .96; s.connect(propia.en); va?.(i);
      await new Promise(o => { s.onended = o; s.start(); }); if (yo !== turnoV) return; await new Promise(o => setTimeout(o, 140 + Math.random() * 160)); if (yo !== turnoV) return;
    }
    hablando = false; fin?.();
  } catch (e) { if (yo === turnoV) { turnoV++; hablando = false; mudo?.(e.message === 'toque' ? 'toque' : 'carga'); } }
}
// Habla frase por frase: algunos navegadores cortan los textos largos.
function hablar(L, o = {}) {
  callar(); const yo = turnoV; if (!CON_VOZ && !o.conv) { setTimeout(() => yo === turnoV && o.fin?.()); return false; }
  textoV = sig(L.join(' ') + ' ' + L.map(hablado1).join(' ')); hablando = true; if (CON_VOZ && hayPropia()) { hablaPropia(L, yo, o); return true; }
  const { va, fin, mudo: mudo1 } = o, mudo = () => { hablando = false; mudo1?.(); }; if (!VOZ) { mudo(); return false; }
  const V = voces(), v = V.find(x => x.voiceURI === memoria.lee('voz')) || V[0]; let i = 0, empezo = false;
  const sigue = () => {
    if (yo !== turnoV) return; if (i >= L.length) { hablando = false; return fin?.(); }
    const u = new SpeechSynthesisUtterance(hablado1(L[i])); u.lang = v?.lang || 'es-MX'; if (v) u.voice = v; u.rate = 1; u.pitch = .85;
    const n = i++; u.onstart = () => { empezo = true; if (yo === turnoV) va?.(n); }; u.onend = sigue; u.onerror = () => { if (yo === turnoV) { turnoV++; mudo?.(); } }; VOZ.speak(u);
  };
  sigue(); setTimeout(() => { if (yo === turnoV && !empezo) { callar(); mudo?.(); } }, 4000);
  return true;
}

// ---------- Dos aplausos ----------
// Mide solo la fuerza del sonido, 90 veces por segundo, y la olvida. No graba, no guarda ni envía audio.
// Un aplauso sube de golpe, es agudo y se apaga en menos de una décima; la voz y la música duran más. Con tres o más seguidos no responde.
function Palmas({ una, dos } = {}) {
  let piso = .002, antes = 0, ev = null, L = [], t = 0, libre = 0, previo = 0;
  return (x, hz) => {
    const dt = x.length / hz * 1000; let s = 0, r = 0;
    for (let i = 0; i < x.length; i++) { const d = x[i] - previo; previo = x[i]; s += d * d; r += x[i] * x[i]; }
    const e = Math.sqrt(s / x.length), agudo = s / (r + 1e-9); t += dt;
    if (ev) {
      if (e > ev.p) { ev.p = e; ev.agudo = agudo; ev.t = t; }
      else if (t - ev.t >= 90) {
        if (e < ev.p * .22 && ev.agudo > .12 && ev.t - ev.t0 < 40) { if (L.length && ev.t0 - L.at(-1).t > 750) L = []; L.push({ t: ev.t0, p: ev.p }); una?.(L.length); }
        else { L = []; libre = t + 500; }
        ev = null;
      }
    } else if (t > libre && e > Math.max(piso * 7, .025) && e > antes * 2.2) ev = { t0: t, t, p: e, agudo };
    else piso += (Math.min(e, piso * 4 + .001) - piso) * (e > piso ? .02 : .1);
    antes = e;
    if (L.length && !ev && t - L.at(-1).t > 480 + (L.length < 2 ? 290 : 0)) { // espera por si viene un tercero
      const [a, b] = L, si = L.length === 2 && b.t - a.t >= 140 && Math.max(a.p, b.p) < Math.min(a.p, b.p) * 5; L = []; libre = t + (si ? 1500 : 200);
      if (si) dos?.();
    }
  };
}
const oido = { va: null };
async function oirPalmas(f) {
  if (oido.va) return;
  const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const c = new AudioContext(), n = c.createScriptProcessor(512, 1, 1), g = c.createGain(), oye1 = Palmas(f); g.gain.value = 0;
  n.onaudioprocess = e => oye1(e.inputBuffer.getChannelData(0), c.sampleRate);
  c.createMediaStreamSource(m).connect(n); n.connect(g); g.connect(c.destination);
  const listo = () => { if (c.state === 'suspended') c.resume().catch(() => {}); }; listo(); addEventListener('pointerdown', listo);
  oido.va = () => { removeEventListener('pointerdown', listo); n.onaudioprocess = null; m.getTracks().forEach(x => x.stop()); c.close().catch(() => {}); oido.va = null; };
  m.getAudioTracks()[0].addEventListener('ended', () => { oido.va?.(); f.fin?.(); });
}

// ---------- "Jarvis, …": reconocimiento de voz del navegador ----------
// Usa el del propio equipo si Chrome lo tiene instalado; si no, Chrome envía el audio a Google para pasarlo a texto. No pasa por Claude.
const reco = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const nombrado = { va: null, local: false };
async function oirNombre({ texto, falla, nota }) {
  const R = reco(); if (nombrado.va) return; if (!R) throw { error: 'no-hay' };
  const o = new R(); let si = true, malas = 0; o.lang = 'es-PE'; o.continuous = true; o.interimResults = true; nombrado.local = false;
  // Preguntarlo cierra la página en algunos navegadores parecidos a Chrome: solo en Chrome, y si una vez no llegó a contestar, no se repite.
  if (R.available && navigator.userAgentData?.brands?.some(b => b.brand === 'Google Chrome') && memoria.lee('local') !== 'probando') try { memoria.pon('local', 'probando'); if (await R.available({ langs: ['es-ES'], processLocally: true }) === 'available') { o.lang = 'es-ES'; o.processLocally = nombrado.local = true; } memoria.pon('local', ''); } catch { memoria.pon('local', ''); /* sin reconocimiento propio, el de Chrome */ }
  o.onresult = e => { malas = 0; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (e.results[i].isFinal) texto(t); else if (NOMBRE.test(sig(t))) nota?.(); } };
  o.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { si = false; nombrado.va = null; falla(e.error); } else if (e.error !== 'no-speech' && e.error !== 'aborted') malas++; };
  // Chrome corta la escucha cada cierto tiempo: se retoma, con pausas más largas si falla seguido.
  o.onend = () => { if (!si) return; if (malas > 6) { si = false; nombrado.va = null; return falla('network'); } setTimeout(() => { if (si && !nombrado.pausa) try { o.start(); } catch { /* ya estaba escuchando */ } }, 120 + malas * 3000); };
  nombrado.va = () => { si = false; nombrado.va = null; o.abort(); }; nombrado.sigue = () => { try { o.start(); } catch { /* ya escuchaba */ } }; nombrado.corta = () => o.abort();
  if (CV.on) nombrado.pausa = true; else o.start();
}
