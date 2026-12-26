{
const $ = i => document.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const C = { trabajo: '#6fb0ff', proyectos: '#3fdcff', salud: '#86f2cd', familia: '#ffc27a', casa: '#b6bff2' };
const AREAS = { trabajo: 'Trabajo', proyectos: 'Proyectos', salud: 'Salud', familia: 'Citas y familia', casa: 'Casa' };
const RUEDA = ['Cuerpo', 'Mente', 'Trabajo', 'Dinero', 'Pareja', 'Familia', 'Diversión', 'Crecimiento'];
const L7 = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], ORDEN = [1, 2, 3, 4, 5, 6, 0];
const ICO = {
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  semana: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', anio: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  mapas: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="m9 11 7-4M9 13l7 4"/>', notas: '<path d="M6 4h9l4 4v12H6zM9 12h7M9 16h5"/>',
  yo: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>', rayo: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  tres: '<path d="m5 12 4 4 10-10"/>', gota: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', luna: '<path d="M19 14A8 8 0 1 1 10 5a7 7 0 0 0 9 9z"/>', foco: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  libro: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', pulso: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', fuego: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3-4z"/>', fecha: '<path d="M12 20s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/>'
};
$('iconos').innerHTML = Object.entries(ICO).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
const ic = k => `<svg class="i" aria-hidden="true"><use href="#i-${k}"/></svg>`, tit = (i, t, s = '') => `<h2>${ic(i)}${t}<small>${s}</small></h2>`;
const VISTAS = { hoy: ['sol', 'Hoy'], semana: ['semana', 'Semana'], anio: ['anio', '2027'], mapas: ['mapas', 'Mapas'], notas: ['notas', 'Notas'], yo: ['yo', 'Yo'] };
$('nav').innerHTML = Object.entries(VISTAS).map(([v, [i, t]]) => `<button data-a="ver" data-v="${v}">${ic(i)}${t}</button>`).join('');

// ---------- Datos: lo guardado (srv) con lo que está por guardarse (pend) encima ----------
const COL = Object.keys(S), srv = { base: {} }, ok = {}, pend = {}, colas = {};
COL.filter(c => c !== 'habits').forEach(c => srv[c] = {});
let db = null, base = {}, cur = today(), view = 'hoy', nota = null, mapa = null, cam = null, arr = null, foco = null, tAviso = 0;

function deriva() {
  const R = {};
  for (const c in srv) R[c] = { ...srv[c] };
  for (const p in pend) { const [c, i] = p.split('/'); if (pend[p].d) R[c][i] = pend[p].d; else delete R[c][i]; }
  base = R.base.main || {};
  S = { ...R, habits: base.habits || {}, items: Object.fromEntries(Object.entries({ ...base.items, ...R.items }).filter(([, i]) => !i.del)) };
}
const lista = () => Object.keys(srv).every(c => ok[c]);
function avisar(t, deshacer, ms = 7000) {
  clearTimeout(tAviso);
  $('aviso').innerHTML = `<span>${E(t)}</span>` + (deshacer ? '<button id="un">Deshacer</button>' : '');
  if (deshacer) $('un').onclick = () => { avisar('Listo, volvió como estaba.', null, 3000); deshacer(); };
  if (ms) tAviso = setTimeout(() => $('aviso').innerHTML = '', ms);
}
// Cada documento guarda de a uno y en orden. Si falla, se avisa y vuelve a verse lo que sí está guardado.
function set(p, d) {
  if (!lista()) { avisar('Tus datos aún no cargan: ese cambio no se guardó.'); return false; }
  const yo = pend[p] = { d }, [c, i] = p.split('/');
  colas[p] = (colas[p] || Promise.resolve()).then(() => d ? db.doc(p).set(d) : db.doc(p).delete())
    .then(() => { if (d) srv[c][i] = d; else delete srv[c][i]; }, e => avisar('No se pudo guardar. Intenta otra vez. ' + (e?.message || ''), null, 12000))
    .then(() => { if (pend[p] === yo) delete pend[p]; deriva(); draw(); });
  deriva();
  return true;
}
const previo = p => { const [c, i] = p.split('/'); return (pend[p] ? pend[p].d : srv[c][i]) || null; };
function guardar(w, txt) {
  const antes = Object.keys(w).map(p => [p, previo(p)]);
  if (!Object.entries(w).every(([p, d]) => set(p, d ?? (p.startsWith('items/') && base.items?.[p.slice(6)] ? { del: true } : null)))) return draw();
  draw();
  if (txt) avisar(txt, () => { antes.forEach(([p, d]) => set(p, d)); draw(); });
}
const dia = (f, k = cur) => { const b = structuredClone(S.days[k] || {}); f(b); set('days/' + k, b); draw(); };
const cfg = () => S.yo.main || {};
const conf = f => { const b = structuredClone(cfg()); f(b); set('yo/main', b); draw(); };

// ---------- Pintar sin perder el foco ni lo que se está escribiendo ----------
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b.cloneNode(true));
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name);
  for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.nodeName === 'INPUT') { if (/checkbox|radio/.test(a.type)) a.checked = b.hasAttribute('checked'); else if (a !== document.activeElement && b.hasAttribute('value')) a.value = b.getAttribute('value'); return; }
  if (a.nodeName === 'TEXTAREA') { if (a !== document.activeElement) a.value = b.textContent; return; }
  hijos(a, b);
}
function hijos(a, b) {
  const x = [...a.childNodes], y = [...b.childNodes];
  y.forEach((n, i) => x[i] ? morph(x[i], n) : a.append(n.cloneNode(true)));
  x.slice(y.length).forEach(n => n.remove());
}
function pinta(id, html) { const t = document.createElement('template'); t.innerHTML = html; hijos($(id), t.content); }

// ---------- Diálogos ----------
function dlg(t, c, b = [['Cerrar']]) {
  $('dt').textContent = t; $('dc').innerHTML = c; $('df').innerHTML = '';
  b.forEach(([n, f, g]) => { const e = document.createElement('button'); e.textContent = n; if (g) e.className = 'go fin'; e.onclick = () => { if (f?.() !== false) $('dl').close(); }; $('df').append(e); });
  if (!$('dl').open) $('dl').showModal();
}
const cuando = n => (n.wd ? 'Cada ' + (n.wd.length === 7 ? 'día' : n.wd.map(d => NOM[d]).join(', ')) : F(n.k)) + (n.s == null ? '' : ', ' + T(n.s) + ' a ' + T(n.e));
// Muestra qué va a cambiar y recién guarda si el usuario acepta.
function proponer(r, listo, k) {
  const w = [...new Set(r.warn)];
  dlg(r.ev.length === 1 ? r.ev[0].t : r.ev.length + ' cosas por ordenar',
    r.ev.map(n => `<p class="pr"><b>${E(n.t)}</b><br><span class="mut">${E(n.que || cuando(n))}</span></p>`).join('')
    + (w.length ? `<p class="ojo">Se cruza con ${E(w.join(' y '))}, que no se mueve solo.</p>` : '')
    + `<p class="mut">${r.ch.length ? 'Para que alcance:' : w.length ? 'Avisa o ajusta esa parte por tu lado.' : 'Tienes ese espacio libre.'}</p>` + r.ch.map(c => `<p>${E(c)}</p>`).join(''),
    [['Cancelar'], ['Aplicar', () => { if (k) cur = k; guardar(r.w, r.ch.length ? 'Día reacomodado.' : 'Agendado.'); listo?.(); }, 1]]);
}
const aplicar = (r, txt, k) => r.ch.length || r.warn.length ? proponer(r, null, k) : guardar(r.w, txt);

function ordenar(txt, listo) {
  const Ls = txt.split('\n').map(x => x.trim()).filter(Boolean);
  if (!Ls.length) return;
  if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
  let agenda = 0, ultimo = null;
  const r = ensayar((pon, w) => {
    const ev = [], ch = [], warn = [];
    for (const l of Ls) {
      const n = leer(l, view === 'hoy' ? cur : today());
      ultimo = n;
      if (n.s !== null) {
        agenda++;
        const x = acomodar(pon, n.k, n), h = { s: T(n.s), e: T(n.e) };
        pon('items/' + nid(), n.wd ? { t: n.t, a: /gym|entren|corr|yoga|calisten|camin/i.test(n.t) ? 'salud' : 'casa', wd: n.wd, ...h } : { t: n.t, a: 'familia', date: n.k, ...h });
        ch.push(...x.ch); warn.push(...x.warn);
      } else if (n.wd) {
        const b = structuredClone(w['base/main'] || base);
        b.habits = { ...b.habits, [nid()]: { t: n.t, days: n.wd, n: Object.keys(b.habits || {}).length + 1 } };
        pon('base/main', b); n.que = 'Hábito: ' + cuando(n).toLowerCase();
      } else {
        const top = [0, 1, 2].map(i => S.days[n.k]?.top?.[i] || { t: '', d: false }), i = n.f ? top.findIndex(x => !x.t) : -1;
        if (i >= 0) { top[i] = { t: n.t, d: false }; pon('days/' + n.k, { ...S.days[n.k], top }); n.que = 'Prioridad del ' + F(n.k); }
        else { pon('lista/' + nid(), { t: n.t + (n.f ? ' (' + F(n.k, { weekday: 'short', day: 'numeric' }) + ')' : ''), n: Date.now() + ev.length, d: false }); n.que = 'A tu lista de pendientes'; }
      }
      ev.push(n);
    }
    return { ev, ch, warn };
  });
  if (agenda) proponer(r, listo, view === 'hoy' ? r.ev.find(n => n.s !== null).k : null);
  else { guardar(r.w, r.ev.length === 1 ? r.ev[0].t + ': ' + r.ev[0].que.toLowerCase() + '.' : 'Ordenado.'); listo?.(); }
}

