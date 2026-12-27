// Lo que hace que "Surgió algo" se sienta como hablar con una persona: seguir el hilo, preguntas de todos los días y charla.
// Todo son reglas propias y datos de la agenda: no consulta a Claude ni a internet.

// ---------- Errores al escribir ----------
// "entrenamineto" sigue siendo entrenamiento: hasta una letra cambiada, de más, de menos o invertida en palabras de 5 o más.
function parecida(a, b) {
  if (a === b) return true; if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2);
}

// ---------- Más cosas que se pueden pedir ----------
const FESTIVOS = [[/navidad/, '12-25', 'Navidad'], [/nochebuena/, '12-24', 'Nochebuena'], [/(ano nuevo|fin de ano)/, '01-01', 'Año Nuevo'], [/san valentin|dia de los enamorados/, '02-14', 'San Valentín'], [/fiestas patrias/, '07-28', 'Fiestas Patrias'], [/halloween/, '10-31', 'Halloween']];
const proxFecha = md => { const y = +today().slice(0, 4), k = y + '-' + md; return k >= today() ? k : y + 1 + '-' + md; };
const SEM = /\b(esta semana|en la semana|la semana)\b/, MESX = /\b(este mes|en el mes|ultimo mes|ultimas 4 semanas)\b/;
// De "la semana pasada", "este mes", "ayer"... a [desde, hasta, cómo decirlo].
function lapso(z) {
  const h = today(); if (/semana pasada/.test(z)) return [add(lunes(h), -7), add(lunes(h), -1), 'la semana pasada']; if (MESX.test(z)) return [h.slice(0, 8) + '01', h, 'este mes']; if (/\b(anoche|ayer)\b/.test(z)) return [add(h, -1), add(h, -1), 'ayer']; if (/\bhoy\b/.test(z)) return [h, h, 'hoy'];
  return [lunes(h), h, 'esta semana'];
}
const minX = z => { const m = z.match(/\b(\d+(?:\.\d+)?) ?(min|minutos|h|hrs?|horas?)\b/); return m ? Math.round(+m[1] * (m[2][0] === 'h' ? 60 : 1)) : 0; };
function intencion2(txt) {
  const z = limpia(txt), preg = /[¿?]/.test(txt); let m;
  if (/^(?:aplica|actualiza|cambia|pon|muestrame)\b.*\b(?:(?:mis )?sabados|horario nuevo|nuevo horario)\b/.test(z) && !/\d/.test(z)) return { q: 'modelo' };
  if (/^(?:marque mal|me confundi|eso estuvo mal|asi no)\b/.test(z)) return { q: 'deshacer' };
  // Lo que ya hizo y no estaba en la agenda: "ya me bañé"
  if (!preg && (m = z.match(/^ya (?:me |le |lo |la |los |las )?((\w{3,}[ei])(?: .+)?)$/)) && !/^(se|que|fue|tengo|quiero|voy|puedo|se|hice|termine|acabe|cumpli|estoy|llegue|sali|entendi|vi|sabe|tiene|viene|hace|puede|quiere|debe|es)$/.test(m[2]) && !bloqueHoy(m[1])) return { q: 'yaHice', t: m[1], v: m[2] };
  if (!preg && (m = z.match(/^(?:hoy )?no (?:voy a|quiero|pienso) (.+?)(?: hoy| esta noche| esta tarde)?$/)) && !/\b(oficina|trabajar desde)\b/.test(m[1])) { const x = bloqueHoy(m[1]); if (x && x.e > nowM()) return { q: 'noHizo', k: today(), x, fut: true }; }
  if (!preg && (/\b(?:es|sera|tengo|estoy de|son) (?:dia )?(?:feriado|libre|vacaciones|descanso medico)\b|^(?:hoy|manana) (?:feriado|dia libre)$/.test(z) || /^(?:(?:hoy|manana|el \w+) )?no (?:trabajo|trabajare|voy a trabajar|tengo trabajo|hay trabajo|tengo que trabajar)(?: (?:hoy|manana|el \w+))?$/.test(z)) && z.split(' ').length < 7) return { q: 'feriado', k: diaDe(z) || today() };
  if (/^(?:hoy )?(?:voy a llegar|llegare|llego|voy) (?:muy )?tarde\b|^(?:estoy|voy) (?:muy )?(?:retrasad[oa]|atrasad[oa])\b/.test(z) && !minX(z)) return { q: 'tarde' };
  if (m = z.match(/^(?:recuerdame|avisame|hazme acordar(?: de)?|acuerdame(?: de)?) (?:de |que )?(.+?) cada (?:(\d+|media) )?(horas?|min|minutos)$/)) return { q: 'cadaRato', t: m[1], m: m[2] === 'media' ? 30 : (+m[2] || 1) * (m[3][0] === 'h' ? 60 : 1) };
  if (m = z.match(/^(?:avisame|recuerdame|dime) cuando (?:sea (?:la )?hora de|toque|me toque|tenga que|deba)(?: ir a)? (.+)$/)) { const b = bloqueDe(raices(m[1]), today(), false, 'luego'); if (b) return { q: 'avisaBloque', ...b }; }
  if (/^(?:que (?:fecha|dia) (?:es|estamos)(?: hoy)?|a (?:que|cuanto) estamos|que fecha es)$/.test(z)) return { q: 'fecha' };
  if ((m = z.match(/^(?:que|tengo|hay)\b.*?\b(?:entre|de|desde) (?:las? )?(\d{1,2}(?::\d\d)?)(?: (am|pm))? (?:y|a|hasta)(?: las?)? (\d{1,2}(?::\d\d)?)(?: (am|pm))?/)) && preg) { const h = (t, p, c) => { const [a, b = 0] = t.split(':').map(Number); return (p === 'pm' && a < 12 || !p && !c && a < 7 ? a + 12 : p === 'am' && a === 12 ? 0 : a) * 60 + b; }, c = /\bmanana\b.*manana|de la manana/.test(z), a = h(m[1], m[2] || m[4], c), b = h(m[3], m[4], c); if (b > a) return { q: 'rango', k: diaDe(z) || today(), a, b }; }
  if (preg && (m = z.match(/^(?:que|que cosa) (?:tengo|hay|me toca|hago|estoy haciendo)\b.*\ba las? \d/))) { const r = leer('x ' + z.replace(/^\S+ \S+/, '')); if (r.s !== null) return { q: 'rango', k: r.k, a: r.s, b: r.s + 1 }; }
  if (/^(?:organiza|planifica|planea|arma|ordena|acomoda|programa)(?:me)? (?:mi |el |la |todo(?: el| mi)? )?(?:dia|tarde|manana|noche|agenda|semana|horario|pendientes)\b/.test(z)) return { q: 'organiza', k: /\bmi manana\b|\bla manana\b/.test(z) ? today() : diaDe(z) || today(), sem: /semana/.test(z) };
  // Seguir el hilo
  if (/^(?:y )?(?:eso )?por que(?: (?:a esa hora|ahi|eso|ese dia|no|(?:me toca|tengo|esta|pusiste) (?:eso|esto)(?: \S+){0,3}))?$/.test(z)) return { q: 'porque' };
  if (/^(?:repite|repitelo|repiteme|otra vez|como dijiste|que dijiste|no te (?:oi|escuche|entendi)|como)(?: eso| lo ultimo)?$/.test(z)) return { q: 'repite' };
  if (/^(?:y )?(?:despues|luego|que mas|que sigue despues|mas tarde)$/.test(z)) return { q: 'luego' };
  if (m = z.match(/^(?:y|pero y|y que tal|y que hay|que tal) (?:que (?:hay|tengo) )?(.+)$/)) return { q: 'sigue', t: m[1] };
  // Correr todo
  if ((m = z.match(/^(?:corre|atrasa|mueve|retrasa|empuja|pospon|recorre)(?:me)? (?:todo|lo que (?:sigue|queda|falta)|el resto(?: del dia)?|mi (?:dia|horario|agenda))\b/)) && minX(z)) return { q: 'correTodo', m: minX(z) };
  if (/^(?:cancela|quita|borra|elimina|suspende)(?:me)? (?:todo|toda la|todo el|mi)\b/.test(z) && /\b(tarde|manana|noche|dia|hoy|todo)\b/.test(z) && !/^(?:cancela|quita|borra|elimina|suspende)(?:me)? mi (?!tarde|manana|noche|dia)/.test(z)) return intencion('despeja ' + z.replace(/^\S+ /, ''));
  // Alargar, acortar, intercambiar
  if (minX(z) && (m = z.match(/^(alarga|extiende|acorta|recorta|reduce|achica|aumenta)(?:me)? (?:el |la |mi )?(.+?) (?:(a|por|en|unos|otros) )?\d/))) { const x = bloqueHoy(m[2]); if (x) { const d = minX(z), dur = x.e - x.s, menos = /^(acort|recort|reduc|achic)/.test(m[1]); return { q: 'hasta', k: today(), x, e: x.s + Math.max(5, m[3] === 'a' ? d : menos ? dur - d : dur + d) }; } }
  if (m = z.match(/^(?:que |haz que )?(?:el |la |mi )?(.+?) (?:dure|debe durar|tiene que durar|solo dure) /)) { const x = minX(z) && bloqueHoy(m[1]); if (x) return { q: 'hasta', k: today(), x, e: x.s + minX(z) }; }
  if (m = z.match(/^(?:intercambia|invierte|cambia de lugar|haz primero|primero) (?:el |la |mi )?(.+?) (?:con|y|por|y luego|y despues) (?:el |la |mi )?(.+)$/)) { const a = bloqueHoy(m[1]), b = bloqueHoy(m[2]); if (a && b && a !== b) return { q: 'cambiaLugar', a, b }; }
  // Levantarse
  if ((m = z.match(/\b(?:me (?:quiero |tengo que |voy a |debo )?(?:levanto|levantar|despierto|despertar)|quiero (?:levantarme|despertarme|despertar)|despiertame|levantarme|despertarme)\b/)) && !preg) { const r = leer('x ' + z.replace(m[0], ' ')); if (r.s !== null) { let s = r.s; if (s >= 720 && !/\bpm\b|tarde|noche/.test(z)) s -= 720; return { q: 'despierta', k: r.f ? r.k : nowM() < s ? today() : add(today(), 1), s }; } }
  if (/^a que hora (?:me )?(?:levanto|debo levantarme|despierto|tengo que levantarme|empieza mi dia|empiezo)\b/.test(z)) return { q: 'primero', k: diaDe(z) || (nowM() > 600 ? add(today(), 1) : today()) };
  if (/^(?:a que hora|cuando) (?:termino|acabo|termina|acaba|me desocupo|quedo libre)(?: (?:mi dia|el dia|todo|hoy|manana|el \w+))*$/.test(z)) return { q: 'ultimo', k: diaDe(z) || today() };
  // Recuento
  if (/^(?:que (?:hice|cumpli|logre|complete|he hecho|avance)|resume(?:me)? (?:mi dia|el dia|lo de))\b/.test(z)) return { q: 'hice2', l: lapso(/semana|mes|ayer/.test(z) ? z : 'hoy') };
  if (/^(?:que (?:no (?:hice|cumpli|logre|complete)|me salte|deje de hacer|falle|me perdi))\b/.test(z)) return { q: 'noHice2', l: lapso(/semana|mes|ayer/.test(z) ? z : 'hoy') };
  if (m = z.match(/^(?:cuantas veces|cuantos dias|cuanto (?:tiempo )?|cuantas horas)\s*(?:he |me he |le (?:he )?dedique a |dedique a )?(.+)$/)) { if (/\bdormi/.test(z)) return { q: 'durmio', l: lapso(z) }; const t = m[1].replace(SEM, ' ').replace(MESX, ' ').replace(/\b(la semana pasada|ayer|hoy|pasada|en total|dedicado|dedique|a|al|he)\b/g, ' ').trim(); if (raices(t).length && !/falta|queda|dura\b|cuesta|es\b/.test(z)) return { q: 'cuantoHizo', t, veces: /^cuant(as veces|os dias)/.test(z), l: lapso(z) }; }
  if (m = z.match(/^cuando (?:fue )?(?:la )?ultima vez (?:que )?(.+)$|^hace cuanto (?:que )?(?:no )?(.+)$/)) return { q: 'ultimaVez', t: m[1] || m[2] };
  if (m = z.match(/^cuanto (?:tiempo )?(?:dura|demora|toma) (?:el |la |mi )?(.+)$/)) { const b = bloqueDe(raices(m[1]), today(), false, 'luego'); if (b) return { q: 'cuantoDura', ...b }; }
  if (/^(?:como|que tal|cuanto) dormi\b/.test(z)) return { q: 'durmio', l: [today(), today(), 'anoche'] };
  // Mirar la agenda
  if (m = z.match(/^que (?:hay|tengo|viene|sigue|hago|me toca)?\s*(antes|despues|luego) del? (?:el |la |mi )?(.+)$/)) { const b = bloqueDe(raices(m[2]), today(), false, 'luego'); if (b) return { q: 'vecino', antes: m[1] === 'antes', ...b }; }
  if (/\b(?:que dia|cuando) (?:estoy|tengo|ando) (?:mas |menos )?(?:libre|desocupad|tiempo|ocupad|cargad)/.test(z)) return { q: 'masLibre', no: /ocupad|cargad/.test(z) && !/menos/.test(z) };
  if (/^(?:que tan|cuan) (?:ocupad|cargad|libre|llen)/.test(z)) return { q: 'carga', k: diaDe(z) || today() };
  if ((m = z.match(/^(?:busca|buscame|encuentra|encuentrame|dame|hay|necesito|consigueme) (?:un |una |algun )?(?:hueco|espacio|rato|momento)(?: libre)?\b/)) && !/ para \w+(ar|er|ir)\b/.test(z)) return { q: 'hueco', m: minX(z) || 60, k: diaDe(z), t: '' };
  if (m = z.match(/^(?:puedo|podre|podria|me da tiempo|me alcanza(?: el tiempo)?|alcanzo|crees que (?:pueda|alcance)|tengo tiempo|hay tiempo|habra tiempo)(?: (?:de|para|a))? (.+)$/)) { if (/\w+(ar|er|ir)(me|lo|la)?\b/.test(m[1]) && !/^(ayudar|preguntar|decir|hacer(te)? una pregunta)/.test(m[1])) return { q: 'puedo', t: m[1] }; }
  if (/\bque opinas\b|^(?:como (?:ves|esta) mi (?:dia|agenda|horario)|que (?:te )?parece mi (?:dia|agenda|horario)|esta bien mi (?:dia|horario|agenda)|revisa mi (?:dia|horario|agenda))/.test(z)) return { q: 'opina', k: diaDe(z) || today() };
  if (/^(?:compara|comparame)\b.*semana|^(?:voy|estoy) mejor (?:o peor )?que la semana pasada/.test(z)) return { q: 'compara' };
  if (/^que (?:me )?falta(?: (?:por hacer|hacer|hoy|para hoy|del dia))*$/.test(z)) return { q: 'queFalta' };
  // Hábitos, notas, metas
  if (/^(?:como (?:van|voy con|estan)|cuales son|que) (?:mis )?(?:habitos|rachas?)\b/.test(z)) return { q: 'habitos' };
  if (/^(?:como (?:van|voy con|estan)|cuales son) (?:mis )?(?:metas|objetivos)\b/.test(z)) return { q: 'metas' };
  if (m = z.match(/^(?:que notas tengo|mis notas|lee(?:me)? mis notas|muestrame mis notas)$|^(?:busca|encuentra) (?:en )?(?:mis notas|la nota)(?: (?:sobre|de|que dice))? (.+)$|^(?:que|donde) (?:anote|apunte|guarde)(?: (?:sobre|de))? (.+)$/)) return { q: 'notas2', t: m[1] || m[2] || '' };
  if (/^(?:que|cual es el) (?:libro|estoy leyendo)|^cuantas paginas (?:llevo|me faltan|debo leer)/.test(z)) return { q: 'libro' };
  // Avisos y cuentas
  if (minX(z) && /^(?:avisame|temporizador|(?:pon|ponme|activa) (?:un |una )?(?:temporizador|alarma|aviso|cronometro))\b/.test(z)) { const p = z.match(/ (?:para|de que|que) (?!\d)(.+)$/); return { q: 'avisa', m: minX(z), t: p ? p[1].replace(/\b(?:en |dentro de )?\d+ ?\w+$/, '').trim() : '' }; }
  if (m = z.match(/^cuant(?:o|os dias) (?:falta|faltan) para (?:la |el |las )?(.+)$/)) { const f = FESTIVOS.find(([re]) => re.test(m[1])); if (f) return { q: 'faltaDia', k: proxFecha(f[1]), n: f[2] }; if (/^\d{1,2} de [a-z]+$|^fin de semana$/.test(m[1])) { const k = m[1] === 'fin de semana' ? add(lunes(today()), 5) : leer('x ' + m[1]).k; return { q: 'faltaDia', k, n: m[1] === 'fin de semana' ? 'el fin de semana' : 'el ' + m[1] }; } }
  if (m = z.match(/^(?:que dia (?:cae|es|sera)) (?:el )?(.+)$/)) { const f = FESTIVOS.find(([re]) => re.test(m[1])), k = f ? proxFecha(f[1]) : /\d{1,2} de [a-z]+/.test(m[1]) ? leer('x ' + m[1]).k : null; if (k) return { q: 'queDia', k, n: f?.[2] }; }
  const c = cuentaDe(z); if (c !== null) return { q: 'calcula', v: c };
  // Está por hacerlo: "voy a bañarme", "me voy al gym"
  if ((m = z.match(/^(?:ya |ahora )?(?:me )?voy (?:a|al)(?: (?:la|el))? (.+)$/)) && !preg) { const r = leer('x ' + m[1]); if (!r.f && r.s === null && !/\b(luego|despues|antes|tarde|noche|semana|hasta|oficina)\b/.test(m[1])) { if (/^(?:dormir|acostar)/.test(m[1])) return { q: 'adios' }; const x = bloqueHoy(m[1]) || (/\b(gym|gimnasio)\b/.test(m[1]) ? bloqueHoy('entrenar') : null), a = area(m[1]); if (x && (lejos(x, nowM()) <= 60 || x.s < nowM() && estado(today(), x).v === null && nowM() - x.e < 120 || /^(?:ya |ahora |me )/.test(z))) return { q: 'empieza', k: today(), x, t: m[1] }; if (!x && ['aseo', 'comida', 'casa'].includes(a)) return { q: 'empieza', k: today(), x: null, t: m[1] }; } }
  const h = CHARLA2.find(([re]) => re.test(z)); if (h) return { q: 'charla', h };
  return null;
}
// Cuentas sencillas: "15 % de 200", "45 por 12", "120 entre 8 más 5". Solo números y operaciones; null si no es una cuenta.
function cuentaDe(z) {
  let t = z.replace(/^(?:cuanto (?:es|son|da)|calcula|calculame|cuanto seria|resuelve)\s+(?:el |la )?/, ''); if (t === z && !/^[\d(].*[\d)%]$/.test(z)) return null;
  const p = t.match(/^(\d+(?:[.,]\d+)?) ?(?:%|por ciento) (?:de|a) (\d+(?:[.,]\d+)?)$/), n = x => +x.replace(',', '.'); if (p) return n(p[1]) * n(p[2]) / 100;
  t = t.replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '-').replace(/\b(?:por|x)\b/g, '*').replace(/\b(?:entre|dividido(?: entre)?|sobre)\b/g, '/').replace(/,/g, '.').replace(/\s+/g, ''); if (!/^\d+(\.\d+)?([-+*/]\d+(\.\d+)?)+$/.test(t)) return null; if (/^\d{1,2}-\d{1,2}$/.test(t)) return null;
  const N = t.match(/\d+(?:\.\d+)?|[-+*/]/g), S2 = [+N[0]]; for (let i = 1; i < N.length; i += 2) { const b = +N[i + 1]; if (N[i] === '*') S2.push(S2.pop() * b); else if (N[i] === '/') S2.push(S2.pop() / b); else S2.push(N[i] === '-' ? -b : b); } const v = S2.reduce((a, b) => a + b, 0); return Number.isFinite(v) ? v : null;
}
const numero = v => (Math.round(v * 100) / 100).toLocaleString('es-PE');

