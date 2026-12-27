# Jarvis 2027 (antes Mi 2027): app Android de agenda que se reacomoda sola

Zona horaria: America/Lima. Interfaz y mensajes en español simple.
Objetivo: cuando surge un imprevisto, la agenda se reacomoda y las alarmas del celular también. Aspecto futurista y azul.

## Regla principal: gastar lo mínimo de Claude
- Jarvis contesta con código propio, sin gastar. Desde el 27/12/2026 el usuario autorizó una excepción: `ayuda.js` le pregunta a Claude (`sample`, con el plan del usuario, solo en la página) únicamente cuando Jarvis no entiende. Tope de 25 consultas al día y se apaga en Yo ("Ayuda de Claude"). No usar Claude para nada más ni tareas programadas.
- Claude traduce la frase a una de `SABEY` y Jarvis contesta con sus datos; si ninguna sirve, contesta Claude con la agenda de 28 días. Un pedido que cambia la agenda siempre se confirma. Los nombres del tratamiento van como "Cuidado personal".
- Lo aprendido vive en `apren`: `{o: lo que dijo, f: frase de Jarvis, h: el día es un hueco (@), k: llaves}`. `sabidoY` lo busca solo si Jarvis falló. "No me entendiste" lo olvida y consulta de nuevo. Los casos sin frase (`r` en vez de `f`) son los que hay que arreglar en el código: leerlos al trabajar en Jarvis.
- `NOSEY` y `dudaY` deciden si no entendió. Una respuesta nueva de "no sé" va en `NOSEY`; una frase nueva que Jarvis aprenda a contestar, en `SABEY`.
- Al trabajar en el proyecto: leer solo los archivos necesarios, agrupar cambios y responder corto.

## Punto de partida
- `web/`: la misma página para la app y para la web. `nucleo.js` tiene la lógica (`plan()`, `leer()`, `reflow()`), `app.js` la pantalla, `paisajes.js` los 18 fondos, el sol y la carita de ánimo, `puente.js` los datos en Android `clima.js` el clima y qué llevar, y `conexiones.js` lo que solo hay en la web: el uso de la computadora y la copia única de Outlook. Conservar su diseño.
- Colecciones: `items`, `base`, `days`, `lista`, `notas`, `mapas`, `yo`, `cal` (los eventos por semana, id = lunes; vinieron de Outlook y ahora son propios) y `senal` (actividad por cuarto de hora). Una nueva va también en `Respaldo.COLECCIONES`.
- `datos/rutina.json`: datos iniciales, `items` (bloques semanales, cumpleaños, feriados) y `habits`. Son datos personales: no subirlos a un repositorio público.
- En la web los datos se guardan con `window.claude.use("db")`, que no existe en Android. Ahí los da un puente local con la misma forma: `collection(c).onSnapshot`, `doc(p).set`, `doc(p).delete`.

