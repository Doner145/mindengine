// Entender lo dicho de corrido, sin comas, como sale del dictado: "recién terminé de entrenar no sudé mucho me bañaré antes de la cena".
// Separa por verbos y mira el tiempo de cada uno: lo que ya hizo, lo que hará, lo que solo cuenta y el motivo. Solo lo que hará va a la agenda.
const VERBOS = 'entrenar bañar duchar almorzar cenar desayunar comer trabajar estudiar leer lavar limpiar ordenar cocinar preparar comprar pagar llamar caminar correr nadar manejar viajar salir ir volver regresar llegar dormir descansar acostar levantar despertar ver escribir enviar mandar revisar terminar acabar empezar comenzar avanzar practicar jugar visitar recoger llevar traer sacar dejar poner hacer tener poder querer necesitar deber sentir estar quedar olvidar demorar tardar sudar cansar pasar perder ganar recuperar retomar adelantar atrasar cancelar arreglar reparar cortar afeitar cepillar peinar vestir alistar planchar barrer trapear tender regar pasear bailar cantar tocar grabar editar publicar programar diseñar invertir ahorrar cobrar retirar depositar reunir conversar hablar mirar escuchar meditar rezar estirar subir bajar entregar presentar firmar imprimir buscar encontrar pedir devolver vender celebrar esperar aprovechar intentar lograr faltar saltar completar echar aplicar tomar usar renovar tramitar inscribir asistir participar acompañar ayudar cuidar despejar relajar organizar planificar postergar quitar parar seguir continuar mover cambiar conocer abrir cerrar armar probar cargar instalar actualizar responder contestar coordinar confirmar almacenar guardar empacar mudar pintar sembrar montar escalar competir venir dar decir sufrir enfermar resfriar pelear discutir regalar invitar alcanzar recordar solicitar surgir ocurrir aparecer romper malograr pinchar chocar mentir sonar cocinar almorzar desocupar liberar abrazar besar conseguir recibir agradecer aprender enseñar estrenar guardar olvidar'.split(' ');
const RAIZ2 = { almorzar: 'almuerz', dormir: 'duerm', acostar: 'acuest', despertar: 'despiert', empezar: 'empiez', comenzar: 'comienz', jugar: 'jueg', volver: 'vuelv', devolver: 'devuelv', pedir: 'pid', seguir: 'sig', vestir: 'vist', probar: 'prueb', mover: 'muev', encontrar: 'encuentr', cerrar: 'cierr', regar: 'rieg', perder: 'pierd', sentir: 'sient', invertir: 'inviert', tender: 'tiend', competir: 'compit', recoger: 'recoj', querer: 'quier', poder: 'pued', conocer: 'conozc' };
const RARO = { // [pasado yo, pasado él, futuro (raíz), presente yo]
  ir: ['fui', 'fue', 'ir', 'voy'], hacer: ['hice', 'hizo', 'har', 'hago'], tener: ['tuve', 'tuvo', 'tendr', 'tengo'], poder: ['pude', 'pudo', 'podr', 'puedo'], poner: ['puse', 'puso', 'pondr', 'pongo'], salir: ['sali', 'salio', 'saldr', 'salgo'], venir: ['vine', 'vino', 'vendr', 'vengo'], estar: ['estuve', 'estuvo', 'estar', 'estoy'],
  querer: ['quise', 'quiso', 'querr', 'quiero'], traer: ['traje', 'trajo', 'traer', 'traigo'], ver: ['vi', 'vio', 'ver', 'veo'], leer: ['lei', 'leyo', 'leer', 'leo'], dar: ['di', 'dio', 'dar', 'doy'], decir: ['dije', 'dijo', 'dir', 'digo'] };
