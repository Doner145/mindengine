// Lógica de la agenda, sin pantalla. S es el estado que se ve: lo guardado más lo que está por guardarse.
let S = { items: {}, habits: {}, days: {}, notas: {}, mapas: {}, lista: {}, yo: {} };

const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const NOM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const K = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const P = k => new Date(k + 'T12:00');
const M = t => +t.slice(0, 2) * 60 + +t.slice(3);
const T = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const H = m => (m >= 60 ? (m / 60 | 0) + ' h' : '') + (m % 60 ? (m >= 60 ? ' ' : '') + m % 60 + ' min' : '') || '0 min';
const F = (k, o = { weekday: 'long', day: 'numeric', month: 'long' }) => P(k).toLocaleDateString('es-PE', o);
const add = (k, n) => { const d = P(k); d.setDate(d.getDate() + n); return K(d); };
const wd = k => P(k).getDay();
const lunes = k => add(k, -(wd(k) + 6) % 7);
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const today = () => K(new Date());
const nid = (() => { let n = 0; return () => 'n' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5); })();

const fechas = k => Object.values(S.items).filter(i => i.date === k && i.all || i.md === k.slice(5));

// Bloques de un día, en orden. mv guarda los tramos de un bloque que ese día cambió de hora.
const plan = k => {
  const fer = fechas(k).some(f => f.fer), mv = S.days[k]?.mv || {};
  return Object.entries(S.items)
    .filter(([, i]) => i.s && (i.date === k || i.wd?.includes(wd(k))) && !(fer && i.a === 'trabajo'))
    .flatMap(([id, i]) => (mv[id] || [{ s: M(i.s), e: M(i.e) }]).map(g => ({
      id, t: i.t, a: i.a, s: g.s, e: g.e, mv: !!mv[id],
      fix: i.a === 'trabajo' || i.a === 'familia' || !!i.date && !i.flex
    })))
    .sort((a, b) => a.s - b.s);
};

const gaps = (L, a, b) => {
  const o = [];
  let c = a;
  for (const x of [...L].sort((p, r) => p.s - r.s)) {
    if (x.s > c) o.push([c, Math.min(x.s, b)]);
    c = Math.max(c, x.e);
    if (c >= b) break;
  }
  if (c < b) o.push([c, b]);
  return o.filter(g => g[1] - g[0] >= 15);
};

const habs = k => Object.entries(S.habits).filter(([, h]) => h.days.includes(wd(k))).sort((a, b) => a[1].n - b[1].n);
const pct = k => { const h = habs(k), d = S.days[k]?.done || {}; return h.length ? h.filter(([i]) => d[i]).length / h.length : 0; };
const racha = (id, h) => {
  let n = 0, k = today();
  for (let i = 0; i < 366; i++, k = add(k, -1)) if (h.days.includes(wd(k))) { if (S.days[k]?.done?.[id]) n++; else if (i) break; }
  return n;
};

// Reacomodo: lo fijo no se toca; lo flexible que se cruza busca hueco hoy y, si no cabe, otro día.
function reflow(k, nw, lock) {
  const L = plan(k).filter(x => x.id !== lock), hit = x => x.s < nw.e && x.e > nw.s, mv = {}, ch = [], nu = [];
  const warn = L.filter(x => x.fix && hit(x)).map(x => x.t);
  const mov = L.filter(x => !x.fix && hit(x)), busy = L.filter(x => !mov.includes(x)).concat(nw), ex = {};
  for (const x of mov) mv[x.id] = L.filter(z => z.id === x.id && !mov.includes(z)).map(z => ({ s: z.s, e: z.e }));
  const rk = x => /almuerzo|cena|desayuno|comer/i.test(x.t) ? 0 : { salud: 1, proyectos: 2 }[x.a] || 3;
  for (const x of mov.sort((a, b) => rk(a) - rk(b) || a.s - b.s)) {
    let d = x.e - x.s;
    const pon = (s, e) => { mv[x.id].push({ s, e }); busy.push({ s, e }); d -= e - s; };
    if (nw.s - x.s >= 15) pon(x.s, nw.s);
    const from = Math.max(nw.e, k === today() ? nowM() : 0), G = gaps(busy, from, 1320), full = G.find(g => g[1] - g[0] >= d);
    if (d > 0 && full) pon(full[0], full[0] + d);
    else if (d > 0) { const g = G.sort((a, b) => b[1] - b[0] - a[1] + a[0])[0]; if (g && g[1] - g[0] >= 30) pon(g[0], g[1]); }
    mv[x.id].sort((a, b) => a.s - b.s);
    ch.push(x.t + ': ' + (mv[x.id].length ? mv[x.id].map(g => T(g.s) + ' a ' + T(g.e)).join(' y ') : 'ese día no encuentra hueco'));
    if (d >= 15 && rk(x)) {
      let hecho = 0;
      for (let n = 1; n < 8 && !hecho; n++) {
        const k2 = add(k, n), g = gaps(plan(k2).concat(ex[k2] || []), 420, 1290).find(g => g[1] - g[0] >= d);
        if (g) {
          const o = { s: g[0], e: g[0] + d };
          (ex[k2] ||= []).push(o);
          nu.push({ t: x.t, a: x.a, date: k2, s: T(o.s), e: T(o.e), flex: true });
          ch.push('Quedan ' + H(d) + ' de ' + x.t + ': ' + F(k2, { weekday: 'long', day: 'numeric' }) + ', ' + T(o.s) + ' a ' + T(o.e));
          hecho = 1;
        }
      }
      if (!hecho) ch.push('Sin espacio en 7 días para ' + H(d) + ' de ' + x.t);
    } else if (d >= 15 && mv[x.id].length) ch.push(x.t + ' queda ' + H(d) + ' más corto');
  }
  return { mv, ch, nu, warn };
}

