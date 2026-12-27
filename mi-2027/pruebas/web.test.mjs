// Pruebas de la página en un navegador real, con un celular simulado y datos inventados.
// Uso: node --test pruebas/web.test.mjs   (requiere playwright con Chromium)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(process.env.PLAYWRIGHT_DIR || '/opt/node22/lib/node_modules/playwright')); }

const web = new URL('../web/', import.meta.url);
const tipos = { html: 'text/html', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2' };
// Lunes 4 de enero de 2027, 09:00 en Lima.
const AHORA = new Date('2027-01-04T09:00:00-05:00');
const RUTINA = {
  items: {
    gym: { t: 'Gym', a: 'salud', s: '05:00', e: '07:00', wd: [1, 2] },
    tra: { t: 'Trabajo', a: 'trabajo', s: '08:00', e: '12:00', wd: [1, 2, 3, 4, 5] },
    alm: { t: 'Almuerzo', a: 'casa', s: '12:00', e: '13:00', wd: [1, 2] },
    pro: { t: 'Proyecto', a: 'proyectos', s: '15:00', e: '17:00', wd: [1] },
    cum: { t: 'Cumpleaños de Prueba', a: 'familia', md: '01-06' },
    fer: { t: 'Feriado: Prueba', date: '2027-01-05', all: true, fer: true }
  },
  habits: { gym: { t: 'Entrenar', days: [1, 2], n: 1 } }
};
let servidor, url, navegador;
before(async () => {
  servidor = createServer(async (q, r) => {
    try {
      const f = q.url === '/' ? 'index.html' : q.url.slice(1);
      r.setHeader('content-type', tipos[f.split('.').pop()] || 'text/plain');
      r.end(await readFile(new URL(f, web)));
    } catch { r.statusCode = 404; r.end(); }
  }).listen(0);
  await new Promise(s => servidor.once('listening', s));
  url = `http://localhost:${servidor.address().port}/`;
  navegador = await chromium.launch();
});
after(async () => { await navegador?.close(); servidor?.close(); });

async function abrir({ rutina = RUTINA, extra = {}, ahora = AHORA, ancho = 390, jarvis = { voz: 'equipo', nombre: '0', hablar: '1' }, priv = null, saluda = false } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 844 }, timezoneId: 'America/Lima', locale: 'es-PE' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000); p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => m.type() === 'error' && p.errores.push(m.text()));
  p.on('request', r => r.url().startsWith(url) || p.errores.push('Pide algo de internet: ' + r.url()));
  await p.clock.install({ time: ahora }); if (priv) await p.addInitScript(x => { window.PRIVADO = x; }, priv);
  await p.addInitScript(j => { for (const c in j) if (localStorage.getItem('jarvis_' + c) === null) localStorage.setItem('jarvis_' + c, j[c]); }, jarvis);
  await p.addInitScript(([rutina, extra, conJ]) => {
    const d = { items: {}, base: rutina ? { main: rutina } : {}, days: {}, lista: {}, notas: {}, mapas: {}, yo: {}, cal: {}, senal: {}, charla: {}, cambios: {}, apren: {}, ...extra };
    if (conJ) (d.yo.main ||= {}).sinJarvis = false;
    let pendiente = null, mostrar = null;
    window.falla = '';
    window.disco = d;
    window.elegir = x => { mostrar = x; pendiente = x.datos; window.revisarImportacion(); };
    window.Android = {
      leerTodo: () => JSON.stringify(d),
      guardar: (c, i, j) => { if (!window.falla) d[c][i] = JSON.parse(j); return window.falla; },
      borrar: (c, i) => { delete d[c][i]; return ''; },
      importacionPendiente: () => { const m = mostrar; mostrar = null; return m ? JSON.stringify(m) : ''; },
      confirmarImportacion: () => { Object.assign(d, pendiente); return ''; },
      exportar: () => { window.exporto = true; }, importar: () => {}
    };
  }, [rutina, extra, jarvis.no !== true]);
  // El saludo espontáneo de Jarvis solo se deja salir en su prueba
  if (!saluda) await p.addInitScript(() => { const f = new Date().toLocaleDateString('sv-SE'); for (const x of 'mtn') localStorage.setItem('jarvis_sal' + x, f); });
  await p.goto(url);
  return p;
}
const msg = p => p.textContent('#aviso');
// Conversar en "Surgió algo": escribe, y devuelve lo que contestó con sus botones.
const resp = p => p.locator('#charla .el1').last(); 
const alChat = async p => { if (!await p.isVisible('#q')) await p.click('nav [data-v=hablar]'); }; // la charla tiene su pestaña
const aHoy = async p => { if (!await p.isVisible('#hoy')) await p.click('nav [data-v=hoy]'); };
const bolaJ = async p => { await aHoy(p); await p.click('#jarB'); }; // en el celular el botón flotante no sale sobre la conversación
const llena = async (p, t) => { await alChat(p); await p.fill('#q', t); };
const digo = async (p, t) => { await llena(p, t); await p.click('[data-q=q]'); return resp(p).textContent(); };
const toco = async (p, t) => { await alChat(p); await resp(p).locator(t ? `button:text-is("${t}")` : '.go').click(); };
const disco = p => p.evaluate(() => disco);

test('muestra el día con los datos guardados, sin internet ni errores', async () => {
  const p = await abrir();
  assert.match(await p.textContent('#cHero'), /4 ene.*Lunes/is);
  assert.equal(await p.locator('#cAgenda .ev').count(), 4);
  assert.equal(await msg(p), '');
  for (const f of ['600 20px Inter', '800 20px "Big Shoulders"']) assert.ok(await p.evaluate(f => document.fonts.load(f).then(x => x.length > 0), f), f);
  for (const v of ['semana', 'anio', 'mapas', 'yo']) { await p.click(`[data-v=${v}] >> visible=true`); assert.ok(await p.isVisible('#' + v)); }
  assert.deepEqual(p.errores, []);
});

test('ninguna vista se sale del ancho', async () => {
  for (const ancho of [360, 720, 1280]) {
    const p = await abrir({ ancho });
    for (const v of ['hoy', 'semana', 'hablar', 'anio', 'mapas', 'notas', 'yo']) {
      if (v === 'notas') { await p.click('nav [data-v=hoy]'); await llena(p, 'nota: prueba larga para ver que el texto de una nota no se salga nunca de su tarjeta'); await p.click('[data-q=q]'); await aHoy(p); await p.click('#cLista [data-a=notaVer] >> nth=0'); } else await p.click(`nav [data-v=${v}]`);
      const de = await p.evaluate(() => [...document.querySelectorAll('main .c, nav, #barra')].filter(x => x.offsetParent && (x.getBoundingClientRect().right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1)).map(x => x.id || x.className));
      assert.deepEqual(de, [], `${v} a ${ancho}px`);
    }
  }
});

test('en feriado no hay trabajo', async () => {
  const p = await abrir();
  await p.click('#cHero [aria-label="Día siguiente"]');
  assert.deepEqual(await p.locator('#cAgenda .ev .tx').allTextContents(), ['Gym: piernas', 'Almuerzo']);
});

test('leer() entiende fecha, hora, duración, repetición y horas habladas', async () => {
  const p = await abrir();
  const casos = {
    'dentista martes 4pm 1h': ['2027-01-05', 960, 1020, 'Dentista', null],
    'reunión mañana de 3 a 5': ['2027-01-05', 900, 1020, 'Reunión', null],
    'médico el 15 de marzo a las 10:30': ['2027-03-15', 630, 690, 'Médico', null],
    'llamar pasado mañana 11am 30 min': ['2027-01-06', 660, 690, 'Llamar', null],
    'visita 2 horas': ['2027-01-04', 540, 660, 'Visita', null],
    'comprar pan': ['2027-01-04', null, null, 'Comprar pan', null],
    'gym cada lun mié vie 7am': ['2027-01-04', 420, 480, 'Gym', [1, 3, 5]],
    'cada lunes yoga 8am': ['2027-01-04', 480, 540, 'Yoga', [1]],
    'caminar todos los días 6pm': ['2027-01-04', 1080, 1140, 'Caminar', [0, 1, 2, 3, 4, 5, 6]],
    'curso cada martes y jueves de 7pm a 9pm': ['2027-01-05', 1140, 1260, 'Curso', [2, 4]],
    'reunión el martes a las cuatro y media de la tarde por dos horas': ['2027-01-05', 990, 1110, 'Reunión', null],
    'almuerzo con Ana mañana al mediodía': ['2027-01-05', 720, 780, 'Almuerzo con Ana', null],
    'banco mañana a las nueve de la mañana media hora': ['2027-01-05', 540, 570, 'Banco', null]
  };
  for (const [txt, espera] of Object.entries(casos)) {
    const r = await p.evaluate(x => leer(x), txt);
    assert.deepEqual([r.k, r.s, r.e, r.t, r.wd], espera, txt);
  }
});

test('reflow() mueve lo flexible y avisa de lo fijo', async () => {
  const p = await abrir();
  const r = await p.evaluate(() => reflow('2027-01-04', { t: 'Cita', s: 900, e: 1020 }));
  assert.deepEqual(r.mv.pro, [{ s: 1020, e: 1140 }]);
  assert.deepEqual(r.warn, []);
  const f = await p.evaluate(() => reflow('2027-01-04', { t: 'Cita', s: 600, e: 660 }));
  assert.deepEqual(f.warn, ['Trabajo']);
  assert.deepEqual(f.mv, {});
});

test('ordenar varias líneas: pide confirmar, reparte cada una y se deshace', async () => {
  const p = await abrir();
  await llena(p, 'dentista hoy 3pm 2h\nleer cada día\ncomprar flores');
  await p.click('#cCaptura [data-a=ordenar]');
  assert.deepEqual(await p.locator('#dc .tt').evaluateAll(L => L.map(x => x.value)), ['Dentista', 'Leer', 'Comprar flores']);
  assert.match(await p.textContent('#ach'), /Proyecto: 17:00 a 19:00/); assert.match(await p.textContent('[data-i="2"] [data-e]'), /pequeños pendientes, sin ocupar espacio/);
  await p.click('[data-i="2"] >> text=Sin fecha por ahora');
  assert.deepEqual((await disco(p)).items, {}, 'no guarda antes de confirmar');
  await p.click('#df .go');
  await p.waitForFunction(() => disco.days['2027-01-04']?.mv && Object.keys(disco.lista).length);
  const d = await disco(p);
  assert.equal(Object.values(d.items)[0].t, 'Dentista');
  assert.deepEqual(d.days['2027-01-04'].mv.pro, [{ s: 1020, e: 1140 }]);
  assert.equal(Object.values(d.lista)[0].t, 'Comprar flores');
  assert.equal(Object.values(d.base.main.habits)[1].t, 'Leer');
  assert.equal(await p.inputValue('#q'), '');
  await p.click('#un');
  await p.waitForFunction(() => !Object.keys(disco.items).length && !disco.days['2027-01-04'] && !Object.keys(disco.lista).length && Object.keys(disco.base.main.habits).length === 1);
  assert.deepEqual(p.errores, []);
});

async function arrastrar(p, sel, dia, minuto) {
  await p.waitForFunction(() => !document.querySelector('dialog[open]') && document.getAnimations().every(a => a.effect.getTiming().iterations === Infinity || a.playState === 'finished'));
  const b = await p.locator(sel).boundingBox(), c = await p.locator(`.col[data-k="${dia}"]`).boundingBox();
  await p.mouse.move(b.x + 10, b.y + 4); await p.mouse.down();
  await p.mouse.move(b.x + 30, b.y + 20); await p.mouse.move(c.x + 20, c.y + (minuto - 240) * 1.2 + 4, { steps: 4 }); await p.mouse.up();
}
test('arrastrar cambia solo esa vez, a otra hora o a otro día', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.setViewportSize({ width: 1280, height: 2100 });
  await p.click('nav [data-v=semana]');
  await arrastrar(p, '.bk[data-id=pro]', '2027-01-04', 1080);
  await p.waitForFunction(() => disco.days['2027-01-04']?.mv?.pro);
  assert.deepEqual((await disco(p)).days['2027-01-04'].mv.pro, [{ s: 1080, e: 1200 }]);
  await arrastrar(p, '.bk[data-id=pro]', '2027-01-07', 840);
  await p.waitForFunction(() => Object.keys(disco.items).length);
  const d = await disco(p);
  assert.deepEqual(d.days['2027-01-04'].mv.pro, []);
  assert.deepEqual(Object.values(d.items)[0], { t: 'Proyecto', a: 'proyectos', date: '2027-01-07', s: '14:00', e: '16:00', flex: true });
  assert.ok(!(await p.isVisible('#dl')), 'no abre el editor al soltar');
});

test('arrastrar encima de algo flexible propone el reacomodo', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.setViewportSize({ width: 1280, height: 2100 });
  await p.click('nav [data-v=semana]');
  await arrastrar(p, '.bk[data-id=gym][data-k="2027-01-04"]', '2027-01-04', 900);
  assert.match(await p.textContent('#dc'), /Proyecto: 17:00 a 19:00/);
  await p.click('#df button:first-child');
  assert.deepEqual((await disco(p)).days, {}, 'cancelar no cambia nada');
});

test('el editor cambia un día o toda la serie', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.click('nav [data-v=semana]');
  await p.click('.bk[data-id=pro]');
  await p.fill('#fS', '18:00'); await p.click('#df .go');
  await p.waitForFunction(() => disco.days['2027-01-04']?.mv?.pro);
  assert.deepEqual((await disco(p)).items, {});
  await p.click('.bk[data-id=pro]');
  await p.uncheck('#fU'); await p.fill('#fT', 'Proyecto nuevo'); await p.click('#dc .dias [aria-label=jueves]'); await p.click('#df .go');
  await p.waitForFunction(() => disco.items.pro);
  const d = await disco(p);
  assert.deepEqual(d.items.pro, { t: 'Proyecto nuevo', a: 'proyectos', wd: [1, 4], s: '18:00', e: '20:00' });
});

test('tarjetas del día: sueño, ánimo, hábitos, línea y prioridades', async () => {
  const p = await abrir();
  await p.click('#cSueno [data-a=suenoEd]'); await p.fill('#fA', '23:00'); await p.fill('#fB', '06:00'); await p.click('#df .go');
  await p.fill('#mAn', '3');
  await p.check('#cHabitos input');
  await p.fill('#linea', 'Buen <día>'); await p.fill('#t0', 'Informe');
  await p.click('#cTop h2');
  await p.waitForFunction(() => disco.days['2027-01-04']?.top?.[0].t && disco.days['2027-01-04'].linea);
  const d = (await disco(p)).days['2027-01-04'];
  assert.deepEqual([d.sueno, d.animo, d.done.gym, d.linea, d.top[0].t], [7, 3, true, 'Buen <día>', 'Informe']);
  assert.deepEqual(p.errores, []);
});

test('mapas y notas se guardan', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.click('nav [data-v=mapas]');
  assert.equal(await p.locator('#mundo button').count(), 1, 'empieza solo con el centro');
  await p.waitForFunction(() => document.querySelectorAll('#mundo .tema').length === 5);
  assert.deepEqual(await p.locator('#mundo .tema b').allTextContents().then(L => L.sort()), ['Consultoría de ingeniería', 'Entrenamiento', 'Influencer virtual', 'Inversiones', 'Leer libros']);
  await p.click('#cMapa .go'); await p.fill('#fT', 'Viajes'); await p.click('#df .go');
  await p.click('#mAyuda >> text=Agregar rama'); await p.fill('#fT', 'Cusco\nPiura'); await p.click('#df .go');
  await p.waitForFunction(() => document.querySelectorAll('#mundo .nodo:not(.tema)').length === 2);
  await p.waitForTimeout(900); await p.click('#mundo .nodo >> text=Cusco'); await p.click('#mAyuda >> text=Ya lo hice');
  await p.waitForFunction(() => Object.values(disco.mapas).find(m => m.t === 'Viajes')?.h[0]?.d === true);
  assert.match(await p.textContent('#mundo .tema >> text=Viajes >> xpath=ancestor::button'), /1 de 2 pasos/);
  await p.waitForTimeout(500); await p.click('#mundo .cen'); await p.waitForFunction(() => document.querySelectorAll('#mundo button').length === 1);
  await p.click('nav [data-v=anio]'); assert.match(await p.textContent('#cMetas'), /Influencer virtual0 de 4.*Consultoría de ingeniería0 de 4.*Viajes1 de 2/s);
  await p.click('nav [data-v=hoy]'); const va = async x => { await llena(p, x); await p.click('[data-q=q]'); }, N = async () => Object.values((await disco(p)).notas).map(x => x.t).sort();
  await va('El café de la esquina abre los domingos, agrégalo como nota'); await p.waitForFunction(() => Object.keys(disco.notas).length === 1);
  await va('idea para el canal: una receta futurista'); assert.match(await resp(p).textContent(), /Guardarlo como nota/); await toco(p); await p.waitForFunction(() => Object.keys(disco.notas).length === 2);
  await va('comprar flores'); assert.doesNotMatch(await resp(p).textContent(), /como nota/, 'una tarea no es nota');
  assert.deepEqual(await N(), ['El café de la esquina abre los domingos', 'Idea para el canal: una receta futurista']); assert.match(await p.textContent('#cLista'), /Notas.*Ver las 2/s);
  await p.evaluate(() => { for (const i in disco.notas) delete disco.notas[i]; puente.recargar(); });
  await va('nota: borrador'); await aHoy(p); await p.click('#cLista [data-a=notaVer] >> nth=0'); await p.evaluate(() => { disco.notas = {}; puente.recargar(); });
  await p.click('#cNotas .go'); await p.fill('#nT', 'Ideas'); await p.fill('#nX', 'Uno');
  await p.clock.runFor(1000);
  await p.waitForFunction(() => Object.values(disco.notas)[0]?.x === 'Uno');
  assert.deepEqual(p.errores, []);
});

test('un cambio que llega de otro equipo se ve sin borrar lo que escribes', async () => {
  const p = await abrir();
  await llena(p, 'a medio escribir');
  await p.evaluate(() => { disco.days['2027-01-04'] = { leo: 5 }; puente.recargar(); });
  assert.match(await p.textContent('#cLectura'), /5 \/ 20/);
  assert.equal(await p.inputValue('#q'), 'a medio escribir');
});

test('si no se puede guardar, lo dice y vuelve a lo guardado', async () => {
  const p = await abrir();
  await p.evaluate(() => { window.falla = 'disco lleno'; });
  await p.click('#cLectura [data-n="5"]');
  await p.waitForFunction(() => /No se pudo guardar/.test(document.getElementById('aviso').textContent));
  assert.match(await p.textContent('#cLectura'), /0 \/ 20/);
});

test('sin datos invita a importar, e importar reemplaza tras confirmar', async () => {
  const p = await abrir({ rutina: null });
  assert.match(await msg(p), /Importa tu archivo/);
  await p.evaluate(r => elegir({ resumen: 'Rutina de prueba', aviso: 'Reemplaza', datos: { base: { main: r } } }), RUTINA);
  assert.match(await p.textContent('#dc'), /Rutina de prueba/);
  await p.click('#df .go');
  assert.match(await msg(p), /Copia importada/);
  assert.equal(await p.locator('#cAgenda .ev').count(), 4);
  await p.evaluate(() => elegir({ error: 'Archivo malo' }));
  assert.match(await p.textContent('#dc'), /Archivo malo/);
});

test('Atrás cierra el diálogo, luego vuelve a Hoy y recién después sale', async () => {
  const p = await abrir();
  await p.click('nav [data-v=semana]');
  await p.click('.bk >> nth=0');
  assert.deepEqual(await p.evaluate(() => [atras(), atras(), atras()]), [true, true, false]);
});

test('al pasar la medianoche avanza al nuevo día', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T23:58:00-05:00') });
  await p.clock.runFor(180000);
  assert.match(await p.textContent('#cHero'), /5 ene.*Martes/is);
});

test('lo que choca con algo fijo se pone donde dijo el usuario, avisando, y ofrece otros espacios', async () => {
  const p = await abrir();
  assert.match(await digo(p, 'surgió dentista hoy 10am'), /Dentista: hoy, de 10:00 a 11:00.*Se cruza con Trabajo, que no muevo sin que me lo pida.*¿.*Abrirle espacio/s);
  await toco(p, 'Otra hora'); assert.match(await resp(p).locator('button').first().textContent(), /13:00/, 'el primer espacio libre es después del almuerzo');
  assert.deepEqual((await disco(p)).items, {}, 'nada cambia sin confirmar');
  await resp(p).locator('button').first().click(); assert.match(await resp(p).textContent(), /hoy, de 13:00 a 14:00/); await toco(p);
  await p.waitForFunction(() => Object.keys(disco.items).length);
  assert.deepEqual(Object.values((await disco(p)).items)[0], { t: 'Dentista', a: 'familia', date: '2027-01-04', s: '13:00', e: '14:00' });
  await digo(p, 'deshaz eso'); await p.waitForFunction(() => !Object.keys(disco.items).length);
  await digo(p, 'dentista hoy 10am'); await toco(p, 'Abrirle espacio'); assert.match(await resp(p).textContent(), /Trabajo: 08:00 a 10:00 y 11:00 a 12:00/); await toco(p);
  await p.waitForFunction(() => disco.days['2027-01-04']?.mv?.tra?.length === 2);
  assert.deepEqual(p.errores, []);
});

test('detecta solo si se cumplió, y pregunta lo dudoso al final del día', async () => {
  const on = {}, ap = {}; for (let b = 60; b < 68; b++) { on[b] = 15; ap[b] = { code: 12 }; }
  const p = await abrir({ ahora: new Date('2027-01-04T21:30:00-05:00'), extra: { senal: { '2027-01-04_pc_a': { on, ap } } } });
  assert.match(await p.textContent('#dt'), /Cierre del día/);
  assert.deepEqual(await p.locator('#dc .preg b').allTextContents(), ['Gym', 'Trabajo', 'Almuerzo'], 'Proyecto ya se detectó');
  await p.click('.preg:nth-of-type(1) [data-v="1"]'); await p.click('.preg:nth-of-type(2) [data-v="0"]');
  await p.click('.preg:nth-of-type(3) [data-v="2"]'); await p.fill('.preg:nth-of-type(3) input', '13:30'); await p.click('#df .go');
  await p.waitForFunction(() => disco.days['2027-01-04']?.est);
  const d = (await disco(p)).days['2027-01-04'];
  assert.deepEqual(d.est, { gym300: 1, tra480: 0, alm720: 1 });
  assert.deepEqual(d.real, { alm720: { s: 810, e: 870 } });
  assert.match(await p.textContent('#ring'), /75%/);
  assert.ok(await p.isChecked('#cHabitos input'), 'el hábito se marca solo');
  assert.match(await p.textContent('#cObj'), /1\/4/);
});

test('sin actividad en la computadora no hay cumplimiento, y se propone recuperarlo', async () => {
  const on = {}; for (let b = 60; b < 68; b++) on[b] = 15;
  const p = await abrir({ ahora: new Date('2027-01-04T18:00:00-05:00'), extra: { senal: { '2027-01-04_pc_a': { on, ap: {} } } } });
  assert.match(await p.textContent('#cRecu'), /Proyecto.*no se cumplió.*lunes 4, 18:15 a 20:15/s);
  await p.click('#cRecu .go');
  await p.waitForFunction(() => Object.keys(disco.items).length);
  assert.deepEqual(Object.values((await disco(p)).items)[0], { t: 'Proyecto', a: 'proyectos', date: '2027-01-04', s: '18:15', e: '20:15' });
  assert.match(await p.textContent('#cRecu'), /Vas al día/);
});

test('si algo se hace siempre a otra hora, propone corregir las próximas semanas', async () => {
  const days = {}; for (const k of ['2027-01-04', '2027-01-11', '2027-01-18']) days[k] = { est: { pro900: 1 }, real: { pro900: { s: 1080, e: 1200 } } };
  const p = await abrir({ ahora: new Date('2027-01-19T09:00:00-05:00'), extra: { days }, ancho: 1280 });
  if (await p.isVisible('#dl')) await p.click('#df button');
  await p.click('nav [data-v=semana]');
  assert.match(await p.textContent('#cCorr'), /Lo hiciste 3 veces a otra hora.*18:00 a 20:00.*4 fechas/s);
  await p.click('#cCorr .go'); assert.equal((await disco(p)).days['2027-01-25'], undefined, 'no cambia nada antes de confirmar');
  await p.click('#df .go');
  await p.waitForFunction(() => disco.days['2027-02-15']?.mv);
  assert.deepEqual((await disco(p)).days['2027-01-25'].mv.pro, [{ s: 1080, e: 1200 }]);
});

test('si algo cabe en Proyecto IA lo sugiere, y una oficina va en su horario', async () => {
  const sem = l => ({ n: 3, v: 1, ev: [0, 1, 2, 3, 4].flatMap(i => { const k = `2027-01-${String(l + i).padStart(2, '0')}`; return [{ i: 'a' + k, t: 'Trabajo', k, s: 480, e: 720 }, { i: 'b' + k, t: 'Trabajo', k, s: 780, e: 1080 }, { i: 'c' + k, t: 'Proyecto IA', k, s: 1110, e: 1170 }]; }) });
  const p = await abrir({ ahora: new Date('2027-01-04T07:00:00-05:00'), extra: { cal: { '2027-01-04': sem(4), '2027-01-11': sem(11) } } });
  const v = (t, d) => p.evaluate(([t, d]) => sugerencias(t, d, today()), [t, d]);
  assert.deepEqual((await v('Cortarse el cabello', 30))[0], { k: '2027-01-04', s: 1110, e: 1140, x: 'Proyecto IA' });
  const s = await v('Ir a la Sunat', 60);
  assert.ok(s.length && s.every(g => ![0, 6].includes(new Date(g.k + 'T12:00').getDay()) && g.s >= 510 && g.e <= 1020), JSON.stringify(s));
  assert.ok(s.some(g => g.x === 'Trabajo') && s.every(g => !g.x || g.k > '2027-01-04'), 'en el trabajo, desde mañana');
  assert.equal((await v('Llamar a mamá', 30))[0].x, undefined, 'lo demás va primero a un espacio libre');
  assert.match(await digo(p, 'surgió algo, cortarse el cabello 30 minutos'), /hoy, de 18:30 a 19:00\. Usa un rato de Proyecto IA.*Proyecto IA: 19:00 a 19:30, 30 min menos/s);
  await toco(p);
  await p.waitForFunction(() => Object.values(disco.items).some(x => /cabello/i.test(x.t) && x.s === '18:30' && x.date === '2027-01-04'));
  assert.deepEqual(p.errores, []);
});

