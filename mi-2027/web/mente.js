// La cabeza de "Surgió algo": entiende la orden como la diría el usuario, la relaciona con lo que ya tiene y reacomoda el día. Todo con reglas propias, sin Claude.

// ---------- Palabras ----------
// Distintas formas de nombrar lo mismo llegan a una sola raíz: "bañarme", "la ducha" y "Bañarse" son "banar".
const SINON = [[/^(entren|gym|gimnas|pesas|calisten)/, 'entren'], [/^(almorz|almuerz|almorc)/, 'almuerzo'], [/^cen(a|ar|o|e|ando|ado|are)$/, 'cena'], [/^desayun/, 'desayuno'], [/^(trabaj|chamba|laburo)/, 'trabajo'], [/^(ban(o|ar|e|ando|ado|are)$|duch)/, 'banar'], [/^(dorm|acost|suen|duerm|durm)/, 'dormir'], [/^(regres|volv|vuelv|lleg)/, 'regresar'], [/^(orden(ar|o|e|ando|ado|are)?$)/, 'ordenar'], [/^(leer|lectura|leo|lei|leyendo|leido)$/, 'leer'], [/^(alist)/, 'alistar'], [/^(com(er|ida|o|a|i|iendo|ido)$|lonch|merend)/, 'comer'], [/^(reunion|junta|meeting)/, 'reunion'], [/^(limpi)/, 'limpiar'], [/^(cort)/, 'cortar'], [/^(llam)/, 'llamar']];
const VACIAS = /^(por|para|con|que|del?|las?|los?|una?|unos|unas|mis?|tus?|sus?|al|el|en|es|se|me|y|o|a|dia|esta?|este|hoy|manana|pasado|tarde|noche|lunes|martes|miercoles|jueves|viernes|sabado|domingo|evento|actividad|bloque|cita|min|minutos|horas?|voy|ire|hacer|tener|tengo|salir|terminar|acabar|empezar|casa)$/;
const tallo = w => w.replace(/(ando|iendo|yendo|ado|ido|are|ere|ire|ar|er|ir|as|es|os|e|i|o|a)$/, (m, _, i) => i > 2 ? '' : m).replace(/gu$/, 'g').replace(/qu$/, 'c').replace(/z$/, 'c');
const raizDe = w => { w = w.replace(/^(\w+(?:ar|er|ir))(?:me|te|se|lo|la|los|las|le|les|nos|selo|sela)$/, '$1'); return SINON.find(([re]) => re.test(w))?.[1] || tallo(w); };
const raices = t => [...new Set(sig(t).replace(/\bmedia tarde\b/g, 'mediatarde').split(/[^a-z0-9]+/).filter(w => w.length > 1 && !VACIAS.test(w) && !/^\d+$/.test(w)).map(raizDe))];
const nombra = (t, R) => { const L = raices(t); return R.length > 0 && R.every(r => L.some(l => l === r || r.length > 4 && l.startsWith(r.slice(0, -1)) || parecida(l, r))); };
const mismo = (a, b) => { const x = raices(a), y = raices(b); return x.length > 0 && x.length === y.length && x.every(r => y.includes(r)); };

// ---------- Cuánto dura y a qué hora suele ser ----------
const DURA = [[/\bban(o|ar\w*)\b|duch/, 30], [/^alist/, 30], [/entren|\bgym\b|gimnasio/, 90], [/almuerz|almorz|\bcena|cenar/, 60], [/desayun/, 30], [/^ver (?!a )/, 120], [/\bcine\b|pelicula|concierto|partido/, 150], [/reunion|entrevista|clase/, 60], [/siesta/, 30], [/dentista|doctor|medic|terapia|clinica|hospital|cita\b/, 60], [/cabello|\bpelo\b|peluquer|barber|facial|manicure?|pedicure?|\bspa\b|masaje|depila/, 60], [/estudi|curso|investig|disen/, 60], [/limpi|lavar|cocin/, 60], [/correr|caminar|bici|yoga/, 45], [/fiesta|cumple|visita/, 120], [/^salida\b/, 90]];
const costumbre = t => { // lo que ya hizo o planeó con ese nombre
  const R = raices(t), o = { n: 0, s: {}, d: {} }; if (!R.length) return o;
  for (const w in S.cal) for (const x of S.cal[w].ev || []) if (!x.all && mismo(x.t, t)) { o.n++; (o.L ||= []).push(x); }
  return o;
};
const comun = L => { const c = {}; let m = null; for (const v of L) { c[v] = (c[v] || 0) + 1; if (m === null || c[v] > c[m]) m = v; } return m === null ? null : +m; };
const duraDe = t => { const z = sig(t), f = DURA.find(([re]) => re.test(z)); if (f && f[1] === 30) return 30; const c = costumbre(t); return c.n ? comun(c.L.map(x => x.e - x.s)) : f ? f[1] : lugar(t) ? 60 : 30; };

// ---------- Pequeños pendientes: toman minutos y no merecen un bloque ----------
const MINI = /^(?:ir a )?(compr|pag|recog|envi|mand|llam|escrib|respond|contest|confirm|renov|imprim|recarg|transfer|deposit|avis|pregunt|cancel|descarg|ped|devolv|firm|felicit|saludar|cargar|bot|sac|reg(?:ar|ue)|public|activ|desactiv|actualiz|inscrib|solicit|agradec|invit|reserv|entreg|dej)\w*\b/;
const esMini = (t, d) => { const z = sig(t); if (d) return d <= 15; return MINI.test(z) && !lugar(t)?.[1] && !/\b(compras|supermercado|mercado|muebles|ropa|carro|auto|casa|terreno|recibo por honorarios|cabello)\b/.test(z) && raices(t).length < 6; };
const minis = (k = today()) => Object.entries(S.lista).filter(([, x]) => x.mini && (x.d ? (x.dk || x.k) === k : k === today() ? (x.k || k) <= k : x.k === k)).map(([id, x]) => ({ id, ...x, tarde: !x.d && !!x.k && x.k < k })).sort((a, b) => !!a.d - !!b.d || (a.s ?? 1440) - (b.s ?? 1440));
// Buen momento del día para hacerlo, sin mover nada: de paso, si hay que ir; en un descanso, si es desde el celular.
function ratoMini(t, k) {
  const de = k === today() ? nowM() + 10 : 480, L = plan(k).filter(x => x.s >= de), z = sig(t), llama = /^(llam|pregunt|felicit|saludar)/.test(z), cuadra = x => ({ k, s: x.s, por: 'al empezar ' + x.t.trim() });
  if (/^(ir a )?(compr|recog|devolv|entreg|dej|deposit|bot|imprim)/.test(z)) { const r = L.find(x => /^(regres|volver)/.test(sig(x.t)) && x.s >= 540) || L.find(x => x.a === 'salida'); if (r) return { k, s: r.s, por: 'de paso, en ' + r.t.trim() + ', a las ' + T(r.s) }; }
  const c = L.find(x => x.a === 'comida' && x.s >= 660 && x.s < (llama ? 1200 : 1320)); if (c) return { k, s: c.e - 15, por: 'al terminar ' + c.t.trim() };
  const g = gaps(plan(k), Math.max(de, 540), 1260)[0]; if (g) return { k, s: Math.ceil(g[0] / 5) * 5, por: 'en un rato libre' };
  return L[0] ? cuadra(L[0]) : k === today() ? ratoMini(t, add(k, 1)) : { k, s: 1140, por: 'en la tarde' };
}