// ---------- Charla ----------
const CONSEJOS = ['Empiece por la tarea que más le cuesta: después, todo lo demás parece ligero.', 'Si algo toma menos de dos minutos, hágalo ya. Agendarlo cuesta más.', 'Trabaje 25 minutos y descanse 5. El cerebro agradece las pausas.', 'Deje lista la ropa del gimnasio la noche anterior: es media batalla ganada.', 'Una sola prioridad clara vale más que diez a medias.', 'Ponga el celular en otra habitación cuando necesite concentrarse. Hasta a mí me cuesta competir con él.', 'Beba un vaso de agua al despertar, antes que el café.', 'Planee mañana antes de dormir: descansará mejor sin pendientes en la cabeza.', 'Acostarse y levantarse a la misma hora ayuda más que dormir de golpe el domingo.', 'Diga que no a algo esta semana. Su agenda se lo va a agradecer.', 'Camine diez minutos después de almorzar: ayuda a la digestión y despeja la mente.', 'Si pospone algo tres veces, divídalo en pasos más pequeños.'];
const DATOS = ['Los pulpos tienen tres corazones, y dos se detienen cuando nadan.', 'La miel bien guardada casi no se echa a perder: se ha encontrado en tumbas egipcias.', 'Un día en Venus dura más que un año en Venus.', 'La luz del Sol tarda unos 8 minutos en llegar hasta usted.', 'La papa se cultivó por primera vez en los Andes, hace miles de años.', 'El corazón late alrededor de 100 000 veces al día.', 'Las nutrias marinas a veces se toman de las patas para no separarse mientras duermen.', 'Hay más árboles en la Tierra que estrellas en la Vía Láctea, según las estimaciones actuales.', 'El Titicaca es el lago navegable más alto del mundo para grandes barcos.', 'Las huellas en la Luna pueden durar millones de años: allá no hay viento.', 'El cerebro usa cerca del 20 % de la energía del cuerpo.', 'Los flamencos nacen grises: el rosado viene de lo que comen.'];
const comidaCerca = () => { const L = plan(today()).filter(x => x.a === 'comida' && x.e > nowM()), x = L[0]; return x ? x.s <= nowM() ? `Justo está en horario de ${x.t.trim()}.` : `${x.t.trim()} es a las ${T(x.s)}: faltan ${H(x.s - nowM())}.` : 'Hoy ya no le queda ninguna comida agendada.'; };
// [qué dijo, qué contesta, botones opcionales con lo que diría el usuario]. Lo primero que coincide gana.
const CHARLA2 = [
  [/\b(suicid|quitarme la vida|matarme|no quiero vivir|quiero morir\w*|hacerme dano)\b/, () => ['Señor, lo que me dice es importante y no quiero que lo pase solo.', 'Yo solo soy su agenda, pero hay personas preparadas para escucharlo ahora: en Perú, la línea 113, opción 5, atiende gratis a toda hora. Si está en peligro, llame al 106 o vaya a emergencias.', 'Si puede, llame también a alguien de confianza y quédese acompañado.']],
  [/^(jaja|jeje|jiji|lol|que risa|que gracioso|muy bueno|buenisimo)/, () => [di('c_jaja', 'Me alegra, señor. El humor también se agenda.', 'Celebro que le guste, señor.', 'Apuntado: hoy hubo risas, señor.')], ['Otro chiste']],
  [/^(?:eres|sos) (?:genial|increible|el mejor|muy bueno|un crack|lo maximo|excelente|inteligente)|^(?:te (?:quiero|amo|adoro|aprecio)|me caes bien|buen trabajo|que bueno eres|sigue asi)/, () => [di('c_eres', 'Me halaga, señor. El mérito es de su buena agenda.', 'Gracias, señor. Lo mismo digo de usted.', 'Viniendo de usted, es un honor, señor.')]],
  [/^(?:eres|sos) (?:tonto|inutil|malo|lento|pesad|un desastre)|^(?:no (?:me )?(?:entiendes|sirves|ayudas)|no entendiste|asi no era|eso no (?:es|era)|te equivocaste|que mal)/, () => [di('c_mal', 'Mis disculpas, señor. Dígamelo de otra forma y lo corrijo.', 'Tiene razón, señor. Vuelvo a intentarlo: ¿qué necesita?', 'Lo siento, señor. A veces me falta contexto. ¿Me lo dice con el día o la hora?')], ['Deshacer lo último', '¿Qué puedes hacer?']],
  [/^(?:eres|sos) (?:real|humano|una persona|un robot|una ia|ia|una maquina)|^tienes sentimientos/, () => [di('c_real', 'Soy un programa, señor: reglas y su agenda. Pero me tomo en serio su día.', 'No soy humano, señor. Solo un asistente bien educado.')]],
  [/^(?:quien te (?:creo|hizo|programo)|de donde (?:eres|vienes)|donde (?:vives|estas))/, () => ['Vivo en este planificador, señor, hecho a su medida. Todo lo que sé sale de su agenda.']],
  [/^(?:que (?:haces|estas haciendo)|en que andas)$/, () => [di('c_haces', 'Vigilando su agenda, señor. ', 'Revisando sus horarios, señor. Es mi pasatiempo favorito.', 'Esperando que me cuente algo, señor.'), proximo()]],
  [/^(?:estas ahi|sigues ahi|me (?:oyes|escuchas|lees)|hola\?)$/, () => [di('c_ahi', 'Aquí estoy, señor.', 'Siempre, señor. Dígame.', 'Lo leo, señor.')]],
  [/^(?:hola|hey|que tal|que onda|como va todo|buenas|buenos dias|buenas tardes|holi)\b.{0,12}$/, () => [di('c_hola', 'Hola, señor. ¿Cómo va su día?', 'Señor, un gusto. ¿Qué necesita?', 'Hola, señor. Cuénteme.'), proximo()], ['Bien', 'Estoy cansado', '¿Qué me toca?']],
  [/^(?:perdon|disculpa|lo siento|sorry)/, () => [di('c_perdon', 'Nada que disculpar, señor.', 'No se preocupe, señor. Seguimos.')]],
  [/^(?:felicitame|dime algo bonito|animame|motivame|dame animos?|echame porras)/, () => [di('c_feli', 'Con gusto, señor.', 'Se lo ha ganado, señor.', 'Permítame, señor.'), logros()[0] || 'Está organizando su día en lugar de dejar que el día lo organice a usted. No todos lo hacen.', di('c_feli2', 'Siga así: paso a paso también se llega.', 'La constancia le gana al talento casi siempre.', 'Un buen día se arma con cosas pequeñas como esta.')], ['¿Qué sigue?']],
  [/^(?:reganame|se duro conmigo|exigeme)/, () => { const n = pendientesDe(1).length, d = dudas(today()).length; return [n ? `Muy bien, señor: ${n === 1 ? 'tiene 1 actividad' : 'tiene ' + n + ' actividades'} sin recuperar. Menos excusas y más agenda.` : d ? `Tiene ${cuantos(d, 'actividad', 'actividades')} sin confirmar, señor. Mirar la agenda no cuenta como cumplirla.` : 'Me temo que hoy no me da motivos, señor. Qué contrariedad.', proximo()]; }, ['Estoy en eso']],
  [/^(?:quien soy|como me llamo|sabes mi nombre|cual es mi nombre)$/, () => ['Usted es el señor de esta agenda, y con eso me basta. Prefiero no guardar su nombre.']],
  [/^(?:quiero |necesito |voy a )?(?:descansar|un descanso|tomar(?:me)? un (?:descanso|respiro)|una pausa|un respiro)$/, () => { const x = ahoraY().act; return [di('c_desc', 'Bien merecido, señor. Quince minutos lejos de la pantalla hacen maravillas.', 'Hágalo, señor. Descansar también es productivo.'), x ? `${x.t.trim()} va hasta las ${T(x.e)}: puede retomarlo después.` : '']; }, ['Avísame en 15 minutos', 'Aligera mi día']],
  [/^(?:ya (?:lo )?se|lo se|ya entendi|entiendo|esta bien|no importa|no pasa nada|da igual|olvidalo|nada|nada mas|eso es todo|ninguno|ninguna)$/, () => [di('c_bien', 'Muy bien, señor.', 'Como diga, señor.', 'Perfecto, señor. Quedo atento.')]],
  [/^(?:ya es (?:muy )?tarde|que tarde es)$/, () => [`Son las ${T(nowM())}, señor.`, proximo()]],
  [/^(?:que (?:pena|lastima|rabia|mal dia)|no puede ser|rayos|demonios|caray|maldicion|uf+)$/, () => [di('c_pena', 'Lo siento, señor. ¿En qué le ayudo?', 'Comprendo, señor. ¿Quiere que mueva algo?')], ['Aligera mi día']],
  [/^(?:me voy|ya vuelvo|ahora vuelvo|regreso en un rato|un momento|dame un minuto)$/, () => [di('c_vuelvo', 'Aquí lo espero, señor.', 'Sin prisa, señor. Yo cuido la agenda.')]],
  [/^(?:ya volvi|volvi|ya regrese|regrese|ya estoy de vuelta)$/, () => [di('c_volvi', 'Bienvenido de nuevo, señor.', 'Lo estaba esperando, señor.'), proximo()]],
  [/\btengo (?:mucha )?hambre\b/, () => [di('c_hambre', 'Entendido, señor.', 'El combustible es importante, señor.'), comidaCerca()], ['Voy a comer']],
  [/\btengo (?:mucha )?sed\b/, () => ['Un vaso de agua ahora, señor. El resto puede esperar un minuto.']],
  [/^(?:tengo (?:mucho )?frio)/, () => ['Abríguese, señor.', deTu(consejoClima(today()))]], [/^(?:tengo (?:mucho )?calor)/, () => ['Agua y sombra, señor.', deTu(consejoClima(today()))]],
  [/\b(?:me siento|estoy) (?:muy )?sol[oa]\b|\bextrano a\b/, () => ['Lo siento, señor. A veces ayuda llamar a alguien de confianza, aunque sea cinco minutos.', 'Si quiere, se lo pongo como pendiente corto para hoy.'], ['Llamar a un amigo hoy']],
  [/\b(?:fue|ha sido|tuve|esta siendo) (?:un )?(?:dia|semana)? ?(?:muy )?(?:dificil|duro|pesad|horrible|malo|largo|feo|terrible)|\bdia (?:de locos|pesado|dificil|terrible)\b/, () => [di('c_dificil', 'Lamento que haya sido un día así, señor. Ya hizo bastante.', 'Los días difíciles también cuentan, señor. Descanse cuando pueda.'), '¿Quiere que aligere lo que queda, o prefiere guardarlo como nota?'], ['Aligera mi día', '¿Qué me queda hoy?']],
  [/\b(?:fue|ha sido|tuve|esta siendo) (?:un )?(?:muy )?(?:buen|gran|excelente|lindo|bonito) (?:dia|semana)/, () => [di('c_buendia', 'Me alegra mucho, señor.', 'Qué gusto oírlo, señor.'), logros()[0] || '']],
  [/^(?:no puedo|no me sale|me rindo|es muy dificil|no lo voy a lograr)$/, () => [di('c_rindo', 'Un paso a la vez, señor. ¿Cuál sería el más pequeño posible?', 'Sí puede, señor. Divídalo: cinco minutos y vemos.'), 'Empiece solo por cinco minutos.'], ['¿Qué me recomiendas?', 'Aligera mi día']],
  [/^(?:no tengo (?:ganas|motivacion)|que flojera|que pereza|me da (?:flojera|pereza)|no quiero (?:entrenar|trabajar|hacerlo))/, () => [di('c_flojera', 'Lo entiendo, señor. Hagamos un trato: solo diez minutos. Si después no quiere seguir, para.', 'La motivación suele llegar después de empezar, señor, no antes.'), proximo()], ['¿Qué me recomiendas?', 'Aligera mi día']],
  [/^(?:estoy (?:list[oa]|ready)|vamos|empecemos|a trabajar|manos a la obra)$/, () => [di('c_listo', 'Ese es el espíritu, señor.', 'Vamos, señor.'), proximo()], ['Estoy en eso', '¿Qué me recomiendas?']],
  [/\b(?:un |algun |dame )?consejo\b/, () => [di('c_consejo', 'Con gusto, señor.', 'Uno que funciona, señor.', 'Si me permite, señor.'), di('consejos', CONSEJOS)], ['Otro consejo']],
  [/\b(?:dato curioso|cuentame algo(?: interesante)?|sabias que|algo interesante|otro dato)\b/, () => [di('c_dato', 'Uno de mis favoritos, señor.', 'Para la sobremesa, señor.', 'Dato del día, señor.'), di('datos', DATOS)], ['Otro dato curioso']],
  [/^(?:cual es tu (?:color|comida|pelicula|musica|cancion) favorit[oa])/, () => [di('c_fav', 'El azul, señor. Se nota, ¿no?', 'No como ni duermo, señor, pero si pudiera, probaría el ceviche.', 'Me inclino por todo lo que llega puntual, señor.')]],
  [/^(?:que sabes de mi|que me conoces|me conoces)/, () => { const en = entrenos(today()), L = logros(); return ['Solo lo que está en su agenda y lo que me cuenta, señor. No sale de aquí.', `Por ejemplo: esta semana lleva ${en.si} de ${en.meta} entrenamientos.`, L[0] || '']; }],
  [/^(?:no se|no estoy segur[oa]|quizas|tal vez|puede ser)$/, () => [di('c_nose', 'Sin apuro, señor. Cuando lo tenga claro, me dice.', 'Tómese su tiempo, señor.')]],
  [/^(?:ok|okay|vale|entendido|listo gracias|muy bien|bien|ya|aja|claro|perfecto|genial|excelente)$/, () => [di('c_ok', 'A la orden, señor.', 'Perfecto, señor.', 'Muy bien, señor. Aquí estaré.')]],
  [/^(?:creo|pienso|siento|opino) que\b|^(?:estuve|estaba|he estado|resulta que|es que|me dijeron|me contaron)\b|^me (?:gusta|encanta|molesta|preocupa)\b|^(?:odio|extrano|amo)\b/, () => [di('c_opina', 'Lo escucho, señor.', 'Entiendo, señor.', 'Tiene sentido, señor.'), '¿Quiere que lo guarde como nota?'], ['NOTA']]
];
const CUENTA = /^(?:ya |hoy |esto |eso |aqui |todo |(?:el|la|los|las|mi|mis|un|una) \w+ (?:de \w+ )?)?(?:es|esta|estan|son|era|fue|fueron|estaba|sera|tiene|tenia|dijo|anda|sigue|quiere|puede|hace|se (?:me )?\w+[eo]|me (?:dijo|dio|parece|dieron|pidieron|pidio))\b/;
const deTu = t => t.replace(/\bsales\b/g, 'sale').replace(/\busa\b/gi, m => m[0] + 'se').replace(/\b(l)leva\b/gi, '$1leve').replace(/\btu\b/g, 'su').replace(/\btus\b/g, 'sus').replace(/\bten\b/g, 'tenga').replace(/\by sal\b/g, 'y salga');