// Semanas inventadas: lunes y miércoles en oficina; se entrena todos los días laborales salvo el miércoles, y el sábado.
const OFI = [['Alistarse', 270, 300], ['Ir a entrenar', 300, 330], ['Entrenamiento', 330, 390], ['Ir al trabajo', 420, 480], ['Trabajo', 480, 1020], ['Regresar a casa', 1020, 1080], ['Cena', 1080, 1140]];
const CASA = [['Alistarse', 315, 330], ['Ir a entrenar', 330, 345], ['Entrenamiento', 345, 405], ['Regresar a casa', 405, 420], ['Desayuno', 420, 450], ['Trabajo', 480, 1020], ['Cena', 1050, 1110]];
const SOLO = [['Alistarse', 360, 390], ['Ir al trabajo', 400, 480], ['Trabajo', 480, 1020], ['Regresar a casa', 1020, 1080], ['Cena', 1080, 1140]];
const semTipos = l => [OFI, CASA, SOLO, CASA, CASA, [['Entrenamiento', 420, 480]], []].flatMap((B, i) => { const k = new Date(Date.parse(l + 'T12:00Z') + i * 864e5).toISOString().slice(0, 10); return B.map(([t, s, e]) => ({ i: `${t}-${k}`, t, k, s, e, c: '' })); });
const calTipos = () => Object.fromEntries(['2027-01-04', '2027-01-11', '2027-01-18'].map(l => [l, { n: 3, v: 1, ev: semTipos(l) }]));

test('reconoce los cuatro tipos de día y propone descansar o entrenar', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T04:00:00-05:00'), extra: { cal: calTipos() } });
  const r = await p.evaluate(() => {
    const n = c => c.map(x => `${(x.x || x).t} ${T(x.s)}`), c = (k, o, e) => { const z = cambioTipo(k, o, e); return [n(z.Q), n(z.V), n(z.A), z.choca]; }, E = entrenos('2027-01-04');
    return { t: ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-09'].map(k => tipoDia(k) && nomTipo(tipoDia(k))), des: c('2027-01-05', false, false), ofi: c('2027-01-05', true, false), ent: c('2027-01-06', true, true), r: E.r, lar: E.lar, g: E.g,
      o: ['hoy no voy al gym', 'el jueves voy a oficina', 'mañana trabajo desde casa', 'dentista jueves 4pm', 'el miércoles voy a entrenar', 'entrenar jueves 6pm'].map(x => { const z = ordenTipo(x); return z && [z.k, z.ofi ?? null, z.ent ?? null]; }) };
  });
  assert.deepEqual(r.t, ['Oficina y entreno', 'Casa y entreno', 'Oficina, sin entreno', null]);
  assert.deepEqual(r.des, [['Ir a entrenar 05:30', 'Entrenamiento 05:45', 'Regresar a casa 06:45'], ['Alistarse 06:30', 'Desayuno 07:00'], [], []]);
  assert.deepEqual(r.ofi, [['Ir a entrenar 05:30', 'Entrenamiento 05:45', 'Regresar a casa 06:45', 'Desayuno 07:00'], ['Alistarse 06:00', 'Cena 18:00'], ['Ir al trabajo 06:40', 'Regresar a casa 17:00'], []]);
  assert.deepEqual(r.ent, [[], ['Alistarse 04:30', 'Ir al trabajo 07:00'], ['Ir a entrenar 05:00', 'Entrenamiento 05:30'], []]);
  assert.deepEqual([r.lar, r.r, r.g], [3, { k: '2027-01-08', lar: 3, quedan: 4 }, null], 'el viernes corta los tres seguidos');
  assert.deepEqual(r.o, [['2027-01-04', null, false], ['2027-01-07', true, null], ['2027-01-05', false, null], null, ['2027-01-06', null, true], null]);
  assert.deepEqual(p.errores, []);
});

test('la palabra del día sale del calendario y se abre por día y hora', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T05:00:00-05:00'), extra: { cal: calTipos() } });
  const r = await p.evaluate(() => ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-13', '2027-01-10'].map(k => { const w = palabra(k); return w && [w.por, w.x?.t ?? null, T(w.h), w.si]; }));
  assert.deepEqual(r, [['Entrenas y además vas a la oficina.', 'Entrenamiento', '05:30', false], ['Mañana es cumpleaños de Prueba: prepárate.', 'Entrenamiento', '05:45', false], ['Es cumpleaños de Prueba.', null, '08:00', false], ['Vas a la oficina.', 'Trabajo', '08:00', false], ['Mañana tienes entreno y oficina: prepárate.', null, '08:00', false]]);
  if (await p.isVisible('#dl')) await p.click('#df button');
  const w = await p.evaluate(() => palabra(today()).t); assert.match(await p.textContent('#cPalabra'), /•.*Se abre hoy a las 05:30, con Entrenamiento/s); assert.match(await p.textContent('#hero'), /Tu palabra se abre a las 05:30/);
  await p.clock.runFor(31 * 60000); assert.equal(await p.textContent('#cPalabra .lema'), w); assert.match(await p.textContent('#cPalabra'), /Se abrió hoy a las 05:30/);
  assert.ok(new Set((await p.evaluate(() => palabra.toString())).match(/'[A-ZÍ][^' ]+( [A-ZÍ][^' ]+){10,11}'/g).flatMap(x => x.slice(1, -1).split(' '))).size, 200);
  const o = await p.evaluate(() => { const d = S.days['2027-01-04']; delete d.pal; d.sh = { a: 60, b: 330 }; return palabra('2027-01-04').por; });
  assert.equal(o, 'Dormiste 4 h 30 min: hoy ve más despacio.');
  await p.click('nav [data-v=anio]'); assert.match(await p.textContent('#cLema'), /desbloqueadas en 2027/); assert.deepEqual(p.errores, []);
});
test('nota que usas Claude mientras el horario dice otra cosa, y pregunta', async () => {
  const cal = calTipos(), k = '2027-01-09', ap = Object.fromEntries([68, 69, 70].map(b => [b, { claude: 14 }])); cal['2027-01-04'].ev.push({ i: 'c1', t: 'Comer', k, s: 1020, e: 1080, c: '' });
  const p = await abrir({ ahora: new Date(k + 'T17:45:00-05:00'), extra: { cal, senal: { [k + '_pc_a']: { on: {}, ap } } } }); if (await p.isVisible('#dl')) await p.click('#df button');
  assert.match(await p.textContent('#cAgenda'), /Parece que hiciste Proyecto IA, 17:00 a 17:45.*Tu horario decía Comida mediatarde/s); assert.equal((await disco(p)).days[k]?.hice, undefined, 'no anota sin preguntar');
  await p.click('#cAgenda .go[data-a=hice]'); await p.click('#df .go'); await p.waitForFunction(k => disco.days[k]?.hice, k);
  const d = (await disco(p)).days[k]; assert.deepEqual(d.hice, [{ a: 'proyectos', s: 1020, e: 1065 }]); assert.deepEqual(Object.values(d.est), [0], 'Comer queda como no cumplido');
  assert.match(await p.textContent('#cAgenda'), /Proyecto IA, 17:00 a 17:45Lo que hiciste de verdad/); assert.doesNotMatch(await p.textContent('#cAgenda'), /Parece que/); assert.deepEqual(p.errores, []);
});
test('la palabra también mira cómo te fue ayer, y no cambia después de abrirse', async () => {
  for (const [v, re] of [[0, /Ayer cumpliste 0 de 4: hoy empiezas de nuevo/], [1, /Ayer cumpliste 4 de 4: sigue así|Entrenas|Vas a|Trabajas|Mañana/]]) {
    const cal = calTipos(), p = await abrir({ ahora: new Date('2027-01-07T05:40:00-05:00'), extra: { cal } });
    const w = await p.evaluate(v => { S.days['2027-01-06'] = { est: Object.fromEntries(plan('2027-01-06').slice(0, 4).map(x => [x.id + x.s, v])) }; return [palabra('2027-01-07').por, palabra('2027-01-07').si]; }, v);
    assert.match(w[0], re); assert.equal(w[1], false);
    if (await p.isVisible('#dl')) await p.click('#df button');
    await p.clock.runFor(6 * 60000); await p.waitForFunction(() => disco.days['2027-01-07']?.pal); const g = (await disco(p)).days['2027-01-07'].pal;
    assert.equal(await p.evaluate(() => { S.days['2027-01-06'] = {}; return palabra('2027-01-07').t; }), g.t); assert.deepEqual(p.errores, []); await p.close();
  }
});
test('Jarvis dice qué va bien, trata de señor y no inventa', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T07:30:00-05:00'), ancho: 390, extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.evaluate(() => { window.dicho = []; VOZ.speak = u => { dicho.push(u.text); u.onstart?.(); setTimeout(() => u.onend?.(), 50); }; VOZ.cancel = () => {}; });
  await bolaJ(p); await p.clock.runFor(3000);
  assert.match(await p.textContent('#jarT'), /Buenos días.*(no tengo actividades confirmadas|no hay nada confirmado|faltan actividades confirmadas)/s, 'sin datos no felicita');
  await bolaJ(p); assert.ok(await p.isHidden('#jar'));
  await p.click('#cAgenda .ev:has(.tx:text-matches("^Entrenamiento")) .est'); await bolaJ(p); await p.clock.runFor(3000);
  assert.match(await p.textContent('#jarT'), /(cumplió|hecho|tachar|cumplido hoy:) Entrenamiento\..*1 entrenamiento de 4/s);
  await p.click('#jar [data-q=toca]'); await p.clock.runFor(1000); assert.match(await p.textContent('#jarT'), /Ir al trabajo.*08:00/);
  assert.ok((await p.evaluate(() => dicho)).some(t => /a las 8 de la mañana|hasta las 8 de la mañana/.test(t)), 'dice las horas como se hablan');
  await p.click('[data-a=jarX]'); assert.match(await digo(p, 'Jarvis, ¿qué tengo mañana?'), /mañana trabaja desde casa y entrena/i);
  assert.match(await digo(p, 'Jarvis, dentista martes 4pm'), /Dentista: mañana, de 16:00 a 17:00/); await toco(p, 'No');
  assert.deepEqual(await p.evaluate(() => ['a las 18:30', 'a las 13:00', 'a las 00:15', 'Durmió 1 h 20 min'].map(hablado1).concat(preguntaA('comprar pan') + '')), ['a las 6 y media de la tarde', 'a la 1 de la tarde', 'a las 12 y 15 de la madrugada', 'Durmió 1 hora 20 minutos', 'null']);
  await p.evaluate(() => { VOZ.speak = () => {}; }); await bolaJ(p); await p.clock.runFor(4100); assert.match(await p.textContent('#jar'), /no me dejó usar la voz/); assert.deepEqual(p.errores, []);
});
test('lo que no tiene fecha queda en su lista y se le busca espacio', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T12:00:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button');
  await llena(p, 'Tengo que ir al dentista, pero no sé exactamente cuándo iré\ndermatólogo sin fecha'); await p.click('[data-q=q]');
  await p.waitForFunction(() => Object.keys(disco.lista).length === 2); assert.deepEqual(Object.values((await disco(p)).lista).map(x => [x.t, x.dur]).sort(), [['Dentista', 60], ['Dermatólogo', 60]]);
  assert.match(await p.textContent('#cLista'), /Sin fecha.*2 pendientes.*Dentista.*Cabe el .*Dermatólogo/s); assert.equal(await p.inputValue('#q'), '');
  assert.match(await p.evaluate(() => informe('semana').join(' ')), /Tiene sin fecha: Dentista y Dermatólogo\./);
  await aHoy(p); await p.click('#cLista [data-a=lsVer] >> nth=0'); await p.click('#dc .seg [data-p] >> nth=0'); await p.click('#df .go'); await p.waitForFunction(() => Object.keys(disco.lista).length === 1 && Object.values(disco.items).some(x => x.t === 'Dentista'));
  assert.deepEqual(p.errores, []);
});
test('órdenes habladas: cambian lo agendado, siempre tras confirmar', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { yo: { main: { reg0: 1 } } } }); if (await p.isVisible('#dl')) await p.click('#df button');
  const di = async t => { const q = async () => JSON.stringify({ ...await disco(p), charla: 0 }), n = await q(); await p.evaluate(t => window.dictado(t), t); assert.equal(await q(), n, 'nada cambia sin confirmar'); return resp(p).textContent(); }, L = k => p.evaluate(k => plan(k).map(x => x.t + ' ' + T(x.s) + '-' + T(x.e)), k);
  assert.match(await di('pasa proyecto a mañana a las cinco de la tarde'), /Ahora: martes.*5.*17:00 a 19:00/s); await toco(p); assert.ok((await L('2027-01-05')).includes('Proyecto 17:00-19:00')); assert.ok(!(await L('2027-01-04')).some(x => /Proyecto/.test(x)));
  assert.match(await di('Me demoré treinta minutos.'), /Trabajo.*(08:00 a|hasta las) 12:30/s); await p.evaluate(() => dictado('sí')); assert.ok((await L('2027-01-04')).includes('Trabajo 08:00-12:30'), 'basta contestar sí'); assert.ok((await L('2027-01-04')).includes('Almuerzo 12:30-13:30'), 'lo que sigue se corre');
  assert.match(await di('cancela el almuerzo de mañana'), /Quitar Almuerzo.*Martes/s); await toco(p); assert.ok(!(await L('2027-01-05')).some(x => /Almuerzo/.test(x))); assert.ok((await L('2027-01-04')).some(x => /Almuerzo/.test(x)), 'solo ese día');
  assert.match(await di('me demoré'), /Dígame cuánto/); for (const t of ['cancelar Netflix', 'pasa por mi mamá a las 5', 'cambiar el aceite del carro el sábado']) { await p.evaluate(t => dictado(t), t); assert.match(await resp(p).textContent(), /Deshacer|¿.*(agendo|parece|dejo|Procedo)/s, t + ' sigue siendo una actividad nueva'); }
  assert.deepEqual(p.errores, []);
});

