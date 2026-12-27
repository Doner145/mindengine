// Lo que Jarvis dice y entiende. Todo sale de los datos de la agenda y de estas frases: no consulta a Claude ni a internet.
// Nunca afirma nada del ánimo ni celebra algo que no conste. Aquí no debe decir su propio nombre: se activaría a sí mismo.
const lista3 = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L.at(-1);
const cuantos = (n, uno, mas) => n + ' ' + (n === 1 ? uno : mas);
const unicos = L => [...new Map(L.map(x => [sig(x.t), x.t.trim()])).values()];
const usadas = {};
// Elige una frase al azar, evitando las últimas que ya dijo de ese tema.
function di(c, ...L) {
  L = L.flat().filter(Boolean); const R = usadas[c] ||= (memoria.lee('f_' + c) || '').split(',').filter(Boolean), n = Math.min(L.length - 1, Math.ceil(L.length * .7)), I = L.map((_, i) => String(i)).filter(i => !R.slice(0, n).includes(i)), i = I[Math.random() * I.length | 0];
  R.unshift(i); R.length = Math.min(R.length, 20); memoria.pon('f_' + c, R.join(',')); return L[i];
}
const nomb = x => x.t.trim(), franja = (n = nowM()) => n >= 240 && n < 720 ? 'dias' : n >= 720 && n < 1140 ? 'tardes' : 'noches';
const saluda = () => { const f = franja(), b = { dias: 'Buenos días', tardes: 'Buenas tardes', noches: 'Buenas noches' }[f]; return di('sal' + f, b + ', señor.', b + ', señor. Un gusto tenerlo de vuelta.', b + ', señor. Todo listo por aquí.', b + ', señor. Lo estaba esperando.', 'Bienvenido, señor. ' + b + '.', b + ', señor. A su servicio, como siempre.', 'Qué gusto verlo, señor. ' + b + '.'); };
const ahoraY = () => { const n = nowM(), L = plan(today()).filter(x => !x.f); return { act: L.filter(x => x.s <= n && n < x.e).pop(), sigue: L.find(x => x.s > n) }; };
function proximo() {
  const { sigue: x } = ahoraY(); if (!x) return di('nada', 'No queda nada más agendado hoy.', 'Por hoy, su agenda está despejada.', 'El resto del día es suyo.', 'No hay más compromisos hoy.', 'Hoy ya no le espera nada en la agenda.');
  const f = x.s - nowM(), n = nomb(x), h = T(x.s);
  return f <= 20 ? di('pronto', `En ${f} min empieza ${n}.`, `Le quedan ${f} min antes de ${n}.`, `Vaya preparándose: ${n} es en ${f} min.`, `Lo próximo es ${n}, en ${f} min.`) : di('sigue', `Lo siguiente es ${n}, a las ${h}.`, `Después viene ${n}, a las ${h}.`, `A las ${h} le espera ${n}.`, `Su próximo compromiso: ${n}, a las ${h}.`, `Tiene margen hasta las ${h}, cuando empieza ${n}.`, `Más adelante, a las ${h}, está ${n}.`);
}
// ---------- Su lado científico: cada cifra se calcula con la agenda, ninguna es de adorno ----------
const dec = n => (Math.round(n * 10) / 10).toLocaleString('es-PE').replace('.', ','), porc = (a, b) => Math.round(a / b * 100) + ' %';
// Minutos ocupados entre dos horas, sin contar dos veces lo que se cruza.
const ocupa = (L, a, b) => { let n = 0, h = a; for (const x of [...L].sort((p, q) => p.s - q.s)) { const s = Math.max(h, x.s), e = Math.min(b, x.e); if (e > s) { n += e - s; h = e; } } return n; };
// Lo confirmado entre dos días, contando hacia atrás: [cumplidas, total].
const muestra = (de, a, f = () => true) => { let si = 0, n = 0; for (let i = de; i <= a; i++) { const k = add(today(), -i); for (const x of plan(k)) if (f(x)) { const v = estado(k, x).v; if (v !== null) { n++; si += v === 1; } } } return [si, n]; };
function calculos() {
  const k = today(), n = nowM(), L = plan(k).filter(x => !x.f), O = [], tot = ocupa(L, 0, 1440), van = ocupa(L, 0, n), en = entrenos(k), f = en.meta - en.si, quedan = 8 - (wd(k) || 7), [a, b] = muestra(0, 6), [c, d] = muestra(7, 13), a0 = P(k.slice(0, 4) + '-01-01'), dia = Math.round((P(k) - a0) / 864e5) + 1, anio = Math.round((P(+k.slice(0, 4) + 1 + '-01-01') - a0) / 864e5);
  if (tot && van > 0 && van < tot) O.push(`Ha transcurrido el ${porc(van, tot)} de su agenda de hoy.`, `Progreso del día: ${porc(van, tot)} de la agenda.`);
  if (tot && n < 1290) { const m = 1320 - n - ocupa(L, n, 1320); if (m >= 10) O.push(`Margen disponible hasta las 22:00: ${H(m)}.`, `Según mis cálculos, le quedan ${H(m)} sin asignar antes de las 22:00.`); }
  if (L.length > 2) O.push(`Carga de hoy: ${L.length} bloques, con un promedio de ${H(Math.round(L.reduce((s, x) => s + x.e - x.s, 0) / L.length))} cada uno.`);
  if (f > 0 && f <= quedan) O.push(`Para la meta necesita ${cuantos(f, 'entrenamiento', 'entrenamientos')} en ${cuantos(quedan, 'día', 'días')}: un ritmo de ${dec(f / quedan)} por día.`);
  if (b >= 5) O.push(`Su cumplimiento de los últimos 7 días es de ${porc(a, b)}, sobre ${b} actividades.`); if (b >= 5 && d >= 5) { const v = Math.round(a / b * 100) - Math.round(c / d * 100); if (v) O.push(`Frente a la semana anterior, su cumplimiento ${v > 0 ? 'subió' : 'bajó'} ${cuantos(Math.abs(v), 'punto', 'puntos')}.`); }
  O.push(`Es el día ${dia} de ${anio}: el año va al ${porc(dia, anio)}.`);
  return O;
}
const calculo = () => di('calc', calculos());
function informeAnalisis() {
  const C = calculos(), L = [C.find(t => /agenda/.test(t)), C.find(t => /Margen/.test(t)), C.find(t => /Carga/.test(t)), C.find(t => /ritmo/.test(t)), C.find(t => /últimos 7/.test(t)) || 'Cumplimiento semanal: muestra insuficiente. Necesito al menos 5 actividades confirmadas.', C.find(t => /anterior/.test(t))];
  return [di('ana', 'Análisis completo, señor.', 'Diagnóstico en curso, señor. Estos son los resultados.', 'He procesado su agenda, señor.', 'Aquí tiene la telemetría del día, señor.'), ...L, mejora() || di('anaf', 'Todas las variables, dentro de los parámetros.', 'No detecto anomalías.', 'Sistema estable.')];
}
// Frecuencia real de las últimas 4 semanas; con pocos datos lo dice en vez de inventar un número.
function informeProbable(q) {
  const W = q.split(' ').filter(w => w.length > 3 && !/^(probab\w*|posib\w*|cual|cuales|tengo|para|cumplir|cumpla|hacer|haga|llegar|logre|lograr|esta|este|semana|hoy|manana|meta|que|vaya|completar|agenda)$/.test(w)).map(w => w.replace(/^(entren|gym|gimnas)\w*/, 'entren').slice(0, 7)), va = x => W.every(w => tiene(x.t, w)), [a, b] = muestra(0, 27, va), x = W.length ? 'eso' : 'lo agendado';
  if (b < 4) return [`Muestra insuficiente, señor: ${b ? 'solo tengo ' + cuantos(b, 'dato', 'datos') : 'no tengo datos'} de las últimas 4 semanas.`, 'Una probabilidad sin datos sería un adorno. Confirme sus actividades y la calculo.'];
  return [di('prob', `Según las últimas 4 semanas, señor, cumple ${x} el ${porc(a, b)} de las veces: ${a} de ${b}.`, `Estimación por frecuencia, señor: ${porc(a, b)}, con ${a} de ${b} casos a favor.`), di('prob2', 'Es estadística, no destino.', 'El margen de error, por cierto, lo controla usted.', a / b >= .7 ? 'Apostaría a su favor.' : 'La cifra admite mejoras. Usted también las ha hecho antes.')];
}
// Un comentario que solo se dice si el dato es cierto.
function remate() {
  const k = today(), d = wd(k), n = nowM(), en = entrenos(k), L = plan(k).filter(x => !x.f), faltan = L.filter(x => x.s > n).length, libre = d > 0 && d < 6 && !L.some(esTrab), O = [];
  if (n >= 1320 || n < 180) return di('tarde', 'Si me permite, ya pasaron las 22:00. La agenda puede esperar; su descanso, no tanto.', 'Con todo respeto, a esta hora mi mejor consejo es una almohada.', 'Ya pasaron las 22:00. Mañana seguirá aquí todo esto, se lo aseguro.', 'Le conviene descansar: ya pasaron las 22:00.');
  if (d === 5) O.push('Es viernes, por cierto. Un detalle que conviene no pasar por alto.', 'Y es viernes, si eso ayuda.'); if (d === 1) O.push('Lunes, señor. Alguien tenía que inventarlo.', 'Empieza la semana. Vamos paso a paso.'); if (d === 6 || d === 0) O.push('Es fin de semana: su agenda no debería mandar demasiado.', 'Recuerde que también se vale no hacer nada hoy.');
  if (libre) O.push('Hoy no tiene trabajo agendado. Aprovéchelo.'); if (en.si >= en.meta) O.push(`Su meta de ${en.meta} entrenamientos ya está cumplida esta semana. Impecable.`); else if (en.si === en.meta - 1) O.push('Le falta un solo entrenamiento para la meta de la semana.');
  if (faltan >= 8) O.push(`Quedan ${faltan} actividades. Nada que no hayamos manejado antes.`); if (faltan > 0 && faltan <= 2) O.push('El día ya casi es suyo.'); if (k.slice(5) < '01-08') O.push('Año nuevo, agenda nueva. Me gusta cómo se ve.');
  O.push(calculo(), calculo(), 'Todas las variables bajo control, por ahora.', 'He recalculado su ruta del día: es viable.', 'La agenda es estable. La variable impredecible sigue siendo usted.', 'Estaré por aquí si algo cambia.', 'Si surge algo, dígamelo y lo reacomodamos.', 'Yo cuido los horarios; usted, lo importante.', 'Puede contar conmigo.');
  return di('remate' + d, O);
}
// Al terminar puede ofrecer algo más: basta contestar "sí".
let ofrece = null;
const OFERTA = { manana: ['¿Quiere que le adelante lo de mañana?', '¿Le cuento qué tiene mañana?', '¿Repasamos mañana?'], semana: ['¿Le digo cómo va la semana?', '¿Quiere un resumen de su semana?'], hoy: ['¿Repasamos lo que queda de hoy?', '¿Quiere la lista completa de hoy?'], libre: ['¿Le digo qué ratos tiene libres?', '¿Busco sus ratos libres de hoy?'], chiste: ['¿Un chiste científico para despejarse?', '¿Me permite un breve experimento humorístico?', 'Tengo un chiste de laboratorio. ¿Lo escucha?'], bien: ['¿Quiere saber qué está haciendo bien?', '¿Le cuento sus avances?'] };
const ofrecer = (...Q) => { ofrece = Q[Math.random() * Q.length | 0]; return di('of' + ofrece, OFERTA[ofrece]); };
// Deja un solo "señor" por respuesta: repetirlo en cada frase suena a máquina.
function pule(L) { let ya = false; return L.filter(Boolean).map(t => { if (!/señor/i.test(t)) return t; if (!ya) { ya = true; return t.replace(/(señor\b.*?),? señor(?=[.,?!])/i, '$1'); } t = t.replace(/^(¿?)Señor, (.)/, (_, a, c) => a + c.toUpperCase()).replace(/,? señor(?=[.,?!:])/gi, ''); return t; }); }

