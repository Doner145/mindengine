// Órdenes de fondo: cambian muchos días de una vez, con la voz o escribiendo. Todo con reglas propias, sin Claude.
// Series ("cada dos días antes de dormir, por 2 meses"), copiar un día ("mis sábados serán como el 2 de enero"),
// cambiar, quitar, renombrar o pintar un bloque en todas sus fechas, y también mapas, metas, hábitos y ajustes.
const NUMW = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30 }, nW = x => NUMW[x] || +x || 0;
const MES1 = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
const DS = '(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)', MS = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre)', NU = '(?:\\d{1,3}|' + Object.keys(NUMW).join('|') + ')';
const FE = `(?:hoy|ahora|ya|pasado manana|manana|anteayer|ayer|(?:este |proximo )?${DS}(?: (?:que viene|proximo|pasado)| \\d{1,2}(?: de ${MS})?(?! ?(?::|am\\b|pm\\b|min|hora)))?|(?:primero|\\d{1,2}) de ${MS}(?: (?:del? )?(?:ano )?20\\d\\d)?|(?:la )?(?:proxima semana|semana que viene)|(?:proximo mes|mes que viene)|proximo ano|(?:fin|fines|finales) de(?:l)? (?:ano|mes|${MS})|${MS}|\\d{1,2}(?! ?(?::|am\\b|pm\\b|min|hora|h\\b|dia|semana|mes|vece|libro|pagina)))`;
const FINAG = () => add(today(), 60) > '2027-12-31' ? add(today(), 365) : '2027-12-31';
const finMes = (y, m) => K(new Date(y, m + 1, 0, 12)), nDia = w => DIAS.findIndex(d => d.slice(0, 3) === w.slice(0, 3));
// De palabras a fecha. pas: puede ser un día que ya pasó (el modelo que se copia). fin: último día de ese mes o semana.
function aFecha(t, { pas = false, fin = false } = {}) {
  const h = today(), y0 = +h.slice(0, 4); let m; t = t.trim().replace(/^(?:el|la|este|esta) /, '');
  if (/^(?:hoy|ahora|ya)$/.test(t)) return h; if (t === 'manana') return add(h, 1); if (t === 'pasado manana') return add(h, 2); if (t === 'ayer') return add(h, -1); if (t === 'anteayer') return add(h, -2);
  if (m = t.match(new RegExp(`^(primero|\\d{1,2}) de (${MS})(?: (?:del? )?(?:ano )?(20\\d\\d))?$`))) {
    const i = MES1.findIndex(x => x.slice(0, 3) === m[2].slice(0, 3).replace('sep', 'set')), en = y => K(new Date(y, i, m[1] === 'primero' ? 1 : +m[1], 12)); if (m[3]) return en(+m[3]);
    const C = [en(y0), en(y0 + 1), en(y0 - 1)]; return pas ? C.find(k => deOutlook(k)?.length) || C.filter(k => k <= h).sort().at(-1) : C.filter(k => k >= h).sort()[0];
  }
  if (m = t.match(new RegExp(`^${DS} (\\d{1,2}(?: de ${MS})?)$`))) return aFecha(m[1], { pas, fin });
  if (m = t.match(new RegExp(`^(${DS}) pasado$`))) for (let i = 1; i < 8; i++) if (wd(add(h, -i)) === nDia(m[1])) return add(h, -i);
  if (m = t.match(new RegExp(`^(?:este |proximo )?(${DS})(?: (?:que viene|proximo))?$`))) { for (let i = /proximo|que viene/.test(t) ? 1 : 0; i < 8; i++) if (wd(add(h, i)) === nDia(m[1])) return add(h, i); }
  if (/proxima semana|semana que viene/.test(t)) return add(lunes(h), fin ? 13 : 7); if (/proximo mes|mes que viene/.test(t)) return fin ? finMes(y0, +h.slice(5, 7)) : K(new Date(y0, +h.slice(5, 7), 1, 12)); if (t === 'proximo ano') return y0 + 1 + (fin ? '-12-31' : '-01-01');
  if (m = t.match(/^(?:fin|fines|finales) del? (.+)$/)) return m[1] === 'ano' ? (h > y0 + '-12-15' ? y0 + 1 : y0) + '-12-31' : m[1] === 'mes' ? finMes(y0, +h.slice(5, 7) - 1) : aFecha(m[1], { fin: true });
  if (new RegExp(`^${MS}$`).test(t)) { const i = MES1.findIndex(x => x.slice(0, 3) === t.slice(0, 3).replace('sep', 'set')), y = i < +h.slice(5, 7) - 1 ? y0 + 1 : y0; return fin ? finMes(y, i) : [K(new Date(y, i, 1, 12)), h].sort().at(-1); }
  if (/^\d{1,2}$/.test(t) && +t > 0 && +t < 32) for (let i = 0; i < 62; i++) if (+add(h, i).slice(8) === +t) return add(h, i);
  return null;
}
// La frase, en dos versiones del mismo largo: `o` con sus tildes, `z` sin ellas. `corta` saca un pedazo de las dos.
function frase2(l) {
  let o = hablado(l.normalize('NFC').replace(/^\s*(?:(?:oye|hola|ok|okay|bueno|mira|jarvis|por favor|señor)[\s,.:]+)+/i, '')).replace(/[¿?¡!;"“”]/g, ' ').replace(/[,.](?=\s|$)/g, ' ').replace(/:(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  const f = { o, get z() { return f.o.normalize('NFC').toLowerCase().replace(/[áéíóúüñ]/g, c => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' })[c]); }, corta(re) { const m = f.z.match(re); if (m) f.o = (f.o.slice(0, m.index) + ' ' + f.o.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); return m; }, de(m, i) { const j = f.z.indexOf(m[i], m.index); return f.o.slice(j, j + m[i].length).trim(); } };
  return f;
}
// Desde cuándo, hasta cuándo y qué días. `tot`: habló de todas las fechas ("todos los", "siempre", "ya no").
function alcance(f) {
  const h = today(), a = { desde: null, hasta: null, wd: null, cada: 0, sem: 1, mes: 0, tot: false, dicho: false, mom: '' }; let m;
  const R = (re, g) => { if (m = f.corta(re)) { a.dicho = true; g(m); return true; } return false; };
  R(new RegExp(`\\bdel (\\d{1,2})(?: de (${MS}))? al (\\d{1,2}) de (${MS})(?: (?:del? )?(20\\d\\d))?\\b`), m => { a.desde = aFecha(`${m[1]} de ${m[2] || m[4]}${m[5] ? ' ' + m[5] : ''}`); a.hasta = aFecha(`${m[3]} de ${m[4]}${m[5] ? ' ' + m[5] : ''}`); });
  R(/\b(?:de|desde) (?:ahora|hoy|ya) en adelante\b/, () => { a.desde = h; a.tot = true; });
  R(new RegExp(`\\b(?:a partir|desde|empezando|comenzando|iniciando)(?: desde| del?| el| este| la| dia)* (${FE})\\b(?: en adelante)?`), m => { a.desde = aFecha(m[1]); a.tot = true; });
  R(new RegExp(`\\bhasta(?: el| la| dia)* (${FE})\\b`), m => { a.hasta = aFecha(m[1], { fin: true }); });
  R(new RegExp(`\\b(?:por|durante|en)(?: (?:el|la|los|las|unos|unas))?(?: (?:proxim|siguient)\\w+)? (${NU}) (dias?|semanas?|mes(?:es)?|anos?)\\b`), m => { a.lapso = [nW(m[1]), m[2][0]]; });
  R(/\b(?:por|durante|en)?(?: ?todo)? ?(?:el|este) (?:proximo )?mes(?: que viene)?\b/, m => { const p = /proximo|viene/.test(m[0]); a.desde ||= p ? aFecha('proximo mes') : h; a.hasta ||= p ? aFecha('proximo mes', { fin: true }) : aFecha('fin de mes'); });
  R(/\b(?:por |durante |en )?(?:toda )?esta semana\b/, () => { a.desde ||= h; a.hasta ||= add(lunes(h), 6); }); R(/\b(?:por |durante |en )?(?:toda )?la (?:proxima semana|semana que viene|otra semana)\b/, () => { a.desde ||= add(lunes(h), 7); a.hasta ||= add(lunes(h), 13); });
  // Cada cuánto
  R(/\b(?:un dia si(?: y| ,)? (?:un |otro )?(?:dia )?no|dia por medio|noche por medio|una noche si(?: y)? (?:una )?(?:noche )?no|interdiari\w+|dejando un dia)\b/, m => { a.cada = 2; if (/noche/.test(m[0])) a.mom = 'fin'; }) ||
  R(new RegExp(`\\bcada (${NU}) (dias?|noches?|mananas?)\\b`), m => { a.cada = nW(m[1]); a.mom = /noche/.test(m[2]) ? 'fin' : /manana/.test(m[2]) ? 'ini' : ''; }) ||
  R(/\b(?:todas las|cada) (noches?|mananas?)\b/, m => { a.cada = 1; a.mom = /noche/.test(m[1]) ? 'fin' : 'ini'; }) || R(/\b(?:todos los dias|cada dia|a diario|diariamente|diario)\b/, () => { a.cada = 1; });
  R(new RegExp(`\\bcada (${NU}) semanas\\b`), m => { a.sem = nW(m[1]); }); R(/\b(?:quincenal(?:mente)?|cada quincena)\b/, () => { a.sem = 2; }); if (R(/\b(?:cada semana|semanal(?:mente)?|todas las semanas|una vez (?:a la|por) semana)\b/, () => {})) a.sem1 = true;
  R(/\b(?:cada mes|todos los meses|mensual(?:mente)?|una vez al mes)\b/, () => { a.mes = 1; const d = f.corta(/\b(?:el |los )?(?:dias? )?(\d{1,2})\b(?! ?(?::|am|pm|min|h))/); a.mes = d ? +d[1] : +h.slice(8); });
  R(new RegExp(`\\b(?:de )?(${DS}) a (${DS})\\b`), m => { const i = nDia(m[1]) || 7, j = nDia(m[2]) || 7; a.wd = []; for (let x = i; x <= j; x++) a.wd.push(x % 7); a.tramo = true; }); R(/\b(?:entre semana|(?:en )?(?:los )?dias (?:de semana|laborables|habiles|de trabajo))\b/, () => { a.wd = [1, 2, 3, 4, 5]; a.tramo = true; }); R(/\b(?:todos )?(?:los |cada )?fin(?:es)? de semana\b/, () => { a.wd = [6, 0]; });
  R(new RegExp(`\\b(?:todos los|los|mis|cada)(?: dias)? (${DS}(?:(?: y(?: los)? | )${DS})*)\\b`), m => { a.wd = [...new Set(m[1].match(new RegExp(DS, 'g')).map(nDia))]; a.plural = true; });
  if (f.corta(/\b(?:siempre|en todas (?:las|sus) fechas|de aqui en adelante|en adelante|para siempre|definitivamente)\b/)) a.tot = a.dicho = true;
  a.desde ||= h; if (a.lapso) { const [n, u] = a.lapso, d = P(a.desde); u === 'd' ? d.setDate(d.getDate() + n) : u === 's' ? d.setDate(d.getDate() + n * 7) : u === 'm' ? d.setMonth(d.getMonth() + n) : d.setFullYear(d.getFullYear() + n); a.hasta = add(K(d), -1); }
  a.fin = a.hasta; a.hasta ||= FINAG(); a.rep = !!(a.cada || a.wd || a.mes || a.sem > 1 || a.sem1); return a;
}
// Las fechas que abarca. Una serie "cada N días" cuenta desde su primer día.
function fechasDe(a) {
  const O = []; let n = 0; if (a.mes) { for (let k = a.desde; k <= a.hasta; k = add(k, 1)) if (+k.slice(8) === Math.min(a.mes, +finMes(+k.slice(0, 4), +k.slice(5, 7) - 1).slice(8))) O.push(k); return O; }
  const W = a.wd || ((a.sem > 1 || a.sem1) ? [wd(a.desde)] : null), l0 = lunes(a.desde);
  for (let k = a.desde; k <= a.hasta && n < 900; k = add(k, 1), n++) { if (a.cada > 1 && n % a.cada) continue; if (W && !W.includes(wd(k))) continue; if (a.sem > 1 && Math.round((P(lunes(k)) - P(l0)) / 6048e5) % a.sem) continue; O.push(k); }
  return O;
}
const HO = '(\\d{1,2})(?::(\\d\\d))? ?(am|pm|de la manana|de la tarde|de la noche)?';
const aMin = (h, m, p, ref) => { const b = (+h % 24) * 60 + +(m || 0); if (!p && /^0\d$/.test(h)) return b; if (p) return /pm|tarde|noche/.test(p) ? +h < 12 ? b + 720 : b : +h === 12 ? b - 720 : b; if (+h > 12) return b; if (ref !== null && ref !== undefined) return Math.abs(b - ref) <= Math.abs(b + 720 - ref) || b + 720 > 1439 ? b : b + 720; return +h < 6 ? b + 720 : b; };
// Hora, duración y a qué se pega: { s, e, dur, anc: 'ini' | 'fin' | ['luego'|'antes', raíces, nombre] }
function cuando2(f, ref = null) {
  const q = { s: null, e: null, dur: 0, anc: null }; let m;
  if (m = f.corta(new RegExp(`\\b(?:de|desde) (?:las? )?${HO} (?:a|hasta) (?:las? )?${HO}(?=\\s|$)`))) { q.e = aMin(m[4], m[5], m[6], ref === null ? null : ref + 60); q.s = aMin(m[1], m[2], m[3] || m[6], m[3] || m[6] ? null : q.e - 60); if (q.s >= q.e && !m[3]) q.s = aMin(m[1], m[2], 'am'); if (q.e <= q.s) q.e = Math.min(1439, q.e + 720); }
  if (m = f.corta(/\b(?:por |durante |de |en )?(?:unos |unas )?(\d+(?:\.\d+)?) ?(h|hrs?|horas?|min|minutos?)\b(?: (?:cada uno|cada una|en total))?/)) q.dur = Math.round(+m[1] * (m[2][0] === 'h' ? 60 : 1));
  if (q.s === null && (m = f.corta(new RegExp(`\\b(?:a|para|tipo|sobre|desde|hasta) (?:las?|eso de las) ${HO}(?=\\s|$)`)))) q.s = aMin(m[1], m[2], m[3], ref);
  if (f.corta(/\b(?:(?:por|en) las? noches? )?(?:justo |justamente )?antes de (?:dormir(?:me)?|acostar(?:me)?|irme a (?:dormir|la cama))\b/)) q.anc = 'fin'; else if (f.corta(/\b(?:(?:por|en) las? mananas? )?(?:apenas |ni bien |cuando |al |recien )(?:me )?(?:despert\w+|levant\w+|despiert\w+)\b/)) q.anc = 'ini';
  else if (m = f.corta(new RegExp(`\\b(?:justo )?(despues|luego|antes) (?:de|del) (?:el |la |los |las |mi )?((?:(?!\\b(?:y|por|cada|durante|todos|hasta|los|desde)\\b).)+)`))) { const R = raices(m[2]); if (R.length) q.anc = [m[1] === 'antes' ? 'antes' : 'luego', R, m[2].trim()]; }
  if (!q.anc && q.s === null) { if (f.corta(/\b(?:por|en|de) las? noches?\b/)) q.anc = 'fin'; else if (f.corta(/\b(?:por|en) las? mananas?\b/)) q.anc = 'ini'; else if (f.corta(/\b(?:por|en) las? tardes?\b/)) q.s = 960; } else f.corta(/\b(?:por|en) las? (?:noche|manana|tarde)s?\b/);
  return q;
}
// A qué hora va ese día, según a qué se pega. null: ese día no hay a qué pegarlo.
function horaEn(k, q, dur) {
  if (q.s !== null) return q.s; const L = plan(k).filter(x => !x.f && !esTrat(x)).sort((a, b) => a.s - b.s);
  if (q.anc === 'fin') { const N = L.filter(x => x.s >= 1080); return Math.min(1435 - dur, Math.max(N.some(x => x.a === 'comida' && x.s >= 1110) ? 0 : 1260, ...N.map(x => x.e))); }
  if (q.anc === 'ini') { const M1 = L.filter(x => x.s < 720), a = M1.find(x => /^(alistar|levantar|despertar)/.test(sig(x.t))); return a ? a.s : M1[0] ? Math.max(0, Math.min(M1[0].s, 450) - dur) : 420; }
  if (q.anc) { const x = L.find(x => nombra(x.t, q.anc[1]) && x.a !== 'ruta') || L.find(x => nombra(x.t, q.anc[1])); return x ? q.anc[0] === 'antes' ? Math.max(0, x.s - dur) : Math.min(1435 - dur, x.e) : null; }
  return null;
}
const ANC = q => q.s !== null ? `a las ${T(q.s)}` : q.anc === 'fin' ? 'antes de dormir' : q.anc === 'ini' ? 'al despertar' : q.anc ? `${q.anc[0] === 'antes' ? 'antes' : 'después'} de ${q.anc[2]}` : '';
// El nombre limpio: "me echo una crema" es "Crema"; "tomo vitaminas" es "Tomar vitaminas".
function titulo(t) {
  let z = ' ' + t.replace(/\s+/g, ' ').trim() + ' '; const q = (re, por = ' ') => { const a = z; z = z.replace(re, por); return a !== z; };
  for (let i = 0; i < 5; i++) if (![/^ (?:quiero|necesito|debo|deseo|tengo que|hay que|voy a|vas? a|que|y|e|a|me toca|tengo|tendré|tendre|tener|agenda(?:me|r)?|agrega(?:me|r)?|añade|anade|pon(?:me|er)?|programa(?:me|r)?|crea(?:me|r)?|recuérdame|recuerdame|un evento de|una serie de|estoy (?:iniciando|empezando|comenzando|con|en)|inicio|empiezo|comienzo|inicié|empecé|un tratamiento (?:con|de|para)|mi tratamiento (?:con|de)|tratamiento (?:con|de)|actividad de|hacer una serie de|también|tambien|para|en|de|con|el|la|los|las|mi|mis|una?|unos|unas|al|del) /i].some(re => q(re))) break;
  q(/^ me (?:echo|pongo|aplico|unto|echaré|echar|poner|aplicar) (?:una? |el |la |los |las )?/i); q(/^ (?:echarme|ponerme|aplicarme) (?:una? |el |la |los |las )?/i); q(/^ (?:toma|tomo|tomaré) /i, ' tomar '); q(/^ (?:leo|lee) /i, ' leer '); q(/^ (?:hago|haré|haz) /i, ' '); q(/^ (?:estudio|estudia) /i, ' estudiar '); q(/^ (?:me baño|me bano|báñame) /i, ' bañarme ');
  for (let i = 0; i < 5; i++) if (!q(/ (?:y|e|a|de|del|el|la|los|las|por|para|que|con|en|cada|todos|todo|empezando|será|sera|sean|debe ser|va a ser|durante|se dará|se dara) $/i)) break;
  return z.trim().replace(/^./, c => c.toUpperCase());
}
const bloquesDe = (R, D, ruta = R.some(r => /^(ir|regres|viaj|volver)/.test(r))) => D.flatMap(k => { const n = k === today() ? nowM() : -1; return plan(k).filter(x => !x.f && !x.w && x.e > n && (ruta || x.a !== 'ruta') && nombra(x.t, R)).map(x => ({ k, x })); });
const rangoTx = D => D.length === 1 ? cuandoD(D[0]) : `${cuantos(D.length, 'día', 'días')}, del ${F(D[0], { day: 'numeric', month: 'long' })} al ${F(D.at(-1), { day: 'numeric', month: 'long' })}`;
// Muestra el cambio, dice con qué se cruza, y lo hace al confirmar. f(pon) devuelve los bloques nuevos: [{ k, i }].
function proponOrden(L, txt, f, { html = '', extra = [] } = {}) {
  if (!conectado()) return dice(sinOut()); const cho = N => { const O = []; for (const { k, i } of N) for (const c of cruces(k)) if ([c.a, c.b].some(x => x.o === i)) O.push({ k, i, c }); return O; };
  const r = ensayar(pon => { const N = f(pon) || [], C = cho(N); return { N, C }; }), n = new Set(r.C.map(x => x.k)).size, con = r.C.length ? [...new Set(r.C.map(({ i, c }) => nomb(c.a.o === i ? c.b : c.a)))] : [];
  const hace = w => () => { guardar(w, txt); CH.pide = null; };
  if (!Object.keys(r.w).length) return dice('Ya está así, señor. No hay nada que cambiar.') || true;
  dice([...L, n ? `Se cruza ${n === 1 ? 'un día' : n + ' días'} con ${lista3(con.slice(0, 3))}.` : '', '¿Lo hago, señor?'], [['Sí, hágalo', hace(r.w), 1], ...n ? [['Sí, y acomodar lo que se cruza', () => { const w = ensayar(pon => { const N = f(pon) || []; for (const { k, i } of cho(N)) { const x = plan(k).find(x => x.o === i); if (x) aplicaR(pon, k, redistribuye(k, { s: x.s, e: x.e }, x.id + '|' + x.s)); } return {}; }).w; hace(w)(); }]] : [], ...extra, ['No', NO1]], html);
  return true;
}
const poneEv = (pon, k, t, s, e, o = {}) => { const i = 'mio' + nid(); meteCal(pon, { i, k, t, s, e, c: '', ...o }); return { k, i }; };
const cambiaEv = (pon, k, x, o) => { if (x.o) { const ev = sacaCal(pon, x.o); meteCal(pon, { ...ev, ...o }); return { k, i: x.o }; } const it = S.items[x.id]; if (o.t || o.a || o.c !== undefined) pon('items/' + x.id, { ...it, ...o.t ? { t: o.t } : {}, ...o.a ? { a: o.a } : {} }); else aplicaR(pon, k, { V: [{ x, s: o.s, e: o.e }], mas: [], otro: [] }); return { k, i: null }; };

// ---------- Series ----------
const cadaTx = a => a.mes ? `cada mes, el día ${a.mes}` : a.cada > 1 ? a.cada === 2 ? 'un día sí y un día no' : `cada ${a.cada} días` : a.wd ? a.wd.length === 5 && !a.wd.includes(0) && !a.wd.includes(6) ? 'de lunes a viernes' : `los ${lista3(a.wd.map(d => NOM[d] + (/s$/.test(NOM[d]) ? '' : 's')))}${a.sem > 1 ? `, cada ${a.sem} semanas` : ''}` : a.sem > 1 ? `cada ${a.sem} semanas` : a.sem1 ? 'cada semana' : 'todos los días';
function ordenSerie(l) {
  const f = frase2(l), sg = f.z.match(/ (?:y |e |luego )?(?:(?:a|en|por) la (?:manana|dia) siguiente|al? (?:dia siguiente|otro dia|siguiente dia)|el dia siguiente|la manana siguiente)\b/); let f2 = null;
  if (sg) { f2 = frase2(f.o.slice(sg.index + sg[0].length)); f.o = f.o.slice(0, sg.index); }
  const a = alcance(f); if (f2) { const b = alcance(f2); if (!a.rep && b.rep) Object.assign(a, { cada: b.cada, wd: b.wd, rep: true }); if (!a.fin && b.fin) Object.assign(a, { hasta: b.hasta, fin: b.fin }); }
  const nuevo = a.cada > 1 || a.mes || a.sem > 1 || f2 || a.tramo || a.rep && (a.fin || a.tot || a.mom); if (!a.rep) return false;
  const q = cuando2(f); if (a.mom && !q.anc && q.s === null) q.anc = a.mom; if (!nuevo && !q.anc) return false; // lo semanal simple ya lo hace la agenda de siempre
  const t0 = titulo(f.o), t = t0.length < 2 ? t0 : suyo(t0) || breve(t0); if (t.length < 2) return pregunta2('¿Qué agendo en esa serie, señor?', l, x => x + ' ' + l);
  if (q.s === null && !q.anc) return pregunta2(`¿A qué hora, señor? También puede ser "al despertar", "antes de dormir" o "después de" algo.`, l, x => l + ' ' + (/^\d/.test(sig(x)) ? 'a las ' : '') + x);
  let c2 = null; if (f2) { const q2 = cuando2(f2); if (q2.s === null && !q2.anc) q2.anc = 'ini'; c2 = { t: titulo(f2.o), q: q2, dur: q2.dur || q.dur || 30 }; if (c2.t.length < 2) c2 = null; }
  const dur = q.e ? q.e - q.s : q.dur || c2?.dur || duraDe(t); if (a.desde === today() && (q.s !== null && q.s <= nowM() || q.anc === 'ini' && nowM() > 480)) a.desde = add(a.desde, a.cada > 1 || !a.rep ? 1 : 1);
  const D = fechasDe(a).filter(k => horaEn(k, q, dur) !== null), sid = 's' + nid(); if (!D.length) return dice(q.anc?.[2] ? `No encuentro "${q.anc[2]}" en esos días, señor, así que no sé dónde ponerlo.` : 'No hay ningún día que calce con eso, señor.') || true;
  const s0 = horaEn(D[0], q, dur), man = q.anc && D.some(k => horaEn(k, q, dur) !== s0);
  return proponOrden([`${t}: ${cadaTx(a)}, ${ANC(q)}, ${H(dur)}.`, c2 ? `Y al día siguiente, ${ANC(c2.q)}: ${c2.t}, ${H(c2.dur)}.` : '', `Serían ${rangoTx(D)}.${a.fin ? '' : ' Si quiere otro final, dígame "por 2 meses" o "hasta marzo".'}`, `El primero, ${cuandoD(D[0])} a las ${T(s0)}${man ? '; la hora cambia según el día' : ''}. No muevo nada más.`], `${t}: serie agendada, ${cuantos(D.length, 'vez', 'veces')}.`, pon => {
    const N = []; for (const k of D) { const s = horaEn(k, q, dur); N.push(poneEv(pon, k, t, s, Math.min(1439, s + dur), { r: sid })); if (c2) { const k2 = add(k, 1), s2 = horaEn(k2, c2.q, c2.dur); if (s2 !== null) N.push(poneEv(pon, k2, c2.t, s2, s2 + c2.dur, { r: sid })); } }
    pon('yo/main', { ...S.yo.main, series: { ...S.yo.main?.series, [sid]: { t, cada: a.cada, dur, q, ...c2 ? { c2 } : {}, desde: D[0], hasta: D.at(-1) } } }); return N;
  });
}
const pregunta2 = (t, l, f) => { CH.pregunta = x => responde(f(x)); dice(t); return true; };
// "No me eché la crema": si es una serie de cada N días, se corre toda. También "corre la serie de la crema un día".
function correSerie(sid, k0, d) {
  const M1 = cfg().series[sid], w = ensayar(pon => {
    const E1 = []; for (const w in S.cal) for (const ev of S.cal[w].ev) if (ev.r === sid && ev.k >= k0 && !(ev.k === k0 && false)) E1.push(ev);
    const mueve = E1.filter(ev => ev.k > k0 || ev.k === k0 && k0 >= today()); for (const ev of mueve) sacaCal(pon, ev.i);
    for (const ev of mueve) { const k = add(ev.k, d), es2 = M1.c2 && sig(ev.t) === sig(M1.c2.t), q = es2 ? M1.c2.q : M1.q, dur = ev.e - ev.s, s = horaEn(k, q, dur) ?? ev.s; meteCal(pon, { ...ev, k, s, e: Math.min(1439, s + dur) }); }
    if (k0 < today()) { const x = plan(k0).find(x => calDe(x.o)?.ev.r === sid); if (x) pon('days/' + k0, { ...S.days[k0], est: { ...S.days[k0]?.est, [x.id + x.s]: 0 } }); if (d) { const t0 = E1.find(ev => ev.k === k0); if (t0) { const k = add(k0, d), s = horaEn(k, M1.q, M1.dur) ?? t0.s; meteCal(pon, { ...t0, i: 'mio' + nid(), k, s, e: s + M1.dur }); } } }
    pon('yo/main', { ...S.yo.main, series: { ...S.yo.main.series, [sid]: { ...M1, hasta: add(M1.hasta, d) } } }); return {};
  }).w;
  callado(() => guardar(w, 'Serie corrida.')); const n = proxSerie(sid); dice([`Listo, señor. Moví toda la serie de ${M1.t} ${cuantos(d, 'día', 'días')}.`, n ? `La próxima es ${cuandoD(n.k)}, a las ${T(n.s)}, y termina el ${F(add(M1.hasta, d), { day: 'numeric', month: 'long' })}.` : ''], [['Deshacer', HACE.deshacer]]); return true;
}
const evSerie = sid => Object.values(S.cal).flatMap(w => w.ev).filter(ev => ev.r === sid).sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : a.s - b.s), proxSerie = sid => evSerie(sid).find(ev => ev.k > today() || ev.k === today() && ev.e > nowM());
const serieDe = t => { const R = raices(t); return R.length ? Object.entries(cfg().series || {}).find(([, m]) => nombra(m.t, R) || R.some(r => r.length > 3 && raices(m.t).includes(r)) || m.c2 && nombra(m.c2.t, R)) : null; };
function ordenCorre(z) {
  let m = z.match(new RegExp(`^(?:corre|mueve|pasa|atrasa|posterga|adelanta) (?:toda )?(?:la )?serie (?:de|del) (.+?) (${NU}) dias?$`)); if (m) { const s = serieDe(m[1]), n = s && proxSerie(s[0]); if (!s) return dice('No encuentro esa serie, señor.') || true; if (!n) return dice('Esa serie ya terminó, señor.') || true; return correSerie(s[0], n.k, nW(m[2])); }
  if (m = z.match(/^(?:hoy |ayer |anoche |al final )?(?:no (?:me |pude |lo |la )*(?:hice|eche|echar(?:me)?|puse|poner(?:me)?|aplique|aplicar(?:me)?|tome|tomar|use|cumpli|fui)|(?:me )?(?:olvide|salte|falte)(?: de| a)?(?: tomar| echarme| ponerme| hacer)?)(?: (?:con|a|al|el|la|los|las|mi|una?))* (.+?)(?: (?:hoy|ayer|anoche))?$/)) {
    const s = serieDe(m[1]); if (!s || !(s[1].cada > 1)) return false; const L = evSerie(s[0]).filter(ev => sig(ev.t) === sig(s[1].t) && (ev.k < today() || ev.k === today() && ev.s <= nowM() + 90)), u = L.at(-1); if (!u) return dice(`Aún no le tocaba ${s[1].t}, señor.`) || true;
    if (s[1].c2 && nombra(s[1].c2.t, raices(m[1])) && !nombra(s[1].t, raices(m[1]))) return false; return correSerie(s[0], u.k, Math.max(1, Math.round((P(today()) - P(u.k)) / 864e5)));
  }
  return false;
}

// ---------- Copiar un día ----------
function ordenCopia(l) {
  const f = frase2(l); let m, src, resto; const Q = '(?:(?:el|la|los|del?|al?|que|mi|mis|dia|horario|horarios|agenda|un|lo) )*';
  if (m = f.z.match(/^(?:copia|repite|duplica|clona|pasa)\w* (?:(?:el|mi|la|toda) )*(?:horario |agenda |semana )?(?:de )?esta semana (?:a|en|para|hacia) (?:la )?(?:proxima semana|semana que viene|proxima)$/)) { const L0 = lunes(today()); return copiaA([...Array(7)].map((_, i) => [add(L0, i), add(L0, i + 7)]), 'esta semana', 'la próxima'); }
  const como = f.z.match(new RegExp(`\\b(?:como|igual(?:es)?|similar(?:es)?|parecid[oa]s?|identic[oa]s?)\\b (${Q})(${FE})(?=\\s|$)`));
  if (como && /\b(?:horario|dia|dias|ser|sera|seran|sean|sea|son|quede|queden|quiero que|haz|pon|copia|lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|manana)\b/.test(f.z)) { src = como[2]; f.o = (f.o.slice(0, como.index) + ' ' + f.o.slice(como.index + como[0].length)).trim(); resto = f; }
  else if (m = f.z.match(new RegExp(`^(?:copia|repite|duplica|clona)\\w* (${Q})(${FE}) (?:a|al|para|en|hacia|el|los)\\b`))) { src = m[2]; f.o = f.o.slice(m[0].length - (m[0].match(/\S+$/)[0] === 'los' ? 3 : 0)); resto = f; }
  else if (m = f.z.match(new RegExp(`^(?:copia|repite|duplica|clona)\\w* (?:el )?(?:horario|dia|agenda) (${Q})(${FE})$`))) return pregunta2('¿A qué día lo copio, señor?', l, x => l + ' al ' + x.replace(/^(?:al?|el|para el) /i, ''));
  else return false;
  const ven = resto.corta(/\b(?:solo |solamente )?(?:en |por |de )?(?:la |las )?mananas?\b(?= (?:de|del)|$)|\bhasta (?:el )?(?:mediodia|almuerzo)\b/) && !/^manana$/.test(resto.z) ? [0, 720] : resto.corta(/\b(?:solo |solamente )(?:en |por )?la tarde\b/) ? [720, 1140] : resto.corta(/\b(?:solo |solamente )(?:en |por )?la noche\b/) ? [1110, 1440] : [0, 1440];
  const k0 = aFecha(src, { pas: true }), a = alcance(resto); let D; if (!k0) return false;
  if (a.wd) D = fechasDe({ ...a, desde: a.desde }); else { const g = resto.z.match(new RegExp(FE)), k = g && aFecha(g[0]); if (!k) return pregunta2(`¿Qué días quiere que sean como ${cuandoD(k0)}, señor?`, l, x => l + ' ' + (/^(?:los|el|mis)/.test(sig(x)) ? x : 'los ' + x)); D = a.rep ? fechasDe(a) : [k]; }
  D = D.filter(k => k !== k0 && (k > today() || k === today() && nowM() < 300 || D.length === 1)); if (!D.length) return dice('No me queda ningún día por cambiar, señor.') || true;
  return copiaA(D.map(k => [k0, k]), 'el ' + F(k0, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''), null, ven);
}
function copiaA(Ps, de, aa = null, [v0, v1] = [0, 1440]) {
  const base1 = k0 => plan(k0).filter(x => !x.f && !x.w && x.s >= v0 && x.s < v1 && !esTrat(x) && !calDe(x.o)?.ev.r).map(x => { const ev = x.o && calDe(x.o)?.ev; return { t: x.t.trim(), s: x.s, e: x.e, c: ev?.c || '', ...ev?.l ? { l: ev.l } : {} }; }), M0 = base1(Ps[0][0]);
  if (!Ps.some(([k]) => base1(k).length)) return dice(`No tengo guardado el horario ${de.replace(/^el /, 'del ')}, señor. Mi agenda empieza el ${F(add(Object.keys(S.cal).sort()[0] || today(), 0), { day: 'numeric', month: 'long', year: 'numeric' })}. Dígame otro día parecido.`) || true;
  const D = Ps.map(p => p[1]).sort(), qt = {}, queda = {};
  const f = pon => { const N = []; for (const [k0, k] of Ps) { const B = base1(k0); for (const x of plan(k).filter(x => !x.f && !x.w && x.s >= v0 && x.s < v1 && !esTrat(x) && !calDe(x.o)?.ev.r)) { if (B.some(b => sig(b.t) === sig(x.t) && b.s === x.s && b.e === x.e)) continue; const unico = ['familia', 'otro'].includes(x.a) && !B.some(b => sig(b.t) === sig(x.t)); if (unico) { queda[nomb(x)] = (queda[nomb(x)] || 0) + 1; continue; } if (!B.some(b => sig(b.t) === sig(x.t))) qt[nomb(x)] = (qt[nomb(x)] || 0) + 1; sacaDe(pon, k, x.id, x.s); } for (const b of B) if (!plan(k).some(x => !x.f && sig(x.t) === sig(b.t) && x.s === b.s && x.e === b.e)) N.push(poneEv(pon, k, b.t, b.s, b.e, b)); } return N; };
  ensayar(f); const Q = Object.entries(qt), Z = Object.entries(queda); for (const o of [qt, queda]) for (const c in o) delete o[c];
  return proponOrden([aa ? `Copio ${de} a ${aa}, señor.` : `${D.length === 1 ? cuandoD(D[0]).replace(/^./, c => c.toUpperCase()) + ' quedaría' : rangoTx(D).replace(/^./, c => c.toUpperCase()) + ', quedarían'} como ${de}${v1 < 1440 || v0 ? `, solo de ${T(v0)} a ${T(v1)}` : ''}:`, Q.length ? `Se quita: ${lista3(Q.slice(0, 6).map(([t, n]) => n > 1 ? `${t} (${n})` : t))}.` : '', Z.length ? `No toco: ${lista3(Z.slice(0, 4).map(z => z[0]))}.` : ''], `Horario copiado: ${cuantos(D.length, 'día', 'días')} como ${de}.`, f, { html: aa ? '' : `<div class="reac">${M0.map(b => `<p>${T(b.s)} a ${T(b.e)}: ${E(b.t)}</p>`).join('')}</div>` });
}

// ---------- Cambiar, quitar, renombrar o pintar en todas sus fechas ----------
const nadaDe = (t, D) => dice([`No encuentro "${t}" en su agenda${D.length ? ` entre el ${F(D[0], { day: 'numeric', month: 'long' })} y el ${F(D.at(-1), { day: 'numeric', month: 'long' })}` : ''}, señor.`, 'Dígame el nombre como aparece en la agenda.']) || true;
function ordenVarios(l) {
  const f = frase2(l); let m;
  // Nombre
  if (m = f.z.match(/^(?:cambia(?:le|r)?|pon(?:le)?|corrige) (?:el )?nombre (?:de(?:l)?|al?) (?:la |los |las |el )?(.+?) (?:por|a|como) (.+)$/) || f.z.match(/^renombra(?:r)? (?:el |la |los |las )?(.+?) (?:por|a|como) (.+)$/) || f.z.match(/^(?:el |la |los |las )?(.+?) (?:ahora |desde ahora )?se (?:llama|llamara|va a llamar) (.+)$/)) {
    const g = f.o, a1 = f.z.indexOf(m[1]), vi = g.slice(a1, a1 + m[1].length), nu = g.slice(g.length - m[2].length).replace(/^./, c => c.toUpperCase()), D = entreDias(today(), FINAG()), B = bloquesDe(raices(vi), D); if (!B.length) return nadaDe(vi, []); const v = nomb(B[0].x);
    return proponOrden([`"${v}" pasaría a llamarse "${nu}": ${cuantos(B.length, 'bloque', 'bloques')}, desde hoy.`], `${v} ahora se llama ${nu}.`, pon => { const ya = new Set(); for (const { k, x } of B) { if (!x.o && ya.has(x.id)) continue; ya.add(x.id); const c = x.cat || (area(nu) === area(x.t) ? '' : claveCol(x)); cambiaEv(pon, k, x, { t: nu, ...x.o ? { c } : {} }); } return []; });
  }
  // Color
  if (m = f.z.match(/^(?:pinta|pon|colorea|cambia|marca)(?:me|le)? (?:el color (?:de(?:l)?|al?) )?(?:(?:todos|todas) )?(?:el |la |los |las |mi |mis )?(.+?) (?:de|en|a|por|con)(?: color)? (rosad[oa]|rosa|verde|morad[oa]|purpura|lila|violeta|amarill[oa]|celeste|cyan|cian|turquesa|azul oscuro|azul|roj[oa]|naranja|anaranjad[oa])$/)) {
    const c = COLW.find(([re]) => re.test(m[2]))[1], B = bloquesDe(raices(m[1]), entreDias(lunes(today()), FINAG())); if (!B.length) return nadaDe(m[1], []); const v = nomb(B[0].x);
    return proponOrden([`Pinto ${v} de ${m[2]}: ${cuantos(B.length, 'bloque', 'bloques')}.`, c === 'rosa' ? 'Lo rosado suma a Pareja en la pestaña Yo.' : ''], `${v}: ahora en ${m[2]}.`, pon => { for (const { k, x } of B) if (x.o) cambiaEv(pon, k, x, { c }); return []; });
  }
  // Quitar
  const g = frase2(l), a = alcance(g); let quita = g.corta(/^(?:quiero |necesito |puedes )?(?:quita|elimina|borra|cancela|suspende|saca|retira|pausa|deja sin)(?:me|r|lo)? /) || g.corta(/^(?:no (?:quiero|voy a|vamos a|tengo que|hay|tendre|tengo)|ya no (?:quiero|voy a|vamos a|tengo que|tengo|hay|hare|tendre|hago|voy al?|habra|va))\b(?: hacer| tener| ir a(?:l)?| mas)*/) || (a.wd || a.dicho) && g.corta(/\bya no (?:quiero|voy a|vamos a|tengo que|tengo|hay|hare|tendre|hago|voy al?|habra|va)\b(?: hacer| tener| ir a(?:l)?| mas)*/);
  const todos = g.corta(/\b(?:tod[oa]s? (?:l[oa]s?|mis?)|cada)\b/); a.tot ||= !!todos; if (quita && todos === null && !a.plural && !a.fin && !a.tot && !a.wd) quita = null;
  if (quita) {
    const D = fechasDe(a), t = titulo(g.o.replace(/\b(?:eventos?|bloques?|actividades?|serie) (?:de |del )?/i, '')); if (!t || /^(nada|todo)$/i.test(t)) return false; const s = serieDe(t), B = bloquesDe(raices(t), D); if (!B.length) return nadaDe(t, D); const v = nomb(B[0].x), K1 = [...new Set(B.map(b => b.k))];
    return proponOrden([`Quito ${v}: ${cuantos(B.length, 'bloque', 'bloques')}, ${rangoTx(K1).replace(/^\d+ días?, /, '')}.`, 'Lo demás no se mueve.'], `${v}: quitado de ${cuantos(K1.length, 'día', 'días')}.`, pon => { for (const { k, x } of B) sacaDe(pon, k, x.id, x.s); return []; });
  }
  // Hora o duración
  if (!(a.dicho || a.tot)) return false; g.o = g.o.replace(/(?:va a )?(?:empieza|empezar[áa]?|comienza|inicia|entro|sea|es|ser[áa]) (?:a|desde) (?:las? )([\d:]+(?: ?[ap]m)?) (?:y|e|,) ?(?:termina|terminar[áa]?|acaba|salgo|sale|hasta) (?:a |hasta )?(?:las? )?/i, 'de $1 a '); g.corta(/^(?:quiero que |necesito que |haz que |que )/); const verbo = g.corta(/^(?:mueve|pasa|cambia|pon|corre|atrasa|adelanta|ajusta|reprograma|alarga|acorta|reduce|extiende)(?:me|r)? (?:la hora (?:de(?:l)?|al?) |el horario (?:de(?:l)?|al?) |la duracion (?:de(?:l)?|al?) )?/), rel = g.corta(new RegExp(`\\b(?:(\\d+) ?(min|minutos|h|horas?) )?(mas tarde|despues|mas temprano|antes)\\b(?! de)`));
  let q, modo; const emp = g.corta(/\b(?:empieza|empezara|empiece|comienza|comenzara|comience|inicia|iniciara|entro|entrare|va a empezar|debe empezar)\b/), ter = !emp && g.corta(/\b(?:termina|terminara|termine|acaba|acabara|acabe|sale|salgo|saldre|va a terminar)\b/), du = g.corta(/\b(?:dura|durara|dure|va a durar|debe durar|tiene que durar)\b/); g.corta(/\b(?:sera|seran|va a ser|van a ser|es|son|sea|sean|quede|quedara|va|iria|se hara|ahora)\b/);
  const pre = frase2(g.o); const q0 = cuando2(pre), R = raices(titulo(pre.o)); if (!R.length) return false; const D = fechasDe(a), B0 = bloquesDe(R, D); if (!B0.length) { if (q0.s === null && !du && !rel) return false; return verbo || emp || ter || du ? nadaDe(titulo(pre.o), D) : false; }
  const x0 = B0[0].x, por = {}; for (const b of B0) (por[b.k] ||= []).push(b.x); const u0 = Object.values(por)[0]; q = cuando2(g, ter ? u0.at(-1).e : emp ? u0[0].s : x0.s);
  const mv = verbo && /adelanta/.test(verbo[0]) ? -1 : rel ? /antes|temprano/.test(rel[3]) ? -1 : 1 : verbo && /atrasa|corre/.test(verbo[0]) ? 1 : 0, delta = mv && (rel?.[1] ? +rel[1] * (rel[2][0] === 'h' ? 60 : 1) : q.dur);
  let hz, tx; const v = nomb(x0);
  if (delta && q.s === null) { hz = L => L.map(x => [x, x.s + mv * delta, x.e + mv * delta]); tx = `${v}: ${H(delta)} ${mv < 0 ? 'antes' : 'después'}`; }
  else if (q.s !== null && q.e !== null) { hz = L => L.length === 1 ? [[L[0], q.s, q.e]] : L.map((x, i) => [x, i ? Math.max(x.s, q.s) : q.s, i === L.length - 1 ? q.e : Math.min(x.e, q.e)]); tx = `${v}: de ${T(q.s)} a ${T(q.e)}`; }
  else if (q.s !== null && ter) { hz = L => { const x = L.at(-1); return [[x, Math.min(x.s, q.s - 15), q.s]]; }; tx = `${v} termina a las ${T(q.s)}`; }
  else if (q.s !== null && emp && (u0.length > 1 || x0.a === 'trabajo')) { hz = L => L.filter((x, i) => !i || x.s < q.s).map((x, i, A1) => [x, i === A1.length - 1 || x.e > q.s ? q.s : x.s, Math.max(x.e, q.s)]).map(([x, s, e], i) => i ? [x, s, e] : [x, q.s, Math.max(x.e, q.s + 15)]); tx = `${v} empieza a las ${T(q.s)}`; }
  else if (q.s !== null) { hz = L => { const x = L.slice().sort((p, r) => Math.abs(p.s - q.s) - Math.abs(r.s - q.s))[0], d = q.dur || x.e - x.s; return [[x, q.s, Math.min(1439, q.s + d)]]; }; tx = `${v}: a las ${T(q.s)}${q.dur ? `, ${H(q.dur)}` : ''}`; }
  else if (q.dur && (du || verbo)) { hz = L => L.map(x => [x, x.s, Math.min(1439, x.s + q.dur)]); tx = `${v}: dura ${H(q.dur)}`; }
  else if (q.anc) { hz = (L, k) => { const x = L[0], d = q.dur || x.e - x.s, s = horaEn(k, q, d); return s === null ? [] : [[x, s, s + d]]; }; tx = `${v}: ${ANC(q)}`; } else return false;
  const K1 = Object.keys(por).filter(k => hz(por[k], k).some(([x, s, e]) => x.s !== s || x.e !== e)); if (!K1.length) return dice(`${v} ya está así, señor.`) || true;
  return proponOrden([`${tx}. ${rangoTx(K1).replace(/^./, c => c.toUpperCase())}.`, `Antes: ${T(x0.s)} a ${T(ter ? u0.at(-1).e : x0.e)}. Lo demás no se mueve.`], tx + `, en ${cuantos(K1.length, 'día', 'días')}.`, pon => K1.flatMap(k => hz(por[k], k).filter(([x, s, e]) => x.s !== s || x.e !== e).map(([x, s, e]) => cambiaEv(pon, k, x, { s, e }))));
}
const COLW = [[/^rosa/, 'rosa'], [/^verde/, 'verde'], [/^(morad|purp|lila|viol)/, 'purpura'], [/^amar/, 'amarilla'], [/^(cel|cya|cia|turq)/, 'cyan'], [/^azul osc/, 'azul oscuro'], [/^azul/, 'azul'], [/^roj/, 'roja'], [/^(nar|anar)/, 'naranja'], [/^(gris|plom)/, 'gris']];
const claveCol = x => ({ salud: 'amarilla', comida: 'verde', ruta: 'purpura', trabajo: 'cyan', aseo: 'azul', casa: 'azul oscuro', familia: 'roja', salida: 'rosa', descanso: 'gris' })[x.a] || '';

// ---------- Mapas, metas, hábitos y ajustes ----------
function ordenAjuste(l) {
  const f = frase2(l), z = f.z; let m; const orig = (i, mm = m) => { const j = z.lastIndexOf(mm[i]); return f.o.slice(j, j + mm[i].length).trim().replace(/^./, c => c.toUpperCase()); }, mapaDe = t => { const R = raices(t); return Object.entries(S.mapas).find(([, x]) => nombra(x.t, R)); };
  const hecho1 = t => dice([t], [['Deshacer', HACE.deshacer]]) || true, sal = (w, t) => { callado(() => guardar(w, t)); return hecho1(t); }, cf = (o, t) => sal({ 'yo/main': { ...S.yo.main, ...o } }, t);
  if (m = z.match(/^(?:agrega|anade|crea|pon|suma|abre)(?:me|r)? (?:una? )?(?:tema |mapa )?(?:nuevo )?(?:de |llamado )?(.+?) (?:a|en) (?:mis |los |el |mi )?mapas?(?: mental(?:es)?)?$/) || z.match(/^(?:crea|agrega|haz|abre)(?:me)? (?:un )?(?:nuevo )?mapa(?: mental)? (?:de |del |para |sobre |llamado )?(.+)$/)) { const t = orig(1).replace(/^(?:el tema (?:de )?|la idea (?:de )?)/i, '').replace(/^./, c => c.toUpperCase()); if (mapaDe(t)) return dice(`Ya tiene un mapa de ${t}, señor.`) || true; return sal({ ['mapas/' + nid()]: { t, n: Date.now(), h: [] } }, `Agregué ${t} a sus mapas, señor.`); }
  if (m = z.match(/^(?:agrega|anade|pon|suma)(?:le|me)? (?:la rama |la idea |el paso |una rama (?:de )?)?(.+?) (?:a|al|en|en el) (?:mapa (?:de |del )?|tema (?:de |del )?)(.+)$/)) { const q = mapaDe(m[2]); if (!q) return dice(`No tengo un mapa de ${m[2]}, señor. ¿Lo creo?`, [['Sí, créelo', () => ordenAjuste('crea un mapa de ' + m[2]), 1], ['No', NO1]]) || true; const t = orig(1); return sal({ ['mapas/' + q[0]]: { ...q[1], h: [...q[1].h || [], { t, h: [] }] } }, `Agregué "${t}" al mapa ${q[1].t}, señor.`); }
  if (m = z.match(/^(?:quita|borra|elimina)(?:me)? (?:el )?mapa(?: mental)? (?:de |del )?(.+)$/) || z.match(/^(?:quita|borra|elimina)(?:me)? (.+?) de (?:mis |los )?mapas?(?: mentales)?$/)) { const q = mapaDe(m[1]); if (!q) return dice('No encuentro ese mapa, señor.') || true; return dice([`¿Quito el mapa ${q[1].t}, con sus ${cuantos((q[1].h || []).length, 'rama', 'ramas')}?`], [['Sí, quitarlo', () => sal({ ['mapas/' + q[0]]: null }, `Quité el mapa ${q[1].t}, señor.`), 1], ['No', NO1]]) || true; }
  if (m = z.match(/^(?:(?:mi )?(?:meta|objetivo)(?: es| sera)? )?(?:quiero |voy a |debo |necesito )?entrenar (\d|un|una|dos|tres|cuatro|cinco|seis|siete) (?:veces|dias)(?: (?:por|a la|cada|en la)? ?semana)?$/)) { const n = Math.min(7, nW(m[1])); return cf({ entMeta: n }, `Su meta ahora es entrenar ${cuantos(n, 'vez', 'veces')} por semana, señor.`); }
  if (m = z.match(new RegExp(`^(?:(?:mi )?(?:meta|objetivo)(?: es| sera)? )?(?:quiero |voy a |debo )?leer (${NU}) libros?(?: (?:al|en el|este|por|en) (?:ano|2027))?$`))) { const n = nW(m[1]), ph = M2 => cf({ libMeses: M2 }, `Su meta de lectura ahora es ${cuantos(12 / M2, 'libro', 'libros')} al año, uno cada ${M2 === 1 ? 'mes' : M2 + ' meses'}, señor.`), X = [1, 2, 3, 4, 6].find(x => 12 / x === n); if (X) return ph(X); const ar = [6, 4, 3, 2, 1].find(x => 12 / x > n) || 1, ab = [1, 2, 3, 4, 6].find(x => 12 / x < n); return dice(`Llevo la lectura por meses completos, señor. ${n} al año no calza justo. ¿Cuál prefiere?`, [[`${cuantos(12 / ar, 'libro', 'libros')} al año`, () => ph(ar)], ...ab && ab !== ar ? [[`${cuantos(12 / ab, 'libro', 'libros')} al año`, () => ph(ab)]] : []]) || true; }
  if (m = z.match(/^(?:quiero |voy a |debo )?leer (\d+) paginas(?: (?:al|por|cada) dia| diarias)?$/)) return cf({ leoMeta: Math.min(500, +m[1]) }, `Su meta ahora es leer ${m[1]} páginas al día, señor.`);
  if (m = z.match(/^(?:agrega|anade|crea|pon|suma)(?:me)? (?:un |el |como )?(?:nuevo )?habito (?:de |llamado )?(.+)$/)) { const g = frase2(f.o.slice(z.indexOf(m[1]))), a = alcance(g), t = titulo(g.o), D = a.wd || [0, 1, 2, 3, 4, 5, 6], b = structuredClone(base); b.habits = { ...b.habits, [nid()]: { t, days: D, n: Object.keys(b.habits || {}).length + 1 } }; return sal({ 'base/main': b }, `Agregué el hábito ${t}, ${D.length === 7 ? 'todos los días' : cadaTx({ wd: D, sem: 1 })}, señor.`); }
  if (m = z.match(/^(?:quita|borra|elimina)(?:me)? (?:el )?habito (?:de )?(.+)$/)) { const R = raices(m[1]), q = Object.entries(S.habits).find(([, h]) => nombra(h.t, R)); if (!q) return dice('No encuentro ese hábito, señor.') || true; const b = structuredClone(base); delete b.habits[q[0]]; return sal({ 'base/main': b }, `Quité el hábito ${q[1].t}, señor.`); }
  if (/\bletras?\b/.test(z) && (m = z.match(/\b(mas grande|mas chica|mas pequena|grande|chica|pequena|normal|mediana)\b/))) { const n = /grande/.test(m[1]) ? '1.12' : /chica|pequena/.test(m[1]) ? '.92' : '1'; A.letra({ n }); return dice(`Listo, señor: letra ${n === '1' ? 'normal' : n === '1.12' ? 'grande' : 'chica'}.`) || true; }
  if (/^(?:no me (?:preguntes|pidas confirmacion)|agenda (?:directo|sin preguntar)|hazlo sin preguntar)(?: (?:mas|siempre))?$/.test(z)) return cf({ directo: true }, 'De acuerdo, señor. Lo que agende con hora clara lo guardo sin preguntar.'); if (/^(?:vuelve a preguntar(?:me)?|preguntame (?:siempre|antes)|pide confirmacion)$/.test(z)) return cf({ directo: false }, 'De acuerdo, señor. Vuelvo a preguntar antes de agendar.');
  if (/^(?:sigue escuchando|escuchame siempre|modo conversacion)$/.test(z)) return cf({ seguido: true }, 'De acuerdo, señor. Seguiré escuchando después de cada pregunta.'); if (/^deja de escuchar(?:me)?$/.test(z)) return cf({ seguido: false }, 'De acuerdo, señor. Solo escucho cuando toque Hablar.');
  // Frases propias: "cuando diga modo viaje, haz: quita el entrenamiento esta semana"
  if (m = l.match(/^\s*(?:jarvis[\s,]*)?cuando (?:te |yo )?diga[\s:"“]+(.+?)["”]?[\s,:]+(?:haz|significa|quiere decir|quiero decir|entiende|es)[\s:,"“]+(.+?)["”]?\s*$/i)) { const d = limpia(m[1]), h1 = m[2].trim(); return cf({ frases: [...(cfg().frases || []).filter(x => x.d !== d), { d, h: h1 }] }, `Aprendido, señor. Cuando diga "${m[1].trim()}", haré: ${h1}.`); }
  if (/^(?:que|cuales) (?:frases|ordenes) (?:te ensene|aprendiste|sabes|conoces)$/.test(z)) { const L = cfg().frases || []; return dice(L.length ? ['Me enseñó esto, señor:'] : ['Todavía no me ha enseñado ninguna, señor. Pruebe: "cuando diga modo viaje, haz: quita el entrenamiento esta semana".'], [], L.length ? `<ul class="mut">${L.map(x => `<li>"${E(x.d)}": ${E(x.h)}</li>`).join('')}</ul>` : '') || true; }
  if (m = z.match(/^(?:olvida|borra) (?:la )?(?:frase|orden) (.+)$/)) { const L = cfg().frases || []; return L.some(x => x.d === m[1]) ? cf({ frases: L.filter(x => x.d !== m[1]) }, 'Olvidada, señor.') : dice('No tengo esa frase, señor.') || true; }
  return false;
}
const AYUDA2 = ['mis sábados serán como el 2 de enero', 'cada dos días antes de dormir, crema por 2 meses', 'desde el lunes el desayuno será a las 8', 'quita todos los ordenar cuarto', 'suspende el entrenamiento por dos semanas', 'cambia el nombre de Proyecto IA por Estudio', 'pinta el gimnasio de rosado', 'agrega Inversiones a mis mapas', 'quiero entrenar 5 veces por semana', '¿qué cambios hiciste en mi horario?'];
const CAMBIA = /^(?:haz (?:que )?(?:mis?|los|las|el|la)\b|(?:quiero |necesito |puedes |podrias )?(?:quita|elimina|borra|suspende|copia|repite|duplica|cambia|modifica|pinta|colorea|renombra|ajusta|corrige|actualiza|reemplaza|sustituye|intercambia|reduce|acorta|alarga|extiende|mueve|corre|atrasa|adelanta|pausa|saca)(?:r|me|le|lo|la)?\b)/;
// Prueba cada tipo de orden. true: ya contestó.
function orden(l) {
  l = l.replace(/\bya no (\S+) (?:a|de) las? [\d:]+(?: ?[ap]m)?,? ?(?:sino|si no|ahora) (?:a|de) (las? .+)$/i, '$1 será a $2 siempre');
  const z = limpia(l), a = (cfg().frases || []).find(x => x.d === z); if (a && !CH.alias) { CH.alias = 1; try { responde(a.h); } finally { CH.alias = 0; } return true; }
  if (/^(?:que(?! (?:el|la|los|las|mi|mis|todos|cada) .*(?:sea|sean|quede|queden|tenga|tengan|empiece|termine|dure)\b)|cual|como|cuando|cuanto|cuanta|cuantos|cuantas|donde|quien|por que|dime|tengo|hay|me toca|hoy me toca)\b/.test(z) || /[¿?]/.test(l) && !/^(?:puedes|podrias)/.test(z)) { if (!/^cuando (?:te |yo )?diga\b/.test(z)) return ordenRegistro(z, l); } const y = /[¿?]/.test(l) ? l.replace(/^[¿\s]*(?:puedes|podr[ií]as)\s+/i, '').replace(/\?/g, '').replace(/^(\S+?)(?:ar|er|ir)\b/, (t, r) => /ar$/.test(t) ? r + 'a' : r + 'e') : l;
  const mh = z.match(new RegExp(`^(?:quiero )?(?:cambia|cambiar|modifica|modificar|arregla)(?:me)? (?:mi |el )?horario de (?:los |mis )(${DS})$`)); if (mh && (!PRIV.semanal || cfg().sem1 === PRIV.semanal.id)) return pregunta2(`¿Como qué día quiere sus ${mh[1].replace('sabado', 'sábado')}, señor? Dígame una fecha, por ejemplo "el 2 de enero".`, l, x => `mis ${mh[1]} serán como ${/^(?:el|como)\b/.test(sig(x)) ? x.replace(/^como /i, '') : 'el ' + x}`);
  return !!(ordenRegistro(z, y) || ordenAjuste(y) || ordenCorre(z) || ordenCopia(y) || ordenVarios(y) || ordenSerie(y));
}
