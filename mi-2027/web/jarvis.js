// Jarvis: arma frases con los datos de la agenda y las dice con la voz del propio equipo. No consulta a Claude ni a internet.
const varia = (L, n = 0) => L[(Math.round(P(today()) / 864e5) + (nowM() / 60 | 0) + n) % L.length];
const lista3 = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L.at(-1);
const cuantos = (n, uno, mas) => n + ' ' + (n === 1 ? uno : mas);
const unicos = L => [...new Map(L.map(x => [sig(x.t), x.t.trim()])).values()];
const saluda = () => nowM() >= 240 && nowM() < 720 ? 'Buenos días, señor.' : nowM() >= 720 && nowM() < 1140 ? 'Buenas tardes, señor.' : 'Buenas noches, señor.';
const ahoraY = () => { const n = nowM(), L = plan(today()).filter(x => !x.f); return { act: L.filter(x => x.s <= n && n < x.e).pop(), sigue: L.find(x => x.s > n) }; };

// Solo reconoce lo confirmado o detectado. Si no hay datos, lo dice: nunca felicita por algo que no consta.
function logros() {
  const k = today(), y = add(k, -1), o = [], hoy = plan(k).filter(x => estado(k, x).v === 1), nom3 = unicos(hoy).slice(0, 3), d = S.days[k] || {};
  if (hoy.length) o.push('Hoy ya cumplió ' + (unicos(hoy).length <= 3 ? lista3(nom3) : cuantos(hoy.length, 'actividad', 'actividades') + ', entre ellas ' + lista3(nom3)) + '.');
  const E1 = plan(y).map(x => estado(y, x).v).filter(v => v !== null), si = E1.filter(v => v === 1).length;
  if (E1.length > 2 && si / E1.length >= .7) o.push('Ayer cumplió ' + si + ' de ' + E1.length + ' actividades.');
  const en = entrenos(k); if (en.si) o.push(en.si >= en.meta ? 'Ya alcanzó su meta de ' + en.meta + ' entrenamientos esta semana.' : 'Lleva ' + cuantos(en.si, 'entrenamiento', 'entrenamientos') + ' de ' + en.meta + ' esta semana.');
  const z = noche(k); if (z && z.por !== 'calendario' && juzga(z.h, z.a)[0] === 'bien') o.push('Durmió ' + H(Math.round(z.h * 60)) + ', dentro de lo recomendado.');
  const r = Object.entries(S.habits).map(([i, h]) => [racha(i, h), h.t]).sort((a, b) => b[0] - a[0])[0]; if (r?.[0] >= 3) o.push('Mantiene ' + r[0] + ' días de racha en ' + r[1].trim() + '.');
  if (d.leo && d.leo >= Math.max(1, lectura().ritmo)) o.push('Completó su lectura de hoy: ' + cuantos(d.leo, 'página', 'páginas') + '.');
  if (d.foco >= 25) o.push('Suma ' + H(d.foco) + ' de foco hoy.');
  if (d.animo >= 4) o.push('Y marcó un buen ánimo.');
  return o;
}
function mejora() {
  const k = today(), en = entrenos(k), W = sueno(7, k), Q = [...dudas(add(k, -1)), ...dudas(k)].length, quedan = 7 - (wd(k) || 7);
  if (nowM() >= 1320 || nowM() < 180) return 'Ya pasaron las 22:00. Le conviene descansar.';
  if (W.n > 2 && W.tarde >= 3) return 'Un punto por mejorar: ' + W.tarde + ' de sus últimas ' + W.n + ' noches se acostó después de las 22:00.';
  if (en.si < en.meta && en.si + en.va + en.duda < en.meta && quedan) return 'Un punto por mejorar: con lo agendado no llega a ' + en.meta + ' entrenamientos esta semana.';
  if (Q) return 'Tiene ' + cuantos(Q, 'actividad', 'actividades') + ' por confirmar. Con eso podré ser más preciso.';
  return '';
}
function informe(que = 'bien') {
  const k = today(), { act, sigue } = ahoraY(), prox = sigue ? 'Sigue ' + sigue.t.trim() + ', a las ' + T(sigue.s) + '.' : 'No queda nada más agendado hoy.';
  if (que === 'toca') return [act ? 'Señor, ahora le toca ' + act.t.trim() + ', hasta las ' + T(act.e) + '.' : 'Señor, ahora tiene tiempo libre.', prox, ...(sigue && sigue.s - nowM() <= 15 ? ['Faltan ' + (sigue.s - nowM()) + ' min.'] : [])];
  if (que === 'hola') return [varia(['A sus órdenes, señor. ¿Qué necesita?', 'Dígame, señor.', 'Aquí estoy, señor. ¿En qué le ayudo?'])];
  if (que === 'abrir') return [saluda() + ' Aquí tiene su planificador.', prox];
  if (que === 'nose') return ['No tengo esa respuesta, señor. Puede preguntarme qué le toca hoy, mañana o cualquier día, qué pendientes tiene, o cómo va su semana.'];
  if (que === 'hoy') return informeHoy();
  if (que.startsWith('cuando:')) return informeCuando(que.slice(7));
  if (que === 'manana' || que.startsWith('dia:')) return informeDia(que === 'manana' ? add(k, 1) : que.slice(4));
  if (que === 'semana') {
    const l = lunes(k), D = [...Array(7)].map((_, i) => add(l, i)).filter(d => d <= k), V = D.flatMap(d => plan(d).map(x => estado(d, x).v)).filter(v => v !== null), si = V.filter(v => v === 1).length, en = entrenos(k), min = a => D.reduce((s, d) => s + plan(d).filter(x => x.a === a && estado(d, x).v === 1).reduce((n, x) => n + x.e - x.s, 0) + hiceDe(d).filter(x => x.a === a).reduce((n, x) => n + x.e - x.s, 0), 0), ia = min('proyectos') + min('influ'), pen = sinFecha();
    return [V.length ? 'Señor, esta semana lleva ' + si + ' de ' + V.length + ' actividades cumplidas.' : 'Señor, esta semana aún no tiene actividades confirmadas.', 'Entrenamientos: ' + en.si + ' de ' + en.meta + (en.va ? ', y le quedan ' + en.va + ' agendados.' : '.'), ...(ia ? ['Dedicó ' + H(ia) + ' a sus proyectos.'] : []), ...(pen.length ? ['Tiene sin fecha: ' + lista3(pen.slice(0, 3)) + (pen.length > 3 ? ', y ' + (pen.length - 3) + ' más.' : '.')] : []), mejora()].filter(Boolean);
  }
  const L = logros(), m = mejora();
  return [saluda(), ...(L.length ? [varia(['Esto es lo que está haciendo bien.', 'Va por buen camino.', 'Tengo buenas noticias.']), ...L.slice(0, 4)] : ['Todavía no tengo actividades confirmadas para decirle qué va bien.']), ...(m ? [m] : []), prox];
}
const conHora = L => lista3([...new Map(L.map(x => [sig(x.t), x])).values()].slice(0, 6).map(x => x.t.trim() + ' a las ' + T(x.s)));
const DIARIO = ['comida', 'aseo', 'ruta', 'casa', 'trabajo'];
const sinFecha = () => Object.values(S.lista).filter(x => !x.d).sort((a, b) => a.n - b.n).map(x => x.t);
function informeDia(k) {
  const n = Math.round((P(k) - P(today())) / 864e5), cual = n === 1 ? 'mañana' : n === 2 ? 'pasado mañana, ' + F(k) + ',' : 'el ' + F(k), L = plan(k).filter(x => !x.f), t = tipoDia(k), I = n === 1 ? ideal(k) : null, c = fechas(k).map(f => f.t), O = L.filter(x => !DIARIO.includes(x.a) || x.g);
  if (n < 0) return ['Señor, ese día ya pasó. Puede verlo en la vista Hoy, con las flechas.'];
  if (!L.length && !c.length) return ['Señor, ' + cual + ' no tiene nada agendado.'];
  return ['Señor, ' + cual + ' ' + (t ? (t.ofi ? 'va a la oficina' : 'trabaja desde casa') + (t.ent ? ' y entrena.' : ', sin entrenamiento.') : L.some(x => x.a === 'salud') ? 'no trabaja, pero entrena.' : 'no trabaja.'), ...(c.length ? ['Es ' + lista3(c) + '.'] : []), ...(L.length ? ['Empieza a las ' + T(L[0].s) + ' con ' + L[0].t.trim() + '.'] : []), ...(O.length ? ['Tiene ' + conHora(O) + '.'] : []), ...(I ? ['Para dormir bien, acuéstese a las ' + T((I.a + 1440) % 1440) + '.'] : [])];
}
function informeHoy() {
  const k = today(), n = nowM(), L = plan(k).filter(x => !x.f && x.e > n), pen = sinFecha(), top = (S.days[k]?.top || []).filter(x => x?.t && !x.d).map(x => x.t.trim()), Q = dudas(k).length, uso = {};
  for (const s of senales(k)) for (const b in s.ap || {}) for (const a in s.ap[b]) uso[a] = (uso[a] || 0) + s.ap[b][a];
  const U = Object.entries(uso).filter(x => x[1] >= 5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a, m]) => a + ' ' + H(Math.round(m)));
  return [L.length ? 'Señor, hoy le ' + (L.length === 1 ? 'queda 1 actividad' : 'quedan ' + L.length + ' actividades') + ': ' + conHora(L) + (new Set(L.map(x => sig(x.t))).size > 6 ? ', entre otras.' : '.') : 'Señor, hoy no le queda nada agendado.', ...(top.length ? ['Sus prioridades por terminar: ' + lista3(top) + '.'] : []), pen.length ? 'Pendientes sin fecha: ' + lista3(pen.slice(0, 5)) + (pen.length > 5 ? ', y ' + (pen.length - 5) + ' más.' : '.') : 'No tiene pendientes sin fecha.', ...(Q ? ['Le faltan ' + cuantos(Q, 'actividad', 'actividades') + ' por confirmar.'] : []), ...(U.length ? ['Los programas que más usó hoy: ' + lista3(U) + '.'] : [])];
}
function informeCuando(q) {
  const W = q.split(' ').filter(w => w.length > 2 && !/^(cuando|tengo|toca|que|voy|sera|para|con|los|las|una|the|mis?|proxim\w*|siguiente|hacer|tener|del?)$/.test(w)).map(w => w.replace(/^(entren|gym|gimnas)\w*/, 'entren').slice(0, 7)), va = t => W.length && W.every(w => sig(t).includes(w));
  for (let i = 0; i < 60; i++) { const k = add(today(), i), x = plan(k).find(x => (i || x.s > nowM()) && x.a !== 'ruta' && va(x.t)); if (x) return ['Señor, ' + x.t.trim() + ' es ' + (i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + F(k)) + ', a las ' + T(x.s) + '.']; const f = fechas(k).find(f => va(f.t)); if (f) return ['Señor, ' + f.t.trim() + ' es ' + (i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + F(k)) + '.']; }
  const s = sinFecha().find(va); return [s ? 'Señor, ' + s + ' aún no tiene fecha.' : 'Señor, no encuentro eso en los próximos 60 días.'];
}
// El reconocimiento de voz a veces escribe el nombre de otra forma.
const NOMBRE = /\b(?:jarvis|yarvis|harvis|jarbis|yarbis|garvis|charvis|jervis|yervis|jarvi|javis|travis)\b/;
const NUM = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15 };
// El día del que habla una pregunta, o null.
function diaDe(z) {
  const m = z.match(/\b(?:en|dentro de) (\d{1,2}|[a-z]+) (dias?|semanas?)\b/), n = m && (+m[1] || NUM[m[1]]); if (n) return add(today(), n * (m[2][0] === 's' ? 7 : 1));
  if (/pasado manana/.test(z)) return add(today(), 2); if (/\bmanana\b/.test(z) && !/(la|esta|por la) manana/.test(z)) return add(today(), 1); if (/\b(hoy|esta (manana|tarde|noche)|dia de hoy)\b/.test(z)) return today();
  const f = z.match(/\b\d{1,2} de [a-z]+/) || z.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/); return f ? leer('x ' + f[0]).k : null;
}
// "Jarvis, ¿qué me toca?" Devuelve el tema, o null si no es una pregunta para él.
function preguntaA(txt) {
  const z0 = sig(txt), z = z0.replace(new RegExp('^.*?' + NOMBRE.source), '').replace(/[¿?¡!.,:;]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:y |oye |hola |por favor |a ver )+/, ''), aEl = NOMBRE.test(z0);
  if (aEl && (!z || /^(hola|estas ahi|buen\w* (dias|tardes|noches))$/.test(z))) return 'hola';
  if (aEl && /^(silencio|callate|calla|para|gracias|ya|basta|detente)\b/.test(z)) return 'calla';
  if (/^(como voy|como me va|que (estoy haciendo|hago|hice|he hecho) bien|resumen$|informe$)/.test(z)) return 'bien';
  if (/^(que (me toca|sigue|tengo)( ahora)?|que hago ahora)$/.test(z)) return 'toca';
  if (/^(como va|que tal|resumen de)? ?(mi|la|esta) semana$/.test(z)) return 'semana';
  if (/^cuando\b/.test(z)) return 'cuando:' + z;
  if (!/^(que|cual|cuales|como|dime|cuentame|leeme|muestrame)\b/.test(z)) return null;
  const k = diaDe(z); if (k) return k === today() ? 'hoy' : 'dia:' + k;
  if (/pendient|activid|agenda|horario|plan\b|tareas|aplicativ|programas/.test(z)) return 'hoy';
  return aEl ? 'nose' : null;
}