// ---------- Entender la orden ----------
const COSA = '(?:nuevo |nueva )?(?:evento|actividad|recordatorio|tarea|bloque|espacio|tiempo|rato|pendiente|alarma|horario|cita)';
const INICIO = [
  /^(?:oye|hola|ok|okay|bueno|mira|a ver|ya|pues|jarvis|surgio algo|surgio|por favor|porfa(?:vor)?|necesito que|quiero que|quisiera que|me gustaria que|ayudame a|puedes|podrias|recuerdame(?: que)?|acuerdate de|no (?:te )?olvid(?:es|ar|arme)(?: de)?|hazme acordar(?: de)?|me)[\s:,]+/,
  new RegExp('^(?:crea|crear|creame|crees|haz|hazme|hacer|pon|ponme|poner|pongas|mete|meter|inserta|insertar|incluye|incluir|registra|registrar|reserva|reservar|reservame|separa|separar|separame|aparta|apartar|bloquea|bloquear|abre|dame)\\s+(?:(?:en (?:mi|la|el) (?:agenda|calendario|horario))\\s+)?(?:(?:un|una|el|la|otro|otra)\\s+)?' + COSA + '\\b\\s*'),
  /^(?:pon|ponme|poner|mete|crea|crear|registra|incluye|inserta) en (?:mi|la|el) (?:agenda|calendario|horario)\s+/,
  /^(?:agrega|agregar|agregame|agregues|anade|anadir|anademe|agenda|agendar|agendame|programa|programar|programame|anota|anotar|anotame|apunta|apuntame|ponme)\s+(?:en (?:mi|la|el) (?:agenda|calendario|horario)\s+)?(?:(?:un|una|el|la|otro|otra)\s+)?/,
  /^(?:quiero|quisiera|me gustaria|necesito|deseo|tengo que|debo|hay que|me toca|toca|tendria que|voy a)\s+(?=\w*(?:ar|er|ir)(?:me|lo|la|los|las|le|les)?\b)/,
  /^(?:tengo|hay|quiero|necesito|me salio|me surgio)\s+(?:un|una|unos|unas|el|la)\s+/, /^(?:pon|ponme|mete|incluye)\s+(?:(?:un|una|el|la)\s+)?(?=[^\s\d]{3})(?!(?:en|a|de)\b)/, /^tengo\s+(?!que\b)(?=\S)/,
  new RegExp('^(?:un |una |el |la )?' + COSA + '\\b\\s*(?=(?:de|del|para|llamad[oa]|que|con el nombre|:)\\b)'),
  /^(?:que (?:sea|diga|se llame)|llamad[oa](?! (?:con|a|al|de|del|por)\b)|con el nombre(?: de)?|titulad[oa]|sobre|para|de|que|a)\s+(?=\S)/
];
const FINAL = /[\s,.]*(?:por favor|porfa|gracias|en (?:mi|la|el) (?:agenda|calendario|horario)|a mi (?:agenda|calendario|horario))[\s.!]*$/;
const ANTES = /\bantes de(?:l| la| el| mi| los| las| que empiece(?: el| la| mi)?)?\s+|\bprevio al?\s+/, LUEGO = /\b(?:justo |inmediatamente |apenas )?(?:(?:luego|despues|enseguida|seguido|posterior)(?: de que (?:termine|acabe|salga)(?: de)?| de| del| a| al)|al (?:terminar|acabar|finalizar|salir)(?: de| del| con)?|(?:cuando|apenas|ni bien) (?:termine|acabe|salga|llegue|regrese)(?: de| del| con| a)?|terminando|saliendo de|saliendo del|al (?:llegar|regresar|volver)(?: a| de)?)(?: el| la| mi| los| las)?\s+/, CAMBIO = /\b(?:en (?:lugar|vez) de|reemplazando)(?: el| la| mi| l)?\s+/;
const RATOS = [[/\b(?:a|en la) primera hora(?: del dia)?\b|\b(?:muy )?temprano\b/, 360, 540, 'temprano'], [/\b(?:en|por|de|a) la manana\b|\besta manana\b/, 420, 720, 'en la mañana'], [/\b(?:en|por|de|a) la tarde(?:cita)?\b|\besta tarde\b/, 780, 1110, 'en la tarde'], [/\b(?:en|por|de|a) la noche\b|\besta noche\b/, 1110, 1320, 'en la noche'], [/\bal final del dia\b/, 1200, 1320, 'al final del día']];
const TIEMPO = /\b(?:hoy|manana|pasado|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d+)\b/;