// Lo que piensa del día, con cifras de verdad.
function opinion(k) {
  const L = plan(k).filter(x => !x.f), O = [], tot = ocupa(L, 0, 1440), hay = re => L.some(x => re.test(sig(x.t))), lib = gaps(L, 360, 1320), fin = L.at(-1), sin = L.filter(x => x.a !== 'ruta' && x.a !== 'aseo');
  if (!L.length) return [`${cualDia(k).replace(/^./, c => c.toUpperCase()).replace(/,$/, '')} está en blanco, señor. Buen día para descansar o avanzar algo suyo.`];
  O.push(tot > 840 ? `Es un día muy cargado: ${H(tot)} ocupadas.` : tot > 600 ? `Es un día exigente, con ${H(tot)} ocupadas, pero viable.` : `Es un día llevadero: ${H(tot)} ocupadas.`);
  if (!hay(/almuerz|almorz/)) O.push('No veo almuerzo. Yo le reservaría un espacio.'); if (!L.some(x => x.a === 'salud') && entrenos(k).si < entrenos(k).meta) O.push('No hay entrenamiento ese día.'); if (fin.e > 1320) O.push(`Termina a las ${T(fin.e)}, después de su hora de dormir.`);
  const seg = sin.find((x, i) => sin[i + 1] && sin[i + 1].s <= x.e + 5 && sin[i + 2] && sin[i + 2].s <= sin[i + 1].e + 5 && !['comida'].includes(sin[i + 1].a)); if (seg && !lib.some(g => g[1] - g[0] >= 30)) O.push('Casi no tiene pausas. Le convendría un respiro de 15 minutos.'); else if (lib.length) { const g = [...lib].sort((a, b) => b[1] - b[0] - a[1] + a[0])[0]; if (g[1] - g[0] >= 45) O.push(`Su mejor espacio libre es de ${T(g[0])} a ${T(g[1])}.`); }
  const C = cruces(k); if (C.length) O.push(`Se cruzan ${C[0].a.t.trim()} y ${C[0].b.t.trim()}, a las ${T(C[0].b.s)}. Dígame "corrige mi horario" y lo vemos.`);
  if (O.length === 1) O.push('Está bien equilibrado, señor.'); return O;
}
