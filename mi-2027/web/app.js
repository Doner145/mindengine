{
const $ = i => document.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const col = a => (TIPOS[a] || TIPOS.otro)[1][0], cx = x => colores(x)[0], bx = x => colores(x)[1], nom = a => (TIPOS[a] || TIPOS.otro)[0];
const L7 = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], ORDEN = [1, 2, 3, 4, 5, 6, 0];
const ICO = {
  trabajo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V4h6v3M3 13h18"/>', proyectos: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M2 12v3M22 12v3"/>',
  influ: '<rect x="3" y="7" width="12" height="11" rx="3"/><path d="m15 11 6-3v9l-6-3"/>', salud: '<path d="M8 12h8M6 7v10M3 9v6M18 7v10M21 9v6"/>', comida: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 3c-3 2-3 9 0 11z"/>',
  ruta: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>', casa: '<path d="m4 11 8-7 8 7v9H4zM10 20v-6h4v6"/>', familia: '<path d="M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z"/>',
  otro: '<path d="m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z"/>', aseo: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  semana: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', anio: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  mapas: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="m9 11 7-4M9 13l7 4"/>', notas: '<path d="M6 4h9l4 4v12H6zM9 12h7M9 16h5"/>',
  yo: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>', rayo: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  oja: '<path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7z"/><circle cx="12" cy="12" r="3"/>', vuelve: '<path d="M4 12a8 8 0 1 0 3-6M4 4v5h5"/>',
  tres: '<path d="m5 12 4 4 10-10"/>', luna: '<path d="M19 14A8 8 0 1 1 10 5a7 7 0 0 0 9 9z"/>', foco: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  libro: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', pulso: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', fuego: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3-4z"/>', fecha: '<path d="M12 20s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/>'
};
// ---------- Movimiento: cada icono se mueve a su manera y todo responde al toque ----------
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mueve = (el, K, ms = 500, o = {}) => { if (el && !quieto.matches && !document.hidden) return el.animate(K, { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }); };
const gira = (...g) => g.map(x => ({ rotate: x + 'deg' })), va = (...L) => L.map(([x, y]) => ({ translate: x + 'px ' + y + 'px' })), late = (...L) => L.map(x => ({ scale: x }));
const MOV = {
  trabajo: va([0, 0], [0, -4], [0, 1], [0, 0]), proyectos: gira(0, -14, 14, -8, 0), influ: gira(0, -18, 8, 0), salud: va([0, 0], [0, -5], [0, 2], [0, -4], [0, 0]), comida: gira(0, 22, -22, 12, 0),
  ruta: va([0, 0], [7, 0], [-4, 0], [2, -1], [0, 0]), casa: late('1', '1.25 .8', '.9 1.2', '1'), familia: late('1', '1.35', '.95', '1.25', '1'), otro: gira(0, 144), aseo: va([0, 0], [0, 5], [0, -2], [0, 0]),
  sol: gira(0, 90), semana: late('1', '1 .75', '1 1.1', '1'), anio: late('1', '.7', '1.2', '1'), mapas: gira(0, -25, 12, 0), notas: gira(0, -12, 10, 0), yo: va([0, 0], [0, -4], [0, 0]), luna: gira(0, -28, 14, 0), foco: gira(0, -14, 14, -14, 14, 0),
  fuego: late('1', '.9 1.3', '1.1 .9', '1'), vuelve: gira(0, -360), rayo: late('1', '1.4', '.9', '1'), oja: late('1', '1 .15', '1')
};
const icono = q => { const u = q?.closest('svg.i') || q?.querySelector?.('svg.i'), n = u?.firstElementChild?.getAttribute('href')?.slice(3); if (u && !u.getAnimations().some(a => a.id === 'ic')) { const a = mueve(u, MOV[n] || late('1', '1.25', '1'), 650, { easing: 'ease-in-out' }); if (a) a.id = 'ic'; } };
const ultimo = { x: 0, y: 0 };
const TOCA = 'button,.li,.bar,.c h2,.nt,.obj';
function chispas(x, y, c = '#fff') { // al cumplir algo
  if (quieto.matches) return;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('i'), a = i / 12 * 6.283, d = 34 + i % 3 * 16;
    s.className = 'chispa'; s.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? c : '#fff'}`; document.body.append(s);
    s.animate([{ translate: '-50% -50%', scale: 1 }, { translate: `calc(-50% + ${Math.cos(a) * d}px) calc(-50% + ${Math.sin(a) * d}px)`, scale: 0 }], { duration: 650, easing: 'cubic-bezier(.1,.8,.3,1)' }).finished.finally(() => s.remove());
  }
}
document.addEventListener('pointerdown', e => {
  ultimo.x = e.clientX; ultimo.y = e.clientY;
  const b = e.target.closest?.(TOCA); if (!b || b.closest('#mundo')) return;
  icono(b);
  if (b.nodeName !== 'BUTTON' || quieto.matches) return;
  const q = b.getBoundingClientRect(), o = document.createElement('i'), t = Math.max(q.width, q.height) * 2.2, caja = document.createElement('i');
  caja.className = 'onda'; caja.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.width}px;height:${q.height}px;border-radius:${getComputedStyle(b).borderRadius}`;
  o.style.cssText = `left:${e.clientX - q.x}px;top:${e.clientY - q.y}px;width:${t}px;height:${t}px`; caja.append(o);
  (b.closest('dialog') || document.body).append(caja);
  o.animate([{ scale: 0, opacity: .5 }, { scale: 1, opacity: 0 }], { duration: 520, easing: 'ease-out' }).finished.finally(() => caja.remove());
  mueve(b, late('1', '.94', '1.02', '1'), 320);
});
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.(TOCA); if (b && !b.contains(e.relatedTarget)) icono(b); });
// Entrada de los bloques: en cascada al abrir la semana, y de lado al cambiar de semana o de día.
const cascada = () => document.querySelectorAll('#wk .bk').forEach((b, i) => { const c = b.parentNode, n = [...c.parentNode.children].indexOf(c); mueve(b, [{ opacity: 0, translate: '0 -14px', scale: .9 }, { opacity: 1, translate: '0 0', scale: 1 }], 380, { delay: n * 35 + parseFloat(b.style.top) / 10, fill: 'backwards' }); });
const desliza = (L, n) => L.forEach((q, i) => mueve(q, [{ opacity: 0, translate: n * 46 + 'px 0' }, { opacity: 1, translate: '0 0' }], 340, { delay: Math.min(i, 14) * 18, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)' }));
$('iconos').innerHTML = Object.entries(ICO).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
const ic = k => `<svg class="i" aria-hidden="true"><use href="#i-${k}"/></svg>`, tit = (i, t, s = '') => `<h2>${ic(i)}${t}<small>${s}</small></h2>`;
const VISTAS = { hoy: ['sol', 'Hoy'], semana: ['semana', 'Semana'], anio: ['anio', '2027'], mapas: ['mapas', 'Mapas'], notas: ['notas', 'Notas'], yo: ['yo', 'Yo'] };
$('nav').innerHTML = Object.entries(VISTAS).map(([v, [i, t]]) => `<button data-a="ver" data-v="${v}">${ic(i)}${t}</button>`).join('');

// ---------- Datos: lo guardado (srv) con lo que está por guardarse (pend) encima ----------
const COL = Object.keys(S), srv = { base: {} }, ok = {}, pend = {}, colas = {};
COL.filter(c => c !== 'habits').forEach(c => srv[c] = {});
let db = null, base = {}, cur = today(), view = 'hoy', nota = null, mapa = null, cam = null, arr = null, foco = null, tAviso = 0, out = null, pc = null, filtro = null, conOut = !window.puente && !!window.claude?.use; // conOut: se espera la semana de Outlook antes de preguntar

function deriva() {
  const R = {};
  for (const c in srv) R[c] = { ...srv[c] };
  for (const p in pend) { const [c, i] = p.split('/'); if (pend[p].d) R[c][i] = pend[p].d; else delete R[c][i]; }
  base = R.base.main || {};
  S = { ...R, rut: base.items || {}, habits: base.habits || {}, items: Object.fromEntries(Object.entries({ ...base.items, ...R.items }).filter(([, i]) => !i.del)) };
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
  $('dt').textContent = t; $('dc').oninput = $('dc').onclick = null; $('dc').innerHTML = c; $('df').innerHTML = '';
  b.forEach(([n, f, g]) => { const e = document.createElement('button'); e.textContent = n; if (g) e.className = 'go fin'; e.onclick = () => { if (f?.() !== false) $('dl').close(); }; $('df').append(e); });
  if (!$('dl').open) $('dl').showModal();
}
const cuando = n => (n.wd ? 'Cada ' + (n.wd.length === 7 ? 'día' : n.wd.map(d => NOM[d]).join(', ')) : F(n.k)) + (n.s == null ? '' : ', ' + T(n.s) + ' a ' + T(n.e));
// Muestra qué va a cambiar y recién guarda si el usuario acepta.
function proponer(r, k) {
  const w = [...new Set(r.warn)];
  dlg(r.ev[0].t, `<p class="pr">${E(cuando(r.ev[0]))}</p>`
    + (w.length ? `<p class="ojo">Se cruza con ${E(w.join(' y '))}, que no se mueve solo.</p>` : '')
    + (r.ch.length ? '<p class="mut">Para que alcance:</p>' + r.ch.map(c => `<p>${E(c)}</p>`).join('') : ''),
    [['Cancelar'], ['Aplicar', () => { if (k) cur = k; guardar(r.w, r.ch.length ? 'Día reacomodado.' : 'Agendado.'); }, 1]]);
}
const aplicar = (r, txt, k) => r.ch.length || r.warn.length ? proponer(r, k) : guardar(r.w, txt);

function ordenar(txt, listo) {
  const Ls = txt.split('\n').map(x => x.trim()).filter(Boolean);
  if (!Ls.length) return;
  if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
  agendar(Ls.map(l => { const n = leer(l, view === 'hoy' && cur > today() ? cur : today()); return { t: n.t, k: n.k, s: n.s, dur: n.s === null ? n.d || (lugar(n.t)?.[1] ? 60 : 30) : n.e - n.s, wd: n.wd, f: n.f, a: area(n.t, 'familia') }; }), listo);
}
// Pregunta día y hora de cada cosa. Lo que choca con algo fijo o no tiene hora se queda en pendientes: nunca se pone encima.
function agendar(R, listo) {
  const ops = r => sugerencias(r.t, r.dur, r.k < today() ? today() : r.k, r.f ? 1 : 14, R.filter(x => x !== r && !x.pend && x.s !== null && !x.wd).map(x => ({ k: x.k, s: x.s, e: x.s + x.dur })));
  for (const r of R) if (r.s === null && !r.wd) { const g = ops(r)[0]; if (g) { r.k = g.k; r.s = g.s; r.sug = true; } else r.pend = true; }
  const ver = r => {
    const [t, bien] = verHora(r), l = lugar(r.t);
    return [t + (l?.[1] && !r.wd ? ` ${l[1]} suele atender de lunes a viernes, de ${T(l[3])} a ${T(l[4])}. Confírmalo antes de ir.` + (r.s !== null && !r.pend && !atiende(l, r.k, r.s, r.s + r.dur) ? ' A esa hora estaría cerrado.' : '') : ''), bien];
  };
  const verHora = r => {
    if (r.pend) return ['Se queda en pendientes.', 0];
    if (r.s === null) return r.wd ? ['Sin hora: será un hábito.', 1] : ['Elige la hora o déjalo en pendientes.', 0];
    const e = r.s + r.dur, D = r.wd ? r.wd.map(d => add(today(), (d - wd(today()) + 7) % 7)) : [r.k];
    if (e > 1439) return ['Pasa de la medianoche. Quedará en pendientes si no lo cambias.', 0];
    const c = [...new Set(D.flatMap(k => pisa(k, r.s, e).filter(x => r.wd || !cede(x, r.t)).map(x => x.t.trim())).concat(R.slice(0, R.indexOf(r)).filter(x => !x.pend && x.s !== null && !x.wd && !r.wd && x.k === r.k && x.s < e && x.s + x.dur > r.s).map(x => x.t)))];
    if (c.length) return ['Ocupado: ' + c.join(' y ') + '. Quedará en pendientes si no cambias la hora.', 0];
    const b = r.wd ? [] : pisa(r.k, r.s, e);
    if (b.length) return [`Ocuparía tu ${b.map(x => x.t.trim() + ' de ' + T(x.s) + ' a ' + T(x.e)).join(' y ')}. Ese bloque no se mueve ni se borra.`, 1];
    return [(r.sug ? 'Te propongo este espacio libre.' : 'Tienes ese espacio libre.') + (!r.wd && (r.k < today() || r.k === today() && r.s < nowM()) ? ' Ojo: esa hora ya pasó.' : ''), 1];
  };
  const calc = () => ensayar((pon, w) => {
    const ch = [], ev = [];
    for (const r of R) {
      if (r.lista) pon('lista/' + r.lista, null);
      if (r.rep) pon('days/' + r.rep[0], { ...S.days[r.rep[0]], rep: { ...S.days[r.rep[0]]?.rep, [r.rep[1]]: 1 } });
      if (!ver(r)[1]) { if (!r.lista) pon('lista/' + nid(), { t: r.t, n: Date.now() + ev.length, d: false, dur: r.dur, ...(r.f ? { k: r.k } : {}) }); else delete w['lista/' + r.lista]; ev.push({ ...r, pend: true }); continue; }
      if (r.s === null) { const b = structuredClone(w['base/main'] || base); b.habits = { ...b.habits, [nid()]: { t: r.t, days: r.wd, n: Object.keys(b.habits || {}).length + 1 } }; pon('base/main', b); ev.push(r); continue; }
      const n = { t: r.t, k: r.k, s: r.s, e: r.s + r.dur }, hora = { s: T(n.s), e: T(n.e) }, id = nid();
      ch.push(...acomodar(pon, r.k, n).ch);
      pon('items/' + id, r.wd ? { t: r.t, a: r.a, wd: r.wd, ...hora } : { t: r.t, a: r.a, date: r.k, ...hora });
      ev.push({ ...r, id });
    }
    return { ev, ch };
  });
  dlg(R.length === 1 ? '¿Cuándo?' : '¿Cuándo hago cada cosa?', R.map((r, i) => `<div class="pr" data-i="${i}"><input class="tt" data-x="t" maxlength="90" aria-label="Qué" value="${E(r.t)}">
    ${r.wd ? `<p class="mut">${E(cuando({ ...r, s: null }))}</p>` : ''}<div class="tres">${r.wd ? '' : `<label class="cp">Día<input type="date" data-x="k" value="${r.k}"></label>`}<label class="cp">Hora<input type="time" data-x="s" value="${r.s === null ? '' : T(r.s)}"></label><label class="cp">Minutos<input type="number" data-x="dur" min="5" max="900" step="5" value="${r.dur}"></label></div>
    <p data-e></p><div class="seg" data-g></div></div>`).join('') + '<div id="ach"></div>'
    + (out?.fase === 'listo' || out?.fase === 'leyendo' ? `<label class="fila"><input type="checkbox" id="aO" ${cfg().aOut ? 'checked' : ''}><span>Guardar también en mi Outlook</span></label>` : ''),
  [['Cancelar'], ['Guardar', () => {
    if (R.some(r => !r.t.trim())) return false;
    const r = calc(), a = r.ev.filter(x => !x.pend), p = r.ev.length - a.length, enOut = $('aO')?.checked;
    if ($('aO') && enOut !== !!cfg().aOut) r.w['yo/main'] = { ...cfg(), aOut: enOut };
    guardar(r.w, (a.length ? a.length === 1 && a[0].s !== null && !a[0].wd ? a[0].t + ': ' + F(a[0].k, { weekday: 'long', day: 'numeric' }) + ', ' + T(a[0].s) + '.' : a.length + (a.length > 1 ? ' cosas agendadas.' : ' cosa agendada.') : '') + (p ? (a.length ? ' ' : '') + p + ' en pendientes.' : ''));
    if (enOut) aOutlook(a.filter(x => x.s !== null && !x.wd));
    listo?.();
  }, 1]]);
  const pinta1 = () => {
    R.forEach((r, i) => {
      const q = $('dc').querySelector(`[data-i="${i}"]`), [t, bien] = ver(r);
      q.querySelector('[data-e]').textContent = t; q.querySelector('[data-e]').className = bien ? 'mut' : 'ojo';
      q.querySelector('[data-g]').innerHTML = (r.wd ? [] : ops(r)).map(g => `<button type="button" class="chip" data-p="${g.k}|${g.s}" aria-pressed="${!r.pend && r.k === g.k && r.s === g.s}">${E(F(g.k, { weekday: 'short', day: 'numeric' }))}, ${T(g.s)}${g.x ? ' · en ' + E(g.x) : ''}</button>`).join('') + (r.wd ? '' : `<button type="button" class="chip" data-p="" aria-pressed="${!!r.pend}">Dejar en pendientes</button>`);
      for (const c of q.querySelectorAll('[data-x]')) if (c !== document.activeElement) c.value = c.dataset.x === 's' ? r.s === null ? '' : T(r.s) : r[c.dataset.x];
    });
    const ch = calc().ch; $('ach').innerHTML = ch.length ? '<p class="mut">Para que alcance:</p>' + ch.map(c => `<p>${E(c)}</p>`).join('') : '';
  };
  $('dc').oninput = e => {
    const r = R[e.target.closest('[data-i]')?.dataset.i], x = e.target.dataset.x, v = e.target.value; if (!r || !x) return;
    if (x === 's') r.s = v ? M(v) : null; else if (x === 'dur') r.dur = num(+v || 5, 5, 900); else if (x === 'k') { if (v) r.k = v; } else r.t = v;
    if (x !== 't') { r.pend = r.sug = false; pinta1(); }
  };
  $('dc').onclick = e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const r = R[b.closest('[data-i]').dataset.i], [k, s] = b.dataset.p.split('|');
    if (k) { r.k = k; r.s = +s; r.pend = false; r.sug = true; } else r.pend = !r.pend;
    pinta1();
  };
  pinta1();
}

// ---------- Outlook: es el horario que manda. Cambiarlo siempre pide confirmar. ----------
async function aOutlook(L) {
  let n = 0;
  for (const x of L) try { await out.crear({ t: x.t, k: x.k, s: x.s, e: x.s + x.dur }); n++; await out.semana(lunes(x.k)); set('items/' + x.id, null); draw(); } catch (e) { return avisar('Quedó en tu agenda, pero ' + (n ? 'no todo pasó a Outlook. ' : 'no pasó a Outlook. ') + out.causa(e), null, 12000); }
  if (n) avisar('Guardado también en tu Outlook.');
}
const parche = (x, n) => { // refleja en la copia local lo que ya se cambió en Outlook
  const de = lunes(x.k), a = lunes(n.k), sem = k => previo('cal/' + k), ev = sem(de)?.ev.find(z => z.i === x.o); if (!ev) return;
  const nu = { ...ev, k: n.k, s: n.s, e: n.e, t: n.t || ev.t };
  set('cal/' + de, { ...sem(de), ev: sem(de).ev.filter(z => z !== ev && z.i !== x.o).concat(a === de ? nu : []) });
  if (a !== de && sem(a)) set('cal/' + a, { ...sem(a), ev: sem(a).ev.concat(nu) });
  draw();
};
function cambiarOutlook(k, x, n) {
  if (!out || !['listo', 'leyendo', 'error'].includes(out.fase)) return dlg(x.t, '<p>Este bloque viene de tu Outlook. Conéctalo en la vista Yo para poder cambiarlo desde aquí.</p>');
  if (x.w) return dlg(x.t, '<p>Es de tu calendario del trabajo. Desde aquí solo se puede ver: cámbialo en ese correo.</p>');
  const c = choques(n.k, n.s, n.e, x.id), ir = async (de, a, txt, des) => {
    avisar('Cambiando en Outlook…', null, 0);
    try { await out.cambiar(x.o, a); parche({ ...x, k: de.k }, a); avisar(txt, des); } catch (e) { avisar('No se cambió. ' + out.causa(e), null, 12000); }
  };
  const antes = { k, s: x.s, e: x.e, t: x.t };
  dlg('Cambiar en tu Outlook', `<p class="pr"><b>${E(n.t || x.t)}</b><br><span class="mut">Antes: ${E(F(k, { weekday: 'long', day: 'numeric' }))}, ${T(x.s)} a ${T(x.e)}<br>Ahora: ${E(F(n.k, { weekday: 'long', day: 'numeric' }))}, ${T(n.s)} a ${T(n.e)}</span></p>${c.length ? `<p class="ojo">Se cruza con ${E([...new Set(c)].join(' y '))}.</p>` : ''}<p class="mut">Cambia solo esta fecha, también en tu Outlook.</p>`,
    [['Cancelar'], ['Cambiar en Outlook', () => { ir(antes, n, 'Cambiado en tu Outlook.', () => ir(n, antes, 'Outlook volvió como estaba.')); }, 1]]);
}

// ---------- Editor de un bloque ----------
const selDias = v => `<div class="dias" role="group" aria-label="Se repite">${ORDEN.map(d => `<button type="button" data-a="tog" data-d="${d}" aria-pressed="${v.includes(d)}" aria-label="${NOM[d]}">${L7[d]}</button>`).join('')}</div>`;
const diasSel = () => [...$('dc').querySelectorAll('.dias [aria-pressed=true]')].map(b => +b.dataset.d).sort();
function editor(k, id, s) {
  const it = id && S.items[id], x = id ? plan(k).find(z => z.id === id && z.s === s) : { t: '', a: 'familia', s, e: Math.min(s + 60, 1439) };
  if (!x) return;
  const at = `data-k="${k}" data-id="${E(id)}" data-s="${s}"`, v = id && estado(k, x), cumpli = id ? `<div class="seg">${[[1, 'Cumplí'], [0, 'No cumplí']].map(([n, t]) => `<button data-a="cumple" data-v="${n}" ${at} aria-pressed="${v.v === n}">${t}</button>`).join('')}${v.por === 'auto' ? '<small class="fin">Detectado automáticamente</small>' : ''}</div>${paso(k, x) || v.v === 1 ? `<label class="cp">Si fue a otra hora, ¿a qué hora empezaste?<input type="time" data-real="${E(id + s)}" data-k="${k}" data-dur="${x.e - x.s}" value="${T((realidad(k, x) || x).s)}"></label>` : ''}` : '';
  if (x.o) return dlg(x.t, `${cumpli}<div class="dos"><label class="cp">Día<input type="date" id="fD" value="${k}"></label><label class="cp">Empieza<input type="time" id="fS" value="${T(x.s)}"></label><label class="cp">Dura (minutos)<input type="number" id="fL" min="5" max="1200" step="5" value="${x.e - x.s}"></label></div>${x.l ? `<p>${E(x.l)}</p>` : ''}<p class="mut">Viene de tu Outlook. Si cambias la hora, te pediré confirmar.</p>`, [['Cerrar'], ['Cambiar hora', () => {
    const n = { k: $('fD').value || k, s: M($('fS').value || T(x.s)) }; n.e = Math.min(n.s + Math.max(5, +$('fL').value || 60), 1439);
    if (n.k !== k || n.s !== x.s || n.e !== x.e) setTimeout(() => cambiarOutlook(k, x, n));
  }, 1]]);
  const campos = () => ({ t: $('fT').value.trim(), a: $('fA').value, k: $('fD').value || k, s: M($('fS').value || T(x.s)), dur: Math.max(5, +$('fL').value || 60), wd: diasSel() });
  dlg(id ? x.t : 'Nuevo', `<label class="cp">Qué<input id="fT" maxlength="90" value="${E(x.t)}" placeholder="Dentista"></label>
   <div class="dos"><label class="cp">Día<input type="date" id="fD" value="${k}"></label><label class="cp">Tipo<select id="fA">${Object.entries(TIPOS).map(([a, [t]]) => `<option value="${a}" ${a === x.a ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
   <label class="cp">Empieza<input type="time" id="fS" value="${T(x.s)}"></label><label class="cp">Dura (minutos)<input type="number" id="fL" min="5" max="1200" step="5" value="${x.e - x.s}"></label></div>
   <label class="cp">Se repite cada</label>${selDias(it?.wd || [])}
   ${it?.wd ? `<label class="fila"><input type="checkbox" id="fU" checked><span>Cambiar solo el ${E(F(k, { weekday: 'long', day: 'numeric' }))}</span></label>` : ''}
   ${cumpli}${id ? `<div class="seg"><button data-a="alargar" data-k="${k}" data-id="${E(id)}" data-s="${s}">Se alargó 30 min</button><button data-a="otroDia" data-k="${k}" data-id="${E(id)}" data-s="${s}">Otro día con espacio</button><button data-a="hoyNo" data-k="${k}" data-id="${E(id)}" data-s="${s}">Este día no</button><button data-a="borrar" data-id="${E(id)}">${it.wd ? 'Borrar todos' : 'Borrar'}</button></div>` : ''}`,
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
const pon1 = (k, C, v) => { if (v === 1) chispas(ultimo.x, ultimo.y, '#35d9f5');
  // v: 1 cumplió, 0 no cumplió, null sin marcar
  const b = structuredClone(S.days[k] || {}); b.est ||= {};
  for (const c of C) { if (b.bk) delete b.bk[c]; if (b.real && v !== 1) delete b.real[c]; if (v === null) delete b.est[c]; else b.est[c] = v; }
  guardar({ ['days/' + k]: b });
};
const real1 = (b, c, s, d) => { b.est = { ...b.est, [c]: 1 }; b.real = { ...b.real, [c]: { s, e: Math.min(s + d, 1439) } }; };
const otraHora = (k, c, s, d) => { dia(b => real1(b, c, s, d), k); avisar('Anotado: lo hiciste a las ' + T(s) + '.'); };
const enMapa = f => { const m = structuredClone(S.mapas[mapa]); m.h ||= []; f(m); set('mapas/' + mapa, m); draw(); };
const A = {
  ver: d => { view = d.v; if (view !== 'mapas') mapa = null; cam = null; draw(); scrollTo(0, 0); if (view === 'semana') { alDia(); cascada(); } },
  dia: d => { cur = d.k; view = 'hoy'; draw(); scrollTo(0, 0); },
  paso: d => { const n = +d.n; if (d.u === 'mes') { const x = P(cur); x.setDate(1); x.setMonth(x.getMonth() + n); cur = K(x); } else cur = add(cur, d.u === 'sem' ? 7 * n : n); draw(); desliza(view === 'semana' ? [...$('wk').querySelectorAll('.col,.hd')] : view === 'hoy' ? [...$('cAgenda').querySelectorAll('.ev')] : [], n); },
  filtra: d => { filtro = filtro === d.c ? null : d.c; draw(); document.querySelectorAll('#wk .bk:not(.apaga)').forEach(b => { if (filtro) { mueve(b, late('1', '1.07', '1'), 420); icono(b); } }); },
  hoy: () => { cur = today(); draw(); alDia(); },
  ejemplo: (d, e) => { const q = $('q'); q.value = (q.value.trim() ? q.value.trimEnd() + '\n' : '') + e.textContent; q.focus(); },
  ordenar: d => { const q = $(d.q); if (!q.value.trim()) return q.focus(); ordenar(q.value, () => { q.value = ''; }); },
  ev: d => editor(d.k, d.id, +d.s),
  // Un toque: cumplí, no cumplí, sin marcar.
  est: d => { const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), v = estado(d.k, x); pon1(d.k, [d.id + d.s], v.v === 1 ? 0 : v.v === 0 && v.por === 'tú' ? null : 1); },
  cumple: d => { $('dl').close(); pon1(d.k, [d.id + d.s], +d.v); },
  alargar: d => { const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s); $('dl').close(); const r = mover(d.k, d.id, +d.s, d.k, +d.s, x.e - x.s + 30); r.ev[0].t += ' se alarga'; aplicar(r, 'Se alargó 30 min.'); },
  otroDia: d => {
    $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), n = x.e - x.s;
    for (let i = 1; i < 8; i++) { const k2 = add(d.k, i), g = gaps(plan(k2), 420, 1290).find(g => g[1] - g[0] >= n); if (g) return guardar(mover(d.k, d.id, +d.s, k2, g[0]).w, x.t + ' pasó al ' + F(k2) + ', ' + T(g[0]) + '.'); }
    avisar('No hay un hueco de ' + H(n) + ' en los próximos 7 días.');
  },
  hoyNo: d => { $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), resto = plan(d.k).filter(z => z.id === d.id && z.s !== +d.s).map(z => ({ s: z.s, e: z.e })); guardar({ ['days/' + d.k]: { ...S.days[d.k], mv: { ...S.days[d.k]?.mv, [d.id]: resto } } }, x.t + ' salió de este día.'); },
  borrar: d => { $('dl').close(); guardar({ ['items/' + d.id]: null }, 'Borraste ' + S.items[d.id].t + '.'); },
  tog: (d, e) => e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'),
  hab: d => { const k = d.k || cur, v = hecho(d.id, S.habits[d.id], k); dia(b => b.done = { ...b.done, [d.id]: !v }, k); },
  sueno: d => dia(b => b.sueno = num((b.sueno ?? 7) + (b.sueno == null ? 0 : +d.n), 0, 16)),
  leo: d => dia(b => b.leo = num((b.leo || 0) + +d.n, 0, 2000)),
  libro: () => {
    const g = cfg();
    dlg('Tu libro', `<label class="cp">Título<input id="fT" maxlength="120" value="${E(g.libro || '')}"></label><div class="dos"><label class="cp">Páginas en total<input id="fP" type="number" min="1" max="5000" value="${g.libroPag || ''}"></label><label class="cp">Ya llevabas<input id="fY" type="number" min="0" max="5000" value="${g.libroYa || 0}"></label></div><p class="mut">Con las páginas calculo cuánto leer por día para terminarlo a tiempo.</p>`,
      [...g.libro ? [['Lo terminé', () => { chispas(innerWidth / 2, innerHeight / 2, '#1fe0ff'); guardar({ 'yo/main': { ...g, libros: [...g.libros || [], { t: g.libro, f: today() }], libro: '', libroPag: 0, libroYa: 0, libroDesde: null } }, g.libro + ': terminado.'); }]] : [['Cancelar']],
      ['Guardar', () => { const t = $('fT').value.trim(); if (!t) return false; conf(b => { if (t !== b.libro || !b.libroDesde) b.libroDesde = today(); b.libro = t; b.libroPag = num(+$('fP').value || 0, 0, 5000); b.libroYa = num(+$('fY').value || 0, 0, 5000); }); }, 1]]);
  },
  entrena: d => agendar([{ t: 'Entrenar', k: d.k, s: +d.s, dur: 60, f: true, a: 'salud', sug: true }]),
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
  lsVer: d => { const x = S.lista[d.id]; agendar([{ t: x.t, k: x.k > today() ? x.k : today(), s: null, dur: x.dur || 30, f: false, a: area(x.t, 'familia'), lista: d.id }]); },
  // Recuperar lo que no se cumplió
  recu: d => { const p = pendientesDe().find(p => p.k === d.k && p.x.id + p.x.s === d.c); if (p?.g) guardar({ ['items/' + nid()]: { t: p.x.t, a: p.x.a, date: p.g.k, s: T(p.g.s), e: T(p.g.e) }, ['days/' + d.k]: { ...S.days[d.k], rep: { ...S.days[d.k]?.rep, [d.c]: 1 } } }, p.x.t + ' quedó el ' + F(p.g.k, { weekday: 'long' }) + ' a las ' + T(p.g.s) + '.'); },
  recuVer: d => { const p = pendientesDe().find(p => p.k === d.k && p.x.id + p.x.s === d.c); if (p) agendar([{ t: p.x.t, k: today(), s: null, dur: p.x.e - p.x.s, f: false, a: p.x.a, rep: [d.k, d.c] }]); },
  recuNo: d => guardar({ ['days/' + d.k]: { ...S.days[d.k], rep: { ...S.days[d.k]?.rep, [d.c]: 1 } } }, 'Listo, lo dejamos pasar.'),
  corr: d => corregir(d.c),
  corrNo: d => conf(b => b.noCorr = { ...b.noCorr, [d.c]: today() }),
  cierre: d => cierre(d.k || cur),
  si: (d, e) => { const v = e.getAttribute('aria-pressed') === 'true'; e.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e && !v)); const h = e.closest('.preg').querySelector('input'); if (h) h.hidden = e.dataset.v !== '2' || v; },
  // Conexiones
  oSinc: () => out?.pasada(lunes(cur), true),
  pcSi: () => { if (pc.fase === 'instalar' || pc.fase === 'abrir') pc.instalar().catch(e => avisar(e.message)); else if (pc.fase === 'negado') pc.permisos().catch(e => avisar(e.message)); else pc.empezar().catch(e => avisar('No se pudo activar. ' + (e?.message || ''))); },
  app1: d => conf(b => { const L = new Set(b.apps?.[d.c] || []); L.has(d.n) ? L.delete(d.n) : L.add(d.n); b.apps = { ...b.apps, [d.c]: [...L] }; }),
  valor: d => conf(b => { b.rueda = { ...b.rueda, [d.c]: +d.n }; b.ruedaF = { ...b.ruedaF, [d.c]: today() }; }),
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
  if (x.type === 'checkbox' && x.checked && x.id !== 'aO' && x.id !== 'fU') chispas(...(q => [q.x + 13, q.y + 13])(x.getBoundingClientRect()), '#1fe0ff');
  if (x.type === 'checkbox' && d.a) A[d.a](d, x);
  else if (d.top) dia(b => { b.top = [0, 1, 2].map(i => ({ t: '', d: false, ...b.top?.[i] })); if (x.type === 'checkbox') b.top[d.top].d = x.checked; else b.top[d.top].t = x.value.trim(); }, d.k);
  else if (d.ls) { const v = S.lista[d.ls]; if (v) set('lista/' + d.ls, { ...v, d: x.checked }); draw(); }
  else if (x.id === 'linea') dia(b => b.linea = x.value.trim(), d.k);
  else if (d.real) { if (x.value) otraHora(d.k, d.real, M(x.value), +d.dur); }
  else if (d.cfg) conf(b => { const v = num(Math.round(+x.value) || 1, 1, +x.max || 500); b[d.cfg] = d.cfg === 'libMeses' ? [1, 1, 2, 3, 4, 4, 6][v] : v; });
  else if (x.id === 'cals') { conf(b => b.cals = x.value.split(',').map(t => t.trim()).filter(Boolean)); out?.pasada(lunes(cur), true); }
});
const nuevo = { mtN: t => conf(b => b.metas = [...b.metas || [], { id: nid(), t, d: false }]) };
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
  if (m > 0) { // anota en qué cuartos de hora hubo foco: sirve para saber si se cumplió un bloque
    const d = new Date(Math.min(Date.now(), f.fin)), fin = d.getHours() * 60 + d.getMinutes(), p = 'senal/' + f.k + '_fo', z = structuredClone(previo(p) || { m: {} });
    if (K(d) === f.k) { for (let i = Math.max(0, fin - m); i < fin; i++) z.m[i / 15 | 0] = Math.min(15, (z.m[i / 15 | 0] || 0) + 1); set(p, z); }
    dia(b => b.foco = (b.foco || 0) + m, f.k);
  } else draw();
  if (m > 0) avisar((antes ? 'Guardado: ' : 'Terminaste: ') + H(m) + ' de foco.');
}

// ---------- Vista Hoy ----------
const xy = (m, r) => { const a = m / 1440 * 2 * Math.PI - Math.PI / 2; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)].map(v => v.toFixed(1)); };
const arc = (s, e, r) => `M${xy(s, r)}A${r} ${r} 0 ${e - s > 720 ? 1 : 0} 1 ${xy(e, r)}`;
const diasDe = r => Math.max(0, Math.round((P(today()) - P(r.desde)) / 864e5));
const nada = t => `<p class="mut">${t}</p>`, pm = (a, v, n) => `<button class="red" data-a="${a}" data-n="${v}" aria-label="${n}">${v < 0 ? '−' : '+'}</button>`;
const icT = a => `<svg class="i ic"><use href="#i-${TIPOS[a] ? a : 'otro'}"/></svg>`;
const desvio = d => Math.round((P(d) - P(today())) / 864e5);
const EST = { 1: ['si', '✓', 'cumplido'], 0: ['no', '×', 'no cumplido'] };
function dHoy() {
  const hoy = cur === today(), L = plan(cur), day = S.days[cur] || {}, n = nowM(), act = hoy ? L.filter(x => x.s <= n && n < x.e).pop() : null, sig1 = hoy ? L.find(x => x.s > n) : L[0], g = cfg(), ES = L.map(x => estado(cur, x));
  const sab = ES.filter(e => e.v !== null), va = sab.length ? Math.round(sab.reduce((a, e) => a + e.v, 0) / sab.length * 100) : null, d = P(cur), cum = fechas(cur).map(f => f.t).join(', '), Du = cur <= today() ? dudas(cur) : [];
  const lib = gaps(L, Math.max(360, hoy ? n : 0), 1320).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0], an = desvio(cur), X = m => Math.max(0, (m - 240) / 12);
  pinta('cHero', `<div class="alto"><h1>${d.getDate()} ${E(d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '').slice(0, 3))}</h1>
   <svg id="ring" viewBox="0 0 120 120" role="img" aria-label="${va === null ? 'Sin datos de cumplimiento' : va + '% cumplido'}"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff33" stroke-width="11"/>${va ? `<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${va * 3.1416} 400" transform="rotate(-90 60 60)"/>` : ''}<text class="n" x="60" y="66" text-anchor="middle" font-size="34" fill="#fff">${va === null ? '–' : va}${va === null ? '' : '<tspan font-size="18">%</tspan>'}</text><text x="60" y="83" text-anchor="middle" font-size="12" fill="#e6f0ff">${va === null ? 'por medir' : 'cumplido'}</text></svg></div>
   <p class="diaL">${E(F(cur, { weekday: 'long' }).replace(/^./, c => c.toUpperCase()))}${an ? ', ' + (an === 1 ? 'mañana' : an === -1 ? 'ayer' : an > 0 ? 'en ' + an + ' días' : 'hace ' + -an + ' días') : ''}${cum ? '. <b>' + E(cum) + '</b>' : ''}</p>
   <div class="ahorita">${hoy ? `<div style="--c:${act ? cx(act) : '#fff'}"><small>Ahora</small><b>${E(act ? act.t : 'Libre')}</b><span>${act ? 'hasta las ' + T(act.e) + ', quedan ' + H(act.e - n) : sig1 ? 'por ' + H(sig1.s - n) : 'hasta mañana'}</span></div>` : ''}
   <div style="--c:${sig1 ? cx(sig1) : '#fff'}"><small>${hoy ? 'Después' : 'Empieza con'}</small><b>${E(sig1 ? sig1.t : hoy ? 'Nada más hoy' : 'Día libre')}</b><span>${sig1 ? 'a las ' + T(sig1.s) : ''}</span></div>
   <div style="--c:#fff"><small>Tu mejor espacio</small><b>${lib ? H(lib[1] - lib[0]) : 'Ninguno'}</b><span>${lib ? T(lib[0]) + ' a ' + T(lib[1]) : 'el día está completo'}</span></div></div>
   <div class="tira" role="img" aria-label="Tu día de 4 a 24 horas">${L.filter(x => x.e > 240).map(x => `<i title="${E(x.t)}, ${T(x.s)}" style="left:${X(x.s)}%;width:${Math.max(.6, X(x.e) - X(x.s) - .25)}%;background:${cx(x)}${hoy && x.e <= n ? ';opacity:.35' : ''}"></i>`).join('')}${hoy && n > 240 ? `<u style="left:${X(n)}%"></u>` : ''}</div><div class="horas"><span>4</span><span>8</span><span>12</span><span>16</span><span>20</span><span>24</span></div>
   <div class="fila"><button class="red" data-a="paso" data-n="-1" aria-label="Día anterior">←</button><button data-a="hoy">Hoy</button><button class="red" data-a="paso" data-n="1" aria-label="Día siguiente">→</button>${Du.length ? `<button class="go fin" data-a="cierre" data-k="${cur}">Confirmar ${Du.length}</button>` : ''}</div>`);
  pinta('cTop', tit('tres', 'Tres prioridades') + [0, 1, 2].map(i => { const x = day.top?.[i] || {}; return `<div class="li"><input type="checkbox" data-top="${i}" data-k="${cur}" aria-label="Prioridad ${i + 1} lista" ${x.d ? 'checked' : ''}><input id="t${i}" data-top="${i}" data-k="${cur}" maxlength="90" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Después', 'Si alcanza'][i]}" value="${E(x.t)}"></div>`; }).join(''));
  pinta('cAgenda', tit('semana', 'Agenda', sab.length ? ES.filter(e => e.v === 1).length + ' de ' + L.length : '') + '<div>' + (L.map((x, i) => { const at = `data-k="${cur}" data-id="${E(x.id)}" data-s="${x.s}"`, e = ES[i], z = EST[e.v] || (e.duda ? ['duda', '?', 'por confirmar'] : ['', '', 'sin marcar']); return `<div class="ev ${x === act ? 'ahora' : ''}${paso(cur, x) ? ' pas' : ''} ${z[0]}" style="--c:${cx(x)}"><button class="est ${z[0]}" data-a="est" ${at} aria-label="${E(x.t)}: ${z[2]}">${z[1]}</button><i>${T(x.s)} a ${T(x.e)}</i><button class="tx" data-a="ev" ${at}>${icT(x.a)}${E(x.t)}</button><span class="tag">${x === act ? 'ahora' : e.por === 'auto' ? 'auto' : x.mv ? 'movido' : ''}</span></div>`; }).join('') || nada('Nada agendado.')) + '</div>');
  const Q = Object.entries(S.lista).sort((a, b) => !!a[1].d - !!b[1].d || a[1].n - b[1].n);
  pinta('cLista', (Q.length ? `<div class="fila"><b>Pendientes</b><small class="fin">${Q.filter(x => !x[1].d).length} sin fecha</small></div>` : nada('Lo que no encuentre espacio queda aquí, en pendientes.')) + Q.map(([id, x]) => `<div class="li"><input type="checkbox" data-ls="${E(id)}" aria-label="${E(x.t)}, hecho" ${x.d ? 'checked' : ''}><span style="${x.d ? 'text-decoration:line-through;opacity:.6' : ''}">${E(x.t)}</span>${x.d ? '' : `<button class="chip" data-a="lsVer" data-id="${E(id)}">Buscar espacio</button>`}<button class="red" data-a="lsDel" data-id="${E(id)}" aria-label="Borrar ${E(x.t)}">×</button></div>`).join(''));
  const Rp = pendientesDe(2);
  pinta('cRecu', tit('vuelve', 'Por recuperar', Rp.length ? 'sin tocar tu horario' : '') + (Rp.map(({ k, x, g }) => { const c = `data-k="${k}" data-c="${E(x.id + x.s)}"`; return `<div class="rec" style="--c:${col(x.a)}"><div><b>${E(x.t)}</b><small>${E(k === today() ? 'Hoy' : F(k, { weekday: 'long' }))} no se cumplió (${H(x.e - x.s)})</small></div><p>${g ? `Cabe ${g.e - g.s < x.e - x.s ? H(g.e - g.s) + ' ' : ''}el <b>${E(F(g.k, { weekday: 'long', day: 'numeric' }))}, ${T(g.s)} a ${T(g.e)}</b>` : 'No hay espacio en los próximos 7 días.'}</p><div class="fila">${g ? `<button class="go" data-a="recu" ${c}>Ponerlo ahí</button>` : ''}<button data-a="recuVer" ${c}>Otra hora</button><button data-a="recuNo" ${c}>Dejarlo pasar</button></div></div>`; }).join('') || nada('Vas al día. Si no cumples algo importante, aquí te propongo cuándo recuperarlo.')));
  const S7 = [...Array(7)].map((_, i) => add(cur, i - 6)), ns = S7.map(k => S.days[k]?.sueno), con = ns.filter(x => x != null);
  pinta('cSueno', tit('luna', 'Sueño', con.length ? 'promedio ' + (con.reduce((a, b) => a + b, 0) / con.length).toFixed(1) + ' h' : '') + `<div class="fila"><b class="n g">${day.sueno ?? '–'}<small> h</small></b><span class="fila fin">${pm('sueno', -.25, 'Quince minutos menos')}${pm('sueno', .25, 'Quince minutos más')}</span></div><div class="bars">${S7.map((k, i) => `<span class="${k === cur ? 'hoy' : ''}"><i style="height:${Math.min(100, (ns[i] || 0) / 10 * 100)}%"></i>${L7[wd(k)]}</span>`).join('')}</div>`);
  const q = fQueda(), tot = foco ? foco.tot : q, seg = Math.ceil(q / 1000);
  pinta('cFoco', tit('foco', 'Foco', day.foco ? H(day.foco) + ' hoy' : '') + `<div class="fila" style="flex-wrap:nowrap"><svg viewBox="0 0 80 80" width="84" style="flex:none"><circle cx="40" cy="40" r="34" fill="none" stroke="#8dbcff40" stroke-width="7"/><circle cx="40" cy="40" r="34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(foco ? q / tot : 1) * 213.6} 300" transform="rotate(-90 40 40)"/><text class="n" id="fT0" x="40" y="47" text-anchor="middle" font-size="22" fill="#fff">${(seg / 60 | 0) + ':' + String(seg % 60).padStart(2, '0')}</text></svg><div style="flex:1;display:grid;gap:6px">${foco ? '' : `<button data-a="fMin" data-n="5" aria-label="Cinco minutos más" style="padding:0;min-height:38px">+5</button><button data-a="fMin" data-n="-5" aria-label="Cinco minutos menos" style="padding:0;min-height:38px">−5</button>`}</div></div><div class="fila"><button class="go" style="flex:1;padding-inline:4px" data-a="fIr">${!foco ? 'Empezar' : foco.queda ? 'Seguir' : 'Pausa'}</button>${foco ? '<button data-a="fFin" style="flex:1;padding-inline:4px">Listo</button>' : ''}</div>`);
  const Hb = habs(cur);
  pinta('cHabitos', tit('tres', 'Hábitos', Hb.length ? Hb.filter(([i, h]) => hecho(i, h, cur)).length + ' de ' + Hb.length : '') + '<div>' + (Hb.map(([id, h]) => `<div class="li"><input type="checkbox" data-a="hab" data-id="${E(id)}" aria-label="${E(h.t)}" ${hecho(id, h, cur) ? 'checked' : ''}><span>${E(h.t)}</span><span class="pts" title="Últimos 7 días">${S7.map(k => `<i class="${hecho(id, h, k) ? 's' : h.days.includes(wd(k)) ? '' : 'x'}"></i>`).join('')}</span><small title="Racha">${racha(id, h)}</small></div>`).join('') || nada('Hoy no toca ninguno: día de descanso.')) + '</div>');
  const lc = lectura(), lm = lectura(cur < today() ? today() : cur).ritmo || 1, le = day.leo || 0, fL = E(F(lc.fin, { day: 'numeric', month: 'long' }));
  pinta('cLectura', tit('libro', 'Lectura', lc.faltan === null ? '' : lc.leidas + ' de ' + g.libroPag + ' páginas') + `<button data-a="libro" style="text-align:left;border-style:dashed">${E(g.libro || 'Elige tu libro')}</button><b class="n g">${le}<small> / ${lm} páginas ${hoy ? 'hoy' : 'ese día'}</small></b><div class="prog"><i style="width:${Math.min(100, le / lm * 100)}%"></i></div><div class="dial">${[-5, -1, 1, 5, 10].map(n => `<button data-a="leo" data-n="${n}">${n > 0 ? '+' + n : '−' + -n}</button>`).join('')}</div>`);
  const en = entrenos(cur), mE = Math.max(en.meta, en.si), esta = lunes(cur) === lunes(today()), fal = en.meta - en.si;
  pinta('cObj', tit('tres', 'Tus objetivos') + `<div class="obj" style="--c:${col('salud')}"><b>Entrenar ${en.meta} veces por semana</b><div class="pesas" role="img" aria-label="${en.si} de ${en.meta}">${[...Array(mE)].map((_, i) => `<span class="${i < en.si ? 's' : ''}">${icT('salud')}</span>`).join('')}<b class="n">${en.si}/${en.meta}</b></div><small>${fal <= 0 ? '¡Meta cumplida!' : (en.va ? 'Te quedan ' + en.va + ' en el calendario. ' : '') + (en.duda ? en.duda + ' por confirmar. ' : '') + (en.si + en.va + en.duda >= en.meta ? 'Vas bien.' : en.g ? 'Con lo agendado no alcanza.' : en.fin < today() ? 'Esa semana faltaron ' + fal + '.' : 'Esta semana ya no alcanza.')}</small>${en.g ? `<button class="go" data-a="entrena" data-k="${en.g.k}" data-s="${en.g.s}">Entrenar el ${E(F(en.g.k, { weekday: 'long' }))}, ${T(en.g.s)}</button>` : ''}</div>
   <div class="obj" style="--c:${col('proyectos')}"><b>Un libro cada ${g.libMeses === 1 ? 'mes' : (g.libMeses || 2) + ' meses'}</b><div class="prog"><i style="background:var(--c);width:${lc.faltan === null ? lc.listo ? 100 : 0 : Math.min(100, lc.leidas / g.libroPag * 100)}%"></i></div><small>${lc.n} de ${lc.de} libros en 2027. ${lc.listo ? 'El de este periodo ya está.' : lc.faltan === null ? `<button class="chip" data-a="libro">${g.libro ? 'Agregar sus páginas' : 'Elegir libro'}</button> para el ${fL}.` : lc.faltan ? `Faltan ${lc.faltan} páginas para el ${fL}: ${lc.ritmo} por día.` : 'Llegaste a la última página. <button class="chip" data-a="libro">Marcar terminado</button>'}</small></div>`);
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
const HI = 240, HF = 1440, esc = 1.2;
const px = m => (Math.max(HI, m) - HI) * esc;
function carriles(L) { // bloques que se cruzan van lado a lado
  const o = []; let g = [], fin = -1;
  const cierra = () => { const n = Math.max(1, ...g.map(x => x.c + 1)); g.forEach(x => o.push({ ...x, n })); g = []; };
  for (const x of L) { if (x.s >= fin) { cierra(); fin = -1; } let c = 0; while (g.some(y => y.c === c && y.e > x.s)) c++; g.push({ ...x, c }); fin = Math.max(fin, x.e); }
  cierra(); return o;
}
const dSemana7 = () => [...Array(7)].map((_, i) => add(lunes(cur), i));
function eOut() { // en qué va Outlook, para la semana que se mira
  const v = S.cal[lunes(cur)]?.v, f = out?.fase;
  if (!out) return v ? '<small>Copia de Outlook</small>' : '';
  const m = v ? Math.round((Date.now() - v) / 6e4) : 0;
  return `<small class="eo ${f}">${f === 'leyendo' ? `Leyendo Outlook: ${out.n} de ${out.de} semanas` : f === 'error' ? E(out.msg) : v ? 'Outlook al día, ' + (m < 1 ? 'ahora' : m < 60 ? 'hace ' + m + ' min' : m < 2880 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' días') : 'Outlook: esta semana aún no se lee'}</small>${f === 'leyendo' ? '' : `<button data-a="oSinc">${f === 'error' ? 'Reintentar' : 'Actualizar'}</button>`}`;
}
function dSemana() {
  const D = dSemana7(), ar = {}, hoy = today(), n = nowM(), f = k => E(F(k, { day: 'numeric', month: 'short' }).replace('.', ''));
  pinta('cSem', `<h1 style="font-size:36px">${f(D[0])} al ${f(D[6])}</h1>${eOut()}<span class="fila fin"><button class="red" data-a="paso" data-u="sem" data-n="-1" aria-label="Semana anterior">←</button><button data-a="hoy">Esta semana</button><button class="red" data-a="paso" data-u="sem" data-n="1" aria-label="Semana siguiente">→</button></span>`);
  pinta('wk', '<span></span>' + D.map(k => `<button class="hd ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-a="dia" data-k="${k}">${F(k, { weekday: 'short' })}<b class="n">${P(k).getDate()}</b>${fechas(k).map(f => `<em>${E(f.t.replace(/^Cumple(años)? (de |del )?/, 'Cumple: ').replace('Feriado: ', ''))}</em>`).join('')}</button>`).join('')
    + '<div class="hr">' + [...Array(10)].map((_, i) => `<span style="top:${i * 120 * esc}px">${4 + i * 2}</span>`).join('') + '</div>'
    + D.map(k => `<div class="col ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-k="${k}">` + carriles(plan(k)).map(x => { const q = ar[x.a] ||= { p: 0, h: 0, d: 0 }, re = realidad(k, x); q.p += x.e - x.s; const h = Math.max(16, (x.e - Math.max(HI, x.s)) * esc - 2); const e = estado(k, x); if (e.v === 1) q.h += re ? re.e - re.s : x.e - x.s; else if (e.v === 0 && re) q.h += re.e - re.s; else if (e.duda) q.d += x.e - x.s; return (re && re.e > HI ? `<i class="real" title="Real: ${E(x.t)}, ${T(re.s)} a ${T(re.e)}" style="--c:${col(x.a)};top:${px(re.s)}px;height:${Math.max(6, (re.e - Math.max(HI, re.s)) * esc)}px"></i>` : '') + `<button class="bk ${e.v === 1 ? 'ok' : e.v === 0 ? 'mal' : ''}${h < 30 ? ' min' : ''}${paso(k, x) ? ' pas' : ''}${x.f ? ' lib' : ''}${filtro && filtro !== x.a ? ' apaga' : ''}${k === hoy && x.s <= n && n < x.e ? ' va' : ''}" style="--c:${cx(x)};--b:${bx(x)};top:${px(x.s)}px;height:${h}px;left:calc(${x.c / x.n * 100}% + 2px);width:calc(${100 / x.n}% - 4px)" data-k="${k}" data-id="${E(x.id)}" data-s="${x.s}" aria-label="${E(x.t)}, ${T(x.s)} a ${T(x.e)}"><b>${x.n < 2 ? icT(x.a) : ''}${e.v === 1 ? '✓ ' : e.v === 0 ? '× ' : ''}${E(x.t)}</b>${h > 38 ? `<span>${T(x.s)}</span>` : ''}${x.l && h > 90 && x.n < 2 ? `<span class="lug">${E(x.l)}</span>` : ''}</button>`; }).join('') + (k === hoy && n >= HI ? `<div class="ya" style="top:${px(n)}px"></div>` : '') + '</div>').join(''));
  const mx = Math.max(1, ...Object.values(ar).map(q => Math.max(q.p, q.h))), hs = m => (m / 60).toFixed(1).replace('.0', ''), dd = Object.values(ar).reduce((a, q) => a + q.d, 0);
  const W4 = [21, 14, 7, 0].map(n => { const l = add(lunes(cur), -n), L = [...Array(7)].flatMap((_, i) => { const k = add(l, i); return k > hoy ? [] : plan(k).map(x => estado(k, x).v).filter(v => v !== null); }); return { l, v: L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null }; });
  pinta('cArea', tit('pulso', 'Plan y realidad', 'hecho de lo planeado') + (Object.entries(ar).sort((a, b) => b[1].p - a[1].p).map(([a, q]) => `<button class="bar" data-a="filtra" data-c="${a}" aria-pressed="${filtro === a}" style="--c:${col(a)}"><span>${icT(a)}${E(nom(a))}</span><div class="pista" style="width:${q.p / mx * 100}%"><u style="width:${Math.min(100, q.h / q.p * 100)}%"></u></div><b>${hs(q.h)} de ${hs(q.p)} h</b></button>`).join('') || nada('Semana libre.')) + nada('Toca una categoría para resaltarla en la semana.')
    + (dd ? nada(hs(dd) + ' h por confirmar en los cierres del día.') : '') + `<p><b>Cumplimiento por semana</b></p><div class="bars alt">${W4.map(w => `<span class="${w.l === lunes(hoy) ? 'hoy' : ''}">${w.v === null ? '–' : w.v + '%'}<i style="height:${(w.v || 0) * .7}%"></i>${f(w.l)}</span>`).join('')}</div>`);
  const Co = correcciones();
  pinta('cCorr', tit('rayo', 'Correcciones sugeridas', Co.length ? 'según tus últimas 4 semanas' : '') + (Co.map(c => `<div class="rec" style="--c:${col(c.a)}"><div><b>${E(c.t)}: ${T(c.s0)} a ${T(c.s0 + c.d0)}</b><small>${E(c.por)}</small></div><p>Pasarlo a <b>${T(c.s)} a ${T(c.s + c.d)}</b>, en ${c.F.length} ${c.F.length === 1 ? 'fecha' : 'fechas'} de las próximas 4 semanas${c.salta ? '. ' + (c.salta === 1 ? 'Una queda igual porque ese día está ocupado' : c.salta + ' quedan igual porque esos días están ocupados') : ''}.</p><div class="fila"><button class="go" data-a="corr" data-c="${E(c.c)}">Corregir</button><button data-a="corrNo" data-c="${E(c.c)}">Dejar como está</button></div></div>`).join('')
    || nada('Comparo lo que planeas con lo que pasa. Cuando algo se repite 3 veces, aquí preparo la corrección:') + '<ul class="mut"><li>Siempre lo haces a otra hora: lo paso a tu hora real.</li><li>Te toma más o menos tiempo: ajusto la duración.</li><li>Casi nunca se cumple: busco otra hora libre.</li></ul>'));
  pinta('cHabSem', tit('tres', 'Hábitos de la semana') + '<div>' + (Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}</span><span class="dias">${D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-id="${E(id)}" data-k="${k}" aria-pressed="${!!hecho(id, h, k)}" aria-label="${E(h.t)}, ${E(F(k))}">${L7[wd(k)]}</button>` : '').join('')}</span></div>`).join('') || nada('Agrega hábitos en la vista Yo.')) + '</div>');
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
    const g = document.createElement('div'); g.className = 'bk meta'; g.style.cssText = `--c:${cx(x)};--b:${bx(x)};left:2px;right:2px;height:${Math.max(34, x.dur || (x.e - x.s) * esc - 2)}px`;
    g.append(x.t, document.createElement('span'));
    Object.assign(arr, { va: true, g, dur: x.e - x.s, off: lugar({ clientX: arr.x, clientY: arr.y }).m - x.s, k: b.dataset.k, s: x.s, id: x.id, o: x.o }); b.classList.add('sale'); pone(e);
    if (e.pointerType !== 'mouse') navigator.vibrate?.(15);
  };
  const suelta = () => { clearTimeout(arr?.t); arr?.g?.remove(); arr?.b.classList.remove('sale'); arr = null; };
  let solto = false; // el clic que llega justo al soltar no abre el editor
  $('wk').addEventListener('pointerdown', e => {
    solto = false;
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
    solto = true;
    const x = a.o && plan(a.k).find(z => z.id === a.id && z.s === a.s);
    if (a.k2 === a.k && a.s2 === a.s) return draw();
    if (x) cambiarOutlook(a.k, x, { k: a.k2, s: a.s2, e: a.s2 + a.dur });
    else aplicar(mover(a.k, a.id, a.s, a.k2, a.s2), 'Movido a ' + F(a.k2, { weekday: 'long' }) + ', ' + T(a.s2) + '.');
    draw();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && arr?.va) { suelta(); draw(); } });
  $('wk').addEventListener('click', e => {
    if (solto) return;
    const b = e.target.closest('.bk');
    if (b) return editor(b.dataset.k, b.dataset.id, +b.dataset.s);
    const c = e.target.closest('.col'); if (c) editor(c.dataset.k, null, num(Math.floor(lugar(e).m / 30) * 30, 0, 1410));
  });
}