// Bloque con el que se compara: "luego del entrenamiento". Hoy, si no terminó; si no, el próximo día que lo tenga.
function bloqueDe(R, k, f, modo) {
  for (let i = 0; i < (f ? 1 : 8); i++) {
    const d = add(k, i), L = plan(d).filter(x => nombra(x.t, R) && (d !== today() || (modo === 'antes' ? x.s : x.e) >= nowM() - (modo === 'antes' ? 0 : 60))); if (!L.length) continue;
    const E1 = L.filter(x => x.a !== 'ruta' || R.includes('regresar')), M1 = E1.length ? E1 : L;
    return { k: d, x: modo === 'luego' && M1[0].a === 'trabajo' ? M1.at(-1) : M1[0] };
  }
  return null;
}
// Texto a { t, k, s, dur, wd, f, a, por: cómo se decidió la hora, mini, dicho: si la hora la dijo el usuario }
function entiende(txt, base = today(), previo1 = null) {
  let o = hablado(txt.normalize('NFC').replace(/\b(?:el |este )?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo),? (?:el )?(?=\d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre))/i, 'el ').replace(/[¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.,;:]+$/, '')), z;
  const pasa = () => { z = o.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); if (z.length !== o.length) o = z; };
  const saca = (re, pone = ' ') => { pasa(); const m = z.match(re); if (m) { o = (o.slice(0, m.index) + (pone.call ? pone(m) : pone) + o.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); pasa(); } return m; };
  saca(FINAL, ''); for (let i = 0, si = true; si && i < 8; i++) si = INICIO.some(re => { pasa(); const m = z.match(re); if (!m || m[0].length >= z.length) return false; return !!saca(re, ''); });
  // Formas de decir la hora y el día
  // "Los martes y jueves" es cada semana; "sáb 9" es ese sábado
  const DS = '(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)'; saca(new RegExp('\\b(?:todos )?los (' + DS + '(?:(?: y |, | )' + DS + ')*)\\b(?! \\d)'), m => /^(?:lunes|martes|miercoles|jueves|viernes)$/.test(m[1]) || /s$|,| y /.test(m[1]) ? ' cada ' + m[1] : m[0]);
  saca(/\b(lun|mie|jue|vie|sab|dom)\.?(?= \d| a las?\b|$)/, m => ' ' + DIAS.find(d => d.startsWith(m[1]))); saca(/\bmar(?= \d)/, ' martes');
  { const g = z.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo),? (\d{1,2})\b(?!:|,?\d| ?(?:am|pm|h|hrs?|horas?|min|minutos|a(?! las?)|-|de la|paginas)\b| de [a-z]+)/); if (g && !/\ba las $/.test(z.slice(0, g.index))) for (let i = 0; i < 62; i++) { const d = add(today(), i); if (P(d).getDate() === +g[2] && wd(d) === DIAS.indexOf(g[1])) { o = (o.slice(0, g.index) + ' ' + F(d, { day: 'numeric', month: 'long' }) + ' ' + o.slice(g.index + g[0].length)).replace(/\bel\s+(?=\d)/, 'el ').replace(/\s+/g, ' ').trim(); pasa(); break; } } }
  let k0 = base, s = null, por = '', f0 = false, rato = null, m, hasta = null;
  // Acostarse temprano es de noche; cenar a las 10, también
  const noct = /\b(?:acostar|dormir)(?:me|se)?\b/.test((pasa(), z)) && saca(/\btemprano\b/), ahora = /\bahora(?: mismo)?\b/.test((pasa(), z)), nw = today();
  if (m = saca(/\b(?:en|dentro de) (\d+(?:\.\d+)?) ?(min|minutos|h|horas?)\b/)) { const n = Math.round(+m[1] * (m[2][0] === 'h' ? 60 : 1)); s = Math.ceil((nowM() + n) / 5) * 5; k0 = nw; f0 = true; por = 'En ' + H(n) + ', como pidió.'; if (s > 1424) s = null; }
  else if (m = saca(/\b(?:en|dentro de) (\d+|una?|dos|tres|cuatro|cinco) (dias?|semanas?)\b/)) { const n = +m[1] || { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 }[m[1]]; k0 = add(nw, n * (m[2][0] === 's' ? 7 : 1)); f0 = true; }
  if (m = saca(/\b(?:el |este |proximo )*(lunes|martes|miercoles|jueves|viernes|sabado|domingo)s? (?:de la (?:proxima|otra) semana|de la semana que viene)\b/)) { k0 = add(lunes(nw), 7 + (DIAS.indexOf(m[1]) + 6) % 7); f0 = true; }
  else if (m = saca(/\b(?:el |este )?(?:proximo )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo) (?:que viene|proximo)\b|\bel proximo (lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/)) { k0 = add(nw, (DIAS.indexOf(m[1] || m[2]) - wd(nw) + 7) % 7 || 7); f0 = true; }
  else if (saca(/\b(?:este |el )?fin de semana\b/)) { k0 = wd(nw) === 0 ? nw : add(lunes(nw), 5); f0 = true; }
  else if (saca(/\b(?:la )?(?:proxima semana|semana que viene|otra semana)\b/)) k0 = add(lunes(nw), 7);
  if (m = saca(/\bantes de las? (\d{1,2})(?::(\d\d))?(?: (am|pm))?\b/)) { const h = +m[1] + (m[3] === 'pm' && +m[1] < 12 || !m[3] && +m[1] < 7 ? 12 : 0); hasta = h * 60 + +(m[2] || 0); }
  saca(/\b(?:desde|de) las? (\d{1,2}(?::\d\d)?(?: (?:am|pm))?) (?:hasta|a) las? (?=\d)/, m => ' ' + m[1] + ' a ');
  // "Avanzar hasta las 5": empieza ahora, o donde diga, y termina a esa hora
  let fin1 = null; if (!/\b(?:a|desde|de) las? \d|\d ?(?:a|-) ?\d/.test(z.replace(/hasta las? \S+/, '')) && (m = saca(/\bhasta las? (\d{1,2})(?::(\d\d))?(?: (am|pm))?\b/))) { fin1 = (+m[1] % 24) * 60 + +(m[2] || 0); if (m[3] === 'pm' && +m[1] < 12 || !m[3] && fin1 < 720 && fin1 <= nowM()) fin1 += 720; if (fin1 > 1439) fin1 = 1439; }
  saca(/\b(\d{1,2}(?::\d\d)?) ?(?:a|-) ?(?:las? )?(\d{1,2}(?::\d\d)?) (?:de|en|por) la (manana|tarde|noche)\b/, m => m[1] + ' a ' + m[2] + (m[3] === 'manana' ? ' am' : ' pm')); saca(/\b(?:esta|durante la|en la) semana\b/);
  saca(/\b(?:a partir de las?|despues de las?|luego de las?|desde las?|como a las?|a eso de las?|sobre las?|tipo|cerca de las?|hacia las?|maso a las?) (?=\d)/, ' a las ');
  for (const [re, a, b, n] of RATOS) if (!/\b(?:a las? )?\d{1,2}(?::\d\d)? de la (?:manana|tarde|noche)/.test(z) && saca(re)) { rato = { a, b, n }; break; }
  // Relación con otro bloque
  let ref = null, modo = null, falta = ''; pasa();
  for (const [re, q] of [[CAMBIO, 'cambio'], [LUEGO, 'luego'], [ANTES, 'antes'], [/\b(?:durante|mientras)(?: el| la| mi)?\s+(?!\d)/, 'durante']]) {
    const g = z.match(re); if (!g) continue;
    const antesT = o.slice(0, g.index).trim(), resto = o.slice(g.index + g[0].length).trim(), W = resto.split(' '), r0 = leer(o.slice(0, g.index) + ' ' + resto, base), kk = f0 ? k0 : r0.f ? r0.k : k0, ff = f0 || r0.f, casa = /\b(?:llegar|llegue|regresar|regrese|volver)\b/.test(g[0]) || /\bcasa\b/.test(sig(resto)) && !raices(resto).length;
    for (let j = W.length; j > 0 && !ref; j--) {
      const X = W.slice(0, j).join(' ').replace(/[,.]$/, ''), R = casa && j === W.length || casa && /casa/.test(sig(X)) ? ['regresar'] : raices(X.replace(/\b\d+\S*/g, '')); if (!R.length) continue;
      const enc = bloqueDe(R, kk, ff, q), cola = W.slice(j).join(' '); if (!enc && !(q === 'antes' && R[0] === 'dormir')) continue;
      if (!antesT && !cola.trim() && q !== 'cambio') continue;
      ref = enc || { k: kk, x: { t: 'dormir', s: 1320, e: 1320 } }; modo = q; o = (antesT + ' ' + cola).trim(); f0 = f0 || r0.f; if (r0.f) k0 = r0.k;
    }
    if (!ref && q !== 'durante' && raices(resto).length && !TIEMPO.test(sig(W[0]))) { falta = resto.replace(/[,.]$/, ''); if (antesT) o = antesT; }
    break;
  }
  const r = leer(o, base); let k = f0 && !r.f ? k0 : r.f || r.wd ? r.k : k0, f = f0 || r.f, dicho = false, d = r.d;
  for (let i = 0, si = true, t1 = r.t; si && i < 6; i++) { si = false; for (const re of INICIO) { const g = sig(t1).match(re); if (g && g[0].length < t1.length && sig(t1).length === t1.length) { t1 = t1.slice(g[0].length); si = true; } } t1 = t1.replace(/(?:^|\s)(?:y|e|a|de|del|el|la|por|para|que|con|en|luego|despues|después)$/i, '').replace(/^(?:y\s+|,\s*)/i, '').replace(/^(?:el |la |mi |los |las )?(\S.*?)\s+(?:es|será|sera|son|serán)$/i, '$1'); r.t = t1 || r.t; }
  let t = r.t.trim().replace(/[,.;:]+$/, ''); if (lugar(t) && !lugar(t)[1]) t = t.replace(/^(?:ir|voy|tengo que ir|ir a)\s+(?:a la|al?|donde el|donde la)\s+/i, ''); t = t.replace(/^./, c => c.toUpperCase());
  const dur = d || (modo === 'cambio' && ref.x.e - ref.x.s) || duraDe(t), hora = r.s !== null && !(r.d && !ahora && !/\d{1,2}(?::\d\d)? ?(?:am|pm)\b|\ba las? \d|\d{1,2}:\d\d|\b\d{1,2} ?(?:a|-) ?\d{1,2}\b/.test(sig(o)));
  if (hora) { s = r.s; dicho = true; if (!/am|pm|:|de la/.test(sig(o).match(/\ba las? \d.*$/)?.[0] || 'am') && s >= 780 && s < 1140) { const c = costumbre(t), h = c.n > 2 ? comun(c.L.map(x => x.s)) : null; if (h !== null && Math.abs(h - (s - 720)) <= 90) s -= 720; } } // "entrenar a las 6": si siempre es de mañana, es de mañana
  else if (s !== null) dicho = true;
  else if (ahora) { s = Math.min(Math.ceil(nowM() / 5) * 5, 1420); k = nw; dicho = true; por = 'Desde ahora.'; }
  const zt = sig(t); if (s !== null && dicho && s < 720 && !/\b(?:am|de la manana)\b/.test(sig(txt)) && (/^cen(?:a|ar)\b/.test(zt) && s >= 300 || /^(?:almuerzo|almorzar)\b/.test(zt) && s < 300 || /\b(?:cine|concierto|discoteca)\b/.test(zt) && s >= 60 && s <= 600)) s += 720; if (noct && s === null) { s = Math.min(1410, Math.max(1290, ...plan(k).filter(x => !x.f && x.s >= 1080).map(x => x.e))); f = dicho = true; por = s === 1290 ? 'Media hora antes de las 22:00.' : 'Apenas termine lo último del día.'; }
  let atras = false, quita = null;
  if (ref && s === null) {
    const x = ref.x, n = x.t.trim(); k = ref.k; f = true; dicho = true;
    if (modo === 'luego') { s = Math.max(x.e, k === nw && x.e < nowM() ? Math.ceil(nowM() / 5) * 5 : 0); por = `Justo después de ${n}, que termina a las ${T(x.e)}.`; }
    else if (modo === 'antes' && x.t === 'dormir') { s = Math.min(1439 - dur, Math.max(1320 - dur, ...plan(k).filter(y => !y.f && y.s >= 1020).map(y => y.e))); por = 'Antes de dormir.'; }
    else if (modo === 'antes') { const libre = x.s - dur >= (k === nw ? nowM() : 0) && !plan(k).some(y => y !== x && !firme(y) && y.s < x.s && y.e > x.s - dur); if (libre || firme(x) || x.t === 'dormir') { s = Math.max(240, x.s - dur); atras = !libre; } else s = x.s; por = x.t === 'dormir' ? 'Antes de dormir.' : `Justo antes de ${n}.`; }
    else if (modo === 'durante') { s = x.s; por = `Durante ${n}.`; }
    else { s = x.s; quita = x; por = `En lugar de ${n}.`; }
  } else if (ref) { k = f ? k : ref.k; if (modo === 'cambio') quita = ref.x; }
  if (previo1 && s === null) { k = previo1.k; s = previo1.s + previo1.dur; f = dicho = true; por = `Después de ${previo1.t}.`; }
  if (hasta !== null && s === null) { s = Math.max(0, hasta - dur); dicho = true; atras = true; por = `Para terminar antes de las ${T(hasta)}.`; if (k === nw && s < nowM()) k = f ? k : add(k, 1); }
  if (dicho && !r.wd && !f && k === nw && s !== null && s + dur <= nowM() && !ahora) k = add(k, 1); // esa hora ya pasó hoy
  if (fin1 !== null && !r.wd) { if (s === null && (k === nw)) { s = Math.min(Math.ceil(nowM() / 5) * 5, 1420); if (!ahora && fin1 - s > 300) s = fin1 - Math.max(60, duraDe(t)); dicho = f = true; por = `Hasta las ${T(fin1)}, como dijo.`; } if (s !== null && fin1 > s) return { t, k, s, dur: fin1 - s, wd: null, f: true, a: area(t), por: por || `Hasta las ${T(fin1)}, como dijo.`, dicho: true, rato: null, mini: false, falta, atras, quita: quita && { k, id: quita.id, s: quita.s }, hd: true }; }
  const mini = !r.wd && modo !== 'cambio' && !(dicho && d > 15) && esMini(t, d);
  return { t, k, s, dur: mini && !d ? 10 : dur, wd: r.wd, f, a: area(t), por, dicho, rato, mini, falta, atras, quita: quita && { k, id: quita.id, s: quita.s }, hd: !!d };
}
// "Bañarme y luego desayunar", "comprar flores y pagar el recibo": varias cosas en una frase.
function parte(l) {
  const VERBO = '(?:\\w+(?:ar|er|ir)(?:me|lo|la|los|las|le|les)?)', z = sig(l).length === l.length ? sig(l) : l.toLowerCase(), o = []; let i = 0, m;
  { const HP = '(?:(?:a|de|desde) las? \\d|de \\d{1,2}(?::\\d\\d)?(?: [ap]m)? a )', g = z.match(new RegExp('^(.*?' + HP + '.*?),? y (?!(?:media|cuarto|diez|veinte|cinco)\\b)(?=.{3,60}? ' + HP + ')')); if (g) { const n = g[0].length, cab = g[1].match(/(?:agenda|agregar?|programar?|pon|crea)\w* (?:un[ao]? )?(\w{4,})/)?.[1]; return [{ l: l.slice(0, g[1].length) }, ...parte(l.slice(n).replace(/^otr[oa](?= )/i, x => cab || x)).map(x => ({ ...x, hereda: true }))]; } } // "dentista el lunes a las 5 y cine el sábado a las 8"
  const re = new RegExp('(?:,| y|, y)? (?:luego|despues|de ahi|a continuacion),? (?!de\\b|del\\b|a\\b|al\\b)|(?:,| y|, y) (?=' + VERBO + '\\b)', 'g');
  while (m = re.exec(z)) { const antes = z.slice(i, m.index), sigue = /luego|despues|de ahi|continuacion/.test(m[0]); if (raices(antes).length && (sigue || new RegExp('\\b' + VERBO + '\\b').test(antes) && !/\bentre\b/.test(antes))) { o.push({ l: l.slice(i, m.index), sigue: o.at(-1)?.va || false, va: sigue }); i = m.index + m[0].length; } }
  o.push({ l: l.slice(i), sigue: o.at(-1)?.va || false }); return o.filter(x => x.l.trim());
}
// Si no dijo la hora: su hora de costumbre, o el primer espacio de esa parte del día.
function buscaHora(r) {
  if (r.s !== null || r.wd || r.mini) return r;
  if (r.rato) for (let i = 0; i < (r.f ? 1 : 7); i++) {
    const k = add(r.k, i), g = gaps(plan(k), Math.max(r.rato.a, k === today() ? Math.ceil((nowM() + 5) / 15) * 15 : 0), r.rato.b).find(g => g[1] - g[0] >= r.dur);
    if (g || r.f && r.rato.b - r.dur > (k === today() ? nowM() : 0)) return Object.assign(r, { k, s: g ? g[0] : Math.max(r.rato.a, k === today() ? Math.ceil(nowM() / 15) * 15 : 0), por: (g ? 'Hay espacio ' : 'Se lo pongo ') + r.rato.n + '.', sug: true });
  }
  const c = costumbre(r.t); if (c.n < 3) return r;
  const L = c.L.filter(x => wd(x.k) === wd(r.k)), s = comun((L.length ? L : c.L).map(x => x.s)); if (r.f || L.length) { if (r.k === today() && s < nowM()) return r; Object.assign(r, { s, por: 'Es tu hora de costumbre.', sug: true }); }
  return r;
}
// Lo mismo, ya agendado a esa hora: mejor avisar que duplicar.
const repetido = r => r.s === null || r.wd ? null : plan(r.k).find(x => mismo(x.t, r.t) && (x.s < r.s + r.dur + 30 && x.e > r.s - 30 || (r.sug || r.hue) && !x.f && (r.k > today() || x.s > nowM())) || x.a === 'comida' && r.a === 'comida' && nombra(r.t, raices(x.t)) && Math.abs(x.s - r.s) <= 180);