// "a las cuatro y media de la tarde" pasa a "a las 4:30 pm"; "dos horas" pasa a "2 horas".
function hablado(o) {
  const N = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cuarenta: 40 };
  const n = '(' + Object.keys(N).join('|') + '|\\d{1,2})', v = x => N[x.toLowerCase()] || +x;
  return o
    .replace(/\b(?:al? )?mediod[ií]a\b/gi, 'a las 12:00')
    .replace(/\bmedia hora\b/gi, '30 min')
    .replace(/\b(?:una )?hora y media\b/gi, '1.5 h')
    .replace(new RegExp('\\b' + n + ' horas y media\\b', 'gi'), (_, a) => v(a) + '.5 h')
    .replace(new RegExp('\\b' + n + ' (horas?|minutos|min)\\b', 'gi'), (_, a, u) => v(a) + ' ' + u)
    .replace(new RegExp('\\b(a las?) ' + n + '(:\\d\\d)?(?: y (media|cuarto|diez|veinte|cinco))?( de la (?:mañana|tarde|noche))?(?![\\wáéíóú])', 'gi'),
      (_, a, h, m, y, p) => a + ' ' + v(h) + (m || (y ? ':' + String({ media: 30, cuarto: 15 }[y.toLowerCase()] || v(y)).padStart(2, '0') : '')) + (p ? /mañana/i.test(p) ? ' am' : ' pm' : ''));
}