// ---------- 2027 ----------
function metasAuto() { // se cuentan solas
  const l = lectura(), W = []; for (let k = lunes('2027-01-04'); k <= today() && k < '2028'; k = add(k, 7)) W.push(entrenos(k));
  const cum = W.filter(w => w.si >= w.meta).length;
  return `<div class="li">${icT('salud')}<span>Entrenar ${W[0]?.meta || cfg().entMeta || 4} veces por semana</span><b class="n">${cum} de ${W.length}<small> semanas</small></b></div><div class="li">${ic('libro')}<span>Leer ${l.de} libros</span><b class="n">${l.n} de ${l.de}</b></div>`;
}
function dAnio() {
  const g = cfg(), Mt = g.metas || [], falta = Math.round((P('2027-01-01') - P(today())) / 864e5), van = num(Math.round((P(today()) - P('2027-01-01')) / 864e5) + 1, 0, 365);
  pinta('cLema', tit('anio', 'Tu palabra', falta > 0 ? 'empieza en ' + falta + ' días' : van + ' de 365 días') + `<b class="n lema">${E(g.palabra || 'Sin elegir')}</b><p class="mut">La ves todos los días en Hoy.</p><div class="fila" style="margin-top:auto"><button data-a="palabra">${g.palabra ? 'Cambiar' : 'Elegir palabra'}</button></div>`);
  pinta('cMetas', tit('tres', 'Metas del año', Mt.length ? Mt.filter(m => m.d).length + ' de ' + Mt.length : '') + '<input id="mtN" maxlength="120" aria-label="Agregar meta" placeholder="Escribe una meta y presiona Enter"><div>' + metasAuto() + Mt.map(m => `<div class="li"><input type="checkbox" data-a="meta" data-id="${E(m.id)}" aria-label="${E(m.t)}, lograda" ${m.d ? 'checked' : ''}><span>${E(m.t)}</span><button class="red" data-a="metaX" data-id="${E(m.id)}" aria-label="Borrar meta">×</button></div>`).join('') + '</div>');
  pinta('cDias', tit('semana', 'Los 365 días') + '<div>' + [...Array(12)].map((_, m) => `<div class="m"><span>${E(new Date(2027, m, 1).toLocaleDateString('es-PE', { month: 'short' }).slice(0, 3))}</span>${[...Array(new Date(2027, m + 1, 0).getDate())].map((_, i) => { const k = K(new Date(2027, m, i + 1, 12)), p = pct(k), f = fechas(k), t = F(k) + (p ? ', ' + Math.round(p * 100) + '% cumplido' : '') + (f.length ? ': ' + f.map(x => x.t).join(', ') : ''); return `<button data-a="dia" data-k="${k}" title="${E(t)}" aria-label="${E(t)}" class="${f.length ? 'f' : ''} ${k === cur ? 'sel' : ''}" ${p ? `style="background:rgb(255 255 255/${.25 + .75 * p})"` : ''}></button>`; }).join('')}</div>`).join('') + '</div><p class="mut">Se llena solo: más blanco, más cumpliste ese día. La línea naranja marca cumpleaños y feriados.</p>');
  const y = P(cur).getFullYear(), m = P(cur).getMonth(), N = new Date(y, m + 1, 0).getDate(), D = [...Array(N)].map((_, i) => K(new Date(y, m, i + 1, 12))), Hs = Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n);
  pinta('cMatriz', `<div class="fila"><h2>${ic('tres')}Hábitos de ${E(F(cur, { month: 'long', year: 'numeric' }))}</h2><span class="fila fin"><button class="red" data-a="paso" data-u="mes" data-n="-1" aria-label="Mes anterior">←</button><button class="red" data-a="paso" data-u="mes" data-n="1" aria-label="Mes siguiente">→</button></span></div><div class="scroll"><div class="mx" style="grid-template-columns:110px repeat(${N},minmax(0,1fr)) 62px"><span></span>${D.map((k, i) => `<span class="mut">${i + 1}</span>`).join('')}<span></span>${Hs.map(([id, h]) => { const X = D.filter(k => h.days.includes(wd(k))); return `<span style="text-align:left">${E(h.t)}</span>` + D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-k="${k}" data-id="${E(id)}" class="${hecho(id, h, k) ? 'on' : ''}" aria-pressed="${!!hecho(id, h, k)}" aria-label="${E(h.t)}, ${E(F(k))}"></button>` : '<span class="no"></span>').join('') + `<b>${X.filter(k => hecho(id, h, k)).length} de ${X.length}</b>`; }).join('')}</div></div>`);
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
const enR = (i, v) => { const a = -Math.PI / 2 + i / 8 * 2 * Math.PI; return [200 + Math.cos(a) * v * 13, 170 + Math.sin(a) * v * 13]; };
function dRueda(r, ayer) {
  const usa = RUEDA.filter(a => r[a].v), pr = o => usa.length ? usa.reduce((a, b) => a + o[b].v, 0) / usa.length : 0;
  const cam = RUEDA.filter(a => r[a].auto && ayer[a].auto && Math.abs(r[a].v - ayer[a].v) >= .05).sort((a, b) => Math.abs(r[b].v - ayer[b].v) - Math.abs(r[a].v - ayer[a].v)), nivel = o => `<polygon points="${RUEDA.map((a, i) => enR(i, o[a].v)).join(' ')}"`;
  const min = usa.length > 2 && usa.reduce((a, b) => r[b].v < r[a].v ? b : a);
  pinta('cRueda', tit('yo', 'Rueda de tu vida', usa.length ? 'promedio ' + pr(r).toFixed(1) : '') + `<svg id="rueda" viewBox="-25 0 450 340" role="img" aria-label="Rueda con tus ocho áreas">${[2, 4, 6, 8, 10].map(n => `<polygon points="${RUEDA.map((_, i) => enR(i, n)).join(' ')}" fill="none" stroke="#8dbcff${n === 10 ? '90' : '40'}"/>`).join('')}${RUEDA.map((a, i) => { const [x, y] = enR(i, 11.4), c = Math.cos(-Math.PI / 2 + i / 4 * Math.PI); return `<path d="M200 170L${enR(i, 10)}" stroke="#8dbcff40"/><text x="${x}" y="${y + 5}" text-anchor="${c > .2 ? 'start' : c < -.2 ? 'end' : 'middle'}" font-size="14" fill="#dbe9ff">${a}</text>`; }).join('')}${nivel(ayer)} fill="none" stroke="#ffb066" stroke-width="1.5" stroke-dasharray="4 4"/>${nivel(r)} fill="#6db0ff80" stroke="#fff" stroke-width="2.5"/>${RUEDA.map((a, i) => { const [x, y] = enR(i, r[a].v); return r[a].v ? `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>` : ''; }).join('')}</svg>
   <p style="text-align:center">${cam.length ? cam.slice(0, 2).map(a => `<b>${a}</b> ${r[a].v > ayer[a].v ? 'sube' : 'baja'} de ${ayer[a].v.toFixed(1)} a ${r[a].v.toFixed(1)}`).join('. ') + '.' : usa.length ? 'Hoy está igual que ayer.' : 'Se llena sola con lo que vas cumpliendo.'}</p><p class="mut" style="text-align:center">${min ? 'Lo más bajo: ' + min + ' (' + E(r[min].por) + '). ' : ''}Mide tus últimos 14 días. La línea naranja es ayer.</p>`);
}
function dYo() {
  const g = cfg(), r = rueda(), sin = RUEDA.filter(a => !r[a].auto), dn = Math.round(P(today()) / 864e5), preg = sin.filter(a => g.ruedaF?.[a] !== today()), q = preg.length && Object.values(g.ruedaF || {}).filter(k => k === today()).length < 1 ? preg.sort((a, b) => (g.ruedaF?.[a] || '') < (g.ruedaF?.[b] || '') ? -1 : 1)[g.ruedaF ? 0 : dn % preg.length] : null;
  dRueda(r, rueda(add(today(), -1)));
  pinta('cAreas', tit('pulso', 'Tus áreas') + (q ? `<div class="pr"><b>Pregunta de hoy: del 1 al 10, ¿cómo va ${q}?</b><div class="diez">${[...Array(10)].map((_, i) => `<button data-a="valor" data-c="${q}" data-n="${i + 1}" aria-pressed="${r[q].v === i + 1}">${i + 1}</button>`).join('')}</div></div>` : '')
    + RUEDA.map(a => `<div class="ar"><span>${a}<small>${E(r[a].por)}</small></span><div class="prog"><i style="width:${r[a].v * 10}%"></i></div><output class="n">${r[a].v ? r[a].v.toFixed(1) : '–'}</output></div>`).join(''));
  pinta('cEdHab', tit('tres', 'Tus hábitos') + '<div>' + Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}<small style="display:block">${h.days.length === 7 ? 'Todos los días' : ORDEN.filter(d => h.days.includes(d)).map(d => NOM[d].slice(0, 3)).join(', ')}</small></span><button data-a="habEd" data-id="${E(id)}">Cambiar</button></div>`).join('') + '</div><button class="chip" data-a="habEd">Agregar hábito</button>');
  const vis = [...new Set([...Array(7)].flatMap((_, i) => senales(add(today(), -i)).flatMap(s => Object.values(s.ap || {}).flatMap(o => Object.keys(o)))))].sort().slice(0, 14), f = pc?.fase;
  const fila = (t, x, b = '') => `<div class="li alta"><span><b>${t}</b><small>${x}</small></span>${b}</div>`, bot = t => `<button class="go" data-a="pcSi">${t}</button>`;
  pinta('cDet', tit('oja', 'Detección automática') + '<div>'
    + fila('Computadora', { activa: 'Activa. Anota qué programa usas y si hay teclado o ratón. No lee lo que escribes.', permiso: 'Falta tu permiso. Claude avisará que la app puede ejecutar programas: lo uso solo para ver qué programa está al frente.', negado: 'Le negaste el permiso.', instalar: 'Instala esta página como app para detectar tu Proyecto IA mientras trabajas.', abrir: 'Ya está instalada. Ábrela y déjala minimizada.', error: E(pc?.msg) }[f] || 'Abre esta página en la app de Claude para computadora (Windows) y elige Instalar como app.', { permiso: bot('Activar'), negado: bot('Permisos'), instalar: bot('Instalar'), abrir: bot('Abrir'), error: bot('Reintentar') }[f])
    + fila('Temporizador de foco', 'Activo en todos tus equipos. Si lo usas durante un bloque, cuenta como trabajado.')
    + fila('Celular y ubicación', 'Todavía no. Una página web no puede ver tu ubicación ni qué usas en el celular: eso lo hará la app de Android. Mientras tanto te pregunto al final del día.') + '</div>'
    + (vis.length ? ['proyectos', 'influ'].map(c => `<p class="mut">Programas que cuentan para ${nom(c)}${g.apps?.[c]?.length ? '' : ' (ahora, cualquiera)'}</p><div class="seg">${vis.map(n => `<button class="chip" data-a="app1" data-c="${c}" data-n="${E(n)}" aria-pressed="${!!g.apps?.[c]?.includes(n)}">${E(n)}</button>`).join('')}</div>`).join('') : ''));
  pinta('cAjustes', tit('semana', 'Tu calendario') + (out || Object.keys(S.cal).length ? `<div class="fila">${eOut()}</div><label class="cp">Otros calendarios de Outlook, separados por comas<input id="cals" value="${E((g.cals || []).join(', '))}" placeholder="Trabajo"></label>${out?.falta ? `<p class="ojo">No encuentro el calendario "${E(out.falta)}" en tu Outlook. Revisa que el nombre sea igual.</p>` : ''}${nada(Object.keys(S.cal).length + ' semanas guardadas. Tu Outlook manda: nada se pone encima de lo que hay ahí.')}` : nada(window.puente ? 'La app aún no lee Outlook: usa tu rutina guardada.' : 'Outlook no está disponible aquí: uso tu rutina guardada.'))
    + `<label class="cp">Páginas al día si no hay libro elegido<input id="lM" type="number" min="1" max="500" data-cfg="leoMeta" value="${g.leoMeta || 20}"></label><div class="dos"><label class="cp">Entrenamientos por semana<input id="eM" type="number" min="1" max="7" data-cfg="entMeta" value="${g.entMeta || 4}"></label><label class="cp">Un libro cada (meses)<input id="bM" type="number" min="1" max="6" data-cfg="libMeses" value="${g.libMeses || 2}"></label></div>` + (window.puente ? `<h2>Tus datos</h2>${nada('Están solo en este celular. Exporta una copia de vez en cuando y guárdala en otro lugar: si desinstalas la app, se borran.')}<div class="fila"><button class="go" data-a="exportar">Exportar copia</button><button data-a="importar">Importar copia</button></div>` : nada('Todo se guarda en tu cuenta y se actualiza al momento en los equipos donde abras esta página.')));
}

