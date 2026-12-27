{
const $ = i => document.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const col = a => (TIPOS[a] || TIPOS.otro)[1][0], cx = x => colores(x)[0], bx = x => colores(x)[1], nom = a => (TIPOS[a] || TIPOS.otro)[0];
const L7 = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], ORDEN = [1, 2, 3, 4, 5, 6, 0];
const ICO = {
  trabajo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V4h6v3M3 13h18"/>', proyectos: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M2 12v3M22 12v3"/>',
  influ: '<rect x="3" y="7" width="12" height="11" rx="3"/><path d="m15 11 6-3v9l-6-3"/>', salud: '<path d="M8 12h8M6 7v10M3 9v6M18 7v10M21 9v6"/>', comida: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 3c-3 2-3 9 0 11z"/>',
  ruta: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>', casa: '<path d="m4 11 8-7 8 7v9H4zM10 20v-6h4v6"/>', salida: '<path d="M9 18c-4-3-6-5-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3-2 5-6 8zM17 20c3-2 4-4 4-6a2 2 0 0 0-4 0"/>', familia: '<path d="M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z"/>',
  otro: '<path d="m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z"/>', aseo: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  semana: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', anio: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  mapas: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="m9 11 7-4M9 13l7 4"/>', notas: '<path d="M6 4h9l4 4v12H6zM9 12h7M9 16h5"/>',
  yo: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>', rayo: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  nube: '<path d="M7 18h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z"/>', lluvia: '<path d="M7 14h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 7a3.5 3.5 0 0 0 1 7zM8 17l-1 3M13 17l-1 3M18 17l-1 3"/>',
  oja: '<path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7z"/><circle cx="12" cy="12" r="3"/>', vuelve: '<path d="M4 12a8 8 0 1 0 3-6M4 4v5h5"/>',
  tres: '<path d="m5 12 4 4 10-10"/>', luna: '<path d="M19 14A8 8 0 1 1 10 5a7 7 0 0 0 9 9z"/>', foco: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  candado: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', abierto: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
  libro: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', pulso: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', fuego: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3-4z"/>', fecha: '<path d="M12 20s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/>'
};
// ---------- Movimiento: cada icono se mueve a su manera y todo responde al toque ----------
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mueve = (el, K, ms = 500, o = {}) => { if (el && !quieto.matches && !document.hidden) return el.animate(K, { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }); };
const gira = (...g) => g.map(x => ({ rotate: x + 'deg' })), va = (...L) => L.map(([x, y]) => ({ translate: x + 'px ' + y + 'px' })), late = (...L) => L.map(x => ({ scale: x }));
const MOV = {
  trabajo: va([0, 0], [0, -4], [0, 1], [0, 0]), proyectos: gira(0, -14, 14, -8, 0), influ: gira(0, -18, 8, 0), salud: va([0, 0], [0, -5], [0, 2], [0, -4], [0, 0]), comida: gira(0, 22, -22, 12, 0),
  ruta: va([0, 0], [7, 0], [-4, 0], [2, -1], [0, 0]), casa: late('1', '1.25 .8', '.9 1.2', '1'), familia: late('1', '1.35', '.95', '1.25', '1'), salida: late('1', '1.35', '.95', '1.25', '1'), otro: gira(0, 144), aseo: va([0, 0], [0, 5], [0, -2], [0, 0]),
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
const toque = e => {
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
};
// Con el dedo responde al soltar: al desplazarse por la página nada debe moverse solo.
document.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') toque(e); });
document.addEventListener('click', e => { if (e.pointerType && e.pointerType !== 'mouse') toque(e); }, true);
// Arrastrar algo dentro de la página. Con el dedo, hacia arriba o abajo sigue siendo desplazarse: solo cuenta un toque o un gesto hacia los lados.
function arrastra(caja, dentro, { va, fin, no }) {
  let g = null;
  caja.addEventListener('pointerdown', e => { const q = e.target.closest(dentro); if (!q || !e.isPrimary || e.button) return; g = { q, x: e.clientX, y: e.clientY, va: e.pointerType === 'mouse' }; if (g.va) { q.setPointerCapture(e.pointerId); va(e); } });
  caja.addEventListener('pointermove', e => { if (!g) return; if (!g.va && Math.abs(e.clientX - g.x) > 12 && Math.abs(e.clientX - g.x) > Math.abs(e.clientY - g.y)) { g.va = true; g.q.setPointerCapture(e.pointerId); } if (g.va) va(e); });
  caja.addEventListener('pointerup', e => { if (!g) return; const o = g; g = null; if (!o.va && Math.hypot(e.clientX - o.x, e.clientY - o.y) > 12) return no?.(); if (!o.va) va(e); fin?.(); });
  caja.addEventListener('pointercancel', () => { if (!g) return; g = null; no?.(); });
}
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.(TOCA); if (b && !b.contains(e.relatedTarget)) icono(b); });
// Entrada de los bloques: en cascada al abrir la semana, y de lado al cambiar de semana o de día.
const cascada = () => document.querySelectorAll('#wk .bk').forEach((b, i) => { const c = b.parentNode, n = [...c.parentNode.children].indexOf(c); mueve(b, [{ opacity: 0, translate: '0 -14px', scale: .9 }, { opacity: 1, translate: '0 0', scale: 1 }], 380, { delay: n * 35 + parseFloat(b.style.top) / 10, fill: 'backwards' }); });
const desliza = (L, n) => L.forEach((q, i) => mueve(q, [{ opacity: 0, translate: n * 46 + 'px 0' }, { opacity: 1, translate: '0 0' }], 340, { delay: Math.min(i, 14) * 18, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)' }));
$('iconos').innerHTML = Object.entries(ICO).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
const ic = k => `<svg class="i" aria-hidden="true"><use href="#i-${k}"/></svg>`, tit = (i, t, s = '') => `<h2>${ic(i)}${t}<small>${s}</small></h2>`;
const VISTAS = { hoy: ['sol', 'Hoy'], semana: ['semana', 'Semana'], anio: ['anio', '2027'], mapas: ['mapas', 'Mapas'], notas: ['notas', 'Notas'], yo: ['yo', 'Yo'] };
// Las notas no tienen pestaña: nacen en "Surgió algo" y ahí se ven.
$('nav').innerHTML = Object.entries(VISTAS).filter(([v]) => v !== 'notas').map(([v, [i, t]]) => `<button data-a="ver" data-v="${v}">${ic(i)}${t}</button>`).join('');

// ---------- Datos: lo guardado (srv) con lo que está por guardarse (pend) encima ----------
const COL = Object.keys(S), srv = { base: {} }, ok = {}, pend = {}, colas = {};
COL.filter(c => c !== 'habits').forEach(c => srv[c] = {});
let ventana = null; // la app de escritorio, si está instalada y abierta
let jar = null; // { q: tema, L: frases, n: la que dice ahora, habla }
let db = null, base = {}, cur = today(), view = 'hoy', nota = null, mapa = null, cam = null, arr = null, foco = null, tAviso = 0, pc = null, filtro = null;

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
const conJarvis = () => cfg().sinJarvis === false; // "Mostrar Jarvis": empieza en no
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

// "Nota: ...", "anota que ..." o "... agrégalo como nota". Devuelve el texto limpio, o null si no es una orden de nota.
const FIN_NOTA = /[\s,.;:]*\b(?:agr[eé]g(?:alo|ala|ar(?:lo)?|a)|ponlo|ponla|gu[aá]rd(?:alo|ala|ar(?:lo)?|a)|an[oó]t(?:alo|ala))(?:\s+esto)?\s+(?:como|en|a)\s+(?:una?\s+|las?\s+|mis?\s+)?notas?\s*\.?$/i, INI_NOTA = /^(?:surgi[oó] algo[\s:,]*)?(?:notas?\s*[:,]|(?:agrega|guarda|pon)\s+(?:como|en|a)\s+(?:una?\s+|las?\s+|mis?\s+)?notas?\b[\s:,]*|(?:anota|apunta)\b(?:\s+que\b)?[\s:,]*)\s*/i;
const esNota = l => INI_NOTA.test(l) ? l.replace(INI_NOTA, '').trim() : FIN_NOTA.test(' ' + l) ? (' ' + l).replace(FIN_NOTA, '').trim() : null;
// Sin fecha, sin hora y sin nada que hacer: parece una idea para guardar, no para agendar.
const parecenota = (l, n) => n.s === null && !n.wd && !n.d && n.k === today() && !/\bhoy\b/.test(sig(l)) && area(l) === 'otro' && !lugar(l) && !/^\S+(ar|er|ir)(me|te|se|lo|la|los|las|le)?\b/.test(sig(l)) && (sig(l).split(/\s+/).length > 3 || /^(idea|frase|dato|recordatorio|link|clave|https?:)/.test(sig(l)));
// "Dentista, no sé cuándo": queda en la lista sin fecha hasta encontrarle un buen momento.
const SIN_FECHA = /[\s,.;:(]*\b(?:(?:pero |a[uú]n |todav[ií]a )*no (?:s[eé]|tengo claro|est[aá] definido)(?: exactamente| bien)? (?:cu[aá]ndo|qu[eé] d[ií]a|la fecha)(?: ir[eé]| ser[aá]| ir)?|sin fecha|alg[uú]n d[ií]a|cuando (?:pueda|tenga tiempo|se pueda))(?![\wáéíóúñ])[\s).]*/i;
const comoNota = (t, i = 0) => { t = t.trim(); const c = t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, '') + '…' : t; return ['notas/' + nid(), { t: c.replace(/^./, x => x.toUpperCase()), x: c === t ? '' : t, n: Date.now() + i }]; };
function ordenar(txt, listo) {
  const pj = preguntaA(txt); if (pj === 'calla') { A.jarX(); return listo?.(); } if (pj) { jarvis(pj); return listo?.(); }
  let Ls = txt.split('\n').map(x => x.trim().replace(/^(oye |hola )?jarvis\b[\s,:.]*/i, '').replace(/^(anota|agenda|agrega|pon)(me)? (?=\S)(?!.*nota)/i, '')).filter(Boolean);
  if (!Ls.length) return;
  if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
  if (Ls.length > 1 && esNota(Ls.at(-1)) === '') Ls = [Ls.slice(0, -1).join('. ') + ', agrégalo como nota']; // la orden sola al final vale para todo
  const No = Ls.map(esNota), Nt = No.filter(Boolean); Ls = Ls.filter((_, i) => No[i] === null);
  if (Nt.length) guardar(Object.fromEntries(Nt.map(comoNota)), Nt.length === 1 ? 'Guardado como nota.' : Nt.length + ' notas guardadas.');
  const Sf = Ls.filter(l => SIN_FECHA.test(l)).map(l => l.replace(SIN_FECHA, ' ').replace(/^\s*(?:tengo|debo|hay|quiero)(?: que)?\s+/i, '').replace(/^(?:ir )(?:al?|a la) /i, '').trim()).filter(Boolean).map(t => t.replace(/^./, c => c.toUpperCase()));
  if (Sf.length) { guardar(Object.fromEntries(Sf.map((t, i) => ['lista/' + nid(), { t, n: Date.now() + i, d: false, dur: lugar(t) ? 60 : 30 }])), lista3(Sf) + (Sf.length === 1 ? ' queda' : ' quedan') + ' en Sin fecha.'); Ls = Ls.filter(l => !SIN_FECHA.test(l)); if (!Ls.length) return listo?.(); }
  if (!Ls.length) return Nt.length ? listo?.() : avisar('Escribe también qué quieres guardar como nota.');
  const R1 = Ls.length === 1 && ordenRango(Ls[0]);
  if (R1) { sinOficina(R1); return listo?.(); }
  const S1 = Ls.length === 1 && leer(Ls[0]);
  if (S1 && S1.s === null && !S1.wd && (area(Ls[0]) === 'salida' || PRIV.salida && sig(Ls[0]).includes(sig(PRIV.salida))) && S1.k > today()) { planSalida(S1.k, !/\bsin (entren|gym)/.test(sig(Ls[0]))); return listo?.(); }
  const T1 = Ls.length === 1 && ordenTipo(Ls[0]);
  if (T1) { cambiarTipo(T1.k, T1); return listo?.(); }
  if (Ls.length === 1 && ordenCambio(Ls[0])) return listo?.();
  agendar(Ls.map(l => { const n = leer(l, view === 'hoy' && cur > today() ? cur : today()); return { t: n.t, k: n.k, s: n.s, dur: n.s === null ? n.d || (area(n.t) === 'salida' ? 90 : lugar(n.t)?.[1] || area(n.t) === 'familia' && lugar(n.t) ? 60 : 30) : n.e - n.s, wd: n.wd, f: n.f, a: area(n.t, 'familia'), ...(parecenota(l, n) ? { nota: true, orig: l } : {}) }; }), listo);
}
// "Hoy no voy al gym", "el jueves voy a oficina": cambian el tipo de día, no agregan un bloque.
function ordenTipo(txt) {
  const z = sig(txt).replace(/^surgio (algo)?[\s:,]*/, ''), no = /\bno\b/.test(z), r = leer(txt), o = {};
  if (r.s !== null || r.wd || !tipoDia(r.k) || !deOutlook(r.k)) return null;
  if (/\b(voy|ire|ir|toca|tengo que ir|trabajo|trabajare)\b.*\boficina\b/.test(z)) o.ofi = !no;
  else if (/\b(trabajo|trabajare|trabajar)\b.*\b(virtual|casa|remoto)\b/.test(z)) o.ofi = no;
  if (/\b(no|voy a|ire a|ire al|voy al|toca)\b.*\b(entren\w*|gym|gimnasio)\b|^descanso\b|\bdescansar? del? (gym|entren)/.test(z)) o.ent = !no && !/^descanso|descansar/.test(z);
  return 'ofi' in o || 'ent' in o ? { k: r.k, ...o } : null;
}
// "Me demoré 30 minutos", "cancela el almuerzo", "pasa Proyecto IA a mañana", "ya terminé la reunión": cambian lo que ya está en la agenda.
// Si no hay un bloque con ese nombre devuelve false y sigue como actividad nueva ("cancelar Netflix"). Siempre pregunta antes.
const DIAX = '(?:hoy|pasado manana|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\\d{1,2} de [a-z]+)';
function ordenCambio(txt) {
  const n = nowM(), hoy = today(); let z = ' ' + sig(hablado(txt.normalize('NFC'))).replace(/[¿?¡!.,;]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  z = z.replace(/^ surgio (algo )?/, ' ').replace(/^ (por favor|quiero que|necesito|puedes) /, ' ');
  const min = (z.match(/ (\d+(?:\.\d+)?) ?(h|hrs?|horas?|min|minutos) /) || []).slice(1), d = min.length ? Math.round(+min[0] * (min[1][0] === 'h' ? 60 : 1)) : 0;
  const PAL = t => t.split(' ').filter(w => w.length > 2 && !/^\d/.test(w) && !/^(min|minutos|horas?|para|por|del|las?|los|una?|mis?|con|que|dia|esta|este|hoy|manana|pasado|noche|tarde|lunes|martes|miercoles|jueves|viernes|sabado|domingo|voy|ire|podre|hacer|tener|tengo|hay|favor|bloque|actividad|evento|cita)$/.test(w)).map(w => /^(entren|gym|gimnas)/.test(w) ? 'entren' : w);
  // El bloque del que se habla: hoy lo que aún no termina; si no, el próximo de la semana. Con día dicho, solo ese día.
  const busca = (t, k0, desde = n) => { const W = PAL(t); if (!W.length) return null; for (let i = 0; i < (k0 ? 1 : 8); i++) { const k = k0 || add(hoy, i), L = plan(k).filter(x => !x.f && (k !== hoy || x.e > desde) && W.every(w => tiene(x.t, w))), x = L.find(x => x.a !== 'ruta') || L[0]; if (x) return { k, x }; } return null; };
  const ajeno = x => x.o && !conectado() ? sinOut() : '';
  const no = (x, m) => { dlg(x.t.trim(), `<p>${E(m)}</p>`); return true; }, dia = k => F(k, { weekday: 'long', day: 'numeric' }), diaDicho = t => { const m = t.match(new RegExp(' (?:de |del |el |los |de el )?(' + DIAX + ') ')); return m ? [leer('x ' + m[1]).k, t.replace(m[0], ' ')] : [null, t]; };
  const lleva = (k, x, m) => { if (m.k === k && m.s === x.s && m.e === x.e) avisar(x.t.trim() + ' ya está a esa hora.'); else if (x.o) cambiarFecha(k, x, m); else { const r = mover(k, x.id, x.s, m.k, m.s, m.e - m.s), T1 = r.ev[0]; dlg(x.t.trim(), `<p class="pr">Antes: ${E(dia(k))}, ${T(x.s)} a ${T(x.e)}<br><b>Ahora: ${E(dia(m.k))}, ${T(T1.s)} a ${T(T1.e)}</b></p>${r.warn.length ? `<p class="ojo">Se cruza con ${E([...new Set(r.warn)].join(' y '))}, que no se mueve solo.</p>` : ''}${r.ch.length ? '<p class="mut">Para que alcance:</p>' + r.ch.map(c => `<p>${E(c)}</p>`).join('') : ''}`, [['Cancelar'], ['Cambiar', () => guardar(r.w, x.t.trim() + ': ' + dia(m.k) + ', ' + T(T1.s) + '.'), 1]]); } return true; };
  let m;
  // Terminé
  if (m = z.match(/^ (?:ya )?(?:termine|complete|cumpli|acabe)(?: con| de)? (.+)$/)) {
    const W = PAL(m[1]), x = W.length && plan(hoy).filter(x => x.s <= n && W.every(w => tiene(x.t, w))).sort((a, b) => (a.a === 'ruta') - (b.a === 'ruta') || b.s - a.s)[0]; if (!x) return false;
    dlg(x.t.trim(), `<p class="pr">¿Marco como cumplido <b>${E(x.t.trim())}</b>, de ${T(x.s)} a ${T(x.e)}?</p>`, [['Cancelar'], ['Sí, cumplido', () => pon1(hoy, [x.id + x.s], 1), 1]]); return true;
  }
  // Me demoré / se alargó
  const largo = z.match(/^ (?:(?:el |la |mi )?(.+?) )?se (?:alargo|extendio|alarga|va a alargar|demoro|atraso|retraso) (.*)$/) || z.match(/^ se (?:alargo|extendio|alarga) (?:el |la |mi )?(.+?) (\d.*)$/);
  if (largo || /^ (?:hoy )?(?:me|nos) (?:demore|demoro|demoramos|atrase|atraso|retrase|retraso|tarde|voy a (?:demorar|retrasar|tardar))\b|^ (?:voy|estoy|ando) (?:\w+ )?(?:tarde|atrasad|retrasad)|^ (?:tarde|tardare|demorare) /.test(z)) {
    if (!d) { avisar('Dime cuánto, por ejemplo: "me demoré 30 minutos".', null, 9000); return true; }
    const q = largo && PAL(largo[1] || '').length ? busca(largo[1], hoy, n - 90) : null; if (largo && PAL(largo[1] || '').length && !q) return false;
    const L = plan(hoy).filter(x => !x.f), x = q?.x || L.filter(x => x.s <= n && n < x.e).pop() || L.filter(x => x.e <= n && n - x.e <= 60).pop(); if (!x) { avisar('Ahora no tienes una actividad en curso. Dime cuál se alargó.', null, 9000); return true; }
    if (!x.o) return lleva(hoy, x, { k: hoy, s: x.s, e: Math.min(x.e + d, 1439) });
    // En la agenda propia: esta termina después y las siguientes se corren solo lo necesario, hasta que un espacio libre absorbe la demora.
    const pide = ajeno(x), V = pide ? [] : [{ x, s: x.s, e: Math.min(x.e + d, 1439) }], choca = []; let c = x.e + d;
    for (const y of L.filter(y => y !== x && y.s >= x.e).sort((a, b) => a.s - b.s)) { if (y.s >= c) break; if (!y.o || y.w || y.g || ['trabajo', 'familia', 'salida'].includes(y.a)) { choca.push(y.t.trim()); break; } const s = c, e = c + y.e - y.s; if (e > 1439) { choca.push(y.t.trim()); break; } V.push({ x: y, s, e }); c = e; }
    if (!V.length) return no(x, pide);
    proponerDias('Demora de ' + H(d), [{ k: hoy, c: { Q: [], A: [], V, choca } }], 'Horario corrido ' + H(d) + '.', (pide ? `<p class="ojo">${E(x.t.trim())}: ${E(pide)} Muevo solo lo que sigue.</p>` : '') + (c > 1320 ? '<p class="ojo">Así terminarías después de las 22:00.</p>' : '')); return true;
  }
  // Cancelar
  if (m = z.match(/^ (?:cancela|cancelar|cancelame|quita|quitar|elimina|eliminar|borra|borrar|suspende|suspender|se cancelo|se cancela|se suspendio) (.+)$/) || z.match(new RegExp('^ (?:' + DIAX + ' )?(?:ya )?no (?:voy (?:a )?(?:ir )?|ire |podre ir |puedo ir |hay |habra |tengo |tendre |hare |voy a hacer )(?:al? |a la |el |la )?(.+)$'))) {
    const [k0] = diaDicho(z), q = busca(m[1], k0); if (!q) return false; const { k, x } = q, a = ajeno(x); if (a) return no(x, a);
    if (x.o) proponerDias('Quitar ' + x.t.trim(), [{ k, c: { Q: [x], A: [], V: [] } }], x.t.trim() + ' salió del ' + dia(k) + '.', '<p class="mut">Se quita solo esa fecha.</p>');
    else dlg('Quitar ' + x.t.trim(), `<p class="pr"><b>${E(dia(k).replace(/^./, c => c.toUpperCase()))}</b>, ${T(x.s)} a ${T(x.e)}</p><p class="mut">Se quita solo esa fecha.</p>`, [['Cancelar'], ['Quitar', () => A.hoyNo({ k, id: x.id, s: x.s }), 1]]);
    return true;
  }
  // Adelantar o atrasar un rato
  if (d && (m = z.match(/^ (adelanta|adelantar|atrasa|atrasar|retrasa|retrasar|corre|correr|posterga|pospon|posponer) (.+)$/))) {
    const [k0, t] = diaDicho(' ' + m[2]), q = busca(t, k0); if (!q) return false; const a = ajeno(q.x), g = m[1].startsWith('adelanta') ? -d : d, s = num(q.x.s + g, 0, 1439 - (q.x.e - q.x.s)); return a ? no(q.x, a) : lleva(q.k, q.x, { k: q.k, s, e: s + q.x.e - q.x.s });
  }
  // Mover a otro día u hora
  if (m = z.match(/^ (?:pasa|pasar|pasame|mueve|mover|mueveme|cambia|cambiar|reprograma|reprogramar|traslada|trasladar|posterga|postergar|pospon|posponer|adelanta|adelantar|atrasa|atrasar) (.+)$/)) {
    let t = ' ' + m[1], k0 = null; const de = t.match(new RegExp(' (?:de|del) (' + DIAX + ')(?= (?:a|al|para) )')); if (de) { k0 = leer('x ' + de[1]).k; t = t.replace(de[0], ' '); }
    const i = t.search(new RegExp(' (?:a|al|para)(?: el| la| las| los)? (?:' + DIAX + '|\\d)')), que = i < 0 ? t : t.slice(0, i), q = busca(que, k0); if (!q) return false;
    const { k, x } = q, a = ajeno(x); if (a) return no(x, a);
    if (i < 0) { editor(k, x.id, x.s); return true; } // no dijo a cuándo: lo elige ahí
    const r = leer('x' + t.slice(i)), dur = x.e - x.s; let s = r.s ?? x.s; if (r.s !== null && r.s < 720 && x.s >= 720 && r.s + 720 + dur <= 1380 && !/ am | de la manana /.test(t)) s += 720; // "a las 7", si era de tarde, es de la noche
    return lleva(k, x, { k: r.f ? r.k : k, s, e: Math.min(s + dur, 1439) });
  }
  return false;
}
// "Hasta el 1 de enero no voy a la oficina": devuelve la fecha final.
function ordenRango(txt) {
  const z = sig(txt), MS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  if (!/\bhasta\b/.test(z) || !(/\b(no|ningun|sin)\b.*\boficina\b|\boficina\b.*\bno\b/.test(z) || /desde (mi )?casa|virtual|remoto/.test(z))) return null;
  const f = z.match(/(\d{1,2}) de ([a-z]+)/), m = f ? MS.indexOf(f[2].replace('septiembre', 'setiembre')) : -1, y = +today().slice(0, 4), arma = y => K(new Date(y, m, +f[1], 12));
  if (m >= 0) return arma(y) >= today() ? arma(y) : arma(y + 1);
  return /(fin de|termin\w* (el )?)\s*ano|fin de ano/.test(z) ? y + '-12-31' : null;
}
const hoja = (x, s, e, l) => `<p><b>${E(x)}</b> <span class="mut">${T(s)} a ${T(e)}${l ? ', en ' + E(l) : ''}</span></p>`, bloqueC = c => [['Se quita', c.Q.map(x => hoja(x.t, x.s, x.e))], ['Cambia', c.V.map(v => hoja(v.x.t, v.s, v.e, v.l))], ['Se agrega', c.A.map(x => hoja(x.t, x.s, x.e))]].map(([n, L]) => L.length ? `<small>${n}</small>${L.join('')}` : '').join('');
const sinOut = () => trae ? 'Espera un momento: estoy trayendo tus eventos.' : 'Aún no tengo tus eventos de esa semana.';
const conectado = () => !trae;
// ---------- Tu agenda es propia ----------
// Los eventos viven en `cal`, una semana por documento. Se cambian aquí mismo: ya no hay nada que sincronizar con Outlook.
let trae = null; // mientras se copian los eventos de Outlook: { n, de }
const out = {
  halla: id => { for (const k in S.cal) { const d = previo('cal/' + k), ev = d?.ev.find(z => z.i === id); if (ev) return { k, d, ev }; } },
  pon(ev) { const k = lunes(ev.k), d = previo('cal/' + k) || { n: 3, v: Date.now(), ev: [] }; if (!set('cal/' + k, { ...d, ev: d.ev.concat(ev) })) throw new Error('Tus datos aún no cargan.'); },
  quitar(id) { const h = out.halla(id); if (!h) throw new Error('Ese bloque ya no está.'); if (!set('cal/' + h.k, { ...h.d, ev: h.d.ev.filter(z => z !== h.ev) })) throw new Error('Tus datos aún no cargan.'); return h.ev; },
  cambiar(id, x) { const ev = out.quitar(id); out.pon({ ...ev, k: x.k, s: x.s, e: x.e, ...(x.t ? { t: x.t } : {}), ...(x.l !== undefined ? { l: x.l } : {}) }); },
  crear(x) { const i = x.o || 'mio' + nid(); out.pon({ i, t: x.t.trim(), c: x.cat || '', k: x.k, s: x.s, e: x.e, ...(x.f ? { f: true } : {}), ...(x.l ? { l: x.l } : {}) }); return i; },
  causa: e => e?.message || ''
};
// Los mismos bloques en las semanas que siguen: igual nombre, día y hora.
const serie = (k, x) => { const L = []; for (const w in S.cal) if (add(w, 6) > k) for (const z of S.cal[w].ev || []) if (!z.all && z.k > k && z.s === x.s && z.e === x.e && wd(z.k) === wd(k) && corto(z.i) !== x.id && sig(z.t) === sig(out.halla(x.o)?.ev.t || x.t)) L.push(z); return L; };
const masSerie = (k, x) => { const n = serie(k, x).length; return n ? `<label class="fila"><input type="checkbox" id="fT2"><span>También los ${n} ${NOM[wd(k)] + (/s$/.test(NOM[wd(k)]) ? '' : 's')} que siguen a esa hora</span></label>` : ''; };
// Muestra juntos los cambios de varios días y los hace solo si se confirma.
function proponerDias(tit1, P, txt, nota = '', mas = []) {
  dlg(tit1, nota + P.map(p => `<div class="pr"><b>${E(F(p.k).replace(/^./, c => c.toUpperCase()))}${p.n ? ': ' + E(p.n.toLowerCase()) : ''}</b>${bloqueC(p.c)}${p.c.choca?.length ? `<p class="ojo">Se cruza con ${E(p.c.choca.join(' y '))}. Eso no se toca.</p>` : ''}</div>`).join('') + (conectado() ? '' : `<p class="ojo">${sinOut()}</p>`), [['Cancelar'], ...mas, ['Cambiar', () => { if (!conectado()) return false; aplicarCambios(P, txt); }, 1]]);
}
function sinOficina(a) {
  const D = []; for (let k = today(); k <= a; k = add(k, 1)) if (tipoDia(k)?.ofi && deOutlook(k) && !(k === today() && nowM() >= tipoDia(k).ini)) D.push(k);
  if (!D.length) return avisar('Ya estás en casa todos los días hasta el ' + F(a, { day: 'numeric', month: 'long' }) + '. No hay nada que cambiar.');
  const P = D.map(k => ({ k, n: nomTipo({ ofi: false, ent: tipoDia(k).ent }), c: cambioTipo(k, false, tipoDia(k).ent) })), F1 = P.filter(p => !p.c || p.c.falta), B = P.filter(p => p.c && !p.c.falta);
  if (!B.length) return avisar('Aún no tengo un día en casa para copiar sus horas. Arma uno en tu agenda y lo usaré de modelo.');
  proponerDias('Sin oficina hasta el ' + F(a, { day: 'numeric', month: 'long' }), B, 'Listo: trabajas desde casa hasta el ' + F(a, { day: 'numeric', month: 'long' }) + '.', F1.length ? `<p class="ojo">No pude preparar ${F1.length === 1 ? 'un día' : F1.length + ' días'}: falta un día parecido de modelo.</p>` : '');
}
// "Salida el sábado", sin hora: propone la mañana completa, como la última vez.
function planSalida(k, ent = true) {
  if (!deOutlook(k) || !conectado()) return avisar(sinOut(), null, 9000);
  if (conSalida(k)) return avisar('Ese día ya tiene ' + nom('salida') + '.');
  const m = modeloSalida();
  if (!m) return avisar('No encontré una salida anterior para copiar. Escríbela con hora, por ejemplo: ' + nom('salida') + ' sábado 9am.');
  const c = diaSalida(k, m, ent), n = tramo(k, d => d === k ? ent : vaEnt(d));
  proponerDias(nom('salida') + ': ' + F(k), [{ k, c }], nom('salida') + ' quedó en tu ' + F(k, { weekday: 'long', day: 'numeric' }) + '.', `<p class="mut">Horas copiadas de tu ${E(F(m))}.</p>` + (ent && n > 2 ? `<p class="ojo">Serían ${n} días seguidos de entreno. Conviene descansar el día anterior.</p>` : ''), [[ent ? 'Sin entrenar' : 'Con entreno', () => { planSalida(k, !ent); return false; }]]);
}
function arreglaGym() {
  const L = otroGym(); if (!L.length) return avisar('Tus entrenos ya tienen el gimnasio correcto.');
  proponerDias('Gimnasio de tus entrenos', L.map(({ k, x, l }) => ({ k, c: { Q: [], A: [], V: [{ x, s: x.s, e: x.e, l }] } })), 'Gimnasio corregido.', `<p>${L.length === 1 ? 'Un entreno tiene' : L.length + ' entrenos tienen'} otro lugar en los próximos 60 días. Solo cambia el lugar, no la hora.</p>`);
}
function cambiarTipo(k, q = {}) {
  const t = tipoDia(k); if (!t) return;
  if (!deOutlook(k)) return avisar(sinOut(), null, 9000);
  let ofi = q.ofi ?? t.ofi, ent = q.ent ?? t.ent, c = null;
  const listo = conectado(), ya = k < today() || k === today() && nowM() >= t.ini;
  const h = (x, s, e) => `<p><b>${E(x)}</b> <span class="mut">${T(s)} a ${T(e)}</span></p>`, G = (n, L) => L.length ? `<div class="pr"><small>${n}</small>${L.join('')}</div>` : '';
  dlg(F(k, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()), `<div class="tipos"><div class="seg" role="group" aria-label="Dónde trabajas"><button type="button" data-o="0">${icT('casa')}En casa</button><button type="button" data-o="1">${icT('ruta')}Oficina</button></div><div class="seg" role="group" aria-label="Entrenamiento"><button type="button" data-n="1">${icT('salud')}Entreno</button><button type="button" data-n="0"><svg class="i ic"><use href="#i-luna"/></svg>Descanso</button></div></div><div id="tC"></div>`, [['Cancelar'], ['Cambiar en Outlook', () => {
    if (!c || c.falta || !(c.Q.length + c.V.length + c.A.length) || !listo || ya) return false;
    aplicarTipo(k, c, nomTipo({ ofi, ent }));
  }, 1]]);
  const ver = () => {
    const igual = ofi === t.ofi && ent === t.ent; c = igual ? null : cambioTipo(k, ofi, ent);
    $('dc').querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.o === ofi)); $('dc').querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.n === ent));
    const l = lunes(k), N = [...Array(7)].map((_, i) => add(l, i)).filter(d => d === k ? ent : vaEnt(d)).length, tr = ent ? tramo(k, d => d === k || vaEnt(d)) : 0, meta = cfg().entMeta || 4;
    const dato = `<p class="${N < meta || tr > 3 ? 'ojo' : 'mut'}">Quedas con ${N} ${N === 1 ? 'entreno' : 'entrenos'} esa semana${N < meta ? ', menos que tu meta de ' + meta + '. Después te propongo otro día' : ''}.${tr > 2 ? ` Serían ${tr} días seguidos.` : ''}</p>` + (ofi && !t.ofi && wd(k) === 5 ? '<p class="ojo">Tus viernes son virtuales. Úsalo solo si es una excepción.</p>' : '');
    $('tC').innerHTML = igual ? `<p class="mut">Hoy está así: ${E(nomTipo(t).toLowerCase())}. Elige qué cambia.</p>`.replace('Hoy está', 'Está') : ya ? '<p class="ojo">Ese día ya empezó: no se puede cambiar.</p>' : !c || c.falta ? '<p class="ojo">Aún no tengo un día así para copiar sus horas. Arma uno en tu agenda y lo usaré de modelo.</p>'
      : dato + G('Se quita', c.Q.map(x => h(x.t, x.s, x.e))) + G('Cambia', c.V.map(v => hoja(v.x.t, v.s, v.e, v.l))) + G('Se agrega', c.A.map(x => h(x.t, x.s, x.e)))
        + (c.choca.length ? `<p class="ojo">Se cruza con ${E(c.choca.join(' y '))}. Eso no se toca.</p>` : '') + (c.m ? `<p class="mut">Horas copiadas de tu ${E(F(c.m.k, { weekday: 'long', day: 'numeric', month: 'long' }))}.</p>` : '') + (listo ? '' : `<p class="ojo">${sinOut()}</p>`);
    $('df').querySelector('.go').disabled = igual || ya || !listo || !c || !!c.falta;
  };
  $('dc').onclick = e => { const b = e.target.closest('[data-o],[data-n]'); if (!b) return; if (b.dataset.o) ofi = !!+b.dataset.o; else ent = !!+b.dataset.n; ver(); };
  ver();
}
// Primero agrega y mueve, y al final quita: si algo falla a mitad, no se pierde ningún bloque.
const aplicarTipo = (k, c, nom1) => aplicarCambios([{ k, c }], F(k, { weekday: 'long', day: 'numeric' }).replace(/^./, c => c.toUpperCase()) + ': ' + nom1.toLowerCase() + '.');
function aplicarCambios(P, txt) {
  const lug = v => v.l === undefined ? {} : { l: v.l }, pasos = ['A', 'V', 'Q'].flatMap(q => P.flatMap(({ k, c }) => c[q].map(x => q === 'A' ? { hace: h => { h.id = out.crear({ ...x, k, o: null }); }, vuelve: h => h.id ? out.quitar(h.id) : null }
    : q === 'V' ? { hace: () => out.cambiar(x.x.o, { k, s: x.s, e: x.e, ...lug(x) }), vuelve: () => out.cambiar(x.x.o, { k, s: x.x.s, e: x.x.e, ...(x.l === undefined ? {} : { l: x.x.l || '' }) }) }
    : { hace: () => out.quitar(x.o), vuelve: () => out.crear({ ...x, k }) }))), H1 = [];
  const deshacer = () => { try { while (H1.length) { const p = H1.at(-1); p.vuelve(p); H1.pop(); } avisar('Todo volvió como estaba.'); } catch (e) { avisar('No pude deshacer todo: faltan ' + H1.length + ' cambios. ' + out.causa(e), null, 15000); } draw(); };
  try { for (const p of pasos) { p.hace(p); H1.push(p); } avisar(txt, deshacer, 15000); }
  catch (e) { avisar((H1.length ? 'Quedó a medias: ' + H1.length + ' de ' + pasos.length + ' cambios. ' : 'No se cambió nada. ') + out.causa(e), H1.length ? deshacer : null, 20000); }
  draw();
}
// Pregunta día y hora de cada cosa. Lo que choca con algo fijo o no tiene hora se queda en pendientes: nunca se pone encima.
function agendar(R, listo) {
  const ops = r => sugerencias(r.t, r.dur, r.k < today() ? today() : r.k, r.f ? 1 : 14, R.filter(x => x !== r && !x.pend && x.s !== null && !x.wd).map(x => ({ k: x.k, s: x.s, e: x.s + x.dur })));
  for (const r of R) if (r.s === null && !r.wd && !r.nota) { const g = ops(r)[0]; if (g) { r.k = g.k; r.s = g.s; r.sug = true; } else r.pend = true; }
  const ver = r => {
    const [t, bien] = verHora(r), l = lugar(r.t);
    return [t + (l?.[1] && !r.wd ? ` ${l[1]} suele atender de lunes a viernes, de ${T(l[3])} a ${T(l[4])}. Confírmalo antes de ir.` + (r.s !== null && !r.pend && !atiende(l, r.k, r.s, r.s + r.dur) ? ' A esa hora estaría cerrado.' : '') : ''), bien];
  };
  const verHora = r => {
    if (r.nota) return ['Se guarda como nota.', 1];
    if (r.pend) return ['Queda en Sin fecha, hasta que le busques espacio.', 0];
    if (r.s === null) return r.wd ? ['Sin hora: será un hábito.', 1] : ['Elige la hora o déjalo sin fecha.', 0];
    const e = r.s + r.dur, D = r.wd ? r.wd.map(d => add(today(), (d - wd(today()) + 7) % 7)) : [r.k];
    if (e > 1439) return ['Pasa de la medianoche. Quedará sin fecha si no lo cambias.', 0];
    const c = [...new Set(D.flatMap(k => pisa(k, r.s, e).filter(x => r.wd || !cede(x, r.t)).map(x => x.t.trim())).concat(R.slice(0, R.indexOf(r)).filter(x => !x.pend && x.s !== null && !x.wd && !r.wd && x.k === r.k && x.s < e && x.s + x.dur > r.s).map(x => x.t)))];
    if (c.length) return ['Ocupado: ' + c.join(' y ') + '. Quedará sin fecha si no cambias la hora.', 0];
    const b = r.wd ? [] : pisa(r.k, r.s, e);
    if (b.length) return [`Ocuparía tu ${b.map(x => x.t.trim() + ' de ' + T(x.s) + ' a ' + T(x.e)).join(' y ')}. Ese bloque no se mueve ni se borra.`, 1];
    return [(r.sug ? 'Te propongo este espacio libre.' : 'Tienes ese espacio libre.') + (!r.wd && (r.k < today() || r.k === today() && r.s < nowM()) ? ' Ojo: esa hora ya pasó.' : ''), 1];
  };
  const calc = () => ensayar((pon, w) => {
    const ch = [], ev = [];
    for (const r of R) {
      if (r.lista) pon('lista/' + r.lista, null);
      if (r.nota) { pon(...comoNota(r.orig && sig(r.orig).includes(sig(r.t)) ? r.orig : r.t, ev.length)); ev.push({ ...r, pend: true }); continue; }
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
    ,
  [['Cancelar'], ['Guardar', () => {
    if (R.some(r => !r.t.trim())) return false;
    const r = calc(), a = r.ev.filter(x => !x.pend), nn = r.ev.filter(x => x.nota).length, p = r.ev.length - a.length - nn;
    guardar(r.w, (a.length ? a.length === 1 && a[0].s !== null && !a[0].wd ? a[0].t + ': ' + F(a[0].k, { weekday: 'long', day: 'numeric' }) + ', ' + T(a[0].s) + '.' : a.length + (a.length > 1 ? ' cosas agendadas.' : ' cosa agendada.') : '') + (p ? (a.length ? ' ' : '') + p + ' en Sin fecha.' : '') + (nn ? (a.length || p ? ' ' : '') + (nn === 1 ? 'Guardado como nota.' : nn + ' notas guardadas.') : ''));
    listo?.();
  }, 1]]);
  const pinta1 = () => {
    R.forEach((r, i) => {
      const q = $('dc').querySelector(`[data-i="${i}"]`), [t, bien] = ver(r);
      q.querySelector('[data-e]').textContent = t; q.querySelector('[data-e]').className = bien ? 'mut' : 'ojo';
      q.querySelector('[data-g]').innerHTML = (r.wd ? [] : ops(r)).map(g => `<button type="button" class="chip" data-p="${g.k}|${g.s}" aria-pressed="${!r.pend && !r.nota && r.k === g.k && r.s === g.s}">${E(F(g.k, { weekday: 'short', day: 'numeric' }))}, ${T(g.s)}${g.x ? ' · en ' + E(g.x) : ''}</button>`).join('') + (r.wd ? '' : `<button type="button" class="chip" data-p="" aria-pressed="${!!r.pend && !r.nota}">Sin fecha por ahora</button><button type="button" class="chip" data-nota aria-pressed="${!!r.nota}">Guardar como nota</button>`);
      for (const c of q.querySelectorAll('[data-x]')) if (c !== document.activeElement) c.value = c.dataset.x === 's' ? r.s === null ? '' : T(r.s) : r[c.dataset.x];
    });
    const ch = calc().ch; $('ach').innerHTML = ch.length ? '<p class="mut">Para que alcance:</p>' + ch.map(c => `<p>${E(c)}</p>`).join('') : '';
  };
  $('dc').oninput = e => {
    const r = R[e.target.closest('[data-i]')?.dataset.i], x = e.target.dataset.x, v = e.target.value; if (!r || !x) return;
    if (x === 's') r.s = v ? M(v) : null; else if (x === 'dur') r.dur = num(+v || 5, 5, 900); else if (x === 'k') { if (v) r.k = v; } else r.t = v;
    if (x !== 't') { r.pend = r.sug = r.nota = false; pinta1(); }
  };
  $('dc').onclick = e => {
    const no = e.target.closest('[data-nota]'); if (no) { const r = R[no.closest('[data-i]').dataset.i]; r.nota = !r.nota; if (!r.nota && r.s === null) r.pend = true; return pinta1(); }
    const b = e.target.closest('[data-p]'); if (!b) return;
    const r = R[b.closest('[data-i]').dataset.i], [k, s] = b.dataset.p.split('|');
    if (k) { r.k = k; r.s = +s; r.pend = false; r.sug = true; } else r.pend = r.nota || !r.pend;
    r.nota = false;
    pinta1();
  };
  pinta1();
}

// Cambia un bloque de día, hora o nombre, y si se marca, también los iguales de las semanas que siguen. Siempre pide confirmar.
function cambiarFecha(k, x, n, listo) {
  if (!conectado()) return dlg(x.t, `<p>${sinOut()}</p>`);
  const c = choques(n.k, n.s, n.e, x.id), salto = desvio(n.k) - desvio(k), f = k => E(F(k, { weekday: 'long', day: 'numeric' }));
  dlg('Cambiar', `<p class="pr"><b>${E(n.t || x.t)}</b><br><span class="mut">Antes: ${f(k)}, ${T(x.s)} a ${T(x.e)}<br>Ahora: ${f(n.k)}, ${T(n.s)} a ${T(n.e)}</span></p>${c.length ? `<p class="ojo">Se cruza con ${E([...new Set(c)].join(' y '))}.</p>` : ''}${masSerie(k, x)}`,
    [['Cancelar'], ['Cambiar', () => {
      const Z = [{ i: x.o, k, s: x.s, e: x.e, t: out.halla(x.o)?.ev.t }, ...$('fT2')?.checked ? serie(k, x) : []], H1 = [];
      const atras = () => { for (const z of H1.splice(0).reverse()) out.cambiar(z.i, z); draw(); avisar('Todo volvió como estaba.'); };
      try { for (const z of Z) { out.cambiar(z.i, { k: add(z.k, salto), s: n.s, e: n.e, t: n.t }); H1.push(z); } avisar(Z.length > 1 ? Z.length + ' bloques cambiados.' : 'Cambiado.', atras, 12000); } catch (e) { avisar('No se cambió. ' + out.causa(e), H1.length ? atras : null, 12000); }
      draw();
    }, 1]]);
}
function quitarFecha(k, x) {
  if (!conectado()) return dlg(x.t, `<p>${sinOut()}</p>`);
  dlg('Quitar ' + x.t.trim(), `<p class="pr"><b>${E(F(k).replace(/^./, c => c.toUpperCase()))}</b>, ${T(x.s)} a ${T(x.e)}</p>${masSerie(k, x)}`, [['Cancelar'], ['Quitar', () => {
    const H1 = [], L = [x.o, ...$('fT2')?.checked ? serie(k, x).map(z => z.i) : []], atras = () => { for (const ev of H1.splice(0)) out.pon(ev); draw(); avisar('Todo volvió como estaba.'); };
    try { for (const i of L) H1.push(out.quitar(i)); avisar(L.length > 1 ? L.length + ' bloques quitados.' : x.t.trim() + ' salió de ese día.', atras, 12000); } catch (e) { avisar(out.causa(e), H1.length ? atras : null, 12000); }
    draw();
  }, 1]]);
}

// ---------- Editor de un bloque ----------
const selDias = v => `<div class="dias" role="group" aria-label="Se repite">${ORDEN.map(d => `<button type="button" data-a="tog" data-d="${d}" aria-pressed="${v.includes(d)}" aria-label="${NOM[d]}">${L7[d]}</button>`).join('')}</div>`;
const diasSel = () => [...$('dc').querySelectorAll('.dias [aria-pressed=true]')].map(b => +b.dataset.d).sort();
function editor(k, id, s) {
  const it = id && S.items[id], x = id ? plan(k).find(z => z.id === id && z.s === s) : { t: '', a: 'familia', s, e: Math.min(s + 60, 1439) };
  if (!x) return;
  const at = `data-k="${k}" data-id="${E(id)}" data-s="${s}"`, v = id && estado(k, x), cumpli = id ? `<div class="seg">${[[1, 'Cumplí'], [0, 'No cumplí']].map(([n, t]) => `<button data-a="cumple" data-v="${n}" ${at} aria-pressed="${v.v === n}">${t}</button>`).join('')}${v.por === 'auto' ? '<small class="fin">Detectado automáticamente</small>' : ''}</div>${paso(k, x) || v.v === 1 ? `<label class="cp">Si fue a otra hora, ¿a qué hora empezaste?<input type="time" data-real="${E(id + s)}" data-k="${k}" data-dur="${x.e - x.s}" value="${T((realidad(k, x) || x).s)}"></label>` : ''}` : '';
  if (x.o) return dlg(x.t, `${cumpli}<label class="cp">Qué<input id="fT" maxlength="90" value="${E(x.t)}"></label><div class="tres"><label class="cp">Día<input type="date" id="fD" value="${k}"></label><label class="cp">Empieza<input type="time" id="fS" value="${T(x.s)}"></label><label class="cp">Minutos<input type="number" id="fL" min="5" max="1200" step="5" value="${x.e - x.s}"></label></div>${x.l ? `<p>${E(x.l)}</p>` : ''}`, [['Cerrar'], ['Quitar', () => { setTimeout(() => quitarFecha(k, x)); }], ['Guardar', () => {
    const t = $('fT').value.trim(), n = { k: $('fD').value || k, s: M($('fS').value || T(x.s)) }; n.e = Math.min(n.s + Math.max(5, +$('fL').value || 60), 1439); if (t && t !== x.t) n.t = t;
    if (n.t || n.k !== k || n.s !== x.s || n.e !== x.e) setTimeout(() => cambiarFecha(k, x, n));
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
  ver: d => { view = d.v; poda(); draw(); scrollTo(0, 0); if (view === 'semana') { alDia(); cascada(); } },
  verDia: d => { const n = Math.sign(desvio(d.k) - desvio(cur)); cur = d.k; draw(); desliza([...$('wk').querySelectorAll('.col,.hd')], n); },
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
  suenoSi: d => { const z = noche(d.k); if (z?.a !== undefined) { dia(b => { b.sh = { a: z.a, b: z.b }; b.sueno = Math.round(z.h * 100) / 100; }, d.k); avisar('Sueño confirmado: ' + H(z.b - z.a) + '.'); } },
  hice: d => {
    const k = cur, n = k === today() ? nowM() : 720, x = plan(k).find(x => x.s <= n && x.e > n), s = d.s ? +d.s : x ? x.s : Math.max(0, n - 60), e = d.e ? +d.e : Math.max(n, s + 15);
    dlg('Lo que hiciste de verdad', `<label class="cp">Actividad<select id="hA">${Object.keys(TIPOS).filter(a => a !== 'otro').map(a => `<option value="${a}" ${a === 'proyectos' ? 'selected' : ''}>${E(nom(a))}</option>`).join('')}</select></label><div class="dos"><label class="cp">Desde<input type="time" id="hS" value="${T(s)}"></label><label class="cp">Hasta<input type="time" id="hE" value="${T(e)}"></label></div><label class="fila"><input type="checkbox" id="hY">También cumplí lo que decía mi horario</label><p class="mut">Se anota aquí. Tu horario no cambia.</p>`, [['Cancelar'], ['Anotar', () => {
      const a = $('hA').value, s = M($('hS').value || '00:00'), e = M($('hE').value || '00:00'), y = $('hY').checked; if (e <= s) { avisar('La hora final debe ser después de la inicial.'); return false; }
      const antes = structuredClone(S.days[k] || {});
      dia(b => { b.hice = [...(b.hice || []), { a, s, e }].sort((p, q) => p.s - q.s); for (const x of plan(k)) if (x.a !== a && Math.min(x.e, e) - Math.max(x.s, s) >= (x.e - x.s) / 2) (b.est ||= {})[x.id + x.s] = y ? 1 : 0; }, k);
      avisar(nom(a) + ' anotado: ' + H(e - s) + '.', () => { set('days/' + k, antes); draw(); });
    }, 1]]);
  },
  hiceNo: d => dia(b => b.noh = [...(b.noh || []), +d.s], cur),
  hiceX: d => dia(b => b.hice = b.hice.filter((_, i) => i !== +d.n), cur),
  suenoEd: d => {
    const z = noche(d.k), I = ideal(d.k), a = z?.a ?? I?.a ?? -90, b = z?.b ?? I?.b ?? 360;
    dlg('Sueño del ' + F(d.k), `<div class="dos"><label class="cp">Me dormí<input type="time" id="fA" value="${reloj(a)}"></label><label class="cp">Me desperté<input type="time" id="fB" value="${reloj(b)}"></label></div>`, [['Cancelar'], ['Guardar', () => {
      const x = M($('fA').value || reloj(a)), y = M($('fB').value || reloj(b)), s = x >= 720 ? x - 1440 : x; if (y <= s || y - s > 960) { avisar('Revisa las horas: no puede ser más de 16 horas.'); return false; }
      dia(q => { q.sh = { a: s, b: y }; q.sueno = Math.round((y - s) / .6) / 100; }, d.k);
    }, 1]]);
  },
  suenoId: d => { const I = ideal(d.k); if (!I) return; dia(b => b.si = { a: I.a, b: I.b }, d.k); avisar('Listo. Mañana te digo si cumpliste.'); },
  leo: d => dia(b => b.leo = num((b.leo || 0) + +d.n, 0, 2000)),
  libro: () => {
    const g = cfg();
    dlg('Tu libro', `<label class="cp">Título<input id="fT" maxlength="120" value="${E(g.libro || '')}"></label><div class="dos"><label class="cp">Páginas en total<input id="fP" type="number" min="1" max="5000" value="${g.libroPag || ''}"></label><label class="cp">Ya llevabas<input id="fY" type="number" min="0" max="5000" value="${g.libroYa || 0}"></label></div><p class="mut">Con las páginas calculo cuánto leer por día para terminarlo a tiempo.</p>`,
      [...g.libro ? [['Lo terminé', () => { chispas(innerWidth / 2, innerHeight / 2, '#1fe0ff'); guardar({ 'yo/main': { ...g, libros: [...g.libros || [], { t: g.libro, f: today() }], libro: '', libroPag: 0, libroYa: 0, libroDesde: null } }, g.libro + ': terminado.'); }]] : [['Cancelar']],
      ['Guardar', () => { const t = $('fT').value.trim(); if (!t) return false; conf(b => { if (t !== b.libro || !b.libroDesde) b.libroDesde = today(); b.libro = t; b.libroPag = num(+$('fP').value || 0, 0, 5000); b.libroYa = num(+$('fY').value || 0, 0, 5000); }); }, 1]]);
  },
  tipo: d => cambiarTipo(d.k, d.n ? { ent: d.n === '1' } : {}),
  entrena: d => agendar([{ t: 'Entrenar', k: d.k, s: +d.s, dur: 60, f: true, a: 'salud', sug: true }]),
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
  gym: () => arreglaGym(),
  sale: () => planSalida(cur),
  jarvis: d => { if (!d.q && jar) return A.jarX(); jarvis(d.q); }, jarX: () => { callar(); jar = null; dJarvis(); }, jarCalla: () => { callar(); if (jar) jar.habla = false; dJarvis(); }, jarIc: () => { const si = !conJarvis(); conf(b => b.sinJarvis = !si); if (si) return oidos(); A.jarX(); oido.va?.(); nombrado.va?.(); dJarvis(); },
  mudo: () => conf(b => b.mudo = !b.mudo),
  tramo: d => { ran = cur === today() && +d.n === tramoDe(nowM()) ? null : { k: cur, s: +d.n }; draw(); },
  como: () => { ran = null; $('cAnimo').scrollIntoView({ block: 'center', behavior: quieto.matches ? 'auto' : 'smooth' }); },
  tension: d => dia(b => marca(b, tramoS(), { t: b.cs?.[tramoS()]?.t === +d.n ? 0 : +d.n }), cur),
  respira: () => { // 6 ciclos de 10 segundos: 4 tomando aire y 6 soltándolo
    dlg('Respira conmigo', '<div id="aire"><i></i><b id="aT" role="status">Toma aire</b></div><p class="mut" id="aN">6 respiraciones</p>', [['Terminar']]);
    let s = 0; const caja = $('aire'), t = setInterval(() => {
      if ($('aire') !== caja || !$('dl').open) return clearInterval(t);
      if (++s >= 60) { clearInterval(t); caja.classList.add('fin1'); $('aT').textContent = 'Muy bien'; $('aN').textContent = 'Mueve la carita si ahora te sientes distinto.'; return dia(b => b.resp = (b.resp || 0) + 1, today()); }
      const x = s % 10 < 4 ? 'Toma aire' : 'Suelta despacio'; if ($('aT').textContent !== x) $('aT').textContent = x; $('aN').textContent = (n => n + (n === 1 ? ' respiración' : ' respiraciones'))(6 - (s / 10 | 0));
    }, 1000);
  },
  // Conexiones
  oSinc: () => dlg('Traer otra vez de Outlook', '<p>Copio de nuevo todos los eventos desde Outlook. <b>Los cambios que hiciste aquí en esos bloques se pierden.</b></p>', [['Cancelar'], ['Traer', () => { traer(true); }, 1]]),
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
  abrir: d => { poda(); view = 'mapas'; brote = -1; abre = new Set(['r', d.id]); mapa = d.id; draw(); dMapa(d.id); scrollTo(0, 0); },
  nodo: (d, b) => {
    const [id, p = ''] = d.k.split('/'), r = d.k === 'r' ? null : rama(S.mapas[id], p);
    mapa = r ? id : null; rs = r ? p : ''; clearTimeout(brote); brote = -1;
    if (!r || r.h?.length) abre.has(d.k) ? abre.delete(d.k) : abre.add(d.k);
    dMapa(d.k); mueve(b, late('1', '1.08', '.98', '1'), 380);
  },
  ajustar: () => { cam = null; dMapa(); }, zoom: d => { cam.z = num(cam.z * d.n, .3, 2.5); camara(true); },
  bolaMas: () => pedir('Nuevo mapa', 'Tema', '', x => { const id = nid(); set('mapas/' + id, { t: x, n: Date.now(), h: [] }); abre.add('r'); mapa = id; rs = ''; draw(); dMapa(id); }),
  mapaEd: () => pedir('Cambiar nombre', 'Tema', S.mapas[mapa].t, x => enMapa(m => m.t = x)),
  mapaX: () => { const p = 'mapas/' + mapa; mapa = null; rs = ''; cam = null; guardar({ [p]: null }, 'Mapa borrado.'); },
  ramaMas: d => pedir('Agregar a ' + rama(S.mapas[mapa], d.p).t, 'Una rama por línea', '', x => { enMapa(m => { const r = rama(m, d.p); delete r.d; r.h = [...r.h || [], ...x.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, h: [] }))]; }); const k = mapa + (d.p === '' ? '' : '/' + d.p); abre.add('r'); abre.add(k); dMapa(k); }, true),
  ramaEd: () => pedir('Cambiar nombre', 'Rama', rama(S.mapas[mapa], rs).t, x => enMapa(m => rama(m, rs).t = x)),
  ramaOk: () => { let si; enMapa(m => { const r = rama(m, rs); si = r.d = !r.d; }); const q = si && vivos.get(mapa + '/' + rs)?.b.getBoundingClientRect(); if (q) chispas(q.x + q.width / 2, q.y + q.height / 2); },
  ramaX: () => { const a = S.mapas[mapa], id = mapa, q = rs.split('.'), i = +q.pop(); rs = ''; for (const k of [...abre]) if (k.startsWith(id + '/')) abre.delete(k); enMapa(m => rama(m, q.join('.')).h.splice(i, 1)); avisar('Rama borrada.', () => { set('mapas/' + id, a); draw(); }); },
  // Notas
  notaVer: d => { fNota(); if (d.id) nota = d.id; view = 'notas'; draw(); scrollTo(0, 0); },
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
  if (x.type === 'checkbox' && x.checked && x.id !== 'fU') chispas(...(q => [q.x + 13, q.y + 13])(x.getBoundingClientRect()), '#1fe0ff');
  if (x.type === 'checkbox' && d.a) A[d.a](d, x);
  else if (d.top) dia(b => { b.top = [0, 1, 2].map(i => ({ t: '', d: false, ...b.top?.[i] })); if (x.type === 'checkbox') b.top[d.top].d = x.checked; else b.top[d.top].t = x.value.trim(); }, d.k);
  else if (d.ls) { const v = S.lista[d.ls]; if (v) set('lista/' + d.ls, { ...v, d: x.checked }); draw(); }
  else if (x.id === 'linea') dia(b => b.linea = x.value.trim(), d.k);
  else if (d.real) { if (x.value) otraHora(d.k, d.real, M(x.value), +d.dur); }
  else if (d.cfg) conf(b => { const v = num(Math.round(+x.value) || 1, 1, +x.max || 500); b[d.cfg] = d.cfg === 'libMeses' ? [1, 1, 2, 3, 4, 4, 6][v] : v; });
  else if (x.id === 'gO' || x.id === 'gC') { conf(b => b.gym = { ...PRIV.gym, ...b.gym, [x.id === 'gO' ? 'o' : 'c']: x.value.trim() }); if (otroGym().length) arreglaGym(); }
  else if (x.id === 'jarA') { memoria.pon('avisa', x.checked ? '1' : '0'); if (x.checked) hablar(['Entendido, señor. Le avisaré en voz alta.']); }
  else if (x.id === 'jarP') palmas(x.checked);
  else if (x.id === 'jarN') porNombre(x.checked);
  else if (x.id === 'jarV') { memoria.pon('voz', x.value === 'jarvis' ? '' : x.value); jarvis('hola'); }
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
const letras = t => `<b class="n lema" role="text" aria-label="${E(t)}">${[...t].map((c, i) => `<span class="letra" aria-hidden="true" style="animation-delay:${250 + i * 60}ms">${E(c)}</span>`).join('')}</b>`;
const llave = (w, k) => w.si ? 'Se abrió ' + (k === today() ? 'hoy' : 'ese día') + ' a las ' + T(w.h) + '.' : 'Se abre ' + (k === today() ? 'hoy' : 'el ' + F(k, { weekday: 'long', day: 'numeric' })) + ' a las ' + T(w.h) + (w.x ? ', con ' + w.x.t.trim() : '') + '.';
const tapada = w => w.si ? letras(w.t) : '<p class="lema" aria-label="Palabra cerrada">' + '•'.repeat(6) + '</p>';
const xy = (m, r) => { const a = m / 1440 * 2 * Math.PI - Math.PI / 2; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)].map(v => v.toFixed(1)); };
const arc = (s, e, r) => `M${xy(s, r)}A${r} ${r} 0 ${e - s > 720 ? 1 : 0} 1 ${xy(e, r)}`;
const diasDe = r => Math.max(0, Math.round((P(today()) - P(r.desde)) / 864e5));
const nada = t => `<p class="mut">${t}</p>`, pm = (a, v, n) => `<button class="red" data-a="${a}" data-n="${v}" aria-label="${n}">${v < 0 ? '−' : '+'}</button>`;
const icT = a => `<svg class="i ic"><use href="#i-${TIPOS[a] ? a : 'otro'}"/></svg>`;
let mira = null, miraK = null, tMira = 0;
// Pone el cielo, el sol o la luna y el paisaje de la hora m. El sol se pone y se convierte en luna.
function ponCielo(k, m) {
  const i = CIELO.findLastIndex(c => c[0] <= m), a = CIELO[i], b = CIELO[i + 1] || a, p = b === a ? 0 : (m - a[0]) / (b[0] - a[0]), caja = $('cielo'), n = escena(k, m);
  const noche = Math.max(tope((m - 1080) / 60), tope((360 - m) / 60)), dia = m >= 330 && m < 1110, q = dia ? (m - 330) / 780 : ((m + 330) % 1440) / 660, alto = 4 * q * (1 - q), s = $('astro').style;
  caja.style.background = `linear-gradient(${mezcla(a[1], b[1], p)},${mezcla(a[2], b[2], p)} 85%)`; caja.style.setProperty('--noche', noche);
  s.left = Math.max(0, (m - 240) / 12) + '%'; s.top = 41 - alto * 34 + 'px';
  s.setProperty('--c', mezcla(mezcla('#ff9a5c', '#fff0bf', tope(alto * 1.8)), '#eef4ff', noche)); s.setProperty('--b', 210 - noche * 142 + '%');
  if (caja.dataset.n !== n) {
    const [l, c, z, v = ''] = PAISAJES[n](), d = document.createElement('div'), capa = (h, t) => `<svg class="capa" style="--t:${t}s" viewBox="0 0 1200 200">${[0, 400, 800].map(x => `<g transform="translate(${x})">${h}</g>`).join('')}</svg>`, r = n === 'carretera' ? .35 : 1;
    d.className = 'esc'; d.innerHTML = capa(l, 170 * r) + capa(c, 100 * r) + capa(z, 58 * r) + v;
    const viejas = [...caja.querySelectorAll('.esc')]; caja.append(d); caja.dataset.n = n;
    const fin = () => viejas.forEach(e => e.remove()), an = viejas.length && mueve(d, [{ opacity: 0 }, { opacity: 1 }], 800, { easing: 'ease' });
    if (an) an.onfinish = fin; else fin();
  }
}
function dCielo(k, ahora) {
  if (miraK !== k) { mira = null; miraK = k; }
  const m = mira ?? ahora, h = $('hora'), o = $('oH'), x = enHora(k, m);
  ponCielo(k, m); h.value = m; h.setAttribute('aria-valuetext', T(m) + ', ' + (x ? x.t : 'libre'));
  o.hidden = mira === null; o.innerHTML = `<b>${T(m)}</b> ${E(x ? x.t : 'Libre')}`; o.style.left = Math.max(0, Math.min(100, (m - 240) / 12)) + '%'; o.style.translate = `-${Math.max(0, Math.min(100, (m - 240) / 12))}% 0`;
}
const dClima = k => { const c = climaDe(k); return `<p class="pal clima">${ic(c.ll >= 50 ? 'lluvia' : c.uv >= 8 ? 'sol' : 'nube')}<span><b>${Math.round(c.max)}° / ${Math.round(c.min)}°</b> ${E(consejoClima(k))}${c.real ? '' : ' <small>(lo normal en Lima)</small>'}</span></p>`; };
const horaBase = () => cur === today() ? nowM() : 600;
$('hora').addEventListener('input', e => { mira = +e.target.value; clearTimeout(tMira); dCielo(cur, horaBase()); });
const vuelveSol = () => { clearTimeout(tMira); tMira = setTimeout(() => { mira = null; dCielo(cur, horaBase()); }, 5000); };
$('hora').addEventListener('change', vuelveSol);
// Con el dedo, el sol no se mueve al desplazarse: hay que tocarlo o llevarlo hacia los lados.
arrastra($('orb').parentNode, '#orb', { va: e => { if (e.pointerType === 'mouse') return; const q = $('orb').getBoundingClientRect(); mira = num(Math.round((240 + (e.clientX - q.x) / q.width * 1200) / 5) * 5, 240, 1435); clearTimeout(tMira); dCielo(cur, horaBase()); }, fin: vuelveSol });

// ---------- Cómo estás: una carita que se arrastra. A los lados el ánimo, arriba y abajo la energía ----------
const ANIMO = ['Mal', 'Bajo', 'Bien', 'Muy bien', 'Genial'], ENERGIA = ['sin energía', 'con poca energía', 'con energía normal', 'con energía alta', 'a toda energía'];
const ESTRES = ['Nada', 'Poco', 'Medio', 'Alto', 'Mucho'], TENSO = ['#b0e6ae', '#cfe5ae', '#eee2ae', '#fbd5b0', '#f3bcc0'];
const PIEL = ['#8ea9de', '#9cc6f0', '#a6e4ea', '#dfe6a4', '#ffd873'];
function cara(a, e, w = 64) {
  const A = Math.round(a) || 3, N = Math.round(e) || 3, c = (A - 3) * 4.5, y = 41 - c * .35, ojo = [1.2, 2.6, 4.2, 5, 5.8][N - 1];
  return `<svg class="cara" viewBox="0 0 64 64" width="${w}" aria-hidden="true" style="--v:${4.4 - N * .7}s;--h:${-N * 1.1}px"><circle cx="32" cy="32" r="28" fill="${PIEL[A - 1]}"/><g fill="#0a2766"><ellipse cx="22" cy="27" rx="3.6" ry="${ojo}"/><ellipse cx="42" cy="27" rx="3.6" ry="${ojo}"/></g><path d="M20 ${y}Q32 ${y + c * 1.5} 44 ${y}${A === 5 ? 'Z' : ''}" fill="${A === 5 ? '#0a2766' : 'none'}" stroke="#0a2766" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>${A < 3 ? `<path d="M17 ${20 - A}l8 -${3 - A}M47 ${20 - A}l-8 -${3 - A}" stroke="#0a2766" stroke-width="2.6" stroke-linecap="round"/>` : ''}${A > 3 ? '<circle cx="14" cy="36" r="4" fill="#ff9d8a" opacity=".5"/><circle cx="50" cy="36" r="4" fill="#ff9d8a" opacity=".5"/>' : ''}</svg>`;
}
let llevo = null, ran = null; // ran: el tramo elegido; null es el de ahora
const tramoS = () => ran?.k === cur ? ran.s : cur === today() ? tramoDe(nowM()) : Math.max(...Object.keys(S.days[cur]?.cs || {}).map(Number).filter(Boolean), 6), horasT = s => s * 2 + ' a ' + (s * 2 + 2) + ' h';
const frase = (a, e) => a || e ? [a && ANIMO[Math.round(a) - 1], e && ENERGIA[Math.round(e) - 1]].filter(Boolean).join(', ') : 'Toca o arrastra la carita';
const pondCara = (a, e) => { const b = $('mCara'); b.style.left = 10 + ((a || 3) - 1) * 20 + '%'; b.style.top = 84 - ((e || 3) - 1) * 17 + '%'; b.innerHTML = cara(a, e); $('mTxt').textContent = frase(a, e); $('mPad').style.setProperty('--p', PIEL[Math.round(a || 3) - 1]); };
function dAnimo(day) {
  if (llevo) return;
  const s = tramoS(), c = day.cs?.[s], a = c?.a || 0, e = c?.e || 0, S7 = [...Array(7)].map((_, i) => add(cur, i - 6)), fin = cur < today() ? 11 : cur > today() ? 0 : tramoDe(nowM());
  if (!$('mPad')) $('cAnimo').innerHTML = tit('pulso', 'Cómo estás') + '<div class="fila linea1"><b id="mTxt" aria-live="polite"></b><small id="mHora" class="fin"></small></div><div id="mPad"><span>Más energía</span><span>Menos energía</span><span>Mal</span><span>Genial</span><div id="mCara"></div></div><div class="solo"><label>Ánimo<input type="range" id="mAn" min="1" max="5"></label><label>Energía<input type="range" id="mEn" min="1" max="5"></label></div><div id="mEst"></div><div id="mTr" role="group" aria-label="Tu día, cada dos horas"></div><div id="mDia"></div><div id="mSem"></div>';
  $('mAn').value = a || 3; $('mEn').value = e || 3; $('mAn').setAttribute('aria-valuetext', a ? ANIMO[a - 1] : 'sin marcar'); $('mEn').setAttribute('aria-valuetext', e ? ENERGIA[e - 1] : 'sin marcar');
  $('mPad').classList.toggle('vacio', !a && !e); pondCara(a, e);
  $('mHora').textContent = (cur === today() && s === fin ? 'Ahora, ' : '') + horasT(s);
  pinta('mEst', `<b>Estrés${c?.t ? ': ' + ESTRES[c.t - 1].toLowerCase() : ''}</b><div class="tens" role="group" aria-label="Tu estrés de ${horasT(s)}">${ESTRES.map((x, i) => `<button data-a="tension" data-n="${i + 1}" aria-pressed="${c?.t === i + 1}" style="--c:${TENSO[i]}"><i></i>${x}</button>`).join('')}</div>`);
  pinta('mTr', [...Array(10)].map((_, i) => { const n = i + 2, t = day.cs?.[n]; return `<button data-a="tramo" data-n="${n}" ${n > fin ? 'disabled' : ''} aria-pressed="${n === s}" aria-label="${horasT(n)}: ${t ? [t.a || t.e ? frase(t.a, t.e) : '', t.t ? 'estrés ' + ESTRES[t.t - 1].toLowerCase() : ''].filter(Boolean).join(', ') : 'sin marcar'}"><span>${t?.t ? `<u style="height:${t.t * 20}%;background:${TENSO[t.t - 1]}"></u>` : ''}</span><em>${t?.a || t?.e ? cara(t.a, t.e, 24) : '<i></i>'}</em>${n * 2}</button>`; }).join(''));
  const nM = Object.keys(day.cs || {}).filter(x => x !== 'd').length, pr = (v, N) => v ? N[Math.round(v) - 1].toLowerCase() : null;
  pinta('mDia', (nM ? `<p>Promedio de ${nM === 1 ? 'tu marca' : 'tus ' + nM + ' marcas'}: ${[pr(day.animo, ANIMO) && 'ánimo ' + pr(day.animo, ANIMO), pr(day.energia, ENERGIA), pr(day.tension, ESTRES) && 'estrés ' + pr(day.tension, ESTRES)].filter(Boolean).join(', ')}.</p>` : nada('Marca cómo te sientes cuando quieras. Solo cuenta lo que tú marques.')) + (cur === today() ? `<div class="fila"><button data-a="respira">Respirar 1 minuto</button></div>${day.resp ? `<small>Hoy respiraste ${day.resp} ${day.resp === 1 ? 'vez' : 'veces'}.</small>` : ''}` : ''));
  pinta('mSem', S7.map(k => { const d = S.days[k] || {}; return `<button data-a="dia" data-k="${k}" aria-label="${E(F(k))}: ${E(d.animo || d.energia ? frase(d.animo, d.energia) : 'sin marcar')}" class="${k === cur ? 'hoy' : ''}">${d.animo || d.energia ? cara(d.animo, d.energia, 26) : '<i></i>'}${L7[wd(k)]}</button>`; }).join(''));
}
{
  const caja = $('cAnimo'), donde = e => { const q = $('mPad').getBoundingClientRect(), f = v => num(Math.round(v), 1, 5); return [f(1 + ((e.clientX - q.x) / q.width - .1) / .2), f(1 + (.84 - (e.clientY - q.y) / q.height) / .17)]; };
  const sigue = e => { const [a, b] = donde(e); llevo ||= []; if (a !== llevo[0] || b !== llevo[1]) { llevo = [a, b]; $('mPad').classList.remove('vacio'); pondCara(a, b); } };
  arrastra(caja, '#mPad', { va: sigue, no: () => { llevo = null; draw(); }, fin: () => { if (!llevo) return; const [a, b] = llevo; llevo = null; dia(d => marca(d, tramoS(), { a, e: b }), cur); mueve($('mCara').firstElementChild, late('1', '1.25', '.92', '1'), 420); } });
  caja.addEventListener('change', e => { const c = { mAn: 'a', mEn: 'e' }[e.target.id]; if (c) dia(d => marca(d, tramoS(), { [c]: +e.target.value }), cur); });
}

const reloj = m => T((m + 1440) % 1440);
const desvio = d => Math.round((P(d) - P(today())) / 864e5);
const EST = { 1: ['si', '✓', 'cumplido'], 0: ['no', '×', 'no cumplido'] };
function dHoy() {
  const hoy = cur === today(), L = plan(cur), day = S.days[cur] || {}, n = nowM(), act = hoy ? L.filter(x => x.s <= n && n < x.e).pop() : null, sig1 = hoy ? L.find(x => x.s > n) : L[0], g = cfg(), ES = L.map(x => estado(cur, x));
  const sab = ES.filter(e => e.v !== null), va = sab.length ? Math.round(sab.reduce((a, e) => a + e.v, 0) / sab.length * 100) : null, d = P(cur), cum = fechas(cur).map(f => f.t).join(', '), Du = cur <= today() ? dudas(cur) : [];
  const lib = gaps(L, Math.max(360, hoy ? n : 0), 1320).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0], an = desvio(cur), X = m => Math.max(0, (m - 240) / 12);
  const td = tipoDia(cur), pal = palabra(cur);
  pinta('hero', `<div class="alto"><h1>${d.getDate()} ${E(d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '').slice(0, 3))}</h1>
   <svg id="ring" viewBox="0 0 120 120" role="img" aria-label="${va === null ? 'Sin datos de cumplimiento' : va + '% cumplido'}"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff33" stroke-width="11"/>${va ? `<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${va * 3.1416} 400" transform="rotate(-90 60 60)"/>` : ''}<text class="n" x="60" y="66" text-anchor="middle" font-size="34" fill="#fff">${va === null ? '–' : va}${va === null ? '' : '<tspan font-size="18">%</tspan>'}</text><text x="60" y="83" text-anchor="middle" font-size="12" fill="#e6f0ff">${va === null ? 'por medir' : 'cumplido'}</text></svg></div>
   <p class="diaL">${E(F(cur, { weekday: 'long' }).replace(/^./, c => c.toUpperCase()))}${an ? ', ' + (an === 1 ? 'mañana' : an === -1 ? 'ayer' : an > 0 ? 'en ' + an + ' días' : 'hace ' + -an + ' días') : ''}${cum ? '. <b>' + E(cum) + '</b>' : ''}</p>${pal ? `<p class="pal">${ic(pal.si ? 'abierto' : 'candado')}<span>${pal.si ? 'Palabra del día' : 'Tu palabra se abre a las'}</span> <b class="n">${pal.si ? E(pal.t) : T(pal.h)}</b></p>` : ''}${cur >= today() ? dClima(cur) : ''}<div class="fila cielo">${td ? `<button class="chip tipo" data-a="tipo" data-k="${cur}" aria-label="${nomTipo(td)}. Cambiar">${icT(td.ofi ? 'ruta' : 'casa')}${nomTipo(td)}</button>` : ''}${hoy && n >= 240 && !day.cs?.[tramoDe(n)] ? '<button class="chip tipo" data-a="como">¿Cómo estás?</button>' : ''}${!td && cur > today() && [0, 6].includes(wd(cur)) && deOutlook(cur) && !conSalida(cur) ? `<button class="chip tipo" data-a="sale">${icT('salida')}Planear ${E(nom('salida'))}</button>` : ''}</div>
   <div class="ahorita">${hoy ? `<div style="--c:${act ? cx(act) : '#fff'}"><small>Ahora</small><b>${E(act ? act.t : 'Libre')}</b><span>${act ? 'hasta las ' + T(act.e) + ', quedan ' + H(act.e - n) : sig1 ? 'por ' + H(sig1.s - n) : 'hasta mañana'}</span></div>` : ''}
   <div style="--c:${sig1 ? cx(sig1) : '#fff'}"><small>${hoy ? 'Después' : 'Empieza con'}</small><b>${E(sig1 ? sig1.t : hoy ? 'Nada más hoy' : 'Día libre')}</b><span>${sig1 ? 'a las ' + T(sig1.s) : ''}</span></div>
   <div style="--c:#fff"><small>Tu mejor espacio</small><b>${lib ? H(lib[1] - lib[0]) : 'Ninguno'}</b><span>${lib ? T(lib[0]) + ' a ' + T(lib[1]) : 'el día está completo'}</span></div></div>`);
  pinta('tira', `<div class="tira" role="img" aria-label="Tu día de 4 a 24 horas">${L.filter(x => x.e > 240).map(x => `<i title="${E(x.t)}, ${T(x.s)}" style="left:${X(x.s)}%;width:${Math.max(.6, X(x.e) - X(x.s) - .25)}%;background:${cx(x)}${hoy && x.e <= n ? ';opacity:.35' : ''}"></i>`).join('')}${hoy && n > 240 ? `<u style="left:${X(n)}%"></u>` : ''}</div><div class="horas"><span>4</span><span>8</span><span>12</span><span>16</span><span>20</span><span>24</span></div>`);
  dCielo(cur, horaBase());
  pinta('heroP', `<button class="red" data-a="paso" data-n="-1" aria-label="Día anterior">←</button><button data-a="hoy">Hoy</button><button class="red" data-a="paso" data-n="1" aria-label="Día siguiente">→</button>${Du.length ? `<button class="go fin" data-a="cierre" data-k="${cur}">Confirmar ${Du.length}</button>` : ''}`);
  pinta('cTop', tit('tres', 'Tres prioridades') + [0, 1, 2].map(i => { const x = day.top?.[i] || {}; return `<div class="li"><input type="checkbox" data-top="${i}" data-k="${cur}" aria-label="Prioridad ${i + 1} lista" ${x.d ? 'checked' : ''}><input id="t${i}" data-top="${i}" data-k="${cur}" maxlength="90" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Después', 'Si alcanza'][i]}" value="${E(x.t)}"></div>`; }).join(''));
  const hoyD = today();
  pinta('cAgenda', tit('semana', 'Agenda', sab.length ? ES.filter(e => e.v === 1).length + ' de ' + L.length : '') + '<div>' + (L.map((x, i) => { const at = `data-k="${cur}" data-id="${E(x.id)}" data-s="${x.s}"`, e = ES[i], z = EST[e.v] || (e.duda ? ['duda', '?', 'por confirmar'] : ['', '', 'sin marcar']); return `<div class="ev ${x === act ? 'ahora' : ''}${paso(cur, x) ? ' pas' : ''} ${z[0]}" style="--c:${cx(x)}"><button class="est ${z[0]}" data-a="est" ${at} aria-label="${E(x.t)}: ${z[2]}">${z[1]}</button><i>${T(x.s)} a ${T(x.e)}</i><button class="tx" data-a="ev" ${at}>${icT(x.a)}${E(x.t)}</button><span class="tag">${x === act ? 'ahora' : e.por === 'auto' ? 'auto' : x.mv ? 'movido' : ''}</span></div>`; }).join('') || nada('Nada agendado.')) + '</div>'
    + hiceDe(cur).map((x, i) => `<div class="obj" style="--c:${col(x.a)}"><b>${E(nom(x.a))}, ${T(x.s)} a ${T(x.e)}</b><small>Lo que hiciste de verdad.</small><button data-a="hiceX" data-n="${i}">Quitar</button></div>`).join('')
    + (oc => oc ? `<div class="obj" style="--c:${col(oc.a)}"><b>Parece que hiciste ${E(nom(oc.a))}, ${T(oc.s)} a ${T(oc.e)}</b><small>${oc.x.length ? 'Tu horario decía ' + E(oc.x.map(x => x.t.trim()).join(' y ')) + '.' : 'No estaba en tu horario.'}</small><div class="fila"><button class="go" data-a="hice" data-s="${oc.s}" data-e="${oc.e}">Anotarlo</button><button data-a="hiceNo" data-s="${oc.s}">No</button></div></div>` : '')(cur <= hoyD ? otraCosa(cur) : null)
    + (cur <= hoyD ? `<div class="fila"><button data-a="hice">${cur === hoyD ? 'Estoy en otra cosa' : 'Hice otra cosa'}</button></div>` : ''));
  const Q = Object.entries(S.lista).sort((a, b) => !!a[1].d - !!b[1].d || a[1].n - b[1].n), hace = x => { const n = Math.floor((Date.now() - x.n) / 864e5); return x.n > 1e12 && n > 0 ? 'hace ' + cuantos(n, 'día', 'días') : ''; };
  const pri = Q.find(x => !x[1].d), cabe = pri && sugerencias(pri[1].t, pri[1].dur || 30, today(), 14).find(g => !g.x);
  pinta('cLista', (Q.length ? `<div class="fila"><b>Sin fecha</b><small class="fin">${cuantos(Q.filter(x => !x[1].d).length, 'pendiente', 'pendientes')}</small></div>` : nada('¿No sabes cuándo? Escribe "dentista, no sé cuándo" y queda aquí, sin fecha.')) + Q.map(([id, x]) => `<div class="li"><input type="checkbox" data-ls="${E(id)}" aria-label="${E(x.t)}, hecho" ${x.d ? 'checked' : ''}><span style="${x.d ? 'text-decoration:line-through;opacity:.6' : ''}">${E(x.t)}${x.d ? '' : `<small style="display:block">${pri[0] === id && cabe ? 'Cabe el ' + E(F(cabe.k, { weekday: 'long', day: 'numeric' })) + ', ' + T(cabe.s) : hace(x)}</small>`}</span>${x.d ? '' : `<button class="chip" data-a="lsVer" data-id="${E(id)}">Buscar espacio</button>`}<button class="red" data-a="lsDel" data-id="${E(id)}" aria-label="Borrar ${E(x.t)}">×</button></div>`).join('')
    + (Nq => Nq.length ? `<div class="fila"><b>Notas</b><button class="chip fin" data-a="notaVer">Ver ${Nq.length === 1 ? 'la nota' : 'las ' + Nq.length}</button></div>` + Nq.slice(0, 3).map(([id, x]) => `<button class="nt" data-a="notaVer" data-id="${E(id)}">${E(x.t || x.x.slice(0, 60) || 'Sin título')}</button>`).join('') : '')(Object.entries(S.notas).sort((a, b) => b[1].n - a[1].n)));
  const Rp = pendientesDe(2);
  pinta('cRecu', tit('vuelve', 'Por recuperar', Rp.length ? 'sin tocar tu horario' : '') + (Rp.map(({ k, x, g }) => { const c = `data-k="${k}" data-c="${E(x.id + x.s)}"`; return `<div class="rec" style="--c:${col(x.a)}"><div><b>${E(x.t)}</b><small>${E(k === today() ? 'Hoy' : F(k, { weekday: 'long' }))} no se cumplió (${H(x.e - x.s)})</small></div><p>${g ? `Cabe ${g.e - g.s < x.e - x.s ? H(g.e - g.s) + ' ' : ''}el <b>${E(F(g.k, { weekday: 'long', day: 'numeric' }))}, ${T(g.s)} a ${T(g.e)}</b>` : 'No hay espacio en los próximos 7 días.'}</p><div class="fila">${g ? `<button class="go" data-a="recu" ${c}>Ponerlo ahí</button>` : ''}<button data-a="recuVer" ${c}>Otra hora</button><button data-a="recuNo" ${c}>Dejarlo pasar</button></div></div>`; }).join('') || nada('Vas al día. Si no cumples algo importante, aquí te propongo cuándo recuperarlo.')));
  const S7 = [...Array(7)].map((_, i) => add(cur, i - 6)), z = noche(cur), W = sueno(7, cur), man = add(cur, 1), I = cur >= today() ? ideal(man) : null, ok = S.days[man]?.si, ju = z && juzga(z.h, z.a);
  pinta('cSueno', tit('luna', 'Sueño', W.prom ? 'promedio ' + H(Math.round(W.prom * 60)) : '') + `<div class="fila"><b class="n g">${z ? H(Math.round(z.h * 60)) : '–'}</b>${ju ? `<span class="juz ${ju[0]} fin">${ju[1]}</span>` : ''}</div>`
    + (z?.a !== undefined ? `<p>${reloj(z.a)} a ${reloj(z.b)}<small> ${{ tú: 'confirmado por ti', calendario: 'calculado con tu calendario', pantalla: 'calculado con tu calendario y tus pantallas' }[z.por]}</small></p>` : '')
    + `<div class="fila">${z && z.por !== 'tú' ? `<button class="go" data-a="suenoSi" data-k="${cur}">Es correcto</button>` : ''}<button data-a="suenoEd" data-k="${cur}">${z ? 'Corregir' : 'Anotar'}</button></div><div class="bars">${W.L.map(({ k, n }) => `<span class="${k === cur ? 'hoy' : ''}"><i class="${n ? juzga(n.h, n.a)[0] : ''}" style="height:${n ? Math.min(100, n.h * 10) : 0}%"></i>${L7[wd(k)]}</span>`).join('')}</div>`
    + (I ? `<div class="obj" style="--c:${col('aseo')}"><b>${cur === today() ? 'Esta noche' : 'Esa noche'}, a las ${reloj(I.a)}</b><small>Así duermes ${H(I.h * 60)} y te levantas a las ${T(I.b)}.${I.tarde ? ` Tu calendario termina a las ${reloj(I.tarde.a)}: con eso dormirías ${H(Math.round(I.tarde.h * 60))}.` : ''}</small>${ok ? '<small>✓ Meta aceptada.</small>' : `<button data-a="suenoId" data-k="${man}">Aceptar esta meta</button>`}</div>` : ''));
  const q = fQueda(), tot = foco ? foco.tot : q, seg = Math.ceil(q / 1000);
  pinta('cFoco', tit('foco', 'Foco', day.foco ? H(day.foco) + ' hoy' : '') + `<div class="fila" style="flex-wrap:nowrap"><svg viewBox="0 0 80 80" width="84" style="flex:none"><circle cx="40" cy="40" r="34" fill="none" stroke="#8dbcff40" stroke-width="7"/><circle cx="40" cy="40" r="34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(foco ? q / tot : 1) * 213.6} 300" transform="rotate(-90 40 40)"/><text class="n" id="fT0" x="40" y="47" text-anchor="middle" font-size="22" fill="#fff">${(seg / 60 | 0) + ':' + String(seg % 60).padStart(2, '0')}</text></svg><div style="flex:1;display:grid;gap:6px">${foco ? '' : `<button data-a="fMin" data-n="5" aria-label="Cinco minutos más" style="padding:0;min-height:38px">+5</button><button data-a="fMin" data-n="-5" aria-label="Cinco minutos menos" style="padding:0;min-height:38px">−5</button>`}</div></div><div class="fila"><button class="go" style="flex:1;padding-inline:4px" data-a="fIr">${!foco ? 'Empezar' : foco.queda ? 'Seguir' : 'Pausa'}</button>${foco ? '<button data-a="fFin" style="flex:1;padding-inline:4px">Listo</button>' : ''}</div>`);
  const Hb = habs(cur);
  pinta('cHabitos', tit('tres', 'Hábitos', Hb.length ? Hb.filter(([i, h]) => hecho(i, h, cur)).length + ' de ' + Hb.length : '') + '<div>' + (Hb.map(([id, h]) => `<div class="li"><input type="checkbox" data-a="hab" data-id="${E(id)}" aria-label="${E(h.t)}" ${hecho(id, h, cur) ? 'checked' : ''}><span>${E(h.t)}</span><span class="pts" title="Últimos 7 días">${S7.map(k => `<i class="${hecho(id, h, k) ? 's' : h.days.includes(wd(k)) ? '' : 'x'}"></i>`).join('')}</span><small title="Racha">${racha(id, h)}</small></div>`).join('') || nada('Hoy no toca ninguno: día de descanso.')) + '</div>');
  const lc = lectura(), lm = lectura(cur < today() ? today() : cur).ritmo || 1, le = day.leo || 0, fL = E(F(lc.fin, { day: 'numeric', month: 'long' }));
  pinta('cLectura', tit('libro', 'Lectura', lc.faltan === null ? '' : lc.leidas + ' de ' + g.libroPag + ' páginas') + `<button data-a="libro" style="text-align:left;border-style:dashed">${E(g.libro || 'Elige tu libro')}</button><b class="n g">${le}<small> / ${lm} páginas ${hoy ? 'hoy' : 'ese día'}</small></b><div class="prog"><i style="width:${Math.min(100, le / lm * 100)}%"></i></div><div class="dial">${[-5, -1, 1, 5, 10].map(n => `<button data-a="leo" data-n="${n}">${n > 0 ? '+' + n : '−' + -n}</button>`).join('')}</div>`);
  const en = entrenos(cur), mE = Math.max(en.meta, en.si), esta = lunes(cur) === lunes(today()), fal = en.meta - en.si;
  pinta('cObj', tit('tres', 'Tus objetivos') + `<div class="obj" style="--c:${col('salud')}"><b>Entrenar ${en.meta} veces por semana</b><div class="pesas" role="img" aria-label="${en.si} de ${en.meta}">${[...Array(mE)].map((_, i) => `<span class="${i < en.si ? 's' : ''}">${icT('salud')}</span>`).join('')}<b class="n">${en.si}/${en.meta}</b></div><small>${fal <= 0 ? '¡Meta cumplida!' : (en.va ? 'Te quedan ' + en.va + ' en el calendario. ' : '') + (en.duda ? en.duda + ' por confirmar. ' : '') + (en.si + en.va + en.duda >= en.meta ? 'Vas bien.' : en.g ? 'Con lo agendado no alcanza.' : en.fin < today() ? 'Esa semana faltaron ' + fal + '.' : 'Esta semana ya no alcanza.')}</small>${en.g ? `<button class="go" ${en.g.tipo ? 'data-a="tipo" data-n="1"' : `data-a="entrena" data-s="${en.g.s}"`} data-k="${en.g.k}">Entrenar el ${E(F(en.g.k, { weekday: 'long' }))}${en.g.tipo ? '' : ', ' + T(en.g.s)}</button>` : ''}${en.r ? `<small>Son ${en.r.lar} días seguidos. Si descansas el ${E(F(en.r.k, { weekday: 'long' }))}, te quedan ${en.r.quedan} entrenos.</small><button data-a="tipo" data-n="0" data-k="${en.r.k}">Descansar el ${E(F(en.r.k, { weekday: 'long' }))}</button>` : ''}</div>
   <div class="obj" style="--c:${col('proyectos')}"><b>Un libro cada ${g.libMeses === 1 ? 'mes' : (g.libMeses || 2) + ' meses'}</b><div class="prog"><i style="background:var(--c);width:${lc.faltan === null ? lc.listo ? 100 : 0 : Math.min(100, lc.leidas / g.libroPag * 100)}%"></i></div><small>${lc.n} de ${lc.de} libros en 2027. ${lc.listo ? 'El de este periodo ya está.' : lc.faltan === null ? `<button class="chip" data-a="libro">${g.libro ? 'Agregar sus páginas' : 'Elegir libro'}</button> para el ${fL}.` : lc.faltan ? `Faltan ${lc.faltan} páginas para el ${fL}: ${lc.ritmo} por día.` : 'Llegaste a la última página. <button class="chip" data-a="libro">Marcar terminado</button>'}</small></div>`);
  dAnimo(day);
  pinta('cRachas', tit('fuego', 'Rachas', 'días sin') + '<div>' + (g.rachas || []).map(r => { const n = diasDe(r), sg = [7, 14, 30, 60, 90, 180, 365].find(x => x > n) || n + 365; return `<div class="li" style="flex-wrap:wrap;padding-block:6px"><b class="n g" style="flex:none;min-width:48px">${n}</b><span><b>${E(r.t)}</b><small style="display:block">Faltan ${sg - n} para ${sg}${r.mejor ? ' · mejor ' + Math.max(r.mejor, n) : ''}</small><div class="prog"><i style="width:${n / sg * 100}%"></i></div></span><button data-a="rachaNo" data-id="${E(r.id)}">Fallé</button><button class="red" data-a="rachaX" data-id="${E(r.id)}" aria-label="Borrar racha">×</button></div>`; }).join('') + '</div>' + ((g.rachas || []).length ? '' : nada('Algo que quieras dejar: aquí cuentas los días seguidos.')) + '<button class="chip" data-a="rachaMas">Agregar racha</button>');
  const ant = Object.entries(S.days).filter(([k, x]) => x.linea && k < cur).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 3);
  pinta('cLinea', tit('notas', 'Una línea al día') + `<textarea id="linea" rows="2" maxlength="280" data-k="${cur}" aria-label="Una línea sobre tu día" placeholder="¿Qué vale la pena recordar de hoy?">${E(day.linea)}</textarea>` + ant.map(([k, x]) => `<p class="mut"><b>${E(F(k, { weekday: 'short', day: 'numeric', month: 'short' }))}</b> ${E(x.linea)}</p>`).join(''));
  const mt = (g.metas || []).find(m => !m.d), falta = Math.round((P('2027-01-01') - P(today())) / 864e5);
  pinta('cPalabra', tit(pal?.si ? 'abierto' : 'candado', 'Palabra del día', falta > 0 ? 'faltan ' + falta + ' días' : '') + (pal ? tapada(pal) + `<p>${E(pal.por)}</p><p class="mut">${E(llave(pal, cur))}</p>` : nada('Aparece cuando tu calendario tenga algo ese día.')) + `${mt ? `<label class="fila"><input type="checkbox" data-a="meta" data-id="${E(mt.id)}">${E(mt.t)}</label>` : ''}<div class="fila" style="margin-top:auto"><button data-a="ver" data-v="anio">Ver mi 2027</button></div>`);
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
// En el celular entran 3 días completos, sin cortarse. Los otros se eligen en la franja o deslizando.
const movil = matchMedia('(max-width:759px)');
const aLaVista = D => { if (!movil.matches) return D; const i = num(D.indexOf(cur) - 1, 0, 4); return D.slice(i, i + 3); };
function dSemana() {
  const D = dSemana7(), Vi = aLaVista(D), ar = {}, hoy = today(), n = nowM(), f = k => E(F(k, { day: 'numeric', month: 'short' }).replace('.', ''));
  pinta('cSem', `<h1 class="tsem">${f(D[0])} al ${f(D[6])}</h1>${trae ? `<small class="eo leyendo">Trayendo tus eventos${trae.de ? ': ' + trae.n + ' de ' + trae.de + ' semanas' : ''}</small>` : ''}<span class="fila fin"><button class="red" data-a="paso" data-u="sem" data-n="-1" aria-label="Semana anterior">←</button><button data-a="hoy">Esta semana</button><button class="red" data-a="paso" data-u="sem" data-n="1" aria-label="Semana siguiente">→</button></span>`);
  pinta('wkD', movil.matches ? D.map(k => { const t = tipoDia(k); return `<button data-a="verDia" data-k="${k}" class="${Vi.includes(k) ? 'v' : ''} ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" aria-pressed="${k === cur}" aria-label="${E(F(k, { weekday: 'long', day: 'numeric' }))}${t ? ', ' + nomTipo(t).toLowerCase() : ''}">${L7[wd(k)]}<b class="n">${P(k).getDate()}</b><span>${t?.ofi ? icT('ruta') : ''}${vaEnt(k) ? icT('salud') : ''}</span></button>`; }).join('') : '');
  $('wk').style.setProperty('--n', Vi.length);
  pinta('wk', '<span></span>' + Vi.map(k => `<button class="hd ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-a="dia" data-k="${k}">${F(k, { weekday: 'short' })}<b class="n">${P(k).getDate()}</b>${fechas(k).map(f => `<em>${E(f.t.replace(/^Cumple(años)? (de |del )?/, 'Cumple: ').replace('Feriado: ', ''))}</em>`).join('')}</button>`).join('')
    + '<span></span>' + Vi.map(k => { const t = tipoDia(k); return t ? `<button class="tp ${k === hoy ? 't' : ''}" data-a="tipo" data-k="${k}" aria-label="${F(k, { weekday: 'long' })}: ${nomTipo(t)}. Cambiar">${icT(t.ofi ? 'ruta' : 'casa')}${t.ofi ? 'Oficina' : 'Casa'}${t.ent ? icT('salud') : ''}</button>` : `<span class="tp ${k === hoy ? 't' : ''}"></span>`; }).join('')
    + '<div class="hr">' + [...Array(10)].map((_, i) => `<span style="top:${i * 120 * esc}px">${4 + i * 2}</span>`).join('') + '</div>'
    + D.map(k => { for (const x of hiceDe(k)) (ar[x.a] ||= { p: 0, h: 0, d: 0 }).h += x.e - x.s; const c = `<div class="col ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-k="${k}">` + carriles(plan(k)).map(x => { const q = ar[x.a] ||= { p: 0, h: 0, d: 0 }, re = realidad(k, x); q.p += x.e - x.s; const h = Math.max(16, (x.e - Math.max(HI, x.s)) * esc - 2); const e = estado(k, x); if (e.v === 1) q.h += re ? re.e - re.s : x.e - x.s; else if (e.v === 0 && re) q.h += re.e - re.s; else if (e.duda) q.d += x.e - x.s; return (re && re.e > HI ? `<i class="real" title="Real: ${E(x.t)}, ${T(re.s)} a ${T(re.e)}" style="--c:${col(x.a)};top:${px(re.s)}px;height:${Math.max(6, (re.e - Math.max(HI, re.s)) * esc)}px"></i>` : '') + `<button class="bk ${e.v === 1 ? 'ok' : e.v === 0 ? 'mal' : ''}${h < 30 ? ' min' : ''}${paso(k, x) ? ' pas' : ''}${x.f ? ' lib' : ''}${filtro && filtro !== x.a ? ' apaga' : ''}${k === hoy && x.s <= n && n < x.e ? ' va' : ''}" style="--c:${cx(x)};--b:${bx(x)};top:${px(x.s)}px;height:${h}px;left:calc(${x.c / x.n * 100}% + 2px);width:calc(${100 / x.n}% - 4px)" data-k="${k}" data-id="${E(x.id)}" data-s="${x.s}" aria-label="${E(x.t)}, ${T(x.s)} a ${T(x.e)}"><b>${x.n < 2 ? icT(x.a) : ''}${e.v === 1 ? '✓ ' : e.v === 0 ? '× ' : ''}${E(x.t)}</b>${h > 38 ? `<span>${T(x.s)}</span>` : ''}${x.l && h > 90 && x.n < 2 ? `<span class="lug">${E(x.l)}</span>` : ''}</button>`; }).join('') + (k === hoy && n >= HI ? `<div class="ya" style="top:${px(n)}px"></div>` : '') + '</div>'; return Vi.includes(k) ? c : ''; }).join(''));
  const mx = Math.max(1, ...Object.values(ar).map(q => Math.max(q.p, q.h))), hs = m => (m / 60).toFixed(1).replace('.0', ''), dd = Object.values(ar).reduce((a, q) => a + q.d, 0);
  const W4 = [21, 14, 7, 0].map(n => { const l = add(lunes(cur), -n), L = [...Array(7)].flatMap((_, i) => { const k = add(l, i); return k > hoy ? [] : plan(k).map(x => estado(k, x).v).filter(v => v !== null); }); return { l, v: L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null }; });
  pinta('cArea', tit('pulso', 'Plan y realidad', 'hecho de lo planeado') + (Object.entries(ar).sort((a, b) => b[1].p - a[1].p).map(([a, q]) => `<button class="bar" data-a="filtra" data-c="${a}" aria-pressed="${filtro === a}" style="--c:${col(a)}"><span>${icT(a)}${E(nom(a))}</span><div class="pista" style="width:${q.p / mx * 100}%"><u style="width:${Math.min(100, q.h / q.p * 100)}%"></u></div><b>${hs(q.h)} de ${hs(q.p)} h</b></button>`).join('') || nada('Semana libre.')) + nada('Toca una categoría para resaltarla en la semana.')
    + (dd ? nada(hs(dd) + ' h por confirmar en los cierres del día.') : '') + `<p><b>Cumplimiento por semana</b></p><div class="bars alt">${W4.map(w => `<span class="${w.l === lunes(hoy) ? 'hoy' : ''}">${w.v === null ? '–' : w.v + '%'}<i style="height:${(w.v || 0) * .7}%"></i>${f(w.l)}</span>`).join('')}</div>`);
  const Co = correcciones(), Gy = otroGym();
  pinta('cCorr', tit('rayo', 'Correcciones sugeridas', Co.length ? 'según tus últimas 4 semanas' : '') + (Gy.length ? `<div class="rec" style="--c:${col('salud')}"><div><b>Gimnasio de tus entrenos</b><small>${Gy.length === 1 ? 'Uno no coincide' : Gy.length + ' no coinciden'} con el que elegiste</small></div><div class="fila"><button class="go" data-a="gym">Ver y corregir</button></div></div>` : '') + (Co.map(c => `<div class="rec" style="--c:${col(c.a)}"><div><b>${E(c.t)}: ${T(c.s0)} a ${T(c.s0 + c.d0)}</b><small>${E(c.por)}</small></div><p>Pasarlo a <b>${T(c.s)} a ${T(c.s + c.d)}</b>, en ${c.F.length} ${c.F.length === 1 ? 'fecha' : 'fechas'} de las próximas 4 semanas${c.salta ? '. ' + (c.salta === 1 ? 'Una queda igual porque ese día está ocupado' : c.salta + ' quedan igual porque esos días están ocupados') : ''}.</p><div class="fila"><button class="go" data-a="corr" data-c="${E(c.c)}">Corregir</button><button data-a="corrNo" data-c="${E(c.c)}">Dejar como está</button></div></div>`).join('')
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
  let tq = null; // deslizar con el dedo pasa a los días siguientes
  $('wkS').addEventListener('touchstart', e => { tq = movil.matches && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  $('wkS').addEventListener('touchend', e => {
    if (!tq || arr?.va || solto) return tq = null;
    const x = e.changedTouches[0].clientX - tq[0], y = e.changedTouches[0].clientY - tq[1]; tq = null;
    if (Math.abs(x) < 56 || Math.abs(x) < Math.abs(y) * 1.6) return;
    const D = dSemana7(), i = D.indexOf(aLaVista(D)[1]), n = x < 0 ? 1 : -1;
    A.verDia({ k: n > 0 ? i >= 5 ? add(D[6], 1) : D[Math.min(5, i + 3)] : i <= 1 ? add(D[0], -1) : D[Math.max(1, i - 3)] });
  }, { passive: true });
  movil.addEventListener('change', () => draw());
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
    if (x) cambiarFecha(a.k, x, { k: a.k2, s: a.s2, e: a.s2 + a.dur });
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
  return `<div class="li">${icT('salud')}<span>Entrenar ${W[0]?.meta || cfg().entMeta || 4} veces por semana</span><b class="n">${cum} de ${W.length}<small> semanas</small></b></div><div class="li">${ic('libro')}<span>Leer ${l.de} libros</span><b class="n">${l.n} de ${l.de}</b></div>` + Object.entries(S.mapas).filter(([, m]) => !['salud', 'libros'].includes(m.u) && m.h?.length).sort((a, b) => a[1].n - b[1].n).map(([id, m]) => { const [a, b] = pasos(m); return `<button class="li meta" data-a="abrir" data-id="${E(id)}">${icM(m)}<span>${E(m.t)}<i class="prog"><i style="width:${a / b * 100}%"></i></i></span><b class="n">${a} de ${b}<small> pasos</small></b></button>`; }).join('');
}
function dAnio() {
  siembra();
  const g = cfg(), Mt = g.metas || [], falta = Math.round((P('2027-01-01') - P(today())) / 864e5), van = num(Math.round((P(today()) - P('2027-01-01')) / 864e5) + 1, 0, 365);
  const G = ganadas(), ph = palabra(today());
  pinta('cLema', tit(ph?.si ? 'abierto' : 'candado', 'Tus palabras', falta > 0 ? 'empieza en ' + falta + ' días' : van + ' de 365 días') + (ph ? tapada(ph) + `<p>${E(ph.por)}</p><p class="mut">${E(llave(ph, today()))}</p>` : nada('La palabra de hoy aparece cuando tu calendario tenga algo.')) + (G.length ? `<p><b>${G.length}</b> ${G.length === 1 ? 'desbloqueada' : 'desbloqueadas'} en 2027</p><div class="fila">${G.slice(-6).reverse().map(([k, t]) => `<button class="chip" data-a="dia" data-k="${k}" title="${E(F(k))}">${E(t)}</button>`).join('')}</div>` : '') + `<div class="fila" style="margin-top:auto"><button data-a="palabra">${g.palabra ? 'Palabra del año: ' + E(g.palabra) : 'Elegir palabra del año'}</button></div>`);
  pinta('cMetas', tit('tres', 'Metas del año', Mt.length ? Mt.filter(m => m.d).length + ' de ' + Mt.length : '') + '<input id="mtN" maxlength="120" aria-label="Agregar meta" placeholder="Escribe una meta y presiona Enter"><div>' + metasAuto() + Mt.map(m => `<div class="li"><input type="checkbox" data-a="meta" data-id="${E(m.id)}" aria-label="${E(m.t)}, lograda" ${m.d ? 'checked' : ''}><span>${E(m.t)}</span><button class="red" data-a="metaX" data-id="${E(m.id)}" aria-label="Borrar meta">×</button></div>`).join('') + '</div>');
  pinta('cDias', tit('semana', 'Los 365 días') + '<div>' + [...Array(12)].map((_, m) => `<div class="m"><span>${E(new Date(2027, m, 1).toLocaleDateString('es-PE', { month: 'short' }).slice(0, 3))}</span>${[...Array(new Date(2027, m + 1, 0).getDate())].map((_, i) => { const k = K(new Date(2027, m, i + 1, 12)), p = pct(k), f = fechas(k), t = F(k) + (p ? ', ' + Math.round(p * 100) + '% cumplido' : '') + (f.length ? ': ' + f.map(x => x.t).join(', ') : ''); return `<button data-a="dia" data-k="${k}" title="${E(t)}" aria-label="${E(t)}" class="${f.length ? 'f' : ''} ${k === cur ? 'sel' : ''}" ${p ? `style="background:rgb(255 255 255/${.25 + .75 * p})"` : ''}></button>`; }).join('')}</div>`).join('') + '</div><p class="mut">Se llena solo: más blanco, más cumpliste ese día. La línea naranja marca cumpleaños y feriados.</p>');
  const y = P(cur).getFullYear(), m = P(cur).getMonth(), N = new Date(y, m + 1, 0).getDate(), D = [...Array(N)].map((_, i) => K(new Date(y, m, i + 1, 12))), Hs = Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n);
  pinta('cMatriz', `<div class="fila"><h2>${ic('tres')}Hábitos de ${E(F(cur, { month: 'long', year: 'numeric' }))}</h2><span class="fila fin"><button class="red" data-a="paso" data-u="mes" data-n="-1" aria-label="Mes anterior">←</button><button class="red" data-a="paso" data-u="mes" data-n="1" aria-label="Mes siguiente">→</button></span></div><div class="scroll"><div class="mx" style="grid-template-columns:110px repeat(${N},minmax(0,1fr)) 62px"><span></span>${D.map((k, i) => `<span class="mut">${i + 1}</span>`).join('')}<span></span>${Hs.map(([id, h]) => { const X = D.filter(k => h.days.includes(wd(k))); return `<span style="text-align:left">${E(h.t)}</span>` + D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-k="${k}" data-id="${E(id)}" class="${hecho(id, h, k) ? 'on' : ''}" aria-pressed="${!!hecho(id, h, k)}" aria-label="${E(h.t)}, ${E(F(k))}"></button>` : '<span class="no"></span>').join('') + `<b>${X.filter(k => hecho(id, h, k)).length} de ${X.length}</b>`; }).join('')}</div></div>`);
}

// ---------- Mapas ----------
// Un solo árbol: nace en el centro, crecen los temas y cada uno se abre al tocarlo. mapa y rs: lo elegido.
const TEMAS = [
  ['m-influ', 'Influencer virtual', 'influ', /influ/, ['Crear el personaje', 'Primeros 10 videos', 'Publicar cada semana', 'Primera marca']],
  ['m-libros', 'Leer libros', 'libros', /libro|leer|lectura/, ['Enero y febrero', 'Marzo y abril', 'Mayo y junio', 'Julio y agosto', 'Setiembre y octubre', 'Noviembre y diciembre']],
  ['m-entreno', 'Entrenamiento', 'salud', /entren|gym/, ['Fuerza', 'Calistenia', 'Descanso', 'Comida']],
  ['m-consul', 'Consultoría de ingeniería', 'consul', /consultor|ingenier/, ['Definir servicios', 'Armar portafolio', 'Primeros clientes', 'Precios']]
];
function siembra() { // las metas del año, una sola vez: si luego se borra una, no vuelve
  if (!lista() || cfg().sem27) return;
  set('yo/main', { ...cfg(), sem27: true });
  TEMAS.forEach(([id, t, u, re, H], i) => { if (!Object.values(S.mapas).some(m => re.test(sig(m.t)))) set('mapas/' + id, { t, u, n: i + 1, h: H.map(t => ({ t, h: [] })) }); });
}
const pasos = r => r.h?.length ? r.h.map(pasos).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]) : [r.d ? 1 : 0, 1];
const avance = m => {
  if (m.u === 'salud') { const e = entrenos(); return e.si + ' de ' + e.meta + ' esta semana'; }
  if (m.u === 'libros') { const l = lectura(); return l.n + ' de ' + l.de + ' libros'; }
  if (!m.h?.length) return 'sin ramas';
  const [a, b] = pasos(m); return a + ' de ' + b + (b === 1 ? ' paso' : ' pasos');
};
const icM = m => m.u === 'libros' ? ic('libro') : icT({ influ: 'influ', salud: 'salud', consul: 'trabajo' }[m.u] || 'otro');
const TONOS = ['#aed4ee', '#b0e6ae', '#eee2ae', '#d6d1f9', '#afebef', '#fbd5b0', '#f3bcc0', '#9dd6d6'];
let cajas = null, abre = new Set(), rs = '', brote = 0;
const vivos = new Map();
const poda = () => { clearTimeout(brote); brote = 0; abre = new Set(); mapa = null; rs = ''; cam = null; vivos.clear(); $('mundo').textContent = ''; };
const camara = suave => { $('mundo').classList.toggle('suave', !!suave); $('mundo').style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`; };
function dMapa(foco) {
  siembra();
  if (!S.mapas[mapa]) { mapa = null; rs = ''; }
  const W = $('lz').clientWidth, Hh = $('lz').clientHeight, cel = W < 600, N = [], m = S.mapas[mapa];
  const Ms = Object.entries(S.mapas).sort((a, b) => a[1].n - b[1].n);
  const ramas = (id, r, p, c) => (r.h || []).map((x, i) => { const q = p === '' ? '' + i : p + '.' + i; return { k: id + '/' + q, t: x.t, d: x.d, c, H: ramas(id, x, q, c) }; });
  const raiz = { k: 'r', H: Ms.map(([id, x], i) => { const c = TONOS[i % TONOS.length]; return { k: id, t: x.t, m: x, c, H: ramas(id, x, '', c) }; }) };
  const hijas = n => abre.has(n.k) ? n.H : [], alto = n => Math.max(n.m ? 84 : 52, hijas(n).reduce((a, x) => a + alto(x), 0));
  const ancho = (n, max) => Math.min(max, n.m ? Math.max(170, n.t.length * 9.4 + 74) : n.t.length * 8.4 + (n.H.length ? 74 : 44));
  if (cel) { // el árbol baja, con cada nivel un poco más adentro
    let y = 118; N.push({ n: raiz, X: 58, Y: 54 });
    const baja = (n, tx, ty) => hijas(n).forEach(x => { const a = n.k === 'r', h = x.m ? 62 : 44, w = ancho(x, W - tx - 34), Y = y + h / 2; y += h + 8; N.push({ n: x, X: tx + 22 + w / 2, Y, w, de: [tx, ty], l: `M${tx} ${ty}C${tx} ${Y} ${tx} ${Y} ${tx + 22} ${Y}` }); baja(x, tx + 40, Y + h / 2); });
    baja(raiz, 40, 96);
    const top = N.find(z => z.n.k === foco)?.Y - 90 || 0;
    if (!cam || cajas !== W + 'x' + Hh || foco) cam = { z: 1, x: -W / 2 + 6, y: -Hh / 2 + 8 - num(top, 0, Math.max(0, y - Hh + 20)) };
  } else {
    N.push({ n: raiz, X: 0, Y: 0 });
    const pon = (n, xi, yi, y0, lado) => { let y = y0; for (const x of n) { const w = ancho(x, 260), a = alto(x), Y = y + a / 2, X = xi + lado * (70 + w / 2), b = X - lado * w / 2; N.push({ n: x, X, Y, w, de: [xi, yi], l: `M${xi} ${yi}C${xi + lado * 38} ${yi} ${b - lado * 38} ${Y} ${b} ${Y}` }); const H = hijas(x); pon(H, X + lado * w / 2, Y, Y - H.reduce((s, z) => s + alto(z), 0) / 2, lado); y += a; } };
    for (const lado of [1, -1]) { const L = hijas(raiz).filter((_, i) => i % 2 === (lado > 0 ? 0 : 1)); pon(L, lado * 70, 0, -L.reduce((s, z) => s + alto(z), 0) / 2, lado); }
    if (!cam || cajas !== W + 'x' + Hh || foco) {
      const x0 = Math.min(-90, ...N.map(z => z.X - (z.w || 0) / 2)), x1 = Math.max(90, ...N.map(z => z.X + (z.w || 0) / 2)), y0 = Math.min(-90, ...N.map(z => z.Y - 40)), y1 = Math.max(90, ...N.map(z => z.Y + 40)), z = num(Math.min((W - 40) / (x1 - x0), (Hh - 30) / (y1 - y0)), .45, 1.15);
      cam = { z, x: -(x0 + x1) / 2 * z, y: -(y0 + y1) / 2 * z };
    }
  }
  const nueva = cajas === null; cajas = W + 'x' + Hh;
  planta(N); camara(!nueva);
  pinta('cMapa', `<h1 style="font-size:36px">Mapas</h1><button class="go fin" data-a="bolaMas">Nuevo mapa</button>`);
  const e = m && rama(m, rs), hoja = rs !== '' && e && !e.h?.length;
  pinta('mAyuda', e ? `<b class="el">${E(e.t)}</b><button class="go" data-a="ramaMas" data-p="${rs}">Agregar rama</button>${hoja ? `<button data-a="ramaOk">${e.d ? 'Falta hacer' : 'Ya lo hice'}</button>` : ''}<button data-a="${rs === '' ? 'mapaEd' : 'ramaEd'}" data-p="${rs}">Cambiar nombre</button><button data-a="${rs === '' ? 'mapaX' : 'ramaX'}">Borrar</button>` : '<span class="mut">Toca el centro o un tema para abrirlo y cerrarlo. Arrastra el fondo para moverte.</span>');
  if (!brote) brote = setTimeout(() => { abre.add('r'); if (view === 'mapas') dMapa('r'); }, quieto.matches ? 0 : 700);
}
// Dibuja cada rama con su propio elemento, para que crezca desde su madre y las demás se corran solas.
function planta(N) {
  const caja = $('mundo'), NS = 'http://www.w3.org/2000/svg', hay = new Set(); let o = 0;
  const svg = caja.querySelector('svg') || caja.appendChild(document.createElementNS(NS, 'svg'));
  for (const { n, X, Y, w, de, l } of N) {
    hay.add(n.k); let v = vivos.get(n.k); const nace = !v, el = n.k === (rs === '' ? mapa : mapa + '/' + rs), ab = abre.has(n.k);
    if (nace) { v = { b: document.createElement('button') }; if (l) v.p = svg.appendChild(document.createElementNS(NS, 'path')); vivos.set(n.k, v); caja.append(v.b); }
    const { b, p } = v; b.dataset.a = 'nodo'; b.dataset.k = n.k;
    b.className = n.k === 'r' ? 'bola cen' : 'nodo' + (n.m ? ' tema' : '') + (n.d ? ' ok' : '') + (el ? ' el' : '');
    if (n.k === 'r' || n.H.length) b.setAttribute('aria-expanded', ab); else b.removeAttribute('aria-expanded');
    b.style.left = X + 'px'; b.style.top = Y + 'px'; if (w) { b.style.width = w + 'px'; b.style.setProperty('--c', n.c); b.title = n.t; }
    const t = n.k === 'r' ? `<span class="n">${E(cfg().centro || 'Mi 2027')}</span>` : n.m ? `${icM(n.m)}<span><b>${E(n.t)}</b><small>${E(avance(n.m))}</small></span>` : `<span>${n.d ? '✓ ' : ''}${E(n.t)}</span>${n.H.length ? `<small>${n.H.length}</small>` : ''}`;
    if (v.t !== t) { b.innerHTML = t; v.t = t; }
    if (p) { p.setAttribute('d', l); p.style.d = `path("${l}")`; p.style.stroke = n.c; }
    if (nace) {
      const op = { delay: de ? o++ * 70 : 0, fill: 'backwards' };
      mueve(b, de ? [{ opacity: 0, scale: .2, translate: `calc(-50% + ${de[0] - X}px) calc(-50% + ${de[1] - Y}px)` }, { opacity: 1, scale: 1, translate: '-50% -50%' }] : [{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1 }], 560, op);
      if (p) { p.setAttribute('pathLength', 1); mueve(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], 460, { ...op, easing: 'ease-out' }); }
    }
  }
  for (const [k, { b, p }] of vivos) if (!hay.has(k)) {
    vivos.delete(k); p?.remove(); b.disabled = true;
    const a = mueve(b, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .3 }], 190, { easing: 'ease-in', fill: 'forwards' });
    if (a) a.onfinish = () => b.remove(); else b.remove();
  }
}
{
  const pts = new Map(); let mv = 0;
  const lz = $('lz');
  lz.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; });
  addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p || !cam) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1], o = [...pts].find(([i]) => i !== e.pointerId)?.[1];
    if (o) cam.z = num(cam.z * Math.hypot(e.clientX - o[0], e.clientY - o[1]) / Math.max(1, Math.hypot(p[0] - o[0], p[1] - o[1])), .3, 2.5); else { cam.x += dx; cam.y += dy; }
    mv += Math.abs(dx) + Math.abs(dy); if (mv < 5 && !o) { cam.x -= dx; cam.y -= dy; } pts.set(e.pointerId, [e.clientX, e.clientY]); camara();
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
  pinta('cNotas', `<div class="fila"><button class="red" data-a="ver" data-v="hoy" aria-label="Volver a Hoy">←</button><h2>${ic('notas')}Notas</h2><button class="go fin" data-a="notaMas">Nueva</button></div><input id="nB" aria-label="Buscar en tus notas" placeholder="Buscar" value="${E(busca)}">` + (Q.map(([id, x]) => `<button class="nt" data-a="nota" data-id="${E(id)}" aria-current="${id === nota}"><b>${E(x.t || 'Sin título')}</b><small>${E(x.x.slice(0, 70) || 'Vacía')}</small></button>`).join('') || nada(busca ? 'Nada con ese texto.' : 'Aún no tienes notas.')));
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
function dNoches() { // seguimiento: 14 noches, de las 20:00 a las 10:00
  const W = sueno(14), Y = m => num((m + 240) / 8.4, 0, 100), pr = W.prom && juzga(W.prom);
  const consejo = !W.n ? 'Cuando pasen unas noches verás aquí si tu sueño va bien.' : W.prom < 7 ? 'Te faltan unos ' + H(Math.round((7 - W.prom) * 60)) + ' por noche para llegar a 7 horas.' : W.varia > 90 ? 'Duermes suficiente, pero tu hora de acostarte cambia hasta ' + H(W.varia) + '. Intenta que sea parecida.' : W.prom > 9 ? 'Duermes más de 9 horas en promedio.' : W.varia === null ? 'Vas bien: duermes suficiente.' : 'Vas bien: duermes suficiente y a horas parecidas.';
  pinta('cNoches', tit('luna', 'Seguimiento del sueño', 'últimas 14 noches') + `<div class="ahorita"><div style="--c:#b8ecfb"><small>Promedio</small><b>${W.prom ? H(Math.round(W.prom * 60)) : 'Sin datos'}</b><span>${pr ? pr[1] : ''}</span></div><div style="--c:#b0e6ae"><small>Noches correctas</small><b>${W.bien} de ${W.n}</b><span>entre 7 y 9 horas</span></div><div style="--c:#d6d1f9"><small>${W.metas ? 'Metas cumplidas' : 'Tu hora de dormir'}</small><b>${W.metas ? W.meta + ' de ' + W.metas : W.varia === null ? 'Sin datos' : W.varia <= 60 ? 'Estable' : 'Cambia mucho'}</b><span>${W.varia === null ? '' : 'varía ' + H(W.varia)}</span></div></div>
   <div class="noches"><div class="ejeN">${[-240, 0, 240, 480].map(m => `<span style="top:${Y(m)}%">${reloj(m).slice(0, 2)} h</span>`).join('')}</div>${W.L.map(({ k, n }) => { if (n && n.a === undefined) { const b = despierta(k) ?? 420; n = { ...n, a: b - n.h * 60, b, sola: 1 }; } return `<button data-a="suenoEd" data-k="${k}" aria-label="${E(F(k))}: ${n ? H(Math.round(n.h * 60)) + ', ' + juzga(n.h, n.sola ? undefined : n.a)[1].toLowerCase() + (n.por === 'tú' ? '' : ', sin confirmar') : 'sin datos'}"><span class="col1">${n?.a !== undefined ? `<i class="${juzga(n.h, n.sola ? undefined : n.a)[0]}${n.por === 'tú' ? '' : ' est1'}" style="top:${Y(n.a)}%;height:${Y(n.b) - Y(n.a)}%"></i>` : ''}</span>${L7[wd(k)]}<small>${n ? (Math.round(n.h * 10) / 10).toFixed(1) : '–'}</small></button>`; }).join('')}</div>
   <p>${consejo}</p><p class="mut">Verde: 7 a 9 horas. Amarillo: un poco corto o largo. Rosado: menos de 6. Con borde punteado: calculado, sin confirmar. Toca una noche para corregirla.</p>`);
}
function dYo() {
  const g = cfg(), r = rueda(), sin = RUEDA.filter(a => !r[a].auto), dn = Math.round(P(today()) / 864e5), preg = sin.filter(a => g.ruedaF?.[a] !== today()), q = preg.length && Object.values(g.ruedaF || {}).filter(k => k === today()).length < 1 ? preg.sort((a, b) => (g.ruedaF?.[a] || '') < (g.ruedaF?.[b] || '') ? -1 : 1)[g.ruedaF ? 0 : dn % preg.length] : null;
  dRueda(r, rueda(add(today(), -1)));
  pinta('cAreas', tit('pulso', 'Tus áreas') + (q ? `<div class="pr"><b>Pregunta de hoy: del 1 al 10, ¿cómo va ${q}?</b><div class="diez">${[...Array(10)].map((_, i) => `<button data-a="valor" data-c="${q}" data-n="${i + 1}" aria-pressed="${r[q].v === i + 1}">${i + 1}</button>`).join('')}</div></div>` : '')
    + RUEDA.map(a => `<div class="ar"><span>${a}<small>${E(r[a].por)}</small></span><div class="prog"><i style="width:${r[a].v * 10}%"></i></div><output class="n">${r[a].v ? r[a].v.toFixed(1) : '–'}</output></div>`).join(''));
  dNoches();
  pinta('cEdHab', tit('tres', 'Tus hábitos') + '<div>' + Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}<small style="display:block">${h.days.length === 7 ? 'Todos los días' : ORDEN.filter(d => h.days.includes(d)).map(d => NOM[d].slice(0, 3)).join(', ')}</small></span><button data-a="habEd" data-id="${E(id)}">Cambiar</button></div>`).join('') + '</div><button class="chip" data-a="habEd">Agregar hábito</button>');
  const vis = [...new Set([...Array(7)].flatMap((_, i) => senales(add(today(), -i)).flatMap(s => Object.values(s.ap || {}).flatMap(o => Object.keys(o)))))].sort().slice(0, 14), f = pc?.fase;
  const fila = (t, x, b = '') => `<div class="li alta"><span><b>${t}</b><small>${x}</small></span>${b}</div>`, bot = t => `<button class="go" data-a="pcSi">${t}</button>`;
  pinta('cDet', tit('oja', 'Detección automática') + '<div>'
    + fila('Computadora', { activa: 'Activa. Anota qué programa usas y si hay teclado o ratón. No lee lo que escribes.', permiso: 'Falta tu permiso. Claude avisará que la app puede ejecutar programas: lo uso solo para ver qué programa está al frente.', negado: 'Le negaste el permiso.', instalar: 'Instala esta página como app para detectar tu Proyecto IA mientras trabajas.', abrir: 'Ya está instalada. Ábrela y déjala minimizada.', error: E(pc?.msg) }[f] || 'Abre esta página en la app de Claude para computadora (Windows) y elige Instalar como app.', { permiso: bot('Activar'), negado: bot('Permisos'), instalar: bot('Instalar'), abrir: bot('Abrir'), error: bot('Reintentar') }[f])
    + fila('Temporizador de foco', 'Activo en todos tus equipos. Si lo usas durante un bloque, cuenta como trabajado.')
    + fila('Celular y ubicación', 'Todavía no. Una página web no puede ver tu ubicación ni qué usas en el celular: eso lo hará la app de Android. Mientras tanto te pregunto al final del día, y para tu sueño uso la última y la primera vez que tocas esta página o tu computadora.') + '</div>'
    + (vis.length ? ['proyectos', 'influ'].map(c => `<p class="mut">Programas que cuentan para ${nom(c)}${g.apps?.[c]?.length ? '' : ' (ahora, cualquiera)'}</p><div class="seg">${vis.map(n => `<button class="chip" data-a="app1" data-c="${c}" data-n="${E(n)}" aria-pressed="${!!g.apps?.[c]?.includes(n)}">${E(n)}</button>`).join('')}</div>`).join('') : ''));
  const Wc = Object.keys(S.cal).sort(), cl = S.yo.clima?.v;
  pinta('cAjustes', tit('semana', 'Tu agenda') + (trae ? nada(`Trayendo tus eventos de Outlook${trae.de ? ': ' + trae.n + ' de ' + trae.de + ' semanas' : ''}. No cierres la página.`) : (Wc.length ? nada(`${Wc.length} semanas guardadas, hasta el ${F(add(Wc.at(-1), 6), { day: 'numeric', month: 'long', year: 'numeric' })}. Es tuya: ya no depende de Outlook. Todo se cambia aquí.`) : nada('Usa tu rutina guardada.')) + (window.puente || !lector ? '' : `<div class="fila"><button data-a="oSinc">${Wc.length ? 'Traer otra vez de Outlook' : 'Traer de Outlook'}</button></div>`)) + nada(cl ? `Clima de Lima: pronóstico de hace ${H(Math.max(1, Math.round((Date.now() - cl) / 6e4)))}. Datos de Open-Meteo.` : 'Clima: uso lo normal de Lima en cada mes, no un pronóstico.')
    + `<div class="fila"><button data-a="mudo" aria-pressed="${!g.mudo}">Avisarme lo que me toca: ${g.mudo ? 'no' : 'sí'}</button><small>Funciona con la página abierta.</small></div><div class="fila"><button data-a="jarIc" aria-pressed="${conJarvis()}">Mostrar Jarvis: ${conJarvis() ? 'sí' : 'no'}</button></div>`
    + `<datalist id="gimn">${[...new Set(Object.values(S.cal).flatMap(w => w.ev || []).filter(x => x.l && area(x.t) === 'salud').map(x => x.l))].map(l => `<option value="${E(l)}">`).join('')}</datalist><div class="dos"><label class="cp">Gimnasio los días de oficina<input id="gO" list="gimn" maxlength="120" value="${E((g.gym || PRIV.gym)?.o)}"></label><label class="cp">Gimnasio desde casa<input id="gC" list="gimn" maxlength="120" value="${E((g.gym || PRIV.gym)?.c)}"></label></div>`
    + `<label class="cp">Páginas al día si no hay libro elegido<input id="lM" type="number" min="1" max="500" data-cfg="leoMeta" value="${g.leoMeta || 20}"></label><div class="dos"><label class="cp">Entrenamientos por semana<input id="eM" type="number" min="1" max="7" data-cfg="entMeta" value="${g.entMeta || 4}"></label><label class="cp">Un libro cada (meses)<input id="bM" type="number" min="1" max="6" data-cfg="libMeses" value="${g.libMeses || 2}"></label></div>` + (window.puente ? `<h2>Tus datos</h2>${nada('Están solo en este celular. Exporta una copia de vez en cuando y guárdala en otro lugar: si desinstalas la app, se borran.')}<div class="fila"><button class="go" data-a="exportar">Exportar copia</button><button data-a="importar">Importar copia</button></div>` : nada('Todo se guarda en tu cuenta y se actualiza al momento en los equipos donde abras esta página.')));
}

// ---------- Corregir el horario: cambia las próximas cuatro semanas de un bloque, tras confirmar ----------
function corregir(c) {
  const x = correcciones().find(z => z.c === c); if (!x) return;
  const O = x.F.filter(z => z.x.o), L = x.F.filter(z => !z.x.o);
  if (O.length && !conectado()) return avisar(sinOut(), null, 9000);
  const varios = (Z, a, txt, des) => { // a: a dónde va cada fecha
    let n = 0; const H1 = [];
    try { for (const z of Z) { out.cambiar(z.x.o, a(z)); H1.push(z); n++; } avisar(txt(n), des && (() => des(H1))); }
    catch (e) { avisar((n ? 'Se cambiaron ' + n + ' de ' + Z.length + ' y el resto quedó igual. ' : 'No se cambió nada. ') + out.causa(e), n && des ? () => des(H1) : null, 15000); }
  };
  dlg('Corregir ' + x.t, `<p>${E(x.por)}</p><p class="pr"><span class="mut">Antes: ${T(x.s0)} a ${T(x.s0 + x.d0)}</span><br><b>Ahora: ${T(x.s)} a ${T(x.s + x.d)}</b></p><p>${E(x.F.map(z => F(z.k, { weekday: 'short', day: 'numeric', month: 'short' })).join('; '))}.</p><p class="mut">Seguiré midiendo: si tampoco calza, te propondré otra cosa.</p>`,
    [['Cancelar'], ['Corregir ' + x.F.length, () => {
      if (L.length) guardar(ensayar(pon => { for (const z of L) pon('days/' + z.k, { ...S.days[z.k], mv: { ...S.days[z.k]?.mv, [z.x.id]: plan(z.k).filter(y => y.id === z.x.id).map(y => y.s === z.x.s ? { s: x.s, e: x.s + x.d } : { s: y.s, e: y.e }) } }); return {}; }).w, x.t + ': ' + L.length + (L.length === 1 ? ' fecha corregida.' : ' fechas corregidas.'));
      if (O.length) varios(O, z => ({ k: z.k, s: x.s, e: x.s + x.d }), n => x.t + ': ' + n + (n === 1 ? ' fecha corregida' : ' fechas corregidas') + '.', H1 => varios(H1, z => ({ k: z.k, s: z.x.s, e: z.x.e }), () => 'Volvió como estaba.'));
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
  for (const k of [add(today(), -1), ...nowM() >= 1260 ? [today()] : []]) if (!trae && k >= '2026-12-26' && !S.days[k]?.rev && dudas(k).length) { dia(b => b.rev = 1, k); return cierre(k); }
}

// ---------- Dibujar ----------
const DIB = { hoy: dHoy, semana: dSemana, anio: dAnio, mapas: dMapa, notas: dNotas, yo: dYo };
function draw() {
  if (arr?.va) return;
  for (const v in VISTAS) $(v).hidden = v !== view;
  dJarvis();
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === (view === 'notas' ? 'hoy' : view) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('reloj').textContent = T(nowM());
  DIB[view]();
}
addEventListener('resize', () => { if (view === 'mapas') draw(); });

// ---------- Dictado (solo en navegadores que lo permiten) ----------
let dic = null, oye = false;
const tactil = matchMedia('(pointer:coarse)').matches;
const conMic = () => { document.querySelector('.mic').hidden = false; $('q').placeholder = 'Toca Hablar y di, por ejemplo:\ndentista el martes a las 4\nme demoré 30 minutos\nhoy no voy al gimnasio\npasa Proyecto IA a mañana'; };
// Lo dictado queda escrito en "Surgió algo" y abre la misma propuesta. Nada se guarda sin confirmar.
const dictado = t => { t = t.trim(); if (!t) return; if (view !== 'hoy') A.ver({ v: 'hoy' }); const q = $('q'); q.value = (q.value.trim() ? q.value.trimEnd() + '\n' : '') + t; A.ordenar({ q: 'q' }); };
// Con el reconocimiento del navegador: una frase por toque.
let una = null;
function oyeUna() {
  if (una) return una.stop();
  const r = una = new (reco())(), b = document.querySelector('.mic'), et = b.querySelector('span'), antes = $('q').value.trimEnd(); let fijo = '', mal = '';
  if (nombrado.va) { nombrado.pausa = true; nombrado.corta(); }
  Object.assign(r, { lang: 'es-PE', interimResults: true }); oye = true; b.classList.add('oye'); et.textContent = 'Te escucho…';
  r.onresult = e => { fijo = [...e.results].map(x => x[0].transcript).join(' ').trim(); $('q').value = (antes ? antes + '\n' : '') + fijo; };
  r.onerror = e => { mal = e.error; };
  r.onend = () => {
    una = null; oye = false; b.classList.remove('oye'); et.textContent = 'Hablar'; if (nombrado.va) { nombrado.pausa = false; nombrado.sigue(); }
    if (fijo) A.ordenar({ q: 'q' }); else if (mal !== 'aborted') avisar(/not-allowed|service/.test(mal) ? 'Falta el permiso del micrófono. Actívalo en el candado de la dirección, o usa el micrófono de tu teclado.' : mal === 'network' ? 'Se cortó el reconocimiento de voz. Revisa tu internet.' : 'No escuché nada. Toca Hablar e inténtalo de nuevo.', null, 12000);
  };
  try { r.start(); } catch { r.onend(); }
}
function dictar() {
  if (!dic) { if (window.puente?.dictar) return window.puente.dictar(); if (reco()) return oyeUna(); $('q').focus(); return avisar(tactil ? 'Toca el micrófono de tu teclado, habla y luego pulsa Buscar espacio.' : 'Aquí no puedo escucharte. Abre la página en Chrome, o pulsa Windows + H para dictar.', null, 12000); }
  if (oye) return dic.stop();
  if (nombrado.va) { nombrado.pausa = true; nombrado.corta(); } // un solo oído a la vez
  dic.start().catch(e => { nombrado.pausa = false; nombrado.va && nombrado.sigue(); if (e?.code === 'not_granted' || /not_granted/.test(e)) document.querySelector('.mic').hidden = true; avisar('No se pudo usar el micrófono.'); });
}
window.dictado = dictado; if (window.puente?.dictar || !window.claude?.use) conMic(); // en la app, escucha el reconocimiento de voz del celular
window.claude?.use?.('dictation').then(d => {
  if (!d) return conMic();
  dic = d; conMic(); const b = document.querySelector('.mic'), et = b.querySelector('span'); let previo = '', nueva = false;
  d.onState(({ state }) => { oye = state === 'listening'; b.classList.toggle('oye', oye); et.textContent = oye ? 'Te escucho…' : 'Hablar'; if (nombrado.va) { nombrado.pausa = oye; if (oye) nombrado.corta(); else nombrado.sigue(); } if (jar) { if (oye) { callar(); jar.habla = false; } dJarvis(); } if (oye) { previo = $('q').value.trim(); nueva = false; } else if (nueva) { nueva = false; A.ordenar({ q: 'q' }); } });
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
      if (lista()) { clearTimeout(lento); $('aviso').innerHTML = ''; if (!Object.keys(base.items || srv.base.main?.items || {}).length) avisar(window.puente ? 'Tu agenda está vacía. Importa tu archivo en la vista Yo.' : 'Tu agenda está vacía. Escribe lo primero que tengas.', null, 0); window.revisarImportacion(); conectar(); oidos(); tocaCierre(); }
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
// Lo de afuera se conecta cuando los datos ya cargaron, para no leer de más.
function conectar() {
  const re = () => { if (!document.activeElement?.matches('dialog *')) draw(); };
  if (window.puente?.pedirClima) { const va = () => { if (!document.hidden && Date.now() - (S.yo.clima?.v || 0) > 108e5) puente.pedirClima(); }; window.llegaClima = t => { const d = leeClima(t); if (d) set('yo/clima', d); }; va(); setInterval(va, 18e5); addEventListener('visibilitychange', va); }
  if (window.puente || !window.claude?.use) return;
  if (!cfg().propio) { trae = { n: 0, de: 0 }; re(); }
  window.claude.use('mcp').then(mcp => { lector = mcp && Outlook({ mcp }); if (!cfg().propio) traer(); else re(); }).catch(() => { if (!cfg().propio) traer(); });
  window.claude.use('desktop').then(d => { if (d?.fs) ventana = d.window; if (d) { pc = Computadora({ desktop: d, leer: i => previo('senal/' + i), guardar: (i, x) => { set('senal/' + i, x); re(); }, cambio: re }); addEventListener('pagehide', () => pc.subir()); if (d.fs) d.app.dock.setIcon(iconoApp()).catch(() => {}); } }).catch(() => {});
}
// Copia de Outlook, una sola vez. Desde ahí la agenda es propia. Si no se puede leer, sirve la copia que ya había.
let lector = null;
async function traer(manual) {
  const W = [], fin = add(today(), 56) > '2027-12-31' ? add(today(), 56) : '2027-12-31'; for (let k = add(lunes(today()), -7); k <= fin; k = add(k, 7)) W.push(k);
  const re = () => { if (!document.activeElement?.matches('dialog *')) draw(); };
  let error = lector ? null : 'Aquí no puedo leer Outlook.', nuevo = null;
  trae = { n: 0, de: W.length }; re();
  if (lector) try {
    nuevo = await lector.todo(W, n => { trae.n = n; re(); });
    if (!modeloSalida()) for (let i = 2; i < 13; i++) { const k = add(lunes(today()), -7 * i); nuevo[k] = await lector.semana(k); if (nuevo[k].ev.some(x => area(x.t) === 'salida')) break; } // el modelo de una salida puede ser más antiguo
  } catch (e) { error = lector.causa(e); nuevo = null; }
  trae = null;
  if (nuevo) for (const k in nuevo) set('cal/' + k, nuevo[k]);
  const hay = nuevo || W.filter(k => S.cal[k]).length > W.length * .9;
  if (hay && !cfg().propio) conf(b => b.propio = today());
  avisar(nuevo ? `Listo: ${Object.values(nuevo).reduce((n, w) => n + w.ev.length, 0)} eventos copiados. Tu agenda ya no depende de Outlook.` : manual || !hay ? error : 'Tu agenda ya no depende de Outlook. Uso la copia que ya tenía de tus eventos.', null, 15000);
  draw();
}
// Puede quedar abierta varios días: al pasar la medianoche, "hoy" avanza solo.
let hoyEra = today();
const tic = () => { if (document.activeElement?.matches('input:not([type=checkbox]),textarea')) return; if (hoyEra !== today()) { if (cur === hoyEra) cur = today(); hoyEra = today(); } draw(); tocaCierre(); guardaPalabra(); };
// La palabra se guarda al abrirse, para que ese día ya no cambie.
function guardaPalabra() { const w = lista() && !trae && !S.days[today()]?.pal && palabra(today()); if (w?.si) dia(b => b.pal = { t: w.t, por: w.por, h: w.h }, today()); }
setInterval(tic, 30000);
// Avisa lo que toca con la página abierta: al empezar cada bloque, y 10 minutos antes de citas y traslados.
const yaAviso = new Set();
// ---------- Jarvis ----------
const TEMAJ = { bien: '¿Qué hago bien?', toca: '¿Qué me toca?', semana: 'Mi semana', manana: 'Mañana', analisis: 'Análisis' };
function dJarvis() {
  const b = $('jarB'); b.hidden = !conJarvis(); b.classList.toggle('habla', !!jar?.habla); b.classList.toggle('atento', !!(oido.va || nombrado.va)); b.setAttribute('aria-expanded', !!jar); $('jar').hidden = !jar; if (!jar) return;
  const V = voces(), el = hayPropia() ? 'jarvis' : memoria.lee('voz') === 'equipo' || !memoria.lee('voz') ? V[0]?.voiceURI : memoria.lee('voz'), propiaVa = !!window.Worker && !!window.WebAssembly && location.protocol !== 'file:';
  pinta('jar', `<div class="fila"><h2>Jarvis 2027</h2><button class="red fin" data-a="jarX" aria-label="Cerrar Jarvis">×</button></div><div id="jarT" aria-live="polite">${jar.L.map((t, i) => `<p class="${jar.habla && i === jar.n ? 'dice' : ''}">${E(t)}</p>`).join('')}</div>${jar.prep >= 0 && jar.prep < 100 ? `<p class="mut">Preparando mi voz: ${jar.prep} %. Solo la primera vez en este equipo.</p>` : ''}${jar.muda ? `<p class="mut">${jar.muda === 'carga' ? 'No pude cargar mi voz en este equipo. Revisa tu internet y pulsa Repetir, o elige abajo una voz del equipo.' : 'Este equipo no me dejó usar la voz. Toca la página una vez y pulsa Repetir. Si sigue igual, ábrela en Chrome o Edge y revisa el volumen.'}</p>` : ''}${jar.ofrece ? `<div class="fila"><button class="go" data-a="jarvis" data-q="${jar.ofrece}">Sí, dígame</button><small class="mut">${nombrado.va ? 'o contéstame "sí"' : ''}</small></div>` : ''}
   <div class="fila">${Object.entries(TEMAJ).map(([q, t]) => `<button class="chip" data-a="jarvis" data-q="${q}" aria-pressed="${jar.q === q}">${t}</button>`).join('')}</div>
   <div class="fila">${!CON_VOZ ? '' : jar.habla ? '<button class="go" data-a="jarCalla">Silencio</button>' : `<button class="go" data-a="jarvis" data-q="repite">Repetir</button>`}${dic ? `<button data-a="mic">${oye ? 'Te escucho…' : 'Preguntar con la voz'}</button>` : ''}</div>
   ${CON_VOZ ? `<label class="fila" style="flex-wrap:nowrap"><input type="checkbox" id="jarA" ${memoria.lee('avisa') === '1' ? 'checked' : ''}>Decirme en voz alta lo que me toca, en este equipo</label>` : ''}${navigator.mediaDevices?.getUserMedia && !window.puente ? `<label class="fila" style="flex-wrap:nowrap"><input type="checkbox" id="jarP" ${oido.va ? 'checked' : ''}><span>Abrir el planificador con 2 aplausos<small style="display:block">${ventana ? 'Deja la app abierta o minimizada: saldrá al frente. ' : 'Aquí la pestaña debe estar abierta. Con la app de escritorio, sale al frente aunque esté minimizada. '}Solo mide el volumen: no graba.</small></span></label>` : ''}${reco() && !ventana && !tactil ? `<label class="fila" style="flex-wrap:nowrap"><input type="checkbox" id="jarN" ${nombrado.va ? 'checked' : ''}><span>Responder cuando digo «Jarvis»<small style="display:block">${nombrado.va && nombrado.local ? 'Te entiende en tu propio equipo, sin enviar audio.' : 'Mientras esté encendido, Chrome puede enviar a Google lo que oye para pasarlo a texto.'}</small></span></label>` : ''}${CON_VOZ && V.length + propiaVa > 1 ? `<label class="cp">Voz<select id="jarV">${propiaVa ? `<option value="jarvis" ${el === 'jarvis' ? 'selected' : ''}>Jarvis (recomendada)</option>` : ''}${V.map(v => `<option value="${E(v.voiceURI)}" ${v.voiceURI === el ? 'selected' : ''}>Del equipo: ${E(v.name)}</option>`).join('')}</select></label>` : ''}`);
}
const VE = { hoy: 'hoy', planificador: 'hoy', agenda: 'hoy', semana: 'semana', 2027: 'anio', metas: 'anio', mapa: 'mapas', mapas: 'mapas', yo: 'yo', perfil: 'yo' };
function jarvis(q = 'bien') {
  if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
  if (q === 'calla') return A.jarX(); if (q === 'si') q = jar?.ofrece || ofrece || 'hola'; let L;
  if (q === 'repite' && jar) { q = jar.q; L = jar.L; } else if (q.startsWith('ve:')) { cur = today(); A.ver({ v: VE[q.slice(3)] || 'hoy' }); L = pule([di('ve', 'Aquí lo tiene, señor.', 'En pantalla, señor.', 'Listo, señor.', 'Como ordene, señor.')]); ofrece = null; } else L = informe(q === 'repite' ? 'bien' : q);
  const yo = jar = { q, L, n: 0, habla: CON_VOZ, ofrece }, pon = x => { if (jar === yo) { Object.assign(yo, x); dJarvis(); } };
  dJarvis(); hablar(yo.L, { va: n => pon({ n }), prep: prep => pon({ prep }), fin: () => {
    calloA = Date.now(); if (yo.ofrece || q === 'hola') espera = calloA + 10000; pon({ habla: false });
    if (/^(gracias|bueno|adios|ve:)/.test(q)) setTimeout(() => { if (jar === yo && !yo.habla) A.jarX(); }, CON_VOZ ? 1500 : 4000);
  }, mudo: m => pon({ habla: false, muda: m || 'toque' }) });
}
VOZ?.addEventListener?.('voiceschanged', () => jar && dJarvis());
// Dos aplausos traen el planificador al frente. Se activa en cada equipo; al volver a abrir la página se enciende solo si ya hay permiso.
async function palmas(si, solo) {
  if (!si) { memoria.pon('palmas', '0'); oido.va?.(); return dJarvis(); }
  memoria.pon('palmas', '1'); // antes de pedirlo: al dar permiso, la página se recarga
  try {
    await oirPalmas({ una: () => mueve($('jarB'), late('1', '1.18', '1'), 260), dos: () => { ventana?.show().catch(() => {}); if (hablando || oye || $('dl').open) return; cur = today(); view = 'hoy'; draw(); scrollTo(0, 0); jarvis('abrir'); }, fin: () => { dJarvis(); avisar('Se apagó el micrófono. Vuelve a activar los aplausos en Jarvis.'); } });
    dJarvis(); if (!solo) avisar('Listo. Da 2 aplausos seguidos para abrir el planificador.');
  } catch (e) {
    dJarvis(); setTimeout(() => { memoria.pon('palmas', '0'); avisar(e?.name === 'NotFoundError' ? 'No encontré un micrófono en este equipo.' : 'Aquí no puedo usar el micrófono. Abre la página en Chrome y permite el micrófono.', null, 12000); }, 2500);
  }
}
// "Hola Jarvis": tras el nombre a solas, lo siguiente que diga en 10 segundos también es para él.
let espera = 0, calloA = 0;
function oyoTexto(t) {
  const z = sig(t), aEl = NOMBRE.test(z), q = preguntaA(aEl ? t : 'jarvis ' + t), c = t.replace(new RegExp('^.*?' + NOMBRE.source + '[\\s,:.]*', 'i'), '').trim();
  if (oye || !aEl && (hablando || Date.now() > espera || Date.now() - calloA < 500)) return;
  if (hablando && c && textoV.includes(sig(c).replace(/[¿?¡!.,]/g, ''))) return; // se oyó a sí mismo
  if (!aEl && (!q || q === 'nose')) return; // era otra conversación
  espera = 0; if (q) return jarvis(q);
  if (!c || !lista()) return;
  callar(); ordenar(c); if ($('dl').open) hablar(pule([di('prop', 'Preparé la propuesta, señor. Revísela y confírmela en pantalla.', 'Ya está la propuesta, señor. Falta su visto bueno.', 'Así quedaría, señor. Confírmelo cuando guste.', 'Lo tengo listo, señor. Usted decide si se aplica.')]));
}
async function porNombre(si, solo) {
  if (!si) { memoria.pon('nombre', '0'); nombrado.va?.(); return dJarvis(); }
  memoria.pon('nombre', '1');
  const falla = e => { dJarvis(); setTimeout(() => { memoria.pon('nombre', '0'); avisar(e === 'network' ? 'Se cortó el reconocimiento de voz. Revisa tu internet y vuelve a activarlo.' : e === 'audio-capture' ? 'No encontré un micrófono en este equipo.' : 'Aquí no puedo escucharte. Abre la página en Chrome y permite el micrófono.', null, 12000); }, 2500); };
  try { await oirNombre({ texto: oyoTexto, falla, nota: () => mueve($('jarB'), late('1', '1.25', '1'), 300) }); dJarvis(); if (!solo) avisar('Te escucho. Di: "Jarvis, ¿qué me toca mañana?"'); } catch (e) { falla(e?.error); }
}
function oidos() { for (const [c, f, hay] of [['palmas', palmas, navigator.mediaDevices?.getUserMedia], ['nombre', porNombre, reco()]]) {
  // "Jarvis" escucha solo, a pedido del usuario, salvo que apague la casilla. El navegador pide el permiso la primera vez, tras un toque.
  const si = () => conJarvis() && !(c === 'nombre' ? nombrado : oido).va && (c === 'nombre' ? memoria.lee(c) !== '0' && !ventana && !tactil : memoria.lee(c) === '1'); if (!hay || !si()) continue;
  const va = () => { if (si()) f(true, true); };
  Promise.resolve(navigator.permissions?.query({ name: 'microphone' })).then(s => { if (s?.state === 'granted') va(); else throw 0; }).catch(() => addEventListener('click', va, { once: true }));
} }
// Avisa por escrito y, si el usuario lo activó en ese equipo, también con la voz.
function avisaJ(t, voz) { avisar(t, null, 20000); if (memoria.lee('avisa') !== '1' || hablando) return false; return hablar(['Señor, ' + voz]); }
function avisaToca() {
  if (cfg().mudo || $('aviso').textContent) return; // no tapa un aviso con Deshacer: espera a la siguiente vuelta
  const n = nowM(), L = plan(today()).filter(x => !x.f), ll = (x, q) => today() + x.t + x.s + q;
  const y = L.find(x => n >= x.s && n < x.s + 3 && !yaAviso.has(ll(x, 'y'))), a = !y && L.find(x => (x.a === 'ruta' || x.g || x.fix && ['familia', 'salida'].includes(x.a)) && x.s > n && x.s - n <= 10 && !yaAviso.has(ll(x, 'a'))), z = y || a;
  const v = n >= 1305 && n < 1320 ? 'pronto' : n >= 1320 || n < 180 ? 'h' + (n / 60 | 0) : '';
  if (!z && v && !yaAviso.has(today() + v)) { yaAviso.add(today() + v); return avisaJ(v === 'pronto' ? 'Ya casi son las 22:00: ve cerrando el día para dormir.' : 'Son las ' + T(n) + ': ya es tarde para dormir. Tu hora es a las 22:00.', v === 'pronto' ? 'ya casi son las 22:00. Conviene cerrar el día.' : 'son las ' + T(n) + '. Ya es tarde: le conviene descansar.'); }
  const oc = !z && otraCosa(); if (oc && n - oc.e <= 20 && !yaAviso.has(today() + 'oc' + oc.s)) { yaAviso.add(today() + 'oc' + oc.s); return avisaJ('Parece que estás en ' + nom(oc.a) + (oc.x[0] ? ', y tu horario dice ' + oc.x.at(-1).t.trim() : '') + '. Puedes anotarlo en Agenda.', 'parece que está en ' + nom(oc.a) + '. Puede anotarlo en su agenda.'); }
  if (!z) return;
  yaAviso.add(ll(z, y ? 'y' : 'a')); const dijo = avisaJ(y ? `Te toca: ${z.t.trim()}, hasta las ${T(z.e)}.` : `En ${z.s - n} min: ${z.t.trim()}, a las ${T(z.s)}.`, y ? `le toca ${z.t.trim()}, hasta las ${T(z.e)}.` : `en ${z.s - n} min tiene ${z.t.trim()}.`); navigator.vibrate?.([120, 80, 120]);
  if (dijo) return;
  try { const c = new AudioContext(), g = c.createGain(); g.connect(c.destination); g.gain.value = .06; [660, 880].forEach((q, i) => { const o = c.createOscillator(); o.frequency.value = q; o.connect(g); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .15); }); setTimeout(() => c.close(), 900); } catch { /* sin sonido queda el aviso escrito */ }
}
setInterval(avisaToca, 20000);
setInterval(() => { if (!foco || foco.queda) return; if (Date.now() >= foco.fin) fTermina(); else if (view === 'hoy') draw(); }, 1000);
// Para el sueño: el primer toque de la mañana y los de la noche. Solo guarda el cuarto de hora, nunca qué se tocó.
let toqueQ = '';
const anotaToque = () => { const m = nowM(), q = today() + (m / 15 | 0), p = 'senal/' + today() + '_us', v = S.senal[today() + '_us']?.u; if (q === toqueQ || !ok.senal || m >= 720 && m < 1140 || m >= 180 && m < 720 && Object.keys(v || {}).some(b => b * 15 >= 180 && b * 15 < 720)) return; toqueQ = q; set(p, { ...previo(p), u: { ...v, [m / 15 | 0]: 1 } }); };
for (const t of ['pointerdown', 'keydown']) addEventListener(t, anotaToque, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); else fNota(); });
}
