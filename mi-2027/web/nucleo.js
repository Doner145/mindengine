// Lógica de la agenda, sin pantalla. S es el estado que se ve: lo guardado más lo que está por guardarse.
// S.rut: ids de la rutina inicial, que deja de usarse en las semanas que ya vienen de Outlook.
let S = { items: {}, habits: {}, days: {}, notas: {}, mapas: {}, lista: {}, yo: {}, cal: {}, senal: {}, charla: {}, cambios: {}, apren: {} };

// Nombres propios del usuario: viven en datos/privado.js, fuera del repositorio. Sin ese archivo se usan nombres generales.
const PRIV = typeof PRIVADO === 'undefined' ? {} : PRIVADO;
// Los colores de Outlook: fondo y borde.
const COL = {
  verde: ['#b0e6ae', '#22a71e'], purpura: ['#d6d1f9', '#7b6be9'], amarilla: ['#eee2ae', '#c5a311'], cyan: ['#afebef', '#11bcc7'], 'azul oscuro': ['#9dd6d6', '#0f7171'],
  azul: ['#b8ecfb', '#12c1f2'], '': ['#aed4ee', '#1179c4'], otro: ['#b3d2e6', '#2c76a6'], roja: ['#f3bcc0', '#d13438'], naranja: ['#fbd5b0', '#e07a1f'], rosa: ['#f7c2e0', '#e3459b'], gris: ['#c6cad1', '#7d838d']
};
const TIPOS = {
  trabajo: ['Trabajo', COL.cyan], proyectos: ['Proyecto IA', COL['']], salud: ['Entrenamiento', COL.amarilla], comida: ['Comidas', COL.verde],
  salida: [PRIV.salida || 'Salidas', COL.rosa], ruta: ['Traslados', COL.purpura], casa: ['Casa y orden', COL['azul oscuro']], aseo: ['Cuidado personal', COL.azul], familia: ['Citas y familia', COL.roja], otro: ['Otros eventos', COL.naranja], descanso: ['Descanso', COL.gris]
};
// w: viene de otro calendario, como el del trabajo. Sin color de Outlook lleva el de su categoría.
const colores = x => x.w ? COL.otro : (!x.cat || x.cat === 'verde') && /^alistar/i.test(x.t || '') ? COL.azul : !x.cat ? (TIPOS[x.a] || TIPOS.otro)[1] : COL[x.cat] || COL[x.cat.split(' ')[0]] || COL[''];
const sig = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const REGLAS = [
  ['salida', { test: t => (/^salida\b/.test(t) || !!PRIV.salida && t.split(/[^a-z0-9]+/).includes(sig(PRIV.salida))) && !/entren|gym|gimnasio|calisten/.test(t) }], // entrenar juntos sigue contando como entreno
  ['descanso', /^(?:descans(?:o|ar)\b|relaj|ocio\b|pausa\b|tiempo libre\b|no hacer nada)|\bsiesta\b/], ['proyectos', /proyecto|influencer|\bia\b/], ['aseo', /^alistar|\bfacial(?:es)?\b|skin ?care|masajes?\b|\b(?:manicure?|pedicure?|unas|cejas|barba)\b|depila|afeita|barber|peluquer|\bspa\b|corte de (?:cabello|pelo)|cuidado (?:personal|de la piel)/], ['familia', /limpieza (?:dental|de dientes)/], ['ruta', /^(ir|voy|regres\w*|volver|viaj\w*|traslado)\b/], ['casa', /^(orden|prepar|limpi|lavar)/], ['salud', /^(entren\w* )?(de )?(pecho|espalda|piernas?|cardio|estiramientos?)\b|gym|gimnasio|entren|calisten|correr|yoga|futbol|nadar|caminar/],
  ['comida', /almuerzo|almorzar|cena|desayun|\bcomer\b|comida/], ['aseo', /\bban(o|arse|arme)\b|cabello|ducha|dormir|peluquer/], ['casa', /orden|limpi|lavar|^revisar|mascota|cocin|preparar|compras?\b|comprar/], ['familia', /dentista|doctor|medic|dermatolog|oculista|oftalmolog|psicolog|nutricion|odontolog|traumatolog|cardiolog|terapia|clinica|hospital|\bcitas?\b|cumple|famili|visita|\bamig[oa]s?\b|\b(?:mama|papa|abuel[oa]s?|herman[oa]s?|ti[oa]s?|prim[oa]s?|sobrin[oa]s?|madrina|padrino|novi[oa]|suegr[oa]s?)\b/], ['trabajo', /trabajo|oficina|reunion/]
];
const area = (t, otra = 'otro') => REGLAS.find(([, re]) => re.test(sig(t)))?.[0] || otra;

// "Influencer IA" ahora se llama "Proyecto IA". Se cambia al leer cada documento (agenda, hábitos, prioridades, historial), así vale también para lo viejo.
const IAV = /influencer ia\b/gi, horasIA = t => { const m = t.match(/: (?:(\d+) h)? ?(?:(\d+) min)?$/); return m ? (+m[1] || 0) * 60 + (+m[2] || 0) : 0; };
function unNombre(c, d) {
  let s = d && JSON.stringify(d); if (s && /\bComer\b/.test(s)) { const s1 = s.replace(/"t":"Comer\s*"/g, '"t":"Comida mediatarde"'); s = c === 'cambios' ? s1.replace(/\bComer\b/g, 'Comida mediatarde') : c === 'charla' ? s1.replace(/([a-záéíóúñ,:(] )Comer\b/g, '$1Comida mediatarde') : s1; d = JSON.parse(s); } // "Comer" ahora se llama "Comida mediatarde"
  if (s && /"t":"(?:Las|Los) un(?:a|as|os)? /.test(s)) d = JSON.parse(s = s.replace(/"t":"(?:Las|Los) un(?:a|as|os)? (\S)/g, (_, x) => `"t":"${x.toUpperCase()}`)); // "Las una limpieza": la hora mal leída se quedó en el nombre
  if (s && (c === 'items' || c === 'cal') && /facial/i.test(s)) { for (const x of c === 'cal' ? d.ev || [] : [d]) if (x.a === 'casa' && area(x.t) === 'aseo') x.a = 'aseo'; s = JSON.stringify(d); }
  if (!s || !/influencer ia\b|"a":"influ"/i.test(s)) return d; const dos = c === 'days' ? d.top?.findIndex(x => x?.au && x.a === 'influ') ?? -1 : -1, r = JSON.parse(s.replace(IAV, 'Proyecto IA').replace(/, Proyecto IA y Proyecto IA/g, ' y Proyecto IA').replace(/Proyecto IA y Proyecto IA/g, 'Proyecto IA').replace(/"a":"influ"/g, '"a":"proyectos"'));
  if (dos >= 0) { const i = r.top.findIndex((x, j) => j !== dos && x?.au && x.a === 'proyectos'); if (i >= 0) { r.top[i].t = 'Proyecto IA: ' + H(horasIA(r.top[i].t) + horasIA(r.top[dos].t)); r.top[dos] = { t: '', d: false }; } }
  if (r.habits) { const V = {}; for (const [id, h] of Object.entries(r.habits).sort((a, b) => a[1].n - b[1].n)) { const k = sig(h.t), y = r.habits[V[k]]; if (y && /^proyecto ia$/.test(k)) { y.days = [...new Set([...y.days, ...h.days])]; delete r.habits[id]; } else V[k] = id; } }
  return r;
}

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