// ---------- Editor de un bloque ----------
const selDias = v => `<div class="dias" role="group" aria-label="Se repite">${ORDEN.map(d => `<button type="button" data-a="tog" data-d="${d}" aria-pressed="${v.includes(d)}" aria-label="${NOM[d]}">${L7[d]}</button>`).join('')}</div>`;
const diasSel = () => [...$('dc').querySelectorAll('.dias [aria-pressed=true]')].map(b => +b.dataset.d).sort();
function editor(k, id, s) {
  const it = id && S.items[id], x = id ? plan(k).find(z => z.id === id && z.s === s) : { t: '', a: 'familia', s, e: Math.min(s + 60, 1439) };
  if (!x) return;
  const hecho = S.days[k]?.bk?.[id + s];
  const campos = () => ({ t: $('fT').value.trim(), a: $('fA').value, k: $('fD').value || k, s: M($('fS').value || T(x.s)), dur: Math.max(5, +$('fL').value || 60), wd: diasSel() });
  dlg(id ? x.t : 'Nuevo', `<label class="cp">Qué<input id="fT" maxlength="90" value="${E(x.t)}" placeholder="Dentista"></label>
   <div class="dos"><label class="cp">Día<input type="date" id="fD" value="${k}"></label><label class="cp">Tipo<select id="fA">${Object.entries(AREAS).map(([a, t]) => `<option value="${a}" ${a === x.a ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
   <label class="cp">Empieza<input type="time" id="fS" value="${T(x.s)}"></label><label class="cp">Dura (minutos)<input type="number" id="fL" min="5" max="1200" step="5" value="${x.e - x.s}"></label></div>
   <label class="cp">Se repite cada</label>${selDias(it?.wd || [])}
   ${it?.wd ? `<label class="fila"><input type="checkbox" id="fU" checked><span>Cambiar solo el ${E(F(k, { weekday: 'long', day: 'numeric' }))}</span></label>` : ''}
   ${id ? `<div class="seg"><button data-a="hecho" data-k="${k}" data-id="${E(id)}" data-s="${s}">${hecho ? 'Marcar pendiente' : 'Ya lo hice'}</button><button data-a="alargar" data-k="${k}" data-id="${E(id)}" data-s="${s}">Se alargó 30 min</button><button data-a="otroDia" data-k="${k}" data-id="${E(id)}" data-s="${s}">Otro día con espacio</button><button data-a="hoyNo" data-k="${k}" data-id="${E(id)}" data-s="${s}">Este día no</button><button data-a="borrar" data-id="${E(id)}">${it.wd ? 'Borrar todos' : 'Borrar'}</button></div>` : ''}`,
  [['Cerrar'], ['Guardar', () => {
    const c = campos();
    if (!c.t) { $('fT').focus(); return false; }
    const e = Math.min(c.s + c.dur, 1439);
    if (e <= c.s) return false;
    const n = { t: c.t, k: c.k, s: c.s, e }, hora = { s: T(c.s), e: T(e) };
    if (id && it.wd && $('fU').checked) {
      if (c.k === k && c.s === x.s && e === x.e) return;
      setTimeout(() => aplicar(mover(k, id, s, c.k, c.s, e - c.s), 'Cambiado solo ese día.', c.k));
      return;
    }
    const r = ensayar(pon => {
      if (id) pon('items/' + id, null);
      if (id && S.days[k]?.mv?.[id]) { const mv = { ...S.days[k].mv }; delete mv[id]; pon('days/' + k, { ...S.days[k], mv }); }
      const q = acomodar(pon, c.k, n);
      const flex = it?.flex && c.a === it.a ? { flex: true } : {};
      pon('items/' + (id || nid()), c.wd.length ? { t: c.t, a: c.a, wd: c.wd, ...hora } : { t: c.t, a: c.a, date: c.k, ...hora, ...flex });
      return { ev: [{ ...n, wd: c.wd.length ? c.wd : null }], ch: q.ch, warn: q.warn };
    });
    setTimeout(() => aplicar(r, c.wd.length ? 'Guardado. Se repite cada semana.' : 'Guardado.'));
  }, 1]]);
  if (!id) $('fT').focus();
}
const pedir = (t, etq, v, f, multi) => { dlg(t, `<label class="cp">${etq}${multi ? `<textarea id="fT" rows="4">${E(v)}</textarea>` : `<input id="fT" maxlength="120" value="${E(v)}">`}</label>`, [['Cancelar'], ['Guardar', () => { const x = $('fT').value.trim(); if (!x) return false; f(x); }, 1]]); $('fT').focus(); };

// ---------- Acciones: cada botón dice la suya en data-a ----------
const num = (v, a, b) => Math.min(b, Math.max(a, v));
const rama = (m, p) => p === '' ? m : p.split('.').reduce((x, i) => x.h[+i], m);
const enMapa = f => { const m = structuredClone(S.mapas[mapa]); m.h ||= []; f(m); set('mapas/' + mapa, m); draw(); };
const A = {
  ver: d => { view = d.v; if (view !== 'mapas') mapa = null; cam = null; draw(); scrollTo(0, 0); if (view === 'semana') alDia(); },
  dia: d => { cur = d.k; view = 'hoy'; draw(); scrollTo(0, 0); },
  paso: d => { const n = +d.n; if (d.u === 'mes') { const x = P(cur); x.setDate(1); x.setMonth(x.getMonth() + n); cur = K(x); } else cur = add(cur, d.u === 'sem' ? 7 * n : n); draw(); },
  hoy: () => { cur = today(); draw(); alDia(); },
  ejemplo: (d, e) => { const q = $('q'); q.value = (q.value.trim() ? q.value.trimEnd() + '\n' : '') + e.textContent; q.focus(); },
  ordenar: d => { const q = $(d.q); if (!q.value.trim()) return q.focus(); ordenar(q.value, () => { q.value = ''; }); },
  ev: d => editor(d.k, d.id, +d.s),
  bk: d => dia(b => b.bk = { ...b.bk, [d.id + d.s]: !b.bk?.[d.id + d.s] }, d.k),
  hecho: d => { $('dl').close(); A.bk(d); },
  alargar: d => { const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s); $('dl').close(); const r = mover(d.k, d.id, +d.s, d.k, +d.s, x.e - x.s + 30); r.ev[0].t += ' se alarga'; aplicar(r, 'Se alargó 30 min.'); },
  otroDia: d => {
    $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), n = x.e - x.s;
    for (let i = 1; i < 8; i++) { const k2 = add(d.k, i), g = gaps(plan(k2), 420, 1290).find(g => g[1] - g[0] >= n); if (g) return guardar(mover(d.k, d.id, +d.s, k2, g[0]).w, x.t + ' pasó al ' + F(k2) + ', ' + T(g[0]) + '.'); }
    avisar('No hay un hueco de ' + H(n) + ' en los próximos 7 días.');
  },
  hoyNo: d => { $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), resto = plan(d.k).filter(z => z.id === d.id && z.s !== +d.s).map(z => ({ s: z.s, e: z.e })); guardar({ ['days/' + d.k]: { ...S.days[d.k], mv: { ...S.days[d.k]?.mv, [d.id]: resto } } }, x.t + ' salió de este día.'); },
  borrar: d => { $('dl').close(); guardar({ ['items/' + d.id]: null }, 'Borraste ' + S.items[d.id].t + '.'); },
  tog: (d, e) => e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'),
  hab: d => dia(b => b.done = { ...b.done, [d.id]: !b.done?.[d.id] }, d.k || cur),
  agua: d => dia(b => b.agua = num((b.agua || 0) + +d.n, 0, 30)),
  sueno: d => dia(b => b.sueno = num((b.sueno ?? 7) + (b.sueno == null ? 0 : +d.n), 0, 16)),
  leo: d => dia(b => b.leo = num((b.leo || 0) + +d.n, 0, 2000)),
  libro: () => pedir('Qué estás leyendo', 'Libro', cfg().libro || '', x => conf(b => b.libro = x)),
  animo: d => dia(b => b[d.c] = b[d.c] === +d.n ? 0 : +d.n),
  fMin: d => { if (foco) foco.fin += d.n * 6e4; else conf(b => b.foco = num((b.foco || 25) + +d.n, 5, 180)); fGuarda(); draw(); },
  fIr: () => {
    const m = cfg().foco || 25;
    if (!foco) foco = { fin: Date.now() + m * 6e4, tot: m * 6e4, k: today() };
    else if (foco.queda) foco = { ...foco, fin: Date.now() + foco.queda, queda: 0 };
    else foco.queda = Math.max(0, foco.fin - Date.now());
    fGuarda(); draw();
  },
  fFin: () => fTermina(true),
  lsDel: d => guardar({ ['lista/' + d.id]: null }, 'Borrado.'),
  lsHoy: d => {
    const x = S.lista[d.id], g = gaps(plan(cur), Math.max(420, cur === today() ? Math.ceil(nowM() / 15) * 15 : 0), 1320).find(g => g[1] - g[0] >= 30);
    if (!g) return avisar('Ese día no queda un hueco de 30 min.');
    guardar({ ['lista/' + d.id]: null, ['items/' + nid()]: { t: x.t, a: 'casa', date: cur, s: T(g[0]), e: T(g[0] + 30), flex: true } }, x.t + ' quedó a las ' + T(g[0]) + '.');
  },
  rachaMas: () => pedir('Nueva racha', 'Días seguidos sin… (por ejemplo: sin redes en la cama)', '', x => conf(b => b.rachas = [...b.rachas || [], { id: nid(), t: x, desde: today(), mejor: 0 }])),
  rachaNo: d => { const a = cfg(); conf(b => { const r = b.rachas.find(x => x.id === d.id), n = diasDe(r); r.mejor = Math.max(r.mejor || 0, n); r.desde = today(); }); avisar('Empieza de nuevo hoy. Tu mejor marca queda guardada.', () => { set('yo/main', a); draw(); }); },
  rachaX: d => { const a = cfg(); conf(b => b.rachas = b.rachas.filter(x => x.id !== d.id)); avisar('Racha borrada.', () => { set('yo/main', a); draw(); }); },
  palabra: () => pedir('Tu palabra de 2027', 'Una palabra que resuma el año', cfg().palabra || '', x => conf(b => b.palabra = x)),
  meta: d => conf(b => { const m = b.metas.find(x => x.id === d.id); m.d = !m.d; }),
  metaX: d => { const a = cfg(); conf(b => b.metas = b.metas.filter(x => x.id !== d.id)); avisar('Meta borrada.', () => { set('yo/main', a); draw(); }); },
  // Mapas
  abrir: d => { mapa = d.id; cam = null; draw(); }, todos: () => { mapa = null; cam = null; draw(); }, ajustar: () => { cam = null; dMapa(); }, zoom: d => { cam.z = num(cam.z * d.n, .3, 2.5); camara(); },
  centro: () => pedir('Centro del mapa', 'Nombre', cfg().centro || 'Mi 2027', x => conf(b => b.centro = x)),
  bolaMas: d => { const f = x => { set('mapas/' + nid(), { t: x, n: Date.now(), h: [] }); cam = null; draw(); }; d.t ? f(d.t) : pedir('Nuevo mapa', 'Tema', '', f); },
  mapaEd: () => pedir('Cambiar nombre', 'Tema', S.mapas[mapa].t, x => enMapa(m => m.t = x)),
  mapaX: () => { const p = 'mapas/' + mapa; mapa = null; cam = null; guardar({ [p]: null }, 'Mapa borrado.'); },
  ramaMas: d => pedir('Agregar a ' + rama(S.mapas[mapa], d.p).t, 'Una rama por línea', '', x => { enMapa(m => { const r = rama(m, d.p); r.h = [...r.h || [], ...x.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, h: [] }))]; }); cam = null; dMapa(); }, true),
  ramaEd: d => { const r = rama(S.mapas[mapa], d.p); dlg(r.t, `<label class="cp">Nombre<input id="fT" maxlength="120" value="${E(r.t)}"></label>`, [['Borrar', () => { const a = S.mapas[mapa], p = 'mapas/' + mapa, q = d.p.split('.'), i = +q.pop(); enMapa(m => rama(m, q.join('.')).h.splice(i, 1)); avisar('Rama borrada.', () => { set(p, a); draw(); }); }], ['Agregar rama', () => { setTimeout(() => A.ramaMas(d)); }], ['Guardar', () => { const x = $('fT').value.trim(); if (!x) return false; enMapa(m => rama(m, d.p).t = x); }, 1]]); },
  // Notas
  nota: d => { fNota(); nota = d.id; draw(); }, notaMas: () => { fNota(); nota = nid(); set('notas/' + nota, { t: '', x: '', n: Date.now() }); draw(); $('nT').focus(); },
  notaX: () => { const p = 'notas/' + nota; clearTimeout(tNota); tNota = 0; nota = null; guardar({ [p]: null }, 'Nota borrada.'); },
  // Hábitos y datos
  habEd: d => {
    const h = S.habits[d.id] || { t: '', days: [1, 2, 3, 4, 5] }, id = d.id || nid();
    const gb = f => { const b = structuredClone(base); b.habits ||= {}; f(b.habits); return b; };
    dlg(d.id ? 'Hábito' : 'Nuevo hábito', `<label class="cp">Nombre<input id="fT" maxlength="60" value="${E(h.t)}"></label><label class="cp">Días que toca</label>${selDias(h.days)}`,
      [...d.id ? [['Borrar', () => guardar({ 'base/main': gb(x => delete x[id]) }, 'Hábito borrado.')]] : [['Cancelar']], ['Guardar', () => { const t = $('fT').value.trim(), days = diasSel(); if (!t || !days.length) return false; guardar({ 'base/main': gb(x => x[id] = { ...h, t, days, n: h.n || Object.keys(x).length + 1 }) }, 'Hábito guardado.'); }, 1]]);
  },
  exportar: () => window.puente?.exportar(), importar: () => window.puente?.importar(),
  mic: () => dictar()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && b.type !== 'checkbox') A[b.dataset.a](b.dataset, b); });
document.addEventListener('change', e => {
  const x = e.target, d = x.dataset;
  if (x.type === 'checkbox' && d.a) A[d.a](d, x);
  else if (d.top) dia(b => { b.top = [0, 1, 2].map(i => ({ t: '', d: false, ...b.top?.[i] })); if (x.type === 'checkbox') b.top[d.top].d = x.checked; else b.top[d.top].t = x.value.trim(); }, d.k);
  else if (d.ls) { const v = S.lista[d.ls]; if (v) set('lista/' + d.ls, { ...v, d: x.checked }); draw(); }
  else if (x.id === 'linea') dia(b => b.linea = x.value.trim(), d.k);
  else if (d.rueda) conf(b => b.rueda = { ...b.rueda, [d.rueda]: +x.value });
  else if (d.cfg) conf(b => b[d.cfg] = num(+x.value || 1, 1, 500));
});
const nuevo = { lsN: t => set('lista/' + nid(), { t, n: Date.now(), d: false }), mtN: t => conf(b => b.metas = [...b.metas || [], { id: nid(), t, d: false }]) };
document.addEventListener('keydown', e => {
  const x = e.target;
  if (e.key !== 'Enter' || e.isComposing) return;
  if (nuevo[x.id] && x.value.trim()) { nuevo[x.id](x.value.trim()); x.value = ''; draw(); }
  else if (x.id === 'q2') A.ordenar({ q: 'q2' });
  else if (x.id === 'q' && (e.ctrlKey || e.metaKey)) A.ordenar({ q: 'q' });
  else if (x.id === 'fT' && x.nodeName === 'INPUT') { e.preventDefault(); $('df').querySelector('.go')?.click(); }
});
document.addEventListener('focusout', () => setTimeout(draw));

// ---------- Foco ----------
const fGuarda = () => { try { foco ? localStorage.setItem('foco', JSON.stringify(foco)) : localStorage.removeItem('foco'); } catch {} };
try { foco = JSON.parse(localStorage.getItem('foco')); } catch {}
const fQueda = () => foco ? foco.queda || Math.max(0, foco.fin - Date.now()) : (cfg().foco || 25) * 6e4;
function fTermina(antes) {
  const f = foco, m = Math.round((f.tot - fQueda()) / 6e4);
  if (!lista()) return;
  foco = null; fGuarda();
  if (m > 0) dia(b => b.foco = (b.foco || 0) + m, f.k); else draw();
  if (m > 0) avisar((antes ? 'Guardado: ' : 'Terminaste: ') + H(m) + ' de foco.');
}

// ---------- Vista Hoy ----------
const xy = (m, r) => { const a = m / 1440 * 2 * Math.PI - Math.PI / 2; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)].map(v => v.toFixed(1)); };
const arc = (s, e, r) => `M${xy(s, r)}A${r} ${r} 0 ${e - s > 720 ? 1 : 0} 1 ${xy(e, r)}`;
const diasDe = r => Math.max(0, Math.round((P(today()) - P(r.desde)) / 864e5));
const MONT = '<svg class="mont" viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#1b52c4" d="m0 190 150-90 90 50 170-140 140 120 100-50 150 80v110H0z"/><path fill="#e6f1ff" d="m410 10 51 44-26-6-23 20-20-17-37 15z"/><path fill="#143f9f" opacity=".8" d="m0 220 190-60 140 44 180-60 160 60 130-34v100H0z"/><path fill="#071a4c" opacity=".85" d="M0 260v-40l120 14 170-24 190 34 160-30 160 26v20z"/></svg>';
const nada = t => `<p class="mut">${t}</p>`, pm = (a, v, n) => `<button class="red" data-a="${a}" data-n="${v}" aria-label="${n}">${v < 0 ? '−' : '+'}</button>`;
function dHoy() {
  const hoy = cur === today(), L = plan(cur), day = S.days[cur] || {}, n = nowM(), act = hoy && L.find(x => x.s <= n && n < x.e), sig = hoy && L.find(x => x.s > n), g = cfg();
  const lib = gaps(L, Math.max(360, hoy ? n : 0), 1320).reduce((a, x) => a + x[1] - x[0], 0), d = P(cur), fin = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), cumple = fechas(cur).map(f => f.t).join(', ');
  pinta('cHero', MONT + `<div><h1>${d.getDate()} ${E(d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '').slice(0, 3))}</h1><p style="font-size:18px;margin:0">${E(F(cur, { weekday: 'long' }).replace(/^./, c => c.toUpperCase()))}${cumple ? ' · <b>' + E(cumple) + '</b>' : ''}</p>
   <p class="mut" style="margin:0">${!L.length ? 'Día libre.' : lib ? H(lib) + (hoy ? ' libres hasta las 22:00.' : ' libres en el día.') : 'Sin huecos libres.'}${sig ? ` Sigue ${E(sig.t)} a las ${T(sig.s)}.` : ''}</p>
   <div class="prog" title="Avance del mes" style="max-width:260px"><i style="width:${d.getDate() / fin * 100}%"></i></div>
   <div class="fila"><button class="red" data-a="paso" data-n="-1" aria-label="Día anterior">←</button><button data-a="hoy">Hoy</button><button class="red" data-a="paso" data-n="1" aria-label="Día siguiente">→</button></div></div>
   <svg id="ring" viewBox="0 0 320 320" role="img" aria-label="Tu día en 24 horas"><circle cx="160" cy="160" r="150" fill="#061542" opacity=".72"/><circle cx="160" cy="160" r="128" fill="none" stroke="#8cc8ff33" stroke-width="24"/>${L.map(x => `<path d="${arc(x.s + 3, Math.max(x.e - 3, x.s + 5), 128)}" fill="none" stroke="${C[x.a] || C.casa}" stroke-width="${x === act ? 32 : 22}" opacity="${hoy && x.e <= n ? .4 : 1}"/>`).join('')}${[0, 6, 12, 18].map(h => { const [a, b] = xy(h * 60, 99); return `<text x="${a}" y="${+b + 6}" text-anchor="middle" font-size="17" fill="#c4dcff">${h}</text>`; }).join('')}${hoy ? `<path d="M${xy(n, 108)}L${xy(n, 150)}" stroke="#fff" stroke-width="4"/>` : ''}<text class="n" x="160" y="${hoy ? 164 : 172}" text-anchor="middle" font-size="60" fill="#fff">${hoy ? T(n) : L.length}</text><text x="160" y="190" text-anchor="middle" font-size="16" fill="#c4dcff">${E(hoy ? (act ? act.t : 'Libre').slice(0, 17) : 'bloques')}</text></svg>`);
  pinta('cTop', tit('tres', 'Tres prioridades') + [0, 1, 2].map(i => { const x = day.top?.[i] || {}; return `<div class="li"><input type="checkbox" data-top="${i}" data-k="${cur}" aria-label="Prioridad ${i + 1} lista" ${x.d ? 'checked' : ''}><input id="t${i}" data-top="${i}" data-k="${cur}" maxlength="90" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Después', 'Si alcanza'][i]}" value="${E(x.t)}"></div>`; }).join(''));
  const hechos = L.filter(x => day.bk?.[x.id + x.s]).length;
  pinta('cAgenda', tit('semana', 'Agenda', L.length ? hechos + ' de ' + L.length : '') + '<div>' + (L.map(x => { const at = `data-k="${cur}" data-id="${E(x.id)}" data-s="${x.s}"`, h = day.bk?.[x.id + x.s]; return `<div class="ev ${x === act ? 'ahora' : ''} ${h ? 'ok' : ''}" style="--c:${C[x.a] || C.casa}"><input type="checkbox" data-a="bk" ${at} aria-label="${E(x.t)}, hecho" ${h ? 'checked' : ''}><i>${T(x.s)} a ${T(x.e)}</i><button data-a="ev" ${at}>${E(x.t)}</button><span class="tag">${x === act ? 'ahora' : x.mv ? 'movido' : ''}</span></div>`; }).join('') || nada('Nada agendado.')) + '</div>');
  const Q = Object.entries(S.lista).sort((a, b) => !!a[1].d - !!b[1].d || a[1].n - b[1].n);
  pinta('cLista', tit('notas', 'Pendientes', Q.length ? Q.filter(x => !x[1].d).length + ' abiertos' : '') + '<input id="lsN" maxlength="120" aria-label="Agregar pendiente" placeholder="Agrega algo y presiona Enter"><div>' + Q.map(([id, x]) => `<div class="li"><input type="checkbox" data-ls="${E(id)}" aria-label="${E(x.t)}, hecho" ${x.d ? 'checked' : ''}><span style="${x.d ? 'text-decoration:line-through;opacity:.6' : ''}">${E(x.t)}</span>${x.d ? '' : `<button class="red" data-a="lsHoy" data-id="${E(id)}" aria-label="Ponerlo en un hueco del día" title="Ponerlo en un hueco del día">→</button>`}<button class="red" data-a="lsDel" data-id="${E(id)}" aria-label="Borrar ${E(x.t)}">×</button></div>`).join('') + '</div>' + (Q.length ? '' : nada('Lo que no tiene hora cae aquí. La flecha lo pone en el primer hueco del día.')));
  const am = g.aguaMeta || 8, ag = day.agua || 0;
  pinta('cAgua', tit('gota', 'Agua') + `<div class="fila" style="flex-wrap:nowrap"><div class="vaso"><i style="height:${Math.min(100, ag / am * 100)}%"></i></div><div><b class="n g">${ag}<small>/${am}</small></b></div></div><div class="fila">${pm('agua', -1, 'Un vaso menos')}<button class="go red" data-a="agua" data-n="1" aria-label="Un vaso más">+</button></div>`);
  const S7 = [...Array(7)].map((_, i) => add(cur, i - 6)), ns = S7.map(k => S.days[k]?.sueno), con = ns.filter(x => x != null);
  pinta('cSueno', tit('luna', 'Sueño', con.length ? 'promedio ' + (con.reduce((a, b) => a + b, 0) / con.length).toFixed(1) + ' h' : '') + `<div class="fila"><b class="n g">${day.sueno ?? '–'}<small> h</small></b><span class="fila fin">${pm('sueno', -.25, 'Quince minutos menos')}${pm('sueno', .25, 'Quince minutos más')}</span></div><div class="bars">${S7.map((k, i) => `<span class="${k === cur ? 'hoy' : ''}"><i style="height:${Math.min(100, (ns[i] || 0) / 10 * 100)}%"></i>${L7[wd(k)]}</span>`).join('')}</div>`);
  const q = fQueda(), tot = foco ? foco.tot : q, seg = Math.ceil(q / 1000);
  pinta('cFoco', tit('foco', 'Foco', day.foco ? H(day.foco) + ' hoy' : '') + `<div class="fila" style="flex-wrap:nowrap"><svg viewBox="0 0 80 80" width="84" style="flex:none"><circle cx="40" cy="40" r="34" fill="none" stroke="#8dbcff40" stroke-width="7"/><circle cx="40" cy="40" r="34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(foco ? q / tot : 1) * 213.6} 300" transform="rotate(-90 40 40)"/><text class="n" id="fT0" x="40" y="47" text-anchor="middle" font-size="22" fill="#fff">${(seg / 60 | 0) + ':' + String(seg % 60).padStart(2, '0')}</text></svg><div style="flex:1;display:grid;gap:6px">${foco ? '' : `<button data-a="fMin" data-n="5" aria-label="Cinco minutos más" style="padding:0;min-height:38px">+5</button><button data-a="fMin" data-n="-5" aria-label="Cinco minutos menos" style="padding:0;min-height:38px">−5</button>`}</div></div><div class="fila"><button class="go" style="flex:1;padding-inline:4px" data-a="fIr">${!foco ? 'Empezar' : foco.queda ? 'Seguir' : 'Pausa'}</button>${foco ? '<button data-a="fFin" style="flex:1;padding-inline:4px">Listo</button>' : ''}</div>`);
  const Hb = habs(cur);
  pinta('cHabitos', tit('tres', 'Hábitos', Hb.length ? Hb.filter(([i]) => day.done?.[i]).length + ' de ' + Hb.length : '') + '<div>' + (Hb.map(([id, h]) => `<div class="li"><input type="checkbox" data-a="hab" data-id="${E(id)}" aria-label="${E(h.t)}" ${day.done?.[id] ? 'checked' : ''}><span>${E(h.t)}</span><span class="pts" title="Últimos 7 días">${S7.map(k => `<i class="${S.days[k]?.done?.[id] ? 's' : h.days.includes(wd(k)) ? '' : 'x'}"></i>`).join('')}</span><small title="Racha">${racha(id, h)}</small></div>`).join('') || nada('Hoy no toca ninguno: día de descanso.')) + '</div>');
  const lm = g.leoMeta || 20, le = day.leo || 0, ls = [...Array(7)].reduce((a, _, i) => a + (S.days[add(lunes(cur), i)]?.leo || 0), 0);
  pinta('cLectura', tit('libro', 'Lectura') + `<button data-a="libro" style="text-align:left;border-style:dashed">${E(g.libro || 'Qué estás leyendo')}</button><b class="n g">${le}<small> / ${lm} páginas</small></b><div class="prog"><i style="width:${Math.min(100, le / lm * 100)}%"></i></div><small>${ls} esta semana</small><div class="dial">${[-5, -1, 1, 5, 10].map(n => `<button data-a="leo" data-n="${n}">${n > 0 ? '+' + n : '−' + -n}</button>`).join('')}</div>`);
  const dial = (c, t, N) => `<div><div class="fila" style="margin-bottom:6px">${t}<b class="fin">${N[day[c] - 1] || ''}</b></div><div class="dial" role="group" aria-label="${t}">${N.map((x, i) => `<button data-a="animo" data-c="${c}" data-n="${i + 1}" aria-pressed="${day[c] === i + 1}" aria-label="${x}" title="${x}"><i>${[1, 2, 3, 4, 5].map(j => `<u class="${j > i + 1 ? 'no' : ''}" style="height:${4 + j * 2.6}px"></u>`).join('')}</i></button>`).join('')}</div></div>`;
  pinta('cAnimo', tit('pulso', 'Cómo estás') + dial('animo', 'Ánimo', ['Mal', 'Bajo', 'Bien', 'Muy bien', 'Genial']) + dial('energia', 'Energía', ['Nada', 'Poca', 'Normal', 'Alta', 'Full']));
  pinta('cRachas', tit('fuego', 'Rachas', 'días sin') + '<div>' + (g.rachas || []).map(r => { const n = diasDe(r), sg = [7, 14, 30, 60, 90, 180, 365].find(x => x > n) || n + 365; return `<div class="li" style="flex-wrap:wrap;padding-block:6px"><b class="n g" style="flex:none;min-width:48px">${n}</b><span><b>${E(r.t)}</b><small style="display:block">Faltan ${sg - n} para ${sg}${r.mejor ? ' · mejor ' + Math.max(r.mejor, n) : ''}</small><div class="prog"><i style="width:${n / sg * 100}%"></i></div></span><button data-a="rachaNo" data-id="${E(r.id)}">Fallé</button><button class="red" data-a="rachaX" data-id="${E(r.id)}" aria-label="Borrar racha">×</button></div>`; }).join('') + '</div>' + ((g.rachas || []).length ? '' : nada('Algo que quieras dejar: aquí cuentas los días seguidos.')) + '<button class="chip" data-a="rachaMas">Agregar racha</button>');
  const ant = Object.entries(S.days).filter(([k, x]) => x.linea && k < cur).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 3);
  pinta('cLinea', tit('notas', 'Una línea al día') + `<textarea id="linea" rows="2" maxlength="280" data-k="${cur}" aria-label="Una línea sobre tu día" placeholder="¿Qué vale la pena recordar de hoy?">${E(day.linea)}</textarea>` + ant.map(([k, x]) => `<p class="mut"><b>${E(F(k, { weekday: 'short', day: 'numeric', month: 'short' }))}</b> ${E(x.linea)}</p>`).join(''));
  const mt = (g.metas || []).find(m => !m.d), falta = Math.round((P('2027-01-01') - P(today())) / 864e5);
  pinta('cPalabra', tit('anio', '2027', falta > 0 ? 'faltan ' + falta + ' días' : '') + `<b class="n lema">${E(g.palabra || 'Tu palabra')}</b>${mt ? `<label class="fila"><input type="checkbox" data-a="meta" data-id="${E(mt.id)}">${E(mt.t)}</label>` : nada('Elige una palabra y tus metas del año.')}<div class="fila" style="margin-top:auto"><button data-a="palabra">${g.palabra ? 'Cambiar palabra' : 'Elegir palabra'}</button><button data-a="ver" data-v="anio">Ver mi 2027</button></div>`);
  const o = []; for (let i = 1; i < 120 && o.length < 5; i++) fechas(add(cur, i)).forEach(f => o.push([add(cur, i), f]));
  pinta('cFechas', tit('fecha', 'Próximas fechas') + '<div>' + (o.slice(0, 5).map(([k, f]) => `<div class="li"><span>${E(f.t)}</span><small>${E(F(k, { weekday: 'short', day: 'numeric', month: 'short' }))}</small></div>`).join('') || nada('Nada en los próximos 4 meses.')) + '</div>');
}

