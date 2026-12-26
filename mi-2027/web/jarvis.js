// Jarvis: arma frases con los datos de la agenda y las dice con la voz del propio equipo. No consulta a Claude ni a internet.
const varia = (L, n = 0) => L[(Math.round(P(today()) / 864e5) + (nowM() / 60 | 0) + n) % L.length];
const lista3 = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L.at(-1);
const cuantos = (n, uno, mas) => n + ' ' + (n === 1 ? uno : mas);
const unicos = L => [...new Map(L.map(x => [sig(x.t), x.t.trim()])).values()];
const saluda = () => nowM() >= 240 && nowM() < 720 ? 'Buenos días, señor.' : nowM() >= 720 && nowM() < 1140 ? 'Buenas tardes, señor.' : 'Buenas noches, señor.';
const ahoraY = () => { const n = nowM(), L = plan(today()).filter(x => !x.f); return { act: L.filter(x => x.s <= n && n < x.e).pop(), sigue: L.find(x => x.s > n) }; };

// Solo reconoce lo confirmado o detectado. Si no hay datos, lo dice: nunca felicita por algo que no consta.
function logros() {
  const k = today(), y = add(k, -1), o = [], hoy = plan(k).filter(x => estado(k, x).v === 1), nom3 = unicos(hoy).slice(0, 3), d = S.days[k] || {};
  if (hoy.length) o.push('Hoy ya cumplió ' + (unicos(hoy).length <= 3 ? lista3(nom3) : cuantos(hoy.length, 'actividad', 'actividades') + ', entre ellas ' + lista3(nom3)) + '.');
  const E1 = plan(y).map(x => estado(y, x).v).filter(v => v !== null), si = E1.filter(v => v === 1).length;
  if (E1.length > 2 && si / E1.length >= .7) o.push('Ayer cumplió ' + si + ' de ' + E1.length + ' actividades.');
  const en = entrenos(k); if (en.si) o.push(en.si >= en.meta ? 'Ya alcanzó su meta de ' + en.meta + ' entrenamientos esta semana.' : 'Lleva ' + cuantos(en.si, 'entrenamiento', 'entrenamientos') + ' de ' + en.meta + ' esta semana.');
  const z = noche(k); if (z && z.por !== 'calendario' && juzga(z.h, z.a)[0] === 'bien') o.push('Durmió ' + H(Math.round(z.h * 60)) + ', dentro de lo recomendado.');
  const r = Object.entries(S.habits).map(([i, h]) => [racha(i, h), h.t]).sort((a, b) => b[0] - a[0])[0]; if (r?.[0] >= 3) o.push('Mantiene ' + r[0] + ' días de racha en ' + r[1].trim() + '.');
  if (d.leo && d.leo >= Math.max(1, lectura().ritmo)) o.push('Completó su lectura de hoy: ' + cuantos(d.leo, 'página', 'páginas') + '.');
  if (d.foco >= 25) o.push('Suma ' + H(d.foco) + ' de foco hoy.');
  if (d.animo >= 4) o.push('Y marcó un buen ánimo.');
  return o;
}
function mejora() {
  const k = today(), en = entrenos(k), W = sueno(7, k), Q = [...dudas(add(k, -1)), ...dudas(k)].length, quedan = 7 - (wd(k) || 7);
  if (nowM() >= 1320 || nowM() < 180) return 'Ya pasaron las 22:00. Le conviene descansar.';
  if (W.n > 2 && W.tarde >= 3) return 'Un punto por mejorar: ' + W.tarde + ' de sus últimas ' + W.n + ' noches se acostó después de las 22:00.';
  if (en.si < en.meta && en.si + en.va + en.duda < en.meta && quedan) return 'Un punto por mejorar: con lo agendado no llega a ' + en.meta + ' entrenamientos esta semana.';
  if (Q) return 'Tiene ' + cuantos(Q, 'actividad', 'actividades') + ' por confirmar. Con eso podré ser más preciso.';
  return '';
}
function informe(que = 'bien') {
  const k = today(), { act, sigue } = ahoraY(), prox = sigue ? 'Sigue ' + sigue.t.trim() + ', a las ' + T(sigue.s) + '.' : 'No queda nada más agendado hoy.';
  if (que === 'toca') return [act ? 'Señor, ahora le toca ' + act.t.trim() + ', hasta las ' + T(act.e) + '.' : 'Señor, ahora tiene tiempo libre.', prox, ...(sigue && sigue.s - nowM() <= 15 ? ['Faltan ' + (sigue.s - nowM()) + ' min.'] : [])];
  if (que === 'manana') {
    const m = add(k, 1), L = plan(m).filter(x => !x.f), t = tipoDia(m), I = ideal(m), E2 = unicos(L.filter(x => ['familia', 'salida'].includes(x.a) || x.g)), c = fechas(m).map(f => f.t);
    if (!L.length && !c.length) return ['Señor, mañana no tiene nada agendado.'];
    return ['Señor, mañana ' + (t ? (t.ofi ? 'va a la oficina' : 'trabaja desde casa') + (t.ent ? ' y entrena.' : ', sin entrenamiento.') : L.some(x => x.a === 'salud') ? 'no trabaja, pero entrena.' : 'no trabaja.'), ...(c.length ? ['Es ' + lista3(c) + '.'] : []), ...(E2.length ? ['Además tiene ' + lista3(E2.slice(0, 4)) + '.'] : []), ...(L.length ? ['Empieza a las ' + T(L[0].s) + ' con ' + L[0].t.trim() + '.'] : []), ...(I ? ['Para dormir bien, acuéstese a las ' + T((I.a + 1440) % 1440) + '.'] : [])];
  }
  if (que === 'semana') {
    const l = lunes(k), D = [...Array(7)].map((_, i) => add(l, i)).filter(d => d <= k), V = D.flatMap(d => plan(d).map(x => estado(d, x).v)).filter(v => v !== null), si = V.filter(v => v === 1).length, en = entrenos(k), min = a => D.reduce((s, d) => s + plan(d).filter(x => x.a === a && estado(d, x).v === 1).reduce((n, x) => n + x.e - x.s, 0) + hiceDe(d).filter(x => x.a === a).reduce((n, x) => n + x.e - x.s, 0), 0), ia = min('proyectos') + min('influ'), pen = Object.values(S.lista).filter(x => !x.d).sort((a, b) => a.n - b.n).map(x => x.t);
    return [V.length ? 'Señor, esta semana lleva ' + si + ' de ' + V.length + ' actividades cumplidas.' : 'Señor, esta semana aún no tiene actividades confirmadas.', 'Entrenamientos: ' + en.si + ' de ' + en.meta + (en.va ? ', y le quedan ' + en.va + ' agendados.' : '.'), ...(ia ? ['Dedicó ' + H(ia) + ' a sus proyectos.'] : []), ...(pen.length ? ['Tiene sin fecha: ' + lista3(pen.slice(0, 3)) + (pen.length > 3 ? ', y ' + (pen.length - 3) + ' más.' : '.')] : []), mejora()].filter(Boolean);
  }
  const L = logros(), m = mejora();
  return [saluda(), ...(L.length ? [varia(['Esto es lo que está haciendo bien.', 'Va por buen camino.', 'Tengo buenas noticias.']), ...L.slice(0, 4)] : ['Todavía no tengo actividades confirmadas para decirle qué va bien.']), ...(m ? [m] : []), prox];
}
// "Jarvis, ¿qué me toca?" Devuelve el tema, o null si no es una pregunta para él.
function preguntaA(txt) {
  const z = sig(txt).replace(/^[¿¡\s]*(oye |hola )?jarvis\b[\s,:.]*/, '').replace(/[¿?¡!.]/g, '').trim(), solo = /jarvis/.test(sig(txt)) && !z;
  if (solo || /^(como voy|como me va|que (estoy haciendo|hago|hice|he hecho) bien|resumen|informe)\b/.test(z)) return 'bien';
  if (/^(que (me toca|sigue|tengo)( ahora| hoy)?|que hago ahora)$/.test(z)) return 'toca';
  if (/^(que (tengo|me toca|hay)( para)? manana|como es manana)$/.test(z)) return 'manana';
  return /^(como va|que tal|resumen de|y)? ?(mi|la|esta) semana$/.test(z) ? 'semana' : null;
}