test('Mostrar Jarvis empieza en no: sin icono ni micrófono, y se puede volver a mostrar', async () => {
  const p = await abrir({ jarvis: { no: true, voz: 'equipo' } }); if (await p.isVisible('#dl')) await p.click('#df button');
  assert.ok(await p.isHidden('#jarB')); await p.evaluate(() => { window.pidioMic = 0; navigator.mediaDevices.getUserMedia = async () => { pidioMic++; throw 0; }; }); await p.click('#cHero'); assert.equal(await p.evaluate(() => pidioMic), 0);
  await p.click('[data-v=yo] >> visible=true'); await p.click('text=Mostrar Jarvis: no'); assert.ok(await p.isVisible('#jarB')); await p.click('text=Mostrar Jarvis: sí'); assert.ok(await p.isHidden('#jarB')); assert.deepEqual(p.errores, []);
});
test('desplazarse con el dedo no mueve la carita ni el sol; tocar o ir hacia los lados, sí', async () => {
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: 'America/Lima', locale: 'es-PE' }), p = await ctx.newPage(), E = []; p.on('pageerror', e => E.push(e.message));
  await p.addInitScript(r => { const d = { items: {}, base: { main: r }, days: {}, lista: {}, notas: {}, mapas: {}, yo: {}, cal: {}, senal: {} }; window.disco = d; window.Android = { leerTodo: () => JSON.stringify(d), guardar: (c, i, j) => { d[c][i] = JSON.parse(j); return ''; }, borrar: () => '', importacionPendiente: () => '', exportar() {}, importar() {} }; }, RUTINA);
  await p.clock.install({ time: AHORA }); await p.goto(url); if (await p.isVisible('#dl')) await p.click('#df button');
  const cdp = await ctx.newCDPSession(p), dedo = async (x, y, dx, dy) => { const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', x, y); for (let i = 1; i <= 10; i++) await t('touchMove', x + dx * i / 10, y + dy * i / 10); await t('touchEnd'); await p.clock.runFor(300); };
  const centro = async (s, fx = .5, fy = .5) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), s); await p.clock.runFor(200); const q = await p.locator(s).boundingBox(); return [q.x + q.width * fx, q.y + q.height * fy]; }, cs = () => p.evaluate(() => Object.values(disco.days).map(d => d.cs).filter(Boolean)), Y = () => p.evaluate(() => scrollY);
  let [x, y] = await centro('#mPad', .8, .7), y0 = await Y(); await dedo(x, y, 6, -160); assert.deepEqual(await cs(), []); assert.ok(await Y() > y0 + 60, 'la página se desplaza');
  [x, y] = await centro('#mPad', .5, .5); await dedo(x, y, 110, 4); assert.equal((await cs()).length, 1, 'hacia los lados sí marca');
  [x, y] = await centro('#mPad', .1, .5); await p.touchscreen.tap(x, y); await p.clock.runFor(300); assert.equal(await p.evaluate(() => Object.values(Object.values(disco.days).find(d => d.cs).cs)[0].a), 1, 'un toque marca');
  const sol = () => p.evaluate(() => document.getElementById('astro').style.left), s0 = await (async () => { [x, y] = await centro('#orb', .5, .4); return sol(); })(); await dedo(x, y, 4, -150); assert.equal(await sol(), s0); assert.ok(await p.isHidden('#oH'));
  [x, y] = await centro('#orb', .5, .4); await dedo(x, y, 120, 3); assert.notEqual(await sol(), s0); assert.ok(await p.isVisible('#oH')); await p.clock.runFor(6000); assert.equal(await sol(), s0, 'vuelve solo a su hora'); assert.deepEqual(E, []); await ctx.close();
});
test('clima: recomienda según lo que toca, y dice cuándo no es un pronóstico', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T05:00:00-05:00'), extra: { items: { a: { t: 'Salida', a: 'salida', date: '2027-01-04', s: '12:00', e: '14:00' }, b: { t: 'Ir a entrenar', a: 'ruta', date: '2027-01-05', s: '05:10', e: '05:40' } } } });
  if (await p.isVisible('#dl')) await p.click('#df button'); assert.match(await p.textContent('.clima'), /26° \/ 20°.*Sol fuerte.*Salida.*12:00.*bloqueador.*lo normal en Lima/s);
  const r = await p.evaluate(() => { const time = [], t = [], u = [], ll = []; for (const k of ['2027-01-04', '2027-01-05']) for (let h = 0; h < 24; h++) { time.push(k + 'T' + String(h).padStart(2, '0') + ':00'); t.push(h < 8 ? 15.2 : 21); u.push(h === 12 ? 5 : 0); ll.push(h === 13 && k.endsWith('04') ? 80 : 0); } const d = leeClima(JSON.stringify({ hourly: { time, temperature_2m: t, uv_index: u, precipitation_probability: ll } })); set('yo/clima', d); draw(); return [leeClima('<html>'), leeClima('{"hourly":{"time":[]}}'), consejoClima('2027-01-05')]; }).catch(e => e.message);
  assert.deepEqual(r.slice(0, 2), [null, null]); assert.match(r[2], /casaca: hará 15° al salir a las 05:10/); const c = await p.textContent('.clima'); assert.match(c, /21° \/ 15°.*Puede llover.*Salida/s); assert.doesNotMatch(c, /lo normal/); assert.deepEqual(p.errores, []);
});
test('Hablar usa el reconocimiento del navegador si no hay dictado', async () => {
  const p = await abrir(); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.evaluate(() => { window.SpeechRecognition = class { constructor() { window.rec = this; } start() { this.on = 1; } stop() { this.onend(); } }; }); await alChat(p); await p.click('.mic'); assert.match(await p.textContent('.mic'), /Te escucho/); assert.equal(await p.evaluate(() => rec.lang), 'es-PE');
  await p.evaluate(() => { rec.onresult({ results: [[{ transcript: 'dentista el martes a las cuatro de la tarde' }]] }); }); await p.clock.runFor(1700); assert.match(await resp(p).textContent(), /Dentista: mañana, de 16:00/); await p.click('.mic'); await toco(p, 'No');
  await alChat(p); await p.click('.mic'); await p.evaluate(() => { rec.onerror({ error: 'not-allowed' }); rec.onend(); }); assert.match(await msg(p), /permiso del micrófono/); assert.match(await p.textContent('.mic'), /Hablar/); assert.deepEqual(p.errores, []);
});
test('en la app, Hablar usa el dictado del celular; Jarvis solo escribe', async () => {
  const p = await abrir({ jarvis: { nombre: '0' } }); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.evaluate(() => { window.SpeechRecognition = window.webkitSpeechRecognition = undefined; }); await alChat(p); await p.click('.mic'); assert.match(await msg(p), /Windows|teclado/, 'sin dictado explica qué hacer');
  await p.evaluate(() => { window.pidio = 0; window.puente.dictar = () => { pidio++; dictado('dentista el martes a las cuatro de la tarde'); }; }); await alChat(p); await p.click('.mic'); assert.equal(await p.evaluate(() => pidio), 1); assert.match(await p.textContent('#charla .yo1'), /dentista el martes/); assert.match(await resp(p).textContent(), /Dentista: mañana, de 16:00/); await toco(p, 'No');
  await p.evaluate(() => { window.sono = 0; if (VOZ) VOZ.speak = () => sono++; window.Worker = class { constructor() { sono++; } }; }); await bolaJ(p); await p.clock.runFor(3000); assert.ok((await p.textContent('#jarT')).length > 20); assert.doesNotMatch(await p.textContent('#jar'), /Repetir|Silencio|voz alta|No pude|aplausos/); assert.equal(await p.evaluate(() => sono), 0); assert.deepEqual(p.errores, []);
});
test('Jarvis varía sus frases y nunca dice su propio nombre', async () => {
  const p = await abrir({ extra: { lista: { a: { t: 'Dentista', n: 1, d: false } } } });
  const r = await p.evaluate(() => { const o = {}; for (const q of ['abrir', 'hola', 'toca', 'manana', 'hoy', 'semana', 'bien', 'chiste', 'nose', 'analisis', 'animo']) o[q] = [...Array(12)].map(() => informe(q).join(' ')); return o; });
  for (const q in r) { assert.ok(new Set(r[q]).size >= (q === 'analisis' ? 3 : 5), q + ': ' + new Set(r[q]).size + ' distintas'); r[q].forEach((t, i) => { assert.ok(!i || t !== r[q][i - 1], 'repite ' + q); assert.doesNotMatch(t, /jarvis|undefined|NaN|null|false|  |\.\.|,\./i, t); assert.ok((t.match(/señor/gi) || []).length <= 1, t); }); }
  assert.ok(await p.evaluate(() => new Set([...Array(20)].map(() => di('chiste', CHISTES))).size) >= 18, 'casi 20 chistes sin repetir'); assert.equal(await p.evaluate(() => preguntaA('Jarvis, cuéntame un chiste') + preguntaA('Jarvis otro')), 'chistechiste');
  // Las cifras salen de la agenda: sin datos no hay probabilidad.
  assert.match(await p.evaluate(() => informe(preguntaA('Jarvis, ¿qué probabilidad tengo de entrenar?')).join(' ')), /Muestra insuficiente.*no tengo datos/);
  assert.deepEqual(await p.evaluate(() => { for (let i = 1; i < 28; i++) { const k = add(today(), -i), est = {}; for (const x of plan(k)) if (tiene(x.t, 'entren')) est[x.id + x.s] = i % 3 ? 1 : 0; S.days[k] = { ...S.days[k], est }; } const [a, b] = muestra(0, 27, x => tiene(x.t, 'entren')), t = informe('probable:probabilidad de entrenar').join(' '); return [b > 3 && a < b, t.includes(Math.round(a / b * 100) + ' %') && t.includes(a + ' de ' + b), ocupa([{ s: 60, e: 120 }, { s: 90, e: 150 }, { s: 200, e: 260 }], 0, 230)]; }), [true, true, 120]);
  assert.ok(new Set(r.abrir).size >= 11, 'al aplaudir casi nunca saluda igual'); assert.deepEqual(p.errores, []);
});
test('la voz de Jarvis se calcula en el equipo, sin internet', { skip: !existsSync(new URL('voz/jarvis.onnx', web)) && 'falta web/voz: correr voz.sh' }, async () => {
  const p = await abrir({ jarvis: { nombre: '0', hablar: '1' } }); if (await p.isVisible('#dl')) await p.click('#df button');
  const r = await p.evaluate(async () => { const x = await genera('Buenos días, señor. Todo listo por aquí.'); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return { s: x.length / propia.hz, m }; });
  assert.ok(r.s > 1.5 && r.s < 6, 'dura ' + r.s); assert.ok(r.m > .03); await bolaJ(p); await p.waitForFunction(() => propia.f, null, { timeout: 20000 }); assert.match(await p.textContent('#jarT .dice'), /señor|días/i); await p.click('[data-a=jarCalla]'); assert.equal(await p.evaluate(() => hablando), false); assert.deepEqual(p.errores, []);
});
test('dos aplausos abren el planificador; la voz, un golpe, uno solo o una ovación no', async () => {
  const p = await abrir();
  const r = await p.evaluate(() => {
    const hz = 48000; let sem = 7; const az = () => (sem = sem * 16807 % 2147483647) / 1073741823.5 - 1;
    const pinta = (seg, f) => { const x = new Float32Array(seg * hz); for (let i = 0; i < x.length; i++) x[i] = az() * .002; f(x); return x; };
    const palma = (x, s, v = .5, d = .012) => { for (let i = 0; i < .15 * hz; i++) x[s * hz + i | 0] += az() * v * Math.exp(-i / hz / d); };
    const prueba = x => { let n = 0; const o = Palmas({ dos: () => n++ }); for (let i = 0; i + 512 <= x.length; i += 512) o(x.subarray(i, i + 512), hz); return n; };
    const tono = (x, s, d, hzs, v) => { for (let i = 0; i < d * hz; i++) x[s * hz + i | 0] += v * Math.sin(Math.PI * i / d / hz) * (Math.sin(i / hz * 6.283 * hzs) + .5 * Math.sin(i / hz * 6.283 * hzs * 5) + az() * .15); };
    const caso = { dos: x => { palma(x, 1); palma(x, 1.35); }, lentos: x => { palma(x, 1); palma(x, 1.65, .3); }, suaves: x => { palma(x, 1, .12); palma(x, 1.3, .1); }, sala: x => { palma(x, 1, .5, .022); palma(x, 1.4, .4, .022); },
      uno: x => palma(x, 1), separados: x => { palma(x, 1); palma(x, 2.4); }, ovacion: x => { for (let i = 0; i < 9; i++) palma(x, 1 + i * .22, .3 + .02 * i); }, voz: x => { for (let i = 0; i < 9; i++) tono(x, .5 + i * .27, .2, 140 + i * 6, .35); },
      portazo: x => { for (const s of [1, 1.4]) for (let i = 0; i < .5 * hz; i++) x[s * hz + i | 0] += .7 * Math.sin(i / hz * 6.283 * 70) * Math.exp(-i / hz / .12); }, teclado: x => { for (let i = 0; i < 12; i++) palma(x, .6 + i * .19, .015, .004); } };
    return Object.fromEntries(Object.entries(caso).map(([k, f]) => [k, prueba(pinta(4, f))]));
  });
  assert.deepEqual(r, { dos: 1, lentos: 1, suaves: 1, sala: 1, uno: 0, separados: 0, ovacion: 0, voz: 0, portazo: 0, teclado: 0 });
  assert.deepEqual(p.errores, []);
});
test('responde al decir Jarvis, por cualquier día, y no a otras conversaciones', async () => {
  const lista = { a: { t: 'Dentista', n: 1, d: false } }, p = await abrir({ ahora: new Date('2027-01-04T09:00:00-05:00'), extra: { cal: calTipos(), lista } }); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.evaluate(() => { VOZ.speak = u => { u.onstart?.(); setTimeout(() => u.onend?.(), 10); }; VOZ.cancel = () => {}; window.SpeechRecognition = class { start() { window.rec = this; this.on = true; } abort() { this.on = false; this.onend?.(); } }; window.oyo1 = t => rec.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] }); });
  await bolaJ(p); await p.clock.runFor(2000); await p.click('#jarN'); await p.waitForFunction(() => window.rec?.on); await p.click('[data-a=jarX]');
  const di = async t => { await p.evaluate(t => oyo1(t), t); await p.clock.runFor(2500); return await p.isVisible('#jar') ? p.textContent('#jarT') : ''; };
  assert.equal(await di('mañana vamos a almorzar'), '', 'sin su nombre no responde');
  assert.match(await di('Hola Jarvis'), /señor/i); assert.match(await di('qué me toca para mañana'), /mañana trabaja desde casa y entrena/i, 'tras saludarlo no hace falta repetir el nombre');
  assert.match(await di('Jarvis y qué haré en dos días'), /pasado mañana, miércoles, 6 de enero, va a la oficina/i); assert.match(await di('jarvis, ¿qué tengo el viernes?'), /el viernes, 8 de enero trabaja desde casa/i);
  assert.match(await di('Yarvis qué aplicativos o pendientes tengo hoy'), /le quedan .*Pendientes sin fecha: Dentista\./is); assert.match(await di('Jarvis cuándo entreno'), /Entrenamiento es mañana,.* a las 05:45/); assert.match(await di('Jarvis cuándo es el dentista'), /Dentista aún no tiene fecha/); assert.match(await di('Jarvis cuál es la capital de Francia'), /se me escapa|esa respuesta|mis funciones|no puedo ayudarle/);
  await p.evaluate(() => rec.onend()); await p.clock.runFor(400); assert.equal(await p.evaluate(() => rec.on), true, 'retoma la escucha');
  await p.evaluate(() => oyo1('Jarvis gracias')); assert.match(await p.textContent('#jarT'), /señor/); await p.clock.runFor(3000); assert.ok(await p.isHidden('#jar'), 'se despide y se cierra');
  assert.match(await di('Jarvis, para mañana qué tengo'), /mañana trabaja/i); assert.match(await di('Jarvis cuánto falta para el dentista'), /Dentista aún no tiene fecha/); assert.match(await di('jarvis qué hora es'), /09:0\d/); assert.match(await di('Jarvis tengo tiempo libre hoy'), /de \d\d:\d\d a \d\d:\d\d|ratos libres|completo/); await di('Jarvis muéstrame la semana'); assert.ok(await p.isHidden('#jar'), 'la abre y no tapa'); assert.equal(await p.getAttribute('nav [data-v=semana]', 'aria-current'), 'page');
  await p.evaluate(() => { Math.azar = Math.random; Math.random = () => .55; }); let t = ''; for (let i = 0; i < 12 && !/Sí, dígame/.test(t); i++) { await di('Jarvis qué tengo el sábado'); await p.evaluate(i => { Math.random = () => (i * 7 % 10) / 10; }, i); t = await p.textContent('#jar'); }
  await p.evaluate(() => { Math.random = Math.azar; }); assert.match(t, /Sí, dígame/, 'a veces ofrece algo más'); const antes = await p.textContent('#jarT'); assert.notEqual(await di('sí, por favor'), antes, 'contestar sí basta'); assert.equal((await p.textContent('#jarT')).match(/señor/gi).length, 1, 'un solo señor por respuesta');
  await p.click('[data-a=jarX]'); await di('Jarvis agenda dentista martes 4pm'); assert.match(await resp(p).textContent(), /Dentista: mañana, de 16:00/, 'propone y espera confirmación'); assert.deepEqual((await disco(p)).items, {}); await resp(p).locator('button:text-is("No")').click();
  await bolaJ(p); await p.clock.runFor(2000); await p.click('#jarN'); assert.equal(await p.evaluate(() => rec.on), false); assert.deepEqual(p.errores, []);
});
test('después de las 22:00 avisa que es tarde para dormir', async () => {
  const p = await abrir({ ahora: new Date('2027-01-06T22:20:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button');
  assert.deepEqual(await p.evaluate(() => [juzga(8, -120)[1], juzga(8, -60)[1], ideal('2027-01-07').a <= -120]), ['Correcto', 'Te acostaste tarde', true]);
  await p.evaluate(() => document.getElementById('aviso').textContent = ''); await p.clock.runFor(21000); assert.match(await p.textContent('#aviso'), /ya es tarde para dormir/); assert.deepEqual(p.errores, []);
});
test('el paisaje sale del horario y el sol se vuelve luna al recorrer el día', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T09:00:00-05:00'), extra: { cal: calTipos() } });
  assert.equal(await p.evaluate(() => Object.keys(PAISAJES).length), 18);
  assert.deepEqual(await p.evaluate(() => [260, 290, 310, 350, 430, 600, 1050, 1100, 1200, 1300].map(m => escena('2027-01-04', m)).concat(escena('2027-01-05', 600), escena('2027-01-09', 900))), ['campamento', 'lago', 'carretera', 'estadio', 'carretera', 'ciudad', 'carretera', 'cafe', 'montana', 'campamento', 'barrio', 'campo']);
  assert.equal(await p.getAttribute('#cielo', 'data-n'), 'ciudad');
  const luz = () => p.evaluate(() => [document.querySelector('#cielo').style.getPropertyValue('--noche'), document.querySelector('#astro').style.getPropertyValue('--c')]);
  assert.deepEqual((await luz())[0], '0');
  await p.fill('#hora', '1300'); assert.deepEqual(await luz(), ['1', '#eef4ff']); assert.match(await p.textContent('#oH'), /21:40\s*Libre/); assert.equal(await p.getAttribute('#cielo', 'data-n'), 'campamento');
  await p.clock.runFor(5100); assert.ok(await p.isHidden('#oH')); assert.equal(await p.getAttribute('#cielo', 'data-n'), 'ciudad');
  for (const n of await p.evaluate(() => Object.keys(PAISAJES))) assert.doesNotMatch(await p.evaluate(n => PAISAJES[n]().join(''), n), /undefined|NaN/, n);
  assert.deepEqual(p.errores, []);
});
test('cómo estás: cada dos horas, solo lo que marca el usuario', async () => {
  const days = Object.fromEntries([1, 2, 3].map(i => ['2027-01-0' + i, { cs: { 6: { a: 3, e: 2, t: 5 } }, animo: 3, energia: 2, tension: 5 }]));
  const p = await abrir({ ahora: new Date('2027-01-04T17:00:00-05:00'), extra: { cal: calTipos(), days } });
  if (await p.isVisible('#dl')) await p.click('#df button');
  assert.equal(await p.locator('#mTr .cara, #mTr u').count(), 0, 'no supone nada'); assert.match(await p.textContent('#mDia'), /Solo cuenta lo que tú marques/);
  await p.click('#mTr [data-n="7"]'); assert.match(await p.textContent('#mHora'), /14 a 16 h/);
  await p.fill('#mAn', '1'); await p.fill('#mEn', '1'); await p.click('.tens button >> nth=4');
  await p.click('#mTr [data-n="8"]'); await p.fill('#mAn', '4'); await p.fill('#mEn', '4'); await p.click('.tens button >> nth=0');
  await p.waitForFunction(() => disco.days['2027-01-04']?.cs?.[8]?.t === 1);
  const d = (await disco(p)).days['2027-01-04']; assert.deepEqual([d.cs, d.animo, d.energia, d.tension], [{ 7: { a: 1, e: 1, t: 5 }, 8: { a: 4, e: 4, t: 1 } }, 2.5, 2.5, 3]);
  assert.match(await p.textContent('#mDia'), /Promedio de tus 2 marcas: ánimo bien, con energía normal, estrés medio/);
  assert.ok(await p.isDisabled('#mTr [data-n="11"]')); assert.deepEqual(p.errores, []);
});
test('avisa lo que toca con la página abierta, una sola vez', async () => {
  const p = await abrir({ ahora: new Date('2027-01-06T06:33:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.evaluate(() => document.getElementById('aviso').textContent = ''); await p.clock.runFor(21000);
  assert.match(await p.textContent('#aviso'), /En 7 min: Ir al trabajo, a las 06:40/);
  await p.clock.runFor(42000); assert.equal(await p.textContent('#aviso'), '');
  await p.clock.runFor(330000); for (let i = 0; i < 20 && !await p.textContent('#aviso'); i++) await p.clock.runFor(5000);
  assert.match(await p.textContent('#aviso'), /Te toca: Ir al trabajo/); assert.deepEqual(p.errores, []);
});
test('el sueño se calcula solo, se confirma y se sigue en Yo', async () => {
  const p = await abrir({ ahora: new Date('2027-01-06T12:00:00-05:00'), extra: { cal: calTipos(), senal: { '2027-01-04_us': { u: { 91: 1 } }, '2027-01-05_us': { u: { 20: 1, 86: 1 } } } } });
  const r = await p.evaluate(() => { const z = k => { const n = noche(k); return n && [T((n.a + 1440) % 1440), T(n.b), n.por]; }; return [z('2027-01-05'), z('2027-01-06'), z('2027-01-07'), ideal('2027-01-07'), [5, 6.5, 8, 10].map(h => juzga(h)[1])]; });
  assert.deepEqual(r[0], ['23:00', '05:00', 'pantalla'], 'último toque 22:45 y primero 5:00'); assert.deepEqual(r[1], ['21:45', '06:00', 'pantalla']); assert.equal(r[2], null);
  assert.equal(r[3].b, 315); assert.equal(r[3].a, 315 - 450); assert.deepEqual(r[4], ['Muy corto', 'Corto', 'Correcto', 'Largo']);
  assert.match(await p.textContent('#cSueno'), /8 h 15 min.*Correcto.*21:45 a 06:00/s);
  await p.click('#df button >> text=Después'); // el cierre de ayer se abre primero
  await p.click('#cSueno [data-a=suenoSi]'); await p.click('#cSueno [data-a=suenoId]');
  await p.waitForFunction(() => disco.days['2027-01-06']?.sh && disco.days['2027-01-07']?.si);
  assert.deepEqual((await disco(p)).days['2027-01-06'].sh, { a: -135, b: 360 }); assert.match(await p.textContent('#cSueno'), /confirmado por ti/);
  await p.click('nav [data-v=yo]'); assert.equal(await p.locator('.noches button').count(), 14); assert.match(await p.textContent('#cNoches'), /Noches correctas/);
  assert.deepEqual(p.errores, []);
});
test('ánimo y energía se marcan arrastrando la carita', async () => {
  const p = await abrir({ ancho: 390 });
  await p.locator('#mPad').scrollIntoViewIfNeeded(); const q = await p.locator('#mPad').boundingBox();
  await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.mouse.move(q.x + q.width * .9, q.y + q.height * .84, { steps: 4 }); await p.mouse.up();
  await p.waitForFunction(() => Object.values(disco.days)[0]?.animo === 5); const d = Object.values((await disco(p)).days)[0];
  assert.deepEqual([d.animo, d.energia], [5, 1]); assert.match(await p.textContent('#mTxt'), /Genial, sin energía/);
  await p.click('[data-a=respira]'); assert.match(await p.textContent('#aT'), /Toma aire/); await p.clock.runFor(5000); assert.match(await p.textContent('#aT'), /Suelta/); await p.clock.runFor(56000);
  await p.waitForFunction(() => Object.values(disco.days).some(d => d.resp === 1)); assert.deepEqual(p.errores, []);
});
test('en el celular la semana muestra tres días completos y se desliza', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T12:00:00-05:00'), extra: { cal: calTipos() }, ancho: 390 });
  if (await p.isVisible('#dl')) await p.click('#df button');
  await p.click('nav [data-v=semana]');
  const dias = () => p.locator('#wk .col').evaluateAll(L => L.map(c => c.dataset.k.slice(-2)).join());
  assert.equal(await dias(), '04,05,06');
  assert.ok(await p.evaluate(() => { const s = document.getElementById('wkS'); return s.scrollWidth <= s.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }), 'nada se corta');
  await p.click('#wkD button:nth-child(6)'); assert.equal(await dias(), '08,09,10');
  await p.click('#wkD button:nth-child(1)');
  const pasa = x => p.evaluate(x => { const s = document.getElementById('wkS'), t = (n, X) => { const o = new Touch({ identifier: 1, target: s, clientX: X, clientY: 300 }); s.dispatchEvent(new TouchEvent(n, { touches: n === 'touchend' ? [] : [o], changedTouches: [o], bubbles: true })); }; t('touchstart', 200); t('touchend', 200 + x); }, x);
  await pasa(-120); assert.equal(await dias(), '07,08,09');
  await pasa(-120); await pasa(-120); assert.equal(await dias(), '11,12,13', 'sigue en la otra semana');
  assert.deepEqual(p.errores, []);
});

test('objetivos: entrenar 4 veces por semana y un libro cada 2 meses', async () => {
  const p = await abrir();
  assert.match(await p.textContent('#cObj'), /Entrenar 4 veces por semana.*0 de 6 libros en 2027/s);
  await p.click('#cObj [data-a=entrena]');
  assert.equal(await p.inputValue('#dc .tt'), 'Entrenar'); await p.click('#df button:first-child');
  await p.click('#cLectura [data-a=libro]');
  await p.fill('#fT', 'Libro de prueba'); await p.fill('#fP', '280'); await p.click('#df .go');
  assert.match(await p.textContent('#cObj'), /Faltan 280 páginas para el 28 de febrero: 5 por día/);
  await p.click('#cLectura [data-n="10"]');
  assert.match(await p.textContent('#cObj'), /Faltan 270/);
  await p.click('#cLectura [data-a=libro]'); await p.click('#df >> text=Lo terminé');
  assert.match(await p.textContent('#cObj'), /1 de 6 libros/);
  assert.deepEqual(p.errores, []);
});

// La versión web usa la base de Claude: responde tarde, entrega datos congelados y avisa a todos los equipos.
async function abrirWeb(ctx, base, outlook) {
  const p = await ctx.newPage(); p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  await p.addInitScript(con => {
    const oyen = {}, helar = o => { if (o && typeof o === 'object') { Object.values(o).forEach(helar); Object.freeze(o); } return o; };
    const foto = (docs, fromCache) => ({ metadata: { fromCache }, docs: Object.entries(docs).map(([id, d]) => ({ id, exists: true, data: () => helar(structuredClone(d)) })) });
    window.llega = (c, docs) => oyen[c]?.(foto(docs, false));
    const db = {
      collection: c => ({ onSnapshot: f => { oyen[c] = f; f(foto({}, true)); leer_(c).then(d => f(foto(d, false))); } }),
      doc: x => ({ set: d => escribir_(x, d), delete: () => escribir_(x, null) })
    };
    const mcp = { callTool: async (s, t, x) => { const r = await outlook_(s, t, x); if (r.error) throw r.error; return { content: r.map(o => ({ type: 'text', text: JSON.stringify(o) })) }; } };
    window.claude = { use: async n => n === 'db' ? db : n === 'mcp' && con ? mcp : n === 'dictation' && window.dicF || n === 'sample' && window.samF || null };
  }, !!outlook);
  await p.goto(base);
  await p.waitForFunction(() => !document.getElementById('aviso').textContent && document.querySelector('#cAgenda .ev'));
  return p;
}
test('web: dos equipos se ven al instante y no se pisan', async () => {
  const datos = { base: { main: RUTINA } }, ctx = await navegador.newContext({ timezoneId: 'America/Lima', locale: 'es-PE', viewport: { width: 1280, height: 900 } });
  const espera = ms => new Promise(r => setTimeout(r, ms));
  await ctx.exposeFunction('leer_', async c => { await espera(150); return datos[c] || {}; });
  await ctx.exposeFunction('escribir_', async (x, d) => {
    await espera(60);
    const [c, i] = x.split('/'); datos[c] ||= {};
    if (d) datos[c][i] = d; else delete datos[c][i];
    await Promise.all(ctx.pages().map(p => p.evaluate(([c, v]) => window.llega(c, v), [c, datos[c]])));
  });
  await ctx.clock.setFixedTime(AHORA);
  const [a, b] = await Promise.all([abrirWeb(ctx, url), abrirWeb(ctx, url)]);
  for (let i = 0; i < 4; i++) await a.click('#cLectura [data-n="5"]');
  await b.waitForFunction(() => /20 \/ 20/.test(document.getElementById('cLectura').textContent));
  await digo(b, 'Comprar flores');
  await a.waitForFunction(() => /Comprar flores/.test(document.getElementById('cAgenda').textContent));
  await aHoy(b); await b.fill('#t0', 'Informe'); await b.press('#t0', 'Tab');
  await a.waitForFunction(() => document.getElementById('t0').value === 'Informe');
  assert.match(await a.textContent('#cLectura'), /20 \/ 20/);
  await a.click('nav [data-v=yo]'); await a.click('#cEdHab .chip'); await a.fill('#fT', 'Leer'); await a.click('#df .go');
  await b.waitForFunction(() => /Leer/.test(document.getElementById('cHabitos').textContent));
  assert.deepEqual([a.errores, b.errores], [[], []]);
  assert.deepEqual(Object.keys(datos.base.main.items), Object.keys(RUTINA.items));
  await ctx.close();
});

test('los eventos de Outlook se traen una sola vez; después la agenda es propia y se edita aquí', async () => {
  const datos = { base: { main: RUTINA } }, pedidos = [], cambios = [];
  const ev = (k, t, a, b, o = {}) => ({ id: `id-${k}-${t}-${a}`, subject: t + ' ', start: { dateTime: `${k}T${a}:00.0000000`, timeZone: 'SA Pacific Standard Time' }, end: { dateTime: `${k}T${b}:00.0000000`, timeZone: 'SA Pacific Standard Time' }, showAs: 'busy', isAllDay: false, isCancelled: false, location: null, ...o });
  const dia = k => [...Array(6)].map((_, i) => ev(k, 'Bloque ' + i, `0${i + 4}:00`, `0${i + 4}:30`)).concat(ev(k, 'Proyecto IA', '18:00', '19:00', { categories: ['Categoría Púrpura'] }), ev(k, 'Anulado', '20:00', '21:00', { isCancelled: true }));
  const mas = (k, n) => new Date(Date.parse(k + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
  let falla = null;
  const ctx = await navegador.newContext({ timezoneId: 'America/Lima', locale: 'es-PE', viewport: { width: 1280, height: 2100 } });
  await ctx.exposeFunction('leer_', c => datos[c] || {});
  await ctx.exposeFunction('escribir_', async (x, d) => { const [c, i] = x.split('/'); datos[c] ||= {}; if (d) datos[c][i] = d; else delete datos[c][i]; });
  await ctx.exposeFunction('outlook_', async (s, t, x) => {
    assert.equal(s, 'Microsoft 365');
    if (t !== 'outlook_calendar_search') { cambios.push([t, x]); return [{ ok: true }]; }
    if (falla) return { error: falla };
    const k = x.afterDateTime.slice(0, 10);
    pedidos.push([k, x.offset]);
    const L = [...Array(7)].flatMap((_, i) => dia(mas(k, i))).concat({ ...ev(k, 'Feriado inventado', '00:00', '00:00'), end: { dateTime: mas(k, 1) + 'T00:00:00' }, isAllDay: true });
    return [...L.slice(x.offset, x.offset + 25), { moreResults: true, totalResultCount: L.length }];
  });
  await ctx.clock.setFixedTime(AHORA);
  const p = await abrirWeb(ctx, url, true);
  await p.waitForFunction(() => typeof S !== 'undefined' && S.yo.main?.propio, null, { timeout: 60000 }); assert.match(await msg(p), /eventos copiados.*ya no depende de Outlook/);
  for (let i = 0; i < 100 && Object.keys(datos.cal || {}).length < 53; i++) await new Promise(r => setTimeout(r, 50));
  const S1 = Object.keys(datos.cal).sort(); assert.deepEqual([S1.at(-1), S1.includes('2026-12-28')], ['2027-12-27', true], 'todo el año');
  assert.deepEqual(pedidos.filter(x => x[0] === '2027-01-04').map(x => x[1]).sort((a, b) => a - b), [0, 25, 50]);
  assert.equal(datos.cal['2027-01-04'].ev.length, 7 * 7 + 1, 'sin los anulados');
  if (await p.isVisible('#dl')) await p.click('#df button');
  assert.ok(!/Almuerzo|Gym/.test(await p.textContent('#cAgenda')), 'la rutina inicial deja su lugar a los eventos');
  await p.click('nav [data-v=semana]');
  const color = (t, k) => p.locator(`.bk[aria-label^="${t}"][data-k="${k}"]`).evaluate(b => [b.style.getPropertyValue('--c'), b.classList.contains('pas')]);
  assert.deepEqual(await color('Proyecto IA', '2027-01-07'), ['#d6d1f9', false], 'el color de su categoría');
  assert.deepEqual(await color('Bloque 0', '2027-01-04'), ['#fbd5b0', true], 'lo pasado se apaga');
  const horas = (t, k) => p.evaluate(([t, k]) => plan(k).filter(x => x.t === t).map(x => T(x.s)), [t, k]);
  await arrastrar(p, '.bk[aria-label^="Proyecto IA"][data-k="2027-01-07"]', '2027-01-08', 1200);
  assert.match(await p.textContent('#dc'), /Antes: jueves 7.*18:00.*Ahora: viernes 8.*20:00 a 21:00/s); assert.deepEqual(await horas('Proyecto IA', '2027-01-07'), ['18:00'], 'nada cambia antes de confirmar');
  await p.click('#df .go'); assert.deepEqual([await horas('Proyecto IA', '2027-01-07'), await horas('Proyecto IA', '2027-01-08')], [[], ['18:00', '20:00']]);
  // Toda la serie: mismo día de la semana y hora, de ahí en adelante; y se deshace.
  await p.click('.bk[aria-label^="Proyecto IA"][data-k="2027-01-06"]'); assert.match(await p.textContent('#dc'), /Tipo.*También los 51 miércoles que siguen.*Se alargó 30 min.*Otro día con espacio/s, 'se edita igual que uno nuevo'); await p.fill('#fS', '12:00'); await p.fill('#fT', 'Mi proyecto'); await p.check('#fT2'); await p.click('#df .go'); await p.waitForFunction(() => /Antes:/.test(document.getElementById('dc').textContent)); await p.click('#df .go');
  assert.match(await msg(p), /52 bloques cambiados/); assert.deepEqual([await horas('Mi proyecto', '2027-01-06'), await horas('Mi proyecto', '2027-06-09'), await horas('Mi proyecto', '2027-01-05')], [['12:00'], ['12:00'], []]);
  await p.click('#aviso button'); assert.deepEqual([await horas('Mi proyecto', '2027-06-09'), await horas('Proyecto IA', '2027-06-09')], [[], ['18:00']]);
  await p.click('.bk[aria-label^="Proyecto IA"][data-k="2027-01-05"]'); await p.click('#dc >> text=Quitar'); await p.waitForFunction(() => /^Quitar/.test(document.getElementById('dt').textContent)); await p.click('#df .go'); assert.deepEqual([await horas('Proyecto IA', '2027-01-05'), await horas('Proyecto IA', '2027-01-12')], [[], ['18:00']], 'solo esa fecha');
  // Al volver a abrir no lee Outlook, y no se escribió nada en él.
  for (let i = 0; i < 100 && datos.cal['2027-01-04'].ev.some(x => x.k === '2027-01-05' && /Proyecto/.test(x.t)); i++) await new Promise(r => setTimeout(r, 50));
  const n = pedidos.length, q = await abrirWeb(ctx, url, true); await q.waitForFunction(() => typeof S !== 'undefined' && S.cal['2027-01-04']); assert.deepEqual(await q.evaluate(() => plan('2027-01-05').some(x => x.t === 'Proyecto IA')), false); assert.equal(pedidos.length, n); assert.deepEqual(cambios, []);
  // Traer otra vez avisa que se pierden los cambios, y si Outlook falla no se toca nada.
  if (await q.isVisible('#dl')) await q.click('#df button'); falla = { code: 'needs_reauth', message: 'x' }; await q.click('nav [data-v=yo]'); await q.click('text=Traer otra vez de Outlook'); assert.match(await q.textContent('#dc'), /se pierden/); await q.click('#df .go');
  await q.waitForFunction(() => /Vuelve a conectarla/.test(document.getElementById('aviso').textContent)); assert.equal(await q.evaluate(() => plan('2027-01-05').some(x => x.t === 'Proyecto IA')), false);
  assert.deepEqual([...p.errores, ...q.errores], []);
  await ctx.close();
});

test('cambiar el tipo de día pide confirmar, y se puede deshacer', async () => {
  const datos = { base: { main: RUTINA } }, hechos = []; let ev = ['2027-01-04', '2027-01-11'].flatMap(semTipos);
  const f = (k, m) => ({ dateTime: `${k}T${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`, timeZone: 'SA Pacific Standard Time' }), min = d => +d.slice(11, 13) * 60 + +d.slice(14, 16);
  const ctx = await navegador.newContext({ timezoneId: 'America/Lima', locale: 'es-PE', viewport: { width: 1280, height: 2100 } });
  await ctx.exposeFunction('leer_', c => datos[c] || {});
  await ctx.exposeFunction('escribir_', async (x, d) => { const [c, i] = x.split('/'); if (c === 'cal') hechos.push(i); datos[c] ||= {}; if (d) datos[c][i] = d; else delete datos[c][i]; });
  await ctx.exposeFunction('outlook_', async (s, t, x) => {
    if (t === 'outlook_calendar_search') { const a = x.afterDateTime.slice(0, 10), b = x.beforeDateTime.slice(0, 10), L = ev.filter(e => e.k >= a && e.k < b); return [...L.slice(x.offset, x.offset + 25).map(e => ({ id: e.i, subject: e.t, start: f(e.k, e.s), end: f(e.k, e.e), showAs: 'busy', location: e.l || '', categories: [] })), { totalResultCount: L.length }]; }
    throw new Error('la página no debe escribir en Outlook');
  });
  const o = '2026-12-05'; for (const [n, s, e, l] of [['Alistarse', 260, 290], ['Ir a entrenar', 290, 360], ['Entrenamiento - Pierna', 360, 480, 'Gimnasio Este'], ['Desayuno', 480, 540], ['Salida', 540, 630], ['Regresar a casa', 630, 720], ['Almuerzo', 720, 780]]) ev.push({ i: 'v' + s, t: n, k: o, s, e, l });
  await ctx.clock.setFixedTime(new Date('2027-01-04T04:00:00-05:00'));
  const p = await abrirWeb(ctx, url, true);
  await p.waitForFunction(() => typeof S !== 'undefined' && S.yo.main?.propio, null, { timeout: 60000 }); await new Promise(r => setTimeout(r, 1500)); hechos.length = 0; const cal = () => p.evaluate(() => Object.values(S.cal).flatMap(w => w.ev));
  if (await p.isVisible('#dl')) await p.click('#df button');
  const foto = async k => (await cal()).filter(e => e.k === k).map(e => e.t + e.s + '-' + e.e).sort(), antes = await foto('2027-01-08');
  await p.click('#cObj >> text=Descansar el viernes');
  assert.match(await p.textContent('#dc'), /Quedas con 4 entrenos.*Se quita.*Entrenamiento.*Cambia.*Alistarse/s);
  assert.equal(hechos.length, 0, 'nada cambia antes de confirmar');
  await p.click('#df .go');
  await p.waitForFunction(() => /Viernes 8: casa, sin entreno/.test(document.getElementById('aviso').textContent));
  assert.deepEqual(await foto('2027-01-08'), ['Alistarse390-420', 'Cena1050-1110', 'Desayuno420-480', 'Trabajo480-1020']);
  await p.click('#aviso button');
  await p.waitForFunction(() => /volvió como estaba/.test(document.getElementById('aviso').textContent));
  assert.deepEqual(await foto('2027-01-08'), antes);
  // Órdenes habladas sobre los bloques propios: preguntan antes y se deshacen.
  const quieto = async () => { for (let n = -1; n !== hechos.length;) { n = hechos.length; await new Promise(r => setTimeout(r, 400)); } }; // que termine de guardarse lo anterior
  const orden = async (x, bien) => { await quieto(); const n = hechos.length; await llena(p, x); await p.click('[data-q=q]'); const t = await resp(p).textContent(); await quieto(); assert.equal(hechos.length, n, 'sin confirmar no cambia nada: ' + hechos.slice(n)); await toco(p); await p.waitForFunction(r => new RegExp(r).test(document.getElementById('charla').lastElementChild.textContent), bien); return t; };
  const vuelve = async () => { await toco(p, 'Deshacer'); await p.waitForFunction(() => /volvió como estaba|Aquí no pasó nada/i.test(document.getElementById('charla').lastElementChild.textContent)); };
  const jue = await foto('2027-01-07'); assert.match(await orden('Cancela la cena del jueves.', 'Cena salió'), /Quitar Cena.*Jueves/s); assert.deepEqual(await foto('2027-01-07'), jue.filter(x => !/^Cena/.test(x))); await vuelve(); assert.deepEqual(await foto('2027-01-07'), jue);
  await ctx.clock.setFixedTime(new Date('2027-01-04T06:00:00-05:00')); const lun = await foto('2027-01-04'), min1 = L => Object.fromEntries(L.map(x => { const m = x.match(/^(.*?)(\d+)-(\d+)$/); return [m[1] + (m[1] === 'Regresar a casa' ? m[2] > 900 : ''), [+m[2], +m[3]]]; })), a1 = min1(lun);
  assert.match(await orden('me demoré diez minutos', 'corrido 10 min'), /Demora de 10 min.*Entrenamiento/s); const b1 = min1(await foto('2027-01-04')); assert.equal(b1.Entrenamiento[1], a1.Entrenamiento[1] + 10); assert.deepEqual(b1.Trabajo, a1.Trabajo, 'el trabajo no se corre'); assert.deepEqual(b1.Cena, a1.Cena, 'un espacio libre absorbe la demora'); await vuelve(); assert.deepEqual(await foto('2027-01-04'), lun);
  await ctx.clock.setFixedTime(new Date('2027-01-04T04:00:00-05:00'));
  // Sin oficina hasta una fecha: junta los días, pide confirmar una sola vez y se deshace
  const todo = async () => JSON.stringify((await cal()).map(e => [e.k, e.t, e.s, e.e, e.l || '']).sort()), orig = await todo(); await quieto(); const n0 = hechos.length;
  const pide = async x => { await llena(p, x); await p.click('[data-q=q]'); };
  assert.deepEqual(await p.evaluate(() => S.cal['2027-01-04'].ev.filter(x => x.k === '2027-01-06').map(x => x.t).includes('Ir al trabajo')), true);
  await pide('Hasta el 8 de enero no voy a la oficina');
  assert.match(await resp(p).textContent(), /Sin oficina hasta el 8 de enero.*Lunes, 4.*Ir al trabajo.*Miércoles, 6.*Ir al trabajo/s); await quieto(); assert.equal(hechos.length, n0);
  await toco(p); await p.waitForFunction(() => /desde casa hasta el 8 de enero/.test(document.getElementById('charla').lastElementChild.textContent));
  { const ev = await cal(); assert.equal(ev.some(e => e.k >= '2027-01-04' && e.k <= '2027-01-08' && e.t === 'Ir al trabajo'), false); assert.ok(ev.some(e => e.k === '2027-01-11' && e.t === 'Ir al trabajo'), 'la semana siguiente no cambia'); }
  await vuelve(); assert.equal(await todo(), orig);
  // Salida con una persona especial: copia la mañana de la última vez, aunque haya que buscarla en semanas viejas
  const sab = await foto('2027-01-09'), n1 = (await new Promise(r => setTimeout(r, 1200)), hechos.length); await pide('salida el sábado');
  assert.match(await resp(p).textContent(), /Salidas: sábado.*sábado, 5 de diciembre.*Cambia.*Entrenamiento 06:00 a 08:00, en Gimnasio Este.*Se agrega.*Salida 09:00 a 10:30/s); assert.equal(hechos.length, n1);
  await toco(p); await p.waitForFunction(() => /Salidas quedó en tu sábado/.test(document.getElementById('charla').lastElementChild.textContent));
  assert.deepEqual(await foto('2027-01-09'), ['Alistarse260-290', 'Desayuno480-540', 'Entrenamiento360-480', 'Ir a entrenar290-360', 'Regresar a casa630-720', 'Salida540-630']);
  assert.deepEqual(await p.evaluate(() => { const x = plan('2027-01-09').find(x => x.t === 'Salida'); return [x.a, colores(x)[0], x.fix, palabra('2027-01-09').x.t, area('Entrenar con ella')]; }), ['salida', '#f7c2e0', true, 'Salida', 'salud']);
  await vuelve(); assert.deepEqual(await foto('2027-01-09'), sab);
  // Un gimnasio por tipo de día
  await p.click('nav [data-v=yo]'); await p.fill('#gC', 'Gimnasio Norte'); await p.locator('#gC').blur(); await p.click('#df button >> text=Cancelar');
  await p.fill('#gO', 'Gimnasio Sur'); await p.locator('#gO').blur(); assert.match(await p.textContent('#dc'), /en Gimnasio Norte.*en Gimnasio Sur/s);
  await p.click('#df .go'); await p.waitForFunction(() => /Gimnasio corregido/.test(document.getElementById('aviso').textContent));
  const L1 = await cal(), l = k => L1.find(e => e.k === k && e.t === 'Entrenamiento').l; assert.deepEqual([l('2027-01-05'), l('2027-01-11')], ['Gimnasio Norte', 'Gimnasio Sur']);
  assert.deepEqual(p.errores, []);
  await ctx.close();
});

// ---------- Conversar ----------
const DIA = k => [['Alistarse', 300, 330], ['Trabajo', 480, 720], ['Almuerzo', 720, 780], ['Trabajo', 780, 1050], ['Regresar a casa', 1050, 1080], ['Entrenamiento', 1095, 1170], ['Proyecto IA', 1170, 1260], ['Cena', 1260, 1320]].map(([t, s, e]) => ({ i: t + s + k, t: t + ' ', k, s, e, c: '' }));
const calDia = () => ({ '2026-12-28': { n: 3, v: 1, ev: [28, 29, 30, 31].flatMap(d => DIA('2026-12-' + d)) }, '2027-01-04': { n: 3, v: 1, ev: [4, 5, 6, 7, 8].flatMap(d => DIA('2027-01-0' + d)) } });
const horas = (p, k = '2027-01-04') => p.evaluate(k => Object.fromEntries(plan(k).map(x => [x.t.trim() + (x.t.trim() === 'Trabajo' ? x.s < 700 ? 1 : 2 : ''), T(x.s) + '-' + T(x.e)])), k);
const cerrado = async p => { if (await p.isVisible('#dl')) await p.click('#df button'); };

test('"crea un evento de bañarme luego del entrenamiento": el nombre limpio, a esa hora, y el resto se reacomoda', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p); const antes = await horas(p);
  assert.match(await digo(p, 'Crea un evento de bañarme luego del entrenamiento'), /Se bañará hoy, de 19:30 a 20:00.*justo después de Entrenamiento.*Proyecto IA: 20:00 a 21:00, 30 min menos/s);
  assert.deepEqual(await horas(p), antes, 'nada cambia sin confirmar'); await digo(p, 'sí'); const h = await horas(p);
  assert.deepEqual([h['Bañarse'], h['Proyecto IA'], h.Cena, h.Entrenamiento, h.Trabajo2], ['19:30-20:00', '20:00-21:00', '21:00-22:00', '18:15-19:30', '13:00-17:30']);
  await digo(p, 'mejor que dure 20 minutos'); assert.match(await resp(p).textContent(), /de 19:30 a 19:50/, 'corrige lo que acaba de poner'); await digo(p, 'dale'); assert.equal((await horas(p))['Bañarse'], '19:30-19:50');
  await digo(p, 'deshaz eso'); assert.deepEqual(await horas(p), antes);
  const t = f => p.evaluate(f => { const r = entiende(f); return [r.t, r.k.slice(8), r.s === null ? null : T(r.s), r.dur]; }, f);
  assert.deepEqual(await t('quiero que agregues una cita con el doctor el jueves de 3 a 4 de la tarde'), ['Cita con el doctor', '07', '15:00', 60]);
  assert.deepEqual(await t('ponme en la agenda ducharme antes de la cena'), ['Ducharme', '04', '21:00', 30]);
  assert.deepEqual(await t('recuérdame llamar a mi mamá en dos horas'), ['Llamar a mi mamá', '04', '12:00', 10]);
  assert.deepEqual(await t('Agéndame estudiar inglés el sábado de 9 a 11 por favor'), ['Estudiar inglés', '09', '09:00', 120]);
  assert.deepEqual(await t('necesito ir al banco mañana después del almuerzo'), ['Ir al banco', '05', '13:00', 60]);
  assert.deepEqual(p.errores, []);
});
test('obedece la hora dicha: lo flexible se corre, lo fijo no, y no duplica', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p);
  await digo(p, 'llevar el carro al taller hoy de 6 a 7 pm'); await toco(p); const h = await horas(p); assert.equal(Object.entries(h).find(([t]) => /taller/.test(t))[1], '18:00-19:00'); assert.equal(h.Entrenamiento, '19:00-20:15'); assert.equal(h.Trabajo2, '13:00-17:30');
  assert.match(await digo(p, 'entrenar mañana a las 5 de la tarde'), /Ya tiene Entrenamiento mañana, de 18:15.*Pasarlo.*Agregar otro/s); await toco(p); await toco(p); assert.equal((await horas(p, '2027-01-05')).Entrenamiento, '17:00-18:15'); assert.equal(Object.keys(await horas(p, '2027-01-05')).length, 8, 'no se duplica');
  assert.match(await digo(p, 'bañarme y luego leer mañana a las 9 de la noche'), /Se bañará mañana, de 20:30 a 21:00.*Leerá mañana, de 21:00/s); assert.deepEqual(p.errores, []);
});
test('cuenta lo que hace: empezar y terminar lo marcan cumplido, y ajustan el horario', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T18:40:00-05:00'), extra: { cal: calDia() } }); await cerrado(p), await p.evaluate(() => { window.v1 = t => { const x = plan(today()).find(x => x.t.trim() === t); return estado(today(), x).v; }; });
  assert.match(await digo(p, 'Jarvis, ya estoy empezando a entrenar'), /Entrenamiento.*Empezó 25 min después.*¿Lo ajusto de 18:40 a 19:55/s); assert.equal(await p.evaluate(() => v1('Entrenamiento')), 1, 'marcado al decirlo');
  await digo(p, 'sí'); let h = await horas(p); assert.deepEqual([h.Entrenamiento, h['Proyecto IA'], h.Cena], ['18:40-19:55', '19:55-21:00', '21:00-22:00']); assert.equal(await p.evaluate(() => v1('Entrenamiento')), 1, 'sigue cumplido tras moverse');
  assert.match(await digo(p, 'ya almorcé'), /Almuerzo/); assert.equal(await p.evaluate(() => v1('Almuerzo')), 1);
  assert.match(await digo(p, 'hoy no fui a trabajar'), /Trabajo.*no cumplido/); assert.equal(await p.evaluate(() => v1('Trabajo') ?? S.days[today()].est[plan(today()).filter(x => x.t.trim() === 'Trabajo')[1].id + 780]), 0);
  assert.match(await digo(p, 'ayer no entrené'), /agenda de ayer|no lo tenía/i);
  assert.match(await digo(p, 'estoy muy cansado'), /Cómo estás.*Proyecto IA/s); assert.equal(await p.evaluate(() => S.days[today()].energia), 1); await toco(p, 'Aligerar mi día'); await toco(p); assert.equal((await horas(p))['Proyecto IA'], undefined);
  assert.match(await digo(p, 'leí 12 páginas'), /12/); assert.equal(await p.evaluate(() => S.days[today()].leo), 12); assert.match(await digo(p, 'pon un foco de 30 minutos'), /lo quitamos.*Reservar 30 min/s);
  assert.match(await digo(p, '¿estoy libre a las 9 de la noche?'), /^No, señor.*Cena/); assert.match(await digo(p, '¿qué me recomiendas?'), /señor/); assert.match(await digo(p, '¿qué puedes hacer?'), /como a una persona/); assert.match(await digo(p, 'gracias'), /./); assert.deepEqual(p.errores, []);
});
test('lo corto no ocupa espacio: se ve en el día y la semana, y se tacha hablando', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p); const antes = await horas(p);
  assert.match(await digo(p, 'comprar flores'), /pequeños pendientes de hoy.*Regresar a casa/s); await p.waitForFunction(() => Object.values(disco.lista)[0]?.mini); assert.deepEqual(await horas(p), antes);
  await digo(p, 'pagar el recibo del celular mañana'); assert.match(await p.textContent('#cAgenda'), /Pequeños pendientes.*Comprar flores.*Cerca de las 17:30/s); assert.doesNotMatch(await p.textContent('#cLista'), /Comprar flores/);
  await p.click('nav [data-v=semana]'); assert.deepEqual(await p.locator('.mn').allTextContents(), ['Comprar flores', 'Pagar recibo del celular']); await p.click('nav [data-v=hoy]');
  assert.match(await digo(p, 'ya compré las flores'), /Comprar flores/); assert.equal(await p.evaluate(() => Object.values(S.lista).find(x => /flores/.test(x.t)).d), true);
  await p.clock.setFixedTime(new Date('2027-01-06T09:00:00-05:00')); await p.evaluate(() => { cur = today(); draw(); }).catch(() => {}); assert.deepEqual(await p.evaluate(() => minis().map(x => [x.t, x.tarde])), [['Pagar recibo del celular', true]], 'lo no hecho pasa a hoy');
  await digo(p, 'comprar pan'); await toco(p, 'Que ocupe espacio'); assert.match(await resp(p).textContent(), /Comprará pan hoy, de \d\d:\d\d/); assert.deepEqual(p.errores, []);
});
test('tres prioridades ya propuestas y productividad de ahora, solo con lo confirmado', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T14:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p);
  assert.deepEqual(await p.evaluate(() => topDe(today()).map(x => x.t)), ['Proyecto IA: 1 h 30 min', 'Entrenar', 'Terminar lo más importante del trabajo']); assert.equal(await p.inputValue('#t1'), 'Entrenar');
  await p.fill('#t0', 'Informe'); await p.click('#cTop h2'); await p.waitForFunction(() => disco.days['2027-01-04']?.top?.[0].t === 'Informe'); assert.equal(await p.inputValue('#t2'), 'Terminar lo más importante del trabajo', 'las demás siguen');
  assert.equal((await p.evaluate(() => productividad())).P.some(x => x[0] === 'Horario'), false, 'sin confirmar no inventa'); assert.match(await p.textContent('#cProd'), /Confirma 2 actividades/);
  await digo(p, 'ya almorcé'); await p.evaluate(() => { const x = plan(today()).find(x => x.s === 480), b = structuredClone(S.days[today()]); b.est[x.id + 480] = 0; set('days/' + today(), b); draw(); });
  const v = await p.evaluate(() => productividad()); assert.deepEqual(v.P[0].slice(0, 2).map(x => typeof x === 'number' ? Math.round(x * 100) : x), ['Horario', 11]); assert.match(await p.textContent('#cProd'), /Productividad ahora.*Horario11%.*Prioridades0 de 3/s); assert.deepEqual(p.errores, []);
});
test('sigue el hilo, entiende dos cosas en una frase y errores de escritura', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T14:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p); const R = async t => (await digo(p, t));
  assert.match(await R('¿qué tengo mañana?'), /mañana trabaja/i); assert.match(await R('¿y el jueves?'), /jueves, 7 de enero/i); assert.match(await R('¿va a llover mañana?'), /°/); assert.match(await R('¿y el viernes?'), /viernes 8 se esperan/i, 'sigue hablando del clima');
  await R('ya almorcé y me siento cansado'); assert.match(await p.textContent('#charla'), /Almuerzo.*Cómo estás/s); assert.equal(await p.evaluate(() => S.days[today()].energia), 2);
  await R('agenda algo'); assert.match(await R('cine el jueves a las 9 y media de la noche'), /Cine: el jueves 7, de 21:30/); await R('dale'); assert.match(await R('cancélalo'), /Quitar Cine/); await R('sí'); assert.equal((await horas(p, '2027-01-07')).Cine, undefined);
  assert.match(await R('entrenamineto mañana a las 5'), /Ya tiene Entrenamiento mañana/); await R('no'); assert.match(await R('¿a qué hora es la cena?'), /Su cena es hoy, de 21:00/); assert.match(await R('pásalo a las 8'), /Ahora: lunes 4, 20:00 a 21:00/s); await R('no');
  await R('intercambia proyecto IA con la cena'); await toco(p); const h = await horas(p); assert.deepEqual([h.Cena, h['Proyecto IA']], ['19:30-20:30', '20:30-22:00']);
  await R('corre todo 30 minutos'); await toco(p); assert.equal((await horas(p)).Entrenamiento, '18:45-20:00'); assert.deepEqual(p.errores, []);
});
test('charla como una persona: cuentas, fechas, consejos y respuestas con tacto, sin inventar', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T14:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p); const R = t => digo(p, t);
  assert.match(await R('¿cuánto es 15% de 240?'), /36/); assert.match(await R('45 por 12 más 3'), /543/); assert.match(await R('¿cuántos días faltan para navidad?'), /355 días.*sábado/); assert.match(await R('tengo hambre'), /Cena es a las 21:00/);
  assert.match(await R('¿qué hice hoy?'), /No tengo nada confirmado/); assert.match(await R('¿cuánto entrené esta semana?'), /0 min/); assert.match(await R('¿qué opinas de mi día?'), /ocupadas/); assert.match(await R('¿qué día estoy más libre?'), /más libre es el (sábado|domingo)/);
  assert.match(await R('ya no quiero vivir'), /113/); assert.match(await R('me siento solo'), /confianza/); assert.match(await R('hola'), /señor/i); assert.match(await R('gracias jarvis'), /señor/); assert.match(await R('¿quién ganó el mundial?'), /agenda|inventarla|funciones/);
  await R('creo que debería leer más'); await R('sí'); await p.waitForFunction(() => Object.keys(disco.notas).length === 1); assert.deepEqual((await disco(p)).items, {}, 'charlar no agenda nada');
  assert.deepEqual(await p.evaluate(() => ['almuerzo con mi jefe', 'comprar 2 panes', 'reunión 10-11', 'llamar al 999'].map(t => cuentaDe(limpia(t)))), [null, null, null, null]); assert.deepEqual(p.errores, []);
});
test('más charla: lo que ya hizo, avisos repetidos, feriados y distinguir contar de pedir', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T14:00:00-05:00'), extra: { cal: calDia() } }); await cerrado(p); const R = t => digo(p, t);
  assert.match(await R('ya me bañé'), /¿Lo anoto como hecho\?/); await R('sí'); assert.deepEqual(await p.evaluate(() => Object.values(disco.lista).map(x => [x.t, x.d])), [['Bañarme', true]]);
  assert.match(await R('recuérdame tomar agua cada 2 horas'), /3 avisos hoy.*16:00, 18:00 y 20:00/s); await R('sí'); assert.equal(await p.evaluate(() => Object.values(disco.lista).filter(x => x.t === 'Tomar agua').length), 3);
  assert.match(await R('¿qué tengo entre 3 y 5?'), /15:00 a 17:00 tiene Trabajo/); assert.match(await R('¿y después?'), /Regresar a casa.*Entrenamiento/); assert.match(await R('¿qué fecha es hoy?'), /lunes, 4 de enero/);
  assert.match(await R('mañana es feriado'), /Le libero mañana/); await R('sí'); assert.equal(await p.evaluate(() => plan('2027-01-05').filter(x => x.t.trim() === 'Trabajo').length), 0); await R('deshacer'); assert.equal(await p.evaluate(() => plan('2027-01-05').filter(x => x.t.trim() === 'Trabajo').length), 2);
  assert.match(await R('el jefe está de mal humor'), /guarde como nota/); await R('no'); assert.match(await R('la reunión es mañana a las 3 de la tarde'), /Reunión: mañana, de 15:00/); await R('no'); assert.match(await R('mañana trabajo desde casa'), /Ya está así|cómo quedaría|horas para/i);
  assert.deepEqual((await disco(p)).items, {}); assert.deepEqual(p.errores, []);
});
// Entrena lunes, martes, jueves, viernes y sábado.
const calEnt = () => { const c = calDia(); for (const w in c) c[w].ev = c[w].ev.filter(x => !(x.t.trim() === 'Entrenamiento' && new Date(x.k + 'T12:00').getDay() === 3)); c['2027-01-04'].ev.push(...[['Alistarse', 300, 330], ['Ir a entrenar', 330, 360], ['Entrenamiento - Calistenia y estiramiento', 360, 450], ['Desayuno', 480, 540], ['Ordenar cuarto', 570, 600], ['Almuerzo', 720, 780]].map(([t, s, e]) => ({ i: t + 's', t, k: '2027-01-09', s, e, c: '' }))); return c; };
const semana = (p, k = '2027-01-04') => p.evaluate(k => rutina(k).A.map(z => z.t).join(' '), k);
test('la rutina cumple los 4 grupos, sin cardio tras piernas ni pecho junto a espalda, y obedece al usuario', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T14:00:00-05:00'), extra: { cal: calEnt() } }); await cerrado(p); const R = t => digo(p, t);
  assert.equal(await semana(p), 'pecho piernas espalda cardio otro'); assert.match(await p.textContent('#cObj .rut'), /Pecho.*Piernas.*Espalda.*Estiramientos y cardio.*Calistenia/s); assert.match(await p.textContent('#cAgenda'), /Entrenamiento: pecho/);
  assert.match(await R('hoy entreno piernas'), /piernas.*Reacomodé.*martes, pecho/s); assert.equal(await semana(p), 'piernas pecho espalda cardio otro');
  assert.match(await R('¿puedo correr mañana?'), /No se lo recomiendo.*piernas/s); await R('no'); assert.match(await R('mañana quiero hacer cardio'), /le costaría correr/); await R('no'); assert.equal(await semana(p), 'piernas pecho espalda cardio otro', 'no aplica lo que no conviene sin confirmar');
  await R('el jueves me toca pecho'); assert.equal(await semana(p), 'piernas espalda pecho cardio otro'); assert.match(await R('¿qué entreno mañana?'), /Mañana toca espalda/); assert.match(await R('mi rutina'), /Lunes: piernas.*Jueves: pecho/s);
  await R('deshacer'); assert.equal(await semana(p), 'piernas pecho espalda cardio otro'); assert.match(await R('me duele el pecho'), /106/); assert.match(await R('quiero un masaje de espalda el sábado a las 5'), /Masaje de espalda: el sábado 9, de 17:00/); await R('no');
  // Un día perdido: sus grupos vuelven a entrar en los que quedan. Cualquier combinación respeta las reglas.
  assert.equal(await p.evaluate(() => { let mal = 0, n = 0; const base0 = S.days; for (const a of GR5) for (const b of GR5) { S.days = { '2027-01-04': { ent: a }, '2027-01-07': { ent: b } }; const r = rutina('2027-01-04'), T = Object.fromEntries(r.A.map(z => [z.i, z.t])); n++; for (const i of [1, 4, 5]) { const f = { 1: [0], 4: [3], 5: [4] }[i]; for (const j of f) if (T[j] === 'piernas' && T[i] === 'cardio' || juntosNo(T[j], T[i])) mal++; } if (a !== b && r.falta.length) mal += 100; } S.days = base0; return n + ':' + mal; }), '25:0');
  assert.deepEqual((await disco(p)).items, {}); assert.deepEqual(p.errores, []);
});
test('entrenar deja anotado el grupo, y se puede corregir', async () => {
  const p = await abrir({ ahora: new Date('2027-01-05T18:20:00-05:00'), extra: { cal: calEnt() } }); await cerrado(p); const R = t => digo(p, t);
  assert.match(await R('estoy empezando a entrenar'), /Hoy toca piernas/); assert.equal(await p.evaluate(() => disco.days['2027-01-05'].entA), 'piernas');
  await toco(p, 'Fue otro grupo'); assert.match(await p.textContent('#dl'), /Qué entrena hoy.*Pecho.*Piernas/s); await p.click('#dl [data-g=espalda]'); assert.equal(await p.evaluate(() => tipoEnt(today())), 'espalda');
  await R('ayer entrené piernas'); assert.deepEqual(await p.evaluate(() => [disco.days['2027-01-04'].ent, tipoEnt('2027-01-04'), rutina().si.length]), ['piernas', 'piernas', 2]); assert.match(await R('¿cuándo entrené piernas por última vez?'), /ayer/); assert.deepEqual(p.errores, []);
});
test('un horario semanal nuevo se aplica solo una vez, y se deshace; y el mapa de Inversiones', async () => {
  const semanal = { id: 'x', wd: 6, desde: '2027-01-09', hasta: '2027-12-31', tit: 'Sábados nuevos', ev: [['Alistarse', 315, 345], ['Ir a entrenar', 345, 375], ['Entrenamiento - Pierna con Sol', 375, 465, 'Gimnasio Norte'], ['Desayuno', 465, 510], ['Sol', 510, 660, '', 'rosa'], ['Regresar a casa', 660, 690]] };
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), priv: { salida: 'Sol', semanal }, extra: { cal: calEnt(), yo: { main: { sem27: true } } } }); const ev = () => p.evaluate(() => plan('2027-01-09').map(x => x.t.trim() + ' ' + T(x.s)).join(', '));
  await p.clock.runFor(500); await cerrado(p); assert.match(await p.textContent('#charla'), /Sábados nuevos, listo, señor.*los quité: Ordenar cuarto.*06:15 a 07:45/s);
  assert.equal(await ev(), 'Alistarse 05:15, Ir a entrenar 05:45, Entrenamiento - Pierna con Sol 06:15, Desayuno 07:45, Sol 08:30, Regresar a casa 11:00, Almuerzo 12:00'); assert.equal(await semana(p), 'pecho cardio espalda otro piernas', 'las piernas pasan al sábado');
  await toco(p, 'Deshacer'); assert.match(await ev(), /Alistarse 05:00.*Ordenar cuarto/); await p.clock.runFor(45000); assert.match(await ev(), /Ordenar cuarto/, 'lo deshecho no vuelve'); await p.click('[data-v=mapas] >> visible=true'); await p.waitForFunction(() => Object.values(disco.mapas).some(m => m.t === 'Inversiones')); assert.equal(await p.evaluate(() => Object.keys(disco.mapas).length), 1, 'no repite los demás mapas'); assert.deepEqual(p.errores, []);
});
const conCruce = () => { const c = calDia(); c['2027-01-04'].ev.push({ i: 'cr1', t: 'Dentista', k: '2027-01-05', s: 1110, e: 1170, c: '' }, { i: 'cr2', t: 'Bañarse', k: '2027-01-05', s: 1150, e: 1180, c: '' }); return c; };
test('los cruces importantes se avisan al abrir, se corrigen al confirmar y se pueden aceptar', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { cal: conCruce() } }); await p.clock.runFor(500); await cerrado(p); const R = t => digo(p, t), n = () => p.evaluate(() => crucesCerca().length), hay = await n();
  assert.ok(hay > 0); assert.match(await p.textContent('#charla'), /cruces? en su horario.*se juntan.*¿Lo corrijo\?/s); const antes = await p.evaluate(() => JSON.stringify(S.cal)); assert.equal(antes, await p.evaluate(() => JSON.stringify(disco.cal)), 'nada cambia sin confirmar');
  assert.match(await R('¿tengo cruces?'), /se juntan/); await resp(p).locator('.go').click(); assert.ok(await n() < hay, 'corregir no crea otros'); await toco(p, 'Deshacer'); assert.equal(await n(), hay);
  await R('¿se me cruza algo mañana?'); await toco(p, 'Así está bien'); assert.ok(await n() < hay); assert.equal(await p.evaluate(() => disco.yo.main.cruOk.length), 1);
  // Comer en el camino, o una tarea dentro del trabajo, no se avisa.
  assert.deepEqual(await p.evaluate(() => [['Desayuno', 'comida', 'Ir al trabajo', 'ruta'], ['Proyecto Sol', 'proyectos', 'Trabajo', 'trabajo'], ['Cena', 'comida', 'Cena', 'comida'], ['Dentista', 'familia', 'Entrenamiento', 'salud']].map(([t, a, t2, a2]) => nivelCruce({ t, a, s: 500, e: 530 }, { t: t2, a: a2, s: 480, e: 600 }))), [1, 0, 2, 2]); assert.deepEqual(p.errores, []);
});
test('entiende horas reales, "estoy entrenando", recordatorios y preguntas del día', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T18:55:00-05:00'), extra: { cal: calDia() } }); await p.clock.runFor(500); await cerrado(p); const R = t => digo(p, t), real = t => p.evaluate(t => { const x = plan(today()).find(x => x.t.trim() === t), d = disco.days[today()]; return [d.est[x.id + x.s], d.real?.[x.id + x.s] || null]; }, t), antes = await horas(p);
  assert.match(await R('estoy entrenando'), /cumplido.*Le quedan 35 min, hasta las 19:30/s); assert.deepEqual(await horas(p), antes, 'no corre el día'); assert.deepEqual(await real('Entrenamiento'), [1, null]);
  await R('empecé a entrenar a las 6 y 10'); assert.deepEqual((await real('Entrenamiento'))[1], { s: 1090, e: 1165 }); await R('terminé de almorzar a la 1 y media'); assert.deepEqual((await real('Almuerzo'))[1], { s: 720, e: 810 });
  assert.match(await R('recuérdame sacar la ropa cuando llegue a casa'), /Sacar ropa/); assert.deepEqual(await horas(p), antes, 'un recordatorio no mueve nada');
  for (const [t, re] of [['¿qué tengo en la noche?', /Cena/], ['¿qué puedo cancelar hoy?', /flexible.*Proyecto IA/s], ['¿cuántas horas voy a trabajar esta semana?', /de trabajo, señor/], ['no me va a alcanzar el tiempo', /Lo que más pesa/], ['se me hizo tarde', /Cuánto más o menos/], ['quiero dormir a las 9', /a dormir a las 21:00/]]) assert.match(await R(t), re, t);
  await p.click('[data-v=semana] >> visible=true'); assert.equal(await p.locator('#q2, #charla2').count(), 0, 'en Semana no hay charla'); assert.deepEqual(p.errores, []);
});
test('un tratamiento cada dos días se agenda sin mover nada, y si falta una noche se corre toda la serie', async () => {
  const trato = { id: 't', nom: 'tratamiento', corto: 'las gotas', clave: 'gotas|pomada|tratamiento', claveM: 'pomada', desde: '2027-01-03', hasta: '2027-01-09', cada: 2, dur: 30, noche: 'Bañarme y gotas', manana: 'Bañarme y pomada', hechos: ['2027-01-03', '2027-01-04'] };
  const p = await abrir({ ahora: new Date('2027-01-04T10:00:00-05:00'), priv: { trato }, extra: { cal: calDia() } }), serie = () => p.evaluate(() => Object.values(disco.cal).flatMap(w => w.ev).filter(esTrat).sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : a.s - b.s).map(x => x.k.slice(8) + (esNocheT(x) ? 'N' : 'M')).join(' ')), otros = () => p.evaluate(() => JSON.stringify(Object.values(disco.cal).flatMap(w => w.ev).filter(x => !esTrat(x)).map(x => x.i + x.k + x.s + '-' + x.e).sort()));
  const base = await p.evaluate(() => JSON.stringify(Object.values(S.cal).flatMap(w => w.ev).filter(x => !esTrat(x)).map(x => x.i + x.k + x.s + '-' + x.e).sort())); await p.clock.runFor(500); await cerrado(p); await p.waitForTimeout(150);
  const s0 = await serie(); assert.match(s0, /04M 05N 06M 07N 08M/); assert.equal(await otros(), base, 'no mueve nada'); assert.equal(await p.evaluate(() => { const L = plan('2027-01-05'), x = L.find(x => esTrat(x) && esNocheT(x)); return x.s >= L.filter(z => !z.f && z !== x).at(-1).e && x.e - x.s === 30; }), true, 'al final del día');
  assert.match(await digo(p, '¿hoy me toca el tratamiento?'), /descansa.*mañana/s); await p.clock.setSystemTime(new Date('2027-01-05T23:20:00-05:00')); await p.clock.runFor(21000); await cerrado(p);
  assert.match(await digo(p, 'no me eché las gotas'), /Moví toda la serie: la próxima noche es mañana/); await p.waitForTimeout(150); assert.match(await serie(), /05N 06N 07M 08N 09M/); assert.equal(await otros(), base); assert.equal(await p.evaluate(() => finTrat()), '2027-01-10');
  await toco(p, 'Deshacer'); await p.waitForTimeout(150); assert.equal(await serie(), s0); assert.equal(await p.evaluate(() => finTrat()), '2027-01-09'); assert.deepEqual(p.errores, []);
});

