// Conversación hablada: se toca Hablar una vez, Jarvis escucha, contesta con la voz y vuelve a escuchar.
// Si el usuario deja de hablar, se apagan solos el micrófono y la voz. La voz es la del equipo: gratis y sin enviar textos.
const PAUSAV = 1500, SILENCIOV = 12000;
const CV = { on: false, est: '', buf: '', parte: '', finV: 0, tP: 0, tS: 0, o: null, sinVoz: false };
const FINV = /^(?:(?:ya|bueno|ok|gracias|no)[\s,]+)*(?:eso (?:es|seria|fue) todo|nada mas|adios|chau|chao|hasta (?:luego|manana|pronto)|termina(?:r|mos)?(?: la conversacion)?|apagate|deja de escuchar(?:me)?|ya no (?:quiero|voy a) (?:hablar|conversar))(?: (?:gracias|por ahora|jarvis|senor))*$/;
const PARAV = /^(?:jarvis )?(?:para|parate|silencio|basta|callate|calla|espera|un momento|alto|detente|ya)(?: (?:jarvis|por favor|un momento))?$/;
// Si nombra una de las opciones que le acaba de dar, es su respuesta y no el eco
const opcionV = z => !!CH.L.at(-1)?.b?.some(b => limpia(b[0]).replace(/ \d.*$/, '') === z);
// Lo que el micrófono oye de los parlantes no es el usuario
function ecoV(z, min = .7) { const D = new Set(textoV.split(/[^a-z0-9]+/)), W = z.split(/[^a-z0-9]+/).filter(Boolean); return W.length > 0 && W.filter(w => D.has(w)).length / W.length >= min; }
const relojV = () => { clearTimeout(CV.tS); if (CV.on && CV.est === 'oye' && !AY.va) CV.tS = setTimeout(() => apagaV(), SILENCIOV); };
const estV = e => { CV.est = e; CV.o?.pinta(); relojV(); };
function prendeV(o) { Object.assign(CV, { on: true, buf: '', parte: '', finV: 0, sinVoz: false, o }); estV('abre'); }
function apagaV(por = '') { if (!CV.on) return; CV.on = false; clearTimeout(CV.tP); clearTimeout(CV.tS); callar(); CV.est = ''; const o = CV.o; o.escribe(''); o.cierra(); o.pinta(); o.fin?.(por); }
function oyeV(t, final) {
  if (!CV.on || !t.trim()) { if (CV.on && !final) CV.parte = ''; return; } const z = limpia(t), n = z.split(' ').length, cerca = CV.est === 'habla' || Date.now() - CV.finV < 1800;
  if (cerca && CV.est === 'habla' && PARAV.test(z)) { callar(); CV.finV = Date.now(); CV.parte = ''; return estV('oye'); }
  if (cerca && (CV.est === 'habla' ? n < 2 || ecoV(sig(t)) : n > 2 && !opcionV(z) && ecoV(sig(t), .9))) return;
  if (CV.est === 'habla') { callar(); CV.finV = 0; estV('oye'); } // lo interrumpió: se calla y escucha
  if (final) { CV.buf = (CV.buf + ' ' + t.trim()).trim(); CV.parte = ''; } else CV.parte = t.trim();
  CV.o.escribe((CV.buf + ' ' + CV.parte).trim()); clearTimeout(CV.tP); if (CV.est !== 'oye') estV('oye'); else relojV();
  if (final) CV.tP = setTimeout(mandaV, faltaV(CV.buf) ? 3500 : PAUSAV);
}
// Una frase que se quedó en "para el…" o "a las…" no ha terminado: se le da más tiempo
const faltaV = t => /\b(?:a|al|con|de|del|el|la|las|los|en|para|por|y|o|que|un|una|mi|mis|su|desde|hasta|este|esta|dia|entre|como|agenda|programa|agrega|pon|ponme|recuerdame|jarvis)$/.test(limpia(t));
// De lo que el navegador cree haber oído, lo que más se parece a lo que se le dice a una agenda
function mejorV(R) {
  if (!R || R.length < 2) return R?.[0]?.transcript || ''; const D = new Set(('agenda agrega agregame programa pon ponme recuerdame recordatorio marca cancela mueve pasa cambia busca buscar que cual cuando hora clima toca ahora hoy manana tengo actividad reunion cita para las tarde noche ' + DIAS.join(' ') + ' ' + plan(today()).map(x => sig(x.t)).join(' ')).split(/\s+/));
  const pt = t => { const W = sig(t).split(/[^a-z0-9]+/).filter(Boolean); return W.length ? W.filter(w => D.has(w)).length / W.length : 0; }; let b = R[0].transcript, p = pt(b) + .15; for (let i = 1; i < R.length; i++) { const q = pt(R[i].transcript); if (q > p) { p = q; b = R[i].transcript; } } return b;
}
function mandaV() {
  const t = CV.buf; CV.buf = CV.parte = ''; CV.o.escribe(''); if (!CV.on || !t) return; const adios = FINV.test(limpia(t));
  const L = adios ? CV.o.despide(t) : CV.o.envia(t); diceV(L, adios);
}
function diceV(L, ultima) {
  const sigue = () => { if (!CV.on) return; CV.finV = Date.now(); if (ultima) return apagaV(); estV('oye'); };
  if (!L.length) return sigue(); estV('habla'); hablar(L, { conv: true, fin: sigue, mudo: () => { if (CV.on && !CV.sinVoz) { CV.sinVoz = true; CV.o.sinVoz?.(); } sigue(); } });
}
// Lo que se lee en voz alta de una respuesta: sus frases, hasta cuatro puntos de la lista y qué puede contestar.
function vozDe(m) {
  if (!m?.L) return []; const L = [...m.L], d = m.html ? new DOMParser().parseFromString(m.html, 'text/html') : null, X = d ? [...d.querySelectorAll('li,.reac p')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean) : [];
  const P = X.slice(0, 4); if (X.length > 4) P.push(`Y ${X.length - 4} más, que le dejo en pantalla.`); L.splice(/\?$|^D[ií]game/.test(L.at(-1) || '') ? L.length - 1 : L.length, 0, ...P); if (m.sal) L.push(m.sal);
  if (m.ya === undefined && m.b?.length && !/\?$/.test(L.at(-1) || '')) { if (m.b.some(b => b[2] && !/^(?:pasar|ver) /i.test(b[0]))) L.push('¿Lo hago, señor?'); else if (/d[ií]game|elija|cu[aá]l/i.test(m.L.join(' '))) L.push(`Puede decir: ${m.b.slice(0, 3).map(b => b[0].replace(/\s*\(.*?\)/, '')).join(', o ')}.`); }
  return L.map(t => t.replace(/[«»"“”]/g, '').replace(/\s·\s/g, ', ').trim()).filter(Boolean).slice(0, 12);
}
// Con el reconocimiento del navegador, si no hay dictado: escucha de corrido hasta que se apague.
function oidoV(alFallar) {
  const r = new (reco())(); let si = true, mal = 0; Object.assign(r, { lang: 'es-PE', interimResults: true, continuous: true, maxAlternatives: 4 });
  r.onresult = e => { mal = 0; for (let i = e.resultIndex || 0; i < e.results.length; i++) { const fi = e.results[i].isFinal !== false; oyeV(fi ? mejorV(e.results[i]) : e.results[i][0].transcript, fi); }; };
  r.onerror = e => { if (/not-allowed|service|audio-capture/.test(e.error)) { si = false; alFallar(e.error); } else if (e.error === 'network' && ++mal > 2) { si = false; alFallar('network'); } };
  r.onend = () => { if (si && CV.on) setTimeout(() => { if (si && CV.on) try { r.start(); } catch { /* ya escuchaba */ } }, 150); };
  r.start(); return () => { si = false; try { r.abort ? r.abort() : r.stop(); } catch { /* ya había terminado */ } };
}
// Varias preguntas juntas se contestan una por una; una lista de tareas sigue siendo una lista.
const frasesV = t => (t.match(/\?/g) || []).length > 1 ? t.split(/(?<=\?)\s+/).map(x => x.trim()).filter(x => /[a-záéíóúñ]/i.test(x)) : [t];
// Un saludo o una pregunta nunca es el nombre de una actividad
const raroV = t => vacioT(t) || /^(?:hola|ok|okay|gracias|buen[oa]s? (?:dias|tardes|noches)|como (?:te|le|esta|estas|va|vas|andas)|que (?:me|te|tal|hay|es|hora)|cual(?:es)?|quien|por que|cuando|cuant\w+|donde)\b|^(?:cancel|quit|borr|elimin|pas|muev|cambi|atras|adelant)[aeo]?(?:l[oa])?(?: es[oa]| esto)?$/.test(sig(t));
// No entendió: lo dice y pregunta, sin suponer que es algo por agendar
function aclaraV(l) {
  if (/^(?:interesante|m+|h+m+|e+h*|este|a+h+|o+h+|guau|wow|vaya|caramba|ay|uy|uf+|jaja\w*|jeje\w*)$/.test(limpia(l))) return dice(di('mm', 'Dígame, señor. Lo escucho.', 'Aquí sigo, señor.', 'Tómese su tiempo, señor.'));
  const t = l.replace(/[¿?.!¡]+/g, '').trim(), c = t.length > 45 ? t.slice(0, 42).trim() + '…' : t;
  dice([di('acl', `No estoy seguro de haberle entendido, señor: "${c}".`, `Disculpe, señor. No me queda claro qué hacer con "${c}".`), '¿Es algo por agendar, una pregunta, o solo me lo cuenta?'], [['Es por agendar', () => { CH.pregunta = x => { const e = entiende(x); return e.f || e.dicho ? responde('agenda ' + t + ' ' + x) : propon([lee1('agenda ' + t)]); }; dice(`¿Para qué día y a qué hora pongo "${c}", señor?`, [['Busque usted un espacio', () => { CH.pregunta = null; propon([lee1('agenda ' + t)]); }]]); }], ['Es una pregunta', () => dice('¿Me la hace con otras palabras, señor? Por ejemplo: "¿qué me toca mañana?".')], ['Solo le cuento', () => dice(di('solc', 'Entendido, señor. Lo escucho.', 'Muy bien, señor. No anoto nada.'))]]);
}