// ---------- Semana ----------
const HI = 240, HF = 1440, esc = .8;
const px = m => (Math.max(HI, m) - HI) * esc;
function carriles(L) { // bloques que se cruzan van lado a lado
  const o = []; let g = [], fin = -1;
  const cierra = () => { const n = Math.max(1, ...g.map(x => x.c + 1)); g.forEach(x => o.push({ ...x, n })); g = []; };
  for (const x of L) { if (x.s >= fin) { cierra(); fin = -1; } let c = 0; while (g.some(y => y.c === c && y.e > x.s)) c++; g.push({ ...x, c }); fin = Math.max(fin, x.e); }
  cierra(); return o;
}
const dSemana7 = () => [...Array(7)].map((_, i) => add(lunes(cur), i));
function dSemana() {
  const D = dSemana7(), ar = {}, hoy = today(), n = nowM(), f = k => E(F(k, { day: 'numeric', month: 'short' }).replace('.', ''));
  pinta('cSem', `<h1 style="font-size:36px">${f(D[0])} al ${f(D[6])}</h1><span class="fila fin"><button class="red" data-a="paso" data-u="sem" data-n="-1" aria-label="Semana anterior">←</button><button data-a="hoy">Esta semana</button><button class="red" data-a="paso" data-u="sem" data-n="1" aria-label="Semana siguiente">→</button></span>`);
  pinta('wk', '<span></span>' + D.map(k => `<button class="hd ${k === hoy ? 't' : ''}" data-a="dia" data-k="${k}">${F(k, { weekday: 'short' })}<b class="n">${P(k).getDate()}</b>${fechas(k).map(f => `<em>${E(f.t.replace(/^Cumple(años)? (de |del )?/, 'Cumple: ').replace('Feriado: ', ''))}</em>`).join('')}</button>`).join('')
    + '<div class="hr">' + [...Array(10)].map((_, i) => `<span style="top:${i * 120 * esc}px">${4 + i * 2}</span>`).join('') + '</div>'
    + D.map(k => `<div class="col ${k === hoy ? 't' : ''}" data-k="${k}">` + carriles(plan(k)).map(x => { ar[x.a] = (ar[x.a] || 0) + x.e - x.s; const h = Math.max(20, (x.e - Math.max(HI, x.s)) * esc - 2); return `<button class="bk ${S.days[k]?.bk?.[x.id + x.s] ? 'ok' : ''}" style="--c:${C[x.a] || C.casa};top:${px(x.s)}px;height:${h}px;left:calc(${x.c / x.n * 100}% + 2px);width:calc(${100 / x.n}% - 4px)" data-k="${k}" data-id="${E(x.id)}" data-s="${x.s}" aria-label="${E(x.t)}, ${T(x.s)} a ${T(x.e)}">${E(x.t)}${h > 38 ? `<span>${T(x.s)}</span>` : ''}</button>`; }).join('') + (k === hoy && n >= HI ? `<div class="ya" style="top:${px(n)}px"></div>` : '') + '</div>').join(''));
  const mx = Math.max(1, ...Object.values(ar));
  pinta('cArea', tit('pulso', 'En qué se va tu semana') + (Object.entries(ar).sort((a, b) => b[1] - a[1]).map(([a, v]) => `<div class="bar" style="--c:${C[a] || C.casa}"><span>${E(a === 'familia' ? 'Citas' : AREAS[a] || a)}</span><u style="width:${v / mx * 100}%"></u><b>${(v / 60).toFixed(1)} h</b></div>`).join('') || nada('Semana libre.')));
  pinta('cHabSem', tit('tres', 'Hábitos de la semana') + '<div>' + (Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}</span><span class="dias">${D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-id="${E(id)}" data-k="${k}" aria-pressed="${!!S.days[k]?.done?.[id]}" aria-label="${E(h.t)}, ${E(F(k))}">${L7[wd(k)]}</button>` : '').join('')}</span></div>`).join('') || nada('Agrega hábitos en la vista Yo.')) + '</div>');
}
const alDia = () => { const c = $('wk').querySelector('.col.t'); if (view === 'semana' && c) $('wkS').scrollLeft = c.offsetLeft - 44; };

