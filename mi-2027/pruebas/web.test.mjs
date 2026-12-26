// Pruebas de la página en un navegador real, con un celular simulado y datos inventados.
// Uso: node --test pruebas/web.test.mjs   (requiere playwright con Chromium)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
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

async function abrir({ rutina = RUTINA, ahora = AHORA, ancho = 390 } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: 844 }, timezoneId: 'America/Lima', locale: 'es-PE' });
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => m.type() === 'error' && p.errores.push(m.text()));
  p.on('request', r => r.url().startsWith(url) || p.errores.push('Pide algo de internet: ' + r.url()));
  await p.clock.install({ time: ahora });
  await p.addInitScript(rutina => {
    const d = { items: {}, base: rutina ? { main: rutina } : {}, days: {}, lista: {}, notas: {}, mapas: {}, yo: {} };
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
  }, rutina);
  await p.goto(url);
  return p;
}
const msg = p => p.textContent('#aviso');
const disco = p => p.evaluate(() => disco);

test('muestra el día con los datos guardados, sin internet ni errores', async () => {
  const p = await abrir();
  assert.match(await p.textContent('#cHero'), /4 ene.*Lunes/is);
  assert.equal(await p.locator('#cAgenda .ev').count(), 4);
  assert.equal(await msg(p), '');
  for (const f of ['600 20px Inter', '800 20px "Big Shoulders"']) assert.ok(await p.evaluate(f => document.fonts.load(f).then(x => x.length > 0), f), f);
  for (const v of ['semana', 'anio', 'mapas', 'notas', 'yo']) { await p.click(`[data-v=${v}] >> visible=true`); assert.ok(await p.isVisible('#' + v)); }
  assert.deepEqual(p.errores, []);
});

test('ninguna vista se sale del ancho', async () => {
  for (const ancho of [360, 720, 1280]) {
    const p = await abrir({ ancho });
    for (const v of ['hoy', 'semana', 'anio', 'mapas', 'notas', 'yo']) {
      await p.click(`nav [data-v=${v}]`);
      const de = await p.evaluate(() => [...document.querySelectorAll('main .c, nav, #barra')].filter(x => x.offsetParent && (x.getBoundingClientRect().right > innerWidth + 1 || x.scrollWidth > x.clientWidth + 1)).map(x => x.id || x.className));
      assert.deepEqual(de, [], `${v} a ${ancho}px`);
    }
  }
});

