// Fechas y horas dichas de cualquier forma, pasadas a una sola: "el primero de enero a las 00 horas y que dure hasta la una de la mañana"
// queda "el 1 de enero de 00:00 a 01:00". Corre antes de interpretar la frase; con cero adelante la hora es de 24 horas (`hr` en leer()).
const sinTilde = t => t.normalize('NFC').toLowerCase().replace(/[áéíóúüñ]/g, c => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' })[c]);
const NUMH = { cero: 0, una: 1, uno: 1, un: 1, primero: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, 'treinta y uno': 31 };
const MESN = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre', PALH = Object.keys(NUMH).sort((a, b) => b.length - a.length).join('|'), nH = t => NUMH[t] ?? +t;
// Una hora: número, minutos y de qué parte del día. Grupos: 1 hora, 2 minutos, 3 "horas", 4 fracción, 5 parte del día
const PARH = '(?: ?(a\\.? ?m\\.?|p\\.? ?m\\.?)(?![a-z])| (?:de|en|por) la (manana|madrugada|tarde|noche)| del? (?:medio ?dia))?';
const UNAH = `(\\d{1,2}|${PALH})(?:[:.](\\d\\d))?( ?(?:horas|hrs?|h)\\b)?(?: y (media|cuarto|cinco|diez|veinte|veinticinco|[0-5]\\d(?!\\d| (?:min|h|personas|de (?!la))))| (menos cuarto))?(?: en punto)?${PARH}`;
const ESPH = '(medianoche|media noche|mediodia|medio dia)';
// { h, m, p, fijo }: p es la parte del día que se dijo; fijo, que ya es hora de 24
function trozoH(g) {
  const raw = g[0], fr = g[3], m = g[1] ? +g[1] : fr ? { media: 30, cuarto: 15 }[fr] ?? nH(fr) : 0; let h = nH(raw), p = g[5] ? (/^a/.test(g[5]) ? 'am' : 'pm') : g[6] || (/medio ?dia$/.test(g.todo) ? 'dia' : ''); if (h > 24 || m > 59) return null;
  let t = h * 60 + m - (g[4] ? 15 : 0); if (p === 'am' || p === 'manana' || p === 'madrugada') { if (h === 12) t -= 720; } else if (p === 'pm' || p === 'tarde') { if (h < 12) t += 720; } else if (p === 'noche') { if (h === 12) t = m; else if (h > 4 && h < 12) t += 720; } else if (p === 'dia') { if (h < 4) t += 720; }
  return { t: t === 1440 ? 0 : t, claro: !!p || !!g[2] || h > 12 || h === 0 || /^0\d/.test(raw), h, noche: p === 'noche' && h === 12 || h === 24 };
}
const esH = t => /noche/.test(t) ? { t: 0, claro: true, noche: true } : { t: 720, claro: true };
const HHMM = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
const PASAH = { v: '' }; // hasta qué hora seguiría después de medianoche
// La de fin sin parte del día sigue a la de inicio; la de inicio, la más cercana antes de la de fin
function parH(a, b) {
  const dos = x => x.claro || x.h > 12 ? [x.t] : [x.t % 720, x.t % 720 + 720]; let s = a.t, e = b.t;
  if (!a.claro && b.claro) { const L = dos(a).filter(x => x < e); s = L.length ? Math.max(...L) : a.t < 420 ? a.t + 720 : a.t; } else if (!a.claro) s = a.t < 420 ? a.t + 720 : a.t;
  if (!b.claro) { const L = dos(b).filter(x => x > s); e = L.length ? Math.min(...L) : b.t % 720; } return [s, e];
}
function horasH(txt) {
  let o = txt.normalize('NFC'), z = sinTilde(o); if (z.length !== o.length) return txt; const pon = (i, n, t) => { o = o.slice(0, i) + t + o.slice(i + n); z = sinTilde(o); };
  const cada = (re, f) => { let i = 0, m; for (let n = 0; n < 12; n++) { const r = new RegExp(re, 'g'); r.lastIndex = i; m = r.exec(z); if (!m) return; const t = f(m); if (t === null || t === undefined) { i = m.index + m[0].length; continue; } pon(m.index, m[0].length, t); i = m.index + t.length; } };
  PASAH.v = '';
  // El día: "primero de enero", "1ro de enero", "veinte de enero"
  cada(`\\b(?:(\\d{1,2})(?:ro|ero|°|º)|(${PALH})) (?:dia )?de (${MESN})\\b`, m => { const n = m[1] ? +m[1] : nH(m[2]); return n > 0 && n < 32 ? `${n} de ${m[3]}` : null; });
  if (!new RegExp(`\\b(?:las?|desde|hasta|medianoche|media noche)\\b|\\d ?(?:h|hrs?|horas|am|pm)\\b|\\d:\\d`).test(z)) return o;
  const crea = /\b(?:agend|agreg|program|pon(?:me|er|gas|lo|la)?\b|anot|cre[ae]|anad|registr|recuerd|marc)/.test(z.slice(0, 48)) && !/\b(?:cambi|alarg|acort|muev|mov|pas[ae]|atras|adelant)/.test(z.slice(0, 60));
  // Rodeos entre el nombre y la hora: ", que sea", "y que dure hasta", "y que termine a"
  if (crea) {
    cada(`[\\s,]+(?:y )?que (?:sea|empiece|comience|inicie|arranque|vaya)(?: (?:para|el dia))?(?= (?:el|la|a|de|desde|hoy|manana|pasado|por|entre|para)\\b)`, () => '');
    cada(`[\\s,]+(?:y )?(?:que )?(?:dure|duraria|dura|durara|vaya|sea|sigue|siga|termine|termina|acabe|acaba|finalice|finaliza|concluya)? ?hasta (?=(?:las?|el|${ESPH})\\b)`, () => ' hasta ');
    cada(`[\\s,]+(?:y )?(?:que )?(?:termine|termina|terminaria|acabe|acaba|finalice|finaliza|concluya|terminando|acabando) (?:a|como a|a eso de) (?=(?:las?|${ESPH})\\b)`, () => ' hasta ');
    cada(`[\\s,]+(?:y )?(?:que )?(?:dure|dura|duraria|durara|con una duracion de|con duracion de)(?: (?:por|unas?|como|aproximadamente))? (?=(?:\\d|${PALH}|media)[\\w.]* ?(?:h|horas?|min|minutos|hora y media)\\b)`, () => ' por ');
  }
  const lee = (m, i) => { const g = m.slice(i, i + 7); g.todo = m[0]; return trozoH(g); }, U = `(?:(?:las? )?${UNAH}|(?:la |el )?${ESPH})`, saca = (m, i) => m[i + 7] ? esH(m[i + 7]) : m[i] ? lee(m, i) : null;
  const di2 = (a, b) => { let [s, e] = parH(a, b); if (e <= s) { if (e > 0 || !b.noche) PASAH.v = HHMM(e); e = 1439; if (PASAH.v === '00:00') PASAH.v = ''; } return `de ${HHMM(s)} a ${HHMM(e)}`; };
  let noche = false, listo = false;
  // "de 7 de la noche a 9 y media", "desde las cero horas hasta la una"
  cada(`\\b(?:(?:de|desde|entre) ${U}|a (?:las? ${UNAH}|(?:la |el )?${ESPH})) (a|hasta|y) ${U}(?![\\w:])`, m => {
    if (listo || m[17] === 'y' !== /^entre /.test(m[0])) return null; const a = m[1] || m[8] ? saca(m, 1) : saca(m, 9), b = saca(m, 18); if (!a || !b) return null; if (/^(?:de|entre) /.test(m[0]) && !a.claro && !b.claro && !/\blas?\b|:/.test(m[0])) return null; if (/^\S+ \S+ horas? /.test(m[0]) && !/\blas?\b/.test(m[0]) && a.h < 13 && b.h < 13 && a.h > 0) return null; listo = true; noche = !!a.noche; return di2(a, b);
  });
  // El inicio y el fin separados por el día: "a las 9 el domingo hasta las 11"
  if (!listo) {
    const f = z.match(new RegExp(`[\\s,]+hasta ${U}(?![\\w:])`)), i = z.match(new RegExp(`\\b(?:a|desde|para|como a|a eso de) (?:las? ${UNAH}|(?:la |el )?${ESPH})(?![\\w:])`));
    if (f && i && i.index < f.index) { const a = saca(i, 1), b = saca(f, 1); if (a && b) { pon(f.index, f[0].length, ''); noche = !!a.noche; pon(i.index, i[0].length, di2(a, b)); listo = true; } }
  }
  // Una sola hora: solo se toca si se dijo con palabras, con "horas" o con la parte del día
  if (!listo) cada(`\\b(a|para|desde|como a|a eso de) (?:las? ${UNAH}|(?:la |el )?${ESPH})(?![\\w:])`, m => { const g = m[9] ? esH(m[9]) : lee(m, 2); if (!g) return null; const a = /^como|eso/.test(m[1]) ? 'a' : m[1]; // "a las 7 de la noche" ya se entiende en todos lados: solo se pasan los números dichos con palabras
    if (m[9] === undefined && g.h > 0 && g.h < 12 && !m[4]) { if (/^\d/.test(m[2]) && !m[6]) return null; const mi = g.t % 60, h = m[6] ? g.h - 1 || 12 : g.h; return `${a} las ${h}${mi ? ':' + String(mi).padStart(2, '0') : ''}${m[7] ? ' ' + (/^a/.test(m[7]) ? 'am' : 'pm') : m[8] ? ' de la ' + m[8].replace('manana', 'mañana') : ''}`; } if (g.noche) noche = true; return `${a} las ${HHMM(g.t)}`; });
  // "Hoy a medianoche" es cuando termina hoy; con una fecha ("el 1 de enero"), es cuando empieza ese día
  if (noche && !new RegExp(`\\b\\d{1,2} de (?:${MESN})\\b`).test(z)) { const m = z.match(/\b(?:hoy|pasado manana|(?<!la )manana|(?:el |este )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/), k = m ? diaDe(m[0]) : CH.pide?.R?.[0]?.k || today(), t = k && F(add(k, 1), { day: 'numeric', month: 'long' }).toLowerCase(); if (t) m ? pon(m.index, m[0].length, 'el ' + t) : o = o.replace(/\s*((?:de|a las) \d\d:\d\d)/, ` el ${t} $1`); }
  return o.replace(/\s{2,}/g, ' ').replace(/\s+([,.])/g, '$1').trim();
}
// Si lo pedido cruza la medianoche, lo dice: cada día de la agenda termina a las 23:59
function notaH() { const m = CH.L.at(-1); if (!PASAH.v || !CH.pide || !m?.L) return; const i = /\?$/.test(m.L.at(-1)) ? m.L.length - 1 : m.L.length; m.L.splice(i, 0, `Usted dijo hasta las ${PASAH.v}. En la agenda cada día termina a las 23:59, así que lo dejo hasta ahí.`); PASAH.v = ''; }
