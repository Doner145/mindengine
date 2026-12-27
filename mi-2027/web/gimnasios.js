// Dónde y a qué hora conviene entrenar. Sugiere horario y gimnasio, no ejercicios.
// Los gimnasios son personales y van en privado.js: PRIV.gyms = [{ id, n, c, re, uso, h, ida, vta }]. n: nombre en la agenda, c: corto, uso: 'casa' | 'ofi' | 'finde' | 'salida',
// h: horario por día, de domingo a sábado, [abre, cierra] en horas; sin h no se sabe. ida y vta: minutos de viaje. PRIV.gymBaja = { id, re, por }: el que ya no usa y su reemplazo.
const gimsP = () => PRIV.gyms || [], gimDe = l => l ? gimsP().find(g => new RegExp(`\\b(?:${g.re})\\b`).test(sig(l))) || null : null;
const abreG = (g, k) => { const h = S.yo.main?.gymH?.[g.id]?.[wd(k)] || g.h?.[wd(k)]; return h ? [h[0] * 60, h[1] * 60] : null; };
const feriaG = k => fechas(k).some(x => x.fer), INIG = 360, topeG = k => feriaG(k) ? 480 : 420; // empieza a las 6, como mucho a las 7; en feriado, hasta las 8
const usoG = k => { const t = tipoD(k); return t?.ofi ? 'ofi' : saleF(plan(k)) && [0, 6].includes(wd(k)) && (!conJ() || ellaJ(entG(k))) ? 'salida' : t && !t.finde ? 'casa' : 'finde'; };
// A qué hora podría empezar ahí ese día: { g, s, e, h, ok }
function horaG(g, k, dur = 90) { const h = abreG(g, k), s = Math.max(INIG, h ? h[0] : 0); return { g, s, e: s + dur, h, ok: s <= topeG(k) && (!h || s + dur <= h[1]) }; }
const entG = k => plan(k).find(x => x.a === 'salud' && !x.f), viajeG = g => (g.ida || 0) + (g.vta || 0);
// Las que sirven ese día: entre semana, en el orden de privado.js; sábado y domingo, primero la que menos viaje pide.
function opcionesG(k, dur, u = usoG(k)) { const x = entG(k), J = u === 'salida' && gymJ(k), L = gimsP().filter(g => J ? g === J : g.uso.includes(u)).map(g => horaG(g, k, dur || (x ? x.e - x.s : 90))).filter(o => o.ok); return u === 'finde' ? L.sort((a, b) => viajeG(a.g) - viajeG(b.g)) : L; }
const tardeG = k => ['finde', 'casa'].includes(usoG(k)) ? gimsP().filter(g => g.uso.some(u => u === 'casa' || u === 'finde')).map(g => horaG(g, k)).filter(o => !o.ok) : [];
// Pasa el entreno de ese día a otro gimnasio, con su viaje y su hora de abrir. `c`: cambios ya calculados (descanso a entreno) sobre los que se aplica.
function moverGym(k, c, g) {
  const L = plan(k), corte = corteF(L), c0 = c || { Q: [], V: [], A: [], m: null }, es = (a, b) => a.id === b.id && a.s === b.s;
  const R = L.filter(x => propioF(x) && x.s < corte && !c0.Q.some(q => es(q, x)) && ['salud', 'ruta', 'aseo', 'comida', 'casa', ...ELASF].includes(x.a)).map(x => { const v = c0.V.find(v => es(v.x, x)); return { x, t: x.t, a: x.a, s: v ? v.s : x.s, e: v ? v.e : x.e }; }).concat(c0.A.map(y => ({ ...y, a: area(y.t) }))).sort((a, b) => a.s - b.s);
  const en = R.find(y => y.a === 'salud'); if (!en) return null; const Q = [...c0.Q], s = horaG(g, k, en.e - en.s).s, e = s + en.e - en.s, N = new Map([[en, [s, e]]]);
  const ir = R.filter(y => y.a === 'ruta' && y.s < en.s).at(-1), al = R.find(y => /^alistarse/.test(sig(y.t)) && y.s < en.s), reg = R.find(y => y.a === 'ruta' && y.s >= en.s), d1 = e - en.e; let ini = s, d2 = d1;
  if (ir) { ini = s - (g.ida ?? ir.e - ir.s); N.set(ir, [ini, s]); } if (al) N.set(al, [ini - al.e + al.s, ini]); if (reg) { const a = reg.s + d1, b = a + (g.vta ?? reg.e - reg.s); N.set(reg, [a, b]); d2 = b - reg.e; }
  const tras = R.filter(y => y.s > en.s && !N.has(y)); for (const y of tras) if (!ELASF.includes(y.a)) { const d = reg && y.s < reg.s ? d1 : d2; N.set(y, [y.s + d, y.e + d]); }
  let f0 = 0, f1 = 0; for (const [y, [, b]] of N) { f0 = Math.max(f0, y.e); f1 = Math.max(f1, b); }
  for (const y of tras) if (ELASF.includes(y.a)) { const a = y.s <= f0 ? f1 : Math.max(y.s, f1); if (y.e - a < 30) { if (y.x) Q.push(y.x); N.set(y, null); } else N.set(y, [a, y.e]); f1 = Math.max(f1, y.e); f0 = Math.max(f0, y.e); }
  const V = [], A = []; for (const y of R) { const n = N.get(y); if (n === null) continue; const [a, b] = n || [y.s, y.e], l = y === en && sig(y.x?.l || '') !== sig(g.n) ? g.n : undefined; if (!y.x) A.push({ t: y.t, s: a, e: b, l: y === en ? g.n : y.l }); else if (y.x.s !== a || y.x.e !== b || l) V.push({ x: y.x, s: a, e: b, ...(l ? { l } : {}) }); }
  return conTrat(k, { Q, V, A, m: c0.m, choca: chocaF(L.filter(x => !x.f && !esTrat(x) && !Q.some(q => es(q, x)) && !R.some(y => y.x && es(y.x, x))), V, A) });
}
// Un entreno que no va: el gimnasio está cerrado a esa hora, ese día abre tarde, o empieza más tarde de lo que le sirve.
function malG(k) {
  const x = entG(k), g = x && gimDe(x.l); if (!g || estado(k, x).v !== null) return null; const h = abreG(g, k); if (!h || x.s >= h[0] && x.e <= h[1]) return null;
  return { k, x, g, por: x.s < h[0] ? `${g.c} abre a las ${T(h[0])}` : `${g.c} cierra a las ${T(h[1])}`, o: opcionesG(k)[0] || null };
}
const malosG = (n = 14) => [...Array(n)].map((_, i) => add(today(), i + 1)).filter(deOutlook).map(malG).filter(Boolean);
// El otro gimnasio del fin de semana, si ahorra bastante viaje: { k, x, g, o, gana }
function mejorG(k) { if (usoG(k) !== 'finde') return null; const x = entG(k), g = x && gimDe(x.l), o = g && opcionesG(k)[0]; if (!o || o.g === g || !viajeG(o.g)) return null; const gana = viajeG(g) - viajeG(o.g); return gana >= 30 ? { k, x, g, o, gana } : null; }
const salG = (o, x = null) => { const s = x ? x.s : o.s, e = x ? x.e : o.e; return `de ${T(s)} a ${T(e)}${o.g.ida ? `, saliendo a las ${T(s - o.g.ida)}` : ''}`; };
// La sugerencia corta de la vista Hoy.
function recoG() {
  if (!gimsP().length) return null; const m = malosG(7)[0]; if (m) return [`${F(m.k, { weekday: 'long' }).replace(/^./, c => c.toUpperCase())}: ${m.por}.${m.o ? ` Mejor ${m.o.g.c}, a las ${T(m.o.s)}` : ''}`, m.k];
  const g = entrenos().g; if (g?.tipo) { const o = opcionesG(g.k)[0]; if (o) return [`Para llegar a su meta, entrene el ${F(g.k, { weekday: 'long' })}: ${o.g.c}, a las ${T(o.s)}`, g.k]; }
  for (let i = 1; i < 7; i++) { const b = mejorG(add(today(), i)); if (b) return [`El ${F(b.k, { weekday: 'long' })}, en ${b.o.g.c} a las ${T(b.o.s)} ahorra ${H(b.gana)} de viaje`, b.k]; }
  for (let i = 0; i < 7; i++) { const k = add(today(), i), x = entG(k), g = x && gimDe(x.l); if (g && (i || x.s > nowM())) return [`Próximo entreno: ${cuandoD(k)}, ${T(x.s)}, en ${g.c}`, k]; }
  return null;
}