// Arrastrar: con ratón al mover; con el dedo, tras mantener presionado.
{
  const lugar = e => {
    const c = [...$('wk').querySelectorAll('.col')], q = c.find(x => { const r = x.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; });
    return q && { q, m: HI + (e.clientY - q.getBoundingClientRect().top) / esc };
  };
  const pone = e => {
    const l = lugar(e); if (!l) return;
    const s = num(Math.round((l.m - arr.off) / 15) * 15, 0, 1439 - arr.dur);
    Object.assign(arr, { k2: l.q.dataset.k, s2: s });
    l.q.append(arr.g); arr.g.style.top = px(s) + 'px'; arr.g.lastChild.textContent = T(s) + ' a ' + T(s + arr.dur);
  };
  const toma = e => {
    const { b } = arr, x = plan(b.dataset.k).find(z => z.id === b.dataset.id && z.s === +b.dataset.s);
    if (!x) return arr = null;
    const g = document.createElement('div'); g.className = 'bk meta'; g.style.cssText = `--c:${C[x.a] || C.casa};left:2px;right:2px;height:${Math.max(34, x.dur || (x.e - x.s) * esc - 2)}px`;
    g.append(x.t, document.createElement('span'));
    Object.assign(arr, { va: true, g, dur: x.e - x.s, off: lugar({ clientX: arr.x, clientY: arr.y }).m - x.s, k: b.dataset.k, s: x.s, id: x.id }); b.classList.add('sale'); pone(e);
    if (e.pointerType !== 'mouse') navigator.vibrate?.(15);
  };
  const suelta = () => { clearTimeout(arr?.t); arr?.g?.remove(); arr?.b.classList.remove('sale'); arr = null; };
  let quieto = 0;
  $('wk').addEventListener('pointerdown', e => {
    const b = e.target.closest('.bk'); if (!b || e.button || !e.isPrimary) return;
    arr = { b, x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse') arr.t = setTimeout(() => arr && !arr.va && toma(e), 350);
  });
  addEventListener('pointermove', e => {
    if (!arr) return;
    if (arr.va) return pone(e);
    if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6) return;
    if (e.pointerType === 'mouse') toma(e); else suelta();
  });
  addEventListener('touchmove', e => { if (arr?.va) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => { if (e.target.closest?.('.bk')) e.preventDefault(); });
  addEventListener('pointercancel', () => arr && suelta());
  addEventListener('pointerup', () => {
    if (!arr) return;
    const a = arr; suelta();
    if (!a.va) return;
    quieto = Date.now();
    if (a.k2 !== a.k || a.s2 !== a.s) aplicar(mover(a.k, a.id, a.s, a.k2, a.s2), 'Movido a ' + F(a.k2, { weekday: 'long' }) + ', ' + T(a.s2) + '.');
    draw();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && arr?.va) { suelta(); draw(); } });
  $('wk').addEventListener('click', e => {
    if (Date.now() - quieto < 300) return;
    const b = e.target.closest('.bk');
    if (b) return editor(b.dataset.k, b.dataset.id, +b.dataset.s);
    const c = e.target.closest('.col'); if (c) editor(c.dataset.k, null, num(Math.floor(lugar(e).m / 30) * 30, 0, 1410));
  });
}

