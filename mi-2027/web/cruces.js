// Cruces del horario: dos cosas a la misma hora que una persona no puede hacer a la vez, y cómo corregirlos.
// Comer en el camino o trabajando es leve: solo se cuenta si el usuario pregunta. Nada se cambia sin confirmar.
const parCruce = (a, b) => [a, b].map(x => sig(x.t)).sort().join('|');
function nivelCruce(a, b) {
  const o = Math.min(a.e, b.e) - Math.max(a.s, b.s); if (o < 10) return 0; const P = [a, b], de = z => P.some(x => x.a === z), otroDe = z => P.find(x => x.a !== z)?.a;
  if (esTrat(a) || esTrat(b)) return 1; // va a la vez que Alistarse
  if (mismo(a.t, b.t)) return 2;
  if (de('comida') && ['ruta', 'proyectos', 'influ', 'trabajo'].includes(otroDe('comida'))) return 1;
  // Una reunión o tarea dentro del bloque de trabajo es parte del trabajo.
  if (de('trabajo')) { const t = P.find(x => x.a === 'trabajo'), z = P.find(x => x !== t); if (z.a === 'trabajo' || ['proyectos', 'influ', 'otro'].includes(z.a) && z.s >= t.s && z.e <= t.e || z.g) return 0; }
  return 2;
}
function cruces(k, min = 2) {
  const n = k === today() ? nowM() : k < today() ? 1440 : -1, vale = S.yo.main?.cruOk || [], L = plan(k).filter(x => !x.f && !x.w).sort((a, b) => a.s - b.s || b.e - a.e), O = [];
  L.forEach((a, i) => { for (const b of L.slice(i + 1)) { if (b.s >= a.e) break; if (b.s <= n || estado(k, a).v !== null || estado(k, b).v !== null) continue; const v = nivelCruce(a, b); if (v >= min && !vale.includes(parCruce(a, b))) O.push({ k, a, b, v }); } });
  return O;
}
const crucesCerca = (dias = 7, min = 2) => [...Array(dias)].flatMap((_, i) => cruces(add(today(), i), min));
// Los días que siguen con el mismo cruce a la misma hora.
const crucesIguales = c => { const O = []; for (let i = 1; i < 366; i++) { const k = add(c.k, i); if (!deOutlook(k)) break; const z = cruces(k).find(z => z.a.s === c.a.s && z.b.s === c.b.s && parCruce(z.a, z.b) === parCruce(c.a, c.b)); if (z) O.push(z); } return O; };
const cabeCorte = (x, d) => !firme(x) && x.a !== 'ruta' && d >= 15 && (x.e - x.s - d <= Math.max(20, (x.e - x.s) * .3) || ELAS.includes(x.a) && d >= 30);
// Cada forma de corregirlo: quién se queda en su hora, o cuál se acorta. Devuelve qué cambia y cuánto cuesta.
const FORMAS = {
  une: { va: ({ a, b }) => mismo(a.t, b.t) && !!b.o, f: (pon, { k, a, b }) => { sacaDe(pon, k, b.id, b.s); const e = Math.max(a.e, b.e); if (e > a.e) aplicaR(pon, k, { V: [{ x: a, s: a.s, e }], mas: [], otro: [] }); return { ch: [`${a.t.trim()}: ${T(a.s)} a ${T(e)}, una sola vez`], costo: 0 }; } },
  cortaA: { va: ({ a, b }) => b.e >= a.e && cabeCorte(a, b.s - a.s), f: (pon, { k, a, b }) => { aplicaR(pon, k, { V: [{ x: a, s: a.s, e: b.s }], mas: [], otro: [] }); return { ch: [`${a.t.trim()}: ${T(a.s)} a ${T(b.s)}, ${H(a.e - b.s)} menos`], costo: a.e - b.s }; } },
  cortaB: { va: ({ a, b }) => b.e > a.e && cabeCorte(b, b.e - a.e), f: (pon, { k, a, b }) => { aplicaR(pon, k, { V: [{ x: b, s: a.e, e: b.e }], mas: [], otro: [] }); return { ch: [`${b.t.trim()}: ${T(a.e)} a ${T(b.e)}, ${H(a.e - b.s)} menos`], costo: a.e - b.s }; } },
  quedaA: { va: ({ b }) => !firme(b), f: (pon, c) => correCruce(pon, c.k, c.a) },
  quedaB: { va: ({ a }) => !firme(a), f: (pon, c) => correCruce(pon, c.k, c.b) }
};
function correCruce(pon, k, x) { const q = redistribuye(k, { s: x.s, e: x.e }, x.id + '|' + x.s); aplicaR(pon, k, q); return { ch: q.ch, costo: q.V.reduce((n, v) => n + Math.abs(v.s - v.x.s) * .3 + Math.max(0, v.x.e - v.x.s - v.e + v.s), 0) + q.otro.length * 40 + 10 }; }
function arreglos(c) {
  const p = parCruce(c.a, c.b), antes = cruces(c.k).length;
  return Object.keys(FORMAS).filter(f => FORMAS[f].va(c)).map(f => ({ f, ...ensayar(pon => { const r = FORMAS[f].f(pon, c), Q = cruces(c.k); return { ...r, sigue: Q.some(z => parCruce(z.a, z.b) === p), costo: r.costo + Math.max(0, Q.length - antes + 1) * 80 }; }) })).filter(r => !r.sigue && r.ch.length).sort((x, y) => x.costo - y.costo);
}

