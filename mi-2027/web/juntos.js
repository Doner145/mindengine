// Sábado o domingo con la pareja (PRIV.salida): solo salir, o entrenar juntos y después salir. PRIV.juntos = { wd, desde, gym: { 6: id, 0: id }, ida, vta }.
// Arma la cadena del día (alistarse, ir, entrenar, desayuno, salida, regreso) y acomoda lo propio alrededor. Citas y tratamiento de la noche no se mueven.
const conJ = () => PRIV.juntos && PRIV.salida || '', gymJ = k => conJ() ? gimsP().find(g => g.id === PRIV.juntos.gym[wd(k)]) || null : null;
const ellaJ = x => !!x && !!PRIV.salida && (sig(x.t).split(/[^a-z0-9]+/).includes(sig(PRIV.salida)) || !!gimDe(x.l)?.uso.includes('salida'));
const modoJ = k => !saleF(plan(k)) ? 'no' : ellaJ(entG(k)) ? 'entrena' : 'sale';
const ORDJ = { salida: 'rosa', ruta: 'purpura', salud: 'amarilla', aseo: 'verde', comida: 'verde' }, DESJ = /^desayun/, chocan = (a, b) => a.s < b.e && a.e > b.s;
const cadenaJ = x => ['salud', 'salida'].includes(x.a) || PREP.test(sig(x.t)) && x.s < 1080 || x.a === 'ruta' || DESJ.test(sig(x.t));
// Lo de siempre de ese día de la semana, sin la salida: de ahí vuelve lo que se había quitado.
function baseJ(k) {
  let otro = null; for (let i = 1; i < 18; i++) for (const d of [add(k, -7 * i), add(k, 7 * i)]) if (deOutlook(d) && tipoFinde(d) && !saleF(plan(d)) && !feriaG(d)) { const L = plan(d).filter(x => propioF(x)); if (!L.some(x => x.a === 'salud')) return L; otro ||= L; }
  return cfg().mod0?.[wd(k)]?.map(x => ({ ...x, a: area(x.t) })) || otro;
}
// Hora de la salida si no la dice: después del desayuno, como los sábados; si antes entrena por su cuenta, en la tarde.
const horaJ = (modo, ent) => modo === 'sale' && ent ? [900, 990] : [540, 630];
function cambioJ(k, { modo, ent, g = null, a = null, b = null }) {
  const L = plan(k), sal = saleF(L), T0 = sal && (modo === 'no' || a !== null && a !== sal.s) ? baseJ(k) : null, zona = !sal || sal.s < 660 ? 720 : Math.max(sal.e, ...L.filter(x => x.a === 'ruta').map(x => x.e)) + 120, mios = L.filter(x => propioF(x) || x === sal && x.o && !x.g), viejos = mios.filter(cadenaJ), E0 = entG(k), C = [], P1 = PRIV.juntos, des0 = viejos.find(x => DESJ.test(sig(x.t))), dD = des0 ? des0.e - des0.s : 60, mete = (t, s, e, l) => { const y = { t, s, e, a: area(t), cat: '' }; y.cat = ORDJ[y.a] || ''; if (l) y.l = l; C.push(y); return y; };
  const [a0, b0] = horaJ(modo, ent); let fin = 0;
  const entrena = (g, t, dur) => { const s = horaG(g, k, dur).s, ida = g.ida ?? 45; mete('Alistarse', s - ida - 30, s - ida); mete('Ir a entrenar', s - ida, s); mete(t, s, s + dur, g.n); return s + dur; };
  const sale = (a, b, ida, vta, ir) => { if (ir) mete('Ir al encuentro', a - ida, a); mete(PRIV.salida, a, b); mete('Regresar a casa', b, b + vta); return b + vta; };
  if (modo === 'entrena') {
    const G = gymJ(k); if (!G) return { falta: true }; const f = entrena(G, ellaJ(E0) ? E0.t.trim() : PRIV.semanal?.wd === wd(k) && PRIV.semanal.ev.find(x => area(x[0]) === 'salud')?.[0] || `Entrenamiento con ${PRIV.salida}`, ellaJ(E0) ? E0.e - E0.s : 120); mete('Desayuno', f, f + 60); const i = f + 60; fin = sale(i, b && b > i ? b : i + b0 - a0, 0, G.vta ?? P1.vta, false);
  } else {
    if (ent) { const G = g || opcionesG(k, 90, 'finde')[0]?.g; if (!G) return { falta: true }; const f = entrena(G, E0 && !ellaJ(E0) ? E0.t.trim() : 'Entrenamiento', E0 && !ellaJ(E0) ? E0.e - E0.s : 90), v = f + (G.vta ?? 45); mete('Regresar a casa', f, v); mete('Desayuno', v, v + dD); fin = v + dD; }
    if (modo === 'sale') {
      const i = a ?? a0, f = b && b > i ? b : i + b0 - a0, s = i - P1.ida; if (ent || s >= 660) { if (!ent) mete('Desayuno', 420, 420 + dD); if (s < fin) return { falta: true, por: `Entre el entreno y ${PRIV.salida} no hay tiempo: tendría que ser desde las ${T(Math.ceil((fin + P1.ida) / 30) * 30)}.` }; if (!ent) mete('Alistarse', s - 30, s); }
      else { mete('Alistarse', s - 90, s - 60); mete('Desayuno', s - 60, s); } fin = sale(i, f, P1.ida, P1.vta, true);
    } else if (!ent) { mete('Desayuno', 420, 420 + dD); fin = 420 + dD; }
  }
  // Lo demás: lo que ya tiene el día y lo que la salida había quitado, con su hora de siempre
  const R = mios.filter(x => !viejos.includes(x)).map(x => ({ x, t: x.t, a: x.a, s: x.s, e: x.e })), U = new Set();
  for (const y of (T0 || []).filter(y => !cadenaJ(y) && ['casa', 'comida', ...ELASF].includes(y.a) && y.s < zona)) { const r = R.filter(r => !U.has(r) && sig(r.t) === sig(y.t) && (!ELASF.includes(y.a) || r.s < zona)).sort((p, q) => Math.abs(p.s - y.s) - Math.abs(q.s - y.s))[0]; if (r) { U.add(r); r.s = y.s; r.e = y.e; } else { const n = { x: null, t: y.t.trim(), a: y.a, s: y.s, e: y.e, l: y.l, cat: y.cat || y.c || '', f: y.f }; R.push(n); U.add(n); } }
  const quieto = L.filter(x => !mios.includes(x) && !x.f && !(esTrat(x) && x.s < 720)), H1 = [...C, ...quieto], libre1 = (s, d) => !H1.some(h => chocan({ s, e: s + d }, h)), Q = [], V = [], A = [];
  const resto = R.sort((p, q) => p.s - q.s), el = resto.filter(r => ELASF.includes(r.a)); let f = Math.max(...C.filter(c => c.s < 720).map(c => c.e), 0);
  for (const r of [...resto.filter(r => r.a === 'comida'), ...resto.filter(r => r.a !== 'comida' && !el.includes(r))]) {
    const d = r.e - r.s, pega = r.a === 'casa' && r.s < 720; if (libre1(r.s, d) && !(pega && modo === 'no')) { H1.push(r); continue; } let s = null;
    if (r.a === 'comida') { for (let i = 15; i <= 150 && s === null; i += 15) s = libre1(r.s + i, d) ? r.s + i : libre1(r.s - i, d) ? r.s - i : null; } else for (let i = pega ? f : Math.max(r.s, 0); i + d <= 1320 && s === null; i += 15) if (libre1(i, d)) s = i;
    if (s === null) { r.no = true; continue; } r.s = s; r.e = s + d; if (pega) f = Math.max(f, r.e); H1.push(r);
  }
  el.forEach((r, i) => { let s0 = r.s; if (!i && r.s < 720 && modo === 'no') s0 = Math.min(s0, f); const cor = H1.filter(h => chocan(h, { s: s0, e: r.e })).sort((p, q) => p.s - q.s), S1 = []; let c = s0; for (const h of cor) { if (h.s > c) S1.push([c, h.s]); c = Math.max(c, h.e); } if (r.e > c) S1.push([c, r.e]); const m = S1.sort((p, q) => q[1] - q[0] - p[1] + p[0])[0]; if (!m || m[1] - m[0] < 30) r.no = true; else [r.s, r.e] = m; });
  for (const r of R) if (r.no) { if (r.x) Q.push(r.x); } else if (!r.x) A.push({ t: r.t, s: r.s, e: r.e, l: r.l, cat: r.cat, f: r.f }); else if (r.x.s !== r.s || r.x.e !== r.e) V.push({ x: r.x, s: r.s, e: r.e });
  const us = new Set(); for (const y of C) { const x = viejos.find(x => !us.has(x) && sig(x.t) === sig(y.t)); if (!x) { A.push(y); continue; } us.add(x); const l = y.l && sig(y.l) !== sig(x.l || '') ? y.l : undefined; if (x.s !== y.s || x.e !== y.e || l) V.push({ x, s: y.s, e: y.e, ...(l ? { l } : {}) }); }
  Q.push(...viejos.filter(x => !us.has(x))); A.sort((p, q) => p.s - q.s); return conTrat(k, { Q, V, A, m: null, choca: chocaF(quieto.filter(x => !esTrat(x)), V, A) });
}
// La misma elección en todos los sábados o domingos desde ese día. Los que chocan con una cita se dejan como están y se avisa.
function serieJ(k0, o) {
  const no = [], si = [], w0 = wd(k0), M0 = cfg().mod0?.[w0] || (saleF(plan(k0)) ? null : plan(k0).filter(x => propioF(x)).map(({ t, s, e, l, f, a, o }) => ({ t: t.trim(), s, e, a, ...(l ? { l } : {}), ...(f ? { f } : {}), c: calDe(o)?.ev.c || '' })));
  const w = ensayar(pon => { for (let k = k0; k <= '2027-12-31'; k = add(k, 7)) { if (k <= today() || !tipoFinde(k)) continue; const c = cambioJ(k, o); if (!c || c.falta || c.choca.length) { no.push(k); continue; } if (!(c.Q.length + c.V.length + c.A.length)) continue; si.push(k); for (const x of c.Q) sacaCal(pon, x.o); for (const v of c.V) { const ev = sacaCal(pon, v.x.o); meteCal(pon, { ...ev, s: v.s, e: v.e, ...(v.l ? { l: v.l } : {}) }); } for (const x of c.A) meteCal(pon, { i: 'mio' + nid(), t: x.t, c: x.cat || '', k, s: x.s, e: x.e, ...(x.f ? { f: true } : {}), ...(x.l ? { l: x.l } : {}) }); } return {}; }).w;
  if (!si.length) return avisar('Ya están así.'); if (M0) conf(b => { b.mod0 = { ...b.mod0, [w0]: M0 }; });
  const dias = `${w0 ? 'sábados' : 'domingos'}`; callado(() => guardar(w, `${cuantos(si.length, dias.slice(0, -1), dias)}: listo.`)); enCharla(() => dice([`Listo, señor: ${cuantos(si.length, dias.slice(0, -1), dias)}, del ${F(si[0], { day: 'numeric', month: 'long' })} al ${F(si.at(-1), { day: 'numeric', month: 'long' })}. ${mayG(nomJ(o))}.`, no.length ? `No toqué ${lista3(no.slice(0, 4).map(k => 'el ' + F(k, { day: 'numeric', month: 'long' })))}: se cruza con algo fijo.` : '', `Si un ${dias.slice(0, -1)} cambia de planes, toque el botón de ese día.`], [['Deshacer', () => HACE.deshacer()]]));
}
const nomJ = ({ modo, ent, k }) => modo === 'entrena' ? `entreno con ${PRIV.salida} y salida` : modo === 'sale' ? (ent ? `entreno y salida con ${PRIV.salida}` : `salida con ${PRIV.salida}`) : ent ? 'entreno' : 'descanso';
// "El domingo entreno con…", "todos los domingos salgo con…", "este sábado no la veo"
const PALJ = /^(?:el|la|los|las|este|esta|todos|cada|proximo|sabados?|domingos?|hoy|manana|que|viene|y|con|mi|voy|a|ire|vamos|iremos|no|si|salgo|salir|saldre|salimos|saldremos|salida|ver|veo|vere|vernos|nos|vemos|veremos|entren\w*|gym|gimnasio|juntos|solo|sin|novia|novio|pareja|al|ya|desde|partir|de|\d{1,2}|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|las?|am|pm|tarde|noche|probable\w*|quiero|quisiera)$/;
function intencionJ(txt) {
  if (!conJ()) return null; const z = limpia(txt), n1 = sig(PRIV.salida); if (/[¿?]/.test(txt) || !new RegExp(`\\b(?:${n1}|novi[ao]|pareja)\\b`).test(z) || !/\b(?:sabados?|domingos?)\b|\bmanana\b/.test(z) || !/\b(?:sal\w+|ver|ve[or]\w*|vernos|entren\w*|sin)\b/.test(z) || !z.split(' ').every(w => w === n1 || PALJ.test(w))) return null;
  const todos = /\b(?:sabados|domingos|cada (?:sabado|domingo))\b/.test(z), w0 = /sabado/.test(z) ? 6 : 0; let k = todos ? (() => { let d = add(today(), 1); if (w0 === PRIV.juntos.wd && d < PRIV.juntos.desde) d = PRIV.juntos.desde; while (wd(d) !== w0) d = add(d, 1); return d; })() : diaDe(z); if (!k || ![0, 6].includes(wd(k)) || !tipoFinde(k)) return null;
  const no = /\bno\b/.test(z) || /\bsin\b/.test(z), h = leer(txt).s; return { q: 'juntosJ', k, todos, j: no ? 'no' : /\bentren/.test(z) ? 'entrena' : 'sale', a: h };
}
HACEX.juntosJ = ({ k, todos, j, a }) => { dice(`Le muestro cómo quedaría ${cuandoD(k)}, señor.${todos ? ' Al confirmar, se repite en los demás.' : ''}`); cambiarTipo(k, { j, todos, a }); };
// Cada domingo puede ser distinto: entrenar juntos y salir, solo salir, o sin ella. Nada se da por hecho: se avisa una vez y, desde el viernes, se pregunta por el que viene.
let juntoYa = '';
function tocaJuntos() {
  const M1 = PRIV.juntos; if (!conJ() || !lista() || trayendo() || !Object.keys(S.cal).length || CH.pide || CH.pregunta || $('dl').open || juntoYa === today()) return; juntoYa = today(); let k = add(today(), 1); while (wd(k) !== M1.wd) k = add(k, 1);
  const prim = k < M1.desde; if (prim) { if (cfg().dom1) return; k = M1.desde; while (wd(k) !== M1.wd) k = add(k, 1); } else if (cfg().domP === k || Math.round((P(k) - P(today())) / 864e5) > 2 && cfg().dom1) return;
  if (!tipoFinde(k)) return; conf(b => { b.dom1 = 1; if (!prim && Math.round((P(k) - P(today())) / 864e5) <= 2) b.domP = k; }); if (saleF(plan(k))) return; const v = (j, todos) => () => cambiarTipo(k, { j, todos }), D = M1.wd ? 'sábado' : 'domingo';
  if (prim) return enCharla(() => dice([`Señor, desde el ${D} ${F(k, { day: 'numeric', month: 'long' })} sus ${D}s tienen tres opciones: entrenar con ${PRIV.salida} en ${gymJ(k)?.c || 'el gimnasio'} y salir, solo salir, o sin ella.`, `Como cada ${D} puede cambiar, no lo doy por hecho: le pregunto cada viernes. Mientras no me diga, ese día queda como está.`], [[`Decidir el ${D} ${+k.slice(8)}`, v('sale')], [`Fijar todos los ${D}s`, v('entrena', true)]]));
  enCharla(() => dice(`Señor, ¿${cuandoD(k)} sale con ${PRIV.salida}?`, [['Entrenar y salir', v('entrena')], ['Solo salir', v('sale')], [`Sin ${PRIV.salida}`, () => { const r = sugD(k); dice(['Entendido, señor.', ...r.L], r.B, r.html); }]]));
}