// ---------- Corregir el horario: cambia las próximas cuatro semanas de un bloque, tras confirmar ----------
function corregir(c) {
  const x = correcciones().find(z => z.c === c); if (!x) return;
  const O = x.F.filter(z => z.x.o), L = x.F.filter(z => !z.x.o);
  if (O.length && !['listo', 'leyendo', 'error'].includes(out?.fase)) return avisar('Conecta tu Outlook para corregir este bloque.');
  const varios = async (Z, a, txt, des) => { // a: a dónde va cada fecha
    let n = 0; const H1 = [];
    try { for (const z of Z) { avisar('Corrigiendo en Outlook: ' + (n + 1) + ' de ' + Z.length + '…', null, 0); const h = a(z); await out.cambiar(z.x.o, h); parche({ ...z.x, k: z.k }, h); H1.push(z); n++; } avisar(txt(n), des && (() => des(H1))); }
    catch (e) { avisar((n ? 'Se cambiaron ' + n + ' de ' + Z.length + ' y el resto quedó igual. ' : 'No se cambió nada. ') + out.causa(e), n && des ? () => des(H1) : null, 15000); }
  };
  dlg('Corregir ' + x.t, `<p>${E(x.por)}</p><p class="pr"><span class="mut">Antes: ${T(x.s0)} a ${T(x.s0 + x.d0)}</span><br><b>Ahora: ${T(x.s)} a ${T(x.s + x.d)}</b></p><p>${E(x.F.map(z => F(z.k, { weekday: 'short', day: 'numeric', month: 'short' })).join('; '))}.</p><p class="mut">${O.length ? 'Se cambia también en tu Outlook. ' : ''}Seguiré midiendo: si tampoco calza, te propondré otra cosa.</p>`,
    [['Cancelar'], ['Corregir ' + x.F.length, () => {
      if (L.length) guardar(ensayar(pon => { for (const z of L) pon('days/' + z.k, { ...S.days[z.k], mv: { ...S.days[z.k]?.mv, [z.x.id]: plan(z.k).filter(y => y.id === z.x.id).map(y => y.s === z.x.s ? { s: x.s, e: x.s + x.d } : { s: y.s, e: y.e }) } }); return {}; }).w, x.t + ': ' + L.length + (L.length === 1 ? ' fecha corregida.' : ' fechas corregidas.'));
      if (O.length) varios(O, z => ({ k: z.k, s: x.s, e: x.s + x.d }), n => x.t + ': ' + n + (n === 1 ? ' fecha corregida' : ' fechas corregidas') + ' en Outlook.', H1 => varios(H1, z => ({ k: z.k, s: z.x.s, e: z.x.e }), () => 'Outlook volvió como estaba.'));
    }, 1]]);
}