// ---------- Más cosas que se dicen en el día ----------
const HR = '(\\d{1,2})(?::(\\d\\d))?(?: (am|pm))?';
// Una hora ya pasada, la más cercana a lo previsto: "a las 9" puede ser de la mañana o de la noche.
const horaYa = (h, m, p, ref, n) => { const b = +h * 60 + +(m || 0), C = p ? [p === 'pm' && +h < 12 ? b + 720 : p === 'am' && +h === 12 ? b - 720 : b] : [b, b + 720]; return C.filter(x => x <= n + 5 && x < 1440).sort((x, y) => Math.abs(x - ref) - Math.abs(y - ref))[0] ?? null; };
// "Necesito dos horas para estudiar hoy" se lee como "estudiar hoy 2 h".
const reescribe = l0 => { const l = l0.replace(/\b((?:las?|de|desde|hasta|a) \d{1,2}) y (\d\d|media|cuarto)\b(?! (?:min|hora|persona))/gi, (_, a, m) => a + ':' + ({ media: 30, cuarto: 15 }[m.toLowerCase()] || m)); const m = sig(l).match(/^(?:necesito|quiero|dame|reserva|reservame|aparta|apartame|separa|separame|busca|buscame|agenda|agendame) ((?:un |una |unos |unas )?(?:\d+|media|dos|tres|cuatro|cinco|diez|quince|veinte|treinta|cuarenta|un|una)? ?(?:horas?|hora y media|minutos|min|h))(?: libres?)? (?:para|de) (.+)$/); if (!m || l.length !== sig(l).length) return l; const i = l.length - m[2].length; return l.slice(i) + ' por ' + m[1]; };
function intencionC(txt) {
  const z = limpia(txt), preg = /[¿?]/.test(txt), ay = /\bayer\b/.test(z), k = ay ? add(today(), -1) : today(), n = ay ? 1440 : nowM(), w = z.replace(/\b(?:hoy|ayer|ya|recien|al final)\b/g, ' ').replace(/\s+/g, ' ').trim(); let m;
  if (/\b(?:cruces?|choques?|conflictos?|se (?:me )?cruzan?|se choca\w*|se superpone\w*|empalm\w+)\b/.test(z) && (preg || /^(?:hay|tengo|revisa|busca|corrige|corrigeme|arregla|arreglame|ver|muestrame|dime|que|como|y |analiza|mira|cuantos|cuales|se |me )/.test(z) || z.split(' ').length < 4)) return { q: 'cruces', k: diaDe(z) };
  if (/\b(?:correcci\w+|errores?|problemas?|fallas?|inconsistencias?|corregirias|mejorarias|arreglarias)\b.*\b(?:horario|agenda|calendario|semana)\b/.test(z) && (preg || /^(?:que|hay|ves|tengo|dime|revisa|busca|cuales)\b/.test(z))) return { q: 'cruces', k: diaDe(z), tambien: true };
  if (/^(?:revisa|corrige|arregla|ordena|chequea|verifica)(?:me)? (?:mi |el )?(?:horario|agenda|calendario)$/.test(z)) return { q: 'cruces', k: null, tambien: true };
  // Horas reales: "empecé a entrenar a las 6:10", "entrené de 6 a 8", "llegué a casa a las 9"
  if (!preg && !/\b(?:dormi|acoste|desperte|levante|manana|voy|quiero)\b/.test(w)) {
    const blo = t => /^(?:a )?(?:mi )?casa$/.test(t) ? plan(k).filter(x => /^(regres|volver)/.test(sig(x.t)) && x.s <= n).at(-1) : /^(?:el |al )?(?:gym|gimnasio)$/.test(t) ? plan(k).find(x => /^ir a.*(entren|gym|gimn)/.test(sig(x.t))) : bloqueHoy(t, k), pas = /[éí](?=\s|$)/.test(txt.normalize('NFC')) || /\b(?:empece|comence|inicie|arranque|termine|acabe|llegue|sali|estuve|entrene|almorce|desayune|cene|trabaje)\b/.test(w);
    if (pas && (m = w.match(new RegExp('^(.+?) (?:de|desde) (?:las? )?' + HR + ' (?:a|hasta) (?:las? )?' + HR + '$')))) { const x = blo(m[1].replace(/^(?:estuve|me|hice|en|el|la) /g, '')); if (x) { const s = horaYa(m[2], m[3], m[4], x.s, n), e = s !== null && horaYa(m[5], m[6], m[7], s + x.e - x.s, n); if (s !== null && e > s) return { q: 'real', k, x, s, e }; } }
    if (m = w.match(new RegExp('^(?:empece|comence|inicie|arranque)(?:(?: (?:a|con|el|la|mi|en|de))*? (.+?))? a las? ' + HR + '$'))) { const x = m[1] ? blo(m[1]) : enHora(k, n); const s = x && horaYa(m[2], m[3], m[4], x.s, n); if (x && s !== null) return { q: 'real', k, x, s }; }
    if (m = w.match(new RegExp('^(?:termine|acabe|sali|llegue)(?: (?:de|del|con|el|la|a|al|mi))*? ?(\\S.*?)? ?a las? ' + HR + '$'))) { const x = m[1] ? blo(m[1]) : plan(k).filter(x => !x.f && x.s < n).at(-1), e = x && horaYa(m[2], m[3], m[4], x.e, n); if (x && e !== null && e > x.s - 240) return { q: 'real', k, x, e }; }
    if (pas && (m = w.match(new RegExp('^(?:me )?(\\w+[ei](?: .+?)?) a las? ' + HR + '$')))) { const x = blo(m[1]), s = x && horaYa(m[2], m[3], m[4], x.s, n); if (x && s !== null && Math.abs(s - x.s) < 300) return { q: 'real', k, x, s }; }
  }
  if (/^(?:me adelante|termine antes|acabe antes|termine temprano|ya me desocupe|me desocupe|ya estoy libre)$/.test(z)) { const x = enHora(today(), nowM()); return x ? { q: 'termina', k: today(), x } : { q: 'recomienda' }; }
  if (/^(?:estoy |voy )?(?:manejando|conduciendo|en (?:el )?(?:camino|carro|auto|bus|taxi|trafico|metro|tren))$/.test(z)) return { q: 'enRuta' };
  if (/^(?:a que hora|cuando) (?:tengo que |debo |debería |me toca |hay que )?(?:salir|salgo de casa|partir|irme)\b/.test(z)) return { q: 'salir', k: diaDe(z) || today() };
  if (/^(?:y )?(?:que|cual(?:es)?)(?: (?:cosas?|actividad(?:es)?|bloques?|tareas?))?(?: (?:puedo|podria|deberia|me conviene|conviene))? ?(?:dejar|dejo|pasar|paso|mover|muevo|posponer|pospongo|aplazar|aplazo)\b/.test(z)) { const d = dejarPara(z); if (d) return d; }
  if (/\b(?:menos importante|menos urgente)\b|^que (?:puedo|podria|deberia) (?:cancelar|mover|posponer|dejar|quitar|saltarme|sacrificar)\b/.test(z)) return { q: 'sobra', k: diaDe(z) || today() };
  if (/^(?:ponme al dia|al dia|que hay de nuevo|resumen|dame un resumen|un resumen|que me perdi|actualizame|como vamos)$/.test(z)) return { q: 'queFalta' };
  if (/\bmeta\b.*\bentren|cuantos entren\w+ (?:me )?(?:faltan|llevo|quedan)/.test(z)) return { q: 'metaEnt' };
  if (/^que (?:se me olvida|me olvide|se me esta olvidando|se me paso|olvide|tengo pendiente de ayer)\b|^(?:se me olvida algo|me olvido de algo|olvido algo)$/.test(z)) return { q: 'olvido' };
  if (/^(?:no me (?:va a )?alcanz\w+ el tiempo|no llego|no me da(?: el)? tiempo|no me va a dar tiempo|tengo (?:que hacer )?(?:muchas|demasiadas|mil) cosas|estoy lleno de cosas|es demasiado|tengo mucho que hacer|estoy a full|estoy ahogad\w+)/.test(z)) return { q: 'apuro' };
  if (/^(?:se me (?:hizo|esta haciendo) tarde|voy tarde)$/.test(z)) return { q: 'tarde' };
  if (preg && (m = z.match(/^(?:que|tengo algo|hay algo|que cosas)\b.*\b(?:en|por|a) la (manana|tarde|noche)\b/)) && !/\d/.test(z)) { const [a, b] = { manana: [300, 720], tarde: [720, 1140], noche: [1110, 1440] }[m[1]], q = z.replace(/\b(?:en|por|a) la (?:manana|tarde|noche)\b/, ' '); return { q: 'rango', k: diaDe(q) || (m[1] === 'manana' && nowM() > 720 ? add(today(), 1) : today()), a, b }; }
  if (/^cuant[oa]s? (?:tiempo|horas?) libres? (?:tengo|me quedan?|hay)?/.test(z)) return { q: 'libreSem', sem: /semana/.test(z), k: diaDe(z) || today() };
  if (m = z.match(/^cuant(?:as horas|o tiempo|o) (?:voy a|tengo que|me toca) (.+?)(?: (?:esta semana|la proxima semana|la semana que viene|hoy|manana))$/)) return { q: 'planHoras', t: m[1], l: /proxima|viene/.test(z) ? 7 : /semana/.test(z) ? 0 : null, k: diaDe(z) || today() };
  if (!preg && (m = z.match(/^(?:hoy |manana )?(?:hoy )?(?:quiero|voy a|debo|tengo que|me gustaria|necesito) (?:dormir|acostarme|dormirme)(?: mas)?(?: (temprano)|(?: hoy)? a las? (\d{1,2})(?::(\d\d))?(?: pm)?)(?: hoy)?$/))) return { q: 'dormirA', s: m[2] ? (+m[2] % 12 + 12) * 60 + +(m[3] || 0) : null };
  if (!preg && /^(?:(?:hoy|manana|el \w+) )?no (?:quiero|voy a|pienso) hacer (?:nada|mucho)(?: (?:hoy|manana|el \w+))?$/.test(z)) return { q: 'despeja', k: diaDe(z) || today(), de: 0, a: 1440, n: 'el día' };
  return null;
}