// ---------- Lo que se puede decir ----------
const DIASG = [['lunes a viernes|dias de semana|entre semana', [1, 2, 3, 4, 5]], ['sabados? y (?:los )?domingos?|fines? de semana', [6, 0]], ['todos los dias', [0, 1, 2, 3, 4, 5, 6]], ['domingos?', [0]], ['lunes', [1]], ['martes', [2]], ['miercoles', [3]], ['jueves', [4]], ['viernes', [5]], ['sabados?', [6]]];
function intencionG(txt) {
  if (!gimsP().length) return null; const z = limpia(txt), g = gimDe(z), k0 = diaDe(z), k = k0 === today() && !/\bhoy\b/.test(z) && (entG(k0)?.s ?? 480) <= nowM() ? add(k0, 7) : k0, fin = /\bfin(?:es)? de semana\b/.test(z), ent = /\b(?:entren\w*|gym|gyms|gimnasios?)\b/.test(z), preg = /[¿?]/.test(txt) || /^(?:que|cual|cuales|cuando|como|donde|en donde|en que|a que|puedo|dime|muestrame|esta abierto)\b/.test(z);
  // "el gimnasio norte abre a las 8 los domingos", "atiende de 7 a 22 los sábados"
  const ho = !preg && g && z.match(/\b(?:abre|atiende)n?\b.*?\b(?:a|de|desde) ?(?:las? )?(\d{1,2})(?::(\d\d))?(?: (?:am|de la manana))?(?: (?:a|hasta|y cierra a)(?: las?)? (\d{1,2})(?::(\d\d))?(?: (pm|de la noche|de la tarde))?)?/), dg = ho && DIASG.find(([re]) => new RegExp(`\\b(?:${re})\\b`).test(z)); if (ho && dg && +ho[1] < 24) return { q: 'gymH', g, D: dg[1], a: +ho[1] + (+ho[2] || 0) / 60, b: ho[3] ? (x => x < 12 ? x + 12 : x)(+ho[3] + (+ho[4] || 0) / 60) : null };
  if (/\b(?:ejercicios?|rutina|series|repeticiones|pesas)\b/.test(z) || opcEnt(z).length) return null;
  if (/\b(?:abren?|cierran?|atienden?|abiert[oa]s?|cerrad[oa]s?)\b/.test(z) && preg && (g || ent) || /\bhorarios?\b/.test(z) && (g || /\b(?:gyms?|gimnasios?)\b/.test(z)) && !/\b(?:sug\w+|recom\w+|conviene|mejor)\b/.test(z) && !/\bentren/.test(z)) return { q: 'abreG', g, k, fin };
  if (!ent && !g) return null;
  const pide = /\b(?:recomiend\w+|recomendacion\w*|sugier\w+|sugerencias?|sugerir\w*|aconsej\w+|consejos?|conviene|convendria|mejor(?:es)? (?:horarios?|horas?|dias?|gimnasios?|gym)|horarios? (?:de|para|del) (?:mis? |los |el )?(?:entren\w*|gym|gimnasio))\b/.test(z);
  if (pide || /\b(?:donde|en que (?:gym|gimnasio|local)|a (?:que|cual) (?:gym|gimnasio))\b.*\b(?:entren\w*|voy|ir|toca)\b/.test(z) || /^(?:a que hora|cuando|en que horario|que dias?) (?:puedo|deberia|debo|podria) (?:ir a |ir al )?(?:entren|gym|gimn)/.test(z) || /^(?:que|cual) (?:gym|gimnasio)\b/.test(z)) return { q: 'horG', k, fin, prox: /\b(?:proxima semana|semana que viene|otra semana)\b/.test(z) };
  if (g && !preg && !/\bno\b/.test(z) && /\b(?:entren\w*|ire|voy|cambi\w*|pasa\w*|mejor|prefiero|pon\w*|quiero|gym|gimnasio)\b/.test(z) && !/\b(?:llegue|estoy|sali|fui|entrene|ayer)\b/.test(z)) { const d = k || (() => { for (let i = 0; i < 8; i++) { const d = add(today(), i), x = entG(d); if (x && (i || x.s > nowM()) && g.uso.includes(usoG(d))) return d; } return null; })(); if (d && d >= today() && leer(txt).s === null) return { q: 'ponG', g, k: d }; }
  return null;
}
const horarioG = (g, k) => { const h = abreG(g, k); return h ? `de ${T(h[0])} a ${T(h[1])}` : 'horario por confirmar'; }, avisoF = k => feriaG(k) ? 'Es feriado: el horario puede variar, confírmelo antes de ir.' : '';
const filaG = L => `<div class="reac">${L.map(([a, b]) => `<p><b>${E(a)}</b> ${E(b)}</p>`).join('')}</div>`, diaG = k => F(k, { weekday: 'long', day: 'numeric' }), mayG = t => t.replace(/^./, c => c.toUpperCase());
function sugD(k) { // un día: lo agendado, las opciones y lo que queda descartado
  const x = entG(k), g = x && gimDe(x.l), u = usoG(k), O = opcionesG(k), o = O[0], L = [], B = [], m = malG(k), b = mejorG(k), no = tardeG(k), t = tipoD(k);
  if (x) L.push(`${mayG(cuandoD(k))} tiene entreno${g ? ' en ' + g.c : x.l ? ' en ' + x.l : ''}, ${g ? salG({ g }, x) : `de ${T(x.s)} a ${T(x.e)}`}.`); else L.push(`${mayG(cuandoD(k))} no tiene entreno, señor.`);
  if (m) L.push(`Ojo: ${m.por}${o ? `. Le sugiero ${o.g.c}, ${salG(o)}` : ''}.`);
  else if (b) L.push(`Si prefiere menos viaje, en ${b.o.g.c} sería ${salG(b.o)}: ahorra ${H(b.gana)} de camino.`);
  else if (x && u !== 'salida') L.push(g && O.some(o => o.g === g) ? 'Es un buen horario: no le cambiaría nada.' : o ? `Para ese día le sugiero ${o.g.c}, ${salG(o)}.` : '');
  else if (x) L.push('Lo dejo así, porque va con su salida.'); else if (o) L.push(`Si quiere entrenar, le sugiero ${o.g.c}, ${salG(o)}.`);
  const n = x ? 0 : tramo(k, d => d === k || vaEnt(d)); if (n > 3) L.push(`Eso sí, serían ${n} días seguidos: mejor descansar.`);
  if (no.length && u === 'finde') L.push(`${lista3(no.map(q => `${q.g.c} (abre a las ${T(q.h[0])})`))} queda${no.length > 1 ? 'n' : ''} para otro día: muy tarde para usted.`); L.push(avisoF(k));
  if (k > today() && deOutlook(k)) { if (!x && o && t) B.push(['Ponerlo ese día', () => cambiarTipo(k, { ent: true })]); else if (x && u !== 'salida') for (const q of O.filter(q => q.g !== g).slice(0, 2)) B.push([`Cambiar a ${q.g.c}`, () => proponG(k, q.g)]); }
  const V = u === 'salida' ? [] : O; return { L: L.filter(Boolean), B, html: V.length > 1 ? filaG(V.map(o => [o.g.c, `${T(o.s)} a ${T(o.e)}${o.g.ida ? `, sale ${T(o.s - o.g.ida)}` : ''}${o.h ? `. Abre ${T(o.h[0])}` : ''}`])) : '' };
}
function proponG(k, g) {
  const x = entG(k); if (!x) return cambiarTipo(k, { ent: true, g }); if (!conectado() || !deOutlook(k)) return avisar(sinOut(), null, 9000); const h = horaG(g, k, x.e - x.s), c = moverGym(k, null, g); if (!c || !(c.V.length + c.Q.length)) return dice(`Ya está en ${g.c}, señor.`);
  proponerDias(`${mayG(diaG(k))}: ${g.c}`, [{ k, c }], `${mayG(diaG(k))}: entreno en ${g.c}.`, (h.ok ? '' : `<p class="ojo">${E(g.c)} atiende ${E(horarioG(g, k))}: ese día empezaría a las ${T(h.s)}, tarde para usted.</p>`) + (avisoF(k) ? `<p class="ojo">${avisoF(k)}</p>` : ''));
}
Object.assign(HACEX, {
  horG: ({ k, fin, prox }) => {
    if (k && k >= today()) { const r = sugD(k); return dice(r.L, r.B, r.html); }
    const l = prox || wd(today()) === 0 ? lunes(add(today(), prox ? 7 : 1)) : lunes(today()), D = [...Array(7)].map((_, i) => add(l, i)).filter(d => d > today() && (!fin || [0, 6].includes(wd(d)))), en = entrenos(l), L = [], B = [];
    const M1 = D.map(malG).filter(Boolean), be = D.map(mejorG).filter(Boolean)[0], R = D.map(d => { const x = entG(d), g = x && gimDe(x.l); return [mayG(F(d, { weekday: 'short', day: 'numeric' })) + ':', x ? `${T(x.s)} a ${T(x.e)}, ${g ? g.c : x.l || 'sin lugar'}` : fin && opcionesG(d)[0] ? `descanso. Podría ir a ${opcionesG(d).map(o => `${o.g.c} (${T(o.s)})`).join(' o ')}` : 'descanso']; });
    L.push(fin ? 'Así veo su fin de semana, señor.' : `Así le quedaría la semana${l > today() ? ' del ' + F(l, { day: 'numeric', month: 'long' }) : ''}, señor.`);
    for (const m of M1.slice(0, 2)) { L.push(`${mayG(diaG(m.k))}: ${m.por}${m.o ? `. Mejor ${m.o.g.c}, a las ${T(m.o.s)}` : ''}.`); if (m.o) B.push([`${mayG(F(m.k, { weekday: 'long' }))} en ${m.o.g.c}`, () => proponG(m.k, m.o.g)]); }
    if (en.r && !fin) { L.push(`Son ${en.lar} días seguidos de entreno. Le sugiero descansar el ${diaG(en.r.k)}.`); B.push([`Descansar el ${F(en.r.k, { weekday: 'long' })}`, () => cambiarTipo(en.r.k, { ent: false })]); }
    if (en.g?.tipo && !fin) { const o = opcionesG(en.g.k)[0]; L.push(`Para llegar a ${en.meta} entrenos, le sugiero el ${diaG(en.g.k)}${o ? `: ${o.g.c}, ${salG(o)}` : ''}.`); B.push([`Entrenar el ${F(en.g.k, { weekday: 'long' })}`, () => cambiarTipo(en.g.k, { ent: true })]); }
    if (be) { L.push(`El ${diaG(be.k)}, en ${be.o.g.c} ahorra ${H(be.gana)} de viaje: ${salG(be.o)}.`); B.push([`${mayG(F(be.k, { weekday: 'long' }))} en ${be.o.g.c}`, () => proponG(be.k, be.o.g)]); }
    if (L.length === 1) L.push('Los horarios y los gimnasios calzan bien. No le cambiaría nada.'); const f = D.find(d => feriaG(d)); if (f) L.push(`El ${diaG(f)} es feriado: el horario de los gimnasios puede variar.`);
    dice(L, B.slice(0, 3), filaG(R));
  },
  abreG: ({ g, k, fin }) => {
    const L = g ? [g] : gimsP().filter(g => g.h), D = k ? [k] : fin ? [6, 0].map(n => { let d = today(); while (wd(d) !== n) d = add(d, 1); return d; }) : null;
    if (g && !g.h && !cfg().gymH?.[g.id]) return dice([`No tengo el horario de ${g.c}, señor.`, `Si me dice "${g.c} abre a las 6 de lunes a viernes", lo guardo.`]);
    if (D) return dice([g ? `${g.c}, ${D.map(d => `${cuandoD(d)} ${horarioG(g, d)}`).join('; ')}, señor.` : 'Estos son los horarios, señor.', g && D.some(d => !horaG(g, d).ok) ? 'Para usted es tarde: normalmente empieza a las 6.' : '', D.map(avisoF).find(Boolean) || ''], [], g ? '' : filaG(L.flatMap(g => D.map(d => [g.c, `${F(d, { weekday: 'long' })}: ${horarioG(g, d)}`]))));
    const sem = g => { const l = lunes(today()), d = n => horarioG(g, add(l, n)); return `lunes a viernes ${d(0)}; sábado ${d(5)}; domingo ${d(6)}`; }; dice(g ? `${g.c}: ${sem(g)}, señor.` : 'Estos son los horarios de sus gimnasios, señor.', [], g ? '' : filaG(L.map(g => [g.c + ':', sem(g)])));
  },
  gymH: ({ g, D, a, b }) => { conf(y => { const H1 = { ...y.gymH, [g.id]: { ...y.gymH?.[g.id] } }; for (const d of D) H1[g.id][d] = [a, b ?? (cfg().gymH?.[g.id]?.[d] || g.h?.[d] || [0, 22])[1]]; y.gymH = H1; }); dice([`Anotado, señor: ${g.c} abre a las ${T(Math.round(a * 60))}${b ? ` y cierra a las ${T(Math.round(b * 60))}` : ''}, ${lista3(D.map(d => NOM[d]))}.`, 'Lo tomo en cuenta para sugerirle horarios.']); },
  ponG: ({ g, k }) => { const u = usoG(k), h = horaG(g, k), o = opcionesG(k)[0]; if (!h.ok && o) return dice([`${mayG(cuandoD(k))}, ${g.c} atiende ${horarioG(g, k)}, señor: tarde para usted.`, `Le sugiero ${o.g.c}, ${salG(o)}.`], [[`Ir a ${o.g.c}`, () => proponG(k, o.g), 1], [`Igual ir a ${g.c}`, () => proponG(k, g)], ['Dejarlo como está', NO1]]); dice(`Le muestro cómo quedaría ${cuandoD(k)}, señor.${u === 'ofi' && !g.uso.includes('ofi') ? ' Ojo: ese día va a la oficina.' : ''}`); proponG(k, g); }
});
// El gimnasio que ya no usa: el usuario pidió cambiarlo, así que se cambia solo, una vez, con Deshacer. Lo que ya pasó no se toca.
let gymYa = false;
function tocaGym() {
  const M1 = PRIV.gymBaja; if (gymYa || !M1 || !lista() || trayendo() || !Object.keys(S.cal).length || cfg().gymB === M1.id) return; gymYa = true; const re = new RegExp(`\\b(?:${M1.re})\\b`), P1 = [];
  const w = ensayar(pon => { for (const k0 of Object.keys(S.cal)) for (const ev of [...S.cal[k0].ev]) if (ev.k > today() && ev.l && re.test(sig(ev.l))) { const l = usoG(ev.k) === 'ofi' && (cfg().gym || PRIV.gym)?.o || M1.por, v = sacaCal(pon, ev.i); meteCal(pon, { ...v, l }); P1.push(ev.k); } return {}; }).w;
  conf(b => { b.gymB = M1.id; for (const q of ['o', 'c']) if (b.gym?.[q] && re.test(sig(b.gym[q]))) b.gym = { ...b.gym, [q]: PRIV.gym?.[q] || M1.por }; }); if (!P1.length) return; P1.sort();
  callado(() => guardar(w, 'Gimnasio cambiado.')); const g = gimDe(M1.por); enCharla(() => dice([`Listo, señor: cambié ${cuantos(P1.length, 'entreno', 'entrenos')} a ${g?.c || M1.por}, hasta el ${F(P1.at(-1), { day: 'numeric', month: 'long', year: 'numeric' })}. La hora no cambia.`, 'También puede preguntarme "¿dónde me conviene entrenar el sábado?".'], [['Deshacer', () => HACE.deshacer()]]));
}
