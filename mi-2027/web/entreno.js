// Qué toca entrenar cada día. En la semana van pecho, espalda, piernas, y estiramientos con cardio; calistenia u otro es opcional.
// Se reparte sobre los días que ya tienen entreno: nunca mueve la agenda, solo propone el grupo, y manda lo que diga el usuario.
const GRUPOS = { pecho: 'Pecho', piernas: 'Piernas', espalda: 'Espalda', cardio: 'Estiramientos y cardio', otro: 'Calistenia u otro' }, GR4 = ['pecho', 'piernas', 'espalda', 'cardio'], GR5 = Object.keys(GRUPOS);
const gru = g => GRUPOS[g].toLowerCase();
const GRX = { pecho: /\bpecho\b|pectoral/, espalda: /\bespaldas?\b|\bdorsal/, piernas: /\bpiernas?\b|\bgluteo|cuadricep|femoral/, cardio: /\bcardio\b|\bcorrer\b|\btrot(ar|e)\b|\bestira|\belonga|bicicleta|spinning/, otro: /calisten|\byoga\b|futbol|\bnadar\b|natacion|\bbox/ };
const opcEnt = t => GR5.filter(g => GRX[g].test(sig(t)));
const entDe = k => plan(k).filter(x => x.a === 'salud' && !x.f);
// Pecho y espalda, con un día entre medio.
const juntosNo = (a, b) => a === 'pecho' && b === 'espalda' || a === 'espalda' && b === 'pecho';
const EVITA = { piernas: ['piernas', 'cardio'], espalda: ['espalda'], brazos: ['pecho', 'espalda'] };
let rutM = new Map();
function rutina(k = today(), hondo = 0) {
  const l = lunes(k), h = today(), D = [...Array(7)].map((_, i) => {
    const d = add(l, i), E = entDe(d); if (!E.length) return { d, i };
    const V = E.map(x => estado(d, x).v), v = V.includes(1) ? 1 : V.every(z => z === 0) ? 0 : null, y = S.days[d] || {}, ops = opcEnt(E.map(x => x.t).join(' '));
    // Lo que ya pasó conserva el grupo que tenía ese día (entA), aunque después cambie el resto de la semana.
    const fijo = y.ent || (ops.length === 1 ? ops[0] : (v === 1 || d < h) && y.entA || null);
    return { d, i, x: E[0], v, ops, fijo, tu: !!y.ent, no: EVITA[y.evita] || [] };
  }), A = D.filter(z => z.x && z.v !== 0), antes = hondo ? null : rutina(add(l, -1), 1).D[6].t || null;
  const c = JSON.stringify([antes, A.map(z => [z.d, z.fijo, z.ops, z.no])]); let R = rutM.get(c);
  if (!R) {
    let mejor = Infinity; const T1 = [];
    const va = (n, cu) => {
      if (cu >= mejor) return;
      if (n === A.length) { cu += GR4.reduce((s, g, j) => s + (T1.includes(g) ? 0 : 103 - j), 0); if (cu < mejor) { mejor = cu; R = [...T1]; } return; }
      const z = A[n], ay = z.i === 0 ? antes : n && A[n - 1].i === z.i - 1 ? T1[n - 1] : null;
      for (const g of z.fijo ? [z.fijo] : GR5) {
        const ya = T1.filter(q => q === g).length; let p = Math.abs(n - GR5.indexOf(g)) * .3;
        if (ay === 'piernas' && g === 'cardio') p += 60; if (juntosNo(ay, g)) p += 40; if (ay === g && g !== 'otro') p += 80;
        if (ya) p += g === 'otro' ? 5 : 70 * ya; if (z.ops.length > 1 && !z.ops.includes(g)) p += 8; if (z.no.includes(g)) p += 65;
        T1.push(g); va(n + 1, cu + p); T1.pop();
      }
    };
    va(0, 0); if (rutM.size > 60) rutM.clear(); rutM.set(c, R);
  }
  A.forEach((z, j) => { z.t = R[j]; });
  return { D, A, falta: GR4.filter(g => !R.includes(g)), si: A.filter(z => z.v === 1).map(z => z.t) };
}
const tipoEnt = k => rutina(k).D.find(z => z.d === k).t || null;
// El nombre con lo que toca: "Entrenamiento: pecho". Solo para mostrar; el evento conserva su nombre.
const nomEnt = (k, x) => { const t = x.a === 'salud' && !x.f && tipoEnt(k); if (!t || opcEnt(x.t).includes(t)) return x.t; const b = x.t.trim().replace(/\s*[-:(].*$/, ''); return (/entren|gym|gimnas/i.test(b) ? b : 'Entrenamiento') + ': ' + gru(t); };
// Por qué no conviene ese grupo ese día. Al día siguiente solo lo mira si ya está decidido: lo demás se reacomoda solo.
function peroEnt(k, g) {
  const ay = tipoEnt(add(k, -1)), zm = rutina(add(k, 1)).D.find(z => z.d === add(k, 1)), man = zm.fijo && zm.t, O = [], dA = k === today() ? 'ayer' : k === add(today(), 1) ? 'hoy' : 'el ' + F(add(k, -1), { weekday: 'long' }), dM = 'el ' + F(add(k, 1), { weekday: 'long' }), e = S.days[k]?.evita;
  if (EVITA[e]?.includes(g)) O.push(`Me dijo que le duele${e === 'espalda' ? ' la espalda' : e === 'piernas' ? 'n las piernas' : 'n los brazos'}.`);
  if (g === 'cardio' && ay === 'piernas') O.push(`Las piernas van a estar cansadas: ${dA} toca${dA === 'ayer' ? 'ron' : 'n'} piernas, y le costaría correr.`);
  if (g === 'piernas' && man === 'cardio') O.push(`${dM.replace(/^./, c => c.toUpperCase())} tiene cardio, y las piernas le van a doler para correr.`);
  if (juntosNo(ay, g) || juntosNo(man, g)) O.push(`Pecho y espalda van mejor con un día entre medio, y ${juntosNo(ay, g) ? dA + ' toca' + (dA === 'ayer' ? 'ba' : '') + ' ' + ay : dM + ' toca ' + man}.`);
  if (g !== 'otro' && (ay === g || man === g)) O.push(`Sería ${gru(g)} dos días seguidos.`);
  return O;
}

// ---------- Lo que se puede decir de los entrenos ----------
const PALE = /^(?:hoy|ayer|manana|pasado|el|la|las|los|lunes|martes|miercoles|jueves|viernes|sabado|domingo|me|toca|tocan|toco|tocaba|tocaron|entren\w*|quiero|hacer|hago|hare|hice|de|del|mejor|prefiero|y|en|con|gym|gimnasio|por|a|al|cambi\w*|pon|ponme|voy|va|ser|sera|es|fue|era|mi|rutina|dia|un|una|poco|ya|termine|acabe|complete|recien|estoy|empe\w+|empiezo|haciendo|sali|fui|que|esta|semana|tarde|noche|pecho|pectoral\w*|espaldas?|dorsal\w*|piernas?|gluteos?|cuadriceps|femoral\w*|cardio|correr|trot\w+|estira\w+|elonga\w*|bicicleta|calistenia|yoga|futbol|nadar|natacion|box\w*|otro|no|ahora|solo|mucho|cuanto)$/;
function intencionE(txt) {
  const z = limpia(txt), G = opcEnt(z), g = G.length === 1 || G.length === 2 && G.includes('cardio') && G.includes('otro') && /estira/.test(z) ? G[0] : null, d = diaDe(z), preg = /[¿?]/.test(txt) || /^(que|cual|cuando|como|puedo|podria|deberia|conviene|me conviene|dime|muestrame|hace cuanto)\b/.test(z); let m;
  // Dolor muscular
  if (m = z.match(/\b(?:me (?:duelen?|arden?|quedaron?)|tengo)\b.*?\b(?:el|la|los|las) (\w+)/)) {
    const q = m[1], ad = /^\S*\s*(?:tengo|me quedaron?)/.test(z) || /\b(tengo|quedaron?)\b/.test(m[0]) ? /adolorid|cansad|molid|muert|resentid/.test(z) : true;
    if (ad && !preg) { if (/^pecho/.test(q)) return { q: 'duelePecho' }; const c = /^(piern|pantorr|gluteo|cuadric|femoral|muslo)/.test(q) ? 'piernas' : /^(espald|dorsal|lumbar)/.test(q) ? 'espalda' : /^(brazo|hombro|bicep|tricep)/.test(q) ? 'brazos' : null; if (c) return { q: 'dueleEnt', c }; }
  }
  if (preg) {
    if (g && /ultima vez|hace cuanto/.test(z)) return { q: 'ultimaEnt', g };
    if (g && /^(cuando|que dia)\b/.test(z) && /entren|toca|hago|hare|es\b/.test(z)) return { q: 'cuandoEnt', g };
    if (g && /^(puedo|podria|deberia|conviene|me conviene|esta bien|seria bueno)\b/.test(z) && leer('x ' + z).s === null && entDe(d || today()).length) return { q: 'puedoEnt', g, k: d || today() };
    if (/\bque (?:me )?(?:toca|entreno|entrenare|debo|tengo que|hago en|hare en)?\s?(?:hoy |manana )?(?:entrenar|entreno|entrenamiento|(?:en )?el (?:gym|gimnasio)|musculo|grupo muscular)\b/.test(z) || /^(?:que|cual) (?:entreno|entrenamiento|rutina|musculo)\b(?!.*semana)/.test(z)) return { q: 'queEnt', k: d || null };
    if (/\brutina\b|\bmis (?:entrenamientos|entrenos)\b|\bentrenamientos? (?:de|me faltan?|faltan?)\b.*semana|que (?:me )?falta entrenar|que entrenamientos? me faltan?/.test(z)) return { q: 'rutinaE', k: /proxima semana|semana que viene|otra semana/.test(z) ? add(today(), 7) : today() };
    return null;
  }
  if (/^(?:ver |mira )?(?:mi )?rutina(?: de (?:entrenamiento|gym|la semana))?$/.test(z)) return { q: 'rutinaE', k: today() };
  if (!z.split(' ').every(w => PALE.test(w)) || leer('x ' + z).s !== null) { if (!(G.length === 2 && /^intercambia/.test(z))) return null; }
  if (G.length === 2 && /^(?:intercambia|cambia)\b.* (?:con|y) /.test(z)) return { q: 'cruzaEnt', a: G[0], b: G[1] };
  let q = g; if ((m = z.match(/^cambi\w*\b.*\b(?:por|a) (.+)$/)) && opcEnt(m[1]).length) q = opcEnt(m[1])[0]; if (!q) return null;
  const ay = /\bayer\b/.test(z), k = ay ? add(today(), -1) : d || today(), x = entDe(k).find(x => estado(k, x).v !== 1) || entDe(k)[0], n = nowM();
  if (/^(?:hoy |ayer |al final )*no (?:hice|entrene|fui|me toco)\b/.test(z)) return !x ? null : tipoEnt(k) === q ? { q: 'noHizo', k, x } : { q: 'cuandoEnt', g: q }; if (/\bno\b/.test(z)) return null;
  if (/^(?:ya |hoy |ayer |recien )*(?:entrene|hice|termine|acabe|complete|fui a|sali a|toco|me toco|fue|tocaron|me tocaron)\b/.test(z)) return x ? { q: 'hiceEnt', k, x, g: q } : null;
  if (k === today() && x && estado(k, x).v !== 1 && /^(?:ya |ahora )*(?:estoy|empiezo|empece|empezando|voy a|me voy a)\b/.test(z) && (Math.abs(x.s - n) <= 60 || x.s <= n && n < x.e) && !peroEnt(k, q).length) return { q: 'empieza', k, x, t: x.t, ent: q };
  if (/\b(?:toca|tocan|entren\w*|quiero|mejor|prefiero|hago|hare|hacer|pon|ponme|cambi\w*|sera|es|va a ser|voy a|estoy)\b/.test(z) || /^(?:hoy|manana|el \w+) \w+$/.test(z)) return { q: x ? 'ponEnt' : 'sinEnt', k, g: q };
  return null;
}

// Próximo entreno por hacer desde ese día, o el próximo de un grupo.
const proxEnt = (k, g) => { for (let i = 0; i < 14; i++) { const d = add(k, i), z = d >= today() && rutina(d).D.find(z => z.d === d); if (z && z.t && z.v !== 1 && (!g || z.t === g) && (d > today() || z.x.e > nowM())) return z; } return null; };
const faltaEnt = r => r.falta.length ? `Esta semana no entra ${lista3(r.falta.map(gru))}: ${r.A.length < 4 ? `solo hay ${cuantos(r.A.length, 'día', 'días')} de entreno` : 'hay grupos repetidos'}.` : '';