// Solo reconoce lo confirmado o detectado. Si no hay datos, lo dice: nunca felicita por algo que no consta.
function logros() {
  const k = today(), y = add(k, -1), o = [], hoy = plan(k).filter(x => estado(k, x).v === 1), nom3 = unicos(hoy).slice(0, 3), d = S.days[k] || {};
  if (hoy.length) { const c = unicos(hoy).length <= 3 ? lista3(nom3) : cuantos(hoy.length, 'actividad', 'actividades') + ', entre ellas ' + lista3(nom3); o.push(di('l1', `Hoy ya cumplió ${c}.`, `Por hoy tiene hecho ${c}.`, `Ya puede tachar ${c}.`, `Lleva cumplido hoy: ${c}.`)); }
  const E1 = plan(y).map(x => estado(y, x).v).filter(v => v !== null), si = E1.filter(v => v === 1).length;
  if (E1.length > 2 && si / E1.length >= .7) o.push(di('l2', `Ayer cumplió ${si} de ${E1.length} actividades.`, `El día de ayer cerró con ${si} de ${E1.length}. Muy buen nivel.`, `De ayer, ${si} de ${E1.length} actividades cumplidas.`));
  const en = entrenos(k), E = cuantos(en.si, 'entrenamiento', 'entrenamientos'); if (en.si) o.push(en.si >= en.meta ? di('l3', `Ya alcanzó su meta de ${en.meta} entrenamientos esta semana.`, `Meta de ${en.meta} entrenamientos, cumplida.`, `Con ${E}, la meta de la semana está hecha.`) : di('l4', `Lleva ${E} de ${en.meta} esta semana.`, `Van ${E} de ${en.meta}: ${en.meta - en.si === 1 ? 'falta uno' : 'faltan ' + (en.meta - en.si)}.`, `En el gimnasio va ${E} de ${en.meta}.`));
  const z = noche(k); if (z && z.por !== 'calendario' && juzga(z.h, z.a)[0] === 'bien') { const h = H(Math.round(z.h * 60)); o.push(di('l5', `Durmió ${h}, dentro de lo recomendado.`, `Su noche fue de ${h}: justo lo que conviene.`, `${h} de sueño. Así da gusto empezar.`)); }
  const r = Object.entries(S.habits).map(([i, h]) => [racha(i, h), h.t]).sort((a, b) => b[0] - a[0])[0]; if (r?.[0] >= 3) o.push(di('l6', `Mantiene ${r[0]} días de racha en ${r[1].trim()}.`, `${r[1].trim()}: ${r[0]} días seguidos. Eso ya es costumbre.`, `Y van ${r[0]} días seguidos de ${r[1].trim()}.`));
  if (d.leo && d.leo >= Math.max(1, lectura().ritmo)) o.push(di('l7', `Completó su lectura de hoy: ${cuantos(d.leo, 'página', 'páginas')}.`, `Leyó ${cuantos(d.leo, 'página', 'páginas')}; el libro avanza a buen ritmo.`));
  if (d.foco >= 25) o.push(di('l8', `Suma ${H(d.foco)} de foco hoy.`, `Hoy trabajó concentrado ${H(d.foco)}.`)); if (d.animo >= 4) o.push('Y marcó un buen ánimo.');
  return o;
}
function mejora() {
  const k = today(), en = entrenos(k), W = sueno(7, k), Q = [...dudas(add(k, -1)), ...dudas(k)].length, quedan = 7 - (wd(k) || 7);
  if (nowM() >= 1320 || nowM() < 180) return '';
  if (W.n > 2 && W.tarde >= 3) return di('m1', `Un punto por mejorar: ${W.tarde} de sus últimas ${W.n} noches se acostó después de las 22:00.`, `Si me permite una observación: ${W.tarde} de ${W.n} noches se acostó pasadas las 22:00.`);
  if (en.si < en.meta && en.si + en.va + en.duda < en.meta && quedan) return di('m2', `Un punto por mejorar: con lo agendado no llega a ${en.meta} entrenamientos esta semana.`, `Ojo con los entrenamientos: tal como está la semana, no llega a ${en.meta}.`);
  if (Q) { const c = cuantos(Q, 'actividad', 'actividades'); return di('m3', `Tiene ${c} por confirmar. Con eso podré ser más preciso.`, `Me faltan datos: hay ${c} por confirmar.`, `Cuando pueda, confirme ${c}; así no tengo que adivinar.`); }
  return '';
}
const conHora = L => lista3([...new Map(L.map(x => [sig(x.t), x])).values()].slice(0, 5).sort((a, b) => a.s - b.s).map(x => nomb(x) + ' a las ' + T(x.s)));
const tiene = (t, w) => w === 'entren' ? /entren|\bgym|gimnas/.test(sig(t)) : sig(t).includes(w); // "gym" y "entrenamiento" son lo mismo
const DIARIO = ['comida', 'aseo', 'ruta', 'casa', 'trabajo'];
const sinFecha = () => Object.values(S.lista).filter(x => !x.d && !x.mini).sort((a, b) => a.n - b.n).map(x => x.t);
const cualDia = k => { const n = Math.round((P(k) - P(today())) / 864e5); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === 2 ? 'pasado mañana, ' + F(k) + ',' : 'el ' + F(k); };
const Mayu = t => t[0].toUpperCase() + t.slice(1);