// ---------- Todo por voz o texto: cambios de fondo, registro, historial, recomendaciones y registros propios ----------
const yaAcomodado = () => ({ cal: calEnt(), yo: { main: { sem27: true, reg0: 1 } } });
test('una orden cambia muchos días, queda en el registro y se deshace desde ahí', async () => {
  const p = await abrir({ extra: yaAcomodado() }), L = (k, t) => p.evaluate(([k, t]) => plan(k).filter(x => x.t.trim() === t).map(x => T(x.s)), [k, t]);
  let t = await digo(p, 'cada dos días antes de dormir me echo una crema por 2 meses'); assert.match(t, /Crema: un día sí y un día no, antes de dormir.*Serían 30 días.*¿Lo hago, señor\?/s);
  assert.equal(await p.evaluate(() => Object.values(disco.cal).flatMap(w => w.ev).filter(x => x.t === 'Crema').length), 0, 'nada cambia sin confirmar'); await digo(p, 'sí');
  const n = await p.evaluate(() => Object.values(disco.cal).flatMap(w => w.ev).filter(x => x.t === 'Crema').map(x => x.k)); assert.equal(n.length, 30); assert.equal((new Date(n.sort()[1]) - new Date(n[0])) / 864e5, 2);
  assert.match(await digo(p, '¿qué cambios hiciste en mi horario?'), /1 cambio.*Se agregó Crema.* días, del 4 de enero/s);
  await digo(p, 'renombra crema como protector'); await digo(p, 'sí'); assert.equal(await p.evaluate(() => Object.keys(disco.cambios).length), 2);
  await p.click('#habT [data-n=c]'); assert.match(await p.textContent('#cCambios'), /ahora se llama Protector/i);
  await p.click('#cCambios [data-a=regNo] >> nth=0'); await p.click('#df .go'); assert.equal(await p.evaluate(() => Object.values(S.cal).flatMap(w => w.ev).filter(x => x.t === 'Crema').length), 30); assert.match(await p.textContent('#cCambios'), /Deshecho/);
  assert.match(await digo(p, 'deshaz el cambio de crema'), /Se agregó Crema.*¿Lo deshago\?/s); await digo(p, 'sí'); assert.equal(await p.evaluate(() => Object.values(S.cal).flatMap(w => w.ev).filter(x => /crema/i.test(x.t)).length), 0);
  assert.equal(await p.evaluate(() => Object.keys(disco.cambios).length), 2, 'deshacer no crea otra entrada'); assert.deepEqual(p.errores, []);
});
test('copia un día, mueve en todas las fechas, aprende frases y pregunta si no entiende', async () => {
  const p = await abrir({ extra: yaAcomodado() });
  assert.match(await digo(p, 'que mis domingos sean como el sábado 9 de enero'), /quedarían como el sábado 9 de enero.*¿Lo hago, señor\?/s); await digo(p, 'no');
  assert.match(await digo(p, 'desde mañana la cena será a las 8 y media de la noche'), /Cena: a las 20:30.*¿Lo hago/s); await digo(p, 'no');
  assert.match(await digo(p, 'cuando diga modo viaje, haz: quita el entrenamiento por una semana'), /Aprendido, señor/); assert.match(await digo(p, 'modo viaje'), /Quito Entrenamiento.*¿Lo hago/s); await digo(p, 'no');
  assert.match(await digo(p, 'cambia la cosa esa'), /pero no qué ni cuándo/); assert.match(await digo(p, 'cambiar el aceite del carro el sábado'), /Cambiará el aceite del carro/);
  assert.equal(await p.evaluate(() => Object.keys(disco.cambios).length), 0, 'sin confirmar no hay cambios'); assert.deepEqual(p.errores, []);
});
test('la conversación queda guardada como historial y se puede borrar', async () => {
  const p = await abrir({ extra: { ...yaAcomodado(), charla: { a: { v: Date.parse('2027-01-02T20:00:00-05:00'), L: [{ y: 'hola del sábado', v: Date.parse('2027-01-02T20:00:00-05:00') }, { j: ['Buenas noches, señor.'], v: Date.parse('2027-01-02T20:00:00-05:00') }] } } } });
  await digo(p, 'gracias'); assert.match(await p.textContent('#charla'), /sáb.*hola del sábado.*Buenas noches, señor.*Hoy.*gracias/s); assert.equal(await p.evaluate(() => Object.keys(disco.charla).length), 2);
  await p.click('[data-a=chX]'); assert.match(await p.textContent('#charla'), /gracias/, 'lo anterior sigue a la vista'); await p.evaluate(() => conversa('borra el historial')); await toco(p, 'Borrar'); assert.equal(await p.evaluate(() => Object.keys(disco.charla).length), 0); assert.deepEqual(p.errores, []);
});
test('recomienda lecturas sin novelas, ejercicios y consejos; una frase o un chiste sale solo', async () => {
  const p = await abrir({ extra: yaAcomodado() });
  assert.equal(await p.locator('#cJar .frase').count(), 0, 'en Hoy no van frases célebres');
  const a = await digo(p, 'recomiéndame un libro de finanzas'); assert.match(a, /Tema: finanzas/); assert.notEqual(await digo(p, 'otro'), a); assert.match(await digo(p, 'recomiéndame una novela'), /no recomendarle novelas/);
  assert.match(await digo(p, 'dame una rutina de piernas'), /Sentadilla|Prensa/); assert.match(await digo(p, 'dame una frase de un matemático'), /De: /); assert.match(await digo(p, 'quiero ahorrar más'), /Finanzas/);
  let sal = 0; for (let i = 0; i < 9; i++) { await digo(p, '¿qué hora es?'); sal += await resp(p).locator('.sal').count(); } assert.ok(sal >= 2 && sal <= 3, 'de vez en cuando: ' + sal);
  await digo(p, 'no quiero más chistes'); sal = 0; for (let i = 0; i < 5; i++) { await digo(p, '¿qué hora es?'); sal += await resp(p).locator('.sal').count(); } assert.equal(sal, 0); assert.deepEqual(p.errores, []);
});
test('gastos, presupuesto, marcas, cuentas y lo aprendido', async () => {
  const p = await abrir({ extra: yaAcomodado() });
  await digo(p, 'mi presupuesto es 1000 soles al mes'); assert.match(await digo(p, 'gasté 25 soles en almuerzo'), /S\/ 25, almuerzo, en Comida.*quedan S\/ 975/s); await digo(p, 'ayer gasté 12.50 en taxi'); assert.match(await digo(p, '¿cuánto gasté este mes?'), /S\/ 37\.50.*Comida/s);
  await digo(p, 'borra el último gasto'); assert.match(await digo(p, '¿cuánto me queda de presupuesto?'), /S\/ 975 de S\/ 1,000/); assert.match(await digo(p, 'gasté mucho hoy'), /¿Cuánto fue/); await digo(p, '30 soles en cine'); assert.match(await digo(p, '¿cuánto gasté este mes?'), /S\/ 55/);
  await digo(p, 'hice sentadilla con 60 kilos 8 repeticiones'); assert.match(await digo(p, 'hice sentadilla con 65 kilos'), /mejor marca: 5 kg más/); assert.match(await digo(p, '¿cuánto es 12 por 8 más 4?'), / 100, señor/); assert.match(await digo(p, 'si invierto 500 soles al mes al 8% por 10 años'), /S\/ 60,000.*S\/ 91,473.*no una promesa/s);
  await digo(p, 'hoy aprendí que lo simple gana'); assert.match(await digo(p, '¿qué aprendí?'), /lo simple gana/); await p.click('nav [data-v=yo]'); assert.match(await p.textContent('#cMio'), /S\/ 55 de S\/ 1,000.*Sentadilla.*65 kg/s); assert.deepEqual(p.errores, []);
});
test('Jarvis saluda solo, una vez por la mañana, por la tarde y por la noche', async () => {
  for (const [h, re] of [['08:10', /Lo próximo es/], ['15:10', /Lo próximo/], ['20:30', /Mañana empieza/]]) {
    const p = await abrir({ saluda: true, ahora: new Date(`2027-01-04T${h}:00-05:00`), extra: yaAcomodado() }); await p.clock.runFor(600); assert.match(await p.textContent('#cJar'), /tiene algo que decirle/); await p.click('nav [data-v=hablar]'); assert.match(await p.textContent('#charla'), re, h);
    const n = await p.locator('#charla .el1').count(); await p.clock.runFor(130000); assert.equal(await p.locator('#charla .el1').count(), n, 'una sola vez'); assert.deepEqual(p.errores, []);
  }
});
test('lo dictado de corrido: separa lo hecho de lo que hará, sin repetir sus palabras', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T19:40:00-05:00'), extra: yaAcomodado() }), n = () => p.evaluate(() => plan(today()).map(x => x.t.trim())), v = t => p.evaluate(t => estado(today(), plan(today()).find(x => x.t.trim() === t)).v, t);
  let t = await digo(p, 'Jarvis recién terminó de entrenar no sude mucho me bañaré en la noche antes de la cena'); assert.match(t, /Se bañará hoy, de .*justo antes de Cena/s); assert.doesNotMatch(t, /sud[eé]|recién/i); assert.equal(await v('Entrenamiento'), 1);
  await digo(p, 'sí'); const L = await n(); assert.ok(L.includes('Bañarse'), L.join()); assert.equal(await p.evaluate(() => plan(today()).find(x => x.t.trim() === 'Bañarse').a), 'aseo'); assert.ok(!L.some(x => x.length > 45));
  t = await digo(p, 'no pude pagar la luz porque se fue el internet lo hago mañana'); assert.match(t, /Pagar luz/); assert.doesNotMatch(t, /internet/);
  t = await digo(p, 'mañana tengo una reunión con el cliente a las 9 y después voy a almorzar con un amigo'); assert.match(t, /Reunión con cliente.*Almorzará con un amigo mañana, de 12:00/s); await digo(p, 'no');
  t = await digo(p, 'quedé con unos amigos para jugar fútbol el viernes a las 8 de la noche'); assert.match(t, /Jugará fútbol con unos amigos el viernes 8, de 20:00/); await digo(p, 'no');
  t = await digo(p, 'ya no voy a ir al dentista'); assert.match(t, /no estaba en su agenda|no lo tenía agendado/i);
  assert.doesNotMatch(await digo(p, 'me quedé trabajando hasta tarde así que ceno a las 10'), /10:00/); assert.deepEqual(p.errores, []);
});
test('corrige solo el evento que guardó con la frase entera, y se puede deshacer', async () => {
  const mal = { t: 'Recién terminó de entrenar no sude mucho me bañaré', a: 'salud', date: '2027-01-04', s: '20:30', e: '21:00' }, p = await abrir({ saluda: true, ahora: new Date('2027-01-04T20:00:00-05:00'), extra: { ...yaAcomodado(), items: { mal1: mal, ok1: { t: 'Llamar a la tía para saber cómo sigue', a: 'familia', date: '2027-01-05', s: '20:30', e: '21:00' } } } }); await p.clock.runFor(700);
  const it = () => p.evaluate(() => [S.items.mal1.t, S.items.mal1.a, S.items.mal1.s, S.items.ok1.t]); assert.deepEqual(await it(), ['Bañarse', 'aseo', '20:30', 'Llamar a la tía para saber cómo sigue']);
  await p.click('nav [data-v=hablar]'); assert.match(await p.textContent('#charla'), /Corregí un error mío/); assert.deepEqual(p.errores, []);
});
test('sugiere un horario semanal para algo nuevo, lo guarda como plan y lo agenda al confirmarse', async () => {
  const p = await abrir({ extra: yaAcomodado() }), ev = () => p.evaluate(() => Object.values(S.cal).flatMap(w => w.ev).filter(x => /piano/i.test(x.t)).map(x => x.k).sort()), antes = await p.evaluate(() => JSON.stringify(S.cal));
  let t = await digo(p, '¿en qué horarios tengo disponible para llevar clases de piano?'); assert.match(t, /Clases de piano: le sugiero los .*de \d\d:\d\d a .*Si prefiere 2 veces por semana.*No agendo nada/s);
  const c = await p.evaluate(() => { const h = CH.plan.h; return [h.uno, h.dos].flat().flatMap(x => [0, 7, 14, 21].map(j => { let k = add(today(), 1); while (wd(k) !== x.d) k = add(k, 1); k = add(k, j); return plan(k).filter(y => !y.f && firme(y) && y.s < x.s + x.dur && y.e > x.s).length && !x.no.length; })).filter(Boolean).length; }); assert.equal(c, 0, 'no sugiere encima de lo firme');
  assert.match(await digo(p, 'mejor los fines de semana'), /los (?:sábados|domingos)/); assert.match(await digo(p, 'queda a 45 minutos'), /45 min de ida/); await digo(p, 'sí'); assert.equal(await p.evaluate(() => JSON.stringify(S.cal)), antes, 'un plan no toca la agenda');
  assert.match(await digo(p, 'mis planes'), /Clases de piano/); await digo(p, 'ya me inscribí en las clases de piano'); assert.match(await digo(p, 'desde el 11 de enero por 1 mes'), /Serían 4 días.*¿Lo hago/s); assert.equal((await ev()).length, 0); await digo(p, 'sí'); assert.equal((await ev()).length, 4); assert.match(await digo(p, 'mis planes'), /No tiene planes/);
  assert.match(await digo(p, 'analiza mi horario'), /más cargado.*más libre/s); assert.match(await digo(p, 'quiero inscribirme en una academia de inglés pero aún no está confirmado'), /Clases de inglés: le sugiero/); await digo(p, 'no');
  for (const [q, re] of [['quiero empezar a meditar', /Meditar: le sugiero/], ['quiero ir al cine, ¿cuándo puedo?', /(?:Le conviene|sugerirle) .* de \d\d:\d\d/], ['¿qué horario tengo libre para visitar a mi abuela?', /(?:Le conviene|sugerirle) /], ['quiero correr 3 veces por semana', /Correr: le sugiero/], ['¿en qué horarios estoy libre esta semana?', /El más amplio/], ['¿cuándo puedo entrenar?', /Ya lo tiene, señor: Entrenamiento/]]) { assert.match(await digo(p, q), re, q); await digo(p, 'no'); } assert.equal(await p.evaluate(() => PLANES().length), 0); assert.deepEqual(p.errores, []);
});
test('dice cuándo es cualquier evento, con fecha y horario; y cambiar algo recién agendado no lo pierde', async () => {
  const p = await abrir({ extra: yaAcomodado() }); await digo(p, 'cita médica con el dermatólogo el jueves 14 de enero a las 4 de la tarde'); await digo(p, 'sí');
  for (const q of ['Jarvis, ¿cuándo es mi cita médica en el dermatólogo?', '¿a qué hora es mi cita con el dermatólogo?', 'dime la fecha de mi cita con el dermatólogo', '¿cuándo es mi cita médica?']) assert.match(await digo(p, q), /Su cita con dermatólogo es el jueves, 14 de enero, de 16:00 a 17:00, señor.*Faltan 10 días/s, q);
  assert.match(await digo(p, '¿tengo cita con el dentista?'), /Con ese nombre no tengo nada.*dermatólogo/s);
  await digo(p, 'vuelo a Cusco el 20 de enero a las 6 de la mañana'); await digo(p, 'sí'); assert.match(await digo(p, '¿a qué hora sale mi vuelo?'), /miércoles, 20 de enero, de 06:00/); assert.match(await digo(p, '¿a qué hora es la cena?'), /Su cena es hoy, de 21:00 a 22:00/);
  assert.match(await digo(p, '¿cuándo es el partido de fútbol?'), /no está en su agenda/); assert.match(await digo(p, 'el domingo a las 4 de la tarde'), /Partido de fútbol: el domingo 10, de 16:00/); await digo(p, 'sí');
  assert.match(await digo(p, 'mejor a las 5'), /de 17:00/); await digo(p, 'no'); assert.match(await digo(p, '¿cuándo es el partido?'), /domingo 10, de 16:00/, 'al decir que no, sigue donde estaba');
  assert.match(await digo(p, '¿qué tengo el 14 de enero?'), /dermatólogo/); assert.deepEqual(p.errores, []);
});
test('un retraso alarga lo que ya está en la agenda, sin crear otra actividad', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T17:40:00-05:00'), extra: yaAcomodado() }), n = () => p.evaluate(() => plan(today()).length), a = await n();
  for (const [q, h] of [['Hubo un retraso en el tren me demorare 2 horas en regresar a casa', '19:30'], ['me voy a tardar una hora más en regresar a casa', '19:00'], ['hay mucho tráfico, llego a casa a las 7', '19:00'], ['cambia regresar a casa de 30 minutos a 2 horas', '19:30']]) { assert.match(await digo(p, q), new RegExp('Regresar a casa terminaría a las ' + h + ', no a las 18:00'), q); await digo(p, 'no'); }
  await digo(p, 'Hubo un retraso en el tren me demorare 2 horas en regresar a casa'); await digo(p, 'sí'); assert.equal(await n(), a); assert.equal((await horas(p))['Regresar a casa'], '17:30-19:30'); assert.match(await digo(p, 'la reunión se retrasó 20 minutos'), /¿Qué actividad se alarga 20 min\?/); assert.deepEqual(p.errores, []);
});
test('deshace solo el retraso que se guardó como otra actividad, y alarga la correcta', async () => {
  const x = yaAcomodado(), ev = x.cal['2027-01-04'].ev, pi = ev.find(e => e.k === '2027-01-04' && e.t.trim() === 'Proyecto IA'), { i, ...antes } = pi; pi.s += 60; pi.e += 60; const { i: _, ...desp } = pi, T0 = 'Hubo un retraso en el tren me demorare en regresar a casa', it = { a: 'familia', date: '2027-01-04', s: '19:30', e: '21:30', t: T0 };
  const p = await abrir({ saluda: true, ahora: new Date('2027-01-04T19:00:00-05:00'), extra: { ...x, items: { b1: it }, cambios: { c1: { v: +new Date('2027-01-04T17:45:00-05:00'), q: 'Hubo un retraso en el tren me demorare 2 horas en regresar a casa', n: 2, r: ['x'], D: [{ i, a: antes, d: desp }, { it: 'b1', d: it }] } } } }); await p.clock.runFor(700);
  const h = await horas(p); assert.deepEqual([h['Regresar a casa'], h['Proyecto IA'], h[T0]], ['17:30-19:30', '19:30-21:00', undefined]); await p.click('nav [data-v=hablar]'); assert.match(await p.textContent('#charla'), /Corregí un error mío.*Regresar a casa queda hoy, de 17:30 a 19:30/s); assert.deepEqual(p.errores, []);
});
test('los eventos llevan nombres cortos, como los del calendario', async () => {
  const p = await abrir({ extra: yaAcomodado() }), b = L => p.evaluate(L => L.map(t => breve(t)), L);
  assert.deepEqual(await b(['Bañarme', 'Cortarme el cabello', 'Ordenar mi cuarto', 'Ir al cine', 'Llamar a mi mamá', 'Jugar fútbol con unos amigos', 'Cita médica con el dermatólogo', 'Revisar el informe de costos que me pidió el jefe', 'Reunión con el equipo de proyectos para ver los avances del mes', 'Almorzar con un amigo', 'Cumpleaños de mi abuela', 'Ir a comprar un regalo para mi prima']),
    ['Bañarse', 'Cortarse el cabello', 'Ordenar cuarto', 'Ir al cine', 'Llamar a mi mamá', 'Jugar fútbol', 'Cita con dermatólogo', 'Revisar informe de costos', 'Reunión con equipo de proyectos', 'Almuerzo con amigo', 'Cumpleaños de mi abuela', 'Comprar regalo']);
  await digo(p, 'necesito lavar toda mi ropa mañana a las 8 de la noche porque no tengo qué ponerme'); await digo(p, 'sí'); assert.ok(await p.evaluate(() => plan(add(today(), 1)).every(x => x.t.trim().split(' ').length < 6))); assert.deepEqual(p.errores, []);
});
test('una salida calcula el viaje, pregunta cuánto estará allá y reacomoda el día con ida y regreso', async () => {
  const p = await abrir({ extra: yaAcomodado() }), dia = () => p.evaluate(() => plan('2027-01-08').filter(x => !x.f).map(x => [x.t.trim(), T(x.s), T(x.e), x.a])), antes = await dia();
  assert.match(await digo(p, 'Jarvis el día viernes iré al centro de Lima'), /¿en qué distrito vive\?/); assert.match(await digo(p, 'en Barranco'), /centro de Lima.*Calculo cerca de .* de viaje.*¿Cuánto tiempo estará allá\?/s);
  assert.match(await digo(p, '2 horas aprox'), /Le sugiero regresar a las \d\d:\d\d.*Ir al centro de Lima.*Regresar a casa/s); assert.deepEqual(await dia(), antes, 'no agenda sin confirmar');
  await digo(p, 'mejor a las 3 de la tarde'); assert.match(await digo(p, 'en llegar demoro 1 hora'), /Ir al centro de Lima: 14:00 a 15:00.*Centro de Lima: 15:00 a 17:00.*Regresar a casa: 17:00 a 18:00/s);
  assert.match(await digo(p, 'regreso a las 6'), /Centro de Lima: 15:00 a 18:00.*Regresar a casa: 18:00 a 19:00/s); await digo(p, 'sí');
  const d = await dia(), tiene = (...x) => assert.ok(d.some(y => String(y) === String(x)), x + ' en ' + JSON.stringify(d)); tiene('Ir al centro de Lima', '14:00', '15:00', 'ruta'); tiene('Centro de Lima', '15:00', '18:00', 'familia'); tiene('Regresar a casa', '18:00', '19:00', 'ruta');
  assert.ok(d.filter(x => !/Lima|^Trabajo|^Regresar/.test(x[0])).every(x => x[1] >= '19:00' || x[2] <= '14:00'), 'el resto queda fuera de la salida: ' + JSON.stringify(d));
  assert.match(await digo(p, '¿cuándo voy al centro de Lima?'), /viernes.*de 15:00 a 18:00/s); await p.evaluate(() => HACE.deshacer()); await p.waitForTimeout(300); assert.deepEqual(await dia(), antes); assert.deepEqual(p.errores, []);
});
test('el viaje sale de donde estará a esa hora: casa, trabajo u otro sitio', async () => {
  const p = await abrir({ extra: { yo: { main: { sem27: true, reg0: 1, casa: 'Barranco' } }, items: { z1: { t: 'Ir al trabajo', a: 'ruta', date: '2027-01-06', s: '07:00', e: '08:00' }, z2: { t: 'Regresar a casa', a: 'ruta', date: '2027-01-06', s: '19:00', e: '20:00' } } } });
  assert.deepEqual(await p.evaluate(() => { const k = add(today(), 2); return [360, 900, 1300].map(m => dondeE(k, m)); }), ['casa', 'trabajo', 'casa']);
  assert.match(await digo(p, 'el miércoles iré a Miraflores a las 6 de la tarde por 1 hora'), /estará en el trabajo.*¿en qué distrito queda su trabajo\?/s); const t = await digo(p, 'en Los Olivos'); assert.match(t, /Sale del trabajo a las 1[56]:\d\d/);
  assert.equal((t.match(/Regresar a casa/g) || []).length, 1, 'su regreso habitual lo reemplaza el de la salida'); assert.match(await digo(p, 'mejor desde mi casa'), /Sale de su casa a las 17:\d\d/); await digo(p, 'no');
  assert.match(await digo(p, 'la casa de mi tía queda en Comas'), /la casa de mi tía queda en Comas/i); assert.match(await digo(p, 'mañana iré a la casa de mi tía a las 10 de la mañana por 2 horas'), /Ir a la casa de mi tía/);  await digo(p, 'no');
  assert.match(await digo(p, 'mi trabajo queda en Los Olivos, en la avenida Universitaria'), /su trabajo queda en Los Olivos/);
  assert.match(await digo(p, 'mis lugares'), /Casa: Barranco.*Trabajo: Los Olivos.*Casa de mi tía: Comas/s);
  assert.match(await digo(p, 'estoy en Surco'), /saliendo de Surco/); assert.equal(await p.evaluate(() => dondeE(today(), nowM() + 5)[1]), 'Surco'); assert.deepEqual(p.errores, []);
});
test('un retraso al volver, sin ese bloque cerca, crea "Regresar a casa" en morado', async () => {
  const p = await abrir({ ahora: new Date('2027-01-05T14:00:00-05:00'), extra: { yo: { main: { sem27: true, reg0: 1 } } } }); if (await p.isVisible('#dl')) await p.keyboard.press('Escape'); assert.match(await digo(p, 'Hubo un retraso en el tren me demorare 2 horas en regresar a casa'), /Regresar[áa]? a casa.*14:00 a 16:00/s); await digo(p, 'sí');
  assert.ok(await p.evaluate(() => plan(today()).some(x => x.t === 'Regresar a casa' && x.a === 'ruta' && x.s === 840 && x.e === 960))); assert.equal(await p.evaluate(() => TIPOS.ruta[1] === COL.purpura), true); assert.deepEqual(p.errores, []);
});
test('radiación UV: línea discreta en verano, debajo del clima, con el dato de la hora o lo normal del mes', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T12:00:00-05:00'), extra: { yo: { main: { sem27: true, reg0: 1 } } } }); if (await p.isVisible('#dl')) await p.keyboard.press('Escape');
  assert.match(await p.textContent('.uv'), /^UV 13, extrema · máx\. 13$/); assert.deepEqual(await p.evaluate(() => ['2027-03-31', '2027-04-01', '2027-11-30', '2027-12-01'].map(verano)), [true, false, false, true], 'solo en verano'); assert.match(await p.getAttribute('.uv', 'aria-label'), /normal del mes/); assert.ok(await p.evaluate(() => { const a = document.querySelector('.clima').getBoundingClientRect(), b = document.querySelector('.uv').getBoundingClientRect(); return b.top >= a.bottom - 1; }), 'va debajo del clima');
  await p.evaluate(() => { const time = [], t = [], u = []; for (let h = 0; h < 24; h++) { time.push('2027-01-04T' + String(h).padStart(2, '0') + ':00'); t.push(20); u.push(h === 12 ? 6.6 : h === 13 ? 4 : 0); } set('yo/clima', leeClima({ hourly: { time, temperature_2m: t, uv_index: u, precipitation_probability: t.map(() => 0) } })); }); await p.waitForTimeout(400);
  const c = await p.textContent('.uv'); assert.match(c, /UV 7, alta · máx\. 7$/); assert.deepEqual(await p.evaluate(() => [0, 2.4, 2.6, 5.4, 6, 8, 10.4, 11].map(nivelUV)), [0, 0, 1, 1, 2, 3, 3, 4]);
  assert.match(await digo(p, '¿cómo está la radiación?'), /está en 7, alta/); assert.match(await digo(p, '¿y mañana?'), /Mañana la radiación UV llegaría a 13, extrema/); assert.deepEqual(p.errores, []);
});
test('conversa como una persona: lo que no es una tarea nunca se agenda solo', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T15:40:00-05:00'), extra: yaAcomodado() }), n = () => p.evaluate(() => JSON.stringify([S.cal, S.items, S.lista])), a = await n();
  for (const [q, re] of [['¿qué tal tu día?', /¿(?:Y el suyo|Y usted)/], ['te quiero preguntar algo', /señor/], ['ya me voy', /señor/], ['espérame un momento', /señor/], ['no entiendo', /señor/], ['otra cosa', /señor/], ['mi jefe me felicitó hoy', /Enhorabuena|Excelente|merecido/], ['discutí con mi hermano', /Lamento oírlo|incómodos/], ['tuve una reunión larguísima', /pendiente|por hacer/], ['no sé si entrenar o avanzar el proyecto', /Primero, entrenar/], ['¿cuántas horas voy a trabajar esta semana?', /de trabajo, señor/], ['¿qué hice ayer?', /Según su agenda|No tengo/], ['¿cuál es mi día más libre?', /cerca de .* libres/], ['¿qué ceno hoy?', /señor/], ['quiero dormir más temprano esta semana', /lo ideal es acostarse cerca de las/], ['llegué tarde al trabajo', /¿Cuánto se atrasó\?/]]) {
    const t = await digo(p, q); assert.match(t, re, q); assert.doesNotMatch(t, /primer espacio libre/, q); }
  assert.match(await digo(p, 'vamos a almorzar con mi mamá el domingo'), /Almorzará con su mamá el domingo 10, de 1[23]:\d\d/); await digo(p, 'no');
  assert.equal(await n(), a, 'nada cambió en la agenda'); assert.match(await digo(p, 'me siento desmotivado'), /Lo anoté en/); assert.equal(await p.evaluate(() => S.days[today()].es?.e === 4), false, 'desmotivado no es motivado'); assert.deepEqual(p.errores, []);
});
test('recuerda lo que le cuentan y prepara un examen', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T15:40:00-05:00'), extra: yaAcomodado() }); await digo(p, 'dejé las llaves en el cajón de la cocina'); await digo(p, 'recuerda que a mi mamá le gustan las rosas rojas'); await digo(p, 'apúntame que le debo 100 soles a Pedro');
  assert.match(await digo(p, '¿dónde dejé las llaves?'), /Dejó las llaves en el cajón de la cocina/); assert.match(await digo(p, '¿qué le gusta a mi mamá?'), /A su mamá le gustan las rosas rojas/); assert.match(await digo(p, '¿a quién le debo?'), /Le debe 100 soles a Pedro/); await digo(p, 'olvida lo de las llaves'); assert.match(await digo(p, '¿dónde dejé las llaves?'), /no me lo ha contado/);
  assert.match(await digo(p, 'recuerda que tengo que comprar pan'), /Comprar pan quedó/); await digo(p, 'mi cumpleaños es el 3 de mayo'); assert.match(await digo(p, '¿cuánto falta para mi cumpleaños?'), /Faltan 119 días/);
  const c = await p.evaluate(() => JSON.stringify(S.cal)); assert.match(await digo(p, 'tengo un examen el 20 de enero, ayúdame a organizar mi estudio'), /faltan 16 días.*\d sesiones/is); assert.equal(await p.evaluate(() => JSON.stringify(S.cal)), c); await digo(p, 'sí'); assert.ok(await p.evaluate(() => entreDias(today(), '2027-01-19').flatMap(k => plan(k)).filter(x => /^Estudiar/.test(x.t)).length) >= 2);
  assert.match(await digo(p, 'me voy de viaje a Cusco del 20 al 23 de enero'), /Viaje a Cusco: 4 días/); await digo(p, 'sí'); assert.ok(await p.evaluate(() => ['2027-01-20', '2027-01-23'].every(k => plan(k).some(x => /^Viaje a Cusco/.test(x.t))))); assert.match(await digo(p, 'me voy a quedar trabajando hasta las 9 de la noche'), /Trabajo terminaría a las 21:00/); await digo(p, 'no'); assert.deepEqual(p.errores, []);
});
test('sábado y domingo: un botón cambia entre entreno y descanso, sin trabajo, y se deshace', async () => {
  const D = { ent: [['Alistarse', 300, 330], ['Ir a entrenar', 330, 360], ['Entrenamiento - Pierna', 360, 450], ['Bañarse', 450, 480], ['Regresar a casa', 480, 510], ['Desayuno', 510, 570], ['Ordenar cuarto', 570, 600], ['Proyecto IA', 600, 720], ['Almuerzo', 720, 780], ['Proyecto IA', 780, 1020]], des: [['Desayuno', 420, 480], ['Ordenar cuarto', 480, 510], ['Proyecto IA', 510, 720], ['Almuerzo', 720, 780], ['Proyecto IA', 780, 1020]] };
  const cal = Object.fromEntries([['2027-01-04', '2027-01-09', 'ent', '2027-01-10', 'des'], ['2027-01-11', '2027-01-16', 'ent', '2027-01-17', 'ent']].map(([w, a, A, b, B]) => [w, { n: 3, v: 1, ev: [[a, A], [b, B]].flatMap(([k, q]) => D[q].map(([t, s, e]) => ({ i: t + s + k, t, k, s, e, c: '' }))).concat({ i: 'T' + w, t: 'Trabajo', k: w, s: 480, e: 1020, c: '' }) }]));
  const p = await abrir({ ahora: new Date('2027-01-08T12:00:00-05:00'), extra: { cal, yo: { main: { sem27: true, reg0: 1 } } } }); if (await p.isVisible('#dl')) await p.keyboard.press('Escape');
  const dia = k => p.evaluate(k => plan(k).filter(x => x.s < 780).map(x => `${x.t.trim()} ${T(x.s)}`), k), t = await p.evaluate(() => ['2027-01-09', '2027-01-10'].map(k => nomTipo(tipoD(k)))); assert.deepEqual(t, ['Entreno', 'Descanso']);
  await p.evaluate(() => A.verDia({ k: '2027-01-10' })); await p.click('.chip.tipo[data-a=tipo]'); assert.equal(await p.locator('#dl [data-o]').count(), 0, 'no pregunta por oficina'); const a = await dia('2027-01-10'); await p.click('#dl [data-n="1"]'); await p.click('#df .go');
  assert.deepEqual(await dia('2027-01-10'), ['Alistarse 05:00', 'Ir a entrenar 05:30', 'Entrenamiento 06:00', 'Bañarse 07:30', 'Regresar a casa 08:00', 'Desayuno 08:30', 'Ordenar cuarto 09:30', 'Proyecto IA 10:00', 'Almuerzo 12:00']);
  await p.getByRole('button', { name: 'Deshacer' }).first().click(); await p.waitForTimeout(300); assert.deepEqual(await dia('2027-01-10'), a);
  await digo(p, 'este sábado descanso'); await p.click('#df .go'); assert.deepEqual(await dia('2027-01-09'), ['Desayuno 07:00', 'Bañarse 08:00', 'Ordenar cuarto 08:30', 'Proyecto IA 09:00', 'Almuerzo 12:00'], 'sin un sábado de descanso, lo calcula');
  assert.match(await digo(p, 'este sábado descanso'), /Ya está así.*descanso/s); await digo(p, 'el sábado voy a entrenar'); await p.click('#df .go'); assert.ok((await dia('2027-01-09')).includes('Entrenamiento 06:00')); assert.deepEqual(p.errores, []);
});
const GYMS = { salida: 'Sol', gym: { o: 'Gimnasio Oficina', c: 'Gimnasio Norte' }, gymBaja: { id: 'b1', re: 'gimnasio viejo', por: 'Gimnasio Norte' }, juntos: { wd: 0, desde: '2027-01-10', gym: { 6: 'oeste', 0: 'sur' }, ida: 60, vta: 60 }, gyms: [
  { id: 'norte', n: 'Gimnasio Norte', c: 'Norte', re: 'gimnasio norte|norte', uso: ['casa'], h: [[9, 15], [6, 23], [6, 23], [6, 23], [6, 23], [6, 23], [8, 18]], ida: 30, vta: 30 }, { id: 'este', n: 'Gimnasio Este', c: 'Este', re: 'gimnasio este', uso: ['casa', 'finde'], h: [[7, 13], [6, 22], [6, 22], [6, 22], [6, 22], [6, 22], [6, 22]], ida: 30, vta: 30 },
  { id: 'sur', n: 'Gimnasio Sur', c: 'Sur', re: 'gimnasio sur|sur', uso: ['finde'], h: [[6, 16], [5, 23], [5, 23], [5, 23], [5, 23], [5, 23], [6, 18]], ida: 50, vta: 60 }, { id: 'oficina', n: 'Gimnasio Oficina', c: 'Oficina', re: 'gimnasio oficina', uso: ['ofi'] }, { id: 'oeste', n: 'Gimnasio Oeste', c: 'Oeste', re: 'gimnasio oeste', uso: ['salida'], ida: 70, vta: 90 }] };