## Horario y cumplimiento
- La agenda es propia: el usuario ya no quiere usar Outlook. La página copió sus eventos una vez (`traer()`, marca `yo.propio`) y nunca escribe en Outlook. Se editan con `out` (cambiar, crear, quitar), aquí mismo, y siempre tras confirmar; `serie()` aplica el cambio también a los iguales que siguen. En la app van en `datos/agenda.json` (privado, ignorado por git) y se cargan una sola vez.
- Nada se agenda encima de un bloque fijo: si no cabe, va a pendientes. Excepción, solo si el usuario lo acepta: `sugerencias()` ofrece ocupar un Proyecto IA, o el trabajo para oficinas (`LUGARES`), sin mover ni borrar ese bloque.
- La página (se sincroniza entre equipos) y la app (solo en el celular) guardan por separado. Pasar cambios de una a otra está pendiente.
- Clima: `consejoClima(k)` recomienda según lo que toca. La app pide el pronóstico a Open-Meteo (`Clima.kt`, sin clave; el WebView sigue sin internet). La página no puede salir a internet: usa lo normal del mes en Lima y lo dice. Para el pronóstico ahí hace falta que conecte AccuWeather en Claude.
- Gestos: con el dedo, nada cambia al desplazarse. Lo que se arrastra dentro de la página usa `arrastra()`: solo un toque o un gesto hacia los lados.
- `estado(k, x)` dice si un bloque se cumplió: primero lo que dijo el usuario (`days.est`), luego lo detectado. Si no alcanza, se pregunta en el cierre del día.
- Días laborales de 4 tipos: oficina o casa, con o sin entreno (`tipoDia`, `cambioTipo`). Las horas se copian del día parecido más cercano de la agenda, nunca del código. Los viernes son virtuales salvo excepción. Cada tipo de día tiene su gimnasio (`yo.gym`, lo elige el usuario en Yo). El entreno depende de la recuperación: mínimo 4 por semana, 3 seguidos es raro y más de 3 no.
- Actividad distinta a la planeada: `otraCosa(k)` nota el uso de programas de IA fuera de un Proyecto IA y la página pregunta; lo confirmado va a `days.hice`. En el celular o el navegador no se puede detectar: se anota con "Estoy en otra cosa".
- Falta detectar el celular (almuerzo sin usarlo) y la ubicación (entrenamiento): solo puede hacerlo la app de Android, y necesita sincronizar con la web.
- El usuario duerme a más tardar a las 22:00 (`TARDE`); pasada esa hora se avisa que es tarde.
- Sueño: `noche(k)` lo calcula con el calendario y con el último y el primer toque de pantalla (`senal/FECHA_us`); el usuario lo confirma o corrige (`days.sh`) y, si no lo hace, vale lo calculado. La app de Android podrá usar el uso real del celular.
- Ánimo, energía y estrés: solo lo que marca el usuario, por tramos de 2 horas (`days.cs`). Pidió no calcular ni suponer nada hasta que diga lo contrario.
- Palabra del día: `palabra(k)` la elige con reglas según el calendario y se abre sola ese día, a la hora de la actividad clave. Hay 200 distintas, según el día, lo que pasó ayer, cómo durmió y lo que viene mañana. Al abrirse queda fija en `days.pal`.
- Jarvis: asistente que trata al usuario de "señor" y de usted. `dialogo.js` tiene lo que dice y entiende: `di(tema, frases)` no repite las últimas, `CHARLA` son los temas de conversación, `ofrecer()` termina con una pregunta que se contesta con "sí" y `pule()` deja un solo "señor". Solo reconoce lo confirmado o detectado. Tono científico y humor seco, con frases originales (no copiar diálogos de películas); toda cifra se calcula en `calculos()` con datos reales, y con pocos datos lo dice. No debe decir su propio nombre: se activaría a sí mismo.
- "Mostrar Jarvis" (vista Yo, `yo.sinJarvis`) está en "no" por defecto, a pedido del usuario: sin icono, micrófono, aplausos ni nombre.
- Entender por palabras (`claro.js`), pedido el 27/12/2026 porque Jarvis no entendía preguntas simples ni lo dictado. `aclara(txt)` corre primero en `responde`: une los puntos que mete el dictado, quita rodeos ("Te pregunto, ¿…?"), pasa la pregunta a una forma conocida (`temaC`: clima, ahora, lo que sigue, un día, hora, fecha…) y pone el nombre junto al verbo y la hora al final (`ordenaC`). Si una frase simple falla, se arregla ahí el patrón general, no la frase.
- Fechas y horas (`horas.js`): `horasH` corre dentro de `aclara` y pasa lo dicho a una sola forma, "el 1 de enero de 00:00 a 01:00". Con cero adelante la hora es de 24 horas. Medianoche de una fecha es su inicio; "hoy a medianoche" es el día siguiente. Si cruza la medianoche, se corta a las 23:59 y se avisa (`notaH`). Una forma nueva de decir la hora se agrega ahí, no en los demás lectores.
- `cuadraY` compara lo propuesto con lo dicho (fecha, día, hora, nombre): si no calza, pide ayuda. Tras un "no" a una propuesta larga se ofrece "No era lo que pedí" (`noEraY`).
- Corregir conversando (`corrigeC`): "eso va en…", "no se llama así…", "no me entendiste" actúan sobre lo último hablado; en bloques con nombre pide confirmar. "Buscar X para el [día]" pregunta qué día recordarlo (`paraCuando`). `horasC` suma las horas agendadas por categoría. Lo que Jarvis no reconoce va a "Otros eventos", ya no a "Citas y familia"; lo facial, masajes y uñas, a Cuidado personal.
- Dictado (`conversar.js`): espera 1,5 s, o 3,5 s si la frase quedó a medias (`faltaV`), y elige entre lo que el navegador cree haber oído (`mejorV`).
- Duplicar en Semana (solo computadora): clic derecho y "Duplicar y arrastrar", o arrastrar con Ctrl o Alt. Esc cancela; el original no cambia. Si hay que mover otros bloques, pide confirmar.
- Estirar en Semana (solo computadora): las asas `.asa` de cada bloque cambian el inicio o el fin en pasos de 15 minutos, solo ese día. Se guarda al soltar, con Deshacer; si mueve o cruza otra cosa, pide confirmar (`cambiarFecha` con `directo`, `mover`). En el editor, Empieza, Termina y Dura van enlazados (`enlaza`).
- Eliminar en Semana (solo computadora): clic derecho y "Eliminar". Lo de un solo día se quita y se puede deshacer; lo que se repite pregunta "Solo este día" o "Todos los días".
- "Me refiero a…", "hablo de…" (`refiereC` en `claro.js`) aclara lo último: repite la respuesta con ese dato, nunca agenda. Si no sabe de qué, pregunta. Las palabras cortadas al dictar ("di- siguientes") se quitan.
- "¿Algún evento importante…?" (`POR.importa` en `hilo.js`): fechas marcadas y lo que se sale de la rutina en ese periodo. "Los próximos cuatro viernes" y "esas cuatro semanas" son periodos; al agendar, son una serie.
- Horario sugerido con varios días preferidos o dos duraciones ("hora y media o quizás una hora"): una opción por día y la otra duración, para elegir.
- Conversación hablada (`conversar.js`), pedida el 27/12/2026: un toque en Hablar y Jarvis escucha, contesta con la voz del equipo y vuelve a escuchar. Si el usuario deja de hablar 12 s, se apagan solos el micrófono y la voz (`apagaV`). Lo escrito se contesta por escrito. Ignora su propio eco (`ecoV`), se calla si el usuario lo interrumpe y acepta "sí/no" por voz para confirmar. `dictation.start()` solo se puede llamar desde el toque: por eso es una sola sesión larga y no se reabre. En la app Android aún escribe sin voz (falta TextToSpeech).
- Si no entiende, PREGUNTA (`aclaraV`): nunca supone que es algo por agendar. `raroV` impide que un saludo, una pregunta o "cancela eso" sea el nombre de una actividad. Varias líneas solo abren la ventana "¿Cuándo hago cada cosa?" si todas son tareas; si no, se contesta una por una.
- Voz de Jarvis: EN PAUSA (`CON_VOZ` en `jarvis.js`), falló en su celular y se retoma en enero de 2027. Jarvis solo escribe; `web/voz/` no va en la página ni en la app. La actual (Miro) no le gusta, y tampoco las libres de Kokoro y Supertonic 3. Quiere la de Fish Audio con ID `9ae133b0ad8944f588938d6a8f225192`: tono medio (137 Hz), mucha entonación y habla rápida. Plan: grabar las frases una vez, con su clave guardada en el entorno y probando antes el modelo gratuito; pedir permiso antes de pagar o de enviar nombres de actividades. No cambiarla en silencio. `voz.js` (Worker) pasa el español a sonidos y corre un modelo Piper en el equipo: gratis, sin internet ni claves. Los archivos van en `web/voz/`, fuera del repositorio; se traen con `./voz.sh`. `jarvis.js` la reproduce y tiene los oídos. En Android debería servir igual (falta probar). Dos aplausos traen el planificador al frente (`Palmas`, capacidad `microphone`; en la app de escritorio, aun minimizada). "Jarvis, …" escucha solo desde que se abre la página (se apaga con la casilla) y usa el reconocimiento del navegador (capacidad `speech`): solo Chrome en claude.ai, no en las apps de Claude. Con la página cerrada no hay cómo: tocará a la app de Android.
- Sin fecha: "dentista, no sé cuándo" va a `lista` y muestra dónde cabe lo más antiguo; Jarvis lo recuerda en "Mi semana".
- "Surgió algo" es una charla, todo con reglas propias (cero tokens). `mente.js`: `entiende` saca nombre limpio, día, hora y duración; `redistribuye` obedece la hora dicha y mueve solo lo flexible (nunca lo de `firme`); `intencion` reconoce qué pide. `platica.js`: `intencion2` (seguir el hilo, recuento, huecos, cuentas) y `CHARLA2` (temas sueltos; el último es "cuenta algo, no pide nada"). `app.js`: `responde` decide el orden y `HACE` tiene una función por intención. `CH.tema` es lo último de lo que se habló, `CH.pregunta` lo que falta saber, `CH.pide` lo que espera confirmación. Una intención nueva: patrón en `intencion2`, función en `HACE` y prueba.
- Todo cambio de agenda pide confirmar. Excepciones: marcar cumplido o no cumplido, anotar cómo se siente y los pendientes cortos, que se guardan al decirlos y traen Deshacer. En Yo, `directo` agenda sin preguntar y `seguido` reabre el micrófono si Jarvis pregunta; ambos apagados.
- Entrenos (`entreno.js`): cada semana van pecho, piernas, espalda, y estiramientos con cardio; calistenia u otro es opcional. `rutina(k)` reparte los grupos en los días que ya tienen entreno: sin cardio al día siguiente de piernas, pecho y espalda con un día entre medio. Manda lo que diga el usuario (`days.ent`), luego el nombre del evento, luego lo sugerido (`days.entA`, se fija al hacerlo). Nunca mueve la agenda. `days.evita`: lo que le duele.
- Horario fijo de un día de la semana desde una fecha: `PRIV.semanal` en `datos/privado.js` (`diaModelo`, `ofreceModelo`). El usuario ya lo pidió: se aplica solo una vez al abrir (`sem1`), avisa y se deshace.
- Tratamiento (`trato.js`, datos en `PRIV.trato`, nunca en el repositorio porque es de salud): una noche cada `cada` días, al final del día, y algo a la mañana siguiente, al despertar. No mueve ningún otro bloque. Si falta una noche (lo dice o la marca como no hecha), `correTrat` corre toda la serie y su final sin preguntar, con Deshacer. Si no se sabe, se pregunta.
- Cruces (`cruces.js`): `nivelCruce` 2 es importante y Jarvis lo dice al abrir con la mejor forma de corregirlo (`arreglos` prueba cada una en un ensayo y no acepta las que crean otro cruce); 1 es leve y solo se cuenta si pregunta. Siempre confirma; "Así está bien" guarda el par en `cruOk`. También `intencionC`: horas reales ("entrené de 6 a 8"), lo menos importante, rangos del día.
- Dictado de corrido (`habla.js`): `oraciones` separa por verbos lo que ya hizo, lo que hará, lo que solo cuenta y el motivo. `deCorrido` marca lo hecho, agenda solo lo que hará y `junta` lo contesta en un solo mensaje. Jarvis no repite las palabras del usuario: títulos cortos en infinitivo ("Bañarme") y respuestas con `usted` ("Se bañará hoy…"). Una frase entera nunca es título; `corrigeT` arregla las que quedaron así.
- Planes y citas (`planes.js`): "¿en qué horario puedo ir a…?" sirve para cualquier actividad. `horariosP` revisa 4 semanas y sugiere 1, 2 o 3 veces por semana, con viaje incluido; nunca encima de lo firme, el entreno o las comidas. Lo elegido queda como plan por confirmar (`yo.planes`) y no toca la agenda hasta "ya me inscribí". `citaP` contesta cuándo es cualquier evento, con fecha y horario. `analizaP` revisa el horario completo.
- Nombres cortos: `breve` recorta a lo esencial (máximo 5 palabras) y `suyo` usa el nombre que ya existe en su calendario. Nunca guardar la frase entera como título.
- Retrasos (`demoraP`): alargan el bloque que ya existe. Si no hay "Regresar a casa" cerca, se crea con ese nombre y en morado (Traslados).
- Radiación UV (`clima.js`, `dUV`): línea fina y discreta debajo del clima, solo de diciembre a marzo (verano en Perú), con la escala de la OMS. En la app usa el pronóstico por hora de Open-Meteo; en la página, lo normal del mes, y se dice.
- Fin de semana (`finde.js`): `tipoD` da "Entreno" o "Descanso", sin trabajo. `cambioFinde` copia las horas del sábado o domingo parecido más cercano; si no hay uno de descanso, lo calcula. Las citas y salidas no se mueven. `conTrat` mantiene lo del tratamiento de la mañana junto a la hora de despertar, también de lunes a viernes.
- Charla (`persona.js`): `comoPersona` traduce rodeos a órdenes conocidas; `intencionH` atiende muletillas, memoria (`yo.main.recs`), decisiones, horas, estudio y viajes. `soloCuenta` evita agendar lo que no es una tarea: ante la duda, se conversa.
- Salidas (`salidas.js`): "el viernes iré a X" calcula ida y regreso, pregunta cuánto estará allá, sugiere la hora de volver y reacomoda el día. El punto de partida lo da `dondeE` según el horario (casa, trabajo, gimnasio u otro sitio con distrito conocido). El viaje es un cálculo propio, sin mapas en línea ni tráfico real, y se dice así; si el usuario da su tiempo, se guarda en `yo.main.viajes`. Casa y lugares propios van en `privado.js` o en sus datos, nunca en el repositorio.
- `enLugar`: cambiar algo recién agendado no lo quita hasta que se confirme el cambio.
- La charla vive en la pestaña Jarvis (`hablar`): conversación con historial (colección `charla`, un documento por sesión, 4 meses) y "Cambios del horario" (colección `cambios`). `anota` en `set` compara antes y después, y `apunta` guarda una entrada por cambio, con lo necesario para `deshaceCambio`. En Hoy quedan los pendientes, el aviso de Jarvis y las recomendaciones.
- El usuario no quiere volver a usar Claude para cambiar su horario: todo se hace con Jarvis. `ordenes.js` hace los cambios de fondo (series, copiar un día, mover, quitar, renombrar o pintar en todas las fechas, mapas, metas, hábitos y frases que él enseña con "cuando diga X, haz Y"). Si no entiende un cambio, pregunta: nunca lo agenda como actividad.
- `consejos.js`: libros (sin novelas, cuentos ni literatura, a pedido suyo), ejercicios por grupo, consejos, y frases con origen conocido. `sazon` agrega una frase, un chiste o un ofrecimiento cada 4 respuestas, nunca si se siente mal o hay algo por decidir.
- `extras.js`: gastos y ahorro (`yo/g-AAAA-MM`), marcas de fuerza (`yo/marcas`), cuentas, lo aprendido, balance del mes y `saludoJ`, que habla solo una vez por la mañana, tarde y noche.
- `ordenes.js`, `consejos.js` y `extras.js` usan lo que `app.js` expone al final con `Object.assign(window, …)`. Los nombres de primer nivel no se pueden repetir entre archivos.
- En la pestaña Yo, Pareja se mide con lo de la categoría rosada (`conPareja`).
- Letras del celular: pasan por `calc(Npx*var(--l))`; `--l` es el tamaño elegido en Yo, por equipo.
- Categorías (27/12/2026): Alistarse es Cuidado personal y lleva su celeste, aunque en Outlook venga en verde. "Otros eventos" (naranja) y "Descanso" (gris, `descanso.js`) se ven siempre en "Plan y realidad". El descanso confirmado resta a la productividad y no suma al cumplimiento; dormir de noche no es descanso. Lo que se pisa o ya cuenta como no hecho no se resta dos veces.
- "Comer" se llama "Comida mediatarde" (`unNombre`, al leer y al guardar).
- Pendientes cortos: documentos de `lista` con `mini`, día `k` y hora opcional `s`. Se ven en el calendario sin ocupar espacio. Las tres prioridades se proponen solas (`sugiereTop`). "Productividad ahora" (`productividad`) cuenta solo lo confirmado y lo dice cuando falta confirmar.
- Notas: sin pestaña propia. Se crean desde "Surgió algo" ("nota: …", "… agrégalo como nota", o lo que no parece una actividad) y se ven debajo.
- Mapas: un solo árbol que nace en "Mi 2027"; los cuatro temas del año se crean una sola vez (`siembra`).
- Salidas con una persona especial: categoría `salida`, rosada, bloque fijo e importante. Escribir su nombre y un día sin hora propone la mañana completa copiada de la última vez (`planSalida`). El nombre y los gimnasios están en `datos/privado.js`, que nunca va al repositorio: al actualizar la página se sube como `privado.js` y se agrega su `<script>` antes de `nucleo.js`.
- Objetivos: entrenar 4 veces por semana y leer un libro cada 2 meses.

