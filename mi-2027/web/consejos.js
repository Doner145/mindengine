// Recomendaciones de Jarvis: lectura, entrenamiento, sueño, dinero, mentalidad y más. Lista propia: no pide nada a internet.
// Lectura: solo no ficción de crecimiento personal, finanzas actuales y mentalidad. Nada de literatura, cuentos ni novelas.
// [título, autor, año del original, tema, por qué]. Si no hay seguridad del título en español, va el original.
const LIBROS = [
  ['La psicología del dinero', 'Morgan Housel', 2020, 'finanzas', 'Manejar bien el dinero depende más de cómo se comporta uno que de cuánto sabe.'],
  ['Lo que nunca cambia', 'Morgan Housel', 2023, 'finanzas', 'Qué se repite en el riesgo, el miedo y la codicia, para decidir sin adivinar el futuro.'],
  ['El arte de gastar dinero', 'Morgan Housel', 2025, 'finanzas', 'Cómo usar el dinero para vivir mejor, no para impresionar.'],
  ['Morir con cero', 'Bill Perkins', 2020, 'finanzas', 'Cuándo ahorrar y cuándo gastar en experiencias, según la etapa de la vida.'],
  ['Te enseñaré a ser rico', 'Ramit Sethi', 2019, 'finanzas', 'Un sistema práctico: automatizar ahorro, pagos e inversión. Los ejemplos de bancos son de EE. UU.'],
  ['Just Keep Buying', 'Nick Maggiulli', 2022, 'finanzas', 'Cuánto ahorrar y cómo invertir de a pocos, con datos en vez de opiniones.'],
  ['The Algebra of Wealth', 'Scott Galloway', 2024, 'finanzas', 'Cómo juntar carrera, disciplina, tiempo y diversificación.'],
  ['El almanaque de Naval Ravikant', 'Eric Jorgenson', 2020, 'finanzas', 'Ideas cortas sobre crear riqueza con conocimiento propio y tecnología.'],
  ['$100M Offers', 'Alex Hormozi', 2021, 'finanzas', 'Cómo armar una oferta que se venda sola. Útil para una consultoría.'],
  ['Mindset', 'Carol S. Dweck', 2006, 'mentalidad', 'La base de la mentalidad de crecimiento: la habilidad se entrena.'],
  ['Piénsalo otra vez', 'Adam Grant', 2021, 'mentalidad', 'Aprender a cambiar de opinión a tiempo y dudar de las propias certezas.'],
  ['Potencial oculto', 'Adam Grant', 2023, 'mentalidad', 'Se llega lejos por carácter y buen método, no solo por talento.'],
  ["Can't Hurt Me", 'David Goggins', 2018, 'mentalidad', 'Disciplina extrema y responsabilidad propia. Muy ligado a entrenar.'],
  ['El ego es el enemigo', 'Ryan Holiday', 2016, 'mentalidad', 'Cómo el ego estorba al aprender, al tener éxito y al fallar.'],
  ['El obstáculo es el camino', 'Ryan Holiday', 2014, 'mentalidad', 'Estoicismo práctico: convertir los problemas en avance.'],
  ['Discipline Is Destiny', 'Ryan Holiday', 2022, 'mentalidad', 'El dominio propio en el cuerpo, el carácter y las decisiones.'],
  ['The Let Them Theory', 'Mel Robbins', 2024, 'mentalidad', 'Soltar lo que hacen los demás y ocuparse de lo que sí depende de uno.'],
  ['Hábitos atómicos', 'James Clear', 2018, 'crecimiento', 'El método más claro para crear hábitos: cambios pequeños y un buen sistema.'],
  ['Slow Productivity', 'Cal Newport', 2024, 'crecimiento', 'Hacer menos cosas, a un ritmo natural y con más calidad.'],
  ['Deep Work', 'Cal Newport', 2016, 'crecimiento', 'Cómo proteger horas de concentración. Va bien con sus bloques de proyecto.'],
  ['Cuatro mil semanas', 'Oliver Burkeman', 2021, 'crecimiento', 'Elegir a qué dedicar un tiempo que siempre será limitado.'],
  ['Esencialismo', 'Greg McKeown', 2014, 'crecimiento', 'Decir que no a casi todo para hacer bien lo que importa.'],
  ['Feel-Good Productivity', 'Ali Abdaal', 2023, 'crecimiento', 'Rendir más disfrutando lo que se hace. Su autor también crea contenido.'],
  ['Buy Back Your Time', 'Dan Martell', 2023, 'crecimiento', 'Delegar y automatizar para recuperar horas de trabajo.'],
  ['Co-Intelligence', 'Ethan Mollick', 2024, 'crecimiento', 'Cómo trabajar con la inteligencia artificial como compañera.'],
  ['Outlive', 'Peter Attia', 2023, 'crecimiento', 'Fuerza, cardio, sueño y comida para vivir más y mejor.'],
  ['Por qué dormimos', 'Matthew Walker', 2017, 'crecimiento', 'Qué hace el sueño por la memoria, el ánimo y el cuerpo.']
];
const TEMAL = { finanzas: 'finanzas', mentalidad: 'cambio de mentalidad', crecimiento: 'crecimiento personal' };
const EJER = {
  pecho: [['Press de banca con barra: 4 x 6 a 8', 'Press inclinado con mancuernas: 3 x 8 a 10', 'Aperturas en polea: 3 x 12', 'Fondos en paralelas: 3 x 8 a 12', 'Tríceps en polea: 3 x 12'], ['Press inclinado con barra: 4 x 6 a 8', 'Press plano con mancuernas: 3 x 8 a 10', 'Máquina de pecho: 3 x 10 a 12', 'Flexiones lentas: 3 x 12 a 15', 'Press francés: 3 x 10 a 12']],
  espalda: [['Dominadas o jalón al pecho: 4 x 6 a 10', 'Remo con barra: 4 x 8', 'Remo en polea sentado: 3 x 10 a 12', 'Face pull: 3 x 15', 'Curl de bíceps con mancuernas: 3 x 10'], ['Peso muerto rumano ligero: 3 x 8', 'Remo con mancuerna: 4 x 8 a 10 por lado', 'Jalón con agarre neutro: 3 x 10', 'Pull-over en polea: 3 x 12', 'Curl martillo: 3 x 10 a 12']],
  piernas: [['Sentadilla: 4 x 6 a 8', 'Peso muerto rumano: 3 x 8 a 10', 'Zancadas con mancuernas: 3 x 10 por lado', 'Curl femoral: 3 x 12', 'Pantorrillas de pie: 4 x 12 a 15'], ['Prensa: 4 x 10', 'Hip thrust: 4 x 8 a 10', 'Sentadilla búlgara: 3 x 8 por lado', 'Extensión de cuádriceps: 3 x 12', 'Pantorrillas sentado: 4 x 15']],
  cardio: [['Caminata inclinada o bicicleta suave: 25 a 30 min, pudiendo conversar', 'Movilidad de cadera: 5 min', 'Estiramiento de isquiotibiales y cuádriceps: 2 x 30 s por lado', 'Estiramiento de pecho y dorsal: 2 x 30 s', 'Plancha: 3 x 40 s'], ['Remo o elíptica: 8 tramos de 1 min fuerte y 1 min suave', 'Movilidad de columna: 5 min', 'Estiramiento de glúteo y cadera: 2 x 30 s por lado', 'Estiramiento de hombros: 2 x 30 s', 'Dead bug: 3 x 10 por lado']],
  otro: [['Dominadas: 4 x 5 a 8', 'Fondos en paralelas: 4 x 8', 'Flexiones: 4 x 12 a 15', 'Sentadilla con salto: 3 x 10', 'Elevación de piernas colgado: 3 x 10'], ['Dominadas supinas: 4 x 6', 'Flexiones pica para hombro: 3 x 8', 'Remo invertido: 3 x 10 a 12', 'Zancadas: 3 x 12 por lado', 'Hollow hold: 3 x 30 s']]
};
const CONSEJO1 = {
  finanzas: ['Separe el ahorro el mismo día que cobra, antes de gastar. Lo automático no depende de las ganas.', 'Antes de invertir, junte un fondo de emergencia de 3 a 6 meses de gastos.', 'Revise sus suscripciones una vez al mes y cancele la que no usó.', 'Anote esta semana todos sus gastos. Ver el número cambia más que cualquier teoría.', 'Si una deuda cobra intereses altos, pagarla suele rendir más que casi cualquier inversión.', 'No ponga en inversiones de riesgo dinero que va a necesitar en menos de 3 años.', 'Para una compra grande, espere 48 horas. Si todavía la quiere, la decide con calma.', 'Compare siempre las comisiones: una pequeña diferencia anual pesa mucho en 20 años.'],
  mentalidad: ['Cambie "no puedo" por "todavía no me sale". Parece poco, pero cambia lo que intenta después.', 'Escriba hoy una cosa que salió mal y qué aprendió. Una sola línea.', 'Haga primero lo que está evitando, solo 10 minutos. Empezar es la parte difícil.', 'Pregúntese: ¿esto depende de mí? Si no, suéltelo; si sí, dé el siguiente paso.', 'Compárese con usted de hace 6 meses, no con otra persona.', 'Busque a alguien que piense distinto y escúchelo sin responder por 5 minutos.', 'Cuando falle un día, la regla es simple: no fallar dos seguidos.'],
  crecimiento: ['Elija una sola habilidad para este trimestre. Tres a la vez suelen quedar en ninguna.', 'Lea con una pregunta en mente y anote una idea para aplicar esa misma semana.', 'Bloquee 25 minutos sin celular para lo que más le importa hoy.', 'Explique en voz alta lo que aprendió, como si se lo enseñara a alguien. Ahí se ve qué falta.', 'Cierre el día con tres líneas: qué hice, qué aprendí, qué sigue mañana.', 'Pida una opinión sincera sobre su trabajo a alguien que respete.'],
  sueno: ['Mantenga la misma hora de levantarse, incluso el fin de semana. Es lo que más ordena el sueño.', 'Deje la pantalla 45 minutos antes de dormir, o al menos baje el brillo.', 'Evite el café 8 horas antes de acostarse.', 'Deje el cuarto fresco y oscuro: el cuerpo se duerme mejor cuando baja la temperatura.', 'Si no se duerme en 20 minutos, levántese, lea algo tranquilo y vuelva.'],
  comida: ['Incluya proteína en cada comida: ayuda a recuperar el músculo y quita el hambre.', 'Antes de entrenar, algo ligero con carbohidrato, como un plátano, 30 a 60 minutos antes.', 'Después de entrenar, proteína y carbohidrato en las 2 horas siguientes.', 'Lleve una botella de agua y termínela antes del almuerzo.', 'Deje la comida de mañana lista hoy: en un día largo, decide mejor quien ya decidió.'],
  enfoque: ['Trabaje en bloques de 50 minutos y descanse 10, lejos de la pantalla.', 'Ponga lo más difícil en su mejor hora del día, no al final.', 'Junte los mensajes en dos ratos fijos, en vez de responder todo el día.', 'Antes de empezar un bloque, escriba en una línea qué debe quedar terminado.', 'Deje el celular en otra habitación mientras avanza lo importante.'],
  pareja: ['Aparten un rato sin celulares, aunque sea media hora: cuenta más que uno largo distraídos.', 'Pregunte algo que no sea del día a día: qué le preocupa o qué le ilusiona esta semana.', 'Planeen juntos algo nuevo una vez al mes. Lo nuevo une más que repetir la misma salida.', 'Agradezca algo concreto hoy, no en general.', 'Entrenar juntos también cuenta: después, dense un rato para conversar.'],
  proyectos: ['Defina el resultado de esta semana en una frase. Si no cabe en una frase, es demasiado.', 'Publique o muestre algo pequeño esta semana: la reacción real enseña más que pulirlo solo.', 'Termine cada bloque dejando escrito el siguiente paso. Mañana empieza en un minuto.', 'Automatice la tarea que ya repitió tres veces.', 'Hable con una persona que tenga el problema que usted quiere resolver.']
};
const TEMAC = [['entreno', /\b(?:ejercicio\w*|rutina|entren\w*|gym|gimnasio|pecho|espaldas?|piernas?|cardio|estiramiento\w*|calistenia|pesas)\b/], ['libro', /\b(?:libros?|lectura|leer|leo)\b/], ['finanzas', /\b(?:finanzas|financier\w+|dinero|plata|ahorr\w+|invert\w+|inversion\w*|gast\w+|econom\w+)\b/], ['mentalidad', /\b(?:mentalidad|mente|actitud|mindset|disciplin\w*|motiva\w*|animo)\b/], ['sueno', /\b(?:dormir|sueno|descans\w+)\b/], ['comida', /\b(?:comer|comida|aliment\w+|nutricion|dieta|desayun\w+|almorz\w+|cenar)\b/], ['pareja', /\b(?:pareja|novia|novio|relacion|cita romantica)\b/], ['proyectos', /\b(?:proyectos?|negocio|emprend\w+|consultoria|influencer|ia)\b/], ['enfoque', /\b(?:concentra\w+|enfoque|enfocar\w*|productiv\w+|foco|trabajo|trabajar|organiza\w+)\b/], ['crecimiento', /\b(?:crecimiento|crecer|mejorar|superacion|personal|habitos?|aprender)\b/]];
const NOMC = { finanzas: 'Finanzas', mentalidad: 'Mentalidad', crecimiento: 'Crecimiento personal', sueno: 'Sueño', comida: 'Alimentación', enfoque: 'Enfoque', pareja: 'Pareja', proyectos: 'Proyectos' };
const diaN = k => Math.round(P(k) / 864e5), leidoL = t => { const g = S.yo.main || {}; return [...(g.libros || []).map(x => x.t), g.libro || '', ...g.libNo || []].some(x => x && (sig(x).includes(sig(t)) || sig(x).length > 5 && sig(t).includes(sig(x)))); };
// El siguiente libro: alterna los tres temas, sin repetir lo leído ni lo descartado. Primero, lo que el usuario puso en su lista.
function proxLibro(tema = null, salta = 0) {
  const g = S.yo.main || {}, mia = (g.lectura || []).filter(t => !leidoL(t)); if (!tema && !salta && mia.length) return { t: mia[0], mia: true };
  const L = LIBROS.filter(x => !leidoL(x[0])), R = ['crecimiento', 'finanzas', 'mentalidad'], n = (g.libros || []).length, tm = tema && TEMAL[tema] ? tema : R[(n + salta) % 3], T1 = L.filter(x => x[3] === tm), O = T1.length ? T1 : L; if (!O.length) return null;
  const x = O[(tema ? salta : Math.floor(salta / 3)) % O.length]; return { t: x[0], au: x[1], y: x[2], tema: x[3], por: x[4] };
}
const datoL = b => b.mia ? `${b.t}, de su lista.` : `${b.t}, de ${b.au} (${b.y}). ${b.por}`;
// Ejercicios del grupo de hoy: dos variantes que se turnan cada semana. Menos series si durmió poco o está sin energía.
function plano(g, otra = 0) {
  const k = today(), z = noche(k), d = S.days[k] || {}, floja = z && z.h < 6 || d.energia && d.energia <= 2, L = EJER[g][(Math.round(diaN(lunes(k)) / 7) + otra) % 2];
  return { L: floja ? L.slice(0, 4).map(x => x.replace(/: 4 x/, ': 3 x')) : L, floja };
}
const consejoDe = (tema, salta = 0) => { const L = CONSEJO1[tema]; return L[(diaN(today()) + salta) % L.length]; };
// El tema del día: el área más floja de la rueda, o el que toca por turno.
function temaHoy() { const r = rueda(), de = { Dinero: 'finanzas', Mente: 'mentalidad', Crecimiento: 'crecimiento', Trabajo: 'enfoque', Pareja: 'pareja', Cuerpo: 'sueno' }, n = diaN(today()), B = Object.entries(r).filter(([a, x]) => de[a] && x.v && x.v < 7).sort((a, b) => a[1].v - b[1].v)[0]; return n % 2 && B ? de[B[0]] : ['finanzas', 'mentalidad', 'crecimiento', 'proyectos', 'enfoque'][n % 5]; }
function intencionR(txt) {
  const z = limpia(txt); let m;
  if (/^(?:(?:ya )?no (?:me (?:cuentes|digas)|quiero)(?: mas)? (?:chistes|frases|bromas)(?: ni (?:chistes|frases))?|(?:basta de|no mas) (?:chistes|frases|bromas)|sin (?:chistes|humor|frases)|se serio)$/.test(z)) return { q: 'frase', humor: false }; if (/^(?:puedes bromear|con humor|vuelve a (?:contar chistes|bromear|las frases))$/.test(z)) return { q: 'frase', humor: true };
  if (/\bfrases?\b/.test(z) && !/\b(?:cuando|orden|olvida|ense\w+|aprendiste)\b/.test(z)) return { q: 'frase', t: /millonari|empresari|ric[oa]s?\b|dinero/.test(z) ? 'm' : /matemat/.test(z) ? 'x' : /cientific|ciencia/.test(z) ? 'c' : /intelectual|filosof|sabi/.test(z) ? 'i' : '' };
  if (/^(?:ya lo lei|ese ya lo lei|ya lei ese)$/.test(z)) return { q: 'libroNo', leido: true }; if (/^(?:no me interesa(?: ese(?: libro)?)?|no me gusta ese(?: libro)?|ese no)$/.test(z)) return { q: 'libroNo' };
  if (m = z.match(/^ya (?:lei|termine de leer) (.+)$/)) return { q: 'libroLei', t: m[1], o: txt };
  if (m = z.match(/^(?:agrega|anade|pon|suma|anota)(?:me)? (?:el libro )?(.+?) (?:a|en) (?:mi|la) lista de (?:lectura|libros)$/)) return { q: 'libroMas', t: m[1], o: (txt.match(/^\s*\S+\s+(?:el libro\s+)?(.+?)\s+(?:a|en)\s+(?:mi|la)\s+lista/i) || [])[1] || m[1] };
  if (/^(?:mi lista de (?:lectura|libros)|que (?:libros|tengo) (?:tengo )?(?:por leer|en mi lista.*))$/.test(z)) return { q: 'libroLista' };
  const pide = /\b(?:recomiend\w+|recomendacion\w*|sugier\w+|sugerencias?|aconsej\w+|consejos?|tips?|ideas? para)\b/.test(z), libro = /^(?:que (?:libro )?(?:leo|puedo leer|deberia leer|podria leer)|otro libro|que libro (?:me |sigue|toca|empiezo)|algun libro)\b/.test(z), ej = /^(?:que ejercicios?|cuales ejercicios|(?:dame |hazme |arma(?:me)? )(?:una |la |mi )?rutina|ejercicios (?:de|para)|rutina (?:de|para)|como entreno|que hago en el (?:gym|gimnasio))\b/.test(z);
  if (!pide && !libro && !ej) return null; const G = Object.keys(GRUPOS).find(g => new RegExp({ pecho: '\\bpecho\\b', piernas: '\\bpiernas?\\b', espalda: '\\bespalda\\b', cardio: '\\b(?:cardio|estira\\w*)\\b', otro: '\\bcalistenia\\b' }[g]).test(z)), T1 = TEMAC.filter(([, re]) => re.test(z)).map(x => x[0]);
  if (/\b(?:novelas?|cuentos?|literatura|poes[ií]a|ficcion)\b/.test(z)) return { q: 'libroR', novela: true }; if (libro || T1.includes('libro')) return { q: 'libroR', tema: Object.keys(TEMAL).find(t => T1.includes(t)) || null, salta: /\botro\b/.test(z) ? 1 : 0 };
  if (ej || T1.includes('entreno')) return { q: 'ejercicios', g: G }; if (T1.length) return { q: 'consejo', tema: T1[0] }; if (/\b(?:consejos?|tips?|recomendacion\w*)\b/.test(z)) return { q: 'consejo', tema: null };
  return null; // "¿qué me recomiendas?" a secas es qué hacer ahora
}