// ---------- 2027 ----------
function dAnio() {
  const g = cfg(), Mt = g.metas || [], falta = Math.round((P('2027-01-01') - P(today())) / 864e5), van = num(Math.round((P(today()) - P('2027-01-01')) / 864e5) + 1, 0, 365);
  pinta('cLema', tit('anio', 'Tu palabra', falta > 0 ? 'empieza en ' + falta + ' días' : van + ' de 365 días') + `<b class="n lema">${E(g.palabra || 'Sin elegir')}</b><p class="mut">La ves todos los días en Hoy.</p><div class="fila" style="margin-top:auto"><button data-a="palabra">${g.palabra ? 'Cambiar' : 'Elegir palabra'}</button></div>`);
  pinta('cMetas', tit('tres', 'Metas del año', Mt.length ? Mt.filter(m => m.d).length + ' de ' + Mt.length : '') + '<input id="mtN" maxlength="120" aria-label="Agregar meta" placeholder="Escribe una meta y presiona Enter"><div>' + Mt.map(m => `<div class="li"><input type="checkbox" data-a="meta" data-id="${E(m.id)}" aria-label="${E(m.t)}, lograda" ${m.d ? 'checked' : ''}><span>${E(m.t)}</span><button class="red" data-a="metaX" data-id="${E(m.id)}" aria-label="Borrar meta">×</button></div>`).join('') + '</div>');
  pinta('cDias', tit('semana', 'Los 365 días') + '<div>' + [...Array(12)].map((_, m) => `<div class="m"><span>${E(new Date(2027, m, 1).toLocaleDateString('es-PE', { month: 'short' }).slice(0, 3))}</span>${[...Array(new Date(2027, m + 1, 0).getDate())].map((_, i) => { const k = K(new Date(2027, m, i + 1, 12)), p = pct(k), f = fechas(k), t = F(k) + (f.length ? ': ' + f.map(x => x.t).join(', ') : ''); return `<button data-a="dia" data-k="${k}" title="${E(t)}" aria-label="${E(t)}" class="${f.length ? 'f' : ''} ${k === cur ? 'sel' : ''}" ${p ? `style="background:rgb(255 255 255/${.25 + .75 * p})"` : ''}></button>`; }).join('')}</div>`).join('') + '</div><p class="mut">Más blanco, más hábitos cumplidos. La línea clara marca cumpleaños y feriados.</p>');
  const y = P(cur).getFullYear(), m = P(cur).getMonth(), N = new Date(y, m + 1, 0).getDate(), D = [...Array(N)].map((_, i) => K(new Date(y, m, i + 1, 12))), Hs = Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n);
  pinta('cMatriz', `<div class="fila"><h2>${ic('tres')}Hábitos de ${E(F(cur, { month: 'long', year: 'numeric' }))}</h2><span class="fila fin"><button class="red" data-a="paso" data-u="mes" data-n="-1" aria-label="Mes anterior">←</button><button class="red" data-a="paso" data-u="mes" data-n="1" aria-label="Mes siguiente">→</button></span></div><div class="scroll"><div class="mx" style="grid-template-columns:110px repeat(${N},minmax(0,1fr)) 62px"><span></span>${D.map((k, i) => `<span class="mut">${i + 1}</span>`).join('')}<span></span>${Hs.map(([id, h]) => { const X = D.filter(k => h.days.includes(wd(k))); return `<span style="text-align:left">${E(h.t)}</span>` + D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-k="${k}" data-id="${E(id)}" class="${S.days[k]?.done?.[id] ? 'on' : ''}" aria-pressed="${!!S.days[k]?.done?.[id]}" aria-label="${E(h.t)}, ${E(F(k))}"></button>` : '<span class="no"></span>').join('') + `<b>${X.filter(k => S.days[k]?.done?.[id]).length} de ${X.length}</b>`; }).join('')}</div></div>`);
}

// ---------- Mapas ----------
let cajas = null;
const camara = () => { $('mundo').style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`; };
function dMapa() {
  const m = mapa && S.mapas[mapa]; if (mapa && !m) mapa = null;
  const Ms = Object.entries(S.mapas).sort((a, b) => a[1].n - b[1].n), W = $('lz').clientWidth, Hh = $('lz').clientHeight;
  let h = '', lin = '', bx = [-80, 80], by = [-80, 80];
  if (!m) {
    pinta('cMapa', `<h1 style="font-size:36px">Mapas mentales</h1><button class="go fin" data-a="bolaMas">Nuevo mapa</button>`);
    const n = Ms.length, R = Math.max(215, n * 145 / (2 * Math.PI)), el = W < 600 ? .78 : 1;
    Ms.forEach(([id, x], i) => { const a = -Math.PI / 2 + i / n * 2 * Math.PI, X = Math.cos(a) * R * el, Y = Math.sin(a) * R; lin += `<path class="pu" d="M0 0L${X} ${Y}"/>`; const c = x.h?.length || 0; h += `<button class="bola" data-a="abrir" data-id="${E(id)}" style="left:${X}px;top:${Y}px;animation-delay:${i * 45}ms"><span class="n">${E(x.t)}</span><small>${c ? c + (c > 1 ? ' ramas' : ' rama') : 'Abrir'}</small></button>`; bx = [Math.min(bx[0], X - 70), Math.max(bx[1], X + 70)]; by = [Math.min(by[0], Y - 70), Math.max(by[1], Y + 70)]; });
    const t = cfg().centro || 'Mi 2027'; h += `<button class="bola cen" data-a="centro" style="left:0;top:0"><span class="n">${E(t)}</span></button>`;
    const sug = [...new Set([...Object.values(S.items).filter(x => x.a === 'proyectos').map(x => x.t).slice(0, 8), 'Salud', 'Trabajo', 'Familia', 'Dinero', 'Viajes'])];
    pinta('mAyuda', n ? 'Toca un tema para abrirlo. Arrastra el fondo para moverte.' : 'Empieza con un tema: ' + sug.map(s => `<button class="chip" data-a="bolaMas" data-t="${E(s)}">${E(s)}</button>`).join(' '));
  } else {
    pinta('cMapa', `<button data-a="todos">← Todos</button><h1 style="font-size:36px">${E(m.t)}</h1><span class="fila fin"><button class="go" data-a="ramaMas" data-p="">Agregar rama</button><button data-a="mapaEd">Renombrar</button><button data-a="mapaX">Borrar</button></span>`);
    const anc = t => Math.min(220, t.length * 8.4 + 34), AL = 54, hojas = r => r.h?.length ? r.h.reduce((a, x) => a + hojas(x), 0) : 1;
    const pon = (r, p, x0, y0, yc, lado) => { // x0: borde del padre; ocupa hojas(r)*AL desde y0
      const w = anc(r.t), X = x0 + lado * (62 + w / 2), Y = y0 + hojas(r) * AL / 2, xi = X - lado * w / 2, xf = X + lado * w / 2;
      lin += `<path d="M${x0} ${yc}C${x0 + lado * 34} ${yc} ${xi - lado * 34} ${Y} ${xi} ${Y}"/>`;
      h += `<button class="nodo" data-a="ramaEd" data-p="${p}" style="left:${X}px;top:${Y}px;width:${w}px" title="${E(r.t)}">${E(r.t)}</button><button class="mas" data-a="ramaMas" data-p="${p}" style="left:${xf + lado * 20}px;top:${Y}px" aria-label="Agregar a ${E(r.t)}">+</button>`;
      bx = [Math.min(bx[0], xf - 44), Math.max(bx[1], xf + 44)]; by = [Math.min(by[0], Y - 30), Math.max(by[1], Y + 30)];
      let y = y0; (r.h || []).forEach((c, i) => { pon(c, p + '.' + i, xf + lado * 36, y, Y, lado); y += hojas(c) * AL; });
    };
    for (const lado of W < 600 ? [1] : [1, -1]) { const L = (m.h || []).map((r, i) => [r, i]).filter(([, i]) => W < 600 || i % 2 === (lado > 0 ? 0 : 1)); let y = -L.reduce((a, [r]) => a + hojas(r) * AL, 0) / 2; L.forEach(([r, i]) => { pon(r, '' + i, lado * 79, y, 0, lado); y += hojas(r) * AL; }); }
    h += `<button class="bola cen" data-a="mapaEd" style="left:0;top:0"><span class="n">${E(m.t)}</span></button>`;
    pinta('mAyuda', m.h?.length ? 'Toca una rama para cambiarla. El + agrega un nivel más.' : 'Agrega la primera rama.');
  }
  pinta('mundo', `<svg>${lin}</svg>${h}`);
  if (!cam || cajas !== W + 'x' + Hh) { cajas = W + 'x' + Hh; const z = num(Math.min((W - 24) / (bx[1] - bx[0]), (Hh - 24) / (by[1] - by[0])), m && W < 600 ? .62 : .3, 1.15), ancho = (bx[1] - bx[0]) * z > W; cam = { z, x: ancho ? 12 - W / 2 - bx[0] * z : -(bx[0] + bx[1]) / 2 * z, y: -(by[0] + by[1]) / 2 * z }; }
  camara();
}
{
  const pts = new Map(); let mv = 0;
  const lz = $('lz');
  lz.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; });
  addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p || !cam) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1], o = [...pts].find(([i]) => i !== e.pointerId)?.[1];
    if (o) cam.z = num(cam.z * Math.hypot(e.clientX - o[0], e.clientY - o[1]) / Math.max(1, Math.hypot(p[0] - o[0], p[1] - o[1])), .3, 2.5); else { cam.x += dx; cam.y += dy; }
    mv += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]); camara();
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => pts.delete(e.pointerId));
  lz.addEventListener('click', e => { if (mv > 8) { e.stopPropagation(); mv = 0; } }, true);
  lz.addEventListener('wheel', e => { e.preventDefault(); const r = lz.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, z = num(cam.z * Math.exp(-e.deltaY * .0014), .3, 2.5), f = z / cam.z; cam = { z, x: x - (x - cam.x) * f, y: y - (y - cam.y) * f }; camara(); }, { passive: false });
  lz.addEventListener('keydown', e => { const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (e.target !== lz) return; if (m) { cam.x += m[0]; cam.y += m[1]; e.preventDefault(); } else if (e.key === '+') cam.z = num(cam.z * 1.2, .3, 2.5); else if (e.key === '-') cam.z = num(cam.z / 1.2, .3, 2.5); else return; camara(); });
}

