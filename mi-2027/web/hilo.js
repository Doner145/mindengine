// El hilo de la conversación: de qué se venía hablando y de qué fechas. Sale de los mensajes guardados, así que no se pierde al recargar ni al cambiar de equipo.
// Con eso se entienden "¿y en febrero?", "¿cuáles son?" o "corrígelos", y las sugerencias de abajo siguen el tema.
const MESH = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre', DURAH = 3 * 36e5;
const iniMesH = k => k.slice(0, 8) + '01', finMesH = k => add(iniMesH(add(iniMesH(k), 32)), -1), nMesH = t => ({ setiembre: 8 })[t] ?? MESH.replace('p?', 'p').split('|').indexOf(t);
const mesH = (n, y) => { const h = today(), a = `${y || +h.slice(0, 4) + (n < +h.slice(5, 7) - 1 ? 1 : 0)}-${String(n + 1).padStart(2, '0')}-01`, t = F(a, { month: 'long' }).toLowerCase() + (a.slice(0, 4) !== h.slice(0, 4) || y ? ' de ' + a.slice(0, 4) : ''); return { a, b: finMesH(a), n: t, en: 'en ' + t, u: 'mes' }; };
// "todo enero de 2027", "la próxima semana", "del 5 al 12 de enero", "el sábado". Devuelve { a, b, n, en, u } o null.
function periodoH(z) {
  const h = today(), l = lunes(h), r = (a, b, n, u, en = n) => ({ a, b, n, en, u }), fe = t => leer('x ' + t).k; let m;
  // "los próximos cuatro viernes", "esas cuatro semanas" (las de la última respuesta, o las próximas 4)
  if ((m = z.match(/\b(?:(?:(\d+|dos|tres|cuatro|cinco|seis) )?(?:proximos|siguientes) (?:(\d+|dos|tres|cuatro|cinco|seis) )?|(?:estos|esos|todos los|los) (?:(\d+|dos|tres|cuatro|cinco|seis) )(?:proximos |siguientes )?)(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/))) { const q = m[1] || m[2] || m[3], n = Math.min(26, +q || NUM[q] || 4), d = NOM.findIndex(x => sig(x) === m[4] || sig(x) + 's' === m[4]); let a = h; while (wd(a) !== d) a = add(a, 1); const t = `los próximos ${n} ${/s$/.test(NOM[d]) ? NOM[d] : NOM[d] + 's'}`; return { ...r(a, add(a, 7 * (n - 1)), t, 'rango', 'en ' + t), wd: d }; }
  if (m = z.match(/\b(?:es[oa]s|est[oa]s|dich[oa]s|las mismas) (?:(\d+|dos|tres|cuatro|cinco|seis) )?(?:proxim[oa]s |siguientes )?(semanas|dias|fechas)\b/)) { const s = CH.antes?.per; if (!m[1] && s && s.u !== 'dia' && s.b >= h) return s; const n = +m[1] || NUM[m[1]] || (m[2] === 'dias' ? 7 : 4), t = m[2] === 'dias' ? `los próximos ${n} días` : `las próximas ${n} semanas`; return r(h, add(h, n * (m[2] === 'dias' ? 1 : 7) - 1), t, 'rango', 'en ' + t); }
  if (m = z.match(/\b(\d+|dos|tres|cuatro|cinco|seis) (?:proximas |siguientes )?semanas(?: siguientes| proximas| que vienen)\b|\b(\d+|dos|tres|cuatro|cinco|seis) (?:proximas|siguientes) semanas\b/)) { const n = +(m[1] || m[2]) || NUM[m[1] || m[2]], t = `las próximas ${n} semanas`; return r(h, add(h, n * 7 - 1), t, 'rango', 'en ' + t); }
  if (m = z.match(new RegExp(`\\bdel? (\\d{1,2})(?: de (${MESH}))? (?:al?|hasta el) (\\d{1,2}) de (${MESH})\\b`))) { const b = fe(`${m[3]} de ${m[4]}`), a = m[2] ? fe(`${m[1]} de ${m[2]}`) : b && b.slice(0, 8) + m[1].padStart(2, '0'); if (a && b && a <= b) { const t = `del ${m[1]}${m[2] ? ' de ' + m[2] : ''} al ${m[3]} de ${m[4]}`; return r(a, b, t, 'rango'); } }
  if (m = z.match(new RegExp(`\\b(primera|segunda) (?:quincena|mitad) de (${MESH})\\b`))) { const q = mesH(nMesH(m[2])), d = q.a.slice(0, 8), una = m[1] === 'primera'; return r(una ? q.a : d + '16', una ? d + '15' : q.b, `la ${m[1]} quincena de ${q.n}`, 'rango', `en la ${m[1]} quincena de ${q.n}`); }
  if (m = z.match(new RegExp(`\\bsemana del? (?:lunes )?(\\d{1,2}) de (${MESH})\\b`))) { const a = lunes(fe(`${m[1]} de ${m[2]}`)); return r(a, add(a, 6), `la semana del ${F(a, { day: 'numeric', month: 'long' }).toLowerCase()}`, 'semana'); }
  if (m = z.match(new RegExp(`(\\d{1,2} de )?\\b(${MESH})\\b(?: (?:de |del )?(?:ano )?(20\\d\\d))?`))) { if (!m[1]) return mesH(nMesH(m[2]), m[3] && +m[3]); }
  if (/\b(?:proximo|otro|siguiente) mes\b|\bmes (?:que viene|siguiente|entrante)\b/.test(z)) { const q = add(finMesH(h), 1); return mesH(+q.slice(5, 7) - 1, +q.slice(0, 4)); }
  if (/\bmes (?:pasado|anterior)\b/.test(z)) { const q = add(iniMesH(h), -1); return r(iniMesH(q), q, 'el mes pasado', 'mes'); } if (/\b(?:este|todo el|el|del) mes\b/.test(z)) return r(iniMesH(h), finMesH(h), 'este mes', 'mes');
  if (/\bfin(?:es)? de semana\b|\bfinde\b/.test(z)) { const a = add(l, /\b(?:proximo|otro|siguiente|que viene)\b/.test(z) ? 12 : 5); return r(a, add(a, 1), 'el fin de semana', 'finde'); }
  if (/\b(?:proxima|otra|siguiente) semana\b|\bsemana (?:que viene|siguiente|entrante)\b/.test(z)) return r(add(l, 7), add(l, 13), 'la próxima semana', 'semana'); if (/\bsemana (?:pasada|anterior)\b/.test(z)) return r(add(l, -7), add(l, -1), 'la semana pasada', 'semana'); if (/\b(?:esta|toda la|la|de la) semana\b/.test(z)) return r(l, add(l, 6), 'esta semana', 'semana');
  if (m = z.match(/\b(?:proxim[oa]s|siguientes) (\d+|dos|tres|cuatro|cinco|seis) (dias|semanas|meses)\b/)) { const n = +m[1] || NUM[m[1]] || 2, d = n * ({ dias: 1, semanas: 7, meses: 30 })[m[2]], t = `los próximos ${n} ${m[2]}`.replace(/los (próxim)os (\d+ semanas)/, 'las $1as $2'); return r(h, add(h, d - 1), t, 'rango', 'en ' + t); }
  if ((m = z.match(/\b(20\d\d)\b/)) || /\b(?:este|todo el|el) ano\b/.test(z)) { const y = m ? m[1] : h.slice(0, 4); return r(y + '-01-01', y + '-12-31', 'todo ' + y, 'ano', 'en ' + y); }
  const k = diaDe(z); return k ? r(k, k, cuandoD(k).replace(/^el /, ''), 'dia', cuandoD(k)) : null;
}
const sigueP = p => { if (!p) return null; const k = add(p.b, 1), t = p.b < today(); if (t) return null; return p.u === 'mes' ? mesH(+k.slice(5, 7) - 1, k.slice(0, 4) === today().slice(0, 4) ? 0 : +k.slice(0, 4)) : p.u === 'semana' && k === add(lunes(today()), 7) ? { a: k, b: add(k, 6), n: 'la próxima semana', en: 'la próxima semana', u: 'semana' } : p.u === 'dia' ? { a: k, b: k, n: cuandoD(k).replace(/^el /, ''), en: cuandoD(k), u: 'dia' } : null; };

// ---------- De qué se habla ----------
// "¿Hay algún evento importante, como un cumpleaños o algo?": fechas marcadas y lo que se sale de la rutina
const IMPORTAH = /\b(?:eventos?|fechas?|compromisos?|cosas?|algo|dias?|citas?)\b(?: \w+){0,3} (?:importantes?|especial(?:es)?|relevantes?|destacad\w+)\b|\b(?:algun |que )?eventos?\b.*\b(?:cumple\w*|feriados?)\b|\b(?:cumple\w*|feriados?)\b.*\b(?:eventos?|o algo|citas?)\b/;
const TEMASH = [
  ['cruces', /\b(?:cruces?|choques?|conflictos?|se (?:me )?(?:cruza|choca|superpone)\w*|empalm\w+|traslap\w+)\b|\b(?:correcci\w+|errores?|problemas?|fallas?|inconsistencias?)\b.*\b(?:horario|agenda|calendario)\b/, 'los cruces de horario'],
  ['cambios', /\b(?:cambios?|cambiaste|has cambiado|moviste|modificaste|modificaciones)\b/, 'los cambios de su horario'], ['gasto', /\b(?:gast\w+|presupuesto|ahorr\w+|invert\w+|inversion\w*|finanzas|dinero|plata)\b/, 'su dinero'],
  ['libro', /\b(?:libros?|lectura|leer|lei|paginas?)\b/, 'su lectura'], ['humor', /\b(?:chistes?|bromas?|anecdotas?|frases?)\b/, ''], ['sueno', /\b(?:dormi\w*|duermo|sueno|acost\w+|despert\w+)\b/, 'su sueño'],
  ['clima', /\b(?:clima|lluvia|llov\w+|llueve|temperatura|bloqueador|uv|radiacion|abrigo|paraguas|sol)\b/, 'el clima'], ['animo', /\b(?:cansad\w+|agotad\w+|estres\w*|triste|ansios\w+|animo|energia|abrumad\w+|motivacion|flojera)\b/, 'cómo se siente'],
  ['viaje', /\b(?:tren|trafico|demora\w*|tardar\w*|regres\w+ a casa|llego a|llegar\w* a|trayecto|viaje)\b/, 'su viaje'], ['salidas', null, ''], ['entreno', /\b(?:entren\w*|gym|gimnasios?|rutina|ejercicios?|cardio|piernas?)\b/, 'sus entrenos'],
  ['oficina', /\b(?:oficina|presencial\w*|virtual(?:es)?)\b/, 'sus días de oficina'], ['importa', { test: z => IMPORTAH.test(z) }, 'lo importante'], ['fechas', /\b(?:feriados?|cumpleanos|festivos?)\b/, 'los feriados y cumpleaños'], ['bloque', null, ''],
  ['libre', /\b(?:libres?|huecos?|vacios?|espacios?|disponib\w+|desocupad\w+)\b/, 'su tiempo libre'], ['agenda', /\b(?:tengo|toca|viene|pendientes?|prioridad\w*|agenda|horario|calendario|actividades|eventos|planes|mi dia|mi semana|productiv\w+|recomiendas|como voy|que hago|que sigue)\b/, 'su agenda']];
const PERH = ['cruces', 'cambios', 'salidas', 'entreno', 'oficina', 'importa', 'fechas', 'libre', 'agenda'], nTemaH = s => (s.id === 'salidas' ? 'sus salidas con ' + PRIV.salida : s.id === 'bloque' ? s.t : (TEMASH.find(t => t[0] === s.id) || [])[2] || '') + (s.per && PERH.includes(s.id) && s.per.u !== 'cerca' ? ` ${s.per.u === 'dia' ? `(${s.per.n})` : /^(?:los|las|la|el|este|esta|del) /.test(s.per.n) ? `(${s.per.n})` : 'de ' + s.per.n}` : '');
function temaH(z) {
  for (const [id, re] of TEMASH) {
    if (id === 'salidas') { if (PRIV.salida && new RegExp(`\\b(?:${sig(PRIV.salida)}|novia|pareja)\\b`).test(z)) return { id }; continue; }
    if (id === 'bloque') { const R = raices(z), x = R.length && plan(today()).filter(x => !x.f).map(x => [x, raices(x.t)]).filter(([, Q]) => Q.length && Q.every(q => R.includes(q))).sort((a, b) => b[1].length - a[1].length)[0]; if (x) return { id, t: nomb(x[0]) }; continue; }
    if (re.test(z)) return { id };
  } return null;
}
const RELLH = new RegExp(`^(?:y|e|o|pero|entonces|ahora|tambien|que|tal|hay|habra|de|del|en|para|por|a|al|el|la|los|las|lo|todo|toda|todos|todas|mes|meses|ano|semanas?|quincena|mitad|primera|segunda|fin|finde|dias?|complet[oa]|enter[oa]|mism[oa]|resto|proxim[oa]s?|siguientes?|otr[oa]|viene|entrante|pasad[oa]|anterior|hoy|ayer|manana|este|esta|hasta|desde|lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|${MESH}|\\d{1,4}|dos|tres|cuatro|cinco|seis|dime|muestrame|revisa|revisar|ver|mira|analiza|como|cuantos|cuantas|seria|sobre|solo)$`);
const eligeH = z => !!z && z.split(' ').every(w => RELLH.test(w)), preguntaH = (l, z) => /[¿?]/.test(l) || /^(?:y )?(?:que|cual|cuales|cuant\w+|cuando|como|hay|tengo|tendre|dime|muestra\w*|revisa\w*|ver|analiza\w*|busca\w*|lista\w*|dame|resumen|donde|existen?|habra)\b/.test(z);
const limH = l => limpia(sinRodeo(l.replace(/^\s*(?:(?:oye|hola|ok|bueno)[\s,]+)?jarvis\b[\s,:.]*/i, '')));
// Lo que queda en la memoria después de cada mensaje: { id, per, l, v }
// "¿Y el 14?": del mes del que hablaban
const diaN1 = (z, st) => { const m = st && z.match(/^(?:y )?(?:para |que hay |que tengo )?el (?:dia )?(\d{1,2})$/); if (!m || +m[1] < 1 || +m[1] > 31) return null; let a = (st.per?.a > today() ? st.per.a : today()).slice(0, 8) + m[1].padStart(2, '0'); if (a < today()) a = add(finMesH(a), +m[1]); return +a.slice(8) === +m[1] && K(P(a)) === a ? { a, b: a, n: cuandoD(a).replace(/^el /, ''), en: cuandoD(a), u: 'dia' } : null; };
function avanzaH(st, l, v = Date.now()) {
  const z = limH(l); if (!z || SIH.test(z)) return st && { ...st, v }; const per = periodoH(z) || diaN1(z, st), t = temaH(z), f = eligeH(z) || /^y /.test(z) && per && (!t || t.id === 'agenda');
  if (st && per && f) return { ...st, per, v, n: 0 }; if (st && refH(z)) return { ...st, v, n: 0 };
  if (t) return { ...t, l, v, n: 0, per: per || (st?.id === t.id && v - st.v < 6e5 ? st.per : null) };
  return st && (st.n || 0) < 1 && !per ? { ...st, v, n: (st.n || 0) + 1 } : null;
}
const SIH = /^(?:si|no|ok|okay|dale|claro|ya|listo|gracias|perfecto|esta bien|asi|hazlo|genial|bien)(?: .{0,12})?$/, refH = z => /^(?:y )?(?:cuales(?: son| hay)?|cuantos(?: son| hay)?|(?:muestra|dime|lista|ensena|detalla|corrig\w|arregla|solucion\w|resuelv\w)\w*(?: (?:todos|todas|esos|eso|los demas|el primero))?|(?:el |la |los |las )?(?:primer[oa]|segund[oa]|tercer[oa]|cuart[oa]|ultim[oa]|menores|leves|demas))$|^(?:y )?(?:cuales|dime|muestrame|ver|lista(?:me)?)\b.*\b(?:menores|leves|coincidencias)\b/.test(z);
function estH() {
  const h = Date.now(); if (CH.hilo !== undefined) return CH.hilo && h - CH.hilo.v < DURAH ? CH.hilo : null; if (!lista()) return null;
  let s = null; const d = +memoria.lee('hiloD') || 0; for (const m of pasadas().slice(-60)) { if (m.v < d || h - m.v > DURAH) continue; if (m.y) s = avanzaH(s, m.y, m.v); else if (m.e && s) s.v = m.v; }
  try { const t = JSON.parse(memoria.lee('tema') || 'null'); if (!CH.tema && t && h - t.v < DURAH && t.v > d) CH.tema = { k: t.k, x: { t: t.t } }; } catch { /* sin memoria del bloque */ }
  return CH.hilo = s;
}
// Antes de responder se anota el tema: así las sugerencias de abajo ya salen con el nuevo.
const abreH = l => { CH.antes = estH(); CH.hilo = avanzaH(CH.antes, l); }, cierraH = () => { if (CH.tema?.x?.t) memoria.pon('tema', JSON.stringify({ k: CH.tema.k, t: CH.tema.x.t, v: Date.now() })); };
const olvidaHilo = () => { CH.hilo = CH.antes = null; CH.tema = CH.cru = CH.cruD = CH.slot = null; memoria.pon('hiloD', Date.now()); memoria.pon('tema', ''); };

// ---------- Responder por fechas ----------
const mayH = t => t.replace(/^./, c => c.toUpperCase()), CERCAH = () => ({ a: today(), b: add(today(), 6), n: 'los próximos 7 días', en: 'en los próximos 7 días', u: 'cerca' }), diasDe = p => entreDias(p.a > today() ? p.a : today(), p.b).filter(k => p.wd === undefined || wd(k) === p.wd), pasoH = p => p.b < today();
// "2, 9 y 16 de enero y 6 de febrero"
const fechasH = L => { const G = new Map(); for (const k of [...new Set(L)]) { const m = k.slice(0, 7); G.set(m, [...G.get(m) || [], +k.slice(8)]); } return lista3([...G].map(([m, D]) => `${lista3(D)} de ${F(m + '-01', { month: 'long' }).toLowerCase()}`)); }, cortaF = L => L.length > 6 ? `${L.length} días, del ${F(L[0], { day: 'numeric', month: 'long' }).toLowerCase()} al ${F(L.at(-1), { day: 'numeric', month: 'long' }).toLowerCase()}` : fechasH(L);
const juntaC = C => { const G = new Map(); for (const c of C) { const p = parCruce(c.a, c.b), g = G.get(p) || { t: `${nomb(c.a)} con ${nomb(c.b)}`, D: [] }; g.D.push(c.k); G.set(p, g); } return [...G.values()].sort((a, b) => b.D.length - a.D.length); }, ulH = (L, n = 8) => L.length ? `<ul>${L.slice(0, n).map(t => `<li>${E(t)}</li>`).join('')}${L.length > n ? `<li>Y ${L.length - n} más.</li>` : ''}</ul>` : '';
const listaC = C => ulH(juntaC(C).map(g => `${g.t}: ${cortaF(g.D)}`));
const buscaC = p => { const D = diasDe(p), C = D.flatMap(k => cruces(k, 1)).filter(c => !esTrat(c.a) && !esTrat(c.b)); // el tratamiento va a la vez a propósito
  CH.cruD = D; return CH.cru = { p, D, I: C.filter(c => c.v > 1), M: C.filter(c => c.v < 2) }; };
const CORTAH = { proyectos: 1, influ: 1, comida: 1, aseo: 1, casa: 1, ruta: 1, salud: 1, trabajo: 1 };
const POR = {
  cruces: p => {
    if (pasoH(p)) return dice(['Eso ya pasó, señor.', 'Los cruces los reviso de hoy en adelante.']); const { D, I, M } = buscaC(p), g = juntaC(I).length;
    if (!I.length) return dice([`${mayH(p.en)} no veo cruces importantes, señor. Revisé ${cuantos(D.length, 'día', 'días')}.`, M.length ? `Solo ${cuantos(M.length, 'coincidencia menor', 'coincidencias menores')}, como comer en el camino:` : ''], [], listaC(M));
    dice([`${mayH(p.en)} veo ${cuantos(I.length, 'cruce importante', 'cruces importantes')}, señor${g < I.length ? `, de ${cuantos(g, 'tipo', 'tipos')}` : ''}.`, M.length ? `Aparte hay ${cuantos(M.length, 'coincidencia menor', 'coincidencias menores')}.` : ''], [['Corregir el primero', () => diceCruce(I[0], I.length), 1], ...M.length ? [['Ver las menores', () => dice('Estas son las menores, señor. No hace falta corregirlas.', [], listaC(M))]] : [], ['Dejarlos así', NO1]], listaC(I));
  },
  cambios: p => {
    const fut = p.a > today(), toca = x => (x.D || []).some(z => [z.dia, z.a?.k, z.d?.k, z.a?.date, z.d?.date].some(k => k >= p.a && k <= p.b)), hecho = x => (k => k >= p.a && k <= p.b)(K(new Date(x.v))), L = Object.values(S.cambios).filter(x => !x.x && (fut ? toca(x) : hecho(x))).sort((a, b) => b.v - a.v);
    if (!L.length) return dice([fut ? `No tengo cambios anotados para ${p.n.replace(/^en /, '')}, señor.` : `No hice cambios ${p.en}, señor.`]); const ms = fut && p.u !== 'ano' ? [...new Set([p.a, p.b].map(k => F(k, { month: 'long' })))] : null, R = L.flatMap(x => { const r = x.r.filter(t => !ms || ms.some(m => t.toLowerCase().includes(' de ' + m.toLowerCase()))); return (r.length ? r : x.r.slice(0, 1)).slice(0, 4); });
    dice([fut ? `Para ${p.n} tengo anotados ${cuantos(L.length, 'cambio', 'cambios')}, señor.` : `${mayH(p.en)} se ${L.length === 1 ? 'hizo 1 cambio' : `hicieron ${L.length} cambios`}, señor.`, 'El detalle completo está arriba, en "Cambios del horario".'], [['Ver todos los cambios', () => A.habP({ n: 'c' })]], ulH(R));
  },
  entreno: p => {
    const ya = pasoH(p), D = ya ? entreDias(p.a, p.b) : diasDe(p), L = D.flatMap(k => { const x = plan(k).find(x => !x.f && x.a === 'salud'); return x && (!ya || estado(k, x).v === 1) ? [{ k, x }] : []; });
    if (D.length === 1) return dice(L.length ? `${mayH(cuandoD(D[0]))} entrena de ${T(L[0].x.s)} a ${T(L[0].x.e)}${L[0].x.l ? ', en ' + L[0].x.l : ''}, señor.` : `${mayH(cuandoD(D[0]))} descansa, señor: no tiene entreno.`); if (!L.length) return dice(`${mayH(p.en)} ${ya ? 'no consta ningún entreno confirmado' : 'no tiene entrenos agendados'}, señor.`);
    const G = new Map(); for (const { k, x } of L) { const l = x.l || 'Sin lugar anotado'; G.set(l, [...G.get(l) || [], k]); } const de = D.filter(k => !L.some(x => x.k === k));
    dice([`${mayH(p.en)} ${ya ? 'entrenó' : 'tiene'} ${cuantos(L.length, 'entreno', 'entrenos')}, señor${D.length > 13 ? `: unos ${Math.round(L.length / D.length * 7)} por semana` : ''}.`, de.length ? `Descansa ${de.length > 6 ? de.length + ' días' : 'el ' + fechasH(de)}.` : 'No tiene ningún día de descanso.'], [], ulH([...G].map(([l, K1]) => `${l}: ${cuantos(K1.length, 'día', 'días')}`)));
  },
  salidas: p => { const n = sig(PRIV.salida || 'x'), L = (pasoH(p) ? entreDias(p.a, p.b) : diasDe(p)).flatMap(k => plan(k).filter(x => !x.f && (x.a === 'salida' || new RegExp(`\\b${n}\\b`).test(sig(x.t)))).map(x => ({ k, x }))), D = [...new Set(L.map(x => x.k))]; dice(L.length ? [`${mayH(p.en)} tiene ${cuantos(D.length, 'día', 'días')} con ${PRIV.salida}, señor.`] : `${mayH(p.en)} no tiene salidas con ${PRIV.salida}, señor.`, [], ulH(D.map(k => `${mayH(F(k, { weekday: 'long', day: 'numeric', month: 'short' }).toLowerCase())}: ${L.filter(z => z.k === k).map(z => `${nomb(z.x)}, ${T(z.x.s)} a ${T(z.x.e)}`).join('; ')}`))); },
  oficina: p => { const D = diasDe(p), O = D.filter(k => tipoD(k)?.ofi), V = D.filter(k => tipoD(k) && !tipoD(k).finde && !tipoD(k).ofi); if (D.length === 1) return dice(`${mayH(cuandoD(D[0]))} ${O.length ? 'va a la oficina' : V.length ? 'trabaja desde casa' : 'no trabaja'}, señor.`); dice(O.length ? [`${mayH(p.en)} va ${cuantos(O.length, 'día', 'días')} a la oficina, señor: ${O.length > 14 ? cortaF(O) : 'el ' + fechasH(O)}.`, V.length ? `Trabaja desde casa ${cuantos(V.length, 'día', 'días')}.` : ''] : `${mayH(p.en)} no tiene días de oficina, señor.`); },
  fechas: p => { const M1 = new Map(), u = sig(CH.L.findLast(m => m.yo)?.yo || ''), so = /cumple/.test(u) === /feriad|festiv/.test(u) ? null : /cumple/.test(u) ? x => /cumple/.test(sig(x.t)) : x => x.fer || /feriad/.test(sig(x.t)); for (const k of diasDe(p)) for (const x of fechas(k)) if ((!so || so(x)) && !M1.has(sig(x.t))) M1.set(sig(x.t), [k, x.t.trim()]); const L = [...M1.values()]; dice(L.length ? `${mayH(p.en)} tiene ${cuantos(L.length, 'fecha marcada', 'fechas marcadas')}, señor.` : `${mayH(p.en)} no tiene feriados ni cumpleaños anotados, señor.`, [], ulH(L.map(([k, t]) => `${mayH(F(k, { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase())}: ${t}`))); },
  importa: p => {
    if (pasoH(p)) return dice('Eso ya pasó, señor.'); const D = diasDe(p), veces = new Map(), n1 = PRIV.salida && sig(PRIV.salida), O = [], vis = new Set(); let sal = [];
    for (const k of entreDias(p.a > today() ? p.a : today(), add(p.b, Math.max(0, 27 - Math.round((P(p.b) - P(p.a)) / 864e5))))) for (const x of new Set(plan(k).filter(x => !x.f).map(x => sig(x.t)))) veces.set(x, (veces.get(x) || 0) + 1);
    for (const k of D) { for (const x of fechas(k)) if (!vis.has(sig(x.t))) { vis.add(sig(x.t)); O.push([k, -1, x.t.trim()]); } for (const x of plan(k)) { if (x.f || esTrat(x)) continue; if (n1 && (x.a === 'salida' || sig(x.t).split(' ').includes(n1))) { sal.push(k); continue; } if (!CORTAH[x.a] && veces.get(sig(x.t)) <= 2) O.push([k, x.s, nomb(x)]); } }
    sal = [...new Set(sal)]; const G = new Map(); for (const [k, s, t] of O) G.set(k, [...G.get(k) || [], t + (s < 0 ? '' : ', a las ' + T(s))]); const L = [...G].map(([k, Q]) => `${mayH(F(k, { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase().replace(',', ''))}: ${lista3(Q)}`), cu = O.some(o => /cumple/.test(sig(o[2])));
    dice(L.length ? [`${mayH(p.en)} tiene ${cuantos(O.length, 'cosa importante', 'cosas importantes')}, señor${L.length < 4 ? '.' : ':'}`, L.length < 4 ? L.join('. ') + '.' : '', sal.length ? `Además, ${cuantos(sal.length, 'día', 'días')} con ${PRIV.salida}.` : '', cu ? '' : 'Ningún cumpleaños.'] : [`${mayH(p.en)} no veo cumpleaños, feriados ni citas, señor.`, sal.length ? `Solo su rutina y ${cuantos(sal.length, 'día', 'días')} con ${PRIV.salida}.` : 'Solo su rutina.'], [], L.length < 4 ? '' : ulH(L, 20));
  },
  libre: p => {
    const L = diasDe(p).flatMap(k => gaps(plan(k).filter(x => !x.f), Math.max(420, k === today() ? nowM() : 0), 1320).filter(g => g[1] - g[0] >= 45).map(g => ({ k, g, n: g[1] - g[0] }))), t = L.reduce((s, x) => s + x.n, 0), Q = [...L].sort((a, b) => b.n - a.n || (a.k < b.k ? -1 : 1)).slice(0, 6).sort((a, b) => a.k < b.k ? -1 : 1);
    dice(L.length ? [`${mayH(p.en)} le quedan ${H(t)} libres, señor, en ratos de 45 minutos o más.`, 'Los más amplios:'] : `${mayH(p.en)} no veo ratos libres de 45 minutos o más, señor.`, [], ulH(Q.map(x => `${mayH(F(x.k, { weekday: 'long', day: 'numeric', month: 'short' }).toLowerCase())}: ${T(x.g[0])} a ${T(x.g[1])}`)));
  },
  agenda: p => {
    if (pasoH(p)) return dice(['Eso ya pasó, señor.', 'Si quiere saber cómo le fue, pregúnteme "¿cómo me fue este mes?".']); const D = diasDe(p), Pl = D.map(k => [k, plan(k)]), V = new Map(), fe = new Map(), n1 = PRIV.salida && sig(PRIV.salida); let ent = 0, sal = 0, ofi = 0, vir = 0;
    for (const [k, L] of Pl) { const t = tipoD(k); if (t?.ofi) ofi++; else if (t && !t.finde) vir++; if (L.some(x => !x.f && x.a === 'salud')) ent++; if (n1 && L.some(x => !x.f && (x.a === 'salida' || sig(x.t).split(' ').includes(n1)))) sal++; for (const x of fechas(k)) if (!fe.has(sig(x.t))) fe.set(sig(x.t), `${x.t.trim()} (${F(k, { day: 'numeric', month: 'short' }).toLowerCase().replace(/\.$/, '')})`); for (const x of L) if (!x.f && !CORTAH[x.a] && !esTrat(x) && x.a !== 'salida') { const q = V.get(sig(x.t)) || { t: nomb(x), D: [], s: x.s }; q.D.push(k); V.set(sig(x.t), q); } }
    const uno = [...V.values()].filter(q => q.D.length <= Math.max(2, D.length / 12)).sort((a, b) => a.D[0] < b.D[0] ? -1 : 1);
    dice([`${mayH(p.en)}, señor, esto es lo principal:`, uno.length ? '' : 'Fuera de su rutina no veo citas ni eventos sueltos.'], [], ulH([ofi + vir ? `Trabajo: ${lista3([ofi && cuantos(ofi, 'día de oficina', 'días de oficina'), vir && cuantos(vir, 'día desde casa', 'días desde casa')].filter(Boolean))}` : '', ent ? `Entrenos: ${ent}` : '', sal ? `Con ${PRIV.salida}: ${cuantos(sal, 'día', 'días')}` : '', fe.size ? `Fechas: ${lista3([...fe.values()].slice(0, 5))}` : '', ...uno.slice(0, 5).map(q => `${q.t}: ${cortaF(q.D)}, a las ${T(q.s)}`)].filter(Boolean)));
  }
};
const hacePor = (id, p) => { if (CH.hilo?.id === id) CH.hilo.per = p; else CH.hilo = { id, per: p, l: '', v: Date.now(), n: 0 }; CH.pide = null; POR[id](p); return true; };

// ---------- Entender lo que depende de lo anterior ----------
function hiloResponde(l) {
  const z = limH(l), st = CH.antes, p1 = diaN1(z, st), p = periodoH(z) || p1, t = temaH(z), preg = preguntaH(l, z); let m;
  // Le estaba ofreciendo un rato libre y pregunta qué poner
  if (CH.slot && CH.pregunta && /^(?:y )?(?:que|cuales?|como que)\b.*\b(?:actividad\w*|cosas?|puedo|puede|pongo|pondrias|recomiendas|sugieres|hago|colocar|opciones)\b|^(?:no se|sugiereme|recomiendame|dame ideas|lo que sea)\b/.test(z)) { const f = CH.pregunta, L = ideasH(CH.slot); dice([`Para ese rato, ${cuandoD(CH.slot.k)} a las ${T(CH.slot.s)}, le sugiero, señor:`, 'También puede decirme otra cosa.'], L.map(t => [t, () => { CH.pregunta = null; f(t); }])); CH.pregunta = f; return true; }
  if (CH.pregunta && !preg) return false;
  if (!CH.L.some(m => m.b?.length && m.ya === undefined && m.b.some(b => b[2])) && !CH.pide && /^(?:si|dale|hazlo|si por favor|adelante|ok|de acuerdo)$/.test(z)) { const Q = pasadas().slice(-4), u = Q.at(-1), y = Q.findLast(m => m.y); if (u?.j && !u.e && y && Date.now() - u.v < 18e5 && /\?$/.test(u.j.find(t => /\?$/.test(t)) || '') && !CH.L.some(m => m.L)) { dice('Retomo lo que quedó pendiente, señor. Confírmelo, por favor.'); responde(y.y); return true; } }
  // La memoria: de qué hablamos y qué dijo
  if (/^(?:y )?(?:de que (?:estabamos|veniamos|estamos|hablabamos) ?(?:hablando|conversando)?|en que (?:estabamos|quedamos|nos quedamos)|por donde ibamos|que te (?:pregunte|dije|pedi|consulte)(?: antes| hace (?:un )?rato| recien| hoy)?|que (?:hablamos|conversamos)(?: antes| hoy)?|(?:te acuerdas|recuerdas)(?: de)? (?:lo que|que) (?:hablamos|te dije|te pregunte|conversamos|estabamos hablando)(?: antes| hoy)?)$/.test(z)) return recuentoH(st);
  if (m = z.match(/^(?:(?:te )?(?:acuerdas|recuerdas)|que me (?:dijiste|respondiste|recomendaste|comentaste)|que (?:hablamos|conversamos|te (?:dije|pregunte|conte|pedi)))(?: (?:de|del|sobre|acerca|cuando|lo|que|te|dije|hablamos|pregunte|conte|la|el|los|las|mi|mis))+ (.+)$/)) { if (buscaRec(l).length) return false; const r = buscaH(m[1]); if (r) return r(); if (/^que (?:me|te|hablamos)/.test(z)) { dice(['No encuentro que hayamos hablado de eso, señor.', 'Guardo las conversaciones de los últimos 4 meses.']); return true; } }
  // "¿cuáles son?", "corrígelos", "el segundo"
  if (st?.id === 'cruces' && refH(z)) {
    const c = CH.cru || buscaC(st.per || CERCAH()), i = /segund/.test(z) ? 1 : /tercer/.test(z) ? 2 : /cuart/.test(z) ? 3 : /ultim/.test(z) ? c.I.length - 1 : 0;
    if (/menores|leves|coincidencias|demas/.test(z)) { dice(c.M.length ? [`${cuantos(c.M.length, 'coincidencia menor', 'coincidencias menores')} ${c.p.en}, señor.`, 'Son cosas que se pueden hacer a la vez, así que no hace falta corregirlas.'] : `No hay coincidencias menores ${c.p.en}, señor.`, [], listaC(c.M)); return true; }
    if (/^(?:y )?(?:corrig|arregl|soluci|resuelv|(?:el |la )?(?:primer|segund|tercer|cuart|ultim))/.test(z)) { const x = c.I[i] && cruces(c.I[i].k).find(y => parCruce(y.a, y.b) === parCruce(c.I[i].a, c.I[i].b)); if (x) diceCruce(x, 1); else { const Q = buscaC(c.p).I; Q.length ? diceCruce(Q[0], Q.length) : dice(`Ya no quedan cruces importantes ${c.p.en}, señor.`); } return true; }
    dice(c.I.length ? `${mayH(c.p.en)}, señor: ${cuantos(c.I.length, 'cruce importante', 'cruces importantes')}.` : c.M.length ? `Importantes, ninguno, señor. Estas son las ${c.M.length} menores:` : `No hay ninguno ${c.p.en}, señor.`, c.I.length ? [['Corregir el primero', () => diceCruce(c.I[0], c.I.length), 1], ['Dejarlos así', NO1]] : [], listaC(c.I.length ? c.I : c.M)); return true;
  }
  if (st && PERH.includes(st.id) && st.per && POR[st.id] && refH(z) && !/corrig|arregl/.test(z)) return hacePor(st.id, st.per);
  // "¿Y de todo enero?": la misma pregunta con otras fechas
  if (st && p && !CH.pide && (!CH.hecho || /^y /.test(z)) && (eligeH(z) || /^y /.test(z) && (!t || t.id === 'agenda'))) {
    if (PERH.includes(st.id) && !(p.u === 'dia' && ['agenda', 'libre'].includes(st.id))) return hacePor(st.id, p); if (p.u === 'dia') { CH.tipo ||= { clima: 'clima', libre: 'libre' }[st.id]; if (p1) { HACE.sigue({ t: F(p.a, { day: 'numeric', month: 'long' }).toLowerCase() }); return true; } return false; }
    if (st.l && !['bloque', 'animo', 'humor'].includes(st.id)) { const b = st.l.replace(/[¿?]/g, '').replace(new RegExp(`\\s*(?:en |de |del |para )?(?:esta semana|la semana pasada|este mes|el mes pasado|hoy|ayer|mañana|(?:todo )?(?:${MESH})(?: (?:de |del )?\\d{4})?)`, 'gi'), ''); responde(`¿${b.trim()} ${p.en}?`); return true; }
  }
  // La pregunta completa, con mes, semana o rango
  if (!t || !preg || !PERH.includes(t.id) || CH.pide && !/[¿?]/.test(l)) return false;
  if (t.id === 'cruces') { const q = p || (st?.id === 'cruces' && st.per && Date.now() - st.v < 9e5 ? st.per : null); return q && q.u !== 'dia' && q.u !== 'cerca' ? hacePor('cruces', q) : false; }
  if (t.id === 'cambios') { if (/\b(?:sugier\w+|recomiend\w+|harias|deberia|puedo|conviene\w*)\b/.test(z)) return hacePor('cruces', p || CERCAH()); return hacePor('cambios', p || { a: today(), b: today(), n: 'hoy', en: 'hoy', u: 'dia' }); }
  if (!p || p.u === 'dia' || /\b(?:fue|hice|cumpli|como voy|sugier\w+|conviene|recomiend\w+|podria|puedo|deberia|opinas|parece)\b/.test(z)) return false;
  if (['agenda', 'libre'].includes(t.id) && ['semana', 'finde'].includes(p.u) && !(t.id === 'agenda' && p.u === 'semana' && /\bque (?:hay|tengo|viene|toca|me)\b/.test(z))) return false; if (t.id === 'entreno' && p.b >= today() && p.a <= today() && p.u === 'semana') return false;
  if (t.id === 'agenda' && !/\b(?:tengo|hay|toca|viene|actividades|eventos|planes|agenda|horario|calendario|pendientes?)\b/.test(z)) return false; return hacePor(t.id, p);
}
const ideasH = ({ k, dur }) => [...new Set([...topDe(k).filter(x => x.t && !x.d).map(x => x.t.replace(/: \d.*$/, '')), ...Object.values(S.lista).filter(x => x.t && !x.d && !x.mini).map(x => x.t), ...k === today() && lectura().ritmo && S.yo.main?.libro ? ['Leer'] : [], ...minis().filter(x => !x.d).map(x => x.t)])].filter(t => t.length > 2).slice(0, 4).concat(dur >= 30 ? ['Descansar'] : []);
function recuentoH(st) {
  const Y = [...pasadas().filter(m => m.y).slice(-12).map(m => [m.y, m.v]), ...CH.L.filter(m => m.yo).slice(0, -1).map(m => [m.yo, m.v])].filter(([t]) => !SIH.test(limH(t))).slice(-5), h = v => { const k = K(new Date(v)), d = new Date(v); return (k === today() ? '' : cuandoV(v).split(',')[0] + ' ') + T(d.getHours() * 60 + d.getMinutes()); };
  dice(Y.length ? [st && nTemaH(st) ? `Veníamos hablando de ${nTemaH(st)}, señor.` : 'Esto fue lo último que hablamos, señor.', 'Sus últimos mensajes:'] : 'Acabamos de empezar, señor. Todavía no hemos hablado de nada.', [], Y.length ? `<ul>${Y.map(([t, v]) => `<li>${E(h(v))}: "${E(t.slice(0, 90))}"</li>`).join('')}</ul>` : ''); return true;
}
// "¿Qué me dijiste de…?": lo busca en las conversaciones guardadas
function buscaH(t) {
  const R = raices(t); if (!R.length) return null; const L = [...pasadas(), ...CH.L.slice(0, -1).map(m => m.yo ? { y: m.yo, v: m.v } : { j: m.L, v: m.v })], ok = s => { const Q = raices(s); return R.every(r => Q.some(q => q === r || r.length > 4 && q.startsWith(r.slice(0, -1)))); };
  for (let i = L.length - 1; i >= 0; i--) { const m = L[i]; if (!m.y || /^(?:que me|te acuerdas|recuerdas|que (?:hablamos|te))/.test(limH(m.y))) continue; const j = L[i + 1]?.j; if (!ok(m.y) && !(j && ok(j.join(' ')))) continue; return () => { dice([`Sí, señor. ${mayH(cuandoV(m.v).replace(/^[A-ZÁÉÍÓÚ]/, c => c.toLowerCase()))}, usted me escribió: "${m.y.slice(0, 160)}".`, j ? `Le respondí: "${j.slice(0, 2).join(' ').slice(0, 260)}"` : ''], [['Preguntarlo de nuevo', () => conversa(m.y)]]); return true; }; }
  return null;
}
// No entendió, pero sí sabe de qué hablaban: lo dice y ofrece por dónde seguir, en vez de cambiar de tema.
function dudaH(l) {
  const z = limH(l), st = CH.antes, p = periodoH(z); if (!(/^y\b/.test(z) || p && !entiende(l).dicho && z.split(' ').length < 9 || INTERR.test(z))) return false; const n = st && nTemaH(st);
  dice(['No le entendí bien, señor.', n ? `Veníamos hablando de ${n}. ¿Quiso decir algo de esto?` : '¿Me lo dice de otra forma? Puede ser algo como:'], (chipsH(st) || ['¿Qué tengo esta semana?', '¿Hay cruces de horario?', '¿Qué me recomiendas?']).slice(0, 3).map(t => [t, () => conversa(t)])); return true;
}

// ---------- Las sugerencias de abajo ----------
function chipsH(st = estH()) {
  { const u = CH.L.findLast(m => m.yo); if (u && /\b(?:morir\w*|matar\w*|suicid\w*|no (?:quiero|puedo) (?:vivir|mas)|desaparecer)\b/.test(limH(u.yo))) return []; } // ahí no van sugerencias
  if (!st) return null; const p = st.per, s = sigueP(p), pr = mesH(+add(finMesH(today()), 1).slice(5, 7) - 1), sinA = p => p.u === 'mes' && mesH(+p.a.slice(5, 7) - 1).a === p.a ? p.en.replace(/ de 20\d\d$/, '') : p.en, y = q => q && `¿Y ${sinA(q)}?`, en = p && sinA(p), espera = (m => m?.ya === undefined && m?.b?.some(b => b[2]))(CH.L.findLast(m => m.L)), otro = s || (p?.u === 'mes' || p?.u === 'ano' ? null : pr), sab = '¿Dónde me conviene entrenar el sábado?', q = CH.cru && st.id === 'cruces' ? CH.cru : null, x = st.id === 'bloque' && bloqueHoy(limpia(st.t));
  const L = ({
    cruces: () => [q?.I.length && !espera && 'Corrige el primero', q?.M.length && '¿Cuáles son los menores?', y(otro), p && p.u !== 'cerca' && p.u !== 'dia' ? `¿Qué tengo ${en}?` : '¿Y la próxima semana?', '¿Qué cambios hiciste hoy?'],
    cambios: () => [y(p?.u === 'dia' && p.a === today() ? { en: 'esta semana' } : otro), 'Deshaz lo último', '¿Hay cruces de horario?'],
    entreno: () => [y(otro), gimsP().length && sab, '¿Cuánto entrené esta semana?', !p && `¿Cuántos entrenos tengo ${sinA(pr)}?`],
    salidas: () => [y(otro) || `¿Cuándo salgo con ${PRIV.salida} ${sinA(pr)}?`, '¿Qué tengo el sábado?', '¿Y el fin de semana?'],
    oficina: () => [y(otro) || `¿Qué días voy a la oficina ${sinA(pr)}?`, '¿Y la próxima semana?', `¿Hay feriados ${sinA(pr)}?`], fechas: () => [y(otro) || y(pr), `¿Qué tengo ${sinA(pr)}?`],
    libre: () => ['Busca 1 hora libre esta semana', y(otro), '¿Qué me recomiendas?'], agenda: () => p && p.u !== 'dia' ? [y(otro), `¿Hay cruces ${en}?`, `¿Cuántos entrenos tengo ${en}?`, `¿Qué días tengo libres ${en}?`] : [p && !preguntaH(st.l, limH(st.l)) ? `¿Qué tengo ${p.en}?` : y(p ? s : { en: 'mañana' }), '¿Hay cruces de horario?', '¿Qué me recomiendas?', '¿Qué tan productivo voy?'],
    gasto: () => ['¿Cuánto gasté este mes?', '¿Cuánto me queda del presupuesto?', 'Dame un consejo de finanzas'], libro: () => ['Otro libro', 'Mi lista de lectura', 'Dame una frase'], humor: () => ['Cuéntame otro chiste', 'Dame una frase', '¿Qué sigue?'],
    sueno: () => ['¿A qué hora debo acostarme?', '¿Cómo dormí esta semana?', '¿Qué tengo mañana?'], animo: () => ['Aligera mi día', '¿Qué puedo dejar para mañana?', '¿A qué hora debo acostarme?'], clima: () => [y(p?.u === 'dia' ? s : { en: 'mañana' }), '¿Necesito bloqueador?', '¿Qué tengo mañana?'],
    viaje: () => ['¿Qué sigue?', 'Ya llegué a casa', '¿Qué tengo mañana?'], bloque: () => x && x.e > nowM() ? [x.s <= nowM() ? `Ya terminé ${st.t}` : `¿A qué hora es ${st.t}?`, `Alarga ${st.t} 30 minutos`, `Pasa ${st.t} a mañana`, '¿Qué sigue?'] : ['¿Qué sigue?', '¿Qué tan productivo voy?', '¿Qué me recomiendas?']
  })[st.id]?.();
  return L ? [...new Set(L.filter(Boolean))].filter(t => limH(t) !== limH(st.l || '')).slice(0, 4) : null;
}