// ---------- Voz del equipo ----------
const VOZ = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
const memoria = { lee: c => { try { return localStorage.getItem('jarvis_' + c); } catch { return null; } }, pon: (c, v) => { try { localStorage.setItem('jarvis_' + c, v); } catch { /* sin memoria vale lo normal */ } } };
const voces = () => (VOZ?.getVoices() || []).filter(v => /^es/i.test(v.lang)).sort((a, b) => puntos(b) - puntos(a));
// Prefiere una voz latina y masculina; el usuario puede elegir otra.
const puntos = v => (/^es[-_](pe|419|mx|us|co|ar|cl)/i.test(v.lang) ? 2 : 0) + (/jorge|diego|juan|carlos|ra[uú]l|pablo|[aá]lvaro|enrique|andr[eé]s|alex|gonzalo|tom[aá]s|male\b/i.test(v.name) && !/female/i.test(v.name) ? 3 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
// Lo escrito se lee mal en voz alta: "18:30" pasa a "6 y 30 de la tarde".
const hablado1 = t => t.replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => (h % 12 || 12) + (+m ? ' y ' + (m === '30' ? 'media' : +m) : '') + (+h < 5 ? ' de la madrugada' : +h < 12 ? ' de la mañana' : +h < 13 ? ' del mediodía' : +h < 19 ? ' de la tarde' : ' de la noche'))
  .replace(/\ba las 1( |$)/g, 'a la 1$1').replace(/\blas 1( |$)/g, 'la 1$1').replace(/\b1 h\b/g, '1 hora').replace(/\bh\b/g, 'horas').replace(/\b1 min\b/g, '1 minuto').replace(/\bmin\b/g, 'minutos').replace(/\bIA\b/g, 'I A');