// ---------- Frases y humor, sin que los pida ----------
// Solo frases con origen conocido: [frase, autor, tipo, de dónde sale]. m: millonarios, c: científicos, x: matemáticos, i: intelectuales.
const FRASES = [
  ['El precio es lo que usted paga. El valor es lo que recibe.', 'Warren Buffett, citando a Graham', 'm', 'carta de 2008'], ['Sea temeroso cuando otros son codiciosos, y codicioso cuando otros son temerosos.', 'Warren Buffett', 'm', '2008'],
  ['Pase cada día tratando de ser un poco más sabio de lo que era al despertar.', 'Charlie Munger', 'm', 'Poor Charlie’s Almanack'], ['Dolor más reflexión es igual a progreso.', 'Ray Dalio', 'm', 'Principios'],
  ['Su tiempo es limitado, así que no lo desperdicie viviendo la vida de otro.', 'Steve Jobs', 'm', 'Stanford, 2005'], ['Enfocarse significa decir que no.', 'Steve Jobs', 'm', '1997'],
  ['Somos tercos con la visión y flexibles con los detalles.', 'Jeff Bezos', 'm', '2011'], ['Siempre sobrestimamos lo que cambiará en dos años y subestimamos lo que cambiará en diez.', 'Bill Gates', 'm', 'Camino al futuro'],
  ['Solo los paranoicos sobreviven.', 'Andy Grove', 'm', 'título de su libro'], ['Recuerde que el tiempo es dinero.', 'Benjamin Franklin', 'm', '1748'],
  ['Si he visto más lejos, es porque estoy sobre hombros de gigantes.', 'Isaac Newton', 'c', 'carta a Hooke, 1675'], ['La imaginación es más importante que el conocimiento.', 'Albert Einstein', 'c', 'entrevista de 1929'],
  ['El primer principio es no engañarse a uno mismo, y uno es la persona más fácil de engañar.', 'Richard Feynman', 'c', 'Caltech, 1974'], ['La suerte favorece solo a la mente preparada.', 'Louis Pasteur', 'c', '1854'],
  ['Quien se atreve a desperdiciar una hora no ha descubierto el valor de la vida.', 'Charles Darwin', 'c', 'carta de 1836'], ['Las afirmaciones extraordinarias requieren evidencia extraordinaria.', 'Carl Sagan', 'c', 'Cosmos'],
  ['Mire hacia las estrellas y no hacia sus pies.', 'Stephen Hawking', 'c', '2012'], ['La mejor forma de predecir el futuro es inventarlo.', 'Alan Kay', 'c', '1971'],
  ['La frase más peligrosa es: siempre lo hemos hecho así.', 'Grace Hopper', 'c', '1976'], ['Solo podemos ver un poco del futuro, pero lo suficiente para saber que hay mucho por hacer.', 'Alan Turing', 'x', '1950'],
  ['Debemos saber. Sabremos.', 'David Hilbert', 'x', '1930'], ['La esencia de las matemáticas está en su libertad.', 'Georg Cantor', 'x', '1883'],
  ['No es el conocimiento sino el acto de aprender lo que da el mayor placer.', 'Carl Friedrich Gauss', 'x', 'carta a Bolyai, 1808'], ['Un montón de hechos no es ciencia, como un montón de piedras no es una casa.', 'Henri Poincaré', 'x', '1902'],
  ['Divida cada dificultad en tantas partes como haga falta para resolverla.', 'René Descartes', 'x', 'Discurso del método'], ['El corazón tiene razones que la razón no conoce.', 'Blaise Pascal', 'x', 'Pensamientos'],
  ['La única forma de aprender matemáticas es hacer matemáticas.', 'Paul Halmos', 'x', '1967'], ['Si no puede resolver un problema, hay otro más fácil que sí puede: encuéntrelo.', 'George Pólya', 'x', 'Cómo plantear y resolver problemas'],
  ['No es que tengamos poco tiempo, sino que perdemos mucho.', 'Séneca', 'i', 'De la brevedad de la vida'], ['Lo que estorba en el camino se vuelve el camino.', 'Marco Aurelio', 'i', 'Meditaciones'],
  ['No nos perturban las cosas, sino las opiniones que tenemos de ellas.', 'Epicteto', 'i', 'Enquiridión'], ['La lectura hace al hombre completo; la conversación, ágil; la escritura, preciso.', 'Francis Bacon', 'i', 'De los estudios'],
  ['Cuando ya no podemos cambiar una situación, nos toca cambiarnos a nosotros mismos.', 'Viktor Frankl', 'i', 'El hombre en busca de sentido'], ['Nada es tan inútil como hacer con gran eficiencia algo que no debería hacerse.', 'Peter Drucker', 'i', '1963'],
  ['Nada en la vida es tan importante como usted cree mientras está pensando en ello.', 'Daniel Kahneman', 'i', 'Pensar rápido, pensar despacio'], ['Aprender sin pensar es inútil. Pensar sin aprender, peligroso.', 'Confucio', 'i', 'Analectas'],
  ['Yo soy yo y mi circunstancia, y si no la salvo a ella no me salvo yo.', 'José Ortega y Gasset', 'i', '1914'], ['Quien tiene un porqué para vivir puede soportar casi cualquier cómo.', 'Friedrich Nietzsche', 'i', 'El ocaso de los ídolos']
];
const fraseTx = f => `"${f[0]}" ${f[1]}.`;
// Una frase por cada franja del día, que cambia sola; por la tarde, a veces es un chiste.
const fraseDe = (n = Math.floor((diaN(today()) * 4) + nowM() / 360)) => n % 5 === 3 ? { chiste: CHISTES[n % CHISTES.length] } : { f: FRASES[(n * 7) % FRASES.length] };
// De vez en cuando Jarvis agrega algo suyo a la respuesta: un ofrecimiento, una frase o un chiste. Nunca si el usuario está mal o si hay algo por decidir.
const SIRVE = ['Aquí estoy para lo que necesite.', 'Si necesita algo más, me dice.', 'Yo me encargo de recordárselo; usted, de lo importante.', 'Si algo se mueve, me avisa y lo acomodo.', 'Para eso estoy.', 'Usted avance tranquilo, yo cuido el horario.'];
// Anécdotas breves y conocidas, para soltar de vez en cuando.
const ANEC = ['En 1939, George Dantzig llegó tarde a clase, copió dos problemas creyendo que eran tarea y los resolvió. Eran problemas de estadística que nadie había podido resolver.', 'El microondas nació porque a Percy Spencer se le derritió un chocolate en el bolsillo, trabajando junto a un radar.', 'Fleming descubrió la penicilina al volver de vacaciones: un moho había arruinado uno de sus cultivos.', 'El velcro salió de un paseo: George de Mestral quiso saber por qué los cardos se pegaban al pelo de su perro.', 'Las notas adhesivas vienen de un pegamento que salió demasiado débil. Años después, alguien lo usó para marcar su libro de cantos.', 'Los cuadernos de Marie Curie siguen siendo radiactivos: se guardan en cajas de plomo.', 'Hedy Lamarr, estrella de Hollywood, patentó en 1942 un sistema de salto de frecuencias para que no interfirieran torpedos.', 'Paul Erdős vivía casi con una maleta: iba de casa en casa de otros matemáticos y ofrecía dinero por problemas resueltos.', 'Warren Buffett compró su primera acción a los 11 años.'];
const NOPE1 = /^(?:no|nada|ninguno|dejalo|cancela|si|ok|listo)\b.{0,12}$/;
function sazon(z, m) {
  const g = S.yo.main || {}; if (g.sinHumor) return ''; const n = +(memoria.lee('sazon') || 0) + 1; memoria.pon('sazon', n);
  if (n % 4 || CH.pregunta || /^(?:no encuentro|entendi que|eso se me|no tengo|aprendido)/.test(sig(m.L[0] || '')) || m.L.some(t => FRASES.some(f => t.includes(f[0]))) || m.b?.some(b => b[2]) || /[¿?]\s*$/.test(m.L.at(-1) || '') || NOPE1.test(z) || /\b(?:triste|mal|duele|dolor|cansad\w*|estres\w*|enferm\w*|murio|fallecio|preocupad\w*|ansios\w*|deprim\w*|pele[eo]|urgente|chistes?|frases?|adios|noches)\b/.test(z)) return '';
  const d = S.days[today()] || {}, i = n / 4 + diaN(today()), bajo = d.animo && d.animo <= 2; return i % 4 === 0 && !bajo ? 'Y un chiste, señor: ' + CHISTES[(i * 5) % CHISTES.length] : i % 4 === 2 ? 'Un dato curioso, señor. ' + ANEC[(i >> 2) % ANEC.length] : i % 4 === 1 ? fraseTx(FRASES[(i * 11) % FRASES.length]) : SIRVE[i % SIRVE.length];
}