- "Surgió algo" por voz: botón Hablar. En la web usa la capacidad `dictation`; si no está, el reconocimiento del navegador (`oyeUna`); en la app, el del celular (`RecognizerIntent`, sin permisos propios); si no hay ninguno, sugiere el micrófono del teclado. `ordenCambio()` entiende "me demoré 30 minutos", "cancela…", "pasa… a…", "adelanta…" y "ya terminé…"; si ningún bloque coincide, sigue como actividad nueva.

## Arquitectura
- Kotlin, una actividad con WebView que carga `web/index.html` desde assets con WebViewAssetLoader. minSdk 29.
- Datos locales en Room. Botones para exportar e importar JSON.
- Puente JS a Kotlin limitado a: datos, voz y alarmas. El WebView solo carga contenido local.
- Incluir las fuentes en la app para que funcione sin internet.

## Voz
- Hecho en "Surgió algo": botón Hablar en es-PE (el WebView no trae reconocimiento de voz propio).
- Lo dictado pasa por `leer()` y muestra la misma propuesta. Nunca aplicar sin confirmar.
- Convertir números hablados: "a las cuatro y media", "dos horas", "mediodía".
- Duración (`duracion.js`): "el evento de ahora cámbialo a 3 horas", "que X dure…", "alarga X hasta las…" cambian el bloque que ya está, nunca crean otro. `sinRodeo` quita "te digo que…" y las quejas del inicio. `vacioT` impide agendar nombres sin sentido ("Te digo"): pregunta. `corrigeT` arregla al abrir los que se crearon así.
- Preguntas sobre la agenda (`pregunta.js`): una frase con `¿?` nunca crea un evento sola. `respondeEv` contesta sí/no, cuándo y hasta qué hora; `diaP` responde por días, oficina y levantarse más tarde; `dejarPara` separa el día de donde sale lo que se mueve (hoy, si no lo dice) del día a donde va ("dejar para mañana"). Solo los verbos de `PIDEP` (agendar, mover, pasar…) siguen a las órdenes.
- Memoria de la charla (`hilo.js`): `CH.hilo` = de qué se habla y de qué fechas. Sale de los mensajes guardados (últimas 3 h), así que aguanta recargas y cambio de equipo; "Nueva conversación" lo corta. `periodoH` lee mes, semana o rango; `POR` responde cada tema por fechas; `chipsH` da las sugerencias de abajo según el tema: cada una debe ser algo que Jarvis entienda (hay prueba).
- "Influencer IA" se llama "Proyecto IA": `unNombre` (nucleo.js) lo cambia al leer y al guardar cada documento, y une hábitos y prioridades repetidos. "Influencer virtual" es otra cosa (una meta) y no se toca.
- Computadora (`pc.css`, desde 1100 px): menú a la izquierda y tablero a pantalla completa. Las tarjetas van en columnas `.pila` (en celular y tableta es `display:contents` y mandan las áreas de `estilo.css`). En cada columna crece la tarjeta que sabe usar el espacio (hero, agenda, objetivos, ánimo) para que no queden huecos. "Hoy" son dos bloques de cuatro columnas: el primero llena la pantalla y el segundo asoma. El usuario pidió aire entre tarjetas: no volver a cinco columnas; la agenda y la semana tienen su propio desplazamiento y se abren en la hora de ahora.
- El temporizador de foco se quitó a pedido del usuario: no volver a ponerlo.
- Entreno (`gimnasios.js`): sugiere horario y lugar, no ejercicios, según horario del gimnasio, viaje y tipo de día. Lugares, horas y viajes: `PRIV.gyms`; el que ya no usa: `PRIV.gymBaja` (se cambia una sola vez, con Deshacer).
- Fin de semana en pareja (`juntos.js`): entrenar juntos, solo salir o sin ella, un día o todos. Sin respuesta no cambia nada; pregunta cada viernes desde `PRIV.juntos.desde`.
- Recuadro de Hoy (`avisos.js`): solo sugerencias vivas del día, sin frases ni chistes. Esos salen a veces en la charla.
- Órdenes: "me demoré 30 minutos", "hoy no voy al gym", "pasa Proyecto IA a mañana".