// ---------- Reacomodar ----------
// Lo que no se mueve solo: trabajo, citas, salidas y lo que el usuario puso a mano. Lo demás cede.
const firme = x => x.o ? ['trabajo', 'familia', 'salida', 'otro'].includes(x.a) || !!x.g || !!x.w || irOfi(x) || !!lugar(x.t) : x.fix;
const ELAS = ['proyectos', 'influ', 'casa']; // se pueden acortar o partir
// Pone nw = { s, e } en el día k y corre lo que se cruza: primero usa los espacios libres, luego acorta Proyecto IA y parecidos, y solo al final mueve comidas y traslados.
// atras: en vez de empujar hacia más tarde, adelanta lo anterior ("antes del trabajo").
// abre: además parte lo fijo que se cruza, solo si el usuario lo pide.
// `todo`: minutos que se corre cada bloque aunque haya un hueco que lo absorba.
function redistribuye(k, nw, menos = null, atras = false, abre = false, todo = 0) {
  const gira = (s, e) => atras ? [1440 - e, 1440 - s] : [s, e], ya = k === today() ? nowM() : -1, V = [], mas = [], otro = [], warn = [];
  const B = plan(k).filter(x => x.id + '|' + x.s !== menos).map(x => { const [s, e] = gira(x.s, x.e); return { x, s, e, d: e - s, fijo: firme(x) || x.e <= ya || atras && x.s <= ya, va: x.s < ya, elas: ELAS.includes(x.a) }; }).sort((a, b) => a.s - b.s || a.e - b.e);
  const [N0, N1] = gira(nw.s, nw.e); if (abre) for (const b of B) if (b.fijo && b.s < N1 && b.e > N0) b.corta = true;
  const F1 = B.filter(b => b.fijo && !b.corta), tope1 = atras ? 1200 : Math.max(1320, ...B.map(b => b.e)), pon = (b, s, e) => { const [p, q] = gira(s, e); V.push({ x: b.x, s: p, e: q }); };
  for (const b of F1) if (b.s < N1 && b.e > N0) warn.push(b.x.t.trim());
  let c = N1, prev = null;
  for (const b of B) {
    if (b.corta) { if (N0 - b.s >= 5) pon(b, b.s, N0); if (b.e - N1 >= 5) { const [p, q] = gira(N1, b.e); (N0 - b.s >= 5 ? mas : V).push({ x: b.x, s: p, e: q }); } c = Math.max(c, b.e); prev = null; continue; }
    if (b.fijo || b.e <= N0) continue;
    if (b.s < N0 && (b.va && N0 - b.s >= 15 || b.elas && N0 - b.s >= 30)) { // lo parte: antes y después
      const s1 = Math.max(c, N1), sig1 = B.find(y => y !== b && y.s >= Math.min(b.e, s1) && y.e > s1), fin = Math.min(s1 + b.e - N0, sig1 ? sig1.s : tope1);
      if (N0 - b.s >= 5) pon(b, b.s, N0); if (b.elas && fin - s1 >= 30) { const [p, q] = gira(s1, fin); mas.push({ x: b.x, s: p, e: q }); c = fin; }
      prev = null; continue;
    }
    const junto = prev && b.s < prev.eo, pega = junto ? Math.max(b.s, prev.s1 + b.s - prev.s) : 0; let s1 = junto ? pega : Math.max(b.s + todo, c), e1 = s1 + b.d;
    const ob = F1.filter(f => !(f.s < b.e && f.e > b.s)).concat({ s: N0, e: N1 }), tope = (b.x.a === 'comida' || esTrat(b.x)) && !atras ? 1410 : tope1;
    if (s1 === b.s && !ob.some(f => f.s < e1 && f.e > s1)) { c = Math.max(c, b.e); prev = { s: b.s, s1, eo: b.e }; continue; }
    if (!todo && b.elas && b.e - s1 >= Math.max(30, b.d / 2) && !ob.some(f => f.s < b.e && f.e > s1)) { pon(b, s1, b.e); c = Math.max(c, b.e); prev = { s: b.s, s1, eo: b.e }; continue; }
    for (let i = 0; i < 12; i++) { const f = ob.filter(f => f.s < e1 && f.e > s1).sort((p, q) => p.s - q.s)[0]; if (!f) break; if (f.s - s1 >= Math.max(15, b.elas ? 30 : b.d * .6)) { e1 = f.s; break; } s1 = f.e; e1 = s1 + b.d; }
    if (e1 > tope) { if (tope - s1 >= Math.max(15, b.d * .5)) e1 = tope; else { const g = ['proyectos', 'influ', 'casa', 'salud'].includes(b.x.a) && huecos(b.d, add(k, 1), 1, 7, otro)[0]; if (g) otro.push({ x: b.x, ...g }); else warn.push(b.x.t.trim()); continue; } }
    pon(b, s1, e1); c = Math.max(junto ? c : 0, e1); prev = { s: b.s, s1, eo: b.e };
  }
  const h = (s, e) => T(s) + ' a ' + T(e), queda = v => { const m = mas.find(y => y.x === v.x), n = v.x.e - v.x.s - (v.e - v.s) - (m ? m.e - m.s : 0); return n > 4 ? `, ${H(n)} menos` : ''; };
  const ch = [...V.map(v => { const m = mas.find(y => y.x === v.x); return `${v.x.t.trim()}: ${h(v.s, v.e)}${m ? ' y ' + h(m.s, m.e) : ''}${queda(v)}`; }), ...otro.map(v => `${v.x.t.trim()} pasa al ${F(v.k, { weekday: 'long', day: 'numeric' })}, ${h(v.s, v.e)}`)];
  return { V, mas, otro, ch, warn: [...new Set(warn)] };
}
const calDe = o => { for (const w in S.cal) { const ev = S.cal[w].ev?.find(z => z.i === o); if (ev) return { w, ev }; } return null; };
// Dentro de un ensayo: quita un evento propio, y pone uno en su semana.
const sacaCal = (pon, o) => { const h = calDe(o); if (h) pon('cal/' + h.w, { ...S.cal[h.w], ev: S.cal[h.w].ev.filter(z => z !== h.ev) }); return h?.ev; };
const meteCal = (pon, ev) => { const w = lunes(ev.k), d = S.cal[w] || { n: 3, v: Date.now(), ev: [] }; pon('cal/' + w, { ...d, ev: d.ev.concat(ev) }); };
function aplicaR(pon, k, r) {
  const segs = {}, de = id => segs[id] ||= plan(k).filter(z => z.id === id).map(z => ({ s: z.s, e: z.e, o: z.s }));
  for (const v of r.V) if (v.x.o) meteCal(pon, { ...sacaCal(pon, v.x.o), s: v.s, e: v.e }); else Object.assign(de(v.x.id).find(z => z.o === v.x.s) || {}, { s: v.s, e: v.e });
  for (const v of r.mas) if (v.x.o) meteCal(pon, { ...calDe(v.x.o).ev, i: 'mio' + nid(), s: v.s, e: v.e }); else de(v.x.id).push({ s: v.s, e: v.e });
  for (const v of r.otro) if (v.x.o) meteCal(pon, { ...sacaCal(pon, v.x.o), k: v.k, s: v.s, e: v.e }); else { segs[v.x.id] = de(v.x.id).filter(z => z.o !== v.x.s); pon('items/' + nid(), { t: v.x.t, a: v.x.a, date: v.k, s: T(v.s), e: T(v.e), flex: true }); }
  if (Object.keys(segs).length) pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, ...Object.fromEntries(Object.entries(segs).map(([id, L]) => [id, L.map(({ s, e }) => ({ s, e })).sort((a, b) => a.s - b.s)])) } });
}
// Quita un bloque de su día, venga de donde venga.
const sacaDe = (pon, k, id, s) => { const x = plan(k).find(z => z.id === id && z.s === s); if (!x) return; if (x.o) sacaCal(pon, x.o); else pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, [id]: plan(k).filter(z => z.id === id && z.s !== s).map(z => ({ s: z.s, e: z.e })) } }); };