// ---------- Cierre del día: pregunta solo lo que no se pudo detectar ----------
function cierre(k) {
  const D = dudas(k), PR = g => sinPantalla(g) ? ' sin usar el celular' : g.a === 'trabajo' ? ' completo' : '';
  if (!D.length) return avisar('No queda nada por confirmar.');
  dlg(k === today() ? 'Cierre del día' : 'Cierre del ' + F(k, { weekday: 'long' }), '<p class="mut">No pude saber si cumpliste esto. ¿Me lo confirmas?</p>' + D.map((g, i) => `<div class="preg" style="--c:${col(g.a)}"><span><b>${E(g.t)}</b><small>${g.L.map(x => T(x.s)).slice(0, 4).join(', ')}${PR(g)}</small></span><span class="seg" data-i="${i}"><button data-a="si" data-v="1" aria-pressed="false">Sí</button><button data-a="si" data-v="0" aria-pressed="false">No</button>${g.L.length === 1 ? `<button data-a="si" data-v="2" aria-pressed="false">A otra hora</button>` : ''}</span>${g.L.length === 1 ? `<input type="time" hidden aria-label="Hora real de ${E(g.t)}" value="${T(g.L[0].s)}">` : ''}</div>`).join(''),
    [['Después'], ['Guardar', () => {
      const b = structuredClone(S.days[k] || {}); b.est ||= {}; let n = 0;
      D.forEach((g, i) => { const v = $('dc').querySelector(`[data-i="${i}"] [aria-pressed=true]`); if (!v) return; n++; const x = g.L[0], h = v.closest('.preg').querySelector('input'); if (v.dataset.v === '2') real1(b, x.id + x.s, M(h.value || T(x.s)), x.e - x.s); else g.L.forEach(x => b.est[x.id + x.s] = +v.dataset.v); });
      if (!n) return false;
      guardar({ ['days/' + k]: b }, 'Gracias. ' + (pendientesDe().length ? 'En Hoy te propongo cuándo recuperar lo que faltó.' : 'Quedó registrado.'));
    }, 1]]);
}
// A partir de las 21:00 (o al día siguiente) pregunta una sola vez, sin interrumpir si estás escribiendo.
function tocaCierre() {
  if (!lista() || $('dl').open || document.hidden || document.activeElement?.matches('input:not([type=checkbox]),textarea')) return;
  for (const k of [add(today(), -1), ...nowM() >= 1260 ? [today()] : []]) if ((!conOut || S.cal[lunes(k)]) && k >= '2026-12-26' && !S.days[k]?.rev && dudas(k).length) { dia(b => b.rev = 1, k); return cierre(k); }
}