const FORMA = (() => {
  const F1 = new Map(), pon = (w, inf, t) => { w = sig(w); if (!F1.has(w)) F1.set(w, { inf, t }); };
  for (const v of VERBOS) { const x = RARO[v], b = v.slice(0, -2), ar = v.endsWith('ar'), g = b.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/z$/, 'c'), q = RAIZ2[v] || b; pon(x ? x[0] : ar ? g + 'e' : b + 'i', v, 'pas'); pon((x ? x[2] : v) + 'e', v, 'fut'); pon((x ? x[2] : v) + 'emos', v, 'fut'); pon(x ? x[3] : q + 'o', v, 'pre'); pon(ar ? b + 'aba' : b + 'ia', v, 'imp'); }
  for (const v of VERBOS) { const x = RARO[v], b = v.slice(0, -2), ar = v.endsWith('ar'), c = v.endsWith('ir') ? b.replace(/e([^e]*)$/, 'i$1').replace(/^dorm/, 'durm') : b; pon(x ? x[1] : ar ? b + 'o' : c + 'io', v, 'pas3'); pon(ar ? b + 'aron' : c + 'ieron', v, 'pas3'); pon(ar ? b + 'amos' : b + 'imos', v, 'pas'); }
  for (const w of 'ia tarde corte parte pare suba baje di venia salia'.split(' ')) F1.delete(w);
  for (const w of 'es esta era estaba estuvo fue hay habia hubo hacia llovio duele dolio son estan llueve hace hizo dieron'.split(' ')) F1.set(w, { inf: 'estar', t: 'ctx' }); return F1;
})();
const HOMO = /^(?:almuerzo|desayuno|trabajo|bano|entreno|regreso|paseo|juego|camino|estudio|descanso|cuento|gasto|peso|corte|pago|uso|cambio|paro|inicio|pinto|cargo|visito|mando|busco|saco|paso|para|vino|sobre|este|ayuno|ducha|marco|cocino|curso|cobro|envio|recibo|abrazo|beso|baile|canto|toque|pedido|mudo|corro|bajo)$/, CLIT = /^(?:me|te|se|lo|la|los|las|le|les|nos)$/, PREV = /^(?:no|ya|recien|tambien|tampoco|todavia|aun|nunca|casi|yo|ahora|hoy|manana|luego|despues|entonces|pero|y|e|mejor|quizas?|ayer|anoche|final|al|ahi|bueno|solo|asi|apenitas|hace|temprano)$/;
const REFLEX = /^(?:bañar|duchar|acostar|levantar|despertar|alistar|vestir|afeitar|cepillar|peinar|despejar|relajar|lavar|cortar|echar|poner|quedar|reunir|aplicar|inscribir)$/;
const quita1 = (t, re) => { const z = sig(t).length === t.length ? sig(t) : t.toLowerCase(), m = z.match(re); return m ? (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() : t; };
// Giros que solo suavizan: "creo que voy a…", "estaba pensando en…"
const llano = t => [[/\b(?:yo )?(?:creo|pienso|supongo|parece|me parece|siento|imagino) que /, ''], [/\b(?:estaba|estoy|estuve|ando) pensando en (?=\S+(?:ar|er|ir)(?:me|lo|la)?\b)/, 'voy a '], [/\b(?:tengo pensado|tenia pensado|pienso|planeo|pretendo|me gustaria|quisiera|deseo) (?=\S+(?:ar|er|ir)(?:me|lo|la)?\b)/, 'voy a '], [/\brecien acabo de /, 'acabo de '], [/\b(?:me |nos )?(?:falta|toca|queda) (?=\S+(?:ar|er|ir)(?:me|lo|la)?\b)/, 'tengo que '], [/\bhay que (?=\S+(?:ar|er|ir)(?:me|lo|la)?\b)/, 'tengo que ']].reduce((s, [re, p]) => { const z = sig(s), m = z.length === s.length && z.match(re); return m ? s.slice(0, m.index) + p + s.slice(m.index + m[0].length) : s; }, t.normalize('NFC').replace(/\s+/g, ' ').trim());
function oraciones(txt) {
  const W = llano(txt.replace(/^\s*(?:(?:oye|hola|ok|bueno|mira)[\s,]+)*(?:jarvis\b)?[\s,:.]*/i, '')).split(' ').filter(Boolean), Z = W.map(w => sig(w).replace(/[^a-z0-9:]/g, '')), C = [], n = W.length; if (!n || n > 60) return [];
  const infin = i => { while (CLIT.test(Z[i] || '')) i++; return /(?:ar|er|ir)(?:me|lo|la|los|las|le|se|nos)?$/.test(Z[i] || '') && Z[i].length > 1 ? i : -1; };
  for (let i = 0; i < n; i++) {
    const f = !(/^(?:viaje|baile|toque|pase|arme|cargue|cuide|monte|cobre|lleve|deje|cierre)$/.test(Z[i]) && !/é/.test(W[i])) && FORMA.get(Z[i]) || (/^[a-zñáéíóú]{4,}[éí]$/i.test(W[i]) && !/^(?:aqui|alli|ahi|asi|cafe|bebe|jamas|puntapie|colibri)$/.test(Z[i]) && (CLIT.test(Z[i - 1] || '') || /^(?:y|no|ya|hoy|ayer|anoche)$/.test(Z[i - 1] || '')) ? { inf: Z[i].slice(0, -1) + (Z[i].endsWith('e') ? 'ar' : 'er'), t: 'pas' } : null); if (!f) continue; let t = f.t, inf = f.inf, fin = i, j = i; const p = Z[i - 1] || '', cl = CLIT.test(p), pp = Z.slice(Math.max(0, i - 3), i);
    if (HOMO.test(Z[i]) && !(cl && !/^(?:la|los|las)$/.test(p)) && !/^(?:yo|no|luego|entonces)$/.test(p) && !/[óé]$/.test(W[i])) continue;
    if (t === 'pas' && inf.endsWith('ar') && !/é/.test(W[i]) && pp.some(w => /^(?:que|cuando|apenas|bien|como|para)$/.test(w))) continue;
    if (/ó\W*$/.test(W[i])) t = 'pas3'; if ((t === 'pre' || t === 'pas3') && /^(?:termin|acab)/.test(inf) && Z[i + 1] === 'de' && (infin(i + 2) >= 0 || t === 'pas3') && !pp.some(w => w && !PREV.test(w) && !CLIT.test(w) && Z.indexOf(w) >= (C.at(-1)?.b ?? 0) && i - Z.lastIndexOf(w) === 1)) t = 'pas'; // el dictado escribe "terminó" por "terminé"
    if (Z[i] === 'acabo' && Z[i + 1] === 'de') t = 'pas';
    if (/^(?:voy|vamos|iba)$/.test(Z[i])) { t = Z[i] === 'iba' ? 'imp' : 'pre'; if (Z[i + 1] === 'a' && infin(i + 2) >= 0) { fin = infin(i + 2); t = 'fut'; } }
    else if (Z[i] === 'tengo' && Z[i + 1] === 'que' && infin(i + 2) >= 0 || /^(?:debo|quiero|necesito|prefiero|espero)$/.test(Z[i]) && infin(i + 1) >= 0) { fin = infin(Z[i] === 'tengo' ? i + 2 : i + 1); t = 'fut'; }
    else if (inf === 'terminar' && t === 'pas' || inf === 'acabar' && t === 'pas') { if (Z[i + 1] === 'de' && infin(i + 2) >= 0) fin = infin(i + 2); }
    else if (/^(?:poder|querer|lograr|olvidar|intentar)$/.test(inf) && /^pas/.test(t) && infin(i + 1) >= 0) fin = infin(i + 1);
    else if (/^(?:llegar|alcanzar|volver|empezar|comenzar)$/.test(inf) && Z[i + 1] === 'a' && infin(i + 2) >= 0) fin = infin(i + 2);
    else if (inf === 'estar' && t === 'pre') t = /(?:ando|iendo|yendo)$/.test(Z[i + 1] || '') ? 'ger' : 'ctx'; else if (/^(?:sentir|querer|poder|necesitar|tener|deber|esperar)$/.test(inf) && t === 'pre') t = inf === 'tener' && !/^(?:sueno|hambre|sed|frio|calor|ganas|miedo|dolor|gripe|fiebre|mucho|mucha|tanto|tanta)$/.test(Z[i + 1] || '') ? 'tengo' : 'ctx';
    while (j > 0 && CLIT.test(Z[j - 1])) j--;
    while (j > 0 && (PREV.test(Z[j - 1]) || Z[j - 1] === 'que' && Z[j - 2] === 'asi' || Z[j - 1] === 'eso' && Z[j - 2] === 'por' || Z[j - 1] === 'por' && Z[j] === 'eso')) { if (/[.;,]$/.test(W[j - 1]) || /^(?:ayer|anoche)$/.test(Z[j - 1]) && !/^pas/.test(t)) break; j--; }
    // "Terminé de trabajar, en la noche me bañaré": la hora es de lo que viene
    if (C.length && /^(?:pas|pas3|ctx|imp|ger)$/.test(C.at(-1).t) && /^(?:fut|pre)$/.test(t)) { const v = Z.slice(C.at(-1).fin + 1, j).join(' ').match(/(?:^| )((?:en|por) la (?:noche|tarde|manana)|a las? \S+(?: (?:am|pm|y media|y cuarto|de la (?:noche|tarde|manana)))?|(?:el|este) (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|mas tarde|al rato)$/); if (v) j -= v[1].split(' ').length; }
    if (Z[j] === 'al' && Z[j + 1] !== 'final' || Z[j] === 'manana' && /^(?:la|esta|pasado|de|cada)$/.test(Z[j - 1] || '')) j++;
    const a = Z[j - 1] || ''; let causa = /^(?:porque|pues)$/.test(a) || a === 'que' && /^(?:ya|es|puesto)$/.test(Z[j - 2] || ''), corte = causa ? a === 'que' ? j - 2 : j - 1 : j;
    if (a === 'por' && Z[j] === 'que') { causa = true; } else if (!causa && /^(?:que|si|cuando|mientras|donde|quien|como|apenas|hasta|para|cual)$/.test(a)) continue; // depende de otro verbo
    if (C.length && corte <= C.at(-1).fin) continue;
    if (C.length) { C.at(-1).b = corte; } C.push({ a: C.length ? corte : 0, h: i, j, fin, inf, t, causa, neg: Z.slice(j, i).some(w => /^(?:no|tampoco|nunca)$/.test(w)), b: n }); i = fin;
  }
  return C.map(c => ({ ...c, s: W.slice(c.a, c.b).join(' ').replace(/^(?:(?:y|pero|entonces|luego|despu[eé]s|as[ií] que|por eso|porque|adem[aá]s|tambi[eé]n|bueno)\s+)+/i, '').replace(/[\s,;.]+$/, ''), l: W.slice(c.a, c.b).join(' ').replace(/[\s,;.]+$/, '').replace(/\s+(?:y|e|pero|que|asi que|así que)$/i, ''), W: W.slice(c.a, c.b), Z: Z.slice(c.a, c.b), h: c.h - c.a, j: c.j - c.a, fin: c.fin - c.a, sigue: /\b(?:luego|despues)\b/.test(Z.slice(c.a, c.h).join(' ')) }));
}
// La oración como tarea: "me bañaré en la noche" es "bañarme en la noche"; "voy a llamar a mi mamá" es "llamar a mi mamá".
const sobra = t => { let x = t.replace(/\s+/g, ' ').trim(); for (const re of [/ (?:porque|ya que|puesto que|es que|debido a) .*$/, / para (?:que )?(?:asi )?(?:no )?\S+(?:ar|er|ir)(?:me|lo|la|nos)?(?: (?:un poco|mejor|bien))?$/, / (?:un rato|un ratito|nomas|no mas|rapido|rapidito|de una vez|si o si|tranquilo|otra vez)(?= |$)/, /^(?:y|pero|asi que|entonces|luego|despues|mejor|yo|tambien|ya|por eso|bueno) /, /^(?:y|pero|asi que|entonces|luego|despues|mejor|yo|tambien|ya|por eso|bueno) /]) x = quita1(x, re); return x; };
const DIAZ = /\b(?:hoy|manana|pasado manana|(?:el |este )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/;
function tarea(c, prev = null) {
  const cl = c.Z.slice(c.j, c.fin).filter(w => CLIT.test(w)), base1 = c.fin !== c.h ? c.W[c.fin].toLowerCase().replace(/[^a-zñáéíóúü]/g, '') : c.inf, pre = (c.W.slice(0, c.h).filter((w, i) => !(i >= c.j && CLIT.test(c.Z[i])) && !/^(?:no|ya|yo|tambien|tampoco|recien|casi|solo|pero|y|e|entonces|mejor|asi|que|por$|eso|quizas?|final|bueno|aun|todavia|luego|despues|temprano|al)$/.test(i >= c.j ? c.Z[i] : '') && !(i < c.j && /^(?:y|pero|entonces|bueno)$/.test(c.Z[i]))).join(' '));
  let v = base1, resto = c.W.slice(c.fin + 1).join(' '); const lo = cl.includes('lo') || cl.includes('la') || /(?:lo|la)$/.test(base1) && /(?:ar|er|ir)l[oa]$/.test(sig(base1));
  if (prev && lo && /^(?:hacer|recuperar|retomar|dejar|pasar|terminar|continuar|seguir)/.test(sig(base1))) return sobra(`${prev} ${resto} ${pre}`);
  if (lo && c.obj && !/l[oa]$/.test(v)) { resto = c.obj + ' ' + resto; } else if (lo && c.obj) { v = v.replace(/l[oa]$/, ''); resto = c.obj + ' ' + resto; }
  if (cl.includes('me') && !/me$/.test(v) && REFLEX.test(c.fin !== c.h ? v : c.inf)) v += 'me'; if (lo && !c.obj && !/l[oa]$/.test(v)) v += cl.includes('la') ? 'la' : 'lo';
  if (c.t === 'tengo') { v = ''; resto = resto.replace(/^(?:una?|unos|unas|el|la) /i, ''); }
  const solo = sig(resto).replace(/\b(?:hoy|manana|pasado|temprano|mas tarde|ahora|al rato|(?:en|por|de) la (?:noche|tarde|manana)|a las? \S+|(?:el |este )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|am|pm)\b/g, '').trim();
  if (prev && sig(prev).split(' ')[0] === sig(v) && !solo) return sobra(`${prev} ${resto} ${pre}`);
  return sobra(`${v} ${resto} ${pre}`);
}
// "Avanzar con el proyecto" es la actividad que ya se llama así en la agenda
function nucleoT(t) {
  const m = t.match(/^(?:avanzar|continuar|seguir|retomar|recuperar) (?:con |en |de )?(?:el |la |mi |mis |los |las )?(?!l[oa]s?\b)([a-zñáéíóú].*)$/i); if (!m) return /^leer \d+(?= |$)(?! p[aá]g)/i.test(t) ? t.replace(/^(leer \d+)/i, '$1 páginas') : t;
  const W = m[1].split(' '), h = sig(m[1]).split(' ').findIndex(w => /^(?:hoy|manana|pasado|el|este|en|por|a|antes|despues|luego|lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/.test(w)); for (let j = h < 0 ? W.length : h; j > 0; j--) { const R = raices(W.slice(0, j).join(' ')); if (R.length) for (let i = 0; i < 14; i++) { const x = plan(add(today(), i)).find(x => !x.f && x.a !== 'ruta' && nombra(x.t, R)); if (x) return [nomb(x), ...W.slice(j)].join(' '); } } return m[1];
}
// "No fui al banco": lo que quedó por hacer es "ir al banco".
const quedo = c => sobra([c.fin !== c.h ? c.W[c.fin] : c.inf, ...c.W.slice(c.fin + 1)].join(' ').replace(/\bnada (?:de |del )?/i, '')).replace(/\s+(?:hoy|ayer|anoche|todav[ií]a)$/i, '');
// Los nombres van como los escribe el usuario en su calendario: "Bañarse", "Ordenar cuarto", "Ir al cine". Cortos, sin motivos ni detalles.
const COMIDA1 = { cenar: 'Cena', almorzar: 'Almuerzo', desayunar: 'Desayuno', entrenar: 'Entrenamiento' }, SUYOS = new WeakMap();
function suyo(t) { // si ya tiene un evento así, el mismo nombre
  if (!SUYOS.has(S.cal)) { const M1 = new Map(); for (const w of Object.values(S.cal)) for (const x of w.ev) if (!x.all) { const n = x.t.trim(), c = raices(n).sort().join(); if (c && n.length < 45) { const g = M1.get(c) || {}; g[n] = (g[n] || 0) + 1; M1.set(c, g); } } SUYOS.set(S.cal, M1); }
  const g = SUYOS.get(S.cal).get(raices(t).sort().join()); return g ? Object.entries(g).sort((a, b) => b[1] - a[1])[0][0] : null;
}
function breve(t, dicho = false) {
  let z = t.replace(/\s+/g, ' ').trim(); const q = (re, p = '') => { const y = z.replace(re, p).trim(); if (y.length > 2) z = y; }, inf = /^\S*(?:ar|er|ir|ír)(?:me|se|nos)?(?=\s|$)/i.test(z);
  q(/^(\S+(?:ar|er|ir|ír))(?:me|nos)(?=\s|$)/i, '$1se'); q(/^(?:ir|irse) a (?=\S+(?:ar|er|ir)(?:me|se)?(?:\s|$))/i); q(/ (?:porque|ya que|puesto que|as[ií] que|debido a|aunque|pero|sin falta|un rato|un momento|r[aá]pido|de una vez|lo antes posible)(?= |$).*$/i); q(/ que (?!no\b).*$/i); if (inf) q(/ para .*$/i); if (dicho) return z;
  q(/^(\S+(?:ar|er|ir|ír)) (?:el|la|los|las|mi|mis|un|una|unos|unas) (?=\S)/i, '$1 '); q(/ con (?:el|la|los|las|un|una|unos|unas) (?=\S)/i, ' con '); q(/^cita (?:m[eé]dica )(?=(?:con|en) )/i, 'Cita '); q(/^(cita) en (?:el |la )/i, '$1 con ');
  const v = z.match(/^(\S+?)(?=\s|$)(.*)$/); if (v && COMIDA1[sig(v[1])] && !/^ (?:a|al)\b/.test(v[2])) z = COMIDA1[sig(v[1])] + v[2];
  if (inf && z.split(' ').length > 3) q(/ con (?!mi\b).*$/i); const W = z.split(' '); if (W.length > 5) { const i = W.findLastIndex((w, i) => i > 1 && i < 6 && /^(?:con|en|de|del|para|por|a|al|y|sobre)$/i.test(w)); z = W.slice(0, i > 1 ? i : 5).join(' '); }
  z = z.replace(/(?: (?:con|en|de|del|para|por|a|al|y|e|o|el|la|los|las|un|una|mi|mis|su))+$/i, ''); return z.replace(/^./, c => c.toUpperCase());
}
// En palabras de Jarvis, no las del usuario: "Bañarme" es "se bañará"; "Llamar a mi mamá" es "llamará a su mamá".
function usted(t) {
  const m = t.match(/^(\S*?(?:ar|er|ir))(me|se|lo|la|los|las|le)?(?=\s|$)(.*)$/i); if (!m) return null; const v = m[1].toLowerCase(), k = VERBOS.find(x => sig(x) === sig(v)); if (!k || k === 'ir' && !m[3]) return null;
  if (/^(?:poder|querer|tener)$/.test(k)) return null;
  return `${m[2] ? { me: 'se' }[m[2].toLowerCase()] || m[2].toLowerCase() : ''} ${RARO[k]?.[2] || k}á${m[3]}`.trim().split(' ').map((w, i) => ({ mi: 'su', mis: 'sus', conmigo: 'con usted' })[w] || w).join(' ');
}
// Un comentario corto y humano sobre lo que contó.
function comenta(z) {
  if (/\b(?:dormi mal|no (?:pude )?dorm\w+|desvel\w+)\b/.test(z)) return di('co_dor', 'Siento lo de la mala noche, señor.', 'Hoy conviene llevarla con calma, señor.'); if (/\b(?:quede dormid\w|levante tarde|desperte tarde)\b/.test(z)) return di('co_tar', 'Le pasa a cualquiera, señor.', 'El cuerpo se lo pidió, señor.');
  if (/\b(?:pele[eo]|discuti|murio|fallecio|robaron|perdi|mal dia|fue mal|triste)\b/.test(z)) return di('co_mal', 'Lamento escuchar eso, señor.', 'Lo siento, señor. Estoy aquí para lo que necesite.'); if (/\b(?:rico|bien|genial|gane|logre|excelente|bonito|divertid\w|feliz|content\w)\b/.test(z) && !/\bno\b/.test(z)) return di('co_bien', 'Me alegra, señor.', 'Qué bueno, señor.', 'Eso me gusta oírlo, señor.');
  return '';
}
const HECHO1 = { entrenar: ['Buen entrenamiento, señor.', 'Bien hecho con el entrenamiento, señor.'], almorzar: ['Buen provecho, señor.'], cenar: ['Buen provecho, señor.'], desayunar: ['Buen provecho, señor.'], comer: ['Buen provecho, señor.'], trabajar: ['Buen trabajo hoy, señor.', 'Ya cumplió con el trabajo, señor.'] };