// ---------- Tres prioridades, ya propuestas ----------
function sugiereTop(k) {
  const L = plan(k), O = [], pon = (t, a) => { if (O.length < 6 && !O.some(x => x.a === a && a !== 'mini')) O.push({ t, a }); }, tot = a => L.filter(x => x.a === a).reduce((n, x) => n + x.e - x.s, 0);
  for (const x of L.filter(x => ['familia', 'salida'].includes(x.a) || x.a === 'otro' && x.o || lugar(x.t))) pon(`${x.t.trim()}, ${T(x.s)}`, x.a);
  const cu = fechas(k).find(f => /cumple/.test(sig(f.t))); if (cu) pon('Saludar: ' + cu.t, 'cumple');
  const viejo = minis(k).find(x => !x.d && x.tarde), R = k === today() ? pendientesDe(1)[0] : null;
  if (tot('proyectos')) pon('Proyecto IA: ' + H(tot('proyectos')), 'proyectos');
  if (tot('salud')) pon('Entrenar', 'salud');
  if (viejo) pon(viejo.t, 'mini');
  if (R) pon('Recuperar ' + R.x.t.trim(), 'recu');
  if (tot('trabajo')) pon('Terminar lo más importante del trabajo', 'trabajo');
  if (S.yo.main?.libro) pon('Leer ' + S.yo.main.libro, 'leer');
  for (const x of L.filter(x => x.a === 'casa')) pon(x.t.trim(), 'casa');
  return O.slice(0, 3).map(x => ({ ...x, d: false, au: 1 }));
}
// Las tres del día: lo que escribió el usuario y, en lo que dejó libre, lo sugerido. Lo sugerido se marca solo si ya se cumplió.
function topDe(k) {
  if (k < today()) return [0, 1, 2].map(i => S.days[k]?.top?.[i] || { t: '', d: false });
  const G = S.days[k]?.top || [], usa = new Set(G.map(x => x?.t && sig(x.t))), Su = [0, 1, 2].some(i => !G[i]?.t && !G[i]?.v) ? sugiereTop(k).filter(x => !usa.has(sig(x.t)) && !(x.a === 'proyectos' && G.some(y => y?.au && y.a === 'proyectos'))) : [];
  const ia = plan(k).filter(x => !x.f && x.a === 'proyectos').reduce((n, x) => n + x.e - x.s, 0), alDia1 = x => x.au && ia && /^Proyecto IA: [\dhmin ]+$/.test(x.t) ? { ...x, t: 'Proyecto IA: ' + H(ia) } : x; // las horas, según la agenda de ahora
  return [0, 1, 2].map(i => { const x = G[i]?.t || G[i]?.v ? alDia1(G[i]) : Su.shift() || { t: '', d: false }; return x.m ? x : x.au && !x.d && !['mini', 'recu', 'cumple', 'leer', 'trabajo'].includes(x.a) ? { ...x, d: cumplioArea(k, x.a) } : x.a === 'mini' && !x.d ? { ...x, d: Object.values(S.lista).some(y => y.d && y.t === x.t) } : x; });
}
const cumplioArea = (k, a) => { const L = plan(k).filter(x => x.a === a); return L.length > 0 && L.every(x => estado(k, x).v === 1); };