const calGym = () => { const cal = {}; for (const [w, D] of [['2027-01-04', { '2027-01-05': 'c', '2027-01-07': 'c', '2027-01-09': 's', '2027-01-10': 'd' }], ['2027-01-11', { '2027-01-12': 'c', '2027-01-16': 's', '2027-01-17': 'd' }], ['2027-01-18', { '2027-01-24': 'd' }]]) cal[w] = { n: 3, v: 1, ev: Object.entries(D).flatMap(([k, q]) => ({
  c: [['Alistarse', 300, 330], ['Ir a entrenar', 330, 360], ['Entrenamiento', 360, 450, 'Gimnasio Viejo'], ['Regresar a casa', 450, 480], ['Trabajo', 480, 1020]], s: [['Alistarse', 280, 310], ['Ir a entrenar', 310, 360], ['Entrenamiento', 360, 450, 'Gimnasio Sur'], ['Regresar a casa', 450, 510], ['Desayuno', 510, 570], ['Proyecto IA', 570, 720], ['Almuerzo', 720, 780]],
  d: [['Desayuno', 420, 480], ['Ordenar cuarto', 480, 510], ['Proyecto IA', 510, 720], ['Almuerzo', 720, 780], ['Proyecto IA', 810, 1020], ['Cena', 1170, 1230]] })[q].map(([t, s, e, l]) => ({ i: t + s + k, t, k, s, e, c: '', ...(l ? { l } : {}) }))) }; return cal; };