// ---------- Dibujar ----------
const DIB = { hoy: dHoy, semana: dSemana, anio: dAnio, mapas: dMapa, notas: dNotas, yo: dYo };
function draw() {
  if (arr?.va) return;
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
  dic = d; const b = document.querySelector('.mic'); b.hidden = false; let previo = '', nueva = false;
  d.onState(({ state }) => { oye = state === 'listening'; b.classList.toggle('oye', oye); b.setAttribute('aria-label', oye ? 'Dejar de dictar' : 'Dictar'); if (oye) { previo = $('q').value.trim(); nueva = false; } else if (nueva) { nueva = false; A.ordenar({ q: 'q' }); } });
  const une = t => (previo ? previo + (previo.endsWith('\n') ? '' : '\n') : '') + t;
  d.onPartial(({ text }) => { $('q').value = une(text); });
  d.onFinal(({ text }) => { previo = une(text.trim()); $('q').value = previo; nueva = true; });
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
const hot = window.claude?.hot, repone = d => { if (d?.view in VISTAS) { cur = d.cur; view = d.view; nota = d.nota; mapa = d.mapa; $('q').value = d.q || ''; } };
hot?.snapshot?.(() => ({ cur, view, nota, mapa, q: $('q').value }));
if (hot?.ready) hot.ready(d => { repone(d); draw(); }); else repone(hot?.data);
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
      if (lista()) { clearTimeout(lento); $('aviso').innerHTML = ''; if (!Object.keys(base.items || srv.base.main?.items || {}).length) avisar(window.puente ? 'Tu agenda está vacía. Importa tu archivo en la vista Yo.' : 'Tu agenda está vacía. Escribe lo primero que tengas.', null, 0); window.revisarImportacion(); conectar(); tocaCierre(); }
    }
    deriva(); draw();
  }, e => { clearTimeout(lento); avisar('No pude leer tus datos. Vuelve a abrir la página. ' + (e?.message || ''), null, 0); });
})();
const iconoApp = () => {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#5aa5ff'); g.addColorStop(1, '#0b2f86'); x.fillStyle = g; x.beginPath(); x.roundRect(12, 12, 232, 232, 54); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 124px "Big Shoulders", sans-serif'; x.fillText('27', 128, 172);
  return c.toDataURL('image/png');
};
// Outlook y la computadora se conectan cuando los datos ya cargaron, para no leer de más.
function conectar() {
  if (window.puente || !window.claude?.use) return;
  const re = () => { if (!document.activeElement?.matches('dialog *')) draw(); };
  window.claude.use('mcp').then(mcp => {
    if (!mcp) return conOut = false;
    out = Outlook({ mcp, extras: () => cfg().cals || [], leida: k => S.cal[k]?.n === 2 ? S.cal[k].v : 0, guardar: (k, d) => set('cal/' + k, d), cambio: re });
    const va = () => { if (!document.hidden) out.pasada(lunes(cur)); };
    va(); setInterval(va, 6e5);
  }).catch(() => { conOut = false; });
  window.claude.use('desktop').then(d => { if (d) { pc = Computadora({ desktop: d, leer: i => previo('senal/' + i), guardar: (i, x) => { set('senal/' + i, x); re(); }, cambio: re }); addEventListener('pagehide', () => pc.subir()); if (d.fs) d.app.dock.setIcon(iconoApp()).catch(() => {}); } }).catch(() => {});
}
// Puede quedar abierta varios días: al pasar la medianoche, "hoy" avanza solo.
let hoyEra = today();
const tic = () => { if (document.activeElement?.matches('input:not([type=checkbox]),textarea')) return; if (hoyEra !== today()) { if (cur === hoyEra) cur = today(); hoyEra = today(); } draw(); tocaCierre(); };
setInterval(tic, 30000);
setInterval(() => { if (!foco || foco.queda) return; if (Date.now() >= foco.fin) fTermina(); else if (view === 'hoy') draw(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); else fNota(); });
}