// ---------- Productividad de ahora ----------
const PESO = { trabajo: 1, proyectos: 1.3, influ: 1.2, salud: 1.3, familia: 1, casa: .8, otro: .8, salida: .7, comida: .5, aseo: .4, ruta: .3, descanso: .2 };
// Solo cuenta lo confirmado o detectado, hasta la hora n. Cada parte se compara con lo que ya tocaba a esa hora, no con el día completo.
function productividad(k = today(), n = k === today() ? nowM() : k < today() ? 1440 : 0) {
  const L = plan(k).filter(x => !x.f), d = S.days[k] || {}, P1 = [], no = []; let hecho1 = 0, total = 0, falta = 0;
  for (const x of L) {
    const w = PESO[x.a] || .8, e = estado(k, x);
    if (x.a === 'descanso') { if (e.v === null && e.duda && x.e <= n) falta++; continue; } // resta: se cuenta abajo
    if (x.e <= n) { if (e.v === 0) no.push(x); if (e.v === null) { if (e.duda) falta++; continue; } total += (x.e - x.s) * w; hecho1 += (x.e - x.s) * w * e.v; }
    else if (x.s < n && (d.en?.[x.id + x.s] !== undefined || d.est?.[x.id + x.s] === 1)) { const m = (n - x.s) * w; total += m; hecho1 += m; }
  }
  for (const h of hiceDe(k)) if (h.e <= n && PESO[h.a] >= 1) { const m = (h.e - h.s) * PESO[h.a]; hecho1 += m; total += m; }
  // Descanso: suma tiempo sin suma de avance. Lo que ya cuenta como no hecho no se resta dos veces.
  let desc = 0; for (const x of descD(k)) if (x.s < n) { const e = Math.min(x.e, n); desc += Math.max(0, e - x.s - ocupa(no, x.s, e)); }
  if (total || desc) P1.push(['Horario', hecho1 / (total + desc), .6]);
  const av = Math.min(1, Math.max(0, (n - 360) / 960)), parte1 = (nom1, h, t, w) => { const toca1 = t * av; if (t && (h || toca1 >= 1)) P1.push([nom1, Math.min(1, h / Math.max(1, Math.floor(toca1))), w, h + ' de ' + t]); };
  parte1('Prioridades', topDe(k).filter(x => x.t && x.d).length, topDe(k).filter(x => x.t).length, .15);
  const Mi = minis(k); parte1('Pequeños pendientes', Mi.filter(x => x.d).length, Mi.length, .1);
  const Hb = habs(k); parte1('Hábitos', Hb.filter(([id, h]) => hecho(id, h, k)).length, Hb.length, .15);
  const w = P1.reduce((a, p) => a + p[2], 0);
  const algo = total || desc || P1.some(p => p[1] > 0), v = w && algo ? Math.round(P1.reduce((a, p) => a + p[1] * p[2], 0) / w * 100) : null, baja = desc && total ? Math.round((hecho1 / total - hecho1 / (total + desc)) * .6 / w * 100) : 0;
  const md = minDesc(k); if (md) P1.push(['Descanso', Math.min(1, md / 240), 0, H(md) + (baja ? `, resta ${baja}` : ''), 'descanso']);
  return { v, P: P1, falta, baja };
}