// ---------- Voz del equipo ----------
const VOZ = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
const memoria = { lee: c => { try { return localStorage.getItem('jarvis_' + c); } catch { return null; } }, pon: (c, v) => { try { localStorage.setItem('jarvis_' + c, v); } catch { /* sin memoria vale lo normal */ } } };
const voces = () => (VOZ?.getVoices() || []).filter(v => /^es/i.test(v.lang)).sort((a, b) => puntos(b) - puntos(a));
// Prefiere una voz latina y masculina; el usuario puede elegir otra.
const puntos = v => (/^es[-_](pe|419|mx|us|co|ar|cl)/i.test(v.lang) ? 2 : 0) + (/jorge|diego|juan|carlos|ra[uú]l|pablo|[aá]lvaro|enrique|andr[eé]s|alex|gonzalo|tom[aá]s|male\b/i.test(v.name) && !/female/i.test(v.name) ? 3 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
// Lo escrito se lee mal en voz alta: "18:30" pasa a "6 y 30 de la tarde".
const hablado1 = t => t.replace(/\b(\d{1,2}):(\d\d)\b/g, (_, h, m) => (h % 12 || 12) + (+m ? ' y ' + (m === '30' ? 'media' : +m) : '') + (+h < 5 ? ' de la madrugada' : +h < 12 ? ' de la mañana' : +h < 13 ? ' del mediodía' : +h < 19 ? ' de la tarde' : ' de la noche'))
  .replace(/\ba las 1( |$)/g, 'a la 1$1').replace(/\blas 1( |$)/g, 'la 1$1').replace(/\b1 h\b/g, '1 hora').replace(/\bh\b/g, 'horas').replace(/\b1 min\b/g, '1 minuto').replace(/\bmin\b/g, 'minutos').replace(/\bIA\b/g, 'I A');
let turnoV = 0;
function callar() { turnoV++; VOZ?.cancel(); }
// Habla frase por frase: algunos navegadores cortan los textos largos.
function hablar(L, { va, fin, mudo } = {}) {
  callar(); const yo = turnoV; if (!VOZ) { mudo?.(); return false; }
  const V = voces(), v = V.find(x => x.voiceURI === memoria.lee('voz')) || V[0]; let i = 0, empezo = false;
  const sigue = () => {
    if (yo !== turnoV) return; if (i >= L.length) return fin?.();
    const u = new SpeechSynthesisUtterance(hablado1(L[i])); u.lang = v?.lang || 'es-MX'; if (v) u.voice = v; u.rate = 1; u.pitch = .85;
    const n = i++; u.onstart = () => { empezo = true; if (yo === turnoV) va?.(n); }; u.onend = sigue; u.onerror = () => { if (yo === turnoV) { turnoV++; mudo?.(); } }; VOZ.speak(u);
  };
  sigue(); setTimeout(() => { if (yo === turnoV && !empezo) { callar(); mudo?.(); } }, 4000);
  return true;
}