const diaP = (p, k) => p.evaluate(k => plan(k).filter(x => x.s < 1080).map(x => `${x.t.trim()} ${T(x.s)}`), k);
test('cambia solo el gimnasio que ya no usa y sugiere horario y lugar para entrenar, no ejercicios', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T19:00:00-05:00'), priv: { ...GYMS, juntos: null }, extra: { cal: calGym(), yo: { main: { sem27: true, reg0: 1 } } } }); if (await p.isVisible('#dl')) await p.keyboard.press('Escape'); await p.clock.runFor(31000);
  const lug = () => p.evaluate(() => ['2027-01-05', '2027-01-07', '2027-01-12', '2027-01-09'].map(k => entG(k).l)); assert.deepEqual(await lug(), ['Gimnasio Norte', 'Gimnasio Norte', 'Gimnasio Norte', 'Gimnasio Sur']);
  let t = await digo(p, '¿dónde me conviene entrenar el sábado?'); assert.match(t, /Sur, de 06:00 a 07:30, saliendo a las 05:10.*Este.*ahorra 50 min.*Norte \(abre a las 08:00\)/s); t = await digo(p, '¿dónde me conviene entrenar el domingo?'); assert.match(t, /no tiene entreno.*Este, de 07:00 a 08:30/s);
  t = await digo(p, 'recomiéndame entrenamiento'); assert.match(t, /semana/); assert.doesNotMatch(t, /Sentadilla|Prensa|Press/); assert.match(await digo(p, 'dame una rutina de piernas'), /Sentadilla|Prensa/);
  assert.match(await digo(p, '¿a qué hora abre el gimnasio norte el domingo?'), /de 09:00 a 15:00/); assert.match(await digo(p, 'el sábado entreno en el gimnasio norte'), /tarde para usted.*Este/s); await digo(p, 'dejarlo como está');
  await digo(p, 'el sábado entreno en el gimnasio este'); await toco(p); assert.deepEqual((await diaP(p, '2027-01-09')).slice(0, 6), ['Alistarse 05:00', 'Ir a entrenar 05:30', 'Entrenamiento 06:00', 'Regresar a casa 07:30', 'Desayuno 08:00', 'Proyecto IA 09:00']);
  await digo(p, 'el gimnasio este abre a las 8 los domingos'); assert.match(await digo(p, '¿dónde me conviene entrenar el domingo?'), /Sur, de 06:00/); assert.deepEqual(p.errores, []);
});
test('el domingo con la pareja: entrenar juntos, solo salir o sin ella, un día o todos', async () => {
  const p = await abrir({ ahora: new Date('2027-01-08T19:00:00-05:00'), priv: GYMS, extra: { cal: calGym(), yo: { main: { sem27: true, reg0: 1, dom1: 1, gymB: 'b1' } } } }); if (await p.isVisible('#dl')) await p.keyboard.press('Escape'); await p.clock.runFor(31000);
  assert.match(await p.evaluate(() => CH.L.filter(m => m.L).map(m => m.L.join(' ')).join(' ')), /¿el domingo.* sale con Sol\?/, 'pregunta el viernes'); const k = '2027-01-10', a = await diaP(p, k); assert.deepEqual(a, ['Desayuno 07:00', 'Ordenar cuarto 08:00', 'Proyecto IA 08:30', 'Almuerzo 12:00', 'Proyecto IA 13:30'], 'nada cambia sin su respuesta');
  const pon = async (j, n) => { await p.evaluate(k => cambiarTipo(k), k); if (n !== undefined) await p.click(`#dl [data-n="${n}"]`); await p.click(`#dl [data-j=${j}]`); await p.click('#df .go'); };
  await pon('entrena'); assert.deepEqual(await diaP(p, k), ['Alistarse 04:40', 'Ir a entrenar 05:10', 'Entrenamiento con Sol 06:00', 'Desayuno 08:00', 'Sol 09:00', 'Regresar a casa 10:30', 'Ordenar cuarto 11:30', 'Almuerzo 12:00', 'Proyecto IA 13:30']); assert.equal(await p.evaluate(k => entG(k).l, k), 'Gimnasio Sur');
  await pon('sale'); assert.deepEqual((await diaP(p, k)).slice(0, 5), ['Alistarse 06:30', 'Desayuno 07:00', 'Ir al encuentro 08:00', 'Sol 09:00', 'Regresar a casa 10:30']); await pon('no'); assert.deepEqual(await diaP(p, k), a, 'sin ella vuelve igual');
  await digo(p, 'el domingo salgo con Sol a las 3 de la tarde'); assert.equal(await p.inputValue('#jA'), '15:00'); await p.click('#df .go'); assert.ok((await diaP(p, k)).includes('Sol 15:00')); assert.ok((await diaP(p, k)).includes('Proyecto IA 08:30')); await pon('no'); assert.deepEqual(await diaP(p, k), a);
  await digo(p, 'todos los domingos entreno con Sol'); assert.ok(await p.isChecked('#jT')); await p.click('#df .go'); for (const d of [k, '2027-01-17', '2027-01-24']) assert.ok((await diaP(p, d)).includes('Entrenamiento con Sol 06:00'), d);
  await p.evaluate(() => HACE.deshacer()); for (const d of [k, '2027-01-17', '2027-01-24']) assert.ok(!(await diaP(p, d)).some(x => /Sol/.test(x)), d); assert.deepEqual(p.errores, []);
});
test('en Hoy, Jarvis sugiere según el día y cambia solo; "Alistarse" es celeste', async () => {
  const p = await abrir({ extra: yaAcomodado() }), v = () => p.evaluate(() => vivoJ().map(x => x[2])), T1 = new Set(); for (let i = 0; i < 14; i++) { for (const t of await v()) T1.add(t.replace(/\d+/g, '')); await p.clock.runFor(601000); }
  assert.ok(T1.size >= 4, [...T1].join(' | ')); assert.ok([...T1].some(t => /estrés/.test(t))); assert.ok(await p.locator('#cJar .rc').count() <= 2); assert.equal(await p.evaluate(() => colores({ t: 'Alistarse', a: 'aseo', cat: 'verde' })[0]), '#b8ecfb'); assert.deepEqual(p.errores, []);
});
const TIA = { items: {}, yo: { main: { sem27: true, reg0: 1 } } }, dia4 = L => ({ '2027-01-04': { n: 3, v: 1, ev: L.map(([t, s, e]) => ({ i: t + s, t, k: '2027-01-04', s, e, c: '' })) } });
const TREN = [['Regresar a casa', 510, 600], ['Ordenar cuarto', 600, 630], ['Proyecto IA', 630, 720], ['Almuerzo', 720, 780], ['Proyecto IA', 810, 1020], ['Cena', 1170, 1230]];
test('cambiar cuánto dura "el evento de ahora": se alarga ese, no se crea otro', async () => {
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T09:55:00-05:00'), extra: { ...TIA, cal: dia4(TREN) } }), n = () => p.evaluate(() => [plan(today()).length, Object.keys(S.items).length].join()), a = await n();
  for (const q of ['Te digo que el evento de ahora de regresar a casa lo cambies a 3 horas', 'el evento de ahora cámbialo a 3 horas', 'cambia el evento actual a 3 horas', 'que regresar a casa dure 3 horas', 'pon regresar a casa de 3 horas', 'alarga regresar a casa hasta las 11:30', 'no, lo que quiero es que regresar a casa dure 3 horas', 'alarga lo de ahora 1 hora y media más', 'Jarvis hubo una avería en el tren y me tomará 3 horas regresar a casa, cámbialo']) {
    const t = await digo(p, q); assert.match(t, /Regresar a casa terminaría a las 11:30, no a las 10:00/, q + ' => ' + t); assert.equal(await n(), a, q); await digo(p, 'no'); }
  await digo(p, 'reduce regresar a casa a 1 hora'); assert.match(await resp(p).textContent(), /terminaría a las 09:30/); await digo(p, 'no');
  await digo(p, 'Te digo que el evento de ahora de regresar a casa lo cambies a 3 horas'); await digo(p, 'sí'); assert.equal(await n(), a); const h = await horas(p); assert.equal(h['Regresar a casa'], '08:30-11:30'); assert.ok(!Object.keys(h).some(t => /digo/i.test(t)));
  for (const q of ['te digo que', 'hubo una avería', 'cámbialo ya']) { await digo(p, q); assert.equal(await n(), a, q); }
  assert.match(await digo(p, 'agenda pasear al perro mañana a las 6 de la tarde por 1 hora'), /Paseará al perro/); assert.deepEqual(p.errores, []);
});
test('corrige al abrir el bloque "Te digo" que creó por error y alarga el de verdad', async () => {
  const id = 'nx1', it = { t: 'Te digo', a: 'familia', date: '2027-01-04', s: '09:55', e: '12:55', flex: true }, q = 'Te digo que el evento de ahora de regresar a casa lo cambies a 3 horas', mal = { 'Regresar a casa': [510, 595], 'Ordenar cuarto': [775, 805], 'Proyecto IA': [805, 895], Almuerzo: [895, 955], 'Proyecto IA': [955, 1165] };
  const cal = dia4(TREN.map(([t, s, e]) => [t, ...mal[t] || [s, e]])); for (const e of cal['2027-01-04'].ev) e.i = e.t + TREN.find(x => x[0] === e.t)[1];
  const D = [...TREN.filter(x => mal[x[0]]).map(([t, s, e]) => ({ i: t + s, a: { k: '2027-01-04', t, s, e, c: '' }, d: { k: '2027-01-04', t, s: mal[t][0], e: mal[t][1], c: '' } })), { it: id, d: it }];
  const p = await abrir({ rutina: null, saluda: true, ahora: new Date('2027-01-04T10:05:00-05:00'), extra: { ...TIA, items: { [id]: it }, cal, cambios: { cx1: { v: +new Date('2027-01-04T09:56:00-05:00'), q, r: ['x'], n: 1, D } } } }); await p.clock.runFor(31000);
  const h = await horas(p); assert.equal(h['Regresar a casa'], '08:30-11:30', JSON.stringify(h)); assert.ok(!('Te digo' in h)); assert.equal(await p.evaluate(() => 'nx1' in S.items && !S.items.nx1?.del), false); assert.match(await p.evaluate(() => CH.L.map(m => (m.L || []).join(' ')).join(' ')), /error mío/); assert.deepEqual(p.errores, []);
});
test('en el celular la conversación llena la pantalla, y si la actividad ya está más tarde ofrece pasarla', async () => {
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T10:35:00-05:00'), extra: { ...TIA, cal: dia4([['Ordenar cuarto', 690, 720], ['Almuerzo', 780, 840]]) } });
  assert.match(await digo(p, 'ordenar cuarto'), /Ya tiene Ordenar cuarto hoy, de 11:30 a 12:00.*Pasarlo.*Agregar otro/); await p.clock.runFor(500);
  const m = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return { a: r('#cCaptura'), h: innerHeight, w: innerWidth, alto: document.documentElement.scrollHeight, e: r('#habE').bottom, n: r('#nav').top, l: parseFloat(getComputedStyle(document.body).fontSize), b: getComputedStyle(document.querySelector('#rapidas .chip')).borderTopWidth }; });
  assert.deepEqual(await p.locator('#nav button').allTextContents(), ['Hoy', 'Jarvis', 'Semana', 'Mapas', '2027', 'Yo']); assert.equal(m.a.width, m.w); assert.ok(m.alto <= m.h, 'la página no se desplaza'); assert.ok(m.e <= m.n && m.n - m.e < 40, 'se escribe justo encima del menú'); assert.ok(m.l < 14); assert.equal(m.b, '1px', 'bordes finos'); assert.deepEqual(p.errores, []);
});
test('en el celular solo se usa en vertical; el teclado abierto y la computadora no cuentan', async () => {
  const ver = async (w, h, sw, sh, movil = true) => { const c = await navegador.newContext({ viewport: { width: w, height: h }, screen: { width: sw, height: sh }, isMobile: movil, hasTouch: movil }), p = await c.newPage(), e = []; p.on('pageerror', x => e.push(x.message)); await p.goto(url); const r = await p.evaluate(() => getComputedStyle(document.body, '::after').content); assert.deepEqual(e, []); await c.close(); return /vertical/.test(r); };
  assert.equal(await ver(844, 390, 844, 390), true, 'echado'); assert.equal(await ver(844, 390, 390, 844), true, 'echado, con la pantalla medida en vertical'); assert.equal(await ver(390, 844, 390, 844), false, 'vertical');
  assert.equal(await ver(390, 330, 390, 844), false, 'vertical con teclado'); assert.equal(await ver(1180, 820, 1180, 820), false, 'tableta'); assert.equal(await ver(1366, 480, 1366, 768, false), false, 'computadora');
});
const calH = () => { const cal = {}; for (const [w, D] of [['2027-01-04', ['2027-01-04', '2027-01-05']], ['2027-02-08', ['2027-02-09', '2027-02-10']], ['2027-03-01', ['2027-03-03']]]) cal[w] = { n: 3, v: 1, ev: D.flatMap(k => [['Desayuno', 420, 480], ['Proyecto IA', 540, 720], ...k > '2027-02' ? [['Dentista', 600, 660]] : [], ['Almuerzo', 780, 840], ['Entrenamiento', 1080, 1170]].map(([t, s, e]) => ({ i: t + k, t, k, s, e, c: '' }))) }; return cal; };
const MALH = /No le entendí|Cómo se siente con eso|contarme más|algo que pueda hacer|se me escapa|No tengo esa respuesta|fuera de mis funciones|no qué ni cuándo/;
test('recuerda de qué hablaban: otro mes, "¿cuáles son?", y sigue tras recargar', async () => {
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { ...TIA, cal: calH() } }), abajo = () => p.locator('#rapidas button').allTextContents();
  assert.match(await digo(p, 'Que cruces de horario hay para revisar'), /próximos 7 días/); let t = await digo(p, 'Y de todo el mes de febrero 2027'); assert.match(t, /En febrero de 2027 veo 2 cruces importantes.*Proyecto IA con Dentista: 9 y 10 de febrero/s);
  let a = await abajo(); assert.ok(a.includes('¿Y en marzo?') && a.includes('¿Qué tengo en febrero?'), a.join(' | ')); assert.ok(!a.some(x => /entreno|chiste|libro|gast/i.test(x)), a.join(' | ')); assert.match(await digo(p, 'Cómo ves los cruces de horario'), /En febrero/);
  // Se recarga la página: lo hablado está guardado
  const d = await disco(p), q = await abrir({ rutina: null, ahora: new Date('2027-01-04T10:06:00-05:00'), extra: d }), ab = () => q.locator('#rapidas button').allTextContents(); await alChat(q); assert.ok((await ab()).includes('¿Y en marzo?'), (await ab()).join(' | '));
  assert.match(await digo(q, 'y en marzo'), /En marzo(?: de 2027)? veo 1 cruce importante/); assert.match(await digo(q, '¿cuáles son?'), /Dentista: 3 de marzo/); assert.match(await digo(q, 'de qué estábamos hablando'), /los cruces de horario de marzo/); assert.match(await digo(q, 'corrígelos'), /se juntan Proyecto IA.*¿Lo corrijo\?/s); await digo(q, 'no');
  assert.match(await digo(q, '¿qué me dijiste de los cruces?'), /usted me escribió.*Le respondí/s); assert.match(await digo(q, '¿qué tengo en febrero?'), /Entrenos: 2.*Dentista: 9 y 10 de febrero, a las 10:00/s); assert.match(await digo(q, '¿y el 3 de marzo?'), /3 de marzo/);
  await q.click('#rapidas [data-a=chX]'); assert.ok(!(await ab()).some(x => /marzo|cruces/.test(x)), 'conversación nueva, tema nuevo'); assert.deepEqual([...p.errores, ...q.errores], []);
});
test('las sugerencias de abajo siguen el tema y Jarvis entiende todas', async () => {
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { ...TIA, cal: calH() } }); await alChat(p); const malas = [];
  const T0 = ['¿hay cruces en febrero?', '¿qué cambios hiciste hoy?', '¿cuántos entrenos tengo en enero?', '¿qué días tengo libres en enero?', '¿qué tengo en febrero?', '¿qué tengo mañana?', '¿cuánto gasté este mes?', '¿qué libro me recomiendas?', 'cuéntame un chiste', '¿cómo dormí esta semana?', 'estoy un poco cansado', '¿va a llover hoy?', 'hay mucho tráfico', '¿a qué hora es el almuerzo?', '¿hay feriados en enero?', '¿qué días voy a la oficina en enero?'];
  for (const t of T0) { const M1 = await p.evaluate(([t, mal]) => { const di = t => { conversa(t); return CH.L.filter(m => m.L).at(-1).L.join(' '); }, O = []; A.chX(); const r = di(t), C = chipsH() || []; if (C.length < 2) O.push(t + ' => pocas: ' + C); for (const c of C) { A.chX(); di(t); const r = di(c); if (new RegExp(mal).test(r)) O.push(t + ' > ' + c + ' => ' + r.slice(0, 80)); } return O; }, [t, MALH.source]); malas.push(...M1); }
  assert.deepEqual(malas, []); assert.equal(await p.locator('#cFoco').count(), 0); assert.deepEqual(p.errores, []);
});
test('en computadora el tablero llena la pantalla, sin huecos ni desborde, y el celular sigue igual', async () => {
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T10:00:00-05:00'), extra: { ...TIA, cal: calH() } });
  for (const [w, h] of [[1300, 890], [1920, 945]]) {
    await p.setViewportSize({ width: w, height: h }); await p.click('[data-v=hoy]'); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const c = q => q.getBoundingClientRect(), P = [...document.querySelectorAll('#hoy>.pila')], f = P.map(c), L = P.slice(0, 4).map(x => c(x.lastElementChild).bottom); return { ancho: document.documentElement.scrollWidth, der: Math.max(...f.map(x => x.right)), fondos: Math.max(...L) - Math.min(...L), fondo: Math.max(...L), corta: [...document.querySelectorAll('#hoy .c')].filter(x => x.id !== 'cHero' && x.scrollWidth > x.clientWidth + 1).map(x => x.id) }; });
    assert.equal(r.ancho, w); assert.ok(r.der > w - 26, 'usa todo el ancho: ' + r.der); assert.ok(r.fondos < 2, 'columnas parejas: ' + r.fondos); assert.ok(r.fondo > h - 60, 'llega abajo: ' + r.fondo); assert.deepEqual(r.corta, []);
    for (const v of ['semana', 'anio', 'yo', 'mapas', 'hablar']) { await p.click(`[data-v=${v}]`); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w, v); }
  }
  await p.click('[data-v=hoy]'); await p.hover('#cTop h2'); await p.waitForTimeout(350); assert.deepEqual(await p.evaluate(() => ['cTop', 'cObj'].map(x => getComputedStyle(document.getElementById(x)).scale)), ['1.01', 'none'], 'solo sobresale la que tiene el cursor');
  await p.click('[data-v=semana]'); assert.ok(await p.evaluate(() => $('wkS').scrollTop) > 0, 'la semana se abre en la hora de ahora');
  await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-v=hoy]');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#hoy .c')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map(x => x.id).slice(0, 8)), ['cHero', 'cPend', 'cProd', 'cTop', 'cAgenda', 'cRecu', 'cObj', 'cHabitos']);
  await p.click('[data-v=yo]'); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#yo .c')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map(x => x.id)), ['cRueda', 'cAreas', 'cMio', 'cNoches', 'cDet', 'cAjustes', 'cEdHab']);
  assert.deepEqual(p.errores, []);
});
test('"Influencer IA" pasa a llamarse "Proyecto IA" en todo: agenda, hábitos, prioridades, historial y lo que se escriba', async () => {
  const V = 'Influencer IA', k = '2027-01-10', b = structuredClone(RUTINA); b.habits = { a1: { t: 'Proyecto IA', days: [5, 6], n: 1 }, a2: { t: V, days: [0], n: 2 } }; b.items = {};
  const cal = { '2027-01-04': { n: 2, v: 1, ev: [[V, 510, 720], ['Proyecto IA', 810, 1110]].map(([t, s, e]) => ({ i: t + k, t, k, s, e, c: '' })) } };
  const days = { [k]: { topA: 1, top: [{ a: 'proyectos', au: 1, d: false, t: 'Proyecto IA: 5 h' }, { t: 'Llamar al banco', d: false }, { a: 'influ', au: 1, d: false, t: V + ': 3 h 30 min' }] } }, cambios = { c1: { v: +new Date('2027-01-09T10:00:00-05:00'), r: [V + ': antes 09:00 a 10:00, ahora 08:30 a 12:00.'], n: 1, D: [] } };
  const p = await abrir({ rutina: b, ahora: new Date('2027-01-10T08:00:00-05:00'), extra: { ...TIA, cal, days, cambios } });
  assert.match(await p.textContent('#cAgenda'), /08:30 a 12:00Proyecto IA/); assert.equal(await p.locator('#cHabitos .li').count(), 1); const T3 = () => p.locator('#cTop input[id]').evaluateAll(L => L.map(x => x.value)); assert.deepEqual((await T3()).slice(0, 2), ['Proyecto IA: 8 h 30 min', 'Llamar al banco']); assert.ok(!(await T3())[2].includes('Proyecto IA'));
  await digo(p, 'agenda influencer ia el martes de 7 a 8 de la noche'); await digo(p, 'sí'); assert.ok(await p.evaluate(() => Object.values(S.items).concat(Object.values(S.cal).flatMap(w => w.ev)).some(x => x.t === 'Proyecto IA' && (x.date || x.k) === '2027-01-12')));
  for (const v of ['hoy', 'hablar', 'semana', 'anio', 'yo']) { await p.click(`[data-v=${v}]`); assert.ok(!/influencer ia/i.test(await p.evaluate(v => document.getElementById(v).textContent.replace('agenda influencer ia', ''), v)), v); }
  assert.equal(await p.evaluate(() => area('Influencer IA')), 'proyectos'); assert.deepEqual(p.errores, []);
});
test('Una pregunta sobre la agenda se contesta y nunca crea un evento; "dejar para mañana" habla de lo de hoy', async () => {
  const cal = { '2027-01-04': { n: 1, v: 1, ev: [['Regar las plantas', 1, 1140, 1170], ['Ordenar cuarto', 0, 960, 1020], ['Ordenar cuarto', 0, 1080, 1140]].map(([t, d, s, e], i) => ({ i: 'z' + i, t, k: '2027-01-0' + (5 + d), s, e, c: '' })) } };
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-05T11:40:00-05:00'), extra: { ...TIA, cal } }), n = () => p.evaluate(() => JSON.stringify([S.items, S.cal, S.lista])), n0 = await n();
  const r1 = await digo(p, '¿Qué puedo dejar para mañana?'); assert.match(r1, /De hoy puede dejar para mañana/); assert.match(r1, /Ordenar cuarto, de 16:00 a 17:00/); assert.ok(!/Regar/.test(r1));
  for (const f of ['eso me toca hoy "regar las plantas"?', '¿eso me toca hoy?', '¿me toca regar las plantas hoy?']) assert.match(await digo(p, f), /No, señor\. Hoy no le toca Regar las plantas\.[^]*mañana, de 19:00 a 19:30/, f);
  assert.match(await digo(p, '¿me toca regar las plantas mañana?'), /Sí, señor/); assert.match(await digo(p, '¿hasta qué hora es ordenar cuarto?'), /termina hoy a las 19:00/); assert.match(await digo(p, '¿ya pasó ordenar cuarto?'), /Todavía no/);
  await digo(p, '¿me toca regar las plantas hoy?'); assert.match(await digo(p, '¿y mañana?'), /Sí, señor\. Regar las plantas le toca mañana/, 'sigue hablando de lo mismo');
  assert.match(await digo(p, 'no entendiste, te pregunté si regar las plantas es hoy'), /No, señor/); assert.match(await digo(p, '¿mañana qué puedo mover?'), /(?:flexible mañana|Mañana no le queda nada que pueda soltar)/);
  assert.match(await digo(p, '¿hoy tengo dentista?'), /No encuentro "Dentista"/); assert.match(await digo(p, '¿hoy es domingo?'), /No, señor\. Hoy es martes/); assert.match(await digo(p, '¿esto combina con lo otro?'), /señor/);
  assert.equal(await n(), n0, 'ninguna pregunta cambió nada'); assert.equal(await p.evaluate(() => !!CH.pide), false);
  await digo(p, '¿me puedes agendar dentista el jueves a las 4 de la tarde?'); assert.equal(await p.evaluate(() => !!CH.pide), true, 'pedirlo con signos sí lo propone');
  assert.deepEqual(p.errores, []);
});
const conVoz = async p => { await p.evaluate(() => { window.dicho = []; VOZ.speak = u => { dicho.push(u.text); u.onstart?.(); window.finU = () => u.onend?.(); if (!window.lenta) setTimeout(() => u.onend?.(), 50); }; VOZ.cancel = () => { window.calladas = (window.calladas || 0) + 1; }; window.SpeechRecognition = class { constructor() { window.rec = this; } start() { this.on = 1; } abort() { this.on = 0; } }; window.oigo = (t, f = true) => rec.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: f })] }); }); await alChat(p); await p.click('.mic'); };
test('conversación hablada: contesta con la voz, sigue escuchando y se apaga si el usuario deja de hablar', async () => {
  const p = await abrir({ jarvis: { voz: 'equipo', nombre: '0' }, ahora: new Date('2027-01-04T09:00:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); await conVoz(p);
  const mic = () => p.textContent('.mic'), di = async t => { await p.evaluate(t => { dicho.length = 0; oigo(t); }, t); await p.clock.runFor(1700); await p.clock.runFor(3000); return p.evaluate(() => dicho.join(' ')); };
  assert.match(await mic(), /Te escucho/); await p.evaluate(() => oigo('qué me', false)); assert.equal(await p.inputValue('#q'), 'qué me', 'muestra lo que va oyendo');
  assert.match(await di('Jarvis, ¿qué me toca mañana?'), /mañana/i); assert.match(await mic(), /Te escucho/, 'sigue escuchando sin tocar nada'); assert.equal(await p.inputValue('#q'), '');
  assert.match(await di('agenda dentista mañana a las 4 de la tarde'), /Dentista: mañana, de 4 de la tarde.*\?$/); assert.match(await di('sí'), /Dentista quedó mañana/); assert.ok(await p.evaluate(() => Object.values(S.items).concat(Object.values(S.cal).flatMap(w => w.ev)).some(x => x.t === 'Dentista')));
  // Mientras habla: su propio eco no cuenta, y si el usuario habla, se calla
  await p.evaluate(() => { window.lenta = true; oigo('¿qué me toca hoy?'); }); await p.clock.runFor(1700); assert.match(await mic(), /Respondiendo/); const n = await p.evaluate(() => CH.L.length); await p.evaluate(() => oigo(dicho.at(-1))); await p.clock.runFor(1700); assert.equal(await p.evaluate(() => CH.L.length), n, 'no se contesta a sí mismo'); assert.match(await mic(), /Respondiendo/);
  await p.evaluate(() => { window.calladas = 0; oigo('espera'); }); assert.ok(await p.evaluate(() => calladas) > 0); assert.match(await mic(), /Te escucho/);
  await p.clock.runFor(12500); assert.match(await mic(), /Hablar/, 'se apaga solo'); assert.equal(await p.evaluate(() => rec.on), 0); assert.equal(await p.evaluate(() => hablando), false);
  await p.evaluate(() => { window.lenta = false; window.antesR = rec; }); await p.click('.mic'); await p.evaluate(() => { window.r1 = rec; dispatchEvent(new Event('click')); }); assert.equal(await p.evaluate(() => rec === r1), true, 'un solo oído a la vez'); await di('eso es todo, gracias'); assert.match(await mic(), /Hablar/, 'se despide y se apaga');
  await p.evaluate(() => { dicho.length = 0; }); await digo(p, '¿qué me toca hoy?'); assert.deepEqual(await p.evaluate(() => dicho), [], 'lo escrito se contesta por escrito'); assert.deepEqual(p.errores, []);
});
test('lo que no entiende lo pregunta: nunca abre la ventana de agendar por un saludo o una pregunta', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T09:00:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); const n = () => p.evaluate(() => JSON.stringify([S.items, S.cal, S.lista])), n0 = await n();
  await llena(p, 'hola Jarvis, ¿cómo te va?\nJarvis, ¿qué me toca mañana?\nok'); await p.click('[data-q=q]'); assert.ok(await p.isHidden('#dl')); assert.match(await resp(p).textContent(), /mañana/i); assert.equal(await p.evaluate(() => CH.L.filter(m => m.yo).length), 2); assert.equal(await p.inputValue('#q'), '');
  assert.match(await digo(p, 'jirafa morada'), /jirafa morada.*¿Es algo por agendar, una pregunta, o solo me lo cuenta\?/); await toco(p, 'Es por agendar'); assert.match(await resp(p).textContent(), /¿Para qué día y a qué hora/); assert.match(await digo(p, 'mañana a las 7 de la noche'), /Jirafa morada: mañana, de 19:00/); await toco(p, 'No');
  assert.match(await digo(p, 'mañana a las 7 de la noche'), /¿Qué pongo mañana a las 19:00, señor\?/); assert.match(await digo(p, 'dentista'), /Dentista: mañana, de 19:00/); await toco(p, 'No');
  for (const t of ['toca', 'ok', 'hola', 'interesante', 'estoy pensando en comprar un carro']) { await digo(p, t); assert.equal(await p.evaluate(() => !!CH.pide), false, t); }
  assert.equal(await n(), n0, 'nada se agendó'); assert.deepEqual(p.errores, []);
});
test('conversación hablada con el dictado de la página: un solo toque, y al callar se cierra el micrófono', async () => {
  const datos = { base: { main: RUTINA } }, ctx = await navegador.newContext({ timezoneId: 'America/Lima', locale: 'es-PE', viewport: { width: 1280, height: 900 } });
  await ctx.exposeFunction('leer_', async c => datos[c] || {}); await ctx.exposeFunction('escribir_', async () => {}); await ctx.clock.install({ time: AHORA });
  await ctx.addInitScript(() => { const o = {}; let e = 'idle'; const pon = (x, r) => { e = x; o.s?.({ state: x, reason: r }); }; window.veces = 0; window.dicF = { start: async () => { veces++; pon('starting'); await null; pon('listening'); }, stop: async () => { if (e === 'idle') return; pon('finishing'); pon('idle', 'stopped'); }, active: () => e !== 'idle', onPartial: f => { o.p = f; }, onFinal: f => { o.f = f; }, onState: f => { o.s = f; } }; window.oigo = t => { o.p({ text: t }); o.p({ text: '' }); o.f({ text: ' ' + t }); }; window.estadoD = () => e; window.corte = r => pon('idle', r); });
  const p = await abrirWeb(ctx, url); await p.evaluate(() => { window.dicho = []; VOZ.speak = u => { dicho.push(u.text); u.onstart?.(); setTimeout(() => u.onend?.(), 40); }; VOZ.cancel = () => {}; }); if (await p.isVisible('#dl')) await p.click('#df button');
  await p.click('[data-v=hablar]'); await p.click('.mic'); await p.waitForFunction(() => /Te escucho/.test(document.querySelector('.mic').textContent)); const di = async t => { await p.evaluate(t => { dicho.length = 0; oigo(t); }, t); await p.clock.runFor(1700); await p.clock.runFor(3000); return p.evaluate(() => dicho.join(' ')); };
  assert.match(await di('Hola Jarvis, ¿cómo te va?'), /señor/); assert.match(await di('¿Qué hora es?'), /señor/); assert.equal(await p.evaluate(() => veces), 1); assert.equal(await p.inputValue('#q'), ''); assert.ok(await p.isHidden('#dl'));
  await p.clock.runFor(12500); assert.equal(await p.evaluate(() => estadoD()), 'idle'); assert.match(await p.textContent('.mic'), /Hablar/);
  await p.click('.mic'); await p.waitForFunction(() => /Te escucho/.test(document.querySelector('.mic').textContent)); await p.evaluate(() => corte('viewer_stopped')); assert.match(await p.textContent('.mic'), /Hablar/); assert.deepEqual(p.errores, []); await ctx.close();
});
test('categorías: Alistarse en Cuidado personal, Otros eventos y Descanso; el descanso resta a la productividad', async () => {
  const k = '2027-01-04', cal = { [k]: { n: 1, v: 1, ev: [['Alistarse', 300, 330, 'verde'], ['Proyecto IA', 480, 600, ''], ['Comer', 1020, 1080, 'verde'], ['Festival', 1200, 1260, '']].map(([t, s, e, c], i) => ({ i: 'z' + i, t, k, s, e, c })) } };
  const p = await abrir({ rutina: null, ahora: new Date('2027-01-04T12:00:00-05:00'), extra: { ...TIA, cal } }); if (await p.isVisible('#dl')) await p.click('#df button');
  const r = await p.evaluate(k => plan(k).map(x => [x.t, x.a, colores(x)[0] === TIPOS[x.a][1][0]]), k); assert.deepEqual(r, [['Alistarse', 'aseo', true], ['Proyecto IA', 'proyectos', true], ['Comida mediatarde', 'comida', true], ['Festival', 'otro', true]]);
  await p.click('[data-v=semana]'); const t = await p.textContent('#cArea'); assert.match(t, /Cuidado personal/); assert.match(t, /Otros eventos0 de 1 h/); assert.match(t, /Descanso0 h/); await digo(p, 'ya terminé proyecto ia'); const v0 = await p.evaluate(() => productividad().v);
  assert.match(await digo(p, 'descansé 1 hora'), /de 11:00 a 12:00.*pasa de \d+ % a \d+ %/s); const v1 = await p.evaluate(() => productividad().v); assert.ok(v1 < v0, `${v1} < ${v0}`); await digo(p, 'estuve descansando 30 minutos'); assert.equal(await p.evaluate(() => productividad().v), v1, 'el mismo rato no resta dos veces');
  assert.match(await digo(p, '¿cuánto descansé hoy?'), /1 h de descanso.*resta/s); await p.click('[data-v=semana]'); assert.match(await p.textContent('#cArea'), /Descanso1 h/); assert.match(await digo(p, 'voy a descansar 30 minutos'), /Descanso: hoy, de 12:00 a 12:30/); await toco(p, 'No');
  assert.match(await digo(p, '¿a qué hora es la comida de media tarde?'), /17:00/); assert.equal(await p.evaluate(() => area('Siesta')), 'descanso'); assert.deepEqual(p.errores, []);
});
test('preguntas simples dichas de cualquier forma se contestan y nunca se agendan', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:30:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); const n = () => p.evaluate(() => JSON.stringify([S.items, S.cal, S.lista])), n0 = await n();
  for (const [re, L] of [[/se esperan entre \d+° y \d+°/, ['¿Cómo va el clima hoy, Jarvis?', '¿qué tal está el clima?', '¿hace frío hoy?', '¿hoy va a llover?', '¿me llevo casaca hoy?', 'quiero saber el clima de hoy', 'te pregunto si hoy llueve']],
    [/ahora le toca|En este momento|Ahora mismo|Está en horario|tiempo libre|Este rato/, ['¿Qué es lo que toca ahora, Jarvis?', 'Te pregunto, ¿qué actividad toca ahora?', '¿qué debería estar haciendo ahorita?', '¿ahora qué me corresponde?', 'buenas tardes Jarvis cómo estás qué toca ahora']],
    [/10:30/, ['¿sabes qué hora es?', '¿qué hora tienes?']], [/4 de enero/, ['¿a cuánto estamos hoy?', '¿en qué día estamos?']], [/[Mm]añana/, ['¿qué es lo que toca mañana?', '¿mañana qué hay?', 'Jarvis, quiero saber qué me espera mañana']], [/semana/i, ['¿qué tengo esta semana?', '¿qué hay para la próxima semana?']]])
    for (const t of L) { assert.match(await digo(p, t), re, t); assert.equal(await p.evaluate(() => !!CH.pide), false, t); }
  assert.equal(await n(), n0, 'nada se agendó'); assert.deepEqual(p.errores, []);
});
test('lo dictado se entiende: puntos de más, palabras mal oídas y el nombre después de la hora', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:30:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); const pide = () => p.evaluate(() => CH.pide?.R.map(x => [x.t, x.k, x.s, x.a]));
  for (const [t, q] of [['Jarvis programa a las 8 de la noche una limpieza facial con mi madrina.', ['Limpieza facial con mi madrina', '2027-01-04', 1200, 'aseo']], ['Programa. una limpieza facial. a las 8 de la noche. con mi madrina.', ['Limpieza facial con mi madrina', '2027-01-04', 1200, 'aseo']], ['eh programa una limpieza facial para el día sábado a las 4 de la tarde', ['Limpieza facial', '2027-01-09', 960, 'aseo']],
    ['No, eso no. Quiero decir que agendes una reunión el jueves a las 9 de la noche.', ['Reunión', '2027-01-07', 1260, 'trabajo']], ['agenda para el viernes a las 10 un tratamiento facial', ['Tratamiento facial', '2027-01-08', 600, 'aseo']], ['Marca tres horas de festival el sábado a las 2 de la tarde', ['Festival', '2027-01-09', 840, 'otro']]]) { await digo(p, t); assert.deepEqual((await pide())?.[0], q, t); await toco(p, 'No'); }
  await digo(p, 'agenda dentista el jueves a las 5 y cine el sábado a las 8 de la noche'); assert.deepEqual((await pide()).map(x => x.slice(0, 3)), [['Dentista', '2027-01-07', 1020], ['Cine', '2027-01-09', 1200]]); await toco(p, 'No');
  assert.match(await digo(p, 'Es marca en mi recordatorio buscar Airbnb. para el día jueves 21 de enero.'), /"Buscar Airbnb".*21 de enero.*¿Qué día se lo recuerdo\?/s); await digo(p, 'una semana antes'); assert.deepEqual((await pide())[0].filter((_, i) => i !== 2), ['Buscar Airbnb (para el 21 ene)', '2027-01-14', 'otro']);
  assert.equal(await p.evaluate(() => mejorV([{ transcript: 'es marca un perro' }, { transcript: 'agenda una reunión mañana' }])), 'agenda una reunión mañana'); assert.equal(await p.evaluate(() => faltaV('agenda una cita para el') && !faltaV('agenda una cita mañana')), true); assert.deepEqual(p.errores, []);
});
test('corregir a Jarvis conversando: categoría, nombre, día y "no me entendiste"', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:30:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); const pide = () => p.evaluate(() => { const x = CH.pide?.R[0]; return x && [x.t, x.k, x.s, x.a]; });
  await digo(p, 'agenda revisar planos el jueves a las 9 de la noche'); await digo(p, 'eso va en cuidado personal'); assert.equal((await pide())[3], 'aseo'); await digo(p, 'no se llama así, se llama buscar hotel'); await digo(p, 'ponlo en otros eventos'); await digo(p, 'no, es para el viernes'); assert.deepEqual(await pide(), ['Buscar hotel', '2027-01-08', 1260, 'otro']);
  assert.match(await digo(p, 'no me entendiste'), /¿Qué corrijo de "Buscar hotel"\?/); await digo(p, 'la hora'); await digo(p, 'a las 8'); assert.equal((await pide())[2], 1200); await digo(p, 'sí'); assert.match(await digo(p, '¿a qué hora quedó?'), /Buscar hotel quedó .*20:00/); assert.equal(await p.evaluate(() => Object.values(S.items).filter(x => x.t === 'Buscar hotel').length), 1);
  assert.match(await digo(p, 'cambia proyecto a la categoría descanso'), /Proyecto pasaría de .* a Descanso.*¿Lo hago/s); assert.equal(await p.evaluate(() => S.items.pro.a), 'proyectos', 'sin confirmar no cambia'); await toco(p, 'Sí, hágalo'); assert.equal(await p.evaluate(() => S.items.pro.a), 'descanso');
  assert.match(await digo(p, '¿cuántas horas entreno a la semana?'), /Esta semana tiene agendadas \d+ h.* de entrenamiento/s); assert.match(await digo(p, '¿en qué se me va más el tiempo?'), /esta semana/);
  assert.equal(await p.evaluate(() => unNombre('items', { t: 'Las una limpieza facial', a: 'casa' }).t + unNombre('items', { t: 'Las una limpieza facial', a: 'casa' }).a), 'Limpieza facialaseo'); assert.deepEqual(p.errores, []);
});
test('duplicar un bloque con clic derecho y arrastrar la copia; el original queda igual', async () => {
  const p = await abrir({ ancho: 1280 }); await p.setViewportSize({ width: 1280, height: 2100 }); if (await p.isVisible('#dl')) await p.click('#df button'); await p.click('nav [data-v=semana]');
  await p.waitForFunction(() => document.getAnimations().every(a => a.effect.getTiming().iterations === Infinity || a.playState === 'finished')); const base0 = await p.evaluate(() => JSON.stringify(plan('2027-01-04'))), en = async (k, m) => { const c = await p.locator(`.col[data-k="${k}"]`).boundingBox(); return [c.x + 20, c.y + (m - 240) * 1.2 + 4]; };
  const pro = p.locator('.bk[data-id=pro]').first(), clicD = () => pro.click({ button: 'right', position: { x: 10, y: 4 } }); await clicD(); assert.ok(await p.isVisible('#mCtx')); await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#mCtx'));
  await clicD(); await p.click('#mCtx [data-m=dup]'); let [x, y] = await en('2027-01-07', 840); await p.mouse.move(x, y, { steps: 4 }); assert.equal(await p.locator('.bk.copia').count(), 1); await p.keyboard.press('Escape'); assert.equal(await p.locator('.bk.copia').count(), 0); assert.equal(await p.evaluate(() => Object.keys(S.items).length), 6, 'Esc no duplica');
  await clicD(); await p.click('#mCtx [data-m=dup]'); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => Object.keys(S.items).length === 7 || document.querySelector('dialog[open]')); if (await p.isVisible('#dl')) await p.click('#df .go, #df button:last-child');
  const N = () => p.evaluate(() => Object.entries(S.items).filter(([i]) => !['gym', 'tra', 'alm', 'pro', 'cum', 'fer'].includes(i)).map(([, v]) => v)); assert.deepEqual(await N(), [{ t: 'Proyecto', a: 'proyectos', date: '2027-01-07', s: '14:00', e: '16:00' }]); assert.equal(await p.evaluate(() => JSON.stringify(plan('2027-01-04'))), base0, 'el original no se toca');
  const b = await pro.boundingBox(); [x, y] = await en('2027-01-08', 840); await p.keyboard.down('Control'); await p.mouse.move(b.x + 10, b.y + 4); await p.mouse.down(); await p.mouse.move(b.x + 30, b.y + 20); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.up(); await p.keyboard.up('Control'); await p.waitForFunction(() => Object.values(S.items).some(x => x.date === '2027-01-08')); assert.equal(await p.evaluate(() => JSON.stringify(plan('2027-01-04'))), base0); assert.deepEqual(p.errores, []);
});
test('clic derecho y Eliminar: un evento suelto se quita y se deshace; lo que se repite pregunta si solo ese día o todos', async () => {
  const p = await abrir({ ancho: 1280, extra: { items: { uno: { t: 'Taller', a: 'otro', date: '2027-01-07', s: '20:00', e: '21:00' } } } }); await p.setViewportSize({ width: 1280, height: 2100 }); if (await p.isVisible('#dl')) await p.click('#df button'); await p.click('nav [data-v=semana]');
  await p.waitForFunction(() => document.getAnimations().every(a => a.effect.getTiming().iterations === Infinity || a.playState === 'finished')); const del = async s => { await p.locator(s).first().click({ button: 'right', position: { x: 10, y: 4 } }); assert.match(await p.textContent('#mCtx'), /Eliminar$/); await p.click('#mCtx [data-m=del]'); }, hay = (k, id) => p.evaluate(([k, id]) => plan(k).some(x => x.id === id && !x.f), [k, id]);
  assert.ok(await hay('2027-01-07', 'uno')); await del('.bk[data-id=uno]'); await p.waitForFunction(() => !S.items.uno); assert.match(await p.textContent('#aviso'), /Borraste Taller/); await p.click('#un'); await p.waitForFunction(() => S.items.uno); assert.ok(await hay('2027-01-07', 'uno'), 'se puede deshacer');
  const k = await p.locator('.bk[data-id=tra]').first().getAttribute('data-k'), otro = await p.locator('.bk[data-id=tra]').nth(1).getAttribute('data-k'); await del('.bk[data-id=tra]'); assert.match(await p.textContent('#dl'), /Se repite cada semana.*Todos los días.*Solo este día/s); await p.click('#df >> text=Cancelar'); assert.ok(await hay(k, 'tra'), 'cancelar no quita nada');
  await del('.bk[data-id=tra]'); await p.click('#df >> text=Solo este día'); await p.waitForFunction(k => !plan(k).some(x => x.id === 'tra' && !x.f), k); assert.ok(await hay(otro, 'tra'), 'los otros días siguen');
  await del('.bk[data-id=tra]'); await p.click('#df >> text=Todos los días'); await p.waitForFunction(() => !S.items.tra); assert.deepEqual(p.errores, []);
});
test('horario sugerido con días y duraciones, lo importante de un periodo y "me refiero a…" sin agendar nada', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T10:30:00-05:00'), extra: { cal: calTipos(), items: { cu: { t: 'Cumpleaños de Zoe', all: true, md: '01-22' } } } }); if (await p.isVisible('#dl')) await p.click('#df button'); const n = () => p.evaluate(() => JSON.stringify([S.items, S.cal, S.lista])), n0 = await n();
  const r = await digo(p, 'Lo que estoy pensando es llevar una hora y media a la semana o quizás una hora clases de manejo. Dependiendo en eso, ¿en qué horario me recomendarías? Preferiblemente podría ser los viernes, sábados o domingos.'); assert.match(r, /Clases de manejo: le sugiero los (?:viernes|sábados)/); assert.doesNotMatch(r, /\bSer:/); assert.match(r, /Con 1 h: los (?:viernes|sábados)/); assert.match(r, /No agendo nada/);
  assert.deepEqual(await p.evaluate(() => { const b = CH.L.at(-1).b.filter(b => b[2]); return [b.length, b[0][0].slice(0, 3).toLowerCase() === NOM[CH.plan.h.uno[0].d].slice(0, 3)]; }), [1, true], '"sí" guarda el recomendado');
  assert.match(await digo(p, '¿Hay algún evento importante como algún cumpleaños o algo en esas cuatro semanas?'), /En las próximas 4 semanas.*22 de enero: Cumpleaños de Zoe/s); assert.match(await digo(p, 'Me refiero a los di- siguientes cuatro viernes.'), /En los próximos 4 viernes.*22 de enero: Cumpleaños de Zoe/s); assert.equal(await p.evaluate(() => !!CH.pide), false);
  assert.match(await digo(p, '¿hay algún cumpleaños en febrero?'), /no tiene/); assert.match(await digo(p, 'me refiero a enero'), /Cumpleaños de Zoe/); await digo(p, 'me refiero a otra cosa del trabajo'); assert.equal(await p.evaluate(() => !!CH.pide), false);
  assert.match(await digo(p, 'agenda fútbol los próximos tres viernes a las 9 pm'), /Fútbol: los viernes, a las 21:00.*Serían 3 días/s); await toco(p, 'No'); assert.equal(await n(), n0, 'nada se agendó'); assert.deepEqual(p.errores, []);
});
test('ayuda de Claude: solo cuando Jarvis no entiende, y lo aprendido se contesta sin volver a preguntar', async () => {
  const datos = { base: { main: RUTINA }, yo: { main: { sinJarvis: false, propio: 1 } }, items: { cu: { t: 'Cumpleaños de Zoe', all: true, md: '01-22' } } }, ctx = await navegador.newContext({ timezoneId: 'America/Lima', locale: 'es-PE', viewport: { width: 1280, height: 900 } }); await ctx.clock.setFixedTime(new Date('2027-01-04T10:30:00-05:00'));
  await ctx.exposeFunction('leer_', async c => datos[c] || {}); await ctx.exposeFunction('escribir_', async (x, d) => { const [c, i] = x.split('/'); datos[c] ||= {}; if (d) datos[c][i] = d; else delete datos[c][i]; await Promise.all(ctx.pages().map(p => p.evaluate(([c, v]) => window.llega(c, v), [c, datos[c]]))); });
  const pedidos = []; let resp = {}; await ctx.exposeFunction('claude_', async t => { pedidos.push(t); return resp; });
  await ctx.addInitScript(() => { window.samF = Object.assign(async () => ({}), { json: async (t, o) => { const r = await claude_(t); if (r.falla) throw { code: r.falla }; return r; } }); const f = new Date().toLocaleDateString('sv-SE'); for (const x of 'mtn') localStorage.setItem('jarvis_sal' + x, f); });
  const p = await abrirWeb(ctx, url), ult = () => p.evaluate(() => { const m = CH.L.at(-1); return [m.L.join(' '), m.sal || '', !!CH.pide]; }), di = async t => { await p.evaluate(t => conversa(t), t); await p.waitForFunction(() => !CH.L.some(m => m.espera)); await p.waitForTimeout(50); return ult(); };
  await di('¿qué tengo mañana?'); await di('agenda dentista el jueves a las 5'); await di('no'); assert.equal(pedidos.length, 0, 'lo que entiende no gasta');
  resp = { frase: '¿Cuánto tiempo libre me queda mañana?', respuesta: 'x', variantes: ['¿mañana voy a estar holgado de cosas?', '¿qué tan holgada pinta mi jornada mañana?'], aprender: true };
  let r = await di('¿mañana ando holgado de asuntos?'); assert.equal(pedidos.length, 1); assert.match(r[0], /libre/); assert.match(r[1], /ya lo aprendí/); assert.match(pedidos[0], /Agenda de los próximos 28 días:\n2027-01-04 lunes: /); assert.match(pedidos[0], /Mensaje que no entendió:\n¿mañana ando holgado de asuntos\?/);
  r = await di('¿el viernes ando holgado de asuntos?'); assert.equal(pedidos.length, 1, 'con otro día ya no pregunta'); assert.match(r[0], /viernes/); r = await di('¿qué tan holgada pinta mi jornada el jueves?'); assert.equal(pedidos.length, 1, 'ni con otra forma'); assert.match(r[0], /jueves/);
  resp = { frase: null, respuesta: '**Zoe** cumple el 22 de enero, señor.', variantes: [], aprender: true }; r = await di('¿a quién le toca soplar velitas?'); assert.deepEqual(r.slice(0, 2), ['Zoe cumple el 22 de enero, señor.', 'Respuesta de Claude, con los datos de su agenda.']);
  resp = { frase: 'cancela Almuerzo de mañana', respuesta: 'x', aprender: true }; const n0 = JSON.stringify(datos.items) + JSON.stringify(datos.days); r = await di('¿y si mañana me salto lo de la olla?'); assert.match(r[0], /Creo que esto es lo que quiere.*cancela Almuerzo de mañana.*¿Es correcto\?/); assert.equal(JSON.stringify(datos.items) + JSON.stringify(datos.days), n0, 'un pedido nunca se hace sin confirmar'); await di('no');
  resp = { frase: 'agenda Taller el 9 de enero de 10:00 a 11:00', respuesta: 'x', aprender: false }; await di('agenda el taller de barro para el sábado a las 10 de la mañana'); const n1 = pedidos.length; r = await di('no'); assert.equal(pedidos.length, n1, 'un no solo ofrece la ayuda'); await p.click('#charla .ult button'); await p.waitForFunction(() => CH.pide && !CH.L.some(m => m.espera)); assert.equal(pedidos.length, n1 + 1); assert.match(pedidos.at(-1), /taller de barro[\s\S]*no era lo que preguntaba/); assert.deepEqual(await p.evaluate(() => [CH.pide.R[0].k, CH.pide.R[0].s, CH.pide.R[0].dur]), ['2027-01-09', 600, 60]); await di('no');
  resp = { falla: 'rate_limited' }; r = await di('¿me conviene zambullirme en la vorágine?'); assert.match(r[1], /llegó a su límite/); assert.equal(r[2], false);
  await p.evaluate(() => A.ver({ v: 'yo' })); await p.click('[data-a=aprend]'); assert.match(await p.textContent('#dl'), /holgado de asuntos/); await p.click('#dl [data-a=olvida]'); await p.waitForFunction(() => !aprenL().length); await p.click('#df button'); const n = pedidos.length;
  await p.click('[data-a=ayuda]'); await di('¿mañana ando holgado de asuntos?'); assert.equal(pedidos.length, n, 'apagada no pregunta'); assert.deepEqual(p.errores, []); await ctx.close();
});
test('estirar un bloque desde abajo o arriba cambia su hora, como en Outlook', async () => {
  const p = await abrir({ ancho: 1280 }); await p.setViewportSize({ width: 1280, height: 2100 }); if (await p.isVisible('#dl')) await p.click('#df button'); await p.click('nav [data-v=semana]');
  await p.waitForFunction(() => document.getAnimations().every(a => a.effect.getTiming().iterations === Infinity || a.playState === 'finished')); const b0 = '.bk[data-id=pro][data-k="2027-01-04"]', mv = () => p.evaluate(() => plan('2027-01-04').filter(x => x.id === 'pro').map(x => [x.s, x.e])), [[s, e]] = await mv();
  const jala = async (q, n, fin = true) => { await p.hover(b0); const t = await p.locator(`${b0} .asa[data-t=${q}]`).boundingBox(), c = await p.locator('.col[data-k="2027-01-04"]').boundingBox(); await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2); await p.mouse.down(); await p.mouse.move(t.x + t.width / 2, t.y + 12, { steps: 2 }); await p.mouse.move(t.x + 5, c.y + (n - 240) * 1.2, { steps: 4 }); if (fin) await p.mouse.up(); };
  await jala('b', e + 45, false); assert.match(await p.textContent('.bk.estira'), /· 2 h 45 min$/); await p.keyboard.press('Escape'); await p.mouse.up(); assert.deepEqual(await mv(), [[s, e]], 'Esc no cambia nada');
  await jala('b', e + 45); await p.waitForFunction(e => plan('2027-01-04').find(x => x.id === 'pro').e === e, e + 45); assert.ok(!(await p.isVisible('#dl')), 'no abre el editor'); assert.match(await msg(p), /Deshacer/);
  await jala('a', s + 30); await p.waitForFunction(s => plan('2027-01-04').find(x => x.id === 'pro').s === s, s + 30); await p.click('#un'); await p.waitForFunction(s => plan('2027-01-04').find(x => x.id === 'pro').s === s, s);
  await jala('b', s - 60); await p.waitForFunction(e => plan('2027-01-04').find(x => x.id === 'pro').e === e, s + 15); assert.deepEqual(await mv(), [[s, s + 15]], 'nunca queda en menos de 15 minutos'); assert.deepEqual(p.errores, []);
});
test('el editor deja poner la hora en que termina, enlazada con la duración', async () => {
  const p = await abrir({ ancho: 1280 }); if (await p.isVisible('#dl')) await p.click('#df button'); await p.click('nav [data-v=semana]'); await p.click('.bk[data-id=pro][data-k="2027-01-04"] b'); const v = () => p.evaluate(() => ['fS', 'fE', 'fL'].map(i => $(i).value).concat($('fH').textContent));
  const [s, e] = await v(); await p.fill('#fE', '19:30'); await p.fill('#fS', '17:00'); let r = await v(); assert.equal(r[0], '17:00'); assert.notEqual(r[1], '19:30', 'al mover el inicio se conserva la duración'); await p.fill('#fE', '19:30'); assert.deepEqual(await v(), ['17:00', '19:30', '150', '2 h 30 min']);
  await p.fill('#fL', '60'); assert.equal((await v())[1], '18:00'); await p.fill('#fE', '16:00'); assert.match((await v())[3], /después de Empieza/); await p.click('#df .go'); assert.ok(await p.isVisible('#dl'), 'no guarda una hora imposible'); await p.fill('#fE', '18:30'); await p.click('#df .go');
  await p.waitForFunction(() => { const x = plan('2027-01-04').find(x => x.id === 'pro'); return x.s === 1020 && x.e === 1110; }); assert.ok(s && e); assert.deepEqual(p.errores, []);
});
test('fechas y horas dichas con palabras, con hora de fin, medianoche y "que dure hasta"', async () => {
  const p = await abrir({ ahora: new Date('2026-12-27T19:50:00-05:00'), extra: { cal: calTipos() } }); if (await p.isVisible('#dl')) await p.click('#df button'); const pide = () => p.evaluate(() => { const x = CH.pide?.R[0]; return x && [x.t, x.k, x.s, x.s + x.dur]; });
  for (const [t, q] of [['Jarvis agrega el brindis de fin de año que sea el primero de enero a las 00 horas y que dure hasta la una de la mañana.', ['Brindis de fin de año', '2027-01-01', 0, 60]], ['agenda brindis el primero de enero a medianoche hasta la una', ['Brindis', '2027-01-01', 0, 60]], ['agrega brindis el 1ro de enero desde las cero horas hasta la una', ['Brindis', '2027-01-01', 0, 60]],
    ['agrega una reunión el primero de febrero a las 15 horas que dure hasta las 5 de la tarde', ['Reunión', '2027-02-01', 900, 1020]], ['ponme cine el viernes de 7 de la noche a 9 y media de la noche', ['Cine', '2027-01-01', 1140, 1290]], ['agenda estudiar el veinte de enero a las siete de la noche hasta las nueve', ['Estudiar', '2027-01-20', 1140, 1260]],
    ['agenda taller mañana a la una de la tarde hasta las dos', ['Taller', '2026-12-28', 780, 840]], ['agenda taller el sábado a las 2 de la mañana hasta las 3', ['Taller', '2027-01-02', 120, 180]], ['pon taller el 5 de enero de 14 a 16 horas', ['Taller', '2027-01-05', 840, 960]], ['agrega taller el 3 de enero desde las 6 am hasta el mediodía', ['Taller', '2027-01-03', 360, 720]],
    ['agenda taller que empiece a las 10 de la mañana el martes y termine a las 11 y cuarto', ['Taller', '2026-12-29', 600, 675]], ['agenda taller el domingo a las 9 de la mañana y que dure dos horas', ['Taller', '2027-01-03', 540, 660]]]) { await digo(p, t); assert.deepEqual(await pide(), q, t); assert.equal(await p.evaluate(t => cuadraY(t, CH.pide.R), t), true, t); await toco(p, 'No'); }
  assert.match(await digo(p, 'pon fiesta el 31 de diciembre desde las 10 de la noche hasta la una de la mañana'), /de 22:00 a 23:59.*Usted dijo hasta las 01:00.*termina a las 23:59/s); await toco(p, 'No');
  await digo(p, 'agenda taller mañana a las 7 de la noche'); await digo(p, 'mejor a las 12 de la noche'); assert.deepEqual((await pide()).slice(1, 3), ['2026-12-29', 0]);
  assert.equal(await p.evaluate(() => cuadraY('agrega la cena el primero de enero a las 00 horas', [{ t: 'Cena', k: '2026-12-28', s: 540, dur: 60 }])), false, 'nota cuando la propuesta no calza'); assert.deepEqual(p.errores, []);
});