// ---------- Conversar ----------
// Qué quiso decir con una frase, cuando no pide agendar nada nuevo: { q: qué hacer, ... }, o null.
// Aquí solo se entiende; app.js lo cumple y contesta.
const limpia = t => sig(hablado(t.normalize('NFC'))).replace(/[¿?¡!.,;:"]+(?=\s|$)|^[¿¡"]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:oye|hola|ok|okay|bueno|mira|a ver|pues|jarvis|por favor|porfa|te cuento que|la verdad|surgio algo|fijate que)\s+(?=\S))+/, '').replace(/ (?:por favor|porfa|gracias|jarvis|senor)$/, '');
// Bloque de ese día del que habla: el que está en curso, si no el más cercano a esta hora.
function bloqueHoy(t, k = today()) {
  const R = raices(t); if (!R.length) return null; const n = k === today() ? nowM() : 1440, va = /^(ir|voy|yendo|saliendo|camino)\b/.test(t);
  const L = plan(k).filter(x => !x.f && nombra(x.t, R)), M1 = L.filter(x => va === (x.a === 'ruta' && !R.includes('regresar'))), Q = M1.length ? M1 : L;
  return Q.sort((a, b) => lejos(a, n) - lejos(b, n) || b.s - a.s)[0] || null;
}
const lejos = (x, n) => n >= x.s && n < x.e ? 0 : n < x.s ? x.s - n : n - x.e;
const SENTIR = [
  [/enferm|gripe|resfri|fiebre|me duele|mal del estomago/, { a: 2, e: 2 }, 'enfermo'], [/estresad|abrumad|ansios|nervios|\btens[oa]\b|preocupad|saturad/, { t: 4 }, 'estres'], [/cansad|agotad|sin energia|con sueno|molid|fatigad|sin ganas|sin fuerzas/, { e: 2 }, 'cansado'],
  [/triste|deprimid|desanimad|desmotivad|sin (?:motivacion|animos?)|harto|hartad|solo y |bajonead|\bmal\b|frustrad|decepcionad|no estoy bien|no me siento bien/, { a: 2 }, 'triste'], [/genial|increible|excelente|feliz|content[oa]|emocionad|de maravilla/, { a: 5 }, 'feliz'], [/motivad|con energia|con pilas|activ[oa]\b|recargad|llen[oa] de energia/, { e: 4, a: 4 }, 'motivado'], [/tranquil|relajad|en paz|calmad/, { t: 1, a: 4 }, 'tranquilo'], [/muy bien/, { a: 4 }, 'bien'], [/\bbien\b/, { a: 3 }, 'bien']
];
const PARTES = [[/\b(manana|temprano)\b/, 300, 720, 'la mañana'], [/\btarde\b/, 720, 1140, 'la tarde'], [/\bnoche\b/, 1110, 1440, 'la noche']];
function intencion(txt) {
  const z = limpia(txt), ay = /\b(ayer|anoche)\b/.test(z), k = ay ? add(today(), -1) : today(), w = z.replace(/\b(?:hoy|ayer|anoche|ahora(?: mismo)?|recien|al fin|por fin|al final|finalmente|justo)\b/g, ' ').replace(/\s+/g, ' ').trim(), preg = /[¿?]/.test(txt); let m;
  if (/^(deshaz|deshacer|deshazlo|deshaga|vuelve atras|regresalo|como estaba(?: antes)?|dejalo como estaba|me equivoque|revierte\w*)\b/.test(z)) return { q: 'deshacer' };
  // Foco
  if (/\b(foco|pomodoro|concentrarme|modo concentracion)\b/.test(z) && !preg) { m = z.match(/(\d+(?:\.\d+)?) ?(min|minutos|h|horas?)\b/); return { q: 'foco', no: /^(para|deten|pausa|termina|acaba|quita|cancela)/.test(z), m: m ? Math.round(+m[1] * (m[2][0] === 'h' ? 60 : 1)) : 0 }; }
  // Preguntas
  if (m = z.match(/^(?:que tan |que |como (?:va|esta|voy (?:con|de|en)) (?:mi |la )?|cual es mi |cuanta |mi )?(?:nivel de )?(productiv\w*|rendimiento)\b/) || z.match(/^como (?:va mi dia|voy hoy|va el dia)$/)) return { q: 'productividad' };
  if (/^(?:que (?:me )?(?:recomiendas|sugieres|aconsejas|conviene|deberia hacer|puedo hacer|hago con)|no se que hacer|recomiendame|sugiereme|en que (?:avanzo|aprovecho))|^(?:estoy|ando) (?:aburrid\w*\b.*|libre)$|^(?:tengo|me (?:quedan|sobran)) (?:(\d+) (?:min|minutos|h|horas?)|un rato|tiempo)(?: libres?)?$/.test(z) && !/que puedes/.test(z)) { m = z.match(/(\d+) ?(min|h)/); return { q: 'recomienda', m: m ? +m[1] * (m[2] === 'h' ? 60 : 1) : 0 }; }
  if (preg && (m = z.match(/^(?:estoy|estare|tengo (?:algo|libre|tiempo|planes)|puedo)\b.*/)) || /^(?:estoy|estare) libre (?!hoy$)/.test(z)) { const r = leer(z.replace(/^\S+/, 'x')); if (r.s !== null) return { q: 'libreA', k: r.k, s: r.s }; }
  if (/^cuanto (?:tiempo )?(?:me )?(?:queda|falta|quedan)(?: para (?:terminar|acabar|que termine).*)?$/.test(z)) return { q: 'queda' };
  if (m = z.match(/^(?:cuanto (?:tiempo )?(?:me )?falta (?:para|hasta)|en cuanto(?: tiempo)?) (.+)$/)) { const L = plan(today()).filter(x => x.s > nowM() && nombra(x.t, raices(m[1]))), x = L.find(x => x.a !== 'ruta') || L[0]; if (x) return { q: 'falta', x }; }
  if (m = z.match(/^a que hora (?:es |son |me toca |tengo |empiezo |empieza |debo |tengo que )?(?:el |la |mi |a |que )*(.+)$/)) { const fin = /\b(termin|acab|salg|sale)/.test(z), t = m[1].replace(/\b(?:termino|termina|acabo|acaba|salgo|sale)\b(?: de(?:l)?)?/g, ' '), R = raices(t), b = !fin && bloqueDe(R, today(), false, 'antes') || bloqueDe(R, today(), false, 'luego'); if (b) return { q: 'hora1', fin, ...b, x: fin ? plan(b.k).filter(y => nombra(y.t, R)).at(-1) : b.x }; }
  if (/\b(?:radiacion|rayos (?:uv|ultravioleta)|indice uv|uv|ultravioleta)\b|^(?:necesito|debo (?:usar|llevar|ponerme)|uso|llevo|hace falta) (?:el )?(?:bloqueador|protector solar)\b/.test(z) && z.split(' ').length < 12 && !/\b(?:recuerda\w*|anota|agenda|reunion|estudiar|informe)\b/.test(z)) return { q: 'uv', k: diaDe(z) || today() };
  if (/^(?:va a llover|llovera|llueve|que (?:tiempo|clima|temperatura) (?:hace|hara|hay|habra)|como (?:esta|estara) el (?:clima|tiempo)|(?:el )?clima|necesito (?:paraguas|casaca|abrigo)|(?:llevo|debo llevar) (?:paraguas|casaca|abrigo|bloqueador))\b/.test(z)) return { q: 'clima', k: diaDe(z) || today() };
  if (/^(?:cuales son |que hay en |dime |muestrame )?(?:mis |los )?pendientes(?: pequenos| de hoy)?$|^que pendientes (?:tengo|hay|me quedan)|^que tengo pendiente$/.test(z)) return { q: 'pendientes' };
  if (m = z.match(/^(?:mi prioridad(?: de)?|lo mas importante(?: de| para)?|la prioridad)(?: hoy)? es (.+)$/)) return { q: 'prioridad', t: txt.slice(sig(txt).search(/\bes\b/) + 3).trim().replace(/[.]+$/, '') };
  // Despejar un rato
  if (/^(?:libera|liberame|despeja|despejame|vacia|vaciame|desocupa|desocupame|aligera|aligerame|afloja)\b/.test(z) || /^(?:quiero|necesito|dame|dejame) (?:tener )?(?:libre )?(?:la |el |mi |toda la |todo el )?(?:\w+ )?(?:libre|dia de descanso)\b/.test(z) || /^(?:quiero |necesito |voy a )?(?:descansar (?:hoy|manana|todo el dia)|no hacer nada)|^no quiero hacer nada/.test(z)) {
    const zz = z.replace(/\bpor la manana\b|\bla manana\b|\bmi manana\b/, ' @m '), d = diaDe(zz) || today(), p = /@m/.test(zz) ? PARTES[0] : PARTES.slice(1).find(([re]) => re.test(z)); return { q: 'despeja', k: d, de: p?.[1] ?? 0, a: p?.[2] ?? 1440, n: p?.[3] || 'el día', poco: /aliger|afloj/.test(z) };
  }
  if (preg) return null;
  // Sueño y lectura
  if (/\b(dormi|desperte|acoste|levante)\b/.test(z) && !/^(como|que tal|cuant)/.test(z)) { const H1 = [...z.matchAll(/(\d{1,2})(?::(\d\d))?(?: (am|pm))?(?! ?h)/g)].map(x => +x[1] * 60 + +(x[2] || 0) + (x[3] === 'pm' && +x[1] < 12 ? 720 : 0)); if (H1.length > 1) { let [a, b] = H1; if (/^.*(desperte|levante).*(dormi|acoste)/.test(z)) [a, b] = [b, a]; a = a >= 720 ? a - 1440 : a >= 420 ? a - 720 : a; if (b > a && b - a <= 960 && b - a >= 60) return { q: 'sueno', a, b }; } return { q: /desperte|levante/.test(z) && !/no\b/.test(z) ? 'desperte' : 'suenoEd' }; }
  if ((m = z.match(/(\d+) (?:paginas?|pags?)\b/)) && /\b(lei|avance|leido|llevo|he leido|termine)\b/.test(z)) return { q: 'leo', n: +m[1] };
  // Cómo se siente: solo si lo dice
  if (/^(?:hoy |ya |hoy dia )?(?:no )?(?:estoy|me siento|ando|me encuentro|amaneci|tengo (?:sueno|gripe|fiebre)|me duele)\b/.test(z) && !(/^no /.test(z) && !/bien/.test(z))) { const s = SENTIR.find(([re]) => re.test(z.replace('tengo sueno', 'con sueno'))); if (s && z.split(' ').length < 10) { const v = { ...s[1] }; if (/\b(muy|super|demasiado|totalmente|bastante)\b/.test(z) && s[2] !== 'bien') for (const c in v) if (v[c] === 2) v[c] = 1; else if (v[c] === 4) v[c] = 5; return { q: 'siento', v, n: s[2] }; } }
  // "Trabajo hasta las 8"
  if (m = z.match(/^(?:hoy )?(?:salgo|termino|acabo|saldre|terminare)(?: temprano| antes| tarde)? (?:de |del |con )(?:el |la )?(\w+)(?: temprano| tarde| antes)? a las? (\d{1,2})(?::(\d\d))?(?: (am|pm))?(?: hoy)?$/) || z.match(/^(?:hoy )?(?:me quedo |estoy |sigo |voy a )?(\w[\w ]*?) hasta las? (\d{1,2})(?::(\d\d))?(?: (am|pm))?(?: hoy)?$/)) { const x = plan(k).filter(x => nombra(x.t, raices(m[1])) && x.a !== 'ruta').at(-1); let e = +m[2] * 60 + +(m[3] || 0); if (x) { while (e <= x.s && e < 720) e += 720; if (e > x.s && e < 1440) return { q: 'hasta', k, x, e }; } }
  // Llegué, salí
  if (m = w.match(/^(?:ya )?(?:llegue|estoy llegando|ya estoy|estoy)(?: ya)? (?:a|al|en) (?:el |la |mi )?(casa|gym|gimnasio|trabajo|oficina|chamba)$/)) { const c = m[1] === 'casa' ? /^(regres|volver)/ : /gym|gimn/.test(m[1]) ? /^ir a(l)? .*(entren|gym|gimn)/ : /^ir a(l)? .*(trabajo|oficina)/, x = plan(k).filter(x => c.test(sig(x.t)) && x.s <= nowM() + 45).sort((a, b) => lejos(a, nowM()) - lejos(b, nowM()))[0]; if (x) return { q: 'termina', k, x, llego: m[1] }; if (c.source.startsWith('^(regres')) return { q: 'enCasa' }; if (/gym|gimn/.test(m[1])) { const y = bloqueHoy('entrenar', k); return { q: 'empieza', k, x: y, t: 'Entrenar' }; } }
  // No lo hizo
  if ((m = w.match(/^(?:hoy )?no (?:pude |voy a poder |podre |puedo |alcance a |llegue a |logre |quise |fui a(?:l)? |hice |complete |cumpli (?:con )?|termine )(.+)$/) || w.match(/^(?:me salte|falte a(?:l)?|me perdi) (.+)$/) || w.match(/^no (\w+[ei]\b.*)$/))) { const x = bloqueHoy(m[1], k); if (x && (x.s <= nowM() || ay)) return { q: 'noHizo', k, x }; if (x && !/^no voy|^no ire/.test(w)) return { q: 'noHizo', k, x, fut: true }; }
  // Empieza
  if (m = w.match(/^(?:ya )?(?:(?:estoy |voy |acabo de |me )?(?:empezando|empiezo|empece|empezar|comenzando|comienzo|comence|comenzar|iniciando|inicio|inicie|iniciar|arrancando|arranco|arranque|entrando|entro|entre|pongo|puse)|voy a empezar|me toca empezar|manos a la obra)(?: (?:a|con|el|la|mi|en|al|de))* (.+)$/)) return { q: 'empieza', k, x: bloqueHoy(m[1], k), t: m[1] };
  if (/^(?:ya )?(?:empece|empiezo|estoy empezando|estoy en eso|ya estoy en eso|arranco|comence|comienzo)$/.test(w)) { const x = enHora(k, nowM()) || plan(k).find(x => x.s > nowM() && x.s - nowM() <= 30); if (x) return { q: 'empieza', k, x, t: x.t }; }
  // Termina
  if (m = w.match(/^(?:ya )?(?:(?:acabo de |termino de |ya )?(?:termine|terminado|terminando|terminar|acabe|acabar|acabando|complete|completar|finalice|finalizar|cumpli|sali|salir|saliendo|hice|hacer)|estoy saliendo|voy saliendo)(?: (?:de|con|el|la|mi|del))* (.+)$/)) { const x = bloqueHoy(m[1], k), i = x ? null : miniDe(m[1]); if (x && !(x.s - nowM() > 180 && !ay)) return { q: 'termina', k, x }; if (i) return { q: 'mini', i }; }
  if (/^(?:ya )?(?:termine|acabe|listo|ya esta|lo hice|cumpli|hecho|completado|ya lo hice|esta hecho)$/.test(w)) { const n = nowM(), en = S.days[k]?.en || {}, L = plan(k).filter(x => !x.f), x = L.filter(x => en[x.id + x.s] !== undefined && !S.days[k]?.fin?.[x.id + x.s]).at(-1) || L.filter(x => x.s <= n && n < x.e).pop() || L.filter(x => x.e <= n && n - x.e <= 60).pop(); if (x) return { q: 'termina', k, x }; }
  if (ay) { const t = w.replace(/^(?:me |no |ya )+/, ''), x = bloqueHoy(t, k); return x && !/^no\b/.test(w) ? { q: 'termina', k, x } : { q: 'sinAyer' }; }
  // "Ya almorcé", "me bañé", "compré las flores", "estoy entrenando"
  if (m = w.match(/^(?:ya |estoy |ando |sigo )+(?:yendo (?:a|al) |en (?:el |la |mi )?|haciendo |con (?:el |la )?)?(\w+.*)$/)) { const ger = /^(?:ya )?(?:estoy|ando|sigo)\b/.test(w), x = bloqueHoy((/yendo a/.test(w) ? 'ir ' : '') + m[1], k), i = miniDe(m[1]); if (i && !ger) return { q: 'mini', i }; if (/yendo a/.test(w) && !x) return { q: 'empieza', k, x: null, t: 'ir ' + w.match(/yendo (.*)$/)[1] }; if (x && (ger || x.s - nowM() < 180)) return { q: ger ? 'empieza' : 'termina', k, x, t: m[1] }; if (ger && /^\w+[aei]ndo\b/.test(m[1])) return { q: 'empieza', k, x: null, t: m[1] }; }
  if (/^(?:me |lo |la |le )?\w+[ei]\b/.test(w) && /[éí]\b|[éí](?=\s|$)/.test(txt.split(' ').slice(0, 4).join(' ')) && !/^(voy|quiero|puedo|que|se|de|le)\b/.test(w)) { const t = w.replace(/^(?:me|lo|la|le) /, ''), i = miniDe(t), x = bloqueHoy(t, k); if (i) return { q: 'mini', i }; if (x && x.s - nowM() < 120) return { q: 'termina', k, x }; }
  return null;
}
const miniDe = t => { const R = raices(t); return R.length ? Object.entries(S.lista).filter(([, x]) => !x.d && nombra(x.t, R)).map(([id, x]) => ({ id, ...x }))[0] || null : null; };
// Lo que se puede dejar para otro día en un rato, y dónde cabría.
function despejar(k, de, a, poco) {
  const n = k === today() ? nowM() : 0, extra = [], otro = [], queda = [], va = poco ? ['proyectos', 'influ', 'casa'] : ['proyectos', 'influ', 'casa', 'salud', 'otro'];
  for (const x of plan(k)) { if (x.f || x.s < Math.max(de, n) || x.s >= a) continue; if (firme(x) || !va.includes(x.a)) { if (firme(x)) queda.push(x.t.trim()); continue; } const g = huecos(x.e - x.s, add(k, 1), 1, 10, extra)[0]; if (g) { extra.push(g); otro.push({ x, ...g }); } else queda.push(x.t.trim()); }
  return { V: [], mas: [], otro, warn: [], queda: [...new Set(queda)], ch: otro.map(v => `${v.x.t.trim()} pasa al ${F(v.k, { weekday: 'long', day: 'numeric' })}, ${T(v.s)} a ${T(v.e)}`) };
}
// Solo cambia algo de lo que se acaba de proponer: "mejor a las 8", "mañana", "que dure 20 minutos", "más tarde".
function retoque(txt, r) {
  const z = limpia(txt), t = z.replace(/^(?:(?:no|si|mejor|que sea|ponlo|ponla|pasalo|pasala|muevelo|muevela|cambialo|cambiala|hazlo|dejalo|quiero|prefiero|agendalo|para|y|pero|entonces|solo|que dure|dura|durara|sea|tipo)\s+)+/, ''), o = {}; let m;
  if (m = z.match(/^(?:.*\b)?(?:mas (tarde|temprano)|(?:atrasalo|adelantalo|retrasalo))\b(?:.*?(\d+) ?(min|h))?/)) { const d = (m[2] ? +m[2] * (m[3] === 'h' ? 60 : 1) : 60) * (/temprano|adelant/.test(z) ? -1 : 1); return z.split(' ').length < 7 && r.s !== null ? { s: num1(r.s + d, 0, 1435 - r.dur) } : null; }
  if (m = z.match(/^(?:mejor )?(?:ponle|llamalo|llamala|que se llame|cambia el nombre a|el nombre es) (.+)$/)) return { t: m[1].replace(/^./, c => c.toUpperCase()) };
  if (/^(?:sin fecha|no se cuando|otro dia|algun dia)$/.test(t)) return { pend: true }; if (/^(?:como nota|guardalo como nota|nota)$/.test(t)) return { nota: true };
  const h = t.match(/^(?:a )?(?:las? )?(\d{1,2}(?::\d\d)?)(?: (am|pm))?$/), e = entiende('cosa ' + (h ? 'a las ' + h[1] + (h[2] ? ' ' + h[2] : '') : t), r.k); if (!/^cosa$/i.test(e.t) || e.falta) return null;
  if (e.hd) o.dur = e.dur; if (e.f && !(e.dicho && e.hd && e.k === today() && !/\bhoy\b/.test(z))) o.k = e.k; if (e.dicho && !(e.hd && /^Desde|^$/.test(e.por) && !/\b(a las?|luego|despues|antes|al)\b/.test(z))) { o.s = e.s; o.por = e.por; o.dicho = true; o.atras = e.atras; if (e.por) o.k = e.k; if (!e.por && r.s >= 720 && o.s < 720 && o.s + 720 + (o.dur || r.dur) <= 1439 && !/\bam\b|manana|\d:\d\d$/.test(z)) { o.s += 720; if (o.k && !/\b(hoy|manana|pasado|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(z)) delete o.k; } } if (e.rato) o.rato = e.rato; if (e.wd) o.wd = e.wd;
  return Object.keys(o).length ? o : null;
}
const num1 = (v, a, b) => Math.min(b, Math.max(a, v));