// Eventos de Outlook de un día, o null si esa semana todavía no se ha leído.
const porDia = new WeakMap();
const deOutlook = k => {
  const d = S.cal[lunes(k)];
  if (!d) return null;
  if (!porDia.has(d)) { const m = {}; for (const x of d.ev) (m[x.k] ||= []).push(x); porDia.set(d, m); }
  return porDia.get(d)[k] || [];
};
const corto = s => { let n = 5381; for (const c of s) n = (n * 33 ^ c.charCodeAt()) >>> 0; return 'o' + n.toString(36); };

const fechas = k => {
  const L = Object.values(S.items).filter(i => i.date === k && i.all || i.md === k.slice(5)), v = new Set(L.map(x => sig(x.t)));
  return L.concat((deOutlook(k) || []).filter(x => x.all && !v.has(sig(x.t))));
};

// Bloques de un día, en orden. mv guarda los tramos de un bloque que ese día cambió de hora. o: id en Outlook.
const plan = k => {
  const O = deOutlook(k), fer = fechas(k).some(f => f.fer), mv = S.days[k]?.mv || {};
  return Object.entries(S.items)
    .filter(([id, i]) => i.s && (i.date === k || i.wd?.includes(wd(k))) && !(O && S.rut?.[id]) && !(fer && i.a === 'trabajo'))
    .flatMap(([id, i]) => (mv[id] || [{ s: M(i.s), e: M(i.e) }]).map(g => ({
      id, t: i.t, a: S.rut?.[id] ? area(i.t, i.a) : i.a, s: g.s, e: g.e, mv: !!mv[id],
      fix: ['trabajo', 'familia', 'salida'].includes(i.a) || (!!i.date || i.a === 'otro' && !!i.wd) && !i.flex
    })))
    .concat((O || []).filter(x => !x.all).map(x => ({ id: corto(x.i), t: PRIV.salida && /^salida\s*$/i.test(x.t) ? PRIV.salida : x.t, a: x.a || area(x.t, x.w ? 'trabajo' : 'otro'), cat: x.c, w: x.w, g: x.g, f: x.f, s: x.s, e: x.e, mv: false, fix: !x.f, o: x.i, l: x.l })))
    .sort((a, b) => a.s - b.s || a.e - b.e);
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

// ---------- Cumplimiento ----------
// Señales por cuartos de hora (0 a 95). AAAA-MM-DD_pc_equipo: { on: {n: min}, ap: {n: {programa: min}} }. AAAA-MM-DD_fo: { m: {n: min} }, el temporizador de foco.
const memo = { de: null, m: {} };
const senales = k => {
  if (memo.de !== S.senal) { memo.de = S.senal; memo.m = {}; for (const id in S.senal) (memo.m[id.slice(0, 10)] ||= []).push(S.senal[id]); }
  return memo.m[k] || [];
};
const suma = (L, campo, x, f = v => v || 0) => {
  let n = 0;
  for (const d of L) for (let b = x.s / 15 | 0; b * 15 < x.e; b++) n += f(d[campo]?.[b]) * (Math.min(x.e, b * 15 + 15) - Math.max(x.s, b * 15)) / 15;
  return n;
};
const enPc = apps => v => v ? Object.entries(v).reduce((a, [p, m]) => a + (!apps?.length || apps.includes(p) ? m : 0), 0) : 0;
// Lo que pasó de verdad: la hora que dijo el usuario o el tramo del día en que se detectó trabajo en ese proyecto.
// Fuera del horario planeado solo cuenta si se eligieron sus programas o hubo foco, y nunca dentro de otro bloque.
function realidad(k, x) {
  const m = S.days[k]?.real?.[x.id + x.s];
  if (m) return m;
  const L = senales(k), apps = S.yo.main?.apps?.[x.a];
  if (!L.length || !['proyectos', 'influ'].includes(x.a)) return null;
  const O = plan(k).filter(z => z.id !== x.id || z.s !== x.s), uso = b => {
    const t = { s: b * 15, e: b * 15 + 15 }, dentro = t.s < x.e && t.e > x.s;
    if (!dentro && O.some(z => z.s < t.e && z.e > t.s)) return 0;
    return Math.max(dentro || apps?.length ? suma(L, 'ap', t, enPc(apps)) : 0, suma(L, 'm', t));
  };
  let mejor = null, act = null;
  for (let b = Math.max(0, (x.s / 15 | 0) - 16); b < Math.min(96, x.e / 15 + 16); b++) {
    const u = uso(b);
    if (u < 5) { if (act && b * 15 - act.e >= 30) act = null; continue; }
    act ? (act.e = b * 15 + 15, act.m += u) : act = { s: b * 15, e: b * 15 + 15, m: u };
    if (!mejor || act.m > mejor.m) mejor = act;
  }
  return mejor && mejor.m >= 15 ? { s: mejor.s, e: Math.min(mejor.e, 1439) } : null;
}
const sinPantalla = x => /almuerzo|\bcomer\b/.test(sig(x.t));
// 1: cumplió. 0: no cumplió. null: las señales no alcanzan para saberlo.
function detectado(k, x) {
  const L = senales(k), d = x.e - x.s;
  if (!L.length) return null;
  if (x.a === 'proyectos' || x.a === 'influ') {
    const uso = Math.max(suma(L, 'ap', x, enPc(S.yo.main?.apps?.[x.a])), suma(L, 'm', x));
    const re = realidad(k, x);
    return uso >= d / 2 || re && re.e - re.s >= d / 2 ? 1 : suma(L, 'on', x) >= d * .8 && uso < d * .15 ? 0 : null;
  }
  // En el almuerzo no se usan pantallas: usar la computadora es incumplir. No usarla no basta, falta saber del celular.
  if (sinPantalla(x)) return suma(L, 'ap', x, enPc()) >= d / 3 ? 0 : null;
  return null;
}
// Lo que hizo en vez de lo planeado, confirmado por el usuario. days.hice: [{a, s, e}].
const hiceDe = k => S.days[k]?.hice || [];
// Usar Claude u otro programa de IA mientras el horario dice otra cosa es hacer Proyecto IA: aquí se nota y luego se pregunta.
// En el trabajo no se pregunta. Devuelve el tramo más reciente de hoy, de 30 minutos o más, que siga sin responder.
const APPS_IA = ['claude', 'chatgpt', 'codex', 'cursor', 'code', 'windsurf'];
function otraCosa(k = today()) {
  const A = S.yo.main?.apps?.proyectos, L = senales(k), P0 = plan(k), no = S.days[k]?.noh || []; if (!L.length) return null;
  let t = null, u = null;
  for (let b = 0; b < 96; b++) {
    const q = { s: b * 15, e: b * 15 + 15 }, dentro = P0.some(x => ['proyectos', 'influ', 'trabajo'].includes(x.a) && x.s < q.e && x.e > q.s) || hiceDe(k).some(x => x.s < q.e && x.e > q.s);
    if (dentro || suma(L, 'ap', q, enPc(A?.length ? A : APPS_IA)) < 8) { t = null; continue; }
    t ? t.e = q.e : t = q; if (t.e - t.s >= 30) u = t;
  }
  if (!u || no.includes(u.s)) return null;
  if (k === today()) u.e = Math.min(u.e, Math.max(u.s + 15, nowM()));
  return { ...u, a: 'proyectos', x: P0.filter(x => x.s < u.e && x.e > u.s) };
}
const PREGUNTA = ['descanso', 'trabajo', 'salud', 'proyectos', 'influ', 'comida', 'casa', 'familia', 'salida'];
const paso = (k, x) => k < today() || k === today() && x.e <= nowM();
const estado = (k, x) => {
  const d = S.days[k], c = x.id + x.s, v = d?.est?.[c] ?? (d?.bk?.[c] ? 1 : null);
  if (v !== null) return { v, por: 'tú' };
  if (!paso(k, x)) return { v: null };
  const a = detectado(k, x);
  return a === null ? { v: null, duda: PREGUNTA.includes(x.a) && !(x.a === 'trabajo' && fechas(k).some(f => f.fer)) } : { v: a, por: 'auto' };
};
// Lo que hay que preguntar, junto por nombre: los cuatro tramos de "Trabajo" son una sola pregunta.
const dudas = k => {
  const g = {};
  for (const x of plan(k)) if (estado(k, x).duda) (g[sig(x.t)] ||= { t: x.t.trim(), a: x.a, L: [] }).L.push(x);
  return Object.values(g);
};
const toca = (h, x) => { const a = area(h.t, ''); return ['salud', 'proyectos', 'influ'].includes(a) ? x.a === a : sig(x.t) === sig(h.t); };
const hecho = (id, h, k) => S.days[k]?.done?.[id] ?? (k <= today() && plan(k).some(x => toca(h, x) && estado(k, x).v === 1));
const pct = k => {
  if (k > today()) return 0;
  const E = plan(k).filter(x => x.a !== 'descanso').map(x => estado(k, x).v).filter(v => v !== null);
  if (E.length) return E.reduce((a, v) => a + v, 0) / E.length;
  const h = habs(k);
  return h.length ? h.filter(([i, x]) => hecho(i, x, k)).length / h.length : 0;
};
const racha = (id, h) => {
  let n = 0, k = today();
  for (let i = 0; i < 366; i++, k = add(k, -1)) if (h.days.includes(wd(k))) { if (hecho(id, h, k)) n++; else if (i) break; }
  return n;
};

// Primeros espacios libres de verdad: nunca encima de otro bloque.
function huecos(dur, k, n = 3, dias = 14, extra = []) {
  const o = [];
  for (let i = 0; i < dias && o.length < n; i++) {
    const d = add(k, i);
    if (d < today()) continue;
    for (const g of gaps(plan(d).concat(extra.filter(x => x.k === d)), Math.max(360, d === today() ? Math.ceil((nowM() + 5) / 15) * 15 : 0), 1320))
      if (g[1] - g[0] >= dur && o.length < n) o.push({ k: d, s: g[0], e: g[0] + dur });
  }
  return o;
}
// Dónde se atiende y cuándo: [texto, nombre, días, abre, cierra]. Sin nombre es un mandado: mejor en un Proyecto IA, salvo 'libre', que prefiere un espacio libre.
const LUGARES = [
  [/\bsunat\b/, 'La SUNAT', [1, 2, 3, 4, 5], 510, 1020],
  [/\breniec\b/, 'Reniec', [1, 2, 3, 4, 5], 525, 1005],
  [/\b(bancos?|notaria|municipalidad|migraciones|consulado|embajada|ministerio|sunarp|essalud)\b/, 'Ese lugar', [1, 2, 3, 4, 5], 540, 1020],
  [/dentista|doctor|medic|dermatolog|oculista|oftalmolog|psicolog|nutricion|odontolog|traumatolog|cardiolog|terapia|clinica|hospital/, '', [1, 2, 3, 4, 5, 6], 540, 1140, 'libre'],
  [/cabello|\bpelo\b|peluquer|barber|\bcompra|tienda|mercado|\bsuper\b|farmacia|lavander|\btaller\b|recoger/, '', [0, 1, 2, 3, 4, 5, 6], 540, 1200]
];
const lugar = t => LUGARES.find(l => l[0].test(sig(t)));
const atiende = (l, k, s, e) => l[2].includes(wd(k)) && s >= l[3] && e <= l[4];
// Bloques que esto podría ocupar si el usuario lo acepta: Proyecto IA y, para una oficina, el trabajo.
const cede = (x, t) => x.a === 'proyectos' || !!lugar(t)?.[1] && !x.w && /^trabajo\b/.test(sig(x.t));
const pisa = (k, s, e) => plan(k).filter(x => x.fix && x.s < e && x.e > s);
function sugerencias(t, dur, k, dias = 14, extra = []) {
  const l = lugar(t), libres = [], ceden = [], de = l ? l[3] : ['aseo', 'salud', 'ruta', 'comida'].includes(area(t)) ? 360 : 480, a = l ? l[4] : 1320;
  for (let i = 0; i < dias; i++) {
    const d = add(k, i), ya = d === today() ? Math.ceil((nowM() + 5) / 15) * 15 : 0, otros = extra.filter(x => x.k === d), L = plan(d);
    if (d < today() || l && !l[2].includes(wd(d)) || l?.[1] && fechas(d).some(x => x.fer)) continue;
    for (const g of gaps(L.concat(otros), Math.max(de, ya), a)) if (g[1] - g[0] >= dur) libres.push({ k: d, s: g[0], e: g[0] + dur });
    for (const x of L) {
      const s = Math.max(x.s, de, ya), e = s + dur;
      if (cede(x, t) && (x.a === 'proyectos' || d > today()) && e <= Math.min(x.e, a) && !L.concat(otros).some(y => y !== x && y.s < e && y.e > s)) ceden.push({ k: d, s, e, x: x.t.trim() });
    }
  }
  if (l?.[1]) { const v = g => g.x && sig(g.x) !== 'trabajo' ? 0 : tipoDia(g.k)?.ofi ? 2 : 1; ceden.sort((p, q) => v(p) - v(q)); } // mejor un día en casa
  return l && !l[1] && !l[5] ? [...ceden.slice(0, 2), ...libres.slice(0, 2)] : [...libres.slice(0, 2), ...ceden.slice(0, l ? 3 : 2)];
}
const choques = (k, s, e, menos) => plan(k).filter(x => x.fix && x.id !== menos && x.s < e && x.e > s).map(x => x.t.trim());
// Lo que no se cumplió en los últimos días y vale la pena recuperar, con el espacio que se propone.
function pendientesDe(n = 3) {
  const o = [], extra = [];
  for (let i = 3; i >= 0; i--) {
    const k = add(today(), -i);
    for (const x of plan(k)) {
      if (o.length >= n || !['proyectos', 'influ', 'salud', 'casa'].includes(x.a) || S.days[k]?.rep?.[x.id + x.s] || estado(k, x).v !== 0) continue;
      const d = x.e - x.s, g = huecos(d, today(), 1, 7, extra)[0] || (d > 60 ? huecos(60, today(), 1, 7, extra)[0] : null) || (d > 30 ? huecos(30, today(), 1, 7, extra)[0] : null);
      if (g) extra.push(g);
      o.push({ k, x, g });
    }
  }
  return o;
}

// ---------- Objetivos: entrenar 4 veces por semana y leer un libro cada 2 meses ----------
function entrenos(k = today()) {
  const l = lunes(k), meta = S.yo.main?.entMeta || 4, H1 = Object.entries(S.habits).filter(([, h]) => area(h.t, '') === 'salud');
  const D = [...Array(7)].map((_, i) => {
    const d = add(l, i), E = plan(d).filter(x => x.a === 'salud').map(x => ({ x, e: estado(d, x) }));
    return { d, si: E.some(z => z.e.v === 1) || H1.some(([id]) => S.days[d]?.done?.[id]), va: E.some(z => z.e.v === null && !paso(d, z.x)), duda: E.some(z => z.e.duda) };
  });
  const si = D.filter(x => x.si).length, va = D.filter(x => !x.si && x.va).length, duda = D.filter(x => !x.si && x.duda).length, fin = add(l, 6);
  // Descanso: se evita entrenar más de 3 días seguidos, contando también las semanas vecinas.
  const van = new Set(D.filter(x => x.si || x.va || x.duda).map(x => x.d)), en = d => d >= l && d <= fin ? van.has(d) : vaEnt(d);
  const F = D.filter(x => x.d > today() && !x.si), con = d => tramo(d, z => z === d || en(z));
  let g = null, r = null;
  if (van.size < meta) for (const x of F.filter(x => !x.va && con(x.d) <= 3).sort((a, b) => con(a.d) - con(b.d) || !!tipoDia(a.d)?.ofi - !!tipoDia(b.d)?.ofi || (a.d < b.d ? -1 : 1))) {
    if (!g) g = tipoD(x.d) && deOutlook(x.d) ? { k: x.d, tipo: true } : huecos(60, x.d, 1, 1)[0] || null;
  }
  const lar = Math.max(0, ...D.filter(x => en(x.d)).map(x => tramo(x.d, en)));
  if (lar >= 3) { // qué día soltar para que queden los tramos más cortos
    const sin = d => D.filter(x => x.d !== d && en(x.d)).map(x => tramo(x.d, z => z !== d && en(z))), peso = d => sin(d).reduce((a, b) => a + b * b, 0);
    const c = F.filter(x => x.va && tipoDia(x.d) && tramo(x.d, en) >= 3).sort((a, b) => peso(a.d) - peso(b.d))[0];
    if (c && (van.size > meta || lar > 3)) r = { k: c.d, lar, quedan: van.size - 1 };
  }
  return { D, si, va, duda, meta, g, fin, lar, r };
}
function lectura(k = today()) {
  const y = S.yo.main || {}, n = y.libMeses || 2, d = P(k < '2027-01-01' ? '2027-01-01' : k), a = d.getFullYear(), b = d.getMonth() / n | 0, fin = K(new Date(a, (b + 1) * n, 0, 12)), ini = b ? K(new Date(a, b * n, 1, 12)) : (a - 1) + '-12-01';
  const L = (y.libros || []).filter(x => x.f.slice(0, 4) === '' + a || a === 2027 && x.f >= '2026-12-26' && x.f < '2027'), listo = L.some(x => x.f >= ini && x.f <= fin);
  const leidas = (y.libroYa || 0) + Object.entries(S.days).reduce((s, [q, v]) => s + (y.libroDesde && q >= y.libroDesde && q <= k ? v.leo || 0 : 0), 0);
  const faltan = y.libro && y.libroPag ? Math.max(0, y.libroPag - leidas) : null, dias = Math.max(1, Math.round((P(fin) - P(k)) / 864e5) + 1), hoy = S.days[k]?.leo || 0;
  return { n: L.length, de: 12 / n, listo, leidas, faltan, fin, dias, ritmo: faltan === null ? y.leoMeta || 20 : listo ? Math.min(y.leoMeta || 20, faltan + hoy) : Math.ceil((faltan + hoy) / dias), tarde: L.length < b };
}

// ---------- Correcciones: qué parte del horario no calza con lo que pasa de verdad ----------
// ---------- Tipos de día: oficina o casa, con o sin entreno ----------
const esTrab = x => /^trabajo\b/.test(sig(x.t)), irOfi = x => /^ir (al trabajo|a la oficina)/.test(sig(x.t));
const vaEnt = k => plan(k).some(x => x.a === 'salud');
const tramo = (k, en) => { if (!en(k)) return 0; let n = 1; for (let d = add(k, -1); n < 9 && en(d); d = add(d, -1)) n++; for (let d = add(k, 1); n < 9 && en(d); d = add(d, 1)) n++; return n; };
const tipoDia = k => { const L = plan(k), t = L.filter(esTrab); return t.length ? { ofi: L.some(irOfi), ent: L.some(x => x.a === 'salud'), ini: Math.floor(t[0].s / 30) * 30, fin: Math.max(...t.map(x => x.e)) } : null; };
const nomTipo = t => t.finde ? t.sal && conJ() ? (t.ent ? 'Entreno y ' : 'Con ') + PRIV.salida : t.ent ? 'Entreno' : 'Descanso' : (t.ofi ? 'Oficina' : 'Casa') + (t.ent ? ' y entreno' : ', sin entreno');
// El día parecido más cercano sirve de modelo: así las horas salen del propio Outlook.
function modelo(k, ofi, ent) {
  for (let i = 1; i < 90; i++) for (const d of [add(k, -i), add(k, i)]) {
    const t = deOutlook(d) && tipoDia(d);
    if (t && t.ofi === ofi && t.ent === ent && !fechas(d).some(x => x.fer)) return { k: d, ...t, L: plan(d).filter(x => !esTrat(x)) };
  }
  return null;
}
// Cada tipo de día puede tener su gimnasio (yo.gym: { o: con oficina, c: desde casa }). La calistenia y los parques no cambian.
const gymDe = (x, ofi) => x.a === 'salud' && !/calisten|parque/.test(sig(x.t + ' ' + (x.l || ''))) && (S.yo.main?.gym || PRIV.gym)?.[ofi ? 'o' : 'c'] || null;
const otroGym = (dias = 60) => [...Array(dias)].map((_, i) => add(today(), i + 1)).flatMap(k => { const t = deOutlook(k) && tipoDia(k); return t ? plan(k).filter(x => x.o && !x.w && gymDe(x, t.ofi) && sig(x.l || '') !== sig(gymDe(x, t.ofi))).map(x => ({ k, x, l: gymDe(x, t.ofi) })) : []; });
// Un día con salida: copia las horas de la última vez que entrenó y salió, hasta el regreso a casa. Avisa lo que se cruza y no lo toca.
const conSalida = k => plan(k).some(x => x.a === 'salida' && x.o), modeloSalida = () => { const D = [...Array(120)].map((_, i) => add(today(), -i)).filter(k => conSalida(k)); return D.find(k => plan(k).some(x => x.a === 'salud')) || D[0] || null; };
function diaSalida(k, m, ent = true) {
  const A0 = plan(m).filter(x => !x.w && !x.g), i = A0.findIndex(x => x.a === 'salida'), v = A0.findIndex((x, j) => j > i && x.a === 'ruta');
  let N = A0.slice(0, (v < 0 ? i : v) + 1); if (!ent) N = N.slice(N.findIndex(x => x.a === 'salida')).filter(x => x.a !== 'salud');
  const ini = N[0].s, fin = N.at(-1).e, L = plan(k), R = [...N], Q = [], V = [], suyo = x => x.o && !x.w && !x.g && ['salud', 'ruta', 'aseo', 'comida'].includes(x.a) && x.s < fin && (x.e > ini || x.s < 720);
  for (const x of L.filter(suyo)) { const j = R.findIndex(y => sig(y.t) === sig(x.t) || y.a === 'salud' && x.a === 'salud'); if (j < 0) Q.push(x); else { const [y] = R.splice(j, 1); if (y.s !== x.s || y.e !== x.e || y.l && y.l !== x.l) V.push({ x, s: y.s, e: y.e, ...(y.l && y.l !== x.l ? { l: y.l } : {}) }); } }
  const A = R.map(y => ({ t: y.a === 'salida' && PRIV.salida ? PRIV.salida : y.t.trim(), s: y.s, e: y.e, l: y.l })), toc = new Set([...Q, ...V.map(z => z.x)]);
  return { Q, V, A, choca: [...new Set(L.filter(x => !toc.has(x) && !x.f && [...A, ...V].some(y => y.s < x.e && y.e > x.s)).map(x => x.t.trim()))] };
}
// Qué quitar, mover y agregar para que el día pase a ser de otro tipo. Solo toca lo personal: nunca citas ni reuniones.
function cambioTipo(k, ofi, ent) {
  const t = tipoDia(k); if (!t) return tipoFinde(k) ? cambioFinde(k, ent) : null; if (!deOutlook(k)) return null;
  const L = plan(k).filter(x => !esTrat(x)), m = modelo(k, ofi, ent), mio = (a, ...A) => x => A.includes(x.a) && !x.w && !x.g && (a ? x.s < t.ini : x.s >= t.fin);
  const M = ['salud', 'ruta', 'aseo', 'comida'], N = ['ruta', 'aseo', 'comida', 'casa'], Q = [], V = [], A = [];
  let man, noc = null;
  if (m) man = m.L.filter(x => x.s < m.ini && M.includes(x.a) && !x.w);
  else if (!ofi && !ent) { // despertar hora y media antes y desayunar con calma
    const al = L.find(x => /^alistarse/.test(sig(x.t))), de = L.find(x => /^desayuno/.test(sig(x.t)));
    man = [{ ...al, t: al?.t || 'Alistarse', s: t.ini - 90, e: t.ini - 60 }, { ...de, t: de?.t || 'Desayuno', s: t.ini - 60, e: t.ini }];
  } else return { falta: true };
  if (ofi !== t.ofi) {
    const igual = m && Math.abs(m.fin - t.fin) < 20;
    if (igual) noc = m.L.filter(x => x.s >= m.fin && N.includes(x.a) && !x.w);
    else { const v = (m || { L: [] }).L.find(x => x.s >= m.fin && x.a === 'ruta'); noc = L.filter(mio(0, ...N)).filter(x => ofi || x.a !== 'ruta').concat(ofi && v ? { ...v, s: t.fin, e: t.fin + v.e - v.s } : []); }
  }
  const cruza = (de, a) => {
    const R = [...a];
    for (const x of de) { const i = R.findIndex(y => sig(y.t) === sig(x.t)); if (i < 0) Q.push(x); else { const [y] = R.splice(i, 1), g = gymDe(x, ofi) || (ofi && !t.ofi && x.a === 'salud' ? y.l : null), l = g && g !== x.l ? g : undefined; if (y.s !== x.s || y.e !== x.e || l) V.push({ x, s: y.s, e: y.e, ...(l ? { l } : {}) }); } }
    A.push(...R.map(y => ({ t: y.t, s: y.s, e: y.e, f: y.f, l: gymDe(y, ofi) || y.l })));
  };
  cruza(L.filter(mio(1, ...M)), man);
  if (noc) cruza(L.filter(mio(0, ...N)), noc);
  const nu = [...V, ...A], tocado = new Set([...Q, ...V.map(v => v.x)]);
  const choca = [...new Set(L.filter(x => !tocado.has(x) && x.fix && nu.some(y => !y.f && y.s < x.e && y.e > x.s)).map(x => x.t))];
  return conTrat(k, { Q, V, A, choca, m });
}

const media = L => [...L].sort((a, b) => a - b)[L.length >> 1], a15 = n => Math.round(n / 15) * 15;
const clave = x => sig(x.t) + '|' + x.s;
function correcciones(hoy = today()) {
  const G = {}, franja = {}, no = S.yo.main?.noCorr || {}, o = [];
  for (let i = 28; i >= 0; i--) {
    const k = add(hoy, -i);
    for (const x of plan(k)) {
      const v = estado(k, x).v;
      if (v === null) continue;
      const f = franja[x.s / 180 | 0] ||= { n: 0, si: 0 }; f.n++; f.si += v;
      if (!['proyectos', 'influ', 'salud', 'casa', 'comida'].includes(x.a)) continue;
      const g = G[clave(x)] ||= { t: x.t, a: x.a, s: x.s, d: x.e - x.s, n: 0, si: 0, R: [] }, re = realidad(k, x);
      g.n++; g.si += v; g.d = x.e - x.s; if (re) g.R.push(re);
    }
  }
  const D = [...Array(28)].map((_, i) => add(hoy, i + 1)), P = Object.fromEntries(D.map(k => [k, plan(k)]));
  // Fechas de las próximas cuatro semanas en que el cambio entra sin tocar nada más.
  const entra = (c, s, d) => D.flatMap(k => P[k].filter(x => clave(x) === c).map(x => ({ k, x }))).map(z => ({ ...z, ok: s >= 300 && s + d <= 1380 && !P[z.k].some(y => y !== z.x && y.s < s + d && y.e > s) }));
  for (const [c, g] of Object.entries(G)) {
    if (g.n < 3 || no[c] && no[c] > add(hoy, -14)) continue;
    const pon = (tipo, por, s, d) => { const E = entra(c, s, d), F = E.filter(z => z.ok); if (F.length) o.push({ c, t: g.t, a: g.a, tipo, por, s0: g.s, d0: g.d, s, d, F, salta: E.length - F.length }); return F.length; };
    if (g.R.length >= 3) {
      const de = media(g.R.map(r => r.s - g.s)), du = media(g.R.map(r => r.e - r.s)), dur = Math.max(15, Math.ceil(du / 15) * 15);
      if (Math.abs(de) >= 20 && g.R.filter(r => Math.sign(r.s - g.s) === Math.sign(de) && Math.abs(r.s - g.s) >= 15).length / g.R.length >= .66
        && pon('hora', 'Lo hiciste ' + g.R.length + ' veces a otra hora, casi siempre cerca de las ' + T(a15(g.s + de)) + '.', a15(g.s + de), g.d)) continue;
      if ((du <= g.d * .65 || du >= g.d * 1.3) && dur !== g.d && pon('dura', 'Planeas ' + H(g.d) + ' y sueles hacer ' + H(du) + '.', g.s, dur)) continue;
    }
    if (g.a === 'comida' || g.si / g.n > .4) continue;
    const por = 'Se cumplió ' + g.si + ' de ' + g.n + ' veces.', va = s => { const f = franja[s / 180 | 0]; return f && f.n >= 3 ? f.si / f.n : .5; };
    const S1 = [];
    for (let s = 360; s + g.d <= 1320; s += 15) if (Math.abs(s - g.s) >= 60) { const E = entra(c, s, g.d), n = E.filter(z => z.ok).length; if (n && n >= E.length * .6) S1.push([va(s) + n / E.length - Math.abs(s - g.s) / 1440, s]); }
    if (S1.length) pon('falla', por + (va(g.s) < Math.max(...S1.map(z => va(z[1]))) ? ' En esa otra franja cumples más y está libre.' : ' Esa otra hora está libre.'), S1.sort((a, b) => b[0] - a[0])[0][1], g.d);
    else if (g.d >= 60) pon('dura', por + ' No hay otra hora libre: prueba con menos tiempo.', g.s, a15(g.d / 2));
  }
  return o.slice(0, 4);
}

// ---------- Rueda de vida: los últimos 14 días. Lo que no se puede medir usa la última respuesta. ----------
const RUEDA = ['Cuerpo', 'Mente', 'Trabajo', 'Dinero', 'Pareja', 'Familia', 'Diversión', 'Crecimiento'];
const conPareja = x => !x.f && (x.a === 'salida' || x.cat === 'rosa' || !!PRIV.salida && sig(x.t).split(/[^a-z0-9]+/).includes(sig(PRIV.salida)));
function rueda(k = today()) {
  const D = [...Array(14)].map((_, i) => add(k, -i)), n = {}, si = {}, yo = S.yo.main || {};
  for (const d of D) for (const x of plan(d)) { const v = estado(d, x).v; if (v !== null) { n[x.a] = (n[x.a] || 0) + 1; si[x.a] = (si[x.a] || 0) + v; } }
  const cumple = (nom, ...A) => { const t = A.reduce((a, x) => a + (n[x] || 0), 0), s = A.reduce((a, x) => a + (si[x] || 0), 0); return t && [s / t * 10, nom + ' ' + s + ' de ' + t]; };
  // Pareja: lo principal es el tiempo con ella o él (PRIV.salida, en rosado), también si entrenan juntos.
  const PJ = PRIV.salida ? D.flatMap(d => plan(d).filter(conPareja).map(x => estado(d, x).v)).filter(v => v !== null) : [];
  const prom = c => { const L = D.map(d => c === 'sueno' ? noche(d)?.h : S.days[d]?.[c]).filter(v => v); return L.length && L.reduce((a, b) => a + b, 0) / L.length; };
  const s = prom('sueno'), an = prom('animo'), en = prom('energia'), le = D.reduce((a, d) => a + (S.days[d]?.leo || 0), 0);
  const de = {
    Cuerpo: [cumple('entrenaste', 'salud'), s && [Math.max(1, 10 - Math.abs(s - 7.5) * 2.5), 'duermes ' + s.toFixed(1) + ' h']],
    Mente: [an && [an * 2, 'ánimo ' + an.toFixed(1) + ' de 5'], en && [en * 2, 'energía ' + en.toFixed(1) + ' de 5'], cumple('comidas', 'comida')],
    Trabajo: [cumple('cumpliste', 'trabajo')], Familia: [cumple('citas', 'familia')], 'Diversión': [!PRIV.salida && cumple('salidas', 'salida')], Pareja: [PJ.length && [PJ.reduce((a, b) => a + b, 0) / PJ.length * 10, `${PRIV.salida}: ${PJ.reduce((a, b) => a + b, 0)} de ${PJ.length} cumplidos`]],
    Crecimiento: [cumple('proyectos', 'proyectos', 'influ'), le && [Math.min(10, le / 14 / (yo.leoMeta || 20) * 10), le + ' páginas']]
  };
  return Object.fromEntries(RUEDA.map(a => {
    const L = (de[a] || []).filter(Boolean);
    if (L.length) return [a, { v: Math.max(.5, L.reduce((x, y) => x + y[0], 0) / L.length), por: L.map(x => x[1]).join(', '), auto: true }];
    return [a, { v: yo.rueda?.[a] || 0, por: yo.rueda?.[a] ? 'tu respuesta' + (yo.ruedaF?.[a] ? ' del ' + F(yo.ruedaF[a], { day: 'numeric', month: 'short' }) : '') : 'sin datos aún', auto: false }];
  }));
}

// Reacomodo: lo fijo no se toca; lo flexible que se cruza busca hueco hoy y, si no cabe, otro día.
function reflow(k, nw, lock) {
  const L = plan(k).filter(x => x.id !== lock), hit = x => x.s < nw.e && x.e > nw.s, mv = {}, ch = [], nu = [];
  const warn = L.filter(x => x.fix && hit(x)).map(x => x.t);
  const mov = L.filter(x => !x.fix && !x.o && hit(x)), busy = L.filter(x => !mov.includes(x)).concat(nw), ex = {};
  for (const x of mov) mv[x.id] = L.filter(z => z.id === x.id && !mov.includes(z)).map(z => ({ s: z.s, e: z.e }));
  const rk = x => /almuerzo|cena|desayuno|comer|comida/i.test(x.t) ? 0 : { salud: 1, proyectos: 2 }[x.a] || 3;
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
    .replace(/\b(?:una |1 )?hora y media\b/gi, '1.5 h').replace(/\b(\d{1,2}) horas y media\b/gi, '$1.5 h')
    .replace(new RegExp('\\b' + n + ' horas y media\\b', 'gi'), (_, a) => v(a) + '.5 h')
    .replace(new RegExp('\\b' + n + ' (horas?|minutos|min)\\b', 'gi'), (_, a, u) => v(a) + ' ' + u)
    .replace(new RegExp('\\b(a las?) ' + n + '(:\\d\\d)?(?: y (media|cuarto|diez|veinte|cinco))?( de la (?:mañana|tarde|noche))?(?![\\wáéíóú])', 'gi'),
      (_, a, h, m, y, p) => a + ' ' + (/^0\d$/.test(h) ? h : v(h)) + (m || (y ? ':' + String({ media: 30, cuarto: 15 }[y.toLowerCase()] || v(y)).padStart(2, '0') : '')) + (p ? /mañana/i.test(p) ? ' am' : ' pm' : ''));
}

// Texto a evento. k: día, s y e: minutos (null si no dijo hora), t: título, wd: días si se repite, f: si nombró una fecha.
function leer(txt, base = today()) {
  let o = hablado(txt.normalize('NFC').replace(/^\s*surgi[oó] (?:algo|que|una?)?[\s:,]*/i, '')), z = o.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (z.length !== o.length) o = z;
  const cut = re => { const m = z.match(re); if (m) { o = o.slice(0, m.index) + ' ' + o.slice(m.index + m[0].length); z = z.slice(0, m.index) + ' ' + z.slice(m.index + m[0].length); } return m; };
  const hr = (h, mi, ap) => { if (!ap && /^0\d$/.test(h)) return +h * 60 + +(mi || 0); h = +h; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (!ap && h < 7) h += 12; return h * 60 + +(mi || 0); };
  const D = '(?:lun(?:es)?|mar(?:tes)?|mie(?:rcoles)?|jue(?:ves)?|vie(?:rnes)?|sab(?:ados?)?|dom(?:ingos?)?)';
  let k = base, s = null, d = null, rep = null, f = false, dia1 = false, m;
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
  else if (m = cut(/\b(?:el |los )?(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\b/)) { k = add(today(), (DIAS.indexOf(m[1]) - wd(today()) + 7) % 7); f = dia1 = true; }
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
  if (dia1 && k === today() && s !== null && s + (d || 60) <= nowM()) k = add(k, 7); // "el domingo a las 9", dicho el domingo en la noche, es el próximo
  if (s === null && !rep && (d || cut(/\bahora\b/)) && k === today()) s = Math.min(Math.ceil(nowM() / 5) * 5, 1420);
  const t = o.replace(/\s+/g, ' ').trim().replace(/[\s,]+(el|a|de|por|y)$/i, '').replace(/[,.]$/, '') || 'Imprevisto';
  return { k, s, e: s === null ? null : Math.min(s + (d || 60), 1439), t: t[0].toUpperCase() + t.slice(1), wd: rep, f, d };
}

// Ensaya cambios sobre una copia de S y devuelve qué habría que guardar (w: ruta → documento o null).
function ensayar(f) {
  const antes = S, w = {};
  S = { ...S, items: { ...S.items }, days: { ...S.days }, yo: { ...S.yo }, cal: { ...S.cal }, lista: { ...S.lista } };
  const pon = (ruta, d) => {
    const [c, id] = ruta.split('/');
    w[ruta] = d;
    if (c === 'items') { if (d && !d.del) S.items[id] = d; else delete S.items[id]; }
    if (c === 'days') S.days[id] = d || {};
    if (c === 'yo') S.yo[id] = d;
    if (c === 'cal' || c === 'lista') { if (d) S[c][id] = d; else delete S[c][id]; }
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

// ---------- Palabra del día: sale de lo que hay en el calendario, con reglas propias ----------
// La primera regla que calza manda. Cada una dice sus palabras (rotan por fecha), por qué, y qué actividad marca la hora en que se abre. Son 200 distintas.
function palabra(k) {
  const L = plan(k), F0 = fechas(k), O = deOutlook(k), td = tipoDia(k), finde = [0, 6].includes(P(k).getDay());
  if (!L.length && !F0.length && !O) return null;
  const mas = f => L.filter(f).sort((a, b) => (b.e - b.s) - (a.e - a.s))[0], suma = f => L.filter(f).reduce((n, x) => n + x.e - x.s, 0);
  const crea = x => x.a === 'proyectos' || x.a === 'influ', ent = mas(x => x.a === 'salud'), tra = mas(esTrab), cum = F0.find(f => /cumple/.test(sig(f.t))), fer = F0.find(f => f.fer);
  const junta = x => x.g && x.a !== 'salud' && !esTrab(x), J = L.filter(junta), seg = ent ? tramo(k, vaEnt) : 0, cita = mas(x => x.a === 'familia'), sal = mas(x => x.a === 'salida');
  // Lo que ya pasó: cómo le fue ayer y cómo durmió. Lo que viene: mañana. Solo se miran datos anteriores a que se abra.
  const y = add(k, -1), z = add(k, 1), ya = k <= today(), n = Math.round(P(k) / 864e5), ay = ya ? plan(y).map(q => estado(y, q).v).filter(v => v !== null) : [], bien = ay.filter(v => v === 1).length, nn = ya ? noche(k) : null, eje = ent || tra;
  const mala = nn && nn.por !== 'calendario' && nn.h < 6, bajo = ay.length > 2 && bien / ay.length < .4, alto = ay.length > 2 && bien / ay.length >= .8;
  const cm = fechas(z).find(f => /cumple/.test(sig(f.t))), sm = plan(z).find(q => q.a === 'salida'), tm = tipoDia(z), viene = cm ? 'es ' + cm.t[0].toLowerCase() + cm.t.slice(1) : sm ? 'tienes ' + sm.t.trim() : !td && tm?.ofi && tm.ent ? 'tienes entreno y oficina' : '';
  const R = [
    [cum, 'Cariño Gratitud Festejo Memoria Abrazo Homenaje Alegría Detalle Brindis Vínculo Celebrar'.split(' '), () => 'Es ' + cum.t[0].toLowerCase() + cum.t.slice(1) + '.'],
    [sal, 'Compartir Cercanía Complicidad Ternura Risas Magia Atención Encanto Ilusión Aventura Dulzura'.split(' '), () => 'Hoy tienes ' + sal.t.trim() + '.', sal],
    [fer && !td, 'Pausa Libertad Respiro Desconexión Ocio Siesta Placer Ligereza Paseo Tregua Holgura'.split(' '), () => 'Es feriado: el día es tuyo.', ent],
    [mala, 'Reposo Suavidad Cuidarse Lentitud Amabilidad Desacelerar Dormir Reparar Tibieza Alivio Contención'.split(' '), () => 'Dormiste ' + H(Math.round(nn.h * 60)) + ': hoy ve más despacio.', eje],
    [bajo, 'Recomenzar Reinicio Perdón Resiliencia Retomar Renacer Oportunidad Adaptación Levantarse Corregir Aprendizaje Volver'.split(' '), () => 'Ayer cumpliste ' + bien + ' de ' + ay.length + ': hoy empiezas de nuevo.', eje],
    [alto && n % 2, 'Orgullo Victoria Logro Satisfacción Mérito Racha Cosecha Triunfo Reconocimiento Plenitud Excelencia Continuar'.split(' '), () => 'Ayer cumpliste ' + bien + ' de ' + ay.length + ': sigue así.', eje],
    [viene, 'Preparación Anticipar Planear Previsión Expectativa Alistar Organizar Antesala Estrategia Provisión Ensayo'.split(' '), () => 'Mañana ' + viene + ': prepárate.', eje],
    [J.length >= 3, 'Escucha Claridad Paciencia Diálogo Acuerdo Síntesis Tacto Criterio Asertividad Consenso Precisión'.split(' '), () => 'Tienes ' + J.length + ' reuniones.', mas(junta)],
    [seg >= 3, 'Equilibrio Aguante Temple Resistencia Prudencia Medida Dosis Regulación Mesura Estiramiento Tenacidad'.split(' '), () => 'Entrenas ' + seg + ' días seguidos: escucha a tu cuerpo.', ent],
    [td?.ofi && ent, 'Energía Empuje Impulso Potencia Garra Vigor Brío Intensidad Arranque Coraje Ímpetu'.split(' '), () => 'Entrenas y además vas a la oficina.', ent],
    [td?.ofi, 'Presencia Conexión Encuentro Colaboración Equipo Iniciativa Cordialidad Liderazgo Confianza Aporte Diplomacia'.split(' '), () => 'Vas a la oficina.', tra],
    [suma(crea) >= 120, 'Crear Imaginar Construir Inventar Diseñar Experimentar Innovar Explorar Visión Prototipo Curiosidad'.split(' '), () => 'Tienes ' + H(suma(crea)) + ' para tus proyectos.', mas(crea)],
    [td && ent, 'Disciplina Fuerza Constancia Hábito Determinación Voluntad Compromiso Firmeza Superación Perseverancia Entereza'.split(' '), () => 'Entrenas y trabajas desde casa.', ent],
    [td, 'Enfoque Concentración Recarga Método Serenidad Autonomía Profundidad Orden Eficacia Sencillez Prioridad'.split(' '), () => 'Trabajas desde casa y tu cuerpo descansa.', tra],
    [ent, 'Movimiento Vitalidad Agilidad Salud Flexibilidad Oxígeno Ritmo Destreza Postura Pulso Soltura'.split(' '), () => 'Tu día gira en el entrenamiento.', ent],
    [cita, 'Compañía Cuidado Encargo Apoyo Lealtad Puntualidad Familia Generosidad Empatía Hogar Respeto'.split(' '), () => 'Lo principal es ' + cita.t + '.', cita],
    [finde || !L.length, 'Descanso Calma Silencio Contemplar Naturaleza Lectura Quietud Bienestar Sosiego Música Paz'.split(' '), () => 'Tienes el día casi libre.'],
    [true, 'Avance Fluir Progreso Decisión Audacia Optimismo Esperanza Humildad Sabiduría Propósito Horizonte'.split(' '), () => 'Tienes ' + L.length + (L.length === 1 ? ' actividad.' : ' actividades.'), mas(x => x.a !== 'comida')]
  ];
  const g = S.days[k]?.pal, [, W, por, x] = R.find(r => r[0]);
  if (g) return { ...g, x: null, si: true }; // ya se abrió: no cambia más
  const h = x ? x.s : 480; // sin actividad clave se abre a las 8
  return { t: W[n % W.length], por: por(), x, h, si: k < today() || k === today() && nowM() >= h };
}
const ganadas = () => { const L = []; for (let k = '2027-01-01'; k <= today() && k < '2028'; k = add(k, 1)) { const w = palabra(k); if (w?.si) L.push([k, w.t]); } return L; };

// ---------- Sueño: la noche que termina en la mañana de k. a y b son minutos desde las 0:00 de k; a es negativo si se acostó antes ----------
// Si el usuario no confirma, vale lo calculado: el calendario, corregido por la última y la primera vez que tocó una pantalla.
const toques = (k, de, a) => { const L = new Set(); for (const s of senales(k)) for (const c of ['u', 'on', 'ap', 'm']) for (const b in s[c] || {}) if (b * 15 >= de && b * 15 < a && (c !== 'on' || s.on[b])) L.add(+b); return [...L].sort((x, y) => x - y); };
const despierta = k => plan(k).find(x => x.s >= 180 && x.s < 720 && !/dormir/.test(sig(x.t)))?.s ?? null;
const acuesta = k => { const L = plan(k), d = L.find(x => x.s >= 1140 && /dormir|acostar/.test(sig(x.t))); return d ? d.s : L.filter(x => x.e >= 1200).reduce((m, x) => Math.max(m, x.e), 0) || null; };
function noche(k) {
  const d = S.days[k] || {}, v = add(k, -1);
  if (d.sh) return { ...d.sh, h: (d.sh.b - d.sh.a) / 60, por: 'tú' };
  if (d.sueno != null) return { h: d.sueno, por: 'tú' };
  if (k > today()) return null;
  const B = despierta(k), A = acuesta(v), am = toques(k, 180, 720)[0], pm = toques(v, 1140, 1440).at(-1), mad = toques(k, 0, 180).at(-1);
  const b = am === undefined ? B : B === null ? am * 15 : Math.min(B, am * 15), ult = mad !== undefined ? mad * 15 + 15 : pm !== undefined ? pm * 15 - 1425 : null;
  const a = ult === null ? A === null ? null : A - 1440 : A === null ? ult : Math.max(A - 1440, ult);
  if (a === null || b === null || k === today() && nowM() < b || b - a < 120 || b - a > 840) return null;
  return { a, b, h: (b - a) / 60, por: ult !== null && a === ult || b !== B ? 'pantalla' : 'calendario' };
}
// Para adultos se recomienda dormir entre 7 y 9 horas.
// El usuario se acuesta a más tardar a las 22:00: después de esa hora ya es tarde.
const TARDE = 1320 - 1440;
const juzga = (h, a) => h < 6 ? ['mal', 'Muy corto'] : a > TARDE ? ['reg', 'Te acostaste tarde'] : h < 7 ? ['reg', 'Corto'] : h <= 9 ? ['bien', 'Correcto'] : ['reg', 'Largo'];
// La hora ideal para acostarse la noche antes de k, según a qué hora empieza ese día.
function ideal(k) {
  const b = despierta(k), meta = (S.yo.main?.suenoMeta || 7.5) * 60, A = acuesta(add(k, -1)); if (b === null) return null;
  const a = Math.min(b - meta, TARDE); return { a, b, h: (b - a) / 60, tarde: A !== null && A - 1440 > a ? { a: A - 1440, h: (b - A + 1440) / 60 } : null };
}
function sueno(n = 14, k = today()) {
  const L = [...Array(n)].map((_, i) => add(k, i - n + 1)).map(d => ({ k: d, n: noche(d) })), C = L.filter(x => x.n), A = C.filter(x => x.n.a !== undefined).map(x => x.n.a), prom = C.length ? C.reduce((s, x) => s + x.n.h, 0) / C.length : null;
  return { L, n: C.length, prom, tarde: A.filter(a => a > TARDE).length, bien: C.filter(x => juzga(x.n.h, x.n.a)[0] === 'bien').length, varia: A.length > 2 ? Math.max(...A) - Math.min(...A) : null, meta: C.filter(x => { const s = S.days[x.k]?.si; return s && x.n.a !== undefined && x.n.a <= s.a + 20; }).length, metas: C.filter(x => S.days[x.k]?.si).length };
}

// ---------- Cómo estás: solo lo que marca el usuario, nunca un cálculo. days.cs: { tramo de 2 horas: {a: ánimo, e: energía, t: estrés} } ----------
// animo, energia y tension guardan el promedio de lo marcado ese día.
const tramoDe = m => Math.max(2, m / 120 | 0); // 2 es de 4 a 6; 11, de 22 a 24
const promedio = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 10) / 10 : 0;
const marca = (b, s, x) => { // no pierde lo que se marcó antes para todo el día
  const c = b.cs ? { ...b.cs } : b.animo || b.energia ? { d: { a: b.animo || 0, e: b.energia || 0 } } : {};
  c[s] = { ...c[s], ...x }; b.cs = c;
  for (const [k, q] of [['animo', 'a'], ['energia', 'e'], ['tension', 't']]) b[k] = promedio(Object.values(c).map(v => v[q]).filter(Boolean));
};