test('en feriado no hay trabajo', async () => {
  const p = await abrir();
  await p.click('#cHero [aria-label="Día siguiente"]');
  assert.deepEqual(await p.locator('#cAgenda .ev button').allTextContents(), ['Gym', 'Almuerzo']);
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
  await p.fill('#q', 'dentista hoy 3pm 2h\nleer cada día\ncomprar flores');
  await p.click('#cCaptura .go');
  assert.match(await p.textContent('#dc'), /Dentista.*Leer.*Comprar flores.*Proyecto: 17:00 a 19:00/s);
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
  const b = await p.locator(sel).boundingBox(), c = await p.locator(`.col[data-k="${dia}"]`).boundingBox();
  await p.mouse.move(b.x + 10, b.y + 4); await p.mouse.down();
  await p.mouse.move(b.x + 30, b.y + 20); await p.mouse.move(c.x + 20, c.y + (minuto - 240) * .8 + 4, { steps: 4 }); await p.mouse.up();
}
test('arrastrar cambia solo esa vez, a otra hora o a otro día', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.setViewportSize({ width: 1280, height: 1500 });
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
  await p.setViewportSize({ width: 1280, height: 1500 });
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

test('tarjetas del día: agua, sueño, ánimo, hábitos, línea y prioridades', async () => {
  const p = await abrir();
  await p.click('#cAgua .go'); await p.click('#cAgua .go');
  await p.click('#cSueno [aria-label="Quince minutos más"]');
  await p.click('#cAnimo button >> nth=2');
  await p.check('#cHabitos input');
  await p.fill('#linea', 'Buen <día>'); await p.fill('#t0', 'Informe');
  await p.click('#cTop h2');
  await p.waitForFunction(() => disco.days['2027-01-04']?.top?.[0].t && disco.days['2027-01-04'].linea);
  const d = (await disco(p)).days['2027-01-04'];
  assert.deepEqual([d.agua, d.sueno, d.animo, d.done.gym, d.linea, d.top[0].t], [2, 7, 3, true, 'Buen <día>', 'Informe']);
  assert.deepEqual(p.errores, []);
});

test('el foco suma los minutos al terminar', async () => {
  const p = await abrir();
  await p.click('#cFoco .go');
  await p.clock.runFor(26 * 60000);
  await p.waitForFunction(() => disco.days['2027-01-04']?.foco === 25);
});

test('mapas y notas se guardan', async () => {
  const p = await abrir({ ancho: 1280 });
  await p.click('nav [data-v=mapas]');
  await p.click('#mAyuda .chip >> text=Salud');
  await p.click('.bola:not(.cen)');
  await p.click('#cMapa .go');
  await p.fill('#fT', 'Pierna\nEspalda\nPecho'); await p.click('#df .go');
  await p.click('.mas >> nth=0');
  await p.fill('#fT', 'Sentadilla'); await p.click('#df .go');
  await p.waitForFunction(() => Object.values(disco.mapas)[0]?.h?.[0]?.h?.length);
  assert.deepEqual(Object.values((await disco(p)).mapas)[0].h.map(x => x.t), ['Pierna', 'Espalda', 'Pecho']);
  await p.click('nav [data-v=notas]');
  await p.click('#cNotas .go'); await p.fill('#nT', 'Ideas'); await p.fill('#nX', 'Uno');
  await p.clock.runFor(1000);
  await p.waitForFunction(() => Object.values(disco.notas)[0]?.x === 'Uno');
  assert.deepEqual(p.errores, []);
});

test('un cambio que llega de otro equipo se ve sin borrar lo que escribes', async () => {
  const p = await abrir();
  await p.fill('#lsN', 'a medio escribir');
  await p.evaluate(() => { disco.days['2027-01-04'] = { agua: 5 }; puente.recargar(); });
  assert.match(await p.textContent('#cAgua'), /5\/8/);
  assert.equal(await p.inputValue('#lsN'), 'a medio escribir');
});

test('si no se puede guardar, lo dice y vuelve a lo guardado', async () => {
  const p = await abrir();
  await p.evaluate(() => { window.falla = 'disco lleno'; });
  await p.click('#cAgua .go');
  await p.waitForFunction(() => /No se pudo guardar/.test(document.getElementById('aviso').textContent));
  assert.match(await p.textContent('#cAgua'), /0\/8/);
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

// La versión web usa la base de Claude: responde tarde, entrega datos congelados y avisa a todos los equipos.
async function abrirWeb(ctx, base) {
  const p = await ctx.newPage(); p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  await p.addInitScript(() => {
    const oyen = {}, helar = o => { if (o && typeof o === 'object') { Object.values(o).forEach(helar); Object.freeze(o); } return o; };
    const foto = (docs, fromCache) => ({ metadata: { fromCache }, docs: Object.entries(docs).map(([id, d]) => ({ id, exists: true, data: () => helar(structuredClone(d)) })) });
    window.llega = (c, docs) => oyen[c]?.(foto(docs, false));
    const db = {
      collection: c => ({ onSnapshot: f => { oyen[c] = f; f(foto({}, true)); leer_(c).then(d => f(foto(d, false))); } }),
      doc: x => ({ set: d => escribir_(x, d), delete: () => escribir_(x, null) })
    };
    window.claude = { use: async n => n === 'db' ? db : null };
  });
  await p.clock.setFixedTime(AHORA);
  await p.goto(base);
  await p.waitForFunction(() => !document.getElementById('aviso').textContent);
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
  const [a, b] = await Promise.all([abrirWeb(ctx, url), abrirWeb(ctx, url)]);
  for (let i = 0; i < 4; i++) await a.click('#cAgua .go');
  await b.waitForFunction(() => /4\/8/.test(document.getElementById('cAgua').textContent));
  await b.fill('#lsN', 'Comprar flores'); await b.press('#lsN', 'Enter');
  await a.waitForFunction(() => /Comprar flores/.test(document.getElementById('cLista').textContent));
  await b.fill('#t0', 'Informe'); await b.press('#t0', 'Tab');
  await a.waitForFunction(() => document.getElementById('t0').value === 'Informe');
  assert.match(await a.textContent('#cAgua'), /4\/8/);
  await a.click('nav [data-v=yo]'); await a.click('#cEdHab .chip'); await a.fill('#fT', 'Leer'); await a.click('#df .go');
  await b.waitForFunction(() => /Leer/.test(document.getElementById('cHabitos').textContent));
  assert.deepEqual([a.errores, b.errores], [[], []]);
  assert.deepEqual(Object.keys(datos.base.main.items), Object.keys(RUTINA.items));
  await ctx.close();
});