// Texto a evento. k: día, s y e: minutos (null si no dijo hora), t: título, wd: días si se repite, f: si nombró una fecha.
function leer(txt, base = today()) {
  let o = hablado(txt.normalize('NFC')), z = o.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (z.length !== o.length) o = z;
  const cut = re => { const m = z.match(re); if (m) { o = o.slice(0, m.index) + ' ' + o.slice(m.index + m[0].length); z = z.slice(0, m.index) + ' ' + z.slice(m.index + m[0].length); } return m; };
  const hr = (h, mi, ap) => { h = +h; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (!ap && h < 7) h += 12; return h * 60 + +(mi || 0); };
  const D = '(?:lun(?:es)?|mar(?:tes)?|mie(?:rcoles)?|jue(?:ves)?|vie(?:rnes)?|sab(?:ados?)?|dom(?:ingos?)?)';
  let k = base, s = null, d = null, rep = null, f = false, m;
  if (cut(/\b(?:todos los dias|cada dia|a diario)\b/)) rep = [0, 1, 2, 3, 4, 5, 6];
  else if (m = cut(new RegExp('\\b(?:cada|todos los) (' + D + '(?:(?:\\s*,\\s*|\\s+y\\s+|\\s+)' + D + ')*)\\b'))) rep = m[1].match(new RegExp(D, 'g')).map(x => DIAS.findIndex(y => y.startsWith(x.slice(0, 3))));
  if (rep) { rep = [...new Set(rep)].sort(); k = today(); while (!rep.includes(wd(k))) k = add(k, 1); }
  else if (m = cut(/\b(?:el )?(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|se(?:p)?tiembre|octubre|noviembre|diciembre)\b/)) {
    const n = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'].indexOf(m[2].slice(0, 3).replace('sep', 'set')), y = new Date().getFullYear();
    k = K(new Date(y, n, +m[1], 12)); f = true;
    if (k < today()) k = K(new Date(y + 1, n, +m[1], 12));
  }
  else if (cut(/\bpasado manana\b/)) { k = add(today(), 2); f = true; }
  else if (cut(/(?<!(?:de|por|en) la )\bmanana\b/)) { k = add(today(), 1); f = true; }
  else if (cut(/\bhoy\b/)) { k = today(); f = true; }
  else if (m = cut(/\b(?:el |los )?(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\b/)) { k = add(today(), (DIAS.indexOf(m[1]) - wd(today()) + 7) % 7); f = true; }
  if (m = cut(/\b(?:de )?(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:a|-)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/)) {
    s = hr(m[1], m[2], m[3] || m[6]);
    const e = hr(m[4], m[5], m[6]);
    if (e <= s && m[6] === 'pm' && !m[3]) s = hr(m[1], m[2], 'am');
    if (e > s) d = e - s;
  } else {
    if (m = cut(/\b(?:por |durante )?(\d+(?:[.,]\d+)?)\s*(h|hrs?|horas?|min|minutos)\b/)) d = Math.round(parseFloat(m[1].replace(',', '.')) * (m[2][0] === 'h' ? 60 : 1));
    if (m = cut(/\ba las? (\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/) || cut(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/) || cut(/\b(\d{1,2}):(\d\d)\b/)) s = hr(m[1], m[2], m[3]);
  }
  if (s !== null && s > 1424) s = null;
  if (s === null && !rep && (d || cut(/\bahora\b/)) && k === today()) s = Math.min(Math.ceil(nowM() / 5) * 5, 1420);
  const t = o.replace(/\s+/g, ' ').trim().replace(/[\s,]+(el|a|de|por|y)$/i, '').replace(/[,.]$/, '') || 'Imprevisto';
  return { k, s, e: s === null ? null : Math.min(s + (d || 60), 1439), t: t[0].toUpperCase() + t.slice(1), wd: rep, f };
}

// Ensaya cambios sobre una copia de S y devuelve qué habría que guardar (w: ruta → documento o null).
function ensayar(f) {
  const antes = S, w = {};
  S = { ...S, items: { ...S.items }, days: { ...S.days } };
  const pon = (ruta, d) => {
    const [c, id] = ruta.split('/');
    w[ruta] = d;
    if (c === 'items') { if (d && !d.del) S.items[id] = d; else delete S.items[id]; }
    if (c === 'days') S.days[id] = d || {};
  };
  try { return { ...f(pon, w), w }; } finally { S = antes; }
}

// Aplica el reacomodo de un día dentro de un ensayo. mv: tramos extra que quedan puestos ese día.
function acomodar(pon, k, nw, lock, mv = {}) {
  const r = reflow(k, nw, lock), todo = { ...r.mv, ...mv };
  if (Object.keys(todo).length) pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, ...todo } });
  r.nu.forEach(x => pon('items/' + nid(), x));
  return r;
}

// Lleva un bloque a otra hora u otro día. Si se repite, cambia solo esa vez.
const mover = (k, id, s, k2, s2, dur) => ensayar(pon => {
  const x = plan(k).find(z => z.id === id && z.s === s), it = S.items[id], d = dur || x.e - x.s;
  const n = { t: x.t, k: k2, s: s2, e: Math.min(s2 + d, 1439) }, hora = { s: T(n.s), e: T(n.e) };
  const resto = plan(k).filter(z => z.id === id && z.s !== s).map(z => ({ s: z.s, e: z.e }));
  const unico = it.date && !it.wd && !S.days[k]?.mv?.[id];
  let r;
  if (k === k2) {
    r = acomodar(pon, k, n, id, unico ? {} : { [id]: [...resto, { s: n.s, e: n.e }].sort((a, b) => a.s - b.s) });
    if (unico) pon('items/' + id, { ...it, ...hora });
  } else {
    if (unico) pon('items/' + id, null);
    else pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, [id]: resto } });
    r = acomodar(pon, k2, n);
    pon('items/' + (unico ? id : nid()), unico ? { ...it, date: k2, ...hora } : { t: x.t, a: x.a, date: k2, ...hora, ...(x.fix ? {} : { flex: true }) });
  }
  return { ev: [n], ch: r.ch, warn: r.warn };
});