// ---------- Notas ----------
let tNota = 0, busca = '';
const fNota = () => { if (!tNota) return; clearTimeout(tNota); tNota = 0; if (nota && $('nT')) set('notas/' + nota, { ...S.notas[nota], t: $('nT').value, x: $('nX').value, n: Date.now() }); };
document.addEventListener('input', e => {
  const i = e.target.id;
  if (i === 'nT' || i === 'nX') { clearTimeout(tNota); tNota = setTimeout(() => { fNota(); draw(); }, 700); }
  if (i === 'nB') { busca = e.target.value; draw(); }
  if (e.target.dataset.rueda) { e.target.nextElementSibling.value = e.target.value; e.target.style.setProperty('--v', e.target.value * 10 + '%'); dRueda({ ...cfg().rueda, [e.target.dataset.rueda]: +e.target.value }); }
});
addEventListener('pagehide', fNota);
function dNotas() {
  const Q = Object.entries(S.notas).filter(([, x]) => (x.t + ' ' + x.x).toLowerCase().includes(busca.toLowerCase())).sort((a, b) => b[1].n - a[1].n);
  if (!S.notas[nota]) nota = Q[0]?.[0] || null;
  pinta('cNotas', `<div class="fila"><h2>${ic('notas')}Notas</h2><button class="go fin" data-a="notaMas">Nueva</button></div><input id="nB" aria-label="Buscar en tus notas" placeholder="Buscar" value="${E(busca)}">` + (Q.map(([id, x]) => `<button class="nt" data-a="nota" data-id="${E(id)}" aria-current="${id === nota}"><b>${E(x.t || 'Sin título')}</b><small>${E(x.x.slice(0, 70) || 'Vacía')}</small></button>`).join('') || nada(busca ? 'Nada con ese texto.' : 'Aún no tienes notas.')));
  const x = S.notas[nota];
  if (!tNota) pinta('cNota', x ? `<div class="fila" style="flex-wrap:nowrap"><input id="nT" maxlength="120" aria-label="Título" placeholder="Título" value="${E(x.t)}" style="font-size:20px;font-weight:600"><button data-a="notaX">Borrar</button></div><textarea id="nX" aria-label="Texto de la nota" placeholder="Escribe aquí. Se guarda solo.">${E(x.x)}</textarea>` : '<b class="n lema">Escribe algo</b>' + nada('Crea una nota para empezar. Se guarda sola y aparece en tus otros equipos.'));
}