## Alarmas
- Pedido: si cambia el horario, cambian solas las alarmas del celular. Vía elegida, sin servidor ni tokens: la app de Android reprograma sus alarmas con su propia agenda. La página solo avisa mientras está abierta (`avisaToca`).
- Fines de semana: el lugar de entreno varía. Jarvis puede sugerir hora y lugar entre los de `PRIV.gyms`, pero nunca lo cambia solo.
- La app es dueña de sus alarmas: `AlarmManager.setAlarmClock`. Android no permite leer ni editar las alarmas ya creadas en la app Reloj.
- Tras cada cambio aplicado: cancelar y reprogramar las alarmas de los próximos 7 días. Sin duplicados: un id estable por fecha y bloque.
- Por defecto: alarma fuerte al inicio del primer bloque del día y aviso 10 min antes de citas y traslados. Ajustable por bloque: alarma, aviso o nada.
- La propuesta de reacomodo también muestra qué alarmas cambian ("4:30 pasa a 6:00").
- Pantalla de alarma con Apagar y Posponer 10 min.
- Reprogramar en BOOT_COMPLETED, cambio de hora, cambio de zona y actualización de la app.
- Permisos: revisar en la documentación vigente alarmas exactas, notificaciones y pantalla completa. Pedirlos explicando para qué. Si falta uno, avisar en pantalla: nunca fallar en silencio.
- Guiar al usuario para quitar la restricción de batería, porque algunos fabricantes detienen las alarmas.

## Etapas (probar en el celular antes de seguir)
1. App instalada con el diseño y los datos locales.
2. Alarmas: suenan con pantalla apagada, app cerrada y después de reiniciar.
3. Reacomodo que actualiza alarmas.
4. Voz.
5. Widget de inicio con el bloque actual y el siguiente.

## Pruebas obligatorias
- Unitarias para `leer()`, `reflow()` y la reprogramación.
- El usuario mantiene sus alarmas actuales hasta que las nuevas hayan sonado bien varios días seguidos.
