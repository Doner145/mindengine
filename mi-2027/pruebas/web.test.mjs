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

async function abrir({ rutina = RUTINA, ahora = AHORA } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/Lima', locale: 'es-PE' });
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => m.type() === 'error' && p.errores.push(m.text()));
  p.on('request', r => r.url().startsWith(url) || p.errores.push('Pide algo de internet: ' + r.url()));
  await p.clock.install({ time: ahora });
  await p.addInitScript(rutina => {
    const d = { items: {}, base: rutina ? { main: rutina } : {}, days: {} };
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
const msg = p => p.textContent('#msg');

test('muestra el día con los datos del celular, sin internet ni errores', async () => {
  const p = await abrir();
  assert.match(await p.textContent('#h'), /^Lunes,? 4 de enero/);
  assert.equal(await p.locator('#ag .ev').count(), 4);
  assert.equal(await msg(p), '');
  for (const f of ['600 20px Inter', '700 20px Oxanium']) assert.ok(await p.evaluate(f => document.fonts.load(f).then(x => x.length > 0), f), f);
  for (const v of ['semana', 'habitos', 'anio']) { await p.click(`[data-v=${v}]`); assert.ok(await p.isVisible('#' + v)); }
  assert.deepEqual(p.errores, []);
});

test('en feriado no hay trabajo', async () => {
  const p = await abrir();
  await p.click('#nt');
  assert.deepEqual(await p.locator('#ag .ev b').allTextContents(), ['Gym', 'Almuerzo']);
});

test('leer() entiende fecha, hora y duración', async () => {
  const p = await abrir();
  const casos = {
    'dentista martes 4pm 1h': ['2027-01-05', 960, 1020, 'Dentista'],
    'reunión mañana de 3 a 5': ['2027-01-05', 900, 1020, 'Reunión'],
    'médico el 15 de marzo a las 10:30': ['2027-03-15', 630, 690, 'Médico'],
    'llamar pasado mañana 11am 30 min': ['2027-01-06', 660, 690, 'Llamar'],
    'visita 2 horas': ['2027-01-04', 540, 660, 'Visita'],
    'comprar pan': ['2027-01-04', null, null, 'Comprar pan']
  };
  for (const [txt, [k, s, e, t]] of Object.entries(casos)) {
    const r = await p.evaluate(x => leer(x), txt);
    assert.deepEqual([r.k, r.s, r.e, r.t], [k, s, e, t], txt);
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

test('acomodar pide confirmar, guarda en el celular y se puede deshacer', async () => {
  const p = await abrir();
  await p.fill('#q', 'dentista hoy 3pm 2h');
  await p.click('#cap .go');
  assert.deepEqual(await p.evaluate(() => disco.items), {}, 'no guarda antes de confirmar');
  await p.click('#df .go');
  await p.waitForFunction(() => disco.days['2027-01-04']?.mv);
  const d = await p.evaluate(() => disco);
  assert.equal(Object.values(d.items)[0].t, 'Dentista');
  assert.deepEqual(d.days['2027-01-04'].mv.pro, [{ s: 1020, e: 1140 }]);
  await p.click('#un');
  await p.waitForFunction(() => !Object.keys(disco.items).length && !disco.days['2027-01-04'].mv);
  assert.deepEqual(p.errores, []);
});

test('si no se puede guardar, lo dice', async () => {
  const p = await abrir();
  await p.evaluate(() => { window.falla = 'disco lleno'; });
  await p.check('#hb input');
  await p.waitForFunction(() => /No se pudo guardar/.test(document.getElementById('msg').textContent));
});

test('sin datos invita a importar, e importar reemplaza tras confirmar', async () => {
  const p = await abrir({ rutina: null });
  assert.match(await msg(p), /Importa tu archivo/);
  await p.evaluate(r => elegir({ resumen: 'Rutina de prueba', aviso: 'Reemplaza', datos: { base: { main: r } } }), RUTINA);
  assert.match(await p.textContent('#dc'), /Rutina de prueba/);
  await p.click('#df .go');
  assert.equal(await msg(p), 'Copia importada.');
  assert.equal(await p.locator('#ag .ev').count(), 4);
  await p.evaluate(() => elegir({ error: 'Archivo malo' }));
  assert.match(await p.textContent('#dc'), /Archivo malo/);
});

test('Atrás cierra el diálogo, luego vuelve a Hoy y recién después sale', async () => {
  const p = await abrir();
  await p.click('[data-v=semana]');
  await p.click('.bk >> nth=0');
  assert.deepEqual(await p.evaluate(() => [atras(), atras(), atras()]), [true, true, false]);
});

test('al pasar la medianoche avanza al nuevo día', async () => {
  const p = await abrir({ ahora: new Date('2027-01-04T23:58:00-05:00') });
  await p.clock.runFor(180000);
  assert.match(await p.textContent('#h'), /^Martes,? 5 de enero/);
});