// ---------- Yo ----------
let gira = null;
const enR = (i, v) => { const a = -Math.PI / 2 + i / 8 * 2 * Math.PI; return [200 + Math.cos(a) * v * 13, 170 + Math.sin(a) * v * 13]; };
function dRueda(r = cfg().rueda || {}) {
  const v = RUEDA.map(a => r[a] || 0), usa = RUEDA.filter(a => r[a]), min = usa.length === 8 && RUEDA.reduce((a, b) => r[b] < r[a] ? b : a);
  pinta('cRueda', tit('yo', 'Rueda de tu vida', usa.length ? 'promedio ' + (usa.reduce((a, b) => a + r[b], 0) / usa.length).toFixed(1) : '') + `<svg id="rueda" viewBox="-25 0 450 340" role="img" aria-label="Rueda con tus ocho áreas">${[2, 4, 6, 8, 10].map(n => `<polygon points="${RUEDA.map((_, i) => enR(i, n)).join(' ')}" fill="none" stroke="#8dbcff${n === 10 ? '90' : '40'}"/>`).join('')}${RUEDA.map((a, i) => { const [x, y] = enR(i, 11.4), c = Math.cos(-Math.PI / 2 + i / 4 * Math.PI); return `<path d="M200 170L${enR(i, 10)}" stroke="#8dbcff40"/><text x="${x}" y="${y + 5}" text-anchor="${c > .2 ? 'start' : c < -.2 ? 'end' : 'middle'}" font-size="14" fill="#dbe9ff">${a}</text>`; }).join('')}<polygon points="${v.map((n, i) => enR(i, n)).join(' ')}" fill="#6db0ff80" stroke="#fff" stroke-width="2.5"/>${v.map((n, i) => { const [x, y] = enR(i, n); return `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`; }).join('')}</svg><p class="mut" style="text-align:center">${min ? `Lo más bajo ahora: <b style="color:#fff">${min}</b>. Empieza por ahí.` : 'Del 1 al 10, ¿cómo va cada área? Arrastra un punto o usa las barras.'}</p>`);
}
{
  const lee = e => { const r = $('rueda').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 450 - 225, y = (e.clientY - r.top) / r.height * 340 - 170, i = gira?.i ?? (Math.round((Math.atan2(y, x) + Math.PI / 2) / (Math.PI / 4)) + 8) % 8, a = -Math.PI / 2 + i / 4 * Math.PI; return { i, v: num(Math.round((x * Math.cos(a) + y * Math.sin(a)) / 13), 0, 10) }; };
  $('cRueda').addEventListener('pointerdown', e => { if (e.target.closest('#rueda') && lista()) { gira = lee(e); dRueda({ ...cfg().rueda, [RUEDA[gira.i]]: gira.v }); } });
  addEventListener('pointermove', e => { if (gira) { gira = lee(e); dRueda({ ...cfg().rueda, [RUEDA[gira.i]]: gira.v }); } });
  addEventListener('pointerup', () => { if (gira) { const g = gira; gira = null; conf(b => b.rueda = { ...b.rueda, [RUEDA[g.i]]: g.v }); } });
  addEventListener('pointercancel', () => { gira = null; draw(); });
}
function dYo() {
  const g = cfg(); dRueda();
  pinta('cAreas', tit('pulso', 'Tus áreas') + RUEDA.map(a => `<label class="ar"><span>${a}</span><input type="range" min="0" max="10" data-rueda="${a}" style="--v:${(g.rueda?.[a] || 0) * 10}%" value="${g.rueda?.[a] || 0}"><output class="n">${g.rueda?.[a] || 0}</output></label>`).join(''));
  pinta('cEdHab', tit('tres', 'Tus hábitos') + '<div>' + Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}<small style="display:block">${h.days.length === 7 ? 'Todos los días' : ORDEN.filter(d => h.days.includes(d)).map(d => NOM[d].slice(0, 3)).join(', ')}</small></span><button data-a="habEd" data-id="${E(id)}">Cambiar</button></div>`).join('') + '</div><button class="chip" data-a="habEd">Agregar hábito</button>');
  pinta('cAjustes', tit('sol', 'Ajustes') + `<div class="dos"><label class="cp">Vasos de agua al día<input id="aM" type="number" min="1" max="30" data-cfg="aguaMeta" value="${g.aguaMeta || 8}"></label><label class="cp">Páginas al día<input id="lM" type="number" min="1" max="500" data-cfg="leoMeta" value="${g.leoMeta || 20}"></label></div>` + (window.puente ? `<h2>Tus datos</h2>${nada('Están solo en este celular. Exporta una copia de vez en cuando y guárdala en otro lugar: si desinstalas la app, se borran.')}<div class="fila"><button class="go" data-a="exportar">Exportar copia</button><button data-a="importar">Importar copia</button></div>` : `<h2>Tus datos</h2>${nada('Se guardan en tu cuenta y se actualizan al momento en todos los equipos donde abras esta página.')}`));
}

// ---------- Dibujar ----------
const DIB = { hoy: dHoy, semana: dSemana, anio: dAnio, mapas: dMapa, notas: dNotas, yo: dYo };
function draw() {
  if (arr?.va || gira) return;
  for (const v in VISTAS) $(v).hidden = v !== view;
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('reloj').textContent = T(nowM());
  DIB[view]();
}
addEventListener('resize', () => { if (view === 'mapas') draw(); });

// ---------- Dictado (solo en navegadores que lo permiten) ----------
let dic = null, oye = false;
function dictar() {
  if (oye) return dic.stop();
  dic.start().catch(e => { if (e?.code === 'not_granted' || /not_granted/.test(e)) document.querySelector('.mic').hidden = true; avisar('No se pudo usar el micrófono.'); });
}
window.claude?.use?.('dictation').then(d => {
  if (!d) return;
  dic = d; const b = document.querySelector('.mic'); b.hidden = false; let previo = '';
  d.onState(({ state }) => { oye = state === 'listening'; b.classList.toggle('oye', oye); b.setAttribute('aria-label', oye ? 'Dejar de dictar' : 'Dictar'); if (oye) previo = $('q').value.trim(); });
  const une = t => (previo ? previo + (previo.endsWith('\n') ? '' : '\n') : '') + t;
  d.onPartial(({ text }) => { $('q').value = une(text); });
  d.onFinal(({ text }) => { previo = une(text.trim()); $('q').value = previo; });
}).catch(() => {});

// ---------- Lo que llama MainActivity: avisos, botón Atrás y archivo elegido para importar ----------
window.decir = t => avisar(t);
window.atras = () => { if ($('dl').open) { $('dl').close(); return true; } if (mapa) { A.todos(); return true; } if (view !== 'hoy') { A.ver({ v: 'hoy' }); return true; } return false; };
window.revisarImportacion = () => {
  const x = window.puente?.importacionPendiente(); if (!x) return;
  if (x.error) return dlg('No se pudo importar', `<p>${E(x.error)}</p>`);
  dlg('Importar copia', `<p>${E(x.resumen)}</p><p class="ojo">${E(x.aviso)}</p>`, [['Cancelar'], ['Reemplazar', () => { try { window.puente.confirmarImportacion(); window.puente.recargar(); avisar('Copia importada.'); } catch (e) { avisar(e.message); } }, 1]]);
};

// ---------- Arranque ----------
const hot = window.claude?.hot, estado = d => { if (d?.view in VISTAS) { cur = d.cur; view = d.view; nota = d.nota; mapa = d.mapa; $('q').value = d.q || ''; } };
hot?.snapshot?.(() => ({ cur, view, nota, mapa, q: $('q').value }));
if (hot?.ready) hot.ready(d => { estado(d); draw(); }); else estado(hot?.data);
draw();
avisar('Cargando…', null, 0);
(async () => {
  const lento = setTimeout(() => avisar('Aún no puedo leer tus datos. Revisa tu conexión.', null, 0), 10000);
  db = window.puente?.db || await window.claude?.use?.('db');
  if (!db) { clearTimeout(lento); return avisar('Abre la página con tu cuenta de Claude para ver tus datos.', null, 0); }
  for (const c in srv) db.collection(c).onSnapshot(s => {
    srv[c] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    if (!s.metadata.fromCache && !ok[c]) {
      ok[c] = 1;
      if (lista()) { clearTimeout(lento); $('aviso').innerHTML = ''; if (!Object.keys(base.items || srv.base.main?.items || {}).length) avisar(window.puente ? 'Tu agenda está vacía. Importa tu archivo en la vista Yo.' : 'Tu agenda está vacía. Escribe lo primero que tengas.', null, 0); window.revisarImportacion(); }
    }
    deriva(); draw();
  }, e => { clearTimeout(lento); avisar('No pude leer tus datos. Vuelve a abrir la página. ' + (e?.message || ''), null, 0); });
})();
// Puede quedar abierta varios días: al pasar la medianoche, "hoy" avanza solo.
let hoyEra = today();
const tic = () => { if (document.activeElement?.matches('input:not([type=checkbox]),textarea')) return; if (hoyEra !== today()) { if (cur === hoyEra) cur = today(); hoyEra = today(); } draw(); };
setInterval(tic, 30000);
setInterval(() => { if (!foco || foco.queda) return; if (Date.now() >= foco.fin) fTermina(); else if (view === 'hoy') draw(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); else fNota(); });
}