let turnoV = 0;
function callar() { turnoV++; VOZ?.cancel(); }
// Habla frase por frase: algunos navegadores cortan los textos largos.
function hablar(L, { va, fin, mudo } = {}) {
  callar(); const yo = turnoV; if (!VOZ) { mudo?.(); return false; }
  const V = voces(), v = V.find(x => x.voiceURI === memoria.lee('voz')) || V[0]; let i = 0, empezo = false;
  const sigue = () => {
    if (yo !== turnoV) return; if (i >= L.length) return fin?.();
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
async function oirNombre({ texto, falla }) {
  const R = reco(); if (nombrado.va) return; if (!R) throw { error: 'no-hay' };
  const o = new R(); let si = true, malas = 0; o.lang = 'es-PE'; o.continuous = true; o.interimResults = false; nombrado.local = false;
  try { if (R.available && await R.available({ langs: ['es-ES'], processLocally: true }) === 'available') { o.lang = 'es-ES'; o.processLocally = nombrado.local = true; } } catch { /* sin reconocimiento propio, el de Chrome */ }
  o.onresult = e => { malas = 0; for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) texto(e.results[i][0].transcript.trim()); };
  o.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'language-not-supported'].includes(e.error)) { si = false; nombrado.va = null; falla(e.error); } else if (e.error !== 'no-speech' && e.error !== 'aborted') malas++; };
  // Chrome corta la escucha cada cierto tiempo: se retoma, con pausas más largas si falla seguido.
  o.onend = () => { if (!si) return; if (malas > 6) { si = false; nombrado.va = null; return falla('network'); } setTimeout(() => { if (si && !nombrado.pausa) try { o.start(); } catch { /* ya estaba escuchando */ } }, 300 + malas * 3000); };
  nombrado.va = () => { si = false; nombrado.va = null; o.abort(); }; nombrado.sigue = () => { try { o.start(); } catch { /* ya escuchaba */ } }; nombrado.corta = () => o.abort();
  o.start();
}