const CHISTES = [
  'Un neutrón entra a un café y pregunta cuánto debe. "Para usted, sin carga".', 'Hay 10 tipos de personas: las que entienden binario y las que no.', 'La policía detiene a Heisenberg y le pregunta si sabe a qué velocidad iba. "No, pero sé exactamente dónde estoy".', 'Schrödinger entra a un bar. Y no entra.', 'El café es una solución. Químicamente hablando.',
  'No confíe en los átomos: se lo inventan todo, porque lo componen todo.', '¿Qué le dice un protón a un electrón desanimado? "Sea positivo". "No puedo, es mi naturaleza".', 'El cero le dice al ocho: "Qué bonito cinturón".', '¿Por qué el libro de matemáticas estaba triste? Porque tenía demasiados problemas.', 'Un fotón llega al hotel y le preguntan por su equipaje. "Viajo ligero", responde.',
  'Las paralelas tienen mucho en común. Es una pena que nunca se vayan a conocer.', 'Pi le dice a la raíz de menos uno: "Sea real". Y ella contesta: "Sea racional".', 'Quise contarle un chiste de sodio. Na.', 'Tengo uno sobre la entropía, pero cada vez que lo cuento sale más desordenado.', 'Un estadístico tenía un pie en hielo y el otro en agua hirviendo. "En promedio", dijo, "me siento bien".',
  'Los agujeros negros son muy atractivos, pero no sueltan ni una palabra. Ni la luz.', 'Le contaría uno sobre el tiempo relativo, pero para usted ya habría terminado.', 'Un biólogo, un físico y un matemático ven entrar a dos personas a una casa vacía y salir a tres. El matemático concluye: "Si entra una más, queda vacía".', 'La gravedad es una ley muy estricta: a quien no la respeta, lo hace caer.', 'El oxígeno y el magnesio salieron juntos. O, Mg.',
  '¿Qué hace una célula cuando su hermana la pisa? Mitosis.', 'La fuerza de voluntad se mide en newtons. La pereza, en domingos.', 'La derivada de una constante es cero. Igual que el avance de quien pospone la alarma.', 'El teorema de Pitágoras y el gimnasio se parecen: ninguno perdona saltarse un cateto.', 'La agenda perfecta existe en condiciones ideales: sin fricción, sin gravedad y sin reuniones.',
  '¿Por qué el calendario está nervioso? Porque tiene los días contados.', 'Según la termodinámica, el café siempre se enfría. Según la experiencia, justo cuando empieza la reunión.', 'Un vector le dice a otro: "¿Tienes un momento?". "Lo siento, no veo hacia dónde va esto".', 'La luz viaja más rápido que el sonido. Por eso algunas personas parecen brillantes hasta que hablan.', 'Mi agenda es como el gato de Schrödinger: hasta que la abre, está libre y ocupada a la vez.'
];
const FIJAS = {
  hola: () => [di('hola', '¿Señor?', 'Dígame, señor.', 'Aquí estoy, señor.', 'A sus órdenes, señor.', 'Lo escucho, señor.', 'Usted dirá, señor.', 'Siempre atento, señor. ¿Qué necesita?', 'En línea, señor.', 'Presente, señor. ¿En qué le ayudo?', 'Sistemas listos, señor. ¿Qué calculamos?', 'Para usted, señor, siempre.')],
  gracias: () => [di('gracias', 'Para servirle, señor.', 'Un placer, señor.', 'Siempre es un placer verlo aplicar mis cálculos, señor.', 'No hay de qué, señor.', 'Cuando guste, señor.', 'Es mi trabajo, señor. Y me gusta.', 'A usted, señor.')],
  bueno: () => [di('bueno', 'Como guste, señor.', 'Muy bien, señor. Aquí estaré.', 'Entendido, señor.', 'De acuerdo. Quedo atento, señor.')],
  adios: () => { const I = ideal(add(today(), 1)); return [di('adios', 'Que descanse, señor.', 'Hasta luego, señor. Yo me quedo de guardia.', 'Buen descanso, señor. Mañana seguimos.', 'Hasta pronto, señor.'), franja() === 'noches' && proximaManana(), nowM() > 1080 && I && nowM() < (I.a + 1440) % 1440 && `Lo ideal es que se duerma a las ${T((I.a + 1440) % 1440)}.`]; },
  estas: () => [di('estas', 'Funcionando a la perfección, señor. Gracias por preguntar.', 'Muy bien, señor. Sin sueño y sin hambre: ventajas del puesto.', 'De maravilla, señor. ¿Y usted?', 'Todos los sistemas en orden, señor.', 'Operando dentro de los parámetros, señor. Con elegancia, si me permite.', 'Procesando a buena velocidad, señor. Gracias por el mantenimiento.', 'Mejor ahora que tengo algo que hacer, señor.'), 'Si quiere, marque cómo se siente en "Cómo estás".'],
  quien: () => [di('quien', 'Soy su asistente, señor. Cuido sus horarios para que usted cuide lo demás.', 'Su mayordomo digital, señor: puntual, discreto y sin sueldo.'), 'Vivo en su planificador, y lo que le digo sale de su propia agenda.'],
  puedes: () => ['Puede preguntarme, señor, qué le toca ahora, mañana o cualquier día.', di('puedes', 'También cuándo es algo, qué ratos tiene libres o a qué hora acostarse.', 'Le digo cómo va su semana, cuántos entrenamientos lleva y qué tiene pendiente.', 'Pídame un análisis del día o la probabilidad de cumplir algo: la calculo con sus datos.'), 'Y si me dice "agenda dentista el martes a las 4", preparo la propuesta y usted la confirma.'],
  hora: () => [di('hora', `Son las ${T(nowM())}, señor.`, `Las ${T(nowM())}, señor.`), proximo()],
  fecha: () => [di('fecha', `Hoy es ${F(today())}, señor.`, `Estamos a ${F(today())}, señor.`), fechas(today()).length ? 'Es ' + lista3(fechas(today()).map(f => f.t)) + '.' : ''],
  chiste: () => [di('chistin', 'Con gusto, señor.', 'Activando el módulo de humor, señor.', 'Uno de laboratorio, señor.', 'Advertencia, señor: humor de nivel experimental.', 'Calibrando el sarcasmo, señor. Listo.'), di('chiste', CHISTES), di('chistfin', '', '', 'Efecto cómico estimado: moderado.', 'Puede reír; es seguro.', 'El chiste es reproducible. La risa, aún no lo hemos comprobado.', 'Lo publicaré cuando lo revisen mis pares.')],
  animo: () => [di('animo', 'Una cosa a la vez, señor. Así se construyó todo lo que vale la pena.', 'No tiene que hacerlo perfecto, señor. Solo empezar.', 'Señor, los próximos diez minutos importan más que el día entero.', 'La disciplina, señor, es recordar lo que quiere cuando no tiene ganas.', 'Avanzar poco sigue siendo avanzar, señor.', 'Primera ley de Newton, señor: lo que está en reposo sigue en reposo. Le sugiero ser la fuerza externa.', 'Un 1 % mejor cada día, señor, multiplica por 37 en un año. Las matemáticas están de su lado.', 'La energía de activación, señor, siempre es la parte más cara. Después, la reacción sigue sola.', 'Señor, el plan ya está hecho. Usted solo dé el primer paso.'), logros()[0] || calculo(), proximo()],
  cansado: () => [di('cansado', 'Lo siento, señor. Tómese un momento: respire y beba un poco de agua.', 'Entiendo, señor. Bajemos el ritmo un momento.', 'Gracias por decírmelo, señor. No todo tiene que ser hoy.'), 'Márquelo en "Cómo estás" para que quede registrado. Y si quiere mover algo, dígame qué.', proximo()],
  nose: () => [di('nose', 'Eso se me escapa, señor. Lo mío es su agenda.', 'Datos insuficientes para esa respuesta, señor. No me gusta especular.', 'No tengo esa respuesta, señor, y prefiero no inventarla.', 'Me temo que eso está fuera de mis funciones, señor.', 'Ahí no puedo ayudarle, señor. Pregúnteme por sus horarios y verá.'), di('nose2', 'Pruebe con "¿qué me toca mañana?".', 'Puede preguntarme por cualquier día, sus pendientes o su semana.', 'Diga "¿qué puedes hacer?" y le cuento.')]
};
function proximaManana() { const L = plan(add(today(), 1)).filter(x => !x.f); return L.length ? di('prim', `Mañana empieza a las ${T(L[0].s)}, con ${nomb(L[0])}.`, `Lo primero de mañana es ${nomb(L[0])}, a las ${T(L[0].s)}.`) : 'Mañana no tiene nada agendado.'; }
function informe(que = 'bien') { ofrece = null; return pule(contesta(que)); }
function contesta(que) {
  const k = today(), { act, sigue } = ahoraY(), n = nowM();
  if (FIJAS[que]) return FIJAS[que]();
  if (que === 'toca') return [act ? di('toca', `Señor, ahora le toca ${nomb(act)}, hasta las ${T(act.e)}.`, `En este momento, ${nomb(act)}, señor. Termina a las ${T(act.e)}.`, `Está en horario de ${nomb(act)}, señor, hasta las ${T(act.e)}.`, `Ahora mismo, ${nomb(act)}, señor. Le quedan ${H(act.e - n)}: termina a las ${T(act.e)}.`) : di('libre0', 'Ahora tiene tiempo libre, señor.', 'En este momento, nada, señor. Disfrútelo.', 'Este rato es suyo, señor.'), proximo(), Math.random() < .5 ? calculo() : Math.random() < .5 && (sigue ? ofrecer('hoy', 'manana', 'chiste') : ofrecer('manana', 'semana', 'chiste'))];
  if (que === 'abrir') return [saluda(), di('abre', 'Aquí tiene su planificador.', 'Su día está listo.', 'Le abrí la agenda.', 'Todo en pantalla.', 'Sistemas en línea.', 'Agenda cargada y verificada.', 'Ya hice los cálculos del día.', 'Su planificador, a la orden.'), act ? di('ab1', `Ahora corresponde ${nomb(act)}, hasta las ${T(act.e)}.`, `Está en ${nomb(act)} hasta las ${T(act.e)}.`, `En curso: ${nomb(act)}.`) : '', proximo(), Math.random() < .5 ? remate() : ofrecer('hoy', 'manana', 'semana', 'bien', 'chiste')];
  if (que === 'hoy') return informeHoy(); if (que === 'analisis') return informeAnalisis(); if (que.startsWith('probable:')) return informeProbable(que.slice(9));
  if (que.startsWith('cuando:')) return informeCuando(que.slice(7));
  if (que.startsWith('libre')) return informeLibre(que.slice(6) || k);
  if (que === 'dormir') { const I = ideal(add(k, 1)), h = I && T((I.a + 1440) % 1440); return [I ? di('dorm', `Hoy le conviene acostarse a las ${h}, señor.`, `Lo ideal es estar dormido a las ${h}, señor.`, `Apunte a las ${h}, señor.`) : 'No tengo suficientes datos de mañana para calcularlo, señor.', proximaManana()]; }
  if (que === 'entreno') { const en = entrenos(k), f = Math.max(0, en.meta - en.si); return [en.si ? di('ent', `Lleva ${en.si} de ${en.meta} entrenamientos esta semana, señor.`, `Van ${en.si} de ${en.meta}, señor.`) : `Esta semana aún no tiene entrenamientos confirmados, señor. La meta es ${en.meta}.`, f ? en.va ? `Le quedan ${en.va} agendados.` : 'Y no queda ninguno agendado esta semana.' : di('ent2', 'Meta cumplida.', 'Lo demás es por gusto.'), proxEnt(k) ? `Toca ${gru(proxEnt(k).t)}.` : '', ...informeCuando('cuando entreno').map(t => /encuentro/.test(t) ? '' : t.replace(/^Señor, /, 'El próximo: '))]; }
  if (que === 'palabra') { const p = S.days[k]?.pal; return [p ? 'Su palabra de hoy ya está abierta en la vista Hoy, señor.' : 'Aún está cerrada, señor. Se abre sola cuando llegue el momento.']; }
  if (que === 'manana' || que.startsWith('dia:')) { const d = que === 'manana' ? add(k, 1) : que.slice(4), I = informeDia(d), t = d >= k && tipoEnt(d); return t ? [I[0], `De entrenamiento toca ${gru(t)}.`, ...I.slice(1)] : I; }
  if (que === 'semana') {
    const l = lunes(k), D = [...Array(7)].map((_, i) => add(l, i)).filter(d => d <= k), V = D.flatMap(d => plan(d).filter(x => x.a !== 'descanso').map(x => estado(d, x).v)).filter(v => v !== null), si = V.filter(v => v === 1).length, en = entrenos(k), min = a => D.reduce((s, d) => s + plan(d).filter(x => x.a === a && estado(d, x).v === 1).reduce((n, x) => n + x.e - x.s, 0) + hiceDe(d).filter(x => x.a === a).reduce((n, x) => n + x.e - x.s, 0), 0), ia = min('proyectos') + min('influ'), pen = sinFecha();
    return [V.length ? di('sem', `Señor, esta semana lleva ${si} de ${V.length} actividades cumplidas.`, `Va ${si} de ${V.length} en la semana, señor.`, `El balance hasta hoy, señor: ${si} de ${V.length} actividades cumplidas.`) : di('sem0', 'Señor, esta semana aún no tiene actividades confirmadas.', 'Semana sin datos confirmados, señor. No puedo sacar conclusiones todavía.', 'Aún no hay actividades confirmadas esta semana, señor.'), di('sem2', `Entrenamientos: ${en.si} de ${en.meta}`, `En entrenamientos va ${en.si} de ${en.meta}`, `Contador de entrenamientos: ${en.si} de ${en.meta}`) + (en.va ? ', y le quedan ' + en.va + ' agendados.' : '.'), ia ? di('sem3', `Dedicó ${H(ia)} a sus proyectos.`, `Sus proyectos recibieron ${H(ia)}.`) : '', pen.length ? 'Tiene sin fecha: ' + lista3(pen.slice(0, 3)) + (pen.length > 3 ? ', y ' + (pen.length - 3) + ' más.' : '.') : '', mejora() || remate(), Math.random() < .5 ? calculo() : ofrecer('manana', 'libre', 'chiste')];
  }
  const L = logros(), m = mejora();
  return [saluda(), ...(L.length ? [di('bien', 'Esto es lo que está haciendo bien.', 'Va por buen camino.', 'Tengo buenas noticias.', 'Le resumo lo bueno.', 'Hay motivos para estar conforme.', 'Vamos bien, y tengo pruebas.'), ...L.slice(0, 4)] : [di('nobien', 'Todavía no tengo actividades confirmadas para decirle qué va bien.', 'Aún no hay nada confirmado, y no quisiera felicitarlo por suposiciones.', 'Me faltan actividades confirmadas para contarle sus avances.')]), m, proximo(), !m && Math.random() < .5 ? remate() : Math.random() < .5 ? ofrecer('manana', 'semana') : ''];
}
function informeDia(k) {
  const n = Math.round((P(k) - P(today())) / 864e5), cual = cualDia(k), L = plan(k).filter(x => !x.f), t = tipoDia(k), I = n === 1 ? ideal(k) : null, c = fechas(k).map(f => f.t), O = L.filter(x => !DIARIO.includes(x.a) || x.g || x.a === 'trabajo' && !/^(?:trabajo|ir al trabajo)\b/.test(sig(x.t)));
  if (n < 0) return ['Señor, ese día ya pasó. Puede verlo en la vista Hoy, con las flechas.'];
  if (!L.length && !c.length) return [di('vacio', `Señor, ${cual} no tiene nada agendado.`, `${Mayu(cual)} está libre, señor. Un lujo.`, `Nada agendado para ${cual.replace(/,$/, '')}, señor.`)];
  const q = t ? (t.ofi ? 'va a la oficina' : 'trabaja desde casa') + (t.ent ? ' y entrena.' : ', sin entrenamiento.') : L.some(x => x.a === 'salud') ? 'no trabaja, pero entrena.' : 'no trabaja.';
  return [di('dia', `Señor, ${cual} ${q}`, `Le cuento, señor: ${cual} ${q}`, `Veamos, señor: ${cual} ${q}`, `Claro, señor. ${Mayu(cual)} ${q}`), c.length ? 'Es ' + lista3(c) + '.' : '', L.length ? di('emp', `Empieza a las ${T(L[0].s)} con ${nomb(L[0])}.`, `Lo primero es ${nomb(L[0])}, a las ${T(L[0].s)}.`, `El día arranca a las ${T(L[0].s)}, con ${nomb(L[0])}.`) : '', O.length ? di('tiene', 'Tiene ', 'Lo más importante: ', 'Destaco ') + conHora(O) + '.' : '', I ? di('dor', `Para dormir bien, acuéstese a las ${T((I.a + 1440) % 1440)}.`, `Si se acuesta a las ${T((I.a + 1440) % 1440)}, llegará descansado.`) : '', !I && Math.random() < .3 ? ofrecer('semana', 'hoy') : ''];
}
function informeHoy() {
  const k = today(), n = nowM(), L = plan(k).filter(x => !x.f && x.e > n), pen = sinFecha(), top = topDe(k).filter(x => x.t && !x.d).map(x => x.t.trim()), cor = minis(k).filter(x => !x.d).map(x => x.t.trim()), Q = dudas(k).length, uso = {}, U5 = new Set(L.map(x => sig(x.t))).size > 5 ? ', entre otras.' : '.';
  for (const s of senales(k)) for (const b in s.ap || {}) for (const a in s.ap[b]) uso[a] = (uso[a] || 0) + s.ap[b][a];
  const U = Object.entries(uso).filter(x => x[1] >= 5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a, m]) => a + ' ' + H(Math.round(m))), c = L.length === 1 ? 'queda 1 actividad' : 'quedan ' + L.length + ' actividades';
  return [L.length ? di('hoy', `Señor, hoy le ${c}: ${conHora(L)}${U5}`, `Hoy todavía le ${c}, señor: ${conHora(L)}${U5}`, `Vamos con hoy, señor. Le ${c}: ${conHora(L)}${U5}`) : di('hoy0', 'Señor, hoy no le queda nada agendado.', 'Por hoy está libre, señor.', 'Terminó la agenda de hoy, señor.'), top.length ? di('top', 'Sus prioridades por terminar: ', 'De sus prioridades falta: ') + lista3(top) + '.' : '', cor.length ? 'Pendientes cortos: ' + lista3(cor.slice(0, 4)) + '.' : '', pen.length ? 'Pendientes sin fecha: ' + lista3(pen.slice(0, 5)) + (pen.length > 5 ? ', y ' + (pen.length - 5) + ' más.' : '.') : di('sinp', 'No tiene pendientes sin fecha.', 'Y ningún pendiente suelto.'), Q ? `Le falta${Q > 1 ? 'n' : ''} ${cuantos(Q, 'actividad', 'actividades')} por confirmar.` : '', U.length ? 'Los programas que más usó hoy: ' + lista3(U) + '.' : '', Math.random() < .5 ? calculo() : Math.random() < .5 ? ofrecer('manana', 'libre', 'chiste') : ''];
}
function informeLibre(k) {
  const L = plan(k).filter(x => !x.f).sort((a, b) => a.s - b.s), R = []; let a = k === today() ? Math.max(360, Math.ceil(nowM() / 5) * 5) : 360; for (const x of [...L, { s: 1320, e: 1320 }]) { if (Math.min(x.s, 1320) - a >= 30) R.push([a, Math.min(x.s, 1320)]); a = Math.max(a, x.e); }
  const c = cualDia(k), p = sinFecha()[0]; if (!R.length) return [di('lib0', `Señor, ${c} no veo ratos libres de media hora o más.`, `${Mayu(c)} está completo, señor.`)];
  const M = R.sort((a, b) => b[1] - b[0] - a[1] + a[0]).slice(0, 3).sort((a, b) => a[0] - b[0]);
  return [di('lib', `Señor, ${c} tiene libre `, `${Mayu(c)} puede respirar, señor, `, `Encontré espacio ${c}, señor: `) + lista3(M.map(([a, b]) => `de ${T(a)} a ${T(b)}`)) + '.', p ? di('lib2', `Podría ser buen momento para ${p}.`, `Tiene pendiente ${p}, por si quiere aprovechar.`) : ''];
}
function informeCuando(q) {
  const W = q.split(' ').filter(w => w.length > 2 && !/^(cuando|cuanto|cuantos|dias|falta|faltan|tengo|toca|que|voy|sera|para|con|los|las|una|the|mis?|proxim\w*|siguiente|hacer|tener|del?)$/.test(w)).map(w => w.replace(/^(entren|gym|gimnas)\w*/, 'entren').slice(0, 7)), va = t => W.length && W.every(w => tiene(t, w)), en = i => /^cuanto/.test(q) && i > 1 ? ` Faltan ${i} días.` : '', dia = i => i < 2 ? ['hoy', 'mañana'][i] : 'el ' + F(add(today(), i));
  for (let i = 0; i < (/^cuanto/.test(q) ? 366 : 60); i++) { const k = add(today(), i), x = i < 60 && plan(k).find(x => (i || x.s > nowM()) && x.a !== 'ruta' && va(x.t)); if (x) return [di('cua', `Señor, ${nomb(x)} es ${dia(i)}, a las ${T(x.s)}.`, `${nomb(x)} es ${dia(i)}, señor, a las ${T(x.s)}.`) + en(i)]; const f = fechas(k).find(f => va(f.t)); if (f) return [`Señor, ${f.t.trim()} es ${dia(i)}.` + en(i)]; }
  const s = sinFecha().find(va); return [s ? `Señor, ${s} aún no tiene fecha. Dígame un día y se lo propongo.` : di('noen', 'Señor, no encuentro eso en los próximos 60 días.', 'No lo veo en su agenda, señor.')];
}
// El reconocimiento de voz a veces escribe el nombre de otra forma.
const NOMBRE = /\b(?:jarvis|yarvis|harvis|jarbis|yarbis|garvis|charvis|jervis|yervis|jarvi|javis|travis)\b/;
const NUM = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, quince: 15 };
// El día del que habla una pregunta, o null.
function diaDe(z) {
  const m = z.match(/\b(?:en|dentro de) (\d{1,2}|[a-z]+) (dias?|semanas?)\b/), n = m && (+m[1] || NUM[m[1]]); if (n) return add(today(), n * (m[2][0] === 's' ? 7 : 1));
  if (/pasado manana/.test(z)) return add(today(), 2); if (/\bmanana\b/.test(z) && !/(la|esta|por la) manana/.test(z)) return add(today(), 1); if (/\b(hoy|esta (manana|tarde|noche)|dia de hoy)\b/.test(z)) return today();
  const f = z.match(/\b\d{1,2} de [a-z]+/) || z.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/); return f ? leer('x ' + f[0]).k : null;
}
const CHARLA = [
  ['analisis', /\b(analisis|analiza\w*|diagnostico|estadisticas?|telemetria|calculos?|estado (del sistema|general)|reporte|escanea\w*)\b/],
  ['calla', /^(silencio|callate|calla|para|ya|basta|detente|cierra|cierrate)( ya| basta| por favor)*$/], ['gracias', /^(muchas |mil )?gracias|^(genial|excelente|perfecto|buen trabajo|bien hecho|muy bien)$/], ['si', /^(si|claro|dale|por favor|adelante|cuentame|ok|bueno|afirmativo)( (por favor|claro|senor|cuentame|dime))*$/], ['bueno', /^(no|nada|olvidalo|no gracias|dejalo|asi esta bien)( gracias)?$/],
  ['adios', /^(adios|chau|chao|hasta (luego|manana|pronto)|nos vemos|me voy( a dormir)?|que descanses|a dormir)\b/], ['estas', /^(como (estas|te va|andas|te encuentras)|que tal( estas)?|todo bien)$/], ['quien', /^(quien eres|que eres|como te llamas|presentate)/], ['puedes', /^(que (puedes|sabes) hacer|ayuda(me)?$|como (me ayudas|funcionas)|que te puedo (preguntar|pedir))/],
  ['hora', /^(que hora|dime la hora|la hora|me dices la hora)/], ['fecha', /^(que (dia|fecha) es|a que (dia|fecha) estamos|en que dia estamos)/], ['chiste', /\b(chistes?|algo gracioso|hazme reir|bromas?)\b|^(otro|otra|uno mas|cuentame otro|otro mas)$/], ['animo', /\b(motiva\w*|dame animos?|animame|inspirame|una frase)\b/], ['cansado', /\b(estoy|me siento|ando) (muy |algo |un poco |bien )?(cansad|estresad|agotad|abrumad|triste|mal\b|ansios)/],
  ['dormir', /\b(a que hora|cuando) (me |debo |deberia |tengo que )*(acost|acuest|duerm|dorm)/], ['entreno', /\bcuant(os|as|o) (entren|veces .*(entren|gym|gimnas))|\bcomo voy (con|en) (el |los |mis )?(gym|gimnas|entren)/], ['palabra', /\bpalabra (del dia|de hoy)\b/], ['repite', /^(repite|repitelo|otra vez|como dijiste|que dijiste|no te (oi|escuche|entendi))/]
];
// "Jarvis, ¿qué me toca?" Devuelve el tema, o null si no es una pregunta para él.
function preguntaA(txt) {
  const z0 = sig(txt), z = z0.replace(new RegExp('^.*?' + NOMBRE.source), '').replace(/[¿?¡!.,:;"]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:y|oye|hola|por favor|a ver|buen\w* (?:dias|tardes|noches)|me puedes decir|puedes decirme|podrias decirme|quiero saber|dime) (?=\S))+/, '').replace(/ por favor$/, ''), aEl = NOMBRE.test(z0);
  if (aEl && (!z || /^(hola|hey|oye|estas ahi|me (oyes|escuchas)|despierta|buen\w* (dias|tardes|noches))$/.test(z))) return 'hola';
  if (aEl) { const c = CHARLA.find(([, r]) => r.test(z)); if (c) return c[0]; if (/\b(probab\w*|posibilidad\w*)\b/.test(z)) return 'probable:' + z; const v = z.match(/^(?:abre|abreme|muestra|muestrame|ve a|llevame a|ensename|vamos a) .*?\b(hoy|semana|2027|metas|mapas?|yo|perfil|planificador|agenda)$/); if (v) return 've:' + v[1]; }
  if (/^(como voy|como me va|como vamos|que (estoy haciendo|hago|hice|he hecho) bien|(un |dame un )?resumen$|informe$)/.test(z)) return 'bien';
  if (/^(que (me toca|sigue|tengo|viene|hago)( ahora| despues| luego)?|y ahora( que)?|ahora que)$/.test(z)) return 'toca';
  if (/^(como va|que tal|cuentame (?:de|sobre|como va)|hablame de|resumen de|como (voy|vamos) (en|con))? ?(mi|la|esta) semana$/.test(z)) return 'semana';
  if (/^cuanto(s dias)? falta/.test(z)) return 'cuando:' + z.replace(/^cuantos dias/, 'cuanto'); if (/^cuando\b/.test(z)) return 'cuando:' + z;
  const k = diaDe(z); if (aEl && /\b(libres?|huecos?|disponible|tengo tiempo|espacio)\b/.test(z)) return 'libre' + (k ? ':' + k : '');
  if (!/^(que|cual|cuales|como|dime|cuentame|leeme|muestrame|tengo (algo|planes|que hacer)|hay algo|quien|donde|por que)\b/.test(z)) return aEl && k && /^(el |para |para el )?(pasado manana|manana|hoy|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\d{1,2} de [a-z]+|en \w+ (dias?|semanas?))( que( (tengo|toca|hay|hare|me toca))?)?$/.test(z) ? k === today() ? 'hoy' : 'dia:' + k : null;
  if (k) return k === today() ? 'hoy' : 'dia:' + k;
  if (/pendient|activid|agenda|horario|plan\b|planes|tareas|aplicativ|programas|que hacer/.test(z)) return 'hoy';
  return aEl ? 'nose' : null;
}
