{
const angosto = matchMedia('(max-width:759px)');
const $ = i => document.getElementById(i), E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const col = a => (TIPOS[a === 'influ' ? 'proyectos' : a] || TIPOS.otro)[1][0], cx = x => colores(x)[0], bx = x => colores(x)[1], nom = a => (TIPOS[a] || TIPOS.otro)[0];
const L7 = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], ORDEN = [1, 2, 3, 4, 5, 6, 0];
const ICO = {
  trabajo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V4h6v3M3 13h18"/>', proyectos: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M2 12v3M22 12v3"/>',
  influ: '<rect x="3" y="7" width="12" height="11" rx="3"/><path d="m15 11 6-3v9l-6-3"/>', salud: '<path d="M8 12h8M6 7v10M3 9v6M18 7v10M21 9v6"/>', comida: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 3c-3 2-3 9 0 11z"/>',
  ruta: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>', casa: '<path d="m4 11 8-7 8 7v9H4zM10 20v-6h4v6"/>', salida: '<path d="M9 18c-4-3-6-5-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3-2 5-6 8zM17 20c3-2 4-4 4-6a2 2 0 0 0-4 0"/>', familia: '<path d="M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z"/>',
  descanso: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', otro: '<path d="m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z"/>', aseo: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  semana: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', anio: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  mapas: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="m9 11 7-4M9 13l7 4"/>', notas: '<path d="M6 4h9l4 4v12H6zM9 12h7M9 16h5"/>',
  yo: '<circle cx="12" cy="8" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>', rayo: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  nube: '<path d="M7 18h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z"/>', lluvia: '<path d="M7 14h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 7a3.5 3.5 0 0 0 1 7zM8 17l-1 3M13 17l-1 3M18 17l-1 3"/>',
  oja: '<path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7z"/><circle cx="12" cy="12" r="3"/>', vuelve: '<path d="M4 12a8 8 0 1 0 3-6M4 4v5h5"/>',
  reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', tres: '<path d="m5 12 4 4 10-10"/>', luna: '<path d="M19 14A8 8 0 1 1 10 5a7 7 0 0 0 9 9z"/>',
  inver: '<path d="M4 18.5h16M5.5 14.5l4.5-4.5 3.5 3L19 7"/><path d="M14.8 7H19v4.2"/>',
  candado: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', abierto: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
  libro: '<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>', pulso: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', fuego: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3-4z"/>', fecha: '<path d="M12 20s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/>'
};
// ---------- Movimiento: cada icono se mueve a su manera y todo responde al toque ----------
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const mueve = (el, K, ms = 500, o = {}) => { if (el && !quieto.matches && !document.hidden) return el.animate(K, { duration: ms, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }); };
const gira = (...g) => g.map(x => ({ rotate: x + 'deg' })), va = (...L) => L.map(([x, y]) => ({ translate: x + 'px ' + y + 'px' })), late = (...L) => L.map(x => ({ scale: x }));
const MOV = {
  trabajo: va([0, 0], [0, -4], [0, 1], [0, 0]), proyectos: gira(0, -14, 14, -8, 0), influ: gira(0, -18, 8, 0), salud: va([0, 0], [0, -5], [0, 2], [0, -4], [0, 0]), comida: gira(0, 22, -22, 12, 0),
  ruta: va([0, 0], [7, 0], [-4, 0], [2, -1], [0, 0]), casa: late('1', '1.25 .8', '.9 1.2', '1'), familia: late('1', '1.35', '.95', '1.25', '1'), salida: late('1', '1.35', '.95', '1.25', '1'), otro: gira(0, 144), descanso: late('1', '1.2', '.95', '1'), aseo: va([0, 0], [0, 5], [0, -2], [0, 0]),
  sol: gira(0, 90), semana: late('1', '1 .75', '1 1.1', '1'), anio: late('1', '.7', '1.2', '1'), mapas: gira(0, -25, 12, 0), notas: gira(0, -12, 10, 0), yo: va([0, 0], [0, -4], [0, 0]), luna: gira(0, -28, 14, 0),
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
const VISTAS = { hoy: ['sol', 'Hoy'], hablar: ['rayo', 'Jarvis'], semana: ['semana', 'Semana'], mapas: ['mapas', 'Mapas'], anio: ['anio', '2027'], notas: ['notas', 'Notas'], yo: ['yo', 'Yo'] };
// Las notas no tienen pestaña: nacen en "Surgió algo" y ahí se ven.
$('nav').innerHTML = Object.entries(VISTAS).filter(([v]) => v !== 'notas').map(([v, [i, t]]) => `<button data-a="ver" data-v="${v}">${ic(i)}${t}</button>`).join('');

// ---------- Datos: lo guardado (srv) con lo que está por guardarse (pend) encima ----------
const COL = Object.keys(S), srv = { base: {} }, ok = {}, pend = {}, colas = {};
COL.filter(c => c !== 'habits').forEach(c => srv[c] = {});
let ventana = null; // la app de escritorio, si está instalada y abierta
let jar = null; // { q: tema, L: frases, n: la que dice ahora, habla }
let db = null, base = {}, cur = today(), view = 'hoy', nota = null, mapa = null, cam = null, arr = null, tAviso = 0, pc = null, filtro = null;

function deriva() {
  const R = {};
  for (const c in srv) R[c] = { ...srv[c] };
  for (const p in pend) { const [c, i] = p.split('/'); if (pend[p].d) R[c][i] = pend[p].d; else delete R[c][i]; }
  base = R.base.main || {};
  S = { ...R, rut: base.items || {}, habits: base.habits || {}, items: Object.fromEntries(Object.entries({ ...base.items, ...R.items }).filter(([, i]) => !i.del)) };
}
const lista = () => Object.keys(srv).every(c => ok[c] || ['charla', 'cambios', 'apren'].includes(c));
function avisar(t, deshacer, ms = 7000) {
  if (deshacer) CH.vuelta = deshacer;
  if (CH.va) { if (!CH.mudo) dice(t, deshacer ? [['Deshacer', () => HACE.deshacer()]] : []); $('aviso').innerHTML = ''; return; } // en la conversación, el aviso y su Deshacer salen ahí mismo
  clearTimeout(tAviso);
  $('aviso').innerHTML = `<span>${E(t)}</span>` + (deshacer ? '<button id="un">Deshacer</button>' : '');
  if (deshacer) $('un').onclick = () => { CH.vuelta = CH.hecho = null; avisar('Listo, volvió como estaba.', null, 3000); deshacer(); };
  if (ms) tAviso = setTimeout(() => $('aviso').innerHTML = '', ms);
}
// Cada documento guarda de a uno y en orden. Si falla, se avisa y vuelve a verse lo que sí está guardado.
function set(p, d) {
  if (!lista()) { avisar('Tus datos aún no cargan: ese cambio no se guardó.'); return false; }
  const [c, i] = p.split('/'); d = unNombre(c, d); anota(p, d); const yo = pend[p] = { d };
  colas[p] = (colas[p] || Promise.resolve()).then(() => d ? db.doc(p).set(d) : db.doc(p).delete())
    .then(() => { if (d) srv[c][i] = d; else delete srv[c][i]; }, e => avisar('No se pudo guardar. Intenta otra vez. ' + (e?.message || ''), null, 12000))
    .then(() => { if (pend[p] === yo) delete pend[p]; deriva(); draw(); });
  deriva();
  return true;
}
// ---------- Registro: cada cambio del horario queda anotado, con lo que hacía falta para deshacerlo ----------
const REG = { frase: '', no: 0, D: [], q: '', anula: null, ver: 0 };
const pelado = ({ i, ...z }) => z, campos = z => z && [z.k || z.date || '', z.s, z.e, z.t, z.c || '', z.l || '', z.mv || ''].join('|');
function anota(p, d) {
  const [c, i] = p.split('/'); if (REG.no || trae || !['cal', 'items', 'days'].includes(c)) return; const a = previo(p), O = [];
  if (c === 'cal') { const A1 = new Map((a?.ev || []).map(z => [z.i, z])), B1 = new Map((d?.ev || []).map(z => [z.i, z])); for (const [j, z] of A1) { const y = B1.get(j); if (!y) O.push({ i: j, a: pelado(z) }); else if (campos(z) !== campos(y)) O.push({ i: j, a: pelado(z), d: pelado(y) }); } for (const [j, z] of B1) if (!A1.has(j)) O.push({ i: j, d: pelado(z) }); }
  else if (c === 'items') { const v = a || base.items?.[i], x = d?.del ? null : d; if (!v?.s && !x?.s || JSON.stringify(v) === JSON.stringify(x)) return; O.push({ it: i, ...v && !v.del ? { a: v } : {}, ...x ? { d: x } : {} }); }
  else { const m = JSON.stringify(a?.mv || null), n = JSON.stringify(d?.mv || null); if (m === n) return; O.push({ dia: i, a: a?.mv || null, d: d?.mv || null }); }
  if (!O.length) return; if (!REG.D.length) { REG.q = CH.va ? REG.frase : ''; REG.j = CH.va && !REG.q; Promise.resolve().then(apunta); } REG.D.push(...O);
}
function apunta() {
  const M1 = new Map(); for (const x of REG.D) { const c = x.i ? 'i' + x.i : x.it ? 't' + x.it : 'd' + x.dia, y = M1.get(c); if (!y) M1.set(c, { ...x }); else { if (x.d) y.d = x.d; else if ('d' in y && x.a) delete y.d; if (!('a' in y) && x.a && !x.d) M1.delete(c); else if (x.a && !y.a) y.a = x.a; } }
  REG.D = []; const D = [...M1.values()].filter(x => x.dia || x.it || campos(x.a) !== campos(x.d)); if (!D.length) return; const an = REG.anula; REG.anula = null;
  const llave1 = (D, inv) => D.map(x => (x.i || x.it || x.dia) + '>' + [x.a, x.d].map(z => x.dia ? JSON.stringify(z) : campos(z) || '')[inv ? 'reverse' : 'slice']().join('>')).sort().join('\n');
  const id = an || (k1 => Object.entries(S.cambios).sort((a, b) => b[1].v - a[1].v).slice(0, 12).find(([, x]) => x.D && !x.x && x.D.length === D.length && llave1(x.D, true) === k1)?.[0])(llave1(D));
  if (id) return void set('cambios/' + id, { ...S.cambios[id], x: Date.now() }); // era deshacer uno anterior
  set('cambios/c' + Date.now().toString(36) + nid().slice(-4), { v: Date.now(), q: REG.q, ...REG.j ? { j: 1 } : {}, r: cuentaCambio(D), n: D.length, ...D.length <= 1500 ? { D } : {} });
}
// El cambio en palabras: "Desayuno: antes 07:30 a 08:00, ahora 08:00 a 08:30. 40 días, del 4 de enero al…".
function cuentaCambio(D) {
  const G = new Map(), pon = (c, k, f) => { const g = G.get(c) || { K: [], f }; g.K.push(k); G.set(c, g); }, h = z => `${typeof z.s === 'number' ? T(z.s) : z.s} a ${typeof z.e === 'number' ? T(z.e) : z.e}`, kd = z => z.k || z.date || null;
  for (const x of D) {
    if (x.dia) { const N = new Set([...Object.keys(x.a || {}), ...Object.keys(x.d || {})]); for (const id of N) if (JSON.stringify(x.a?.[id]) !== JSON.stringify(x.d?.[id])) { const t = S.items[id]?.t?.trim() || 'Un bloque', L = x.d?.[id]; pon('m' + t + JSON.stringify(L), x.dia, `${t}: ${L ? L.length ? 'ahora ' + L.map(h).join(' y ') : 'se quitó' : 'volvió a su hora'}`); } continue; }
    const { a, d } = x, t = (d || a).t.trim(); if (!d) pon('q' + t + h(a), kd(a), `Se quitó ${t}, ${h(a)}`); else if (!a) pon('p' + t + h(d), kd(d), `Se agregó ${t}, ${h(d)}`);
    else { const P1 = []; if (a.t.trim() !== t) P1.push(`ahora se llama ${t}`); if (h(a) !== h(d)) P1.push(`antes ${h(a)}, ahora ${h(d)}`); if (kd(a) !== kd(d)) P1.push(`pasó del ${F(kd(a) || kd(d), { weekday: 'long', day: 'numeric' })} al ${F(kd(d) || kd(a), { weekday: 'long', day: 'numeric' })}`); if ((a.c || '') !== (d.c || '')) P1.push('cambió de color'); if (!P1.length) P1.push('cambió de lugar'); pon('c' + a.t.trim() + P1.join(), kd(d), `${a.t.trim()}: ${P1.join('; ')}`); }
  }
  const f = k => F(k, { day: 'numeric', month: 'long' }), L = [...G.values()].map(({ K, f: tx }) => { const Q = [...new Set(K.filter(Boolean))].sort(); return tx + (Q.length > 1 ? `. ${Q.length} días, del ${f(Q[0])} al ${f(Q.at(-1))}.` : Q.length ? `. ${F(Q[0], { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase())}.` : '.'); }); return L.length > 10 ? [...L.slice(0, 9), `Y ${L.length - 9} cambios más.`] : L;
}
// Deshace un cambio guardado, aunque sea de otro día. Lo que se volvió a tocar después, no se pisa.
function deshaceCambio(id) {
  const x = S.cambios[id]; if (!x?.D || x.x) return dice('Ese cambio ya no se puede deshacer, señor.'); let choca = 0;
  const w = ensayar(pon => { for (const z of x.D) { if (z.dia) { const b = { ...S.days[z.dia] }; if (z.a) b.mv = z.a; else delete b.mv; pon('days/' + z.dia, b); continue; } if (z.it) { pon('items/' + z.it, z.a || null); continue; } const h = calDe(z.i); if (z.d ? !h || campos(h.ev) !== campos(z.d) : h) { choca++; continue; } if (h) sacaCal(pon, z.i); if (z.a) meteCal(pon, { i: z.i, ...z.a }); } return {}; }).w;
  if (!Object.keys(w).length) return dice('Esos bloques ya cambiaron después, señor, así que no los toqué.'); REG.anula = id; callado(() => guardar(w, 'Cambio deshecho.')); dice([di('dsc', 'Listo, señor. Volvió como estaba.', 'Deshecho, señor.'), choca ? `${cuantos(choca, 'bloque lo cambió', 'bloques los cambió')} usted después, y esos no los toqué.` : '']);
}
const cambiosL = () => Object.entries(S.cambios).sort((a, b) => b[1].v - a[1].v), cuandoV = v => { const d = new Date(v), k = K(d); return (k === today() ? 'Hoy' : k === add(today(), -1) ? 'Ayer' : F(k, { weekday: 'short', day: 'numeric', month: 'short' })) + ', ' + T(d.getHours() * 60 + d.getMinutes()); };
function dCambios() {
  const L = cambiosL(), n = 20 + REG.ver * 30; pinta('cCambios', tit('vuelve', 'Cambios del horario', L.length ? cuantos(L.length, 'cambio', 'cambios') : '') + `<div class="cbos">${L.slice(0, n).map(([id, x]) => `<article class="cbo${x.x ? ' no' : ''}"><small>${E(cuandoV(x.v))}</small>${x.m || !x.q ? `<b>${E(x.m || (x.j ? 'Lo hizo Jarvis' : 'Cambio a mano'))}</b>` : ''}${x.r.map(t => `<p>${E(t)}</p>`).join('')}${x.x ? '<small>Deshecho</small>' : x.D ? `<button class="chip" data-a="regNo" data-id="${E(id)}">Deshacer</button>` : ''}</article>`).join('') || nada('Aquí queda anotado cada cambio de su horario: qué cambió, cuándo y con qué frase. Desde aquí también se deshace.')}</div>` + (L.length > n ? '<button data-a="regMas">Ver más</button>' : ''));
}
// Lo que se cambió antes de que existiera este registro.
function siembraReg() {
  if (!lista() || !ok.cambios || trae || cfg().reg0) return; const w = { 'yo/main': { ...S.yo.main, reg0: 1 } }, g = cfg(), v = g.semV || Date.now(), f = k => F(k, { day: 'numeric', month: 'long' }), M1 = PRIV.semanal, M2 = PRIV.trato;
  const ya = Object.keys(S.cambios).length; if (g.sem1 && M1 && !ya) w['cambios/c0sem'] = { v, m: M1.tit, r: [`Desde el ${f(M1.desde)} hasta el ${f(M1.hasta)}:`, ...M1.ev.map(([t, s, e]) => `${t}, ${T(s)} a ${T(e)}`)], n: 0 };
  if (g.trat && M2 && !ya) w['cambios/c0tra'] = { v: v + 1, m: 'Tratamiento agendado', r: [`${M2.noche}: una noche cada ${M2.cada} días, ${M2.dur} minutos, después de la cena.`, `${M2.manana}: la mañana siguiente, al despertar, ${M2.dur} minutos.`, `Hasta el ${f(finTrat())}.`], n: 0 };
  if (g.propio) w['cambios/c0out'] = { v: Math.min(+P(g.propio), Date.now()), m: 'Agenda copiada de Outlook', r: [`${Object.keys(S.cal).length} semanas. Desde ese día la agenda es propia y se cambia aquí.`], n: 0 };
  for (const p in w) set(p, w[p]);
}
// Error propio: antes una frase dictada de corrido podía quedar entera como nombre. Se corrige sola una vez, se avisa y se puede deshacer.
function corrigeT() {
  if (!lista() || trae) return; const D = [], ya = [...cfg().corr || []], largoT = t => t.trim().split(/\s+/).length > 5 && oraciones(t).length > 1;
  const { w } = ensayar(pon => {
  // Un retraso que creó otra actividad: vuelve todo a su sitio y alarga la que correspondía
  for (const [id, x] of cambiosL()) if (x.D && !x.x && x.v > Date.now() - 3 * 864e5 && x.q && !ya.includes(id) && conectado()) {
    const nw = x.D.find(z => z.it && z.d && !z.a && z.d.date && (vacioT(z.d.t) || /demor|tard|retras/.test(sig(z.d.t)) && largoT(z.d.t)) && S.items[z.it]?.t === z.d.t); if (!nw) continue; const f = frase2(x.q.replace(/^\s*jarvis\b[\s,:.]*/i, '')), k = nw.d.date;
    const hv = new Date(x.v), n0 = k === K(hv) ? hv.getHours() * 60 + hv.getMinutes() : 0, dq = duraP(x.q, k, n0), v = dq || demoraP(f.z, k, n0); if (!v?.x) continue; ya.push(id);
    for (const z of x.D) { if (z.dia) { const b = { ...S.days[z.dia] }; if (z.a) b.mv = z.a; else delete b.mv; pon('days/' + z.dia, b); continue; } if (z.it) { pon('items/' + z.it, z.a || null); continue; } const h = calDe(z.i); if (z.d ? !h || campos(h.ev) !== campos(z.d) : h) continue; if (h) sacaCal(pon, z.i); if (z.a) meteCal(pon, { i: z.i, ...z.a }); }
    const y = plan(k).find(y => y.id === v.x.id && y.s === v.x.s), e = y && (dq ? v.e : Math.max(v.e, Math.min(1439, y.s + M(nw.d.e) - M(nw.d.s)))), sigueY = y && dq && k === today() && nowM() < e; if (y) { if (sigueY) aplicaR(pon, k, redistribuye(k, { s: y.s, e }, y.id + '|' + y.s)); cambiaEv(pon, k, y, { s: y.s, e }); D.push(`${nomb(y)} queda ${cuandoD(k)}, de ${T(y.s)} a ${T(e)}.`, sigueY ? 'Quité el bloque que creé por error y acomodé lo que sigue.' : 'Quité el bloque que creé por error y lo demás volvió a su hora.'); } pon('cambios/' + id, { ...x, x: Date.now() });
  }
  for (const [id, x] of Object.entries(S.items)) {
    if (!x?.s || !x.date || x.date < add(today(), -2) || ya.includes(id) || x.t.trim().split(/\s+/).length < 6) continue; const C = oraciones(x.t), i = C.findIndex(c => !c.neg && !c.causa && c.t === 'fut'); if (C.length < 2 || i < 0) continue;
    if (/^(?:demorar|tardar|retrasar|atrasar)$/.test(C[i].inf)) continue; const e = entiende(nucleoT(tarea(C[i]))), t = suyo(e.t) || breve(e.t); if (!t || t.length > 40 || !raices(t).length || t.split(' ').length > 6) continue; const n = { ...x, t, a: area(t) }; pon('items/' + id, n); D.push(`${t} queda ${cuandoD(x.date)}, de ${x.s} a ${x.e}.`); ya.push(id);
    const h = C.find(c => c.t === 'pas' && !c.neg && /entren/.test(sig(c.l))), y = h && plan(x.date).find(y => y.a === 'salud' && !y.f && y.id !== id && /entren/.test(sig(y.t))); if (y && S.days[x.date]?.est?.[y.id + y.s] === undefined) { pon('days/' + x.date, { ...S.days[x.date], est: { ...S.days[x.date]?.est, [y.id + y.s]: 1 } }); D.push(`${nomb(y)} queda cumplido.`); }
  }
  return {}; });
  if (!D.length) return; const v = CH.va, f = REG.frase; CH.va = 1; REG.frase = ''; conf(b => { b.corr = ya; }); guardar(w, 'Corregí un error mío en su agenda.'); CH.va = v; REG.frase = f;
  dice(['Corregí un error mío, señor: entendí mal lo que me dijo y lo anoté como si fuera otra actividad.', ...D], [['Deshacer', HACE.deshacer]]);
}
// ---------- Historial de la conversación: un documento por sesión ----------
const SES = { id: null, ver: 0 };
const limpiaH = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('p,li')].map(x => x.textContent.trim()).filter(Boolean); };
function guardaCharla() {
  if (!lista() || !CH.L.some(m => m.yo)) return; const v = Date.now(); SES.id ||= today() + '-' + v.toString(36);
  const L = CH.L.slice(-150).map(m => m.yo ? { y: m.yo.slice(0, 1500), v: m.v } : { j: [...m.L, ...m.html ? limpiaH(m.html) : []].slice(0, 30), v: m.v, ...m.ya >= 0 && m.b[m.ya] ? { e: m.b[m.ya][0] } : {} }); set('charla/' + SES.id, { v: S.charla[SES.id]?.v || v, L });
}
function pasadas() { // lo conversado antes, de todas las sesiones
  const O = []; for (const [id, d] of Object.entries(S.charla).sort((a, b) => a[1].v - b[1].v)) if (id !== SES.id) for (const m of d.L || []) O.push({ ...m, v: m.v || d.v }); return O;
}
const barreCharla = () => { const lim = Date.now() - 120 * 864e5; for (const [id, d] of Object.entries(S.charla)) if (d.v < lim) set('charla/' + id, null); }; // guarda 4 meses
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
  if (CH.va && !/<(?:input(?![^>]*fT2)|select|textarea)|id="(?:tC|aire)"/.test(c)) { CH.pide = null; return dice(t + (/[.?:]$/.test(t) ? '' : '.'), b.length < 2 && !b[0][1] ? [] : [...b].sort((x, y) => !!y[2] - !!x[2]).map(([n, f, g]) => [n, f || NO1, g]), `<div class="reac">${c}</div>`); }
  $('dt').textContent = t; $('dc').oninput = $('dc').onclick = null; $('dc').innerHTML = c; $('df').innerHTML = '';
  b.forEach(([n, f, g]) => { const e = document.createElement('button'); e.textContent = n; if (g) e.className = 'go fin'; e.onclick = () => { if (f?.() !== false) $('dl').close(); }; $('df').append(e); });
  if (!$('dl').open) $('dl').showModal();
}
const cuando = n => (n.wd ? 'Cada ' + (n.wd.length === 7 ? 'día' : lista3(n.wd.map(d => NOM[d]))) : F(n.k)) + (n.s == null ? '' : ', ' + T(n.s) + ' a ' + T(n.e));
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
  let Ls = txt.split('\n').map(x => x.trim()).filter(Boolean);
  if (!Ls.length) return;
  if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
  // Lo que se conversa va a Jarvis, frase por frase. Solo una lista de cosas por hacer abre la propuesta de varias.
  const tarea = l => { if (raroV(l)) return false; if (esNota(l) !== null || SIN_FECHA.test(l)) return true; const z = limpia(l), q = preguntaA('jarvis ' + l); return !esPreg(l) && !SI.test(z) && !NOPE.test(z) && !NOMBRE.test(z) && !INTERR.test(z) && (!q || q === 'nose') && !soloCuenta(l); };
  if (Ls.length === 1 || !Ls.every(tarea)) { listo?.(); for (const l of Ls) if (Ls.length === 1 || !/^\W*(?:ok|okay|ya|bueno|(?:oye |hola )?jarvis)\W*$/i.test(l)) conversa(l); return; }
  // Varias líneas: una idea por línea, todas juntas en una propuesta.
  Ls = Ls.map(x => x.replace(/^(oye |hola )?jarvis\b[\s,:.]*/i, '')).filter(Boolean);
  if (esNota(Ls.at(-1)) === '') Ls = [Ls.slice(0, -1).join('. ') + ', agrégalo como nota']; // la orden sola al final vale para todo
  Ls = sueltas(Ls); if (!Ls.length) return listo?.();
  agendar(Ls.map(l => lee1(l)), listo);
}
// Guarda las notas y lo que no tiene fecha. Devuelve lo que falta agendar.
function sueltas(Ls) {
  const No = Ls.map(esNota), Nt = No.filter(Boolean); Ls = Ls.filter((_, i) => No[i] === null);
  if (No.includes('')) avisar(CH.va ? 'Dígame también qué quiere guardar como nota.' : 'Escribe también qué quieres guardar como nota.');
  if (Nt.length) guardar(Object.fromEntries(Nt.map(comoNota)), Nt.length === 1 ? 'Guardado como nota.' : Nt.length + ' notas guardadas.');
  const Sf = Ls.filter(l => SIN_FECHA.test(l)).map(l => entiende(l.replace(SIN_FECHA, ' ')).t);
  if (Sf.length) guardar(Object.fromEntries(Sf.map((t, i) => ['lista/' + nid(), { t, n: Date.now() + i, d: false, dur: lugar(t) ? 60 : 30 }])), lista3(Sf) + (Sf.length === 1 ? ' queda' : ' quedan') + ' en Sin fecha.');
  return Ls.filter(l => !SIN_FECHA.test(l));
}
const pideAlgo = l => INICIO.slice(1, -1).some(re => re.test(limpia(l)));
// "Recuérdame sacar la ropa cuando llegue a casa": un pendiente corto a esa hora, nunca en el pasado ni moviendo nada.
const comoMini = (r, l) => { if (!/^(?:recuerdame|avisame|acuerdame|hazme acordar)\b/.test(sig(l).trim()) || /\d/.test(l) || diaDe(limpia(l)) || r.wd || ['familia', 'salida', 'salud'].includes(area(r.t))) return r; const casa = /\bcasa\b/.test(limpia(l)), v = casa && plan(today()).filter(x => /^(regres|volver)/.test(sig(x.t))).at(-1), ref = casa ? v && v.e : r.dicho ? r.s : null; Object.assign(r, { mini: true, nota: false, sug: false, dur: 10, k: today(), s: ref || null, por: ref ? casa ? 'Cuando llegue a casa.' : r.por : '' }); if (r.s !== null && r.s < nowM()) r.s = Math.min(1435, Math.ceil(nowM() / 5) * 5 + 5); if (r.s === null) Object.assign(r, ratoMini(r.t, r.k)); return r; };
// Si ya existe esa actividad, se llama igual: "proyecto ia" es Proyecto IA
const conNombre = r => { const R = raices(r.t).sort().join(); if (R) for (let i = 0; i < 8; i++) { const x = plan(add(today(), i)).find(x => !x.f && raices(x.t).sort().join() === R); if (x) { r.t = nomb(x); return r; } } const b = suyo(r.t) || breve(r.t); if (b !== r.t) { r.tl = breve(r.t, true); r.t = b; } return r; };
const enRato = r => { if (!r.rato) return ratoMini(r.t, r.k); const n = r.k === today() ? nowM() + 5 : 0, a = Math.max(r.rato.a, Math.ceil(n / 15) * 15), g = gaps(plan(r.k), a, r.rato.b).find(g => g[1] - g[0] >= 10); return { s: Math.min(g ? g[0] : a, 1420), por: 'es ' + r.rato.n.replace(/^temprano$/, 'temprano') + ', como dijo' }; };
const lee1 = (l, prev = null) => { const r = conNombre(entiende(l, view === 'hoy' && cur > today() ? cur : today(), prev)); if (!r.rato && !r.wd && !pideAlgo(l) && !/^\S+(ar|er|ir)(me|te|se|lo|la|los|las|le)?\b/.test(sig(r.t)) && parecenota(l, { ...r, d: r.hd })) return { ...r, nota: true, orig: l }; if (r.mini && r.s === null) Object.assign(r, enRato(r)); else buscaHora(r); return r; };

// ---------- La conversación de "Surgió algo" ----------
// CH.L: mensajes. { yo } es lo que dijo el usuario; { L, html, b } es la respuesta, con sus botones [texto, qué hace, principal].
const CH = { L: [], va: 0, pide: null, hecho: null };
const dice = (L, b = [], html = '') => { CH.L.push({ L: pule([L].flat()), html, b, v: Date.now() }); if (view !== 'hablar') { CH.nuevo = true; Promise.resolve().then(draw); } if (CH.L.length > 200) CH.L.splice(0, CH.L.length - 200); dCharla(); };
const enCharla = f => { CH.va++; try { return f(); } finally { CH.va--; } };
const rapidas = () => { const h = chipsH(); if (h) return h; const { act, sigue } = ahoraY(), v = act && S.days[today()]?.est?.[act.id + act.s] !== undefined, o = []; if (act) o.push(v ? `Ya terminé ${nomb(act)}` : `Estoy empezando ${nomb(act)}`); else if (sigue && sigue.s - nowM() < 40) o.push(`Estoy empezando ${nomb(sigue)}`); return [...o, '¿Qué me recomiendas?', '¿Qué tan productivo voy?', ...[['¿Qué libro me recomiendas?', 'Dame una frase'], [gimsP().length ? '¿Qué horario de entreno me sugieres?' : '¿Qué ejercicios hago hoy?', 'Cuéntame un chiste'], ['¿Cuánto gasté este mes?', 'Dame un consejo de finanzas']][diaN(today()) % 3], '¿Qué puedes hacer?'].slice(0, CH.L.length ? 4 : 6); };
function dCharla(baja = true) {
  const PS = pasadas(), nP = 30 + SES.ver * 60, viejo = PS.slice(-nP); let dU = ''; const sep = v => { const k = K(new Date(v)); if (k === dU) return ''; dU = k; return `<p class="fechaC">${k === today() ? 'Hoy' : k === add(today(), -1) ? 'Ayer' : E(F(k))}</p>`; };
  const antesH = (PS.length > nP ? '<button class="chip" data-a="chMas">Ver mensajes anteriores</button>' : '') + viejo.map(m => sep(m.v) + (m.y ? `<p class="yo1 vj">${E(m.y)}</p>` : `<div class="el1 vj">${m.j.map(t => `<p>${E(t)}</p>`).join('')}${m.e ? `<small>Eligió: ${E(m.e)}</small>` : ''}</div>`)).join('') + (viejo.length || CH.L.length ? sep(CH.L[0]?.v || Date.now()) : '');
  const n = CH.L.length - 1, h = CH.L.map((m, i) => m.yo ? `<p class="yo1">${E(m.yo)}</p>` : `<div class="el1${i === n ? ' ult' : ''}">${(q => m.L.slice(0, q).map(t => `<p>${E(t)}</p>`).join('') + (m.html || '') + m.L.slice(q).map(t => `<p>${E(t)}</p>`).join(''))(m.html && /\?$/.test(m.L.at(-1)) ? m.L.length - 1 : m.L.length)}${m.sal ? `<p class="sal">${E(m.sal)}</p>` : ''}${m.b.length ? `<div class="fila">${m.b.map(([t, , g], j) => `<button data-a="ch" data-i="${i}" data-n="${j}" ${m.ya !== undefined || i !== n && m.b.some(b => b[2]) ? 'disabled' : ''} class="${g ? 'go' : 'chip'}" aria-pressed="${m.ya === j}">${E(t)}</button>`).join('')}</div>` : ''}</div>`).join('')
    || `<div class="el1 ult"><p>${franja() === 'dias' ? 'Buenos días' : franja() === 'tardes' ? 'Buenas tardes' : 'Buenas noches'}, señor. Dígame qué surgió, qué está haciendo o qué necesita saber.</p></div>`;
  pinta('charla', antesH + h); if (CH.L.length) crece(); if (baja) { const c = $('charla'); c.scrollTop = c.scrollHeight; }
  pinta('rapidas', rapidas().map(t => `<button class="chip" data-a="di">${E(t)}</button>`).join('') + (n >= 0 ? '<button class="chip" data-a="chX">Nueva conversación</button>' : ''));
}
const NO1 = () => { const o = noEraY(); CH.pide = null; dice(di('no1', 'Muy bien, señor. No cambié nada.', 'Entendido, señor. Lo dejo como estaba.', 'De acuerdo, señor. Todo sigue igual.'), o ? [['No era lo que pedí', () => ayudaY(o.o, CH.L.length, o)]] : []); };
const SI = /^(?:si|claro|dale|ok|okay|ya|perfecto|hazlo|agendalo|agendala|agregalo|agregala|ponlo|confirmo|confirmado|de acuerdo|adelante|esta bien|correcto|exacto|va|obvio|guardalo|aplica|acepto|me parece|bueno|afirmativo|por supuesto|asi es|asi)(?:\s+(?:si|claro|dale|por favor|senor|jarvis|hazlo|agendalo|esta bien|bien|perfecto|asi|gracias|adelante|ponlo))*$/, NOPE = /^(?:no|nada|cancelalo|cancela|olvidalo|dejalo(?: asi)?|mejor no|asi no|no gracias|no lo hagas|no no|ninguno|ninguna)(?: gracias| jarvis| senor)?$/;
function conversa(txt) {
  { const F1 = frasesV(txt); if (F1.length > 1) return F1.forEach(conversa); } // varias preguntas juntas: una respuesta a cada una
  if (view !== 'hablar') A.ver({ v: 'hablar' });
  CH.L.push({ yo: txt, v: Date.now() }); const n = CH.L.length; if (!SI.test(limpia(txt)) && !NOPE.test(limpia(txt))) REG.frase = txt.trim().slice(0, 200);
  abreH(txt); enCharla(() => responde(txt)); cierraH(); notaH(); if (ayudaY(txt, n)) dCharla(); if (CH.L.length === n) dCharla(); const mu = CH.L.at(-1); if (mu.L && !mu.espera && !mu.sal && CH.L.length > n) { const x = sazon(sig(txt), mu); if (x) { mu.sal = x; dCharla(); } } guardaCharla();
  if (CON_VOZ && !CV.on && !CH.L.at(-1).yo) hablar(CH.L.at(-1).L);
}
const quiere = l => intencionJ(l) || intencionG(l) || intencionX(l) || intencionR(l) || intencionT(l) || intencionE(l) || intencionC(l) || intencion(l) || intencion2(l);
function responde(txt) {
  txt = txt.replace(/influencer(?: ia\b|(?= (?:a|de|del|para|hoy|mañana|el)\b)|$)/gi, 'Proyecto IA'); if (refiereC(txt)) return;
  txt = comoPersona(aclara(txt.replace(/^\s*(?:(?:oye|hola|ok|bueno)[\s,]+)?jarvis\b[\s,:.]*/i, '').trim() || txt)); if (!CH.pregunta && opina1(txt)) return HACE.cuentaH({ l: txt });
  const l = (reescribe(txt.replace(/^\s*(?:(?:oye|hola|ok|bueno)[\s,]+)?jarvis\b[\s,:.]*/i, '').replace(/(\S)[\s,]+jarvis\W*$/i, '$1').trim() || txt)), z = limpia(l), aEl = NOMBRE.test(sig(txt)), ult = [...CH.L].reverse().find(m => m.b), p = CH.pide;
  // Contesta a lo que se le preguntó
  if (ult && ult.ya === undefined && ult.b.length) {
    if (SI.test(z)) { const j = ult.b.findIndex(b => b[2]); if (j >= 0) return A.ch({ i: CH.L.indexOf(ult), n: j }); if (p) return dice('¿Cuál prefiere, señor?', ult.b); }
    if (NOPE.test(z) && (p || ult.b.some(b => b[2]))) { const j = ult.b.findIndex(b => b[1] === NO1 || /^(No|Dejar)/.test(b[0])); if (j >= 0) return A.ch({ i: CH.L.indexOf(ult), n: j }); ult.ya = -1; return NO1(); }
    const j = z.length > 2 ? ult.b.findIndex(b => limpia(b[0]) === z) : -1; if (j >= 0) return A.ch({ i: CH.L.indexOf(ult), n: j });
    if (CV.on && z.split(' ').length < 7) { const R = raices(z), J = R.length ? ult.b.map((b, i) => R.every(r => raices(b[0]).includes(r)) ? i : -1).filter(i => i >= 0) : []; if (J.length === 1 && R.length >= raices(ult.b[J[0]][0]).length / 2) return A.ch({ i: CH.L.indexOf(ult), n: J[0] }); } // eligió una opción hablando
  }
  if (corrigeC(l) || horasC(l)) return;
  if (sigueEv(z) || esPreg(l) && diaP(z)) return; { const v = !CH.pregunta && intencionD(l); if (v) return HACE[v.q](v); } if (hiloResponde(l)) return; // depende de lo que venían hablando
  if (CH.pregunta && INTERR.test(z)) CH.pregunta = null; // cambió de tema con una pregunta
  { const v = (!CH.pregunta || /[¿?]/.test(l)) && !ordenRango(l) && (duraP(l) || intencionJ(l) || intencionG(l) || intencionH(l) || intencionP(l)); if (v) { CH.pregunta = null; return HACE[v.q](v); } }
  if (p?.R.length === 1) { const o = retoque(l, p.R[0]); if (o) return p.cam ? enLugar(p.cam, p.R[0], o) : ajusta(p.R[0], o); }
  const h = CH.hecho; if (!p && h && Date.now() - h.t < 3e5) { const o = !intencionT(l) && !intencionE(l) && !intencionC(l) && !intencion(l) && retoque(l, h.r); if (o && !CH.pregunta) { CH.hecho = null; return enLugar(h.vuelve, { ...h.r }, o); } }
  if (p && /^(?:borralo|borrala|quitalo|quitala|cancelalo|cancelala|eliminalo)$/.test(z)) return NO1();
  CH.pide = null; if (/^(a dormir|me voy a dormir|hasta manana)$/.test(z) || z === 'buenas noches' && (nowM() > 1140 || nowM() < 240)) return cuenta('adios');
  if (ofrece && SI.test(z)) return cuenta(ofrece);
  // Lo que contó en pasado de un día por nombre no es algo por agendar
  if (/^(?:el )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?: pasado)? (?:termine|sali|llegue|me acoste|dormi|me quede|estuve|trabaje)\b/.test(z)) return dice(['Entendido, señor. Eso ya pasó, así que no lo agendo.', 'Si quiere, lo marco: dígame qué bloque hizo o no hizo ese día.']);
  // Le faltaba saber qué agendar
  if (CH.pregunta) { const f = CH.pregunta; CH.pregunta = null; if (!NOPE.test(z) && !/[¿?]/.test(l)) return f(l); }
  // Dos cosas en una frase: "ya terminé de entrenar y voy a bañarme"
  // "Hice 20 minutos de cardio": ya lo hizo, no es algo por agendar
  if (/^(?:hoy |ayer )?(?:hice|corri|camine|nade|estudie|limpie|cocine|jugue|repare|arregle|compre|visite|medite|practique|lave|entregue|envie)\b/.test(z) && !/[¿?]/.test(l) && !bloqueHoy(l) && !intencionX(l)) return HACE.yaHice({ t: l.trim().replace(/^(?:hoy|ayer)\s+/i, '').replace(/[.!]+$/, ''), v: z.replace(/^(?:hoy|ayer) /, '').split(' ')[0] });
  if ((esPreg(l) || /^(?:y )?(?:eso|esto) (?:me toca|es|era)\b/.test(z)) && (diaP(z) || !quiere(l) && respondeEv(l))) return; // pregunta por algo de su agenda
  if (/^(?:estoy|ando|estaba) (?:pensando|viendo si|dudando)\b/.test(z) && !entiende(l).dicho && !entiende(l).f) return HACE.cuentaH({ l });
  if (paraCuando(l)) return;
  if (deCorrido(l)) return;
  if (!ordenRango(l) && orden(txt.replace(/^\s*(?:(?:oye|hola|ok|bueno)[\s,]+)?jarvis\b[\s,:.]*/i, ''))) return;
  const V = varias(l); if (V) { for (const x of V) { CH.pide = null; responde(x); } return; }
  const q = quiere(l); if (q) return cumple(q, l);
  const pide1 = pideAlgo(l) || /^(agenda|busca|encuentra)/.test(z), pq = preguntaA(l) || (aEl || !pide1 && (/[¿?]/.test(l) || z.split(' ').length < 7 || /^(que|cual|como|cuando|cuanto|dime|cuentame|muestra)/.test(z)) ? preguntaA('jarvis ' + l) : null);
  if (pq === 'calla') return A.chX(); if (pq && pq !== 'nose') return cuenta(pq);
  if (pq === 'nose' && (/[¿?]/.test(l) || /^(que|cual|como|cuando|cuanto|quien|donde|por que)\b/.test(z))) return dice([di('nose', 'Eso se me escapa, señor. Lo mío es su agenda.', 'No tengo esa respuesta, señor, y prefiero no inventarla.', 'Me temo que eso está fuera de mis funciones, señor.'), 'Si es algo por hacer, lo puedo anotar.'], [['Agendarlo', () => propon([lee1(l.replace(/[¿?]/g, ''))])], ['Guardarlo como nota', () => guardar(Object.fromEntries([comoNota(l)]), 'Guardado como nota.')]]);
  const Q = sueltas([l]); if (!Q.length) return;
  const R1 = ordenRango(l); if (R1) return sinOficina(R1);
  const S1 = entiende(l); if (S1.s === null && !S1.wd && (S1.a === 'salida' || PRIV.salida && sig(l).includes(sig(PRIV.salida))) && S1.k > today() && !/^(?:cen(?:a|ar)|alm[ou]\w+|desayun\w+)\b/.test(sig(S1.t))) return planSalida(S1.k, !/\bsin (entren|gym)/.test(sig(l)));
  if (/^mejor (?:a las?|el|en la|manana|pasado|por la) /.test(z)) { const a = z.slice(6), pone = (x, k) => ordenCambio(`pasa ${x}${k && desvio(k) ? ' del ' + F(k, { day: 'numeric', month: 'long' }) : ''} ${/^a /.test(a) ? a : 'a ' + a}`); if (CH.tema && pone(nomb(CH.tema.x), CH.tema.k)) return; CH.pregunta = x => pone(x.replace(/^\s*(?:el|la|los|las|mi)\s+/i, '')) || dice('No encuentro esa actividad en su agenda de hoy, señor.'); return dice('¿Qué actividad paso, señor?'); }
  if (CH.tema && /^(?:cancelalo|quitalo|borralo|pasalo|muevelo|cambialo|atrasalo|adelantalo|pasala|muevela|cancelala)\b/.test(z)) { const v = { pasalo: 'pasa', muevelo: 'mueve', cambialo: 'cambia', atrasalo: 'atrasa', adelantalo: 'adelanta' }[z.split(' ')[0].replace(/la$/, 'lo')] || 'cancela', d = desvio(CH.tema.k); return ordenCambio(`${v} ${nomb(CH.tema.x)}${d ? ' del ' + F(CH.tema.k, { day: 'numeric', month: 'long' }) : ''} ${z.split(' ').slice(1).join(' ')}`) || dice('Ya no encuentro ese bloque, señor.'); }
  const T1 = ordenTipo(l), en1 = T1?.ent === false && T1.k === today() && nowM() >= tipoD(T1.k).ini && plan(T1.k).find(x => x.a === 'salud' && x.e > nowM()); if (en1) return HACE.noHizo({ k: T1.k, x: en1, fut: true }); if (T1) { const t = tipoD(T1.k), q = { ...t, ...T1 }; if (q.ofi === t.ofi && q.ent === t.ent) return dice(`Ya está así, señor. ${Hoy(T1.k)}: ${nomTipo(t).toLowerCase()}.`); dice('Le muestro cómo quedaría ese día, señor. Revíselo y confírmelo en la ventana.'); return cambiarTipo(T1.k, T1); }
  if (ordenCambio(l)) return;
  if (/^(?:agenda|agendar|agrega|crea|pon|anade|programa|quiero agendar|necesito agendar)(?:me)?(?: (?:algo|un|una|otro|nuevo|nueva|evento|actividad|cita|bloque|recordatorio))*$/.test(z)) { CH.pregunta = t => responde(/^(?:agenda|crea)/.test(t) ? t : 'agenda ' + t); return dice(di('que1', 'Con gusto, señor. ¿Qué agendo, y cuándo?', 'Claro, señor. Dígame qué y para cuándo.')); }
  // Pide cambiar algo que no se entendió: mejor preguntar que agendar un disparate. También puede enseñarle.
  if ((CAMBIA.test(z) || /\b(?:cambia(?:lo|la)|cambies|ajusta(?:lo|la)|modifica(?:lo|la)|corrigelo)\b/.test(z)) && !((S1.f || S1.s !== null) && /^(?:quiero |necesito |debo |tengo que )?\S+(?:ar|er|ir)\b/.test(z))) { const dic1 = l; return dice(['Entendí que quiere cambiar algo, señor, pero no qué ni cuándo.', 'Dígamelo con el nombre del bloque y la fecha. Por ejemplo:'], [['Enseñarle esta frase', () => { CH.pregunta = t => ordenAjuste(`cuando diga ${dic1.replace(/[,:]/g, ' ')}, haz: ${t}`); dice('¿Qué debo hacer cuando me diga eso, señor? Dígamelo con otras palabras.'); }], ['Ver todo lo que puedo cambiar', () => HACE.ordenes()]], `<ul class="mut">${AYUDA2.slice(0, 5).map(t => `<li>${E(t)}</li>`).join('')}</ul>`); }
  // Cuenta algo, no pide nada: "el jefe está de mal humor", "ya es tarde"
  if (!pide1 && S1.s === null && !S1.f && !S1.wd && !S1.mini && CUENTA.test(z)) return HACE.charla({ h: CHARLA2.at(-1) }, l);
  if (!pide1 && soloCuenta(l)) return HACE.cuentaH({ l });
  // Una pregunta nunca se agenda sola: se contesta o se dice que no se sabe
  if (esPreg(l) && !pide1 && !PIDEP.test(z) && S1.s === null) { if (respondeEv(l, true) || dudaH(l)) return; return dice(['No estoy seguro de haberle entendido, señor.', '¿Me lo pregunta de otra forma? No agendé nada.']); }
  const R = []; for (const x of parte(l)) R.push(Object.assign(lee1(x.l, x.sigue && R.length && R.at(-1).s !== null && !R.at(-1).mini ? R.at(-1) : null), { sig: x.sigue, hereda: x.hereda })); for (let i = 1; i < R.length; i++) if (R[i].hereda && !R[i].f && !R[i].wd && R[i - 1].f) Object.assign(R[i], { k: R[i - 1].k, f: true });
  // Lo que va antes de algo con hora o con día, se acomoda a eso.
  for (let i = R.length - 2; i >= 0; i--) { const a = R[i], b = R[i + 1]; if (a.dicho || a.mini || a.wd || a.nota || b.mini || b.wd || b.nota) continue; if (b.f && !a.f) Object.assign(a, { k: b.k, f: true }, a.s === null ? {} : { s: null }); if (b.dicho && b.s !== null && a.k === b.k) Object.assign(a, { s: Math.max(0, b.s - a.dur), f: true, dicho: true, por: `Justo antes de ${b.t}.` }); }
  comidaLuego(R);
  if (R.length === 1 && /^imprevisto$/i.test(R[0].t) && !/imprevisto/.test(z) && R[0].f) { const d = l.replace(/[¿?.]+/g, '').trim(); CH.pregunta = x => responde(`agenda ${x.replace(/[.]+$/, '')} ${d}`); return dice([`¿Qué pongo ${cuandoD(R[0].k)}${R[0].s === null ? '' : ' a las ' + T(R[0].s)}, señor?`]); } // dijo cuándo, pero no qué
  if (R.length === 1) comoMini(R[0], l);
  propon(R);
}
// Una comida que va "después" de algo es a su hora de siempre, no pegada a lo anterior
function comidaLuego(R) {
  for (const x of R) { // "almorzar con mi mamá el domingo": a la hora de esa comida, no en el primer hueco
    const c = [/^(?:alm[ou]\w+)/, /^desayun\w+/, /^cen(?:a|ar)\b/].findIndex(re => re.test(sig(x.t))); if (x.s !== null || x.mini || x.wd || x.nota || c < 0 || x.k < today()) continue; const b = plan(x.k).find(y => !y.f && y.a === 'comida' && [/^alm[ou]/, /^desayun/, /^cen/][c].test(sig(y.t))), h = b ? b.s : [780, 480, 1200][c]; if (x.k === today() && h < nowM()) continue;
    x.s = h; x.f = x.dicho = true; x.por = b ? `En el horario de ${nomb(b)}.` : 'A su hora de siempre.'; if (b) x.quita = { k: x.k, id: b.id, s: b.s };
  }
  for (const x of R) if (x.sig && x.a === 'comida' && !/\d/.test(x.t)) { const b = plan(x.k).find(y => !y.f && y.a === 'comida' && (nombra(y.t, raices(x.t)) || /^alm[ou]/.test(sig(x.t)) && /^alm[ou]/.test(sig(y.t)) || /^cen/.test(sig(x.t)) && /^cen/.test(sig(y.t)) || /^desayun/.test(sig(x.t)) && /^desayun/.test(sig(y.t)))), h = b ? b.s : /^almorz|^almuerz/.test(sig(x.t)) ? 780 : null; if (h > x.s) { x.s = h; x.por = b ? `En el horario de ${nomb(b)}.` : 'A la hora de almuerzo.'; if (b) x.quita = { k: x.k, id: b.id, s: b.s }; } }
}
// Varias oraciones dichas de corrido: marca lo hecho, agenda solo lo que hará y contesta todo junto, como una persona.
let enPartes = 0;
const SINBLOQUE = /^(?:quedar|levantar|despertar|dormir|sudar|sentir|ver|estar|tener|poder|querer|llegar|salir|ir|venir|encontrar|decir|dar)$/;
function deCorrido(l) {
  if (enPartes || /[¿?]/.test(l) || /^\s*(?:nota|anota|apunta|cuando (?:te |yo )?diga)\b/i.test(l)) return false; { // "Quedé con unos amigos para jugar fútbol el viernes" es jugar fútbol con unos amigos, el viernes
    const m = l.match(/^(.*?)\bqued(?:é|e|amos) con (.+?) (?:para|en|de) (\S+(?:ar|er|ir)(?:nos)?)(?=\s|$)(.*)$/i); if (m && m[2].split(' ').length < 6) { const h = m[4].search(/\s(?:hoy|ma[nñ]ana|pasado|el|este|en|por|a las?|antes|despu[eé]s|al)\s/i), o = h < 0 ? m[4] : m[4].slice(0, h); enPartes++; try { const n0 = CH.L.length; responde(`${m[3].replace(/nos$/i, '')}${o} con ${m[2]}${h < 0 ? '' : m[4].slice(h)}`); junta(n0, [di('invi', 'Qué buen plan, señor.', 'Suena bien, señor.')]); } finally { enPartes--; } return true; } }
  const C = oraciones(l); if (!C.length) return false;
  { const m = l.match(/^\s*(.+?)\s+(?:me|nos) invit(?:[oó]|aron) a(?: comer)? (?!la\b)(\S+(?:ar|er|ir)\b.*|(?:su|una?|el|al)\b.*)$/i); if (m && oraciones(m[1]).length === 0) { const w = m[2].split(' '), v = /(?:ar|er|ir)$/i.test(w[0]); enPartes++; try { const n0 = CH.L.length; responde(v ? `${w[0]} con ${m[1].replace(/^(?:hoy|ayer)\s+/i, '')} ${w.slice(1).join(' ')}` : `ir ${/^al?\b/i.test(m[2]) ? '' : 'a '}${m[2]}`); junta(n0, [di('invi', 'Qué buen plan, señor.', 'Suena bien, señor.')]); } finally { enPartes--; } return true; } }
  const plan1 = c => !c.neg && !c.causa && ['fut', 'pre', 'tengo'].includes(c.t), P1 = C.filter(plan1), z = limpia(l), alarga = z.match(/\b(?:demorar\w*|tardar\w*|quedar\w*|demoro|tardo|quedo)\b.*?\b(\d+(?:\.\d+)? ?(?:h|horas?|min|minutos))\b(?: mas)?(?: (?:en|con) (?:el |la |mi )?(.+))?$/);
  if (alarga && C.length < 3 && alarga[2]) { const x = bloqueHoy(alarga[2]); if (x) { enPartes++; try { return !!ordenCambio(`se alargó ${nomb(x)} ${alarga[1]}`); } finally { enPartes--; } } }
  if (C.length === 1 && C[0].t === 'pas' && !C[0].neg && /^(?:terminar|acabar|entregar|completar|enviar|mandar|presentar)$/.test(C[0].inf) && !quiere(l) && !/\b(?:ayer|anoche)\b/.test(z)) { HACE.yaHice({ t: C[0].s.replace(/ que .*$/, '').replace(/^ya\s+/i, ''), v: C[0].inf }); return true; }
  { // "Ya no voy a ir al dentista", "no voy a poder terminar el proyecto": se quita o se marca, no se agenda
    const c = C[0]; if (C.length === 1 && c.neg && /^(?:fut|pre|ctx)$/.test(c.t) && /\b(?:voy a|ire|podre|puedo|alcanzo|alcanzare)\b/.test(z) && !/\b(?:manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(z) && !/\b(?:oficina|presencial|virtual)\b/.test(z) && !ordenRango(l) && !ordenTipo(l) && ![intencionT, intencionE, intencionC, intencion].some(f => f(l))) {
      const t = quedo(c).replace(/^(?:poder|alcanzar(?: a)?)\s+/i, ''), R = raices(t); if (!R.length) return false; const x = bloqueHoy(t); if (x) { HACE.noHizo({ k: today(), x, fut: x.s > nowM() }); return true; }
      const i = miniDe(t); if (i) { const { id, ...x1 } = i; callado(() => guardar({ ['lista/' + id]: null }, 'Quitado.')); return dice(di('qmini', `De acuerdo, señor. Quité ${x1.t} de sus pendientes.`, `Listo, señor. ${x1.t} ya no está en sus pendientes.`), [['Deshacer', HACE.deshacer]]), true; } for (let d = 1; d < 21; d++) { const y = plan(add(today(), d)).find(y => !y.f && nombra(y.t, R)); if (y) return !!ordenCambio(`cancela ${nomb(y)} del ${F(add(today(), d), { day: 'numeric', month: 'long' })}`); }
      return dice(di('noag', 'De acuerdo, señor. No estaba en su agenda, así que no hay nada que quitar.', 'Entendido, señor. No lo tenía agendado.')), true;
    } }
  if (C.length === 1) { // una sola: se dice como tarea, sin motivos ni rodeos
    const c = C[0]; if (alarga || !plan1(c) || !(c.fin === c.h && c.t === 'fut' || / (?:porque|ya que|puesto que|es que) | para (?:que )?\S+(?:ar|er|ir)(?:me)?$/.test(z) || llano(l) !== l.normalize('NFC').replace(/\s+/g, ' ').trim())) return false;
    const t = nucleoT(tarea(c)); if (t.length < 3 || sig(t) === z) return false; enPartes++; try { responde(t); } finally { enPartes--; } return true;
  }
  const otras1 = C.filter(c => !plan1(c)); if (!otras1.length) return false; // solo planes: ya se leen bien juntos
  const n0 = CH.L.length, dic = [], cola = []; let prev = null, falta = null, sitio = null; const dur1 = z.match(/\bdormi (?:solo |como |unas )?(\d+(?:\.\d+)?) ?h/); if (dur1 && /\b(?:despert|levant)/.test(z) && !P1.length) { const b = nowM() - nowM() % 5; return HACE.sueno({ a: b - Math.round(dur1[1] * 60), b }), true; } enPartes++;
  try {
    const com = comenta(otras1.map(c => limpia(c.l)).join(' ')); if (com) dic.push(com); const siente = c => { const q = intencion(c.s); if (q?.q === 'siento') { if (com) dic.splice(dic.indexOf(com), 1); HACE.siento(q, c.s); return true; } return false; };
    for (const c of otras1) {
      const w = limpia(c.s), lg = lugar(c.s); if (lg) sitio = (c.s.match(/\b(?:del|al|a la|de la|en el|en la)\s+\S+/i) || [''])[0].replace(/^del\b/i, 'al').replace(/^(?:de|en) la\b/i, 'a la').replace(/^en el\b/i, 'al'); if (c.neg || c.inf === 'olvidar') { if (c.causa) continue; prev = quedo(c); let x = bloqueHoy(prev); if (x?.a === 'ruta' && /entren|gym|gimn/.test(sig(prev + x.t))) x = entDe(today())[0] || x; if (!x) continue; if (P1.length) falta = x; else HACE.noHizo({ k: today(), x, fut: x.s > nowM() }); continue; }
      if (c.causa) continue; if (c.t === 'ctx') { siente(c); continue; } if (c.t === 'pas') { const q = intencion(c.s); if (q && ['leo', 'mini'].includes(q.q)) { HACE[q.q](q, c.s); continue; } } if (c.t !== 'pas' && c.t !== 'ger') continue;
      const acc = c.fin !== c.h ? sig(c.W[c.fin]).replace(/me$/, '') : c.inf, t = [acc, ...c.W.slice(c.fin + 1)].join(' '), hecho = c.t === 'pas' && !SINBLOQUE.test(acc), x = hecho && !/\b(?:ayer|anoche)\b/.test(w) && (bloqueHoy(t) || bloqueHoy(acc));
      if (x && x.s <= nowM() + 90) { if (estado(today(), x).v !== 1) { callado(() => HACE.termina({ k: today(), x })); const m = CH.L.at(-1); m.L.splice(1); m.b = m.b.filter(b => b[0] === 'Deshacer'); } else dic.push(di('he_' + acc, HECHO1[acc] || ['Bien, señor.'])); }
      else if (hecho && !com) dic.push(di('he_' + acc, HECHO1[acc] || ['Muy bien, señor.', 'Bien hecho, señor.']));
      else if (c.t === 'pas' && !P1.length) { const q = intencion(c.s); if (q?.q === 'termina') HACE.termina(q, c.s); }
    }
    let ant = prev; const T1 = []; for (const c of P1) { const b = C[C.indexOf(c) - 1], g = b && !plan1(b) && b.W.slice(b.fin + 1).join(' ').match(/^(una?|el|la|los|las|mi|mis|unos|unas) ([a-zñáéíóú]{3,})/i); if (g) c.obj = ({ un: 'el', una: 'la', unos: 'los', unas: 'las' }[g[1].toLowerCase()] || g[1]) + ' ' + g[2]; if (c.t === 'tengo' && /\blibres?$/.test(limpia(c.s))) { const q = intencion(limpia(c.s)); if (q) { HACE[q.q](q, c.s); continue; } } let t = nucleoT(tarea(c, ant)); if (sitio && /^ir(?: (?:el|este|hoy|manana|en|por|a las?) .*)?$/.test(sig(t)) && !/^ir a (?!las? \d)/.test(sig(t))) t = t.replace(/^ir/i, 'ir ' + sitio); if (/^ir(?:me)? (?:temprano a (?:mi )?casa|a (?:mi )?casa temprano)/.test(sig(t))) { cola.push('¿A qué hora sale? Así corro lo demás.'); CH.pregunta = x => responde('salgo del trabajo ' + (/^\d/.test(sig(x)) ? 'a las ' : '') + x); continue; } const zc = b ? limpia(b.s) : ''; if (b && !b.causa && b.t === 'ctx' && !DIAZ.test(sig(t))) { const d1 = zc.match(/^(?:manana|pasado manana|el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/); if (d1) t += ' ' + d1[0]; } // "mañana es feriado y quiero descansar"
      if (b && b.t === 'pas' && !b.neg && !T1.length && !c.sigue && /\b(?:acabo de|recien|llegue)\b/.test(zc) && /\bvoy a\b/.test(limpia(c.s)) && !/\d|\b(?:ahora|hoy|manana|antes|despues|luego|noche|tarde|cuando|al|hasta|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(sig(t))) t += ' ahora';
      if (t.length > 2) T1.push({ t, sigue: c.sigue }); ant = t; }
    if (falta && T1.length) { // "No pude ir, lo haré mañana": si mañana ya le toca, no se duplica
      const h = entiende(T1[0].t), y = h.k > today() && plan(h.k).find(y => !y.f && sig(y.t) === sig(falta.t)); if (falta.s <= nowM() + 90 || falta.a === 'salud') callado(() => guardar({ ['days/' + today()]: { ...S.days[today()], est: { ...S.days[today()]?.est, [falta.id + falta.s]: 0 } } }, 'Anotado.'));
      const cu1 = sig(T1[0].t).match(/\b(?:hoy|manana|pasado manana|(?:el |este )?(?:proximo )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|(?:en|por) la (?:noche|tarde|manana)|a las? \d).*$/);
      if (!y && cu1 && raices(T1[0].t).some(r => raices(prev + ' ' + falta.t).includes(r)) && ordenCambio(`pasa ${nomb(falta)} a ${cu1[0].replace(/^(?:a|el) /, '')}`)) T1.shift();
      if (y) { T1.shift(); const te = h.rato?.a < 700 && y.s > 600; CH.L.push({ L: [`${nomb(falta)} de hoy queda como no hecho. ${Hoy(h.k)} ya le toca a las ${T(y.s)}.`, te ? '¿Se lo adelanto a la mañana?' : ''].filter(Boolean), b: te ? [['Sí, a las 06:00', () => ordenCambio(`pasa ${nomb(y)} del ${F(h.k, { day: 'numeric', month: 'long' })} a las 6 am`), 1], ['No', NO1]] : [], html: '', v: Date.now() }); }
    }
    const Q = T1.filter(({ t }) => { if (/^(?:descansar|relajarme|no hacer nada)$/.test(sig(t))) { cola.push(di('desc', 'Descanse, señor. Se lo ha ganado.', 'Buen plan, señor: descansar también suma.')); return false; }
      const casa = /^ir a (?:mi )?casa$/.test(sig(t)), L = plan(today()).filter(x => !x.f && x.e > nowM()), fijo = /\d|\b(?:manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|antes|despues|luego|noche|tarde|cuando|al|ahora)\b/.test(sig(t));
      const x = casa ? L.find(x => /^regres/.test(sig(x.t))) : !fijo && L.find(x => nombra(x.t, raices(t))); if (x) cola.push(`${nomb(x)} ${x.s <= nowM() ? 'ya está en curso' : 'sigue a las ' + T(x.s)}.`); return !x && !casa;
    });
    if (Q.length === 1) responde(Q[0].t); else if (Q.length) { const R = []; for (const q of Q) { const a = R.at(-1); R.push(Object.assign(lee1(q.t, q.sigue && a && a.s !== null && !a.mini ? a : null), { sig: q.sigue })); } comidaLuego(R); propon(R); }
    if (!dic.length && CH.L.length === n0) dic.push(di('oido', 'Entendido, señor.', 'Lo tengo presente, señor.'));
  } finally { enPartes--; }
  junta(n0, dic, cola); return true;
}
// Une en una sola respuesta lo que se contestó por partes. La pregunta va al final.
function junta(n0, dic, cola = []) {
  const M1 = CH.L.splice(n0), p = M1.filter(m => m.b?.some(b => b[2])); if (p.length > 1) { CH.L.push(...M1); M1[0].L.unshift(...dic); return dCharla(); }
  const O = p[0] ? [...M1.filter(m => m !== p[0]), p[0]] : M1; dice([...dic, ...O.flatMap(m => m === p[0] ? [...cola, ...m.L] : m.L), ...p[0] ? [] : cola], p[0] ? p[0].b : O.flatMap(m => m.b || []), O.map(m => m.html || '').join(''));
}
// Parte la frase solo si cada lado se entiende por sí mismo como algo que hizo, siente o pide cambiar.
function varias(l) {
  const re = /\s*(?:,|;|\.)\s*(?:y |pero |ahora |también |luego |después )*|\s+(?:y|pero)\s+(?:ahora |también |luego |después |ya )*/gi; let m;
  while (m = re.exec(l)) { const a = l.slice(0, m.index).trim(), b = l.slice(m.index + m[0].length).trim(); if (a.length < 4 || b.length < 5) continue; const x = intencionT(a) || intencionE(a) || intencionC(a) || intencion(a), y = quiere(b); if (x && x.q !== 'libreA' && (y && y.q !== 'charla' || pideAlgo(b) || esMini(b) || /^(?:pasa|mueve|cancela|cambia|atrasa|adelanta|me demore)\b/.test(limpia(b)) || /^\S+(?:ar|er|ir)(?:me|lo|la)?\b/.test(limpia(b)))) return [a, /\s+(?:y|pero)\s+ya\s+$/i.test(m[0]) ? 'ya ' + b : b]; }
  return null;
}
const cuenta = q => { ofrece = null; CH.tipo = q.startsWith('libre') ? 'libre' : /^(dia:|hoy|manana)/.test(q) ? 'dia' : CH.tipo; if (q === 'puedes') return dice(['Hábleme como a una persona, señor. Por ejemplo:'], [], '<ul class="mut"><li>"Bañarme luego del entrenamiento", y acomodo el resto.</li><li>"Ya estoy empezando a entrenar" o "ya almorcé", y lo marco cumplido.</li><li>"No entrené", y le busco cuándo recuperarlo.</li><li>"Me demoré 20 minutos", "pasa la cena a las 9", "cancela el almuerzo".</li><li>"Estoy cansado" o "libérame la tarde".</li><li>"Tengo 30 minutos libres", "¿estoy libre a las 5?", "¿qué me recomiendas?"</li><li>"Ya pagué el recibo", "leí 10 páginas".</li><li>"Mejor a las 8", "que dure 20 minutos" o "deshaz eso", si algo no le gustó.</li><li>"Corre todo 30 minutos", "intercambia Proyecto IA con la cena", "mañana es feriado".</li><li>"¿Qué opinas de mi día?", "¿cuánto entrené esta semana?", "¿y mañana?".</li><li>"Recuérdame tomar agua cada 2 horas", "¿cuánto es 15 % de 240?".</li><li>"Mis sábados serán como el 2 de enero", "cada dos días, crema antes de dormir por 2 meses", "quita todos los ordenar cuarto".</li><li>"¿Qué cambios hiciste en mi horario?" y "deshaz el cambio de la cena".</li><li>"¿Qué libro me recomiendas?", "¿qué ejercicios hago hoy?", "dame un consejo de finanzas".</li><li>"Gasté 20 soles en almuerzo", "mi presupuesto es 1500 soles", "ahorré 200 soles", "¿cuánto gasté este mes?"</li><li>"Hice press de banca con 60 kilos, 8 repeticiones", "mis marcas".</li><li>"Hoy aprendí que…", "¿cómo me fue este mes?", "informe del día".</li><li>"Cuando diga modo viaje, haz: quita el entrenamiento por una semana".</li><li>O solo converse: un consejo, un chiste, una frase o cómo le fue.</li></ul>'); if (q.startsWith('ve:')) { cur = today(); A.ver({ v: VE[q.slice(3)] || 'hoy' }); return dice(di('ve', 'Aquí lo tiene, señor.', 'En pantalla, señor.', 'Como ordene, señor.')); } const L = informe(q); dice(L, ofrece ? (x => [['Sí, dígame', () => cuenta(x), 1]])(ofrece) : []); };
// Cambiar algo recién agendado: se calcula como si no estuviera, pero sigue en la agenda hasta que confirme el cambio
function enLugar(quita, r, o) {
  const C1 = ['items', 'cal', 'days', 'lista'], foto = () => { const F1 = {}; for (const c of C1) { for (const i in srv[c]) F1[c + '/' + i] = JSON.stringify(previo(c + '/' + i)); for (const p in pend) if (p.startsWith(c + '/')) F1[p] = JSON.stringify(previo(p)); } return F1; };
  const a = foto(), n = CH.L.length; REG.no++; let D = []; try { callado(quita); const b = foto(); D = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(p => (a[p] || 'null') !== (b[p] || 'null')).map(p => [p, JSON.parse(a[p] || 'null'), JSON.parse(b[p] || 'null')]); ajusta(r, o); for (const [p, v] of D) set(p, v); } finally { REG.no--; } draw();
  const saca1 = () => { for (const [p, , v] of D) set(p, v); }, m = CH.L.length > n && CH.L.at(-1); if (m?.b) m.b = m.b.map(([t, f, c]) => f === NO1 || /^(?:No|Dejar)/.test(t) ? [t, f, c] : [t, () => { saca1(); f(); }, c]); if (CH.pide) CH.pide.cam = saca1; dCharla();
}
function ajusta(r, o) {
  if (r.mini && (o.a || o.dur > 20)) Object.assign(r, { mini: false, dur: Math.max(30, o.dur || r.dur) }); // con categoría o duración propia ya no es un pendiente corto
  Object.assign(r, { por: '', sug: false, atras: false, rep: 0 }, o); if (o.k && o.s === undefined && r.s !== null && r.sug) r.s = null;
  if (o.rato) { r.s = null; buscaHora(r); } if (o.s !== undefined) { r.dicho = true; r.nota = r.pend = false; if (r.k === today() && r.s + r.dur <= nowM()) r.k = add(r.k, 1); }
  propon([r], di('aj', 'Entendido, señor.', 'Hecho, lo ajusté.', 'Como prefiera, señor.'));
}

// Lo que cambiaría en la agenda: { w: qué guardar, ev, ch, warn }. No guarda nada.
const arma = R => ensayar((pon, w) => {
  const ch = [], ev = [], warn = [];
  for (const r of R) {
    if (r.lista && !r.nota && r.pend) { ev.push(r); continue; }
    if (r.lista) pon('lista/' + r.lista, null);
    if (r.nota) { pon(...comoNota(r.orig && sig(r.orig).includes(sig(r.t)) ? r.orig : r.t, ev.length)); ev.push(r); continue; }
    if (r.rec) pon('days/' + r.rec[0], { ...S.days[r.rec[0]], rep: { ...S.days[r.rec[0]]?.rep, [r.rec[1]]: 1 } });
    if (r.pend || !r.mini && r.s === null && !r.wd) { pon('lista/' + nid(), { t: r.t, n: Date.now() + ev.length, d: false, dur: r.dur, ...(r.f ? { k: r.k } : {}) }); ev.push({ ...r, pend: true }); continue; }
    if (r.mini) { r.id = nid(); pon('lista/' + r.id, { t: r.t, n: Date.now() + ev.length, d: false, dur: r.dur, k: r.k, ...(r.s === null ? {} : { s: r.s }), mini: true }); ev.push(r); continue; }
    if (r.s === null) { const b = structuredClone(w['base/main'] || base); b.habits = { ...b.habits, [nid()]: { t: r.t, days: r.wd, n: Object.keys(b.habits || {}).length + 1 } }; pon('base/main', b); ev.push(r); continue; }
    if (r.quita) sacaDe(pon, r.quita.k, r.quita.id, r.quita.s);
    const e = Math.min(r.s + r.dur, 1439), hora = { s: T(r.s), e: T(e) }, id = nid(), flex = !r.dicho || r.por && !/^En /.test(r.por);
    const D = r.wd ? r.wd.map(d => add(today(), (d - wd(today()) + 7) % 7)) : [r.k];
    if (r.wd) warn.push(...D.flatMap(k => pisa(k, r.s, e).filter(firme).map(x => x.t.trim())));
    else { const q = redistribuye(r.k, { s: r.s, e }, null, r.atras, r.abre); aplicaR(pon, r.k, q); ch.push(...q.ch); warn.push(...q.warn.filter(t => !(r.a === 'trabajo' && area(t) === 'trabajo'))); }
    pon('items/' + id, r.wd ? { t: r.t, a: r.a, wd: r.wd, ...hora } : { t: r.t, a: r.a, date: r.k, ...hora, ...(flex && ['aseo', 'comida', 'casa', 'proyectos', 'influ', 'salud', 'ruta'].includes(r.a) ? { flex: true } : {}) });
    if (r.ya) pon('days/' + r.k, { ...S.days[r.k], est: { ...S.days[r.k]?.est, [id + r.s]: 1 }, en: { ...S.days[r.k]?.en, [id + r.s]: r.s } });
    ev.push({ ...r, id });
  }
  return { ev, ch: [...new Map(ch.map(c => [c.split(/: | pasa al /)[0], c])).values()], warn: [...new Set(warn)] };
});
const cuandoD = k => { const n = desvio(k); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : 'el ' + F(k, n < 7 ? { weekday: 'long', day: 'numeric' } : undefined); };
const resumen = r => r.nota ? `"${r.t}" quedó como nota.` : r.pend ? `${r.t} quedó en Sin fecha.` : r.mini ? `${r.t} quedó en sus pequeños pendientes de ${cuandoD(r.k).replace(/^el /, '')}${r.s === null ? '' : ', a las ' + T(r.s)}.` : r.s === null ? `${r.t} es ahora un hábito.` : r.wd ? `${r.t}: ${cuando({ ...r, e: r.s + r.dur }).toLowerCase()}.` : `${r.t} quedó ${cuandoD(r.k)}, de ${T(r.s)} a ${T(Math.min(r.s + r.dur, 1439))}.`;
function aplica1(R) {
  const c = arma(R), antes = Object.keys(c.w).map(p => [p, previo(p)]), vuelve = () => { antes.forEach(([p, d]) => set(p, d)); draw(); };
  CH.pide = null; CH.va++; const v0 = CH.mudo; CH.mudo = 1; guardar(c.w, c.ev.length === 1 ? resumen(c.ev[0]) : c.ev.length + ' cosas anotadas.'); CH.mudo = v0; CH.va--;
  if (R[0].s !== null && !R[0].mini && !R[0].wd && !R[0].pend && !R[0].nota) CH.tema = { k: R[0].k, x: { t: R[0].t } };
  CH.hecho = R.length === 1 && !R[0].nota ? { r: R[0], vuelve, t: Date.now() } : null;
  dice([di('listo', 'Listo, señor.', 'Hecho, señor.', 'Agendado, señor.', 'Ya está, señor.').replace('Agendado', R.every(r => !r.mini && !r.nota && !r.pend) ? 'Agendado' : 'Anotado'), ...c.ev.map(resumen), c.ch.length ? 'El resto del día ya está reacomodado.' : ''], [['Deshacer', () => { vuelve(); CH.hecho = null; dice('Listo, señor. Volvió como estaba.'); }]]);
}
// Propone en la conversación. Lo que no ocupa espacio se anota de una vez; lo demás espera un "sí".
const mismo0 = mismo;
function propon(R, intro = '') {
  for (const x of R) if (x.t && !x.nota) x.t = tituloC(x.t);
  { const B = R.filter(x => x.nota || !raroV(x.t)); if (!B.length) return noEntendi(); R = B; }
  const r = R[0], una1 = R.length === 1, L = [intro], k0 = r.k;
  for (const x of R) if (x.s === null && !x.wd && !x.nota && !x.mini && !x.pend) { const a = x.sig && R[R.indexOf(x) - 1]; if (a && a.s !== null && !a.mini && !a.wd) { Object.assign(x, { k: a.k, s: a.s + a.dur, sug: true, por: `Después de ${a.t}.` }); continue; } const g = sugerencias(x.t, x.dur, x.k < today() ? today() : x.k, x.f ? 1 : 14, R.filter(y => y !== x && y.s !== null && !y.wd).map(y => ({ k: y.k, s: y.s, e: y.s + y.dur }))).sort((a, b) => !!a.x - !!b.x && !lugar(x.t) ? !!a.x - !!b.x : 0)[0]; if (g) Object.assign(x, { k: g.k, s: g.s, sug: true, por: g.x ? 'Usa un rato de ' + g.x + '.' : 'Es el primer espacio libre que encuentro.' }); else x.sin = true; }
  if (R.some(x => x.nota) && una1) { CH.pide = { R }; return dice('¿Lo guardo como nota o lo agendo, señor?', [['Guardarlo como nota', () => aplica1([r]), 1], ['Agendarlo', () => { r.nota = false; propon([buscaHora(r)]); }], ['Sin fecha', () => { r.nota = false; r.pend = true; aplica1([r]); }]]); }
  if (r.sin && una1) { CH.pide = { R }; return dice([`${cuandoD(k0).replace(/^./, c => c.toUpperCase())} no encuentro ${H(r.dur)} libres para ${r.t}, señor.`, '¿A qué hora lo pongo? Yo acomodo lo demás.'], [['Otro día', () => { r.f = r.sin = false; r.k = add(k0, 1); propon([r]); }, 1], ['Elegir hora', () => agendar([r])], ['Sin fecha', () => { r.pend = true; aplica1([r]); }]]); }
  if (una1 && vacioT(r.t)) return noEntendi();
  if (r.falta) L.push(`No encontré "${r.falta}" en su agenda, señor.`);
  if (R.every(x => x.mini)) {
    const mas = una1 ? [['Mañana', () => { r.k = add(today(), 1); Object.assign(r, r.dicho ? {} : ratoMini(r.t, r.k)); CH.hecho?.vuelve(); aplica1([r]); }], ['Que ocupe espacio', () => { CH.hecho?.vuelve(); r.mini = false; r.dur = Math.max(r.dur, 30); if (!r.dicho) r.s = null; propon([r]); }]] : [];
    aplica1(R); const m = CH.L.at(-1); m.L.push(...pule([...L, di('mini', 'Es algo rápido, así que no le quito espacio a nada.', 'Toma unos minutos: puede cruzarse con otra cosa.', 'No merece un bloque propio, así que va aparte.')])); if (una1 && r.por) m.L.push(r.dicho ? r.por : `Buen momento: ${r.por}.`); m.b.unshift(...mas); return dCharla();
  }
  const d = una1 && !r.rep && repetido(r); if (d && !(r.quita?.id === d.id && r.quita.s === d.s)) { r.rep = 1; CH.pide = { R }; const con = /\bcon\b/.test(sig(r.t)) && sig(d.t) !== sig(r.t), igual = !con && d.s === r.s && d.e === r.s + r.dur, mismo = (a, b) => !con && mismo0(a, b); return dice([`Ya tiene ${nomb(d)} ${cuandoD(r.k)}, de ${T(d.s)} a ${T(d.e)}, señor.`, igual ? '¿Lo dejo así?' : mismo(d.t, r.t) ? `¿Lo paso a las ${T(r.s)}, por ${H(r.dur)}, o agrego otro?` : `¿Lo reemplazo por ${r.t}, a las ${T(r.s)}, o van los dos?`], igual ? [['Sí, déjelo', NO1, 1], ['Agregar otro', () => propon([r])]] : [[mismo(d.t, r.t) ? 'Pasarlo' : 'Reemplazarlo', () => { r.quita = { k: r.k, id: d.id, s: d.s }; if (mismo(d.t, r.t)) r.t = nomb(d); propon([r]); }, 1], ['Agregar otro', () => propon([r])], ['Dejarlo como está', NO1]]); }
  const c = arma(R), l = lugar(r.t);
  for (const x of c.ev) { if (x.nota || x.pend || x.s === null || x.wd) L.push(resumen(x).replace(' quedó ', ' iría ').replace(' es ahora ', ' sería ')); else { const u = usted(x.tl || x.t), h = `${cuandoD(x.k)}, de ${T(x.s)} a ${T(Math.min(x.s + x.dur, 1439))}`, pr = /^(?:Justo|Durante|Antes|Después|En lugar)/.test(x.por || '') && x.por; L.push(u ? `${u.replace(/^./, c => c.toUpperCase())} ${h}${pr ? ', ' + pr.replace(/^./, c => c.toLowerCase()) : '.' + (x.por ? ' ' + x.por : '')}` : `${x.t}: ${h}.${x.por ? ' ' + x.por : ''}`); } }
  if (l?.[1] && !r.wd && una1) L.push(`${l[1]} suele atender de lunes a viernes, de ${T(l[3])} a ${T(l[4])}.${atiende(l, r.k, r.s, r.s + r.dur) ? '' : ' A esa hora estaría cerrado.'}`);
  if (c.warn.length) L.push(`Se cruza con ${lista3(c.warn)}, que no muevo sin que me lo pida.`);
  if (R.some(x => x.s !== null && !x.wd && !x.mini && x.s + x.dur > 1320)) L.push('Ojo: terminaría después de las 22:00.');
  if (R.some(x => x.s !== null && !x.wd && x.k === today() && x.s < nowM() - 5)) L.push('Esa hora ya pasó hoy.');
  if (cfg().directo && !c.warn.length) return aplica1(R);
  L.push(di('agq', '¿Lo agendo así, señor?', '¿Le parece bien, señor?', '¿Lo dejo así, señor?', '¿Procedo, señor?'));
  CH.pide = { R };
  dice(L, [['Sí, así', () => aplica1(R), 1], ...(una1 && c.warn.length && !r.wd ? [['Abrirle espacio', () => { r.abre = true; propon([r]); }]] : []), ...(una1 && !r.wd ? [['Otra hora', () => otras(r)]] : []), ['Cambiar detalles', () => agendar(R)], ['No', NO1]], c.ch.length ? `<div class="reac"><small>Para que entre, reacomodo:</small>${c.ch.map(x => `<p>${E(x)}</p>`).join('')}</div>` : '');
}
function otras(r) {
  const G = [], v = g => G.some(y => y.k === g.k && y.s === g.s) || g.k === r.k && g.s === r.s || G.push(g); huecos(r.dur, r.k, 2, 1).forEach(v); sugerencias(r.t, r.dur, r.k, 14).forEach(v); huecos(r.dur, add(r.k, 1), 1, 7).forEach(v);
  CH.pide = { R: [r] }; dice(G.length ? 'Estos espacios también le sirven, señor. O dígame la hora que prefiera.' : 'No encuentro otro espacio libre, señor. Dígame una hora y acomodo lo demás.', [...G.slice(0, 4).map(g => [F(g.k, { weekday: 'short', day: 'numeric' }) + ', ' + T(g.s) + (g.x ? ' · en ' + g.x : ''), () => { Object.assign(r, { k: g.k, s: g.s, por: g.x ? 'Usa un rato de ' + g.x + '.' : 'Ese espacio está libre.', sug: true, atras: false, abre: false }); propon([r]); }]), ['Elegir en calendario', () => agendar([r])]]);
}
// Corre un bloque de hoy a su hora real y reacomoda lo que sigue. Lleva consigo lo que ya estaba marcado.
const correA = (k, x, s, e) => ensayar(pon => {
  const c0 = x.id + x.s, q = redistribuye(k, { s, e }, x.id + '|' + x.s), d = S.days[k] || {}, est = d.est?.[c0], en = d.en?.[c0], fin = d.fin?.[c0]; let id = x.id;
  aplicaR(pon, k, q);
  if (x.o) { const ev = sacaCal(pon, x.o); meteCal(pon, { ...ev, s, e }); } else pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, [id]: plan(k).filter(z => z.id === id && z.s !== x.s).map(z => ({ s: z.s, e: z.e })).concat({ s, e }).sort((a, b) => a.s - b.s) } });
  const b = structuredClone(S.days[k] || {}), c1 = id + s; for (const q of ['est', 'en', 'fin', 'real']) if (b[q]) delete b[q][c0]; if (est !== undefined) b.est = { ...b.est, [c1]: est }; if (en !== undefined) b.en = { ...b.en, [c1]: en }; if (fin !== undefined) b.fin = { ...b.fin, [c1]: fin }; pon('days/' + k, b);
  return { ch: q.ch, warn: q.warn };
});
const pideCorrer = (k, x, s, e, L, si) => { const r = correA(k, x, s, e); dice([...L, r.warn.length ? `Se cruza con ${lista3(r.warn)}, que no muevo.` : '', si], [['Sí, ajústelo', () => { guardar(r.w, 'Horario ajustado.'); }, 1], ['Dejarlo como está', NO1]], r.ch.length ? `<div class="reac">${r.ch.map(c => `<p>${E(c)}</p>`).join('')}</div>` : ''); };
const callado = f => { const v = CH.mudo; CH.mudo = 1; try { return f(); } finally { CH.mudo = v; } };
const otroRato = (k, x) => { const g = huecos(x.e - x.s, today(), 1, 7)[0] || huecos(30, today(), 1, 7)[0]; return g && { t: nomb(x), a: x.a, k: g.k, s: g.s, dur: Math.min(x.e - x.s, g.e - g.s), sug: true, por: 'Ahí tiene espacio.', rec: [k, x.id + x.s] }; };
const masEnt = (g, k) => { const r = lee1('Entrenamiento de ' + (g === 'cardio' ? 'cardio y estiramiento' : g === 'otro' ? 'calistenia' : g)); Object.assign(r, { mini: false, pend: false, nota: false, s: null, dicho: false, dur: 75 }); const h = nowM() > 1200 ? 1 : 0, D = (k ? [k] : [...Array(7)].map((_, i) => add(today(), i + h))).filter(d => k || !entDe(d).length && !peroEnt(d, g).length); for (const d of D) { const s = sugerencias(r.t, r.dur, d, 1).find(s => !s.x && s.k === d); if (s) { Object.assign(r, { k: d, s: s.s, f: true, sug: true, por: 'Ahí cabe y sus músculos ya descansaron.' }); return propon([r]); } } dice('No encuentro un buen espacio para eso en estos días, señor. Dígame el día y la hora, y acomodo lo demás.'); };
// Guarda el grupo de ese día (null: que lo proponga Jarvis) y cuenta cómo se reacomodan los demás.
function ponEnt(k, g) {
  const foto = () => Object.fromEntries([0, 7].flatMap(i => rutina(add(today(), i)).A).filter(z => z.d !== k && z.d >= today() && z.v !== 1).map(z => [z.d, z.t])), a = foto(), b = structuredClone(S.days[k] || {}); if (g) b.ent = g; else delete b.ent;
  const cam = () => { const d = foto(); return Object.keys(d).filter(q => d[q] !== a[q]).map(q => `${F(q, { weekday: 'long' })}, ${gru(d[q])}`); }, txt = `${Hoy(k)}: ${gru(g || tipoEnt(k) || 'otro')}.`;
  if (!CH.va) { guardar({ ['days/' + k]: b }, txt); return; }
  callado(() => guardar({ ['days/' + k]: b }, txt)); const C = cam(), r = rutina(k);
  dice([di('pent', `Anotado, señor: ${cuandoD(k)}, ${gru(tipoEnt(k))}.`, `Hecho, señor. ${Hoy(k)}, ${gru(tipoEnt(k))}.`), C.length ? `Reacomodé lo demás para que descanse bien: ${C.slice(0, 5).join('; ')}.` : '', faltaEnt(r)], [['Deshacer', HACE.deshacer]]);
}
// Le duele algo: el próximo entreno no lo exige. No toca "Cómo estás".
function evitaEnt(c) {
  const z = proxEnt(today()), en = z && desvio(z.d) <= 1 ? z : null; if (!en) return dice(['Entendido, señor. Descanse, hidrátese y estire suave.', z ? `Su próximo entrenamiento es ${cuandoD(z.d)}: ${gru(z.t)}. Hay tiempo de recuperarse.` : '']);
  const a = en.t; if (en.tu && EVITA[c].includes(a)) return dice([`Usted eligió ${gru(a)} ${cuandoD(en.d)}, señor, y así lo va a sentir más.`, '¿Lo cambio?'], [['Sí, cámbielo', () => { const b = { ...S.days[en.d], evita: c }; delete b.ent; guardar({ ['days/' + en.d]: b }, 'Grupo cambiado.'); }, 1], ['No', NO1]]);
  callado(() => guardar({ ['days/' + en.d]: { ...S.days[en.d], evita: c } }, 'Anotado.')); const t = tipoEnt(en.d);
  dice([di('duel', 'Entendido, señor. Eso también es señal de que trabajó.', 'Lo tomo en cuenta, señor.'), t === a ? EVITA[c].includes(t) ? `${Hoy(en.d)} toca ${gru(t)} y no encuentro mejor reemplazo: baje la intensidad.` : `${Hoy(en.d)} toca ${gru(t)}, así que no lo exige.` : `${Hoy(en.d)} cambio ${gru(a)} por ${gru(t)} para que se recupere.`], [['Deshacer', HACE.deshacer]]);
}
// Un cruce y la mejor forma de corregirlo. `i`: la siguiente forma, si la primera no le gusta.
function diceCruce(c, total = 1, i = 0) {
  const { k, a, b } = c, R = arreglos(c), r = R[i], Ig = crucesIguales(c), h = x => `${nomb(x)} (${T(x.s)} a ${T(x.e)})`, L = [`${i ? 'Otra forma, señor.' : total > 1 ? `Señor, veo ${total} cruces en su horario. El primero:` : 'Señor, veo un cruce en su horario.'}`, `${Hoy(k)} se juntan ${h(a)} y ${h(b)}.`], fin = () => { const C = CH.cruD ? CH.cruD.flatMap(d => cruces(d)) : crucesCerca(); return C.length ? [['Ver el siguiente', () => diceCruce(C[0], C.length)]] : []; };
  const pasa = ['Así está bien', () => { callado(() => conf(q => { q.cruOk = [...new Set([...q.cruOk || [], parCruce(a, b)])]; })); dice('Entendido, señor. Esas dos juntas no se las vuelvo a mencionar.', fin()); }];
  if (!r) return dice([...L, 'Los dos son importantes, así que prefiero que usted decida cuál mover.'], [...[a, b].map(x => ['Mover ' + nomb(x), () => HACE.noHizo({ k, x, fut: true })]), pasa]);
  const hecho = n => { dice([n ? `Corregido en ${n + 1} días, señor.` : di('cruc', 'Corregido, señor.', 'Listo, señor. Ya no se cruzan.')], [['Deshacer', HACE.deshacer], ...fin()]); };
  dice([...L, 'Le sugiero este cambio. ¿Lo corrijo?'], [['Sí, corregir', () => { callado(() => guardar(r.w, 'Cruce corregido.')); hecho(0); }, 1], ...Ig.length ? [[`También los ${Ig.length} iguales`, () => { const w = ensayar(pon => { for (const z of [c, ...Ig]) if (FORMAS[r.f].va(z)) FORMAS[r.f].f(pon, z); return {}; }).w; callado(() => guardar(w, 'Cruces corregidos.')); hecho(Ig.length); }]] : [], ...R[i + 1] ? [['Otra forma', () => diceCruce(c, 1, i + 1)]] : [], pasa, ['Ahora no', NO1]], `<div class="reac">${r.ch.map(t => `<p>${E(t)}</p>`).join('')}</div>`);
}
const Hoy = k => cuandoD(k).replace(/^./, c => c.toUpperCase());
const entreDias = (a, b) => { const L = []; for (let k = a; k <= b; k = add(k, 1)) L.push(k); return L; };
const HACE = {
  // Seguir el hilo
  porque: () => { const m = [...CH.L].reverse().find(m => m.L), r = CH.pide?.R?.[0] || CH.hecho?.r; dice(r ? [r.por ? r.por : r.dicho ? 'Porque usted me dio esa hora, señor.' : 'Es el mejor espacio que encontré, señor.', r.s !== null && r.s !== undefined ? 'Si se cruza con algo flexible, lo corro o lo acorto. El trabajo, las citas y las salidas no los muevo sin preguntarle.' : ''] : m && /productiv|%/.test(m.L.join(' ')) ? ['Sumo lo que ya confirmó de su horario, según su importancia, más sus prioridades, pendientes y hábitos, señor.', 'Lo que no ha confirmado no cuenta ni a favor ni en contra.'] : 'Todo lo que digo sale de su agenda, señor. Si algo no le cuadra, dígame y lo reviso.'); },
  repite: () => { const m = [...CH.L].reverse().find(m => m.L); dice(m ? m.L : 'Aún no he dicho nada, señor.', m?.ya === undefined ? m?.b || [] : [], m?.html || ''); },
  sigue: ({ t }) => {
    const k = diaDe(t), R = raices(t); if (k && (CH.tipo === 'clima' || CH.tipo === 'uv')) return HACE[CH.tipo]({ k }); if (k && CH.tipo === 'libre') return cuenta('libre:' + k); if (k && ['opina', 'carga', 'primero', 'ultimo'].includes(CH.tipo)) return HACE[CH.tipo]({ k }); if (k) return cuenta(k === today() ? 'hoy' : 'dia:' + k);
    if (/^(despues|luego|que sigue|que mas|mas)$/.test(t)) return cuenta('toca'); const b = R.length && (bloqueDe(R, today(), false, 'antes') || bloqueDe(R, today(), false, 'luego')); if (b) return cumple({ q: 'hora1', ...b });
    responde(t);
  },
  tarde: () => dice('Entendido, señor. ¿Cuánto más o menos? Así corro lo que sigue.', [15, 30, 60].map(m => [H(m), () => HACE.correTodo({ m })])),
  yaHice: ({ t, v }) => { const i = miniDe(t); if (i) return HACE.mini({ i }); const n = nowM(), a = area(t) || area(v + 'r'), s1 = t.replace(/^(\S+)[eé](?=\s|$)/, '$1ar').replace(/^(\S+)[ií](?=\s|$)/, '$1er').replace(/^./, c => c.toUpperCase()), nm = /^bañ|^duch/i.test(t) ? 'Bañarme' : s1.replace(/^Pagu/, 'Pag').replace(/^(\S+)quar\b/, '$1car').replace(/^(\S+)guar\b/, '$1gar'), d = duraDe(nm) || 30, r = { ...lee1('x'), t: nm, a: area(nm), k: today(), s: Math.max(0, n - n % 5 - d), dur: d, f: true, dicho: true, sug: false, mini: false, pend: false, ya: true, por: '', orig: nm }; dice([di('yah', 'Muy bien, señor.', 'Excelente, señor.', 'Bien hecho, señor.'), 'No lo tenía en la agenda. ¿Lo anoto como hecho?'], [['Sí, anótelo', () => { CH.pide = null; const c = plan(r.k).filter(x => firme(x) && !x.f && x.s < r.s + r.dur && x.e > r.s); if (!c.length) return aplica1([r]); callado(() => guardar({ ['lista/' + nid()]: { t: nm, n: Date.now(), d: true, dk: today(), dur: 10, k: today(), mini: true } }, 'Anotado.')); dice(['Anotado como hecho, señor.', `No le puse bloque porque a esa hora estaba en ${nomb(c[0])}.`], [['Deshacer', HACE.deshacer]]); }, 1], ['No hace falta', NO1]]); },
  cadaRato: ({ t, m }) => { const N = [], n = nowM(), nm = t.replace(/^./, c => c.toUpperCase()); for (let s = Math.ceil((n + m) / 5) * 5; s <= 1290 && N.length < 12; s += Math.max(15, m)) N.push(s); if (!N.length) return dice('Hoy ya es tarde para eso, señor. Mañana se lo recuerdo si me lo pide.'); dice([`${nm}: ${cuantos(N.length, 'aviso', 'avisos')} hoy, señor: ${lista3(N.slice(0, 4).map(T))}${N.length > 4 ? '...' : ''}.`, '¿Los pongo?'], [['Sí, póngalos', () => guardar(Object.fromEntries(N.map((s, i) => ['lista/' + nid() + i, { t: nm, n: Date.now() + i, d: false, dur: 5, k: today(), s, mini: true }])), 'Avisos puestos para hoy.'), 1], ['No', NO1]]); },
  avisaBloque: ({ k, x }) => dice([`${nomb(x)} es ${cuandoD(k)}, a las ${T(x.s)}, señor.`, cfg().mudo ? 'Tiene los avisos apagados. Puede encenderlos en Yo.' : 'A esa hora le aviso en pantalla, con el planificador abierto.']),
  fecha: () => dice(`Hoy es ${F(today(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, señor. Son las ${T(nowM())}.`),
  rango: ({ k, a, b }) => { const L = plan(k).filter(x => !x.f && x.s < b && x.e > a), c = b - a === 1 ? `a las ${T(a)}` : `de ${T(a)} a ${T(b)}`; dice(L.length ? `${Hoy(k)} ${c} tiene ${lista3(L.map(x => `${nomb(x)} (${T(x.s)} a ${T(x.e)})`))}, señor.` : `${Hoy(k)} ${c} está libre, señor.`); },
  luego: () => { const L = plan(today()).filter(x => !x.f && x.s > nowM()); dice(L.length ? L.length === 1 ? [`Solo queda ${nomb(L[0])}, a las ${T(L[0].s)}, señor.`] : [`A las ${T(L[0].s)}, ${nomb(L[0])}; a las ${T(L[1].s)}, ${nomb(L[1])}${L[2] ? `, y a las ${T(L[2].s)}, ${nomb(L[2])}` : ''}, señor.`] : 'Ya no le queda nada hoy, señor. Se lo ha ganado.'); },
  organiza: ({ k, sem }) => { const L = Object.entries(S.lista).filter(([, x]) => porHacer(x) && !x.mini && !x.k).slice(0, 4); if (!L.length) return dice(['Ya está organizado, señor: no tiene pendientes sin ubicar.', ...opinion(k).slice(0, 2)], [['¿Qué hago ahora?', () => { CH.L.push({ yo: '¿Qué hago ahora?' }); responde('¿Qué hago ahora?'); }]]); const O = []; for (const [id, x] of L) { const r = lee1(x.t); Object.assign(r, { t: x.t, lista: id, mini: false, pend: false, nota: false, dicho: false, dur: x.dur || r.dur }); const g = sugerencias(r.t, r.dur, k, sem ? 7 : 3).filter(g => !g.x && !O.some(o => o.k === g.k && o.s < g.s + r.dur && o.s + o.dur > g.s))[0]; if (g) O.push(Object.assign(r, { k: g.k, s: g.s, sug: true, f: true, por: '' })); } if (!O.length) return dice('No encuentro espacio para sus pendientes en estos días, señor. ¿Quiere que aligere algo?', [['Aligerar', () => HACE.despeja({ k, de: 0, a: 1440, n: 'el día', poco: true })]]); propon(O, `Ubiqué ${cuantos(O.length, 'pendiente', 'pendientes')} en sus espacios libres, señor.`); },
  feriado: ({ k }) => { const L = plan(k).filter(x => !x.f && (x.a === 'trabajo' || x.a === 'ruta' && /trabajo|oficina/.test(sig(x.t))) && (k > today() || x.e > nowM())); if (!L.length) return dice(`${Hoy(k)} no tiene trabajo agendado, señor. Que lo disfrute.`); const w = ensayar(pon => { for (const x of L) sacaDe(pon, k, x.id, x.s); return {}; }).w; dice([`¡Buena noticia, señor! Le libero ${cuandoD(k)}: ${H(L.reduce((n, x) => n + x.e - x.s, 0))} menos de trabajo.`, '¿Quito esos bloques? Lo demás queda igual.'], [['Sí, quítelos', () => guardar(w, 'Día sin trabajo.'), 1], ['No', NO1]], `<div class="reac">${L.map(x => `<p>${E(nomb(x))}: ${T(x.s)} a ${T(x.e)}</p>`).join('')}</div>`); },
  // Entrenos: qué grupo toca
  queEnt: ({ k }) => { const hoy = !k; k ||= today(); const E = entDe(k).filter(x => k > today() || estado(k, x).v !== 0), t = E.length && tipoEnt(k); if (t) { const z = rutina(k).D.find(z => z.d === k), hecho1 = z.v === 1, ay = tipoEnt(add(k, -1)), sg = proxEnt(add(k, 1)); return dice([hecho1 ? `${Hoy(k)} ya entrenó ${gru(t)}, señor.` : `${Hoy(k)} toca ${gru(t)}, señor, a las ${T(E[0].s)}.`, !hecho1 && !z.fijo && ay === 'piernas' ? 'No le puse cardio porque el día anterior son piernas.' : !hecho1 && !z.fijo && ['pecho', 'espalda'].includes(ay) && t !== 'cardio' ? `Así ${ay} descansa.` : '', sg ? `Después sigue ${gru(sg.t)}, ${cuandoD(sg.d)}.` : ''], hecho1 ? [] : [['Cambiar grupo', () => A.entTipo({ k })]]); } const sg = proxEnt(k); dice([`${Hoy(k)} no tiene entrenamiento, señor.`, sg ? `El próximo es ${cuandoD(sg.d)}: ${gru(sg.t)}.` : ''], hoy && sg ? [['Ver la semana', () => HACE.rutinaE({ k: today() })]] : []); },
  rutinaE: ({ k }) => { const r = rutina(k); dice([r.A.length ? `Su semana de entrenamiento, señor: ${r.si.length} de ${r.A.length} hechos.` : 'Esa semana no tiene entrenamientos agendados, señor.', faltaEnt(r)], r.falta.length && r.A.length ? [['Buscar un día', () => masEnt(r.falta[0])]] : [], r.A.length ? `<div class="reac">${r.A.map(z => `<p>${E(F(z.d, { weekday: 'long' }).replace(/^./, c => c.toUpperCase()))}: ${E(gru(z.t))}${z.v === 1 ? ' ✓' : ''}</p>`).join('')}</div>` : ''); },
  cuandoEnt: ({ g }) => { const z = proxEnt(today(), g); dice(z ? `${Hoy(z.d)} toca ${gru(g)}, señor, a las ${T(z.x.s)}.` : [`No tengo ${gru(g)} en las próximas dos semanas, señor.`, '¿Le busco un día?'], z ? [['Cambiar grupo', () => A.entTipo({ k: z.d })]] : [['Sí, busque', () => masEnt(g), 1], ['No', NO1]]); },
  puedoEnt: ({ g, k }) => { const O = peroEnt(k, g), t = tipoEnt(k); if (t === g) return dice(`Sí, señor: ${cuandoD(k)} justamente toca ${gru(g)}.`); dice(O.length ? [`No se lo recomiendo, señor. ${O[0]}`, t ? `Yo dejaría ${gru(t)}.` : '', '¿Lo pongo de todas formas?'] : [`Sí, señor: ${gru(g)} va bien ${cuandoD(k)}.`, '¿Lo cambio?'], [[O.length ? 'Sí, igual' : 'Sí, cámbielo', () => ponEnt(k, g), 1], ['No', NO1]]); },
  ponEnt: ({ k, g }) => { const O = peroEnt(k, g), t = tipoEnt(k), z = rutina(k).D.find(z => z.d === k); if (t === g && (z.fijo || !O.length)) return z.fijo ? dice(`Así está, señor: ${cuandoD(k)}, ${gru(g)}.`) : ponEnt(k, g); if (O.length) return dice([`Un detalle, señor. ${O.join(' ')}`, t && t !== g ? `Yo pondría ${gru(t)}.` : '', `¿Pongo ${gru(g)} de todas formas?`], [['Sí, igual', () => ponEnt(k, g), 1], ['No', NO1]]); ponEnt(k, g); },
  sinEnt: ({ k, g }) => { dice([`${Hoy(k)} no tiene entrenamiento, señor.`, peroEnt(k, g)[0] || '', `¿Le busco un espacio para ${gru(g)}?`], [['Sí, busque', () => masEnt(g, k), 1], ['No', NO1]]); },
  hiceEnt: ({ k, x, g }) => estado(k, x).v === 1 ? ponEnt(k, g) : HACE.termina({ k, x, ent: g }),
  cruzaEnt: ({ a, b }) => { const p = proxEnt(today(), a), q = proxEnt(today(), b); if (!p || !q) return dice('No encuentro los dos entrenamientos por hacer, señor.'); dice([`${Hoy(p.d)}, ${gru(b)}, y ${cuandoD(q.d)}, ${gru(a)}.`, '¿Los intercambio, señor?'], [['Sí, cámbielos', () => guardar({ ['days/' + p.d]: { ...S.days[p.d], ent: b }, ['days/' + q.d]: { ...S.days[q.d], ent: a } }, 'Grupos intercambiados.'), 1], ['No', NO1]]); },
  ultimaEnt: ({ g }) => { for (let i = 0; i < 60; i++) { const k = add(today(), -i); if (!entDe(k).some(x => estado(k, x).v === 1)) continue; const y = S.days[k] || {}; if ((y.ent || opcEnt(entDe(k).map(x => x.t).join(' ')).find((_, j, L) => L.length === 1) || y.entA) === g) return dice(`La última vez que entrenó ${gru(g)} fue ${i === 0 ? 'hoy' : i === 1 ? 'ayer' : 'el ' + F(k) + ', hace ' + i + ' días'}, señor.`); } dice([`No tengo ${gru(g)} anotado en los últimos 60 días, señor.`, 'Cuando entrene, dígame qué grupo hizo y lo recuerdo.']); },
  duelePecho: () => dice(['Si es dolor muscular por entrenar, descanse el pecho un par de días, señor.', 'Pero si siente presión, falta de aire o el dolor va al brazo o la mandíbula, no espere: llame al 106 o vaya a emergencias.'], [['Es muscular, no pecho hoy', () => evitaEnt('brazos')]]),
  dueleEnt: ({ c }) => evitaEnt(c),
  modelo: () => ofreceModelo(),
  ordenes: () => dice(['Todo esto lo hago yo solo, señor, por voz o escrito:'], [], `<ul class="mut">${AYUDA2.map(t => `<li>${E(t)}</li>`).join('')}</ul>`),
  libroR: ({ tema, salta = 0, novela }) => { CH.libro = { tema, salta: salta ? (CH.libro?.salta || 0) + 1 : 0 }; const b = proxLibro(tema, CH.libro.salta); CH.libro.b = b; if (!b) return dice('Ya recorrió toda mi lista, señor. Buen problema para tener.'); dice([novela ? 'Me pidió no recomendarle novelas ni cuentos, señor. Esto sí va con lo que busca:' : di('lib', 'Le recomiendo este, señor:', 'Para lo que busca, señor, este:', 'Este le va a servir, señor:'), datoL(b), b.tema ? `Tema: ${TEMAL[b.tema]}.` : ''], [['Empezarlo', () => { callado(() => guardar({ 'yo/main': { ...S.yo.main, libro: b.t, libroPag: 0, libroYa: 0, libroDesde: today() } }, 'Libro elegido.')); CH.pregunta = t => { const n = +(t.match(/\d+/) || [])[0]; if (!n) return dice('Sin problema, señor. Me lo dice después.'); callado(() => conf(c => { c.libroPag = Math.min(5000, n); })); const q = lectura(); dice(`Perfecto, señor: ${cuantos(Math.ceil(q.ritmo), 'página', 'páginas')} por día y lo termina a tiempo.`); }; dice([`Anotado, señor: está leyendo ${b.t}.`, '¿Cuántas páginas tiene su edición?']); }, 1], ['Otro', () => HACE.libroR({ tema, salta: 1 })], ['Ya lo leí', () => HACE.libroNo({ leido: true })], ['A mi lista', () => { callado(() => conf(c => { c.lectura = [...new Set([...c.lectura || [], b.t])]; })); dice('Guardado en su lista de lectura, señor.'); }]]); },
  libroNo: ({ leido }) => { const b = CH.libro?.b; if (!b) return dice('¿De qué libro hablamos, señor? Pídame uno: "recomiéndame un libro de finanzas".'); callado(() => conf(c => { if (leido) c.libros = [...c.libros || [], { t: b.t, f: '2026-01-01' }]; else c.libNo = [...c.libNo || [], b.t]; c.lectura = (c.lectura || []).filter(t => t !== b.t); })); HACE.libroR({ tema: CH.libro.tema, salta: 0 }); },
  libroLei: ({ t, o }) => { const b = LIBROS.find(x => sig(x[0]).includes(t) || t.includes(sig(x[0]))), g = cfg(), n = b?.[0] || o.replace(/^.*?(?:le[ií]|leer)\s+/i, '').trim(); callado(() => guardar({ 'yo/main': { ...g, libros: [...g.libros || [], { t: n, f: today() }], ...g.libro && sig(g.libro) === sig(n) ? { libro: '', libroPag: 0, libroYa: 0, libroDesde: null } : {} } }, 'Libro terminado.')); const s = proxLibro(); dice([`Felicitaciones, señor: ${n.replace(/^./, c => c.toUpperCase())}, terminado.`, s ? `Para seguir: ${datoL(s)}` : ''], [['Deshacer', HACE.deshacer]]); },
  libroMas: ({ o }) => { const n = o.trim().replace(/^./, c => c.toUpperCase()); callado(() => guardar({ 'yo/main': { ...S.yo.main, lectura: [...new Set([...cfg().lectura || [], n])] } }, 'Lista de lectura.')); dice(`${n}, en su lista de lectura, señor.`, [['Deshacer', HACE.deshacer]]); },
  libroLista: () => { const L = (cfg().lectura || []).filter(t => !leidoL(t)); dice(L.length ? `Por leer, señor: ${lista3(L)}.` : 'Su lista de lectura está vacía, señor. ¿Le recomiendo uno?', L.length ? [] : [['Sí', () => HACE.libroR({}), 1]]); },
  ejercicios: ({ g, otra = 0 }) => { const k = today(), hay = entDe(k).length, g1 = g || (hay ? tipoEnt(k) : proxEnt(k)?.t) || 'pecho', no = S.days[k]?.evita, { L, floja } = plano(g1, otra); if (no && [].concat(no).includes(g1)) return dice([`Me dijo que hoy le duele, señor, así que ${gru(g1)} mejor otro día.`, 'Una caminata suave y movilidad le vienen bien.']); dice([`${hay || g ? '' : 'Hoy no tiene entreno agendado. Para el próximo, '}${GRUPOS[g1]}, señor${floja ? '. Va con menos series, porque hoy está con poca energía' : ''}:`, g1 === 'cardio' ? 'Termine respirando lento 2 minutos.' : 'Caliente 5 a 8 minutos. Deje 1 o 2 repeticiones de reserva, y cuando complete todas, suba un poco el peso.', 'Si algo le duele de forma rara, pare.'], [['Otra variante', () => HACE.ejercicios({ g: g1, otra: otra + 1 })]], `<ul>${L.map(x => `<li>${E(x)}</li>`).join('')}</ul>`); },
  consejo: ({ tema, salta = 0 }) => { const t = tema || temaHoy(), x = []; if (t === 'sueno') { const z = noche(today()); if (z?.h) x.push(`Anoche durmió ${H(Math.round(z.h * 60))}, señor.`); } if (t === 'pareja') { for (let i = 0; i < 40; i++) { const k = add(today(), i), y = plan(k).find(y => conPareja(y) && (i || y.s > nowM())); if (y) { x.push(`Lo próximo juntos: ${nomb(y)}, ${cuandoD(k)} a las ${T(y.s)}.`); break; } } } if (t === 'proyectos') { const y = plan(today()).find(y => ['proyectos', 'influ'].includes(y.a) && y.s > nowM()); if (y) x.push(`Hoy tiene ${nomb(y)} a las ${T(y.s)}.`); } const b = TEMAL[t] && proxLibro(t); dice([`${NOMC[t]}, señor. ${consejoDe(t, salta)}`, ...x, b && !salta ? `Si quiere profundizar: ${b.t}, de ${b.au}.` : ''], [['Otro consejo', () => HACE.consejo({ tema: t, salta: salta + 1 })], ...b ? [['Ver el libro', () => HACE.libroR({ tema: t })]] : []]); },
  frase: ({ t, humor }) => { if (humor !== undefined) { callado(() => conf(c => { c.sinHumor = !humor; })); return dice(humor ? 'Con gusto, señor. Vuelvo a soltarle una frase o un chiste de vez en cuando.' : 'Entendido, señor. Solo lo necesario.'); } const L = FRASES.filter(f => !t || f[2] === t), f = di('fr' + (t || ''), L.map(f => f[0])), x = L.find(y => y[0] === f); dice([fraseTx(x), `De: ${x[3]}.`], [['Otra', () => HACE.frase({ t })]]); },
  cruces: ({ k, tambien }) => { const p = k ? { a: k, b: k, n: cuandoD(k).replace(/^el /, ''), en: cuandoD(k), u: 'dia' } : CERCAH(), { I: C, M: Me } = buscaC(p), m = Me.length; if (CH.hilo?.id === 'cruces') CH.hilo.per = p; if (C.length) return diceCruce(C[0], C.length); dice([k ? `No veo cruces importantes ${cuandoD(k)}, señor.` : 'No veo cruces importantes en los próximos 7 días, señor.', m ? `Solo ${cuantos(m, 'coincidencia menor', 'coincidencias menores')}, como comer en el camino.` : '', ...tambien ? opinion(k || today()).slice(0, 3) : []], [], listaC(Me)); },
  real: ({ k, x, s, e }) => { const c = x.id + x.s, b = structuredClone(S.days[k] || {}), d = x.e - x.s, n = k === today() ? nowM() : 1440, a = s ?? b.real?.[c]?.s ?? Math.min(x.s, e - 5), z = e ?? Math.min(a + d, 1439), ge = x.a === 'salud' && tipoEnt(k); b.est = { ...b.est, [c]: 1 }; if (b.en) delete b.en[c]; if (b.fin) delete b.fin[c]; if (s !== undefined && z > n) b.en = { ...b.en, [c]: s }; if (e !== undefined) b.fin = { ...b.fin, [c]: e }; if (Math.abs(a - x.s) < 5 && Math.abs(z - x.e) < 5) { if (b.real) delete b.real[c]; } else b.real = { ...b.real, [c]: { s: a, e: z } }; if (ge) b.entA = ge; callado(() => guardar({ ['days/' + k]: b }, nomb(x) + ': cumplido.')); const L = [di('rea', `Anotado, señor: ${nomb(x)}, de ${T(a)} a ${T(z)}.`, `Corregido, señor. ${nomb(x)} fue de ${T(a)} a ${T(z)}.`)]; if (k === today() && z > n && z - x.e >= 10) return pideCorrer(k, x, a, z, L, '¿Corro lo que sigue para que no se le junte?'); dice(L, [['Deshacer', HACE.deshacer]]); },
  enRuta: () => { const { act } = ahoraY(); if (act?.a === 'ruta' && estado(today(), act).v !== 1) callado(() => dia(b => { b.est = { ...b.est, [act.id + act.s]: 1 }; }, today())); dice([di('ruta', 'Maneje con cuidado, señor. Hablamos cuando llegue.', 'Buen viaje, señor. La agenda puede esperar.'), act?.a === 'ruta' ? `Marqué ${nomb(act)}. Cuando llegue, dígame "ya llegué".` : proximo()]); },
  salir: ({ k }) => { const n = k === today() ? nowM() : -1, L = plan(k).filter(x => !x.f && x.s > n), r = L.find(x => x.a === 'ruta'), g = L.find(x => lugar(x.t) || x.l && x.a !== 'ruta'); if (r && (!g || r.s <= g.s)) return dice([`${Hoy(k)} sale a las ${T(r.s)}, señor: ${nomb(r)}.`, r.s - n < 90 && n >= 0 ? `Le quedan ${H(r.s - n)}.` : '']); dice(g ? [`${Hoy(k)} tiene ${nomb(g)} a las ${T(g.s)}, señor, pero sin tiempo de traslado agendado.`, '¿Cuánto demora en llegar? Dígame, por ejemplo: "ir al dentista a las 3, 40 minutos".'] : `${Hoy(k)} ya no tiene que salir, señor.`); },
  sobra: ({ k }) => { CH.tema = null; const vN = new Set(), L = plan(k).filter(x => !x.f && !firme(x) && x.s > (k === today() ? nowM() : -1) && !['comida', 'ruta', 'aseo'].includes(x.a)).sort((a, b) => (PESO[a.a] || .8) - (PESO[b.a] || .8) || a.e - a.s - b.e + b.s).filter(x => !vN.has(sig(nomb(x))) && vN.add(sig(nomb(x)))); if (L[0]) CH.tema = { k, x: L[0] }; dice(L.length ? [`Lo más flexible ${k === today() ? 'de hoy' : cuandoD(k)}, señor, es ${nomb(L[0])}, de ${T(L[0].s)} a ${T(L[0].e)}.`, L[1] ? `Después, ${lista3(L.slice(1, 3).map(nomb))}.` : '', '¿Qué hago con eso?'] : `${Hoy(k)} no le queda nada que pueda soltar, señor: es trabajo, citas o cuidado personal.`, L.length ? [['Pasarlo a otro día', () => HACE.noHizo({ k, x: L[0], fut: true }), 1], ['Quitarlo', () => ordenCambio('cancela ' + nomb(L[0]) + (k === today() ? '' : ' del ' + F(k, { day: 'numeric', month: 'long' })))], ['No', NO1]] : []); },
  metaEnt: () => cuenta('entreno'),
  tratQue: () => { const M = PRIV.trato, n = proxTrat(true), m = proxTrat(false), h = z => `${cuandoD(z.k)}, a las ${T(z.x.s)}`; dice(!n && !m ? `Ya terminó su ${M.nom}, señor.` : [n && n.k === today() ? `Hoy en la noche sí le toca, señor: ${n.x.t.trim()}, a las ${T(n.x.s)}.` : n ? `Hoy en la noche descansa, señor. ${n.x.t.trim()}: ${h(n)}.` : 'Ya no le quedan noches, señor.', m ? `${m.x.t.trim()}: ${h(m)}.` : '', `Es un día sí y un día no, hasta el ${F(finTrat(), { day: 'numeric', month: 'long' })}.`, M.sol || '']); },
  tratSi: () => { const u = ultTrat(); if (!u) return HACE.tratQue(); callado(() => dia(b => { b.est = { ...b.est, [u.x.id + u.x.s]: 1 }; }, u.k)); const n = proxTrat(); dice([di('trs', `Muy bien, señor. ${u.x.t.trim()}: cumplido.`, `Anotado, señor: ${u.x.t.trim()}, hecho.`), n ? `Lo siguiente es ${n.x.t.trim()}, ${cuandoD(n.k)}, a las ${T(n.x.s)}.` : '', !esNocheT(u.x) && PRIV.trato.sol || ''], [['Deshacer', HACE.deshacer]]); },
  tratNo: ({ cr, pas, hoy }) => {
    const u = ultNoche(), n = proxTrat(true), c = ultTrat();
    if (cr) { if (c && !esNocheT(c.x)) callado(() => dia(b => { b.est = { ...b.est, [c.x.id + c.x.s]: 0 }; }, c.k)); return dice(['Entendido, señor. Lo de la mañana queda como no hecho; las noches siguen igual.', n ? `La próxima noche es ${cuandoD(n.k)}.` : ''], [['Deshacer', HACE.deshacer]]); }
    const falto = pas && u && estado(u.k, u.x).v !== 1, k0 = falto ? u.k : n?.k; if (!k0) return HACE.tratQue(); if (!falto && (pas || hoy ? k0 > today() : k0 > add(today(), 1))) return dice(`Tranquilo, señor: no le toca hasta ${cuandoD(k0)} en la noche.`); mueveTrat(k0);
  },
  tratMal: () => { const n = proxTrat(true); dice(['Lo siento, señor. Si le molesta, lo prudente es no aplicarse nada hoy y consultarlo con quien le indicó el tratamiento.', n ? `Lo siguiente está para ${cuandoD(n.k)} en la noche.` : ''], n ? [['Pasarlo un día', () => mueveTrat(n.k)], ['Dejarlo como está', NO1]] : []); },
  tratFin: () => { const w = ensayar(pon => { sacaTrat(pon, add(today(), nowM() > 720 ? 0 : 1)); return {}; }).w; dice(['¿Quito de la agenda lo que queda del tratamiento, señor? Cada baño vuelve a como estaba.'], [['Sí, quitarlo', () => { callado(() => guardar(w, 'Tratamiento quitado.')); dice('Hecho, señor.', [['Deshacer', HACE.deshacer]]); }, 1], ['No', NO1]]); },
  olvido: () => { const D = dudas(today()), M = minis().filter(x => !x.d), Q = Object.values(S.lista).filter(x => porHacer(x) && !x.mini && !x.k), C = crucesCerca(2); dice(D.length + M.length + Q.length + C.length ? ['Esto es lo que yo revisaría, señor.', D.length ? `Sin confirmar: ${lista3(unicos(D).slice(0, 4))}.` : '', M.length ? `Pendientes cortos: ${lista3(M.slice(0, 4).map(x => x.t))}.` : '', Q.length ? `Sin fecha: ${lista3(Q.slice(0, 4).map(x => x.t))}.` : '', C.length ? `Y ${C.length === 1 ? 'un cruce' : C.length + ' cruces'} de horario.` : ''] : 'Nada que yo sepa, señor. Todo confirmado y sin pendientes.', C.length ? [['Ver el cruce', () => diceCruce(C[0], C.length)]] : []); },
  apuro: () => { const L = plan(today()).filter(x => !x.f && x.s > nowM()), p = [...L].sort((a, b) => (PESO[b.a] || .8) - (PESO[a.a] || .8))[0], s = [...L].filter(x => !firme(x) && ['proyectos', 'influ', 'casa'].includes(x.a))[0]; dice([di('apu', 'Tranquilo, señor. Vamos por partes.', 'Respire, señor. No todo es para hoy.', 'Lo ordenamos, señor.'), p ? `Lo que más pesa de lo que queda: ${nomb(p)}, a las ${T(p.s)}.` : 'Hoy ya no le queda nada agendado.', s && s !== p ? `Lo que puede esperar: ${nomb(s)}.` : ''], s ? [['Aligerar el día', () => HACE.despeja({ k: today(), de: 0, a: 1440, n: 'el día', poco: true })], ['¿Qué hago primero?', () => { CH.L.push({ yo: '¿Qué hago primero?' }); HACE.recomienda({}); }]] : []); },
  libreSem: ({ k, sem }) => { const D = sem ? entreDias(today(), add(lunes(today()), 6)) : [k], L = D.map(d => [d, gaps(plan(d), Math.max(360, d === today() ? nowM() : 0), 1320).reduce((s, g) => s + Math.max(0, g[1] - g[0]), 0)]), t = L.reduce((s, x) => s + x[1], 0), m = [...L].sort((a, b) => b[1] - a[1])[0]; dice(t < 5 ? `${sem ? 'Lo que queda de la semana' : Hoy(k)} está completo, señor.` : [sem ? `Le quedan ${H(t)} libres hasta el domingo, señor.` : `${Hoy(k)} tiene ${H(t)} libres, señor.`, sem && L.length > 1 ? `El día con más espacio es ${cuandoD(m[0])}: ${H(m[1])}.` : '']); },
  planHoras: ({ t, l, k }) => { const R = raices(t), D = l === null ? [k] : entreDias(add(lunes(today()), l), add(lunes(today()), l + 6)), X = D.flatMap(d => plan(d).filter(x => !x.f && x.a !== 'ruta' && nombra(x.t, R))), n = l === null ? cuandoD(k) : l ? 'la próxima semana' : 'esta semana'; dice(X.length ? `${n.replace(/^./, c => c.toUpperCase())} tiene agendadas ${H(X.reduce((s, x) => s + x.e - x.s, 0))} de ${nomb(X[0])}, señor.` : `No veo eso en su agenda ${n === 'hoy' ? 'de hoy' : 'de ' + n}, señor.`); },
  dormirA: ({ s }) => { const I = ideal(add(today(), 1)), h = s ?? (I ? (I.a + 1440) % 1440 : 1290), L = plan(today()).filter(x => !x.f && x.e > h && x.s > nowM()); if (h <= nowM() || h < 720) return dice('Entonces ya es hora, señor. Que descanse.'); const p = proximaManana(); dice([`Muy bien, señor: a dormir a las ${T(h)}.`, L.length ? `Después de esa hora aún tiene ${lista3([...new Set(L.map(nomb))])}.` : 'No tiene nada después de esa hora.', p || '', L.length ? '¿Le despejo la noche desde ahí?' : ''], L.length ? [['Sí, despéjela', () => HACE.despeja({ k: today(), de: h, a: 1440, n: 'la noche' }), 1], ['No', NO1]] : []); },
  adios: () => cuenta('adios'), queFalta: () => cuenta('hoy'),
  charla: ({ h }, l) => dice(h[1](), (h[2] || []).map(t => t === 'NOTA' ? ['Sí, guardarlo', () => guardar(Object.fromEntries([comoNota(l)]), 'Guardado como nota.'), 1] : [t, () => { CH.L.push({ yo: t }); responde(t === 'Deshacer lo último' ? 'deshacer' : t); }])),
  // Cambiar varias cosas
  correTodo: ({ m }) => { const fijos = [...new Set(plan(today()).filter(x => x.s >= nowM() && !x.f && firme(x)).map(nomb))], n = Math.ceil(nowM() / 5) * 5, { act } = ahoraY(), s = act ? act.e : n, q = redistribuye(today(), { s, e: s }, null, false, false, m), w = ensayar(pon => { aplicaR(pon, today(), q); return {}; }).w; if (!q.ch.length) return dice('No hay nada flexible que correr en lo que queda de hoy, señor.'); dice([`Corro ${H(m)} lo que queda de hoy, señor.`, fijos.length ? `${lista3(fijos)} no se ${fijos.length === 1 ? 'mueve' : 'mueven'}.` : '', '¿Lo hago?'], [['Sí, córralo', () => guardar(w, 'Horario corrido ' + H(m) + '.'), 1], ['No', NO1]], `<div class="reac">${q.ch.map(c => `<p>${E(c)}</p>`).join('')}</div>`); },
  cambiaLugar: ({ a, b }) => { const [p, q] = a.s < b.s ? [a, b] : [b, a], k = today(), w = ensayar(pon => { const mueve1 = (x, s) => { const e = s + x.e - x.s; if (x.o) { const ev = sacaCal(pon, x.o); meteCal(pon, { ...ev, s, e }); } else pon('days/' + k, { ...S.days[k], mv: { ...S.days[k]?.mv, [x.id]: plan(k).filter(z => z.id === x.id && z.s !== x.s).map(z => ({ s: z.s, e: z.e })).concat({ s, e }).sort((c, d) => c.s - d.s) } }); }; mueve1(q, p.s); mueve1(p, q.e - (p.e - p.s)); return {}; }).w, d = q.e - q.s; dice([`Primero ${nomb(q)}, de ${T(p.s)} a ${T(p.s + d)}, y después ${nomb(p)}, de ${T(q.e - (p.e - p.s))} a ${T(q.e)}.`, '¿Los cambio, señor?'], [['Sí, cámbielos', () => guardar(w, 'Intercambiados.'), 1], ['No', NO1]]); },
  despierta: ({ k, s }) => { const x = plan(k).find(x => !x.f && x.s < 720 && x.a !== 'ruta') || null; const I = s >= 480 ? 0 : s - 480, a = (I + 1440) % 1440; if (!x || x.s === s) return dice([x ? `Ya está así, señor: ${Hoy(k).toLowerCase()} empieza a las ${T(s)}, con ${nomb(x)}.` : `${Hoy(k)} no tiene nada en la mañana, señor.`, `Para dormir 8 horas, acuéstese a las ${T(a)}.`]); const r = correA(k, x, s, s + x.e - x.s); dice([`${Hoy(k)} empezaría a las ${T(s)}, con ${nomb(x)}, señor.`, `Para dormir 8 horas, acuéstese a las ${T(a)}.`, 'La alarma del celular cámbiela usted: esa no la toco.', '¿Muevo el inicio del día?'], [['Sí, muévalo', () => guardar(r.w, 'Inicio del día ajustado.'), 1], ['No', NO1]], r.ch.length ? `<div class="reac">${r.ch.map(c => `<p>${E(c)}</p>`).join('')}</div>` : ''); },
  avisa: ({ m, t }) => { const s = nowM() + m; if (s > 1430) return dice('Eso ya sería mañana, señor. Dígame a qué hora se lo recuerdo.'); const nom2 = t ? t.replace(/^./, c => c.toUpperCase()) : 'Aviso de ' + H(m); callado(() => guardar({ ['lista/' + nid()]: { t: nom2, n: Date.now(), d: false, dur: 5, k: today(), s, mini: true } }, 'Aviso listo.')); dice([`Listo, señor. Le aviso a las ${T(s)}${t ? ': ' + nom2 : ''}.`, 'Funciona con el planificador abierto.'], [['Deshacer', () => HACE.deshacer()]]); },
  // Mirar la agenda
  primero: ({ k }) => { const L = plan(k).filter(x => !x.f), I = ideal(k); dice(L.length ? [`${Hoy(k)} empieza a las ${T(L[0].s)}, con ${nomb(L[0])}, señor.`, I && k > today() ? `Para descansar bien, duérmase a las ${T((I.a + 1440) % 1440)}.` : ''] : `${Hoy(k)} no tiene nada agendado, señor. Duerma tranquilo.`); },
  ultimo: ({ k }) => { const x = plan(k).filter(x => !x.f).sort((a, b) => b.e - a.e)[0]; dice(x ? [`${Hoy(k)} termina a las ${T(x.e)}, con ${nomb(x)}, señor.`, k === today() && x.e > nowM() ? `Faltan ${H(x.e - nowM())}.` : ''] : `${Hoy(k)} no tiene nada agendado, señor.`); },
  vecino: ({ k, x, antes }) => { const L = plan(k).filter(y => !y.f && y !== x), y = antes ? L.filter(y => y.s < x.s).at(-1) : L.find(y => y.s >= x.s && y.e > x.e); dice(y ? `${antes ? 'Antes' : 'Después'} de ${nomb(x)} tiene ${nomb(y)}, de ${T(y.s)} a ${T(y.e)}, señor.` : `No tiene nada ${antes ? 'antes' : 'después'} de ${nomb(x)}, señor.`); },
  carga: ({ k }) => { const L = plan(k).filter(x => !x.f), n = ocupa(L, 360, 1320), q = Math.round(n / 9.6); dice([`${Hoy(k)} está al ${q} %, señor: ${H(n)} ocupadas entre las 6:00 y las 22:00.`, n < 960 ? `Le ${960 - n < 120 ? 'queda' : 'quedan'} ${H(960 - n)} libres.` : '']); },
  masLibre: ({ no }) => { const D = entreDias(add(today(), 1), add(today(), 7)).map(k => [k, 960 - ocupa(plan(k).filter(x => !x.f), 360, 1320)]).sort((a, b) => no ? a[1] - b[1] : b[1] - a[1]); dice([`De los próximos 7 días, el más ${no ? 'ocupado' : 'libre'} es ${cuandoD(D[0][0])}, señor: ${H(D[0][1])} sin nada.`, `Le sigue ${cuandoD(D[1][0])}, con ${H(D[1][1])}.`]); },
  hueco: ({ m, k }) => { const G = k ? gaps(plan(k), Math.max(420, k === today() ? Math.ceil((nowM() + 5) / 15) * 15 : 0), 1320).filter(g => g[1] - g[0] >= m).slice(0, 4).map(g => ({ k, s: g[0] })) : [...Array(10)].map((_, i) => huecos(m, add(today(), i), 1, 1)[0]).filter(Boolean).slice(0, 4), pon1 = g => { dice(`${Hoy(g.k)} a las ${T(g.s)}, perfecto. ¿Qué pongo ahí, señor?`); CH.slot = { k: g.k, s: g.s, dur: m }; CH.pregunta = l => { CH.slot = null; const r = entiende(l); Object.assign(r, { k: g.k, s: g.s, dur: r.hd ? r.dur : m, f: true, dicho: true, mini: false, por: '', hue: true }); propon([r]); }; }; dice(G.length ? `Tengo estos espacios de ${H(m)}, señor. ¿Cuál le sirve?` : `No encuentro ${H(m)} seguidos ${k ? cuandoD(k) : 'en los próximos días'}, señor.`, G.map(g => [F(g.k, { weekday: 'short', day: 'numeric' }) + ', ' + T(g.s), () => pon1(g)])); },
  puedo: ({ t }) => { const r = lee1(t), k0 = r.k; r.mini = false; if (r.s !== null && /^Hay espacio/.test(r.por)) return propon([r], 'Sí le alcanza, señor.'); if (r.s === null) r.dicho = false; const g = r.s === null || r.sug ? sugerencias(r.t, r.dur, r.k, r.f ? 1 : 3).find(g => !g.x) : null; if (r.s !== null && r.dicho) { const c = plan(r.k).filter(x => !x.f && x.s < r.s + r.dur && x.e > r.s), f = c.filter(firme); return propon([r], f.length ? `Está justo, señor: a esa hora tiene ${lista3([...new Set(f.map(nomb))])}.` : c.length ? 'Sí se puede, señor, moviendo un poco lo demás.' : 'Sí, señor. A esa hora está libre.'); } if (!g) { r.pend = false; const o = sugerencias(r.t, r.dur, add(r.k, 1), 7)[0]; if (!o) return dice(`No veo espacio para eso en la semana, señor. Si es importante, dígame la hora y muevo lo demás.`); Object.assign(r, { k: o.k, s: o.s, sug: true, f: true, por: 'Ahí cabe bien.' }); return propon([r], `${Hoy(k0)} está difícil, señor.`); } Object.assign(r, { k: g.k, s: g.s, sug: true, por: 'Ahí cabe sin mover nada.' }); propon([r], 'Sí le alcanza, señor.'); },
  opina: ({ k }) => dice([di('opi', 'Déjeme ver, señor.', 'Mi opinión sincera, señor.', 'Lo reviso, señor.'), ...opinion(k)], [['Aligerar ese día', () => HACE.despeja({ k, de: 0, a: 1440, n: 'el día', poco: true })]]),
  // Recuento
  hice2: ({ l: [a, b, n] }) => { const X = entreDias(a, b).flatMap(k => plan(k).filter(x => estado(k, x).v === 1)), mi = Object.values(S.lista).filter(x => x.d && x.dk >= a && x.dk <= b).map(x => x.t); dice(X.length || mi.length ? [`${n.replace(/^./, c => c.toUpperCase())} cumplió ${cuantos(X.length, 'actividad', 'actividades')}, señor${X.length ? ': ' + lista3(unicos(X).slice(0, 6)) : ''}.`, mi.length ? `Y resolvió: ${lista3(mi.slice(0, 5))}.` : ''] : [`No tengo nada confirmado ${n === 'hoy' ? 'todavía hoy' : n}, señor.`, 'Dígame qué hizo y lo anoto.']); },
  noHice2: ({ l: [a, b, n] }) => { const X = entreDias(a, b).flatMap(k => plan(k).filter(x => estado(k, x).v === 0)), D = entreDias(a, b).reduce((s, k) => s + dudas(k).length, 0); dice([X.length ? `${n.replace(/^./, c => c.toUpperCase())} no cumplió: ${lista3(unicos(X).slice(0, 6))}, señor.` : `No tengo nada marcado como incumplido ${n}, señor.`, D ? `Hay ${cuantos(D, 'actividad', 'actividades')} por confirmar.` : ''], pendientesDe(1).length ? [['Recuperar algo', () => { const p = pendientesDe(1)[0]; propon([{ ...otroRato(p.k, p.x) }]); }]] : []); },
  cuantoHizo: ({ t, veces, l: [a, b, n] }) => { const R = raices(t), D = entreDias(a, b), X = D.flatMap(k => plan(k).filter(x => (x.a !== 'ruta' || R.includes('regresar')) && nombra(x.t, R)).map(x => ({ x, k, v: estado(k, x).v }))), si = X.filter(x => x.v === 1), nn = X.filter(x => x.v === null && (x.k < today() || x.x.e <= nowM())).length, m = si.reduce((s, { k, x }) => { const r = realidad(k, x) || x; return s + r.e - r.s; }, 0), no2 = X[0] ? nomb(X[0].x) : t; if (!X.length) return dice(`No encuentro "${t}" en su agenda ${n === 'hoy' ? 'de hoy' : 'de ' + n}, señor.`.replace(/^No encuentro "\S+[éí]"/, 'No veo eso')); dice([veces ? `${n.replace(/^./, c => c.toUpperCase())} cumplió ${no2} ${cuantos(new Set(si.map(x => x.k)).size, 'día', 'días')}, señor.` : `${n.replace(/^./, c => c.toUpperCase())} suma ${H(m)} de ${no2}, señor.`, nn ? `Solo cuento lo confirmado: ${nn === 1 ? 'falta 1' : 'faltan ' + nn} por confirmar.` : '']); },
  ultimaVez: ({ t }) => { const R = raices(t.replace(/^(?:no )/, '')); for (let i = 0; i < 90; i++) { const k = add(today(), -i), x = plan(k).find(x => nombra(x.t, R) && x.a !== 'ruta' && estado(k, x).v === 1); if (x) return dice(`La última vez confirmada fue ${i === 0 ? 'hoy' : i === 1 ? 'ayer' : 'el ' + F(k) + ', hace ' + i + ' días'}, señor: ${nomb(x)}, a las ${T((realidad(k, x) || x).s)}.`); } dice('No tengo ninguna confirmada en los últimos 90 días, señor.'); },
  cuantoDura: ({ k, x }) => dice(`${nomb(x)} dura ${H(x.e - x.s)}, señor: ${cuandoD(k)}, de ${T(x.s)} a ${T(x.e)}.`),
  durmio: ({ l: [a, b, n] }) => { const Z = entreDias(a, b).map(k => noche(k)).filter(z => z?.h), p = Z.reduce((s, z) => s + z.h, 0) / Z.length; if (!Z.length) return dice(`No tengo su sueño de ${n === 'anoche' ? 'anoche' : n}, señor. Dígame, por ejemplo: "dormí de 11 a 6".`); dice(Z.length === 1 ? [`Durmió ${H(Math.round(Z[0].h * 60))}, señor.`, Z[0].por && Z[0].por !== 'tú' ? 'Es un cálculo; si no fue así, corríjame.' : '', p >= 7 ? 'Dentro de lo recomendado.' : 'Menos de lo recomendado. Hoy conviene acostarse antes.'] : [`En promedio, ${H(Math.round(p * 60))} por noche ${n}, señor.`, p >= 7 ? 'Dentro de lo recomendado.' : 'Por debajo de las 7 horas recomendadas.']); },
  compara: () => { const [a, b] = muestra(0, (wd(today()) || 7) - 1), d = wd(today()) || 7, [c, e] = muestra(d, d + 6); if (b < 3 || e < 3) return dice('Aún no tengo suficientes actividades confirmadas en las dos semanas para comparar, señor.'); const x = Math.round(a / b * 100), y = Math.round(c / e * 100); dice([`Esta semana va al ${x} % y la pasada cerró en ${y} %, señor.`, x > y ? 'Va mejorando.' : x < y ? 'Va un poco por debajo, pero hay tiempo de recuperar.' : 'Va igual de constante.']); },
  habitos: () => { const L = Object.entries(S.habits); dice(L.length ? [`Hoy lleva ${habs(today()).filter(([i, h]) => hecho(i, h, today())).length} de ${habs(today()).length} hábitos, señor.`, ...L.map(([i, h]) => [racha(i, h), h.t.trim()]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([n, t]) => `${t}: ${cuantos(n, 'día seguido', 'días seguidos')}.`)] : 'Aún no tiene hábitos, señor. Puede decirme "leer cada día".'); },
  metas: () => { const en = entrenos(today()), t = lectura(); dice([`Entrenamientos: ${en.si} de ${en.meta} esta semana, señor.`, t.ritmo ? `Lectura: necesita ${cuantos(Math.ceil(t.ritmo), 'página', 'páginas')} por día.` : 'Lectura: dígame qué libro está leyendo en la vista Yo.', mejora()]); },
  notas2: ({ t }) => { const R = raices(t), L = Object.entries(S.notas).filter(([, x]) => !t || nombra(x.t + ' ' + (x.x || ''), R)).sort((a, b) => b[1].n - a[1].n); dice(L.length ? `${t ? 'Encontré' : 'Tiene'} ${cuantos(L.length, 'nota', 'notas')}, señor${L.length > 4 ? '. Las más recientes' : ''}:` : t ? `No encontré notas sobre "${t}", señor.` : 'No tiene notas guardadas, señor.', L.slice(0, 4).map(([id, x]) => [(x.t || x.x || 'Sin título').slice(0, 48), () => A.notaVer({ id })])); },
  libro: () => { const g = cfg(), t = lectura(); dice(g.libro ? [`Está leyendo ${g.libro}, señor.`, t.ritmo ? `Le tocan ${cuantos(Math.ceil(t.ritmo), 'página', 'páginas')} por día para terminarlo a tiempo. Hoy lleva ${S.days[today()]?.leo || 0}.` : ''] : 'Aún no me ha dicho qué libro lee, señor.', g.libro ? [] : [['Anotar mi libro', () => A.libro()]]); },
  faltaDia: ({ k, n }) => { const d = desvio(k); dice(d === 0 ? `¡Es hoy, señor!` : `${d === 1 ? 'Falta 1 día' : 'Faltan ' + d + ' días'} para ${n}, señor: cae ${F(k, { weekday: 'long' })}.`); },
  queDia: ({ k, n }) => dice(`${n || F(k, { day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase())} cae ${F(k, n ? undefined : { weekday: 'long' })}, señor${desvio(k) > 0 ? `, en ${cuantos(desvio(k), 'día', 'días')}` : ''}.`),
  calcula: ({ v }) => dice(di('calc2', `Da ${numero(v)}, señor.`, `${numero(v)}, señor.`, `El resultado es ${numero(v)}, señor.`)),
  hasta: ({ k, x, e }) => pideCorrer(k, x, x.s, e, [`${nomb(x)}: hoy, de ${T(x.s)} a ${T(e)}, señor.`], '¿Lo ajusto?'),
  sinAyer: () => dice(di('ayer', 'No encuentro eso en su agenda de ayer, señor.', 'Ayer no lo tenía agendado, señor. No hay nada que marcar.')),
  enCasa: () => dice([di('casa', 'Bienvenido a casa, señor.', 'Qué bueno que ya llegó, señor.'), proximo()]),
  deshacer: () => { if (!CH.vuelta) return dice('No tengo nada que deshacer, señor.'); const v = CH.vuelta; CH.vuelta = CH.hecho = null; callado(v); dice(di('desh', 'Listo, señor. Volvió como estaba.', 'Deshecho, señor. Aquí no pasó nada.')); },
  empieza: ({ k, x, t, ent, sigue }) => {
    const n = nowM(), n5 = n - n % 5;
    // "Estoy entrenando" a mitad del bloque: ya venía haciéndolo, no recién empieza.
    if (sigue && x && x.s <= n && n < x.e) { const ge = x.a === 'salud' && (ent || tipoEnt(k)), b = structuredClone(S.days[k] || {}); b.est = { ...b.est, [x.id + x.s]: 1 }; if (ge) b[ent ? 'ent' : 'entA'] = ge; callado(() => guardar({ ['days/' + k]: b }, nomb(x) + ': cumplido.')); return dice([di('sig1', `Perfecto, señor. ${nomb(x)}, marcado como cumplido.`, `Anotado, señor. Va por buen camino: ${nomb(x)} cumplido.`), ge && !opcEnt(x.t).includes(ge) ? `Hoy toca ${gru(ge)}.` : '', `Le quedan ${H(x.e - n)}, hasta las ${T(x.e)}.`], [...n - x.s >= 15 ? [['Recién empecé', () => { const c = x.id + x.s, b = structuredClone(S.days[k] || {}); b.en = { ...b.en, [c]: n }; callado(() => guardar({ ['days/' + k]: b }, '')); pideCorrer(k, x, n5, Math.min(n5 + x.e - x.s, 1439), ['Entendido, señor.'], `¿Lo ajusto de ${T(n5)} a ${T(Math.min(n5 + x.e - x.s, 1439))} y corro lo que sigue?`); }]] : [], ['Deshacer', HACE.deshacer]]); }
    if (!x || x.s - n > 240 || x.e <= n - 90) { const r = entiende(t || nomb(x)); r.t = x ? nomb(x) : r.t.replace(/^(\w+?)(ando|iendo)\b/i, (m, a, b) => b === 'ando' ? a + 'ar' : m); return Object.assign(r, { k: today(), s: n5, f: true, dicho: true, por: '', ya: true, rep: 1, mini: false, nota: false }), propon([r], x ? `Tenía ${nomb(x)} a las ${T(x.s)}, señor. Lo anoto desde ahora.` : `No lo tenía en la agenda de hoy, señor.`); }
    const c = x.id + x.s, d = x.e - x.s, lejos1 = Math.abs(n - x.s), b = structuredClone(S.days[k] || {}); b.est = { ...b.est, [c]: 1 }; b.en = { ...b.en, [c]: n }; const ge = x.a === 'salud' && (ent || tipoEnt(k)); if (ge) b[ent ? 'ent' : 'entA'] = ge; if (lejos1 >= 10 && !(n >= x.e)) b.real = { ...b.real, [c]: { s: n5, e: Math.min(n5 + d, 1439) } };
    callado(() => guardar({ ['days/' + k]: b }, nomb(x) + ': cumplido.'));
    const L = [di('emp1', `Marcado, señor: ${nomb(x)} cumplido.`, `Anotado, señor. ${nomb(x)}, en marcha y marcado como cumplido.`, `Muy bien, señor. Ya marqué ${nomb(x)}.`), ge ? `Hoy toca ${gru(ge)}.` : '', x.a === 'salud' ? di('emps', 'Dele con todo. Avíseme cuando termine.', 'Buen entrenamiento. Aquí cuido el resto del horario.', 'A sudar. Me avisa al terminar.') : di('emp2', 'Avíseme cuando termine.', 'Que le rinda.', 'Yo vigilo la hora.')];
    if (lejos1 >= 15 && n < x.e) return pideCorrer(k, x, n5, Math.min(n5 + d, 1439), [...L.slice(0, 1), n > x.s ? `Empezó ${H(lejos1)} después de lo previsto.` : `Se adelantó ${H(lejos1)}.`], `¿Lo ajusto de ${T(n5)} a ${T(Math.min(n5 + d, 1439))} y corro lo que sigue?`);
    dice([...L, n < x.e ? `Está previsto hasta las ${T(x.e)}.` : ''], [...ge && !ent ? [['Fue otro grupo', () => A.entTipo({ k })]] : [], ['Deshacer', HACE.deshacer]]);
  },
  termina: ({ k, x, llego, ent }) => {
    const n = nowM(), c = x.id + x.s, hoy = k === today(), n5 = n - n % 5, b = structuredClone(S.days[k] || {}), en = b.en?.[c], d = x.e - x.s, mas = hoy ? plan(k).filter(y => y !== x && sig(y.t) === sig(x.t) && y.a === 'trabajo' && y.s < x.s && estado(k, y).v === null) : [];
    b.est = { ...b.est, [c]: 1 }; const ge = x.a === 'salud' && (ent || tipoEnt(k)); if (ge) b[ent ? 'ent' : 'entA'] = ge; for (const y of mas) b.est[y.id + y.s] = 1; if (hoy) { b.fin = { ...b.fin, [c]: n }; const a = en ?? b.real?.[c]?.s ?? (x.s < n - 5 ? x.s : Math.max(0, n5 - d)); if (Math.abs(n - x.e) >= 10 && n - x.e < 90 || a !== x.s && n - x.e < 90) b.real = { ...b.real, [c]: { s: a - a % 5, e: Math.max(n5, a - a % 5 + 5) } }; }
    callado(() => guardar({ ['days/' + k]: b }, nomb(x) + ': cumplido.'));
    const L = [llego ? di('lleg', `Bienvenido, señor. Marqué ${nomb(x)} como cumplido.`, `Llegada registrada, señor. ${nomb(x)}, cumplido.`) : di('ter1', `Bien hecho, señor. ${nomb(x)} queda cumplido.`, `Excelente, señor. ${nomb(x)}, cumplido.`, `Anotado, señor: ${nomb(x)} cumplido.`), ge ? `Lo cuento como ${gru(ge)}.` : ''], sg = hoy && plan(k).find(y => !y.f && y !== x && y.s >= Math.min(n, x.e) && y.e > n && y.s > x.s);
    if (mas.length) L.push(`También marqué ${mas.length === 1 ? 'el tramo anterior' : 'los ' + mas.length + ' tramos anteriores'}.`);
    if (hoy && n - x.e >= 10 && n - x.e < 90 && sg && sg.s < n5 && !firme(sg)) return pideCorrer(k, x, x.s, n5, [...L, `Terminó ${H(n - x.e)} después.`], '¿Corro lo que sigue para que no se le junte?');
    const lib = sg ? sg.s - n : 0, m = hoy && lib >= 10 ? minis().find(y => !y.d) : null; if (hoy) { if (sg) L.push(lib >= 10 ? `Tiene ${H(lib)} libres antes de ${nomb(sg)}, a las ${T(sg.s)}.` : `Sigue ${nomb(sg)}, a las ${T(sg.s)}.`); else L.push(proximo()); if (m) L.push(`Buen momento para un pendiente corto: ${m.t}.`); }
    dice(L, [...ge && !ent ? [['Fue otro grupo', () => A.entTipo({ k })]] : [], ['Deshacer', HACE.deshacer]]);
  },
  noHizo: ({ k, x, fut }) => {
    if (fut) return dice([`${nomb(x)} es a las ${T(x.s)}, señor: aún está a tiempo.`, '¿Lo quito de hoy o lo pasamos a otro momento?'], [['Pasarlo', () => { const r = otroRato(k, x); if (!r) return dice('No encuentro espacio en los próximos 7 días, señor.'); delete r.rec; r.quita = { k, id: x.id, s: x.s }; r.k === k ? (r.k = add(k, 1), r.s = null, r.f = false, propon([r])) : propon([r]); }, 1], ['Quitarlo', () => ordenCambio('cancela ' + nomb(x))], ['Dejarlo', NO1]]);
    const c = x.id + x.s, b = structuredClone(S.days[k] || {}); b.est = { ...b.est, [c]: 0 }; if (b.real) delete b.real[c]; if (b.en) delete b.en[c]; callado(() => guardar({ ['days/' + k]: b }, nomb(x) + ': no cumplido.'));
    const r = ['salud', 'proyectos', 'influ', 'casa', 'familia'].includes(x.a) ? otroRato(k, x) : null;
    dice([di('noh', `Gracias por la honestidad, señor. ${nomb(x)} queda como no cumplido.`, `Entendido, señor. Marqué ${nomb(x)} como no cumplido. Pasa.`, `Anotado, señor: ${nomb(x)}, no cumplido. Mañana es otra oportunidad.`), r ? `Puede recuperarlo ${cuandoD(r.k)}, a las ${T(r.s)}. ¿Lo pongo ahí?` : ''], r ? [['Sí, recuperarlo', () => { CH.pide = null; aplica1([r]); }, 1], ['Otra hora', () => otras(r)], ['Dejarlo pasar', () => { callado(() => A.recuNo({ k, c })); dice(di('pasa', 'Muy bien, señor. Lo dejamos pasar.', 'Entendido, señor. Borrón y cuenta nueva.')); }]] : [['Deshacer', HACE.deshacer]]);
  },
  mini: ({ i }) => { const { id, ...x } = i; callado(() => guardar({ ['lista/' + id]: { ...x, d: true, dk: today() } }, x.t + ': hecho.')); const q = minis().filter(y => !y.d); dice([di('min1', `Tachado, señor: ${x.t}.`, `${x.t}, hecho. Uno menos, señor.`, `Listo, señor. ${x.t} ya no está pendiente.`), q.length ? `Le ${q.length === 1 ? 'queda' : 'quedan'}: ${lista3(q.slice(0, 3).map(y => y.t))}.` : 'No le quedan pendientes cortos hoy.'], [['Deshacer', HACE.deshacer]]); },
  siento: ({ v, n }) => {
    const s = tramoDe(nowM()), b = structuredClone(S.days[today()] || {}); marca(b, s, v); callado(() => guardar({ ['days/' + today()]: b }, 'Anotado en Cómo estás.'));
    const R1 = { enfermo: ['Lo siento, señor. Lo primero es que se recupere.', 'Cuídese, señor. La agenda puede esperar.'], estres: ['Lo entiendo, señor. Vamos por partes.', 'Respire, señor. Lo resolvemos paso a paso.'], cansado: ['Gracias por decírmelo, señor. No todo tiene que ser hoy.', 'Lo entiendo, señor. Bajemos el ritmo.'], triste: ['Lamento oírlo, señor. Un día así no define la semana.', 'Aquí estoy, señor. Hoy basta con lo esencial.'], feliz: ['¡Qué gusto, señor!', 'Me alegra oírlo, señor.'], motivado: ['Excelente, señor. Aprovechemos ese impulso.', 'Así me gusta, señor.'], tranquilo: ['Me alegra, señor. Buen estado para avanzar.', 'Perfecto, señor.'], bien: ['Me alegra, señor.', 'Bien, señor. Seguimos.'] }[n], mal = ['enfermo', 'estres', 'cansado', 'triste'].includes(n), r = mal ? despejar(today(), 0, 1440, n !== 'enfermo') : null, pro = n === 'motivado' || n === 'feliz' ? plan(today()).find(x => ['proyectos', 'influ', 'salud'].includes(x.a) && x.s > nowM()) : null;
    dice([di('s_' + n, R1), 'Lo anoté en "Cómo estás".', r?.otro.length ? `Puedo pasar a otro día lo que no es urgente: ${lista3([...new Set(r.otro.map(o => nomb(o.x)))])}.` : pro ? `A las ${T(pro.s)} tiene ${nomb(pro)}: buen momento para darlo todo.` : mal ? proximo() : ''], [...(r?.otro.length ? [['Aligerar mi día', () => HACE.despeja({ k: today(), de: 0, a: 1440, n: 'el día', poco: n !== 'enfermo' })]] : []), ...(mal && n !== 'enfermo' ? [['Respirar 1 minuto', () => A.respira()]] : []), ['No lo anote', HACE.deshacer]]);
  },
  despeja: ({ k, de, a, n, poco }) => { const r = despejar(k, de, a, poco), q = r.queda.length ? `Dejo donde ${r.queda.length === 1 ? 'está' : 'están'}: ${lista3(r.queda)}.` : ''; if (!r.otro.length) return dice([`No hay nada que pueda mover en ${n} de ${cuandoD(k).replace(/^el /, '')}, señor.`, q]); const w = ensayar(pon => { aplicaR(pon, k, r); return {}; }).w; dice([`Así le despejo ${n} de ${cuandoD(k).replace(/^el /, '')}, señor.`, q, '¿Lo hago?'], [['Sí, despéjelo', () => guardar(w, 'Listo: ' + n + ' quedó más libre.'), 1], ['No', NO1]], `<div class="reac">${r.ch.map(c => `<p>${E(c)}</p>`).join('')}</div>`); },
  foco: ({ no, m }) => dice(no ? 'No hay ningún temporizador en marcha, señor.' : ['Ya no tengo temporizador de foco, señor: lo quitamos.', `Si quiere, le reservo ${H(m || 25)} en la agenda.`], no ? [] : [['Reservar ' + H(m || 25), () => propon([{ ...entiende('concentrarme'), t: 'Concentración', a: 'proyectos', mini: false, k: today(), s: Math.ceil(nowM() / 5) * 5, dur: m || 25, f: true, dicho: true, por: 'Desde ahora.' }])], ['No', NO1]]),
  sueno: ({ a, b }) => { const w = structuredClone(S.days[today()] || {}), h = (b - a) / 60; w.sh = { a, b }; w.sueno = Math.round(h * 100) / 100; callado(() => guardar({ ['days/' + today()]: w }, 'Sueño anotado.')); dice([`Anotado, señor: durmió ${H(b - a)}, de ${reloj(a)} a ${reloj(b)}.`, h >= 7 ? 'Dentro de lo recomendado. Se nota.' : 'Menos de 7 horas. Esta noche conviene acostarse antes.'], [['Deshacer', HACE.deshacer]]); },
  suenoEd: () => { A.suenoEd({ k: today() }); dice('Confírmeme las horas en pantalla, señor.'); },
  desperte: () => { const L = plan(today()).filter(x => !x.f && x.e > nowM()); dice([di('desp', 'Buenos días, señor. ¿Descansó bien?', 'Buenos días, señor. Bienvenido de vuelta.'), L.length ? `Hoy empieza con ${nomb(L[0])}, ${L[0].s <= nowM() ? 'ahora mismo' : 'a las ' + T(L[0].s)}.` : 'Hoy no tiene nada agendado.', deTu(consejoClima(today()))], [['Anotar mi sueño', () => A.suenoEd({ k: today() })], ['¿Qué tengo hoy?', () => cuenta('hoy')]]); },
  leo: ({ n }) => { callado(() => { const b = structuredClone(S.days[today()] || {}); b.leo = num((b.leo || 0) + n, 0, 2000); guardar({ ['days/' + today()]: b }, n + ' páginas anotadas.'); }); const t = lectura(), h = S.days[today()].leo; dice([`Sumé ${cuantos(n, 'página', 'páginas')}, señor. Hoy lleva ${h}.`, t.ritmo ? h >= t.ritmo ? 'Ya cumplió su ritmo de hoy.' : `Con ${cuantos(Math.ceil(t.ritmo - h), 'página', 'páginas')} más llega al ritmo de hoy.` : ''], [['Deshacer', HACE.deshacer]]); },
  prioridad: ({ t }) => { const T3 = topDe(today()), i = Math.max(0, T3.findIndex(x => !x.t || x.au && !x.d)); t = t.replace(/^./, c => c.toUpperCase()); T3[i] = { t, d: false }; callado(() => guardar({ ['days/' + today()]: { ...S.days[today()], top: T3, topA: 1 } }, 'Prioridad guardada.')); dice(`Queda como prioridad ${i + 1} de hoy, señor: ${t}.`, [['Deshacer', HACE.deshacer]]); },
  productividad: () => { const p = productividad(), c = comoVa(p); dice([p.v === null ? 'Todavía no tengo nada confirmado hoy, señor. Dígame qué ya hizo y lo calculo.' : di('prod', `Va al ${p.v} %, señor.`, `Su productividad de ahora es ${p.v} %, señor.`), ...p.P.map(x => `${x[0]}: ${x[3] || Math.round(x[1] * 100) + ' %'}.`), c.uso, c.sube]); },
  recomienda: ({ m }) => { const { act, sigue } = ahoraY(), lib = act ? 0 : (sigue ? sigue.s : 1320) - nowM(), d = m || lib, M1 = minis().filter(y => !y.d), P1 = pendientesDe(1)[0], Sf = Object.entries(S.lista).find(([, x]) => !x.d && !x.mini && (x.dur || 30) <= d), T3 = topDe(today()).filter(porHacer), L = [], b = []; if (act && !m) L.push(`Ahora le toca ${nomb(act)}, hasta las ${T(act.e)}. Yo empezaría por ahí, señor.`); else L.push(d > 0 ? `Tiene ${H(d)}${sigue && !m ? ' antes de ' + nomb(sigue) : ''}, señor.` : 'Ya es hora de descansar, señor.');
    if (T3.length) L.push(`Su prioridad pendiente: ${T3[0].t}.`); if (M1.length) { L.push(`En unos minutos puede resolver: ${lista3(M1.slice(0, 2).map(y => y.t))}.`); b.push(...M1.slice(0, 2).map(y => ['Ya hice: ' + y.t, () => HACE.mini({ i: y })])); } if (d >= 25 && (m || !act)) { if (Sf) { L.push(`También cabe ${Sf[1].t}, que no tiene fecha.`); b.push(['Hacer ' + Sf[1].t, () => propon([{ ...entiende(Sf[1].t), mini: false, k: today(), s: Math.ceil(nowM() / 5) * 5, dur: Sf[1].dur || 30, f: true, dicho: true, por: 'Desde ahora.', lista: Sf[0] }])]); } else if (P1) L.push(`O recuperar ${nomb(P1.x)}.`); } if (L.length === 1 && (m || !act) && d > 0) L.push('Podría leer unas páginas, o simplemente descansar. También cuenta.'); dice(L, b); },
  libreA: ({ k, s }) => { const x = enHora(k, s); if (x) return dice([`No, señor. ${cuandoD(k).replace(/^./, c => c.toUpperCase())} a las ${T(s)} tiene ${nomb(x)}, hasta las ${T(x.e)}.`, firme(x) ? '' : 'Si surge algo, puedo moverlo.']); const y = plan(k).find(y => !y.f && y.s > s); dice([`Sí, señor. ${cuandoD(k).replace(/^./, c => c.toUpperCase())} a las ${T(s)} está libre${y ? `, hasta las ${T(y.s)}, cuando empieza ${nomb(y)}` : ''}.`, '¿Quiere que ponga algo ahí? Dígame qué.']); },
  queda: () => { const { act, sigue } = ahoraY(); dice(act ? `Le quedan ${H(act.e - nowM())} de ${nomb(act)}, señor. Termina a las ${T(act.e)}.` : sigue ? `Ahora está libre, señor. Faltan ${H(sigue.s - nowM())} para ${nomb(sigue)}.` : 'Ya no tiene nada más hoy, señor.'); },
  falta: ({ x }) => dice(`Faltan ${H(x.s - nowM())} para ${nomb(x)}, señor: es a las ${T(x.s)}.`),
  hora1: ({ k, x, fin }) => dice(`${nomb(x)} ${fin ? 'termina' : 'es'} ${cuandoD(k)}, a las ${T(fin ? x.e : x.s)}, señor.`),
  uv: ({ k }) => { const c = climaDe(k), hoy = k === today(), mx = Math.round(c.uv), u = Math.round(uvA(c, nowM())), i = nivelUV(hoy ? u : mx), al = uvAlto(c); dice([hoy ? `La radiación UV está en ${u}, ${UV[i][1].toLowerCase()}, señor. El máximo de hoy es ${mx}, ${UV[nivelUV(mx)][1].toLowerCase()}.` : `${cuandoD(k).replace(/^./, c => c.toUpperCase())} la radiación UV llegaría a ${mx}, ${UV[i][1].toLowerCase()}, señor.`, al && (!hoy || nowM() < al[1]) ? `Está alta de ${T(al[0])} a ${T(al[1])}: ${UV[nivelUV(mx)][2]}.` : hoy && u < 3 ? 'A esta hora puede salir sin protección.' : '', c.real ? '' : 'Es lo normal del mes; no tengo la medición de hoy.']); },
  clima: ({ k }) => { const c = climaDe(k); dice([`${cuandoD(k).replace(/^./, c => c.toUpperCase())} se esperan entre ${Math.round(c.min)}° y ${Math.round(c.max)}°, señor.`, deTu(consejoClima(k)), c.real ? '' : 'Es lo normal para esta época; no tengo el pronóstico del día.']); },
  pendientes: () => { const M1 = minis().filter(y => !y.d), Sf = sinFecha(); dice([M1.length ? `Cortos, para hoy: ${lista3(M1.map(y => y.t))}.` : 'No tiene pendientes cortos para hoy, señor.', Sf.length ? `Sin fecha: ${lista3(Sf.slice(0, 5))}.` : ''], M1.slice(0, 3).map(y => ['Ya hice: ' + y.t, () => HACE.mini({ i: y })])); }
};
// Una prioridad que se puede atender ya: si tiene su hora más tarde, todavía no toca.
const porHacer = x => x.t && !x.d && !(x.au && plan(today()).some(y => y.a === x.a && y.s > nowM()));
// Lo mismo, como lo escribió el usuario: con sus tildes.
const original = (t, l) => { const n = l.normalize('NFC'), i = sig(n).length === n.length ? sig(n).indexOf(t) : -1; return i < 0 ? t : n.slice(i, i + t.length); };
const cumple = (q, l) => { if (q.q === 'empieza' && q.x && /^(?:ya |todavia |aun )*(?:estoy|sigo|ando) (?!empez|comenz|inici|arranc|por )/.test(limpia(l || ''))) q.sigue = true; if (q.t && l) q.t = original(q.t, l); if (q.x) { CH.tema = { k: q.k || today(), x: q.x }; CH.hecho = null; } if (['clima', 'uv', 'hora1', 'opina', 'carga', 'primero', 'ultimo'].includes(q.q)) CH.tipo = q.q; return HACE[q.q](q, l); };
// Compara con sus últimos días a esta misma hora y dice qué subiría el número.
function comoVa(p) {
  const V = [...Array(7)].map((_, i) => productividad(add(today(), -i - 1), nowM()).v).filter(v => v !== null), m = V.length > 2 ? Math.round(V.reduce((a, b) => a + b, 0) / V.length) : null, k = today(), { act } = ahoraY(), T3 = topDe(k).find(porHacer), M1 = minis().find(x => !x.d), d = p.v === null || m === null ? 0 : p.v - m;
  return { m, uso: m === null || p.v === null ? '' : Math.abs(d) < 5 ? `Lo habitual a esta hora: ${m} %.` : `${d > 0 ? 'Por encima' : 'Por debajo'} de lo habitual a esta hora, que es ${m} %.`, sube: p.falta ? `Confirme ${cuantos(p.falta, 'actividad', 'actividades')} para afinar el cálculo.` : act && estado(k, act).v !== 1 ? `Lo que más suma ahora: ${nomb(act)}.` : T3 ? `Lo que más suma ahora: ${T3.t}.` : M1 ? `Un punto fácil: ${M1.t}.` : '' };
}
// "Hoy no voy al gym", "el jueves voy a oficina": cambian el tipo de día, no agregan un bloque.
function ordenTipo(txt) {
  const z = sig(txt).replace(/^surgio (algo)?[\s:,]*/, ''), no = /\bno\b/.test(z), r = leer(txt), o = {};
  const tk = tipoD(r.k); if (r.s !== null || r.wd || !tk || !deOutlook(r.k)) return null;
  if (/\b(voy|ire|ir|toca|tengo que ir|trabajo|trabajare)\b.*\boficina\b/.test(z)) o.ofi = !no;
  else if (/\b(trabajo|trabajare|trabajar)\b.*\b(virtual|casa|remoto)\b/.test(z)) o.ofi = no;
  if (/\b(no|voy a|ire a|ire al|voy al|toca)\b.*\b(entren\w*|gym|gimnasio)\b|^descanso\b|\bdescansar? del? (gym|entren)|\b(?:descanso|entreno)(?: (?:el |este |hoy|manana).*)?$/.test(z)) o.ent = !no && !/\bdescans(?:o|ar)\b/.test(z);
  if (tk.finde) delete o.ofi; // el fin de semana no trabaja
  return 'ofi' in o || 'ent' in o ? { k: r.k, ...o } : null;
}
// "Me demoré 30 minutos", "cancela el almuerzo", "pasa Proyecto IA a mañana", "ya terminé la reunión": cambian lo que ya está en la agenda.
// Si no hay un bloque con ese nombre devuelve false y sigue como actividad nueva ("cancelar Netflix"). Siempre pregunta antes.
const DIAX = '(?:hoy|pasado manana|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|\\d{1,2} de [a-z]+)';
function ordenCambio(txt) {
  const n = nowM(), hoy = today(); let z = ' ' + sig(hablado(txt.normalize('NFC'))).replace(/[¿?¡!.,;]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  z = z.replace(/^ surgio (algo )?/, ' ').replace(/^ (por favor|quiero que|necesito|puedes) /, ' ');
  const min = (z.match(/ (\d+(?:\.\d+)?) ?(h|hrs?|horas?|min|minutos) /) || []).slice(1), d = min.length ? Math.round(+min[0] * (min[1][0] === 'h' ? 60 : 1)) : 0;
  const PAL = t => t.split(' ').filter(w => w.length > 2 && !/^\d/.test(w) && !/^(min|minutos|horas?|para|por|del|las?|los|una?|mis?|con|que|dia|esta|este|hoy|manana|pasado|noche|tarde|lunes|martes|miercoles|jueves|viernes|sabado|domingo|voy|ire|podre|hacer|tener|tengo|hay|favor|bloque|actividad|evento|cita|enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre)$/.test(w)).map(w => /^(entren|gym|gimnas)/.test(w) ? 'entren' : w);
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
    if (!d) { avisar('Dígame cuánto, señor. Por ejemplo: "me demoré 30 minutos".', null, 9000); return true; }
    const q = largo && PAL(largo[1] || '').length ? busca(largo[1], hoy, n - 90) : null; if (largo && PAL(largo[1] || '').length && !q) return false;
    const L = plan(hoy).filter(x => !x.f), x = q?.x || L.filter(x => x.s <= n && n < x.e).pop() || L.filter(x => x.e <= n && n - x.e <= 60).pop(); if (!x) { avisar('Ahora no tiene una actividad en curso, señor. Dígame cuál se alargó.', null, 9000); return true; }
    if (!x.o) return lleva(hoy, x, { k: hoy, s: x.s, e: Math.min(x.e + d, 1439) });
    // Esta termina después y lo que sigue se corre solo lo necesario, hasta que un espacio libre absorbe la demora.
    const pide = ajeno(x); if (pide) return no(x, pide); const e = Math.min(x.e + d, 1439), r = correA(hoy, x, x.s, e);
    dlg('Demora de ' + H(d), `<p><b>${E(nomb(x))}</b>, hasta las ${T(e)}</p>${r.ch.map(c => `<p>${E(c)}</p>`).join('')}${r.warn.length ? `<p class="ojo">Se cruza con ${E(lista3(r.warn))}, que no se mueve solo.</p>` : ''}`, [['Cancelar'], ['Cambiar', () => guardar(r.w, 'Horario corrido ' + H(d) + '.'), 1]]); return true;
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
const masSerie = (k, x) => { const n = serie(k, x).length; return n ? `<label class="fila"><input type="checkbox" id="fT2"><span>También ${n === 1 ? 'el ' + NOM[wd(k)] + ' que sigue' : 'los ' + n + ' ' + NOM[wd(k)] + (/s$/.test(NOM[wd(k)]) ? '' : 's') + ' que siguen'} a esa hora</span></label>` : ''; };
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
  if (conJ() && tipoFinde(k)) return cambiarTipo(k, conSalida(k) ? {} : { j: 'sale' });
  if (conSalida(k)) return avisar('Ese día ya tiene ' + nom('salida') + '.');
  const m = modeloSalida();
  if (!m) return avisar('No encontré una salida anterior para copiar. Escríbela con hora, por ejemplo: ' + nom('salida') + ' sábado 9am.');
  const c = diaSalida(k, m, ent), n = tramo(k, d => d === k ? ent : vaEnt(d));
  proponerDias(nom('salida') + ': ' + F(k), [{ k, c }], nom('salida') + ' quedó en tu ' + F(k, { weekday: 'long', day: 'numeric' }) + '.', `<p class="mut">Horas copiadas de tu ${E(F(m))}.</p>` + (ent && n > 2 ? `<p class="ojo">Serían ${n} días seguidos de entreno. Conviene descansar el día anterior.</p>` : ''), [[ent ? 'Sin entrenar' : 'Con entreno', () => { planSalida(k, !ent); return false; }]]);
}
// Un día fijo de la semana con otro horario desde una fecha (PRIV.semanal, en privado.js: { id, wd, desde, hasta, tit, ev: [[título, inicio, fin, lugar, color]] }).
// Cambia la parte del día que cubre el modelo; lo que pasa después y las citas no se tocan.
function diaModelo() {
  const M = PRIV.semanal; if (!M) return null; const fin = M.ev.at(-1)[2], es = (x, t) => sig(x.t).split(/ [-:]/)[0].trim() === sig(t).split(/ [-:]/)[0].trim(), D = [], quita = {}, choca = [];
  for (let k = M.desde > today() ? M.desde : add(today(), 1); k <= M.hasta; k = add(k, 1)) {
    if (wd(k) !== M.wd || !deOutlook(k)) continue; const L = plan(k).filter(x => x.o && x.s < fin && !x.f), us = new Set(), R = [], X = [];
    for (const [t, s, e, l, c] of M.ev) { const x = L.find(x => !us.has(x) && es(x, t)); if (x) us.add(x); if (!x || x.s !== s || x.e !== e || x.t.trim() !== t) R.push({ x, t, s, e, l, c }); }
    for (const x of L) if (!us.has(x)) (firme(x) ? choca : X).push(firme(x) ? `${F(k, { day: 'numeric', month: 'long' })}: ${x.t.trim()}` : x);
    if (R.length || X.length) { D.push({ k, R, X }); for (const x of X) quita[x.t.trim()] = (quita[x.t.trim()] || 0) + 1; }
  }
  return { M, D, quita, choca };
}
// El usuario ya lo pidió con sus horas (PRIV.semanal): se aplica solo, una vez, y queda el botón Deshacer.
function ofreceModelo() {
  const q = diaModelo(); if (!q) return dice('No tengo un horario semanal nuevo por aplicar, señor.'); const { M, D } = q; if (!D.length) return dice(`${M.tit}: ya está aplicado, señor.`);
  const w = ensayar(pon => { for (const { k, R, X } of D) { for (const x of X) sacaCal(pon, x.o); for (const { x, t, s, e, l, c } of R) { const v = x ? sacaCal(pon, x.o) : { i: 'mio' + nid(), c: c || '' }; const n = { ...v, k, t, s, e }; if (l) n.l = l; meteCal(pon, n); } } return {}; }).w, f = k => F(k, { day: 'numeric', month: 'long' }), Q = Object.entries(q.quita);
  conf(b => { b.sem1 = M.id; b.semV = Date.now(); }); callado(() => guardar(w, M.tit + ': aplicado.'));
  dice([`${M.tit}, listo, señor: ${cuantos(D.length, 'sábado', 'sábados').replace(/sábados?/, D.length === 1 ? 'día' : 'días')}, del ${f(D[0].k)} al ${f(D.at(-1).k)}.`, Q.length ? `Ya no caben a esa hora y los quité: ${lista3(Q.map(([t, n]) => `${t} (${n})`))}.` : '', q.choca.length ? `Esto no lo moví, revíselo: ${lista3(q.choca.slice(0, 4))}.` : ''], [['Deshacer', () => HACE.deshacer()]], `<div class="reac">${M.ev.map(([t, s, e]) => `<p>${T(s)} a ${T(e)}: ${E(t)}</p>`).join('')}</div>`);
}
// Si una copia vieja de Outlook pisó esas semanas después de aplicarlo, se vuelve a aplicar.
const modeloPisado = () => Object.entries(S.cal).some(([w, d]) => d.v > (cfg().semV || Infinity) && add(w, 6) >= PRIV.semanal.desde) && diaModelo().D.length > 5;
let modeloYa = false;
function tocaModelo() { if (modeloYa || !PRIV.semanal || !lista() || trae || !Object.keys(S.cal).length) return; modeloYa = true; const pisado = cfg().sem1 === PRIV.semanal.id && modeloPisado(); if (cfg().sem1 !== PRIV.semanal.id || pisado) enCharla(ofreceModelo); if (pisado) tocaTrat(true); }
// El tratamiento (PRIV.trato), también pedido por el usuario: se agenda solo una vez, con Deshacer.
let tratoYa = false;
function tocaTrat(otra) {
  const M = PRIV.trato; if (tratoYa || !M || !lista() || trae || !Object.keys(S.cal).length || !otra && cfg().trat === M.id) return; tratoYa = true;
  let N = []; const w = ensayar(pon => { N = ponTrat(pon, M.desde); return {}; }).w; conf(b => { b.trat = M.id; b.semV = Date.now(); }); if (!N.length) return;
  const g = N.filter(k => k >= today()), f = k => F(k, { weekday: 'long', day: 'numeric', month: 'long' }); callado(() => guardar(w, 'Tratamiento agendado.'));
  enCharla(() => dice([`Su ${M.nom} ya está en la agenda, señor: ${cuantos(g.length, 'noche', 'noches')} hasta el ${F(finTrat(), { day: 'numeric', month: 'long' })}, un día sí y un día no.`, `Próxima noche: ${f(g[0])}, a las ${T(plan(g[0]).find(x => esTrat(x) && esNocheT(x)).s)}. Y a la mañana siguiente, ${M.manana.toLowerCase()}.`, M.sol || '', 'Si una noche no puede, dígame "no me eché ' + (M.corto || 'lo del tratamiento') + '" y corro toda la serie.'], [['Deshacer', () => HACE.deshacer()]]));
}
// Faltó una noche: la serie entera se corre sola, como lo pidió el usuario. Queda Deshacer.
function mueveTrat(k0) {
  let k1; const w = ensayar(pon => { k1 = correTrat(pon, k0); return {}; }).w; callado(() => guardar(w, 'Tratamiento corrido.')); const n = proxTrat(true);
  dice([`No pasa nada, señor. Moví toda la serie: la próxima noche es ${n ? cuandoD(n.k) + ', a las ' + T(n.x.s) : cuandoD(k1)}, y de ahí un día sí y un día no.`, `Termina el ${F(finTrat(), { day: 'numeric', month: 'long' })}.`], [['Deshacer', () => { HACE.deshacer(); callado(() => conf(b => { b.tratF = k0; })); }]]);
}
// Si marcó como no hecha una noche (en la agenda o en el cierre), también se corre. Si no se sabe, se pregunta: no se asume.
let tratoPreg = '';
function revisaTrat() {
  if (!PRIV.trato || !lista() || trae || cfg().trat !== PRIV.trato.id) return; const u = ultNoche(-30); if (!u || cfg().tratF === u.k) return; const v = estado(u.k, u.x).v;
  if (v === 0) return enCharla(() => mueveTrat(u.k)); if (v !== null || u.k === today() || tratoPreg === u.k || $('dl').open || CH.pide || CH.pregunta) return; tratoPreg = u.k;
  enCharla(() => dice(`Señor, ¿${cuandoD(u.k) === 'ayer' || u.k === add(today(), -1) ? 'anoche' : cuandoD(u.k) + ' en la noche'} se echó ${PRIV.trato.corto || 'lo del tratamiento'}?`, [['Sí', () => { callado(() => dia(b => { b.est = { ...b.est, [u.x.id + u.x.s]: 1 }; }, u.k)); dice('Anotado, señor. La serie sigue igual.'); }, 1], ['No', () => mueveTrat(u.k)]]));
}
function ordenRegistro(z) {
  if (/^(?:borra|elimina|limpia)(?: todo)? (?:el |la |mi )?(?:historial|conversacion)(?: de(?: la)? (?:conversacion|charla|chat))?$/.test(z)) { A.histNo(); return true; }
  let m; const L = cambiosL(); if (/^(?:(?:que|cuales|dime|muestrame|ver|muestra|ensename)(?: me)? (?:los |mis |el )?(?:ultimos )?(?:cambios?|cambiaste|cambie|se cambio|modificaste|registro|historial)\b.*|(?:registro|historial)(?: de cambios)?|cambios del horario)$/.test(z)) {
    const k = /\bhoy\b/.test(z) ? [today(), today()] : /\bayer\b/.test(z) ? [add(today(), -1), add(today(), -1)] : /semana/.test(z) ? [lunes(today()), today()] : null, Q = L.filter(([, x]) => !k || K(new Date(x.v)) >= k[0] && K(new Date(x.v)) <= k[1]);
    dice(Q.length ? [`Señor, ${cuantos(Q.length, 'cambio registrado', 'cambios registrados')}. ${Q.length > 3 ? 'Los últimos:' : ''}`] : 'No hay cambios registrados en ese tiempo, señor.', Q.length ? [['Ver el registro', () => A.habP({ n: 'c' })]] : [], Q.slice(0, 3).map(([, x]) => `<div class="reac"><p><b>${E(cuandoV(x.v))}${x.x ? ' (deshecho)' : ''}</b></p>${x.r.slice(0, 4).map(t => `<p>${E(t)}</p>`).join('')}</div>`).join('')); return true;
  }
  if (m = z.match(/^(?:deshaz|deshace|deshacer|revierte|anula)(?: el| los| lo| la)?(?: ultimos?)?(?: cambios?)?(?: que hiciste| que hice)?(?: (?:de(?:l)?|con|en) (?:el |la |los |las |lo de )?(.+))?$/)) {
    const V = L.filter(([, x]) => x.D && !x.x), R = m[1] && !/^(?:hoy|ayer|horario)$/.test(m[1]) ? raices(m[1]) : null; if (!R && CH.vuelta) return false; const q = R ? V.find(([, x]) => nombra(x.r.join(' ') + ' ' + (x.q || ''), R)) : V[0];
    if (!q) return dice(R ? `No encuentro un cambio de "${m[1]}" por deshacer, señor.` : 'No tengo cambios por deshacer, señor.') || true; dice([`Esto fue ${cuandoV(q[1].v).replace(/^./, c => c.toLowerCase())}, señor:`, ...q[1].r.slice(0, 4), '¿Lo deshago?'], [['Sí, deshacerlo', () => deshaceCambio(q[0]), 1], ['No', NO1]]); return true;
  }
  return false;
}
// Al abrir, si hay un cruce importante en los próximos 7 días, Jarvis lo dice y propone cómo corregirlo.
let cruceYa = false;
function tocaCruce() { if (cruceYa || !lista() || trae || $('q').value.trim()) return; cruceYa = true; if (CH.pide || CH.pregunta) return; const C = crucesCerca(); if (C.length) enCharla(() => diceCruce(C[0], C.length)); }
function arreglaGym() {
  const L = otroGym(); if (!L.length) return avisar('Tus entrenos ya tienen el gimnasio correcto.');
  proponerDias('Gimnasio de tus entrenos', L.map(({ k, x, l }) => ({ k, c: { Q: [], A: [], V: [{ x, s: x.s, e: x.e, l }] } })), 'Gimnasio corregido.', `<p>${L.length === 1 ? 'Un entreno tiene' : L.length + ' entrenos tienen'} otro lugar en los próximos 60 días. Solo cambia el lugar, no la hora.</p>`);
}
function cambiarTipo(k, q = {}) {
  const t = tipoD(k); if (!t) return;
  if (!deOutlook(k)) return avisar(sinOut(), null, 9000);
  let ofi = q.ofi ?? t.ofi, ent = q.ent ?? t.ent, c = null, gy = q.g || null; const gy0 = t.ent ? gimDe(entG(k)?.l) : null, OG = t.finde ? opcionesG(k, null, 'finde') : []; if (gy && !OG.some(o => o.g === gy)) OG.push(horaG(gy, k));
  const sal0 = t.finde ? saleF(plan(k)) : null, mj0 = t.finde && conJ() ? modoJ(k) : 'no'; let mj = q.j || mj0, hA = q.a ?? (sal0 && (q.j || mj0) === mj0 && (q.ent ?? t.ent) === t.ent ? sal0.s : null), hB = sal0 && hA === sal0.s ? sal0.e : null, gS1 = null, tocaH = q.a != null && !!sal0 && q.a !== sal0.s; if (q.j === 'entrena') ent = true; else if (mj === 'entrena' && !ent) mj = 'sale'; if (q.j && q.ent === undefined && q.j !== 'entrena' && mj0 === 'entrena') ent = q.j === 'sale' ? false : ent;
  const listo = conectado(); let ya = k < today() || k === today() && nowM() >= t.ini; const ya0 = ya;
  const h = (x, s, e) => `<p><b>${E(x)}</b> <span class="mut">${T(s)} a ${T(e)}</span></p>`, G = (n, L) => L.length ? `<div class="pr"><small>${n}</small>${L.join('')}</div>` : '';
  dlg(F(k, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()), `<div class="tipos">${t.finde ? '' : `<div class="seg" role="group" aria-label="Dónde trabajas"><button type="button" data-o="0">${icT('casa')}En casa</button><button type="button" data-o="1">${icT('ruta')}Oficina</button></div>`}<div class="seg" role="group" aria-label="Entrenamiento"><button type="button" data-n="1">${icT('salud')}Entreno</button><button type="button" data-n="0"><svg class="i ic"><use href="#i-luna"/></svg>Descanso</button></div>${t.finde && conJ() ? `<div class="seg" id="tJ" role="group" aria-label="${E(PRIV.salida)}"><button type="button" data-j="no">Sin ${E(PRIV.salida)}</button><button type="button" data-j="sale">Salir</button><button type="button" data-j="entrena">Entrenar juntos</button></div>` : ''}<div class="seg" id="tG" role="group" aria-label="Gimnasio" hidden></div>${t.finde && conJ() ? `<div class="dos" id="tH" hidden><label class="cp">Con ${E(PRIV.salida)} desde<input id="jA" type="time" step="900"></label><label class="cp">hasta<input id="jB" type="time" step="900"></label></div><label class="fila"><input type="checkbox" id="jT"${q.todos ? ' checked' : ''}><span>Repetir todos los ${wd(k) ? 'sábados' : 'domingos'} de 2027 desde este</span></label>` : ''}</div><div id="tC"></div>`, [['Cancelar'], ['Cambiar', () => {
    if (!c || c.falta || !(c.Q.length + c.V.length + c.A.length) && !$('jT')?.checked || !listo || ya) return false;
    if ($('jT')?.checked) return serieJ(k, { modo: mj, ent, g: gS1, a: hA, b: hB });
    if (conJ() && t.finde) return aplicarTipo(k, c, nomJ({ modo: mj, ent }));
    aplicarTipo(k, c, nomTipo({ ...t, ofi, ent }));
  }, 1]]);
  const ver = () => {
    const solo = ent && mj !== 'entrena', gS = solo && OG.length ? gy || (t.ent && OG.some(o => o.g === gy0) ? gy0 : OG[0].g) : null, mismo = ofi === t.ofi && ent === t.ent && mj === mj0, igual = mismo && (!gS || gS === gy0) && !tocaH, conE = mj !== 'no' || mj0 !== 'no'; gS1 = gS;
    c = igual ? null : conE ? cambioJ(k, { modo: mj, ent, g: gS, a: hA, b: hB }) : mismo ? moverGym(k, null, gS) : cambioTipo(k, ofi, ent); if (!conE && !mismo && gS && c && !c.falta) c = moverGym(k, c, gS) || c;
    if ($('tJ')) { $('tJ').querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-pressed', b.dataset.j === mj)); $('tH').hidden = mj === 'no'; const S1 = (c && !c.falta ? [...c.A, ...c.V.map(v => ({ ...v, t: v.x.t }))].find(x => sig(x.t) === sig(PRIV.salida)) : null) || (mj === mj0 && sal0) || { s: hA ?? horaJ(mj, ent)[0], e: hB ?? horaJ(mj, ent)[1] }; $('jA').value = T(S1.s); $('jB').value = T(S1.e); $('jA').disabled = mj === 'entrena'; }
    $('tG').hidden = !solo || !OG.length; $('tG').innerHTML = OG.map(o => `<button type="button" data-g="${E(o.g.id)}" aria-pressed="${o.g === gS}">${E(o.g.c)}<small>${T(o.s)}</small></button>`).join(''); ya = ya0 || !igual && t.finde && k === today() && !!c?.A?.length && nowM() >= Math.min(...c.A.map(x => x.s));
    $('dc').querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.o === ofi)); $('dc').querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.n === ent));
    const l = lunes(k), N = [...Array(7)].map((_, i) => add(l, i)).filter(d => d === k ? ent : vaEnt(d)).length, tr = ent ? tramo(k, d => d === k || vaEnt(d)) : 0, meta = cfg().entMeta || 4;
    const dato = `<p class="${N < meta || tr > 3 ? 'ojo' : 'mut'}">Quedas con ${N} ${N === 1 ? 'entreno' : 'entrenos'} esa semana${N < meta ? ', menos que tu meta de ' + meta + '. Después te propongo otro día' : ''}.${tr > 2 ? ` Serían ${tr} días seguidos.` : ''}</p>` + (ofi && !t.ofi && wd(k) === 5 ? '<p class="ojo">Tus viernes son virtuales. Úsalo solo si es una excepción.</p>' : '');
    $('tC').innerHTML = igual ? `<p class="mut">Hoy está así: ${E(nomTipo(t).toLowerCase())}. Elige qué cambia.</p>`.replace('Hoy está', 'Está') : ya ? '<p class="ojo">Ese día ya empezó: no se puede cambiar.</p>' : c?.por ? `<p class="ojo">${E(c.por)}</p>` : !c || c.falta ? '<p class="ojo">Aún no tengo un día así para copiar sus horas. Arma uno en tu agenda y lo usaré de modelo.</p>'
      : dato + G('Se quita', c.Q.map(x => h(x.t, x.s, x.e))) + G('Cambia', c.V.map(v => hoja(v.x.t, v.s, v.e, v.l))) + G('Se agrega', c.A.map(x => h(x.t, x.s, x.e)))
        + (c.choca.length ? `<p class="ojo">Se cruza con ${E(c.choca.join(' y '))}. Eso no se toca.</p>` : '') + (c.m ? `<p class="mut">Horas copiadas de tu ${E(F(c.m.k, { weekday: 'long', day: 'numeric', month: 'long' }))}.</p>` : '') + (listo ? '' : `<p class="ojo">${sinOut()}</p>`);
    $('df').querySelector('.go').disabled = igual && !$('jT')?.checked || ya || !listo || !c || !!c.falta;
  };
  $('dc').onclick = e => { const b = e.target.closest('[data-o],[data-n],[data-g],[data-j]'); if (!b) return; if (b.dataset.j) { mj = b.dataset.j; if (mj === 'entrena') ent = true; else if (mj0 === 'entrena' && mj === 'sale' && ent && !gy) ent = false; hA = mj === mj0 && sal0 ? sal0.s : null; hB = mj === mj0 && sal0 ? sal0.e : null; tocaH = false; } else if (b.dataset.g) gy = OG.find(o => o.g.id === b.dataset.g).g; else if (b.dataset.o) ofi = !!+b.dataset.o; else { ent = !!+b.dataset.n; if (!ent && mj === 'entrena') mj = 'sale'; if (mj === 'sale') { hA = hB = null; } } ver(); };
  if ($('tH')) $('tH').onchange = () => { const v = id => $(id).value ? M($(id).value) : null; hA = v('jA'); hB = v('jB'); if (hB !== null && hA !== null && hB <= hA) hB = Math.min(1380, hA + 90); tocaH = true; ver(); };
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
  for (const r of R) if (r.s === null && !r.wd && !r.nota && !r.pend) { const g = ops(r)[0]; if (g) { r.k = g.k; r.s = g.s; r.sug = true; } else r.pend = true; }
  const ver = r => {
    const [t, bien] = verHora(r), l = lugar(r.t);
    return [t + (l?.[1] && !r.wd ? ` ${l[1]} suele atender de lunes a viernes, de ${T(l[3])} a ${T(l[4])}. Confírmalo antes de ir.` + (r.s !== null && !r.pend && !atiende(l, r.k, r.s, r.s + r.dur) ? ' A esa hora estaría cerrado.' : '') : ''), bien];
  };
  const verHora = r => {
    if (r.nota) return ['Se guarda como nota.', 1];
    if (r.pend) return ['Queda en Sin fecha, hasta que le busques espacio.', 0];
    if (r.mini) return ['Es algo corto: va a tus pequeños pendientes, sin ocupar espacio.', 1];
    if (r.s === null) return r.wd ? ['Sin hora: será un hábito.', 1] : ['Elige la hora o quedará sin fecha.', 0];
    const e = r.s + r.dur, D = r.wd ? r.wd.map(d => add(today(), (d - wd(today()) + 7) % 7)) : [r.k];
    if (e > 1439) return ['Pasa de la medianoche. Elige otra hora.', 0];
    const c = [...new Set(D.flatMap(k => plan(k).filter(x => !x.f && firme(x) && x.s < e && x.e > r.s).map(x => x.t.trim())).concat(R.slice(0, R.indexOf(r)).filter(x => !x.pend && x.s !== null && !x.wd && !r.wd && x.k === r.k && x.s < e && x.s + x.dur > r.s).map(x => x.t)))];
    if (c.length) return ['Se cruza con ' + c.join(' y ') + '. Eso no se mueve solo: puedes dejar los dos o elegir otro espacio.', 1];
    const b = r.wd ? [] : plan(r.k).filter(x => !x.f && !firme(x) && x.s < e && x.e > r.s);
    if (b.length) return [`Le hago espacio en ${lista3([...new Set(b.map(x => x.t.trim()))])}.`, 1];
    return [(r.sug ? 'Te propongo este espacio libre.' : 'Tienes ese espacio libre.') + (!r.wd && (r.k < today() || r.k === today() && r.s < nowM()) ? ' Ojo: esa hora ya pasó.' : ''), 1];
  };
  const calc = () => arma(R);
  dlg(R.length === 1 ? '¿Cuándo?' : '¿Cuándo hago cada cosa?', R.map((r, i) => `<div class="pr" data-i="${i}"><input class="tt" data-x="t" maxlength="90" aria-label="Qué" value="${E(r.t)}">
    ${r.wd ? `<p class="mut">${E(cuando({ ...r, s: null }))}</p>` : ''}<div class="tres">${r.wd ? '' : `<label class="cp">Día<input type="date" data-x="k" value="${r.k}"></label>`}<label class="cp">Hora<input type="time" data-x="s" value="${r.s === null ? '' : T(r.s)}"></label><label class="cp">Minutos<input type="number" data-x="dur" min="5" max="900" step="5" value="${r.dur}"></label></div>
    <p data-e></p><div class="seg" data-g></div></div>`).join('') + '<div id="ach"></div>'
    ,
  [['Cancelar'], ['Guardar', () => {
    if (R.some(r => !r.t.trim())) return false; CH.pide = null;
    const r = calc(), a = r.ev.filter(x => !x.pend), nn = r.ev.filter(x => x.nota).length, p = r.ev.length - a.length - nn;
    guardar(r.w, (a.length ? a.length === 1 && a[0].s !== null && !a[0].wd ? a[0].t + ': ' + F(a[0].k, { weekday: 'long', day: 'numeric' }) + ', ' + T(a[0].s) + '.' : a.length + (a.length > 1 ? ' cosas agendadas.' : ' cosa agendada.') : '') + (p ? (a.length ? ' ' : '') + p + ' en Sin fecha.' : '') + (nn ? (a.length || p ? ' ' : '') + (nn === 1 ? 'Guardado como nota.' : nn + ' notas guardadas.') : ''));
    listo?.();
  }, 1]]);
  const pinta1 = () => {
    R.forEach((r, i) => {
      const q = $('dc').querySelector(`[data-i="${i}"]`), [t, bien] = ver(r);
      q.querySelector('[data-e]').textContent = t; q.querySelector('[data-e]').className = bien ? 'mut' : 'ojo';
      q.querySelector('[data-g]').innerHTML = (r.wd ? [] : ops(r)).map(g => `<button type="button" class="chip" data-p="${g.k}|${g.s}" aria-pressed="${!r.pend && !r.nota && !r.mini && r.k === g.k && r.s === g.s}">${E(F(g.k, { weekday: 'short', day: 'numeric' }))}, ${T(g.s)}${g.x ? ' · en ' + E(g.x) : ''}</button>`).join('') + (r.wd ? '' : `<button type="button" class="chip" data-p="" aria-pressed="${!!r.pend && !r.nota}">Sin fecha por ahora</button><button type="button" class="chip" data-mini aria-pressed="${!!r.mini && !r.nota && !r.pend}">Pendiente corto</button><button type="button" class="chip" data-nota aria-pressed="${!!r.nota}">Guardar como nota</button>`);
      for (const c of q.querySelectorAll('[data-x]')) if (c !== document.activeElement) c.value = c.dataset.x === 's' ? r.s === null ? '' : T(r.s) : r[c.dataset.x];
    });
    const ch = calc().ch; $('ach').innerHTML = ch.length ? '<p class="mut">Para que alcance:</p>' + ch.map(c => `<p>${E(c)}</p>`).join('') : '';
  };
  $('dc').oninput = e => {
    const r = R[e.target.closest('[data-i]')?.dataset.i], x = e.target.dataset.x, v = e.target.value; if (!r || !x) return;
    if (x === 's') r.s = v ? M(v) : null; else if (x === 'dur') r.dur = num(+v || 5, 5, 900); else if (x === 'k') { if (v) r.k = v; } else r.t = v;
    if (x !== 't') { r.pend = r.sug = r.nota = r.abre = r.atras = false; r.por = ''; if (x !== 'dur') r.dicho = true; if (x === 's') r.mini = false; pinta1(); }
  };
  $('dc').onclick = e => {
    const no = e.target.closest('[data-nota]'); if (no) { const r = R[no.closest('[data-i]').dataset.i]; r.nota = !r.nota; if (!r.nota && r.s === null) r.pend = true; return pinta1(); }
    const mi = e.target.closest('[data-mini]'); if (mi) { const r = R[mi.closest('[data-i]').dataset.i]; r.mini = !r.mini; r.nota = r.pend = false; if (!r.mini && r.s === null) r.pend = true; return pinta1(); }
    const b = e.target.closest('[data-p]'); if (!b) return;
    const r = R[b.closest('[data-i]').dataset.i], [k, s] = b.dataset.p.split('|');
    if (k) { r.k = k; r.s = +s; r.pend = r.mini = r.atras = r.abre = false; r.sug = true; r.por = 'Ese espacio está libre.'; } else { r.pend = r.nota || !r.pend; r.mini = false; }
    r.nota = false;
    pinta1();
  };
  pinta1();
}

// Cambia un bloque de día, hora o nombre, y si se marca, también los iguales de las semanas que siguen. Siempre pide confirmar.
function cambiarFecha(k, x, n, listo) {
  if (!conectado()) return dlg(x.t, `<p>${sinOut()}</p>`);
  const salto = desvio(n.k) - desvio(k), f = k => E(F(k, { weekday: 'long', day: 'numeric' }));
  // El bloque va a su nueva hora y lo que se cruza se corre lo necesario.
  const calc = Z => ensayar(pon => { let q0 = null; for (const z of Z) { const ev = sacaCal(pon, z.i), k2 = add(z.k, salto); if (!ev) continue; const q = redistribuye(k2, { s: n.s, e: n.e }); aplicaR(pon, k2, q); meteCal(pon, { ...ev, k: k2, s: n.s, e: n.e, ...(n.t ? { t: n.t } : {}), ...(n.a ? { a: n.a, c: '' } : {}), ...(n.l !== undefined ? { l: n.l } : {}) }); q0 ||= q; } return { ch: q0?.ch || [], warn: q0?.warn || [] }; }), r0 = calc([{ i: x.o, k }]), c = r0.warn;
  // Al estirar un borde: si no toca nada nuevo se guarda al soltar, con Deshacer
  if (n.directo && !r0.ch.length) { const ya = plan(k).filter(y => !y.f && y !== x && y.s < x.e && y.e > x.s).map(y => sig(y.t)); if (c.every(w => ya.some(t => sig(w).includes(t)))) return lista() ? guardar(r0.w, `${x.t.trim()}: ${T(n.s)} a ${T(n.e)}.`) : avisar('Tus datos aún no cargan. Espera un momento.'); }
  dlg('Cambiar', `<p class="pr"><b>${E(n.t || x.t)}</b><br><span class="mut">Antes: ${f(k)}, ${T(x.s)} a ${T(x.e)}<br>Ahora: ${f(n.k)}, ${T(n.s)} a ${T(n.e)}</span></p>${c.length ? `<p class="ojo">Se cruza con ${E([...new Set(c)].join(' y '))}, que no se mueve solo.</p>` : ''}${r0.ch.length ? `<p class="mut">Para que alcance:</p>${r0.ch.map(c => `<p>${E(c)}</p>`).join('')}` : ''}${n.serie ? `<p class="mut">También los ${serie(k, x).length} que siguen a esa hora.</p>` : masSerie(k, x)}`,
    [['Cancelar'], ['Cambiar', () => {
      if (!lista()) return avisar('Tus datos aún no cargan. Espera un momento.');
      const Z = [{ i: x.o, k, s: x.s, e: x.e, t: out.halla(x.o)?.ev.t }, ...n.serie || $('fT2')?.checked ? serie(k, x) : []], r = calc(Z);
      guardar(r.w, Z.length > 1 ? Z.length + ' bloques cambiados.' : 'Cambiado.');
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
  // Empieza, Termina y Dura van enlazados: al mover el inicio se conserva la duración; medianoche cuenta como el final del día
  let durE = x.e - x.s; const finE = () => { const v = $('fE').value, e = v ? M(v) : 0; return e === 0 ? 1439 : e; };
  const enlaza = q => {
    const s = M($('fS').value || T(x.s)), h = $('fH'); if (q === 'fL') durE = num(+$('fL').value || 0, 0, 1439);
    if (q === 'fL' || q === 'fS') { if (durE >= 5) $('fE').value = T(Math.min(s + durE, 1439)); } const d = finE() - s; if (q === 'fE' && d >= 5) { durE = d; $('fL').value = d; }
    const mal = d < 5 || q === 'fL' && durE < 5; h.className = 'durE' + (mal ? ' ojo' : ''); h.textContent = mal ? (d < 5 ? 'Termina debe ser después de Empieza.' : 'Pon al menos 5 minutos.') : H(d); return !mal;
  };
  const campos = () => ({ t: $('fT').value.trim(), a: $('fA').value, k: $('fD').value || k, s: M($('fS').value || T(x.s)), e: finE(), wd: diasSel() });
  dlg(id ? x.t : 'Nuevo', `<label class="cp">Qué<input id="fT" maxlength="90" value="${E(x.t)}" placeholder="Dentista"></label>
   <div class="dos"><label class="cp">Día<input type="date" id="fD" value="${k}"></label><label class="cp">Tipo<select id="fA">${Object.entries(TIPOS).map(([a, [t]]) => `<option value="${a}" ${a === x.a ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
   <label class="cp">Empieza<input type="time" id="fS" value="${T(x.s)}"></label><label class="cp">Termina<input type="time" id="fE" value="${T(x.e)}"></label>
   <label class="cp">Dura (minutos)<input type="number" id="fL" min="5" max="1200" step="5" value="${x.e - x.s}"></label><p class="durE" id="fH" role="status">${H(x.e - x.s)}</p></div>
   ${x.o ? masSerie(k, x) : `<label class="cp">Se repite cada</label>${selDias(it?.wd || [])}`}${x.l ? `<p class="mut">${E(x.l)}</p>` : ''}
   ${it?.wd ? `<label class="fila"><input type="checkbox" id="fU" checked><span>Cambiar solo el ${E(F(k, { weekday: 'long', day: 'numeric' }))}</span></label>` : ''}
   ${id && x.a === 'salud' && tipoEnt(k) ? `<button data-a="entTipo" data-k="${k}">Toca ${E(gru(tipoEnt(k)))}. Cambiar grupo</button>` : ''}${cumpli}${id ? `<div class="seg"><button data-a="alargar" data-k="${k}" data-id="${E(id)}" data-s="${s}">Se alargó 30 min</button><button data-a="otroDia" data-k="${k}" data-id="${E(id)}" data-s="${s}">Otro día con espacio</button><button data-a="hoyNo" data-k="${k}" data-id="${E(id)}" data-s="${s}">${x.o ? 'Quitar' : 'Este día no'}</button>${x.o ? '' : `<button data-a="borrar" data-id="${E(id)}">${it.wd ? 'Borrar todos' : 'Borrar'}</button>`}</div>` : ''}`,
  [['Cerrar'], ['Guardar', () => {
    const c = campos();
    if (!c.t) { $('fT').focus(); return false; }
    const e = c.e; if (e - c.s < 5) { enlaza('fE'); $('fE').focus(); return false; }
    if (x.o) { const m = { k: c.k, s: c.s, e, serie: $('fT2')?.checked }; if (c.t !== x.t.trim()) m.t = c.t; if (c.a !== x.a) m.a = c.a; if (m.t || m.a || m.k !== k || m.s !== x.s || e !== x.e) setTimeout(() => cambiarFecha(k, x, m)); return; }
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
  $('dc').oninput = e => { if (['fS', 'fE', 'fL'].includes(e.target.id)) enlaza(e.target.id); };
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
  ver: d => { view = d.v; poda(); draw(); scrollTo(0, 0); if (view === 'hablar') { if (REG.panel && !d.p) { REG.panel = ''; dHablar(); } const c = $('charla'); c.scrollTop = c.scrollHeight; } if (view === 'semana') { alDia(); cascada(); } },
  verDia: d => { const n = Math.sign(desvio(d.k) - desvio(cur)); cur = d.k; draw(); desliza([...$('wk').querySelectorAll('.col,.hd')], n); },
  dia: d => { cur = d.k; view = 'hoy'; draw(); scrollTo(0, 0); },
  paso: d => { const n = +d.n; if (d.u === 'mes') { const x = P(cur); x.setDate(1); x.setMonth(x.getMonth() + n); cur = K(x); } else cur = add(cur, d.u === 'sem' ? 7 * n : n); draw(); desliza(view === 'semana' ? [...$('wk').querySelectorAll('.col,.hd')] : view === 'hoy' ? [...$('cAgenda').querySelectorAll('.ev')] : [], n); },
  filtra: d => { filtro = filtro === d.c ? null : d.c; draw(); document.querySelectorAll('#wk .bk:not(.apaga)').forEach(b => { if (filtro) { mueve(b, late('1', '1.07', '1'), 420); icono(b); } }); },
  hoy: () => { cur = today(); draw(); alDia(); },
  ordenar: d => { const q = $(d.q); if (!q.value.trim()) return q.focus(); ordenar(q.value, () => { q.value = ''; }); },
  ch: d => { const m = CH.L[d.i], b = m?.b[d.n]; if (!b || m.ya !== undefined) return; m.ya = +d.n; enCharla(() => { if (b[1]() === false) delete m.ya; }); dCharla(); guardaCharla(); },
  chX: () => { guardaCharla(); CH.L = []; CH.pide = CH.hecho = CH.pregunta = null; olvidaHilo(); SES.id = null; SES.ver = 0; dCharla(); }, chMas: () => { SES.ver++; dCharla(false); }, habP: d => { REG.panel = d.n; draw(); }, regMas: () => { REG.ver++; draw(); },
  regNo: d => { const x = S.cambios[d.id]; dlg('Deshacer este cambio', x.r.map(t => `<p>${E(t)}</p>`).join('') + '<p class="mut">Vuelve como estaba. Lo que usted cambió después no se toca.</p>', [['Cancelar'], ['Deshacer', () => { REG.panel = 'c'; callado(() => enCharla(() => deshaceCambio(d.id))); avisar('Cambio deshecho.', null, 4000); }, 1]]); },
  histNo: () => dlg('Borrar el historial', '<p>Se borra lo conversado con Jarvis. Su horario y el registro de cambios no se tocan.</p>', [['Cancelar'], ['Borrar', () => { for (const id in S.charla) set('charla/' + id, null); SES.id = null; CH.L = []; dCharla(); }, 1]]), di: (d, e) => conversa(e.textContent),
  ev: d => editor(d.k, d.id, +d.s),
  // Un toque: cumplí, no cumplí, sin marcar.
  est: d => { const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), v = estado(d.k, x); pon1(d.k, [d.id + d.s], v.v === 1 ? 0 : v.v === 0 && v.por === 'tú' ? null : 1); },
  cumple: d => { $('dl').close(); pon1(d.k, [d.id + d.s], +d.v); },
  alargar: d => { const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s); $('dl').close(); if (x.o) return cambiarFecha(d.k, x, { k: d.k, s: x.s, e: Math.min(x.e + 30, 1439) }); const r = mover(d.k, d.id, +d.s, d.k, +d.s, x.e - x.s + 30); r.ev[0].t += ' se alarga'; aplicar(r, 'Se alargó 30 min.'); },
  otroDia: d => {
    $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s), n = x.e - x.s;
    for (let i = 1; i < 8; i++) { const k2 = add(d.k, i), g = gaps(plan(k2), 420, 1290).find(g => g[1] - g[0] >= n); if (g && x.o) return cambiarFecha(d.k, x, { k: k2, s: g[0], e: g[0] + n }); if (g) return guardar(mover(d.k, d.id, +d.s, k2, g[0]).w, x.t + ' pasó al ' + F(k2) + ', ' + T(g[0]) + '.'); }
    avisar('No hay un hueco de ' + H(n) + ' en los próximos 7 días.');
  },
  hoyNo: d => { $('dl').close(); const x = plan(d.k).find(z => z.id === d.id && z.s === +d.s); if (x.o) return quitarFecha(d.k, x); const resto = plan(d.k).filter(z => z.id === d.id && z.s !== +d.s).map(z => ({ s: z.s, e: z.e })); guardar({ ['days/' + d.k]: { ...S.days[d.k], mv: { ...S.days[d.k]?.mv, [d.id]: resto } } }, x.t + ' salió de este día.'); },
  borrar: d => { $('dl').close(); guardar({ ['items/' + d.id]: null }, 'Borraste ' + S.items[d.id].t + '.'); },
  tog: (d, e) => e.setAttribute('aria-pressed', e.getAttribute('aria-pressed') !== 'true'),
  hab: d => { const k = d.k || cur, v = hecho(d.id, S.habits[d.id], k); dia(b => b.done = { ...b.done, [d.id]: !v }, k); },
  suenoSi: d => { const z = noche(d.k); if (z?.a !== undefined) { dia(b => { b.sh = { a: z.a, b: z.b }; b.sueno = Math.round(z.h * 100) / 100; }, d.k); avisar('Sueño confirmado: ' + H(z.b - z.a) + '.'); } },
  hice: d => {
    const k = cur, n = k === today() ? nowM() : 720, x = plan(k).find(x => x.s <= n && x.e > n), s = d.s ? +d.s : x ? x.s : Math.max(0, n - 60), e = d.e ? +d.e : Math.max(n, s + 15);
    dlg('Lo que hiciste de verdad', `<label class="cp">Actividad<select id="hA">${Object.keys(TIPOS).map(a => `<option value="${a}" ${a === 'proyectos' ? 'selected' : ''}>${E(nom(a))}</option>`).join('')}</select></label><div class="dos"><label class="cp">Desde<input type="time" id="hS" value="${T(s)}"></label><label class="cp">Hasta<input type="time" id="hE" value="${T(e)}"></label></div><label class="fila"><input type="checkbox" id="hY">También cumplí lo que decía mi horario</label><p class="mut">Se anota aquí. Tu horario no cambia.</p>`, [['Cancelar'], ['Anotar', () => {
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
  miniEd: d => { const x = S.lista[d.id]; dlg('Pendiente corto', `<label class="cp">Qué<input id="fT" maxlength="90" value="${E(x.t)}"></label><div class="dos"><label class="cp">Día<input type="date" id="fD" value="${x.k && x.k >= today() ? x.k : today()}"></label><label class="cp">Cerca de las<input type="time" id="fS" value="${x.s === undefined ? '' : T(x.s)}"></label></div><p class="mut">No ocupa espacio: puede cruzarse con otra cosa.</p>`, [['Borrar', () => guardar({ ['lista/' + d.id]: null }, 'Borrado.')], ['Darle un espacio', () => { setTimeout(() => A.lsVer(d)); }], ['Guardar', () => { const t = $('fT').value.trim(); if (!t) return false; const { s, ...y } = x; guardar({ ['lista/' + d.id]: { ...y, t, k: $('fD').value || today(), ...($('fS').value ? { s: M($('fS').value) } : {}) } }, 'Guardado.'); }, 1]]); },
  entTipo: ({ k }) => { const va = CH.va; CH.va = 0; const t = tipoEnt(k), y = S.days[k] || {}; dlg('Qué entrena ' + cuandoD(k), `<div class="grs">${GR5.map(g => { const O = peroEnt(k, g); return `<button data-a="entPon" data-k="${k}" data-g="${g}" aria-pressed="${g === t}"><b>${E(GRUPOS[g])}</b>${O.length ? `<small class="ojo">${E(O[0])}</small>` : g === 'otro' ? '<small>Opcional</small>' : ''}</button>`; }).join('')}</div>${y.ent ? `<button data-a="entPon" data-k="${k}" data-g="">Que lo sugiera Jarvis</button>` : '<p class="mut">Es una sugerencia según sus otros días. Elige y los demás se acomodan.</p>'}`); CH.va = va; },
  entPon: ({ k, g }) => { $('dl').close(); ponEnt(k, g || null); },
  modelo: () => ofreceModelo(),
  letra: ({ n }) => { memoria.pon('letra', n); ponLetra(); draw(); },
  seguido: () => conf(b => b.seguido = !b.seguido),
  directo: () => conf(b => b.directo = !b.directo),
  lsDel: d => guardar({ ['lista/' + d.id]: null }, 'Borrado.'),
  lsVer: d => { const x = S.lista[d.id]; agendar([{ t: x.t, k: x.k > today() ? x.k : today(), s: null, dur: x.dur || 30, f: false, a: area(x.t), lista: d.id }]); }, aMini: d => { const x = S.lista[d.id]; guardar({ ['lista/' + d.id]: { ...x, mini: true, k: today(), ...ratoMini(x.t, today()), por: undefined } }, x.t + ' pasó a tus pequeños pendientes.'); },
  // Recuperar lo que no se cumplió
  recu: d => { const p = pendientesDe().find(p => p.k === d.k && p.x.id + p.x.s === d.c); if (p?.g) guardar({ ['items/' + nid()]: { t: p.x.t, a: p.x.a, date: p.g.k, s: T(p.g.s), e: T(p.g.e) }, ['days/' + d.k]: { ...S.days[d.k], rep: { ...S.days[d.k]?.rep, [d.c]: 1 } } }, p.x.t + ' quedó el ' + F(p.g.k, { weekday: 'long' }) + ' a las ' + T(p.g.s) + '.'); },
  recuVer: d => { const p = pendientesDe().find(p => p.k === d.k && p.x.id + p.x.s === d.c); if (p) agendar([{ t: p.x.t, k: today(), s: null, dur: p.x.e - p.x.s, f: false, a: p.x.a, rec: [d.k, d.c] }]); },
  recuNo: d => guardar({ ['days/' + d.k]: { ...S.days[d.k], rep: { ...S.days[d.k]?.rep, [d.c]: 1 } } }, 'Listo, lo dejamos pasar.'),
  corr: d => corregir(d.c),
  corrNo: d => conf(b => b.noCorr = { ...b.noCorr, [d.c]: today() }),
  cierre: d => cierre(d.k || cur),
  si: (d, e) => { const v = e.getAttribute('aria-pressed') === 'true'; e.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e && !v)); const h = e.closest('.preg').querySelector('input'); if (h) h.hidden = e.dataset.v !== '2' || v; },
  gym: () => arreglaGym(),
  sale: () => planSalida(cur),
  ayuda: () => { conf(b => b.sinClaude = !b.sinClaude); if (!cfg().sinClaude) AY.no = ''; }, aprend: () => verAprendido(), olvida: d => { olvidaY(d.id); verAprendido(); draw(); },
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
  pregJ: d => conversa(d.t), escribeJ: d => { A.ver({ v: 'hablar' }); const q = $('q'); q.value = d.t; q.focus(); },
  mic: () => dictar()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && b.type !== 'checkbox') A[b.dataset.a](b.dataset, b); });
document.addEventListener('change', e => {
  const x = e.target, d = x.dataset;
  if (x.type === 'checkbox' && x.checked && x.id !== 'fU') chispas(...(q => [q.x + 13, q.y + 13])(x.getBoundingClientRect()), '#1fe0ff');
  if (x.type === 'checkbox' && d.a) A[d.a](d, x);
  else if (d.top) { const T3 = topDe(d.k); dia(b => { b.top = T3; if (x.type === 'checkbox') b.top[d.top] = { ...b.top[d.top], d: x.checked, m: 1 }; else { const t = x.value.trim(); if (t !== b.top[d.top].t) b.top[d.top] = t ? { t, d: false } : { t: '', d: false, v: 1 }; } }, d.k); }
  else if (d.ls) { const v = S.lista[d.ls]; if (v) set('lista/' + d.ls, { ...v, d: x.checked, ...(x.checked ? { dk: today() } : {}) }); draw(); }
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
  else if (x.id === 'q' && (e.ctrlKey || e.metaKey)) A.ordenar({ q: 'q' });
  else if (x.id === 'fT' && x.nodeName === 'INPUT') { e.preventDefault(); $('df').querySelector('.go')?.click(); }
});
document.addEventListener('focusout', () => setTimeout(draw));

try { localStorage.removeItem('foco'); } catch {} // el temporizador que ya no existe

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
const dUV = k => { // discreta y solo en verano
  if (!verano(k)) return ''; const c = climaDe(k), hoy = k === today(), u = Math.round(hoy ? uvA(c, nowM()) : c.uv), mx = Math.round(c.uv), n = UV[nivelUV(u)][1].toLowerCase();
  return `<div class="uv" role="img" aria-label="Radiación UV ${hoy ? 'ahora' : 'máxima'}: ${u}, ${n}, en una escala de 0 a 11 o más.${hoy ? ` Máximo de hoy: ${mx}.` : ''}${c.real ? '' : ' Es lo normal del mes.'}"><span>UV ${u}, ${n}${hoy ? ` · máx. ${mx}` : ''}</span><div class="uvB"><i class="uv0"></i><i class="uv1"></i><i class="uv2"></i><i class="uv3"></i><i class="uv4"></i><span class="uvM" style="left:${Math.min(100, u / 12 * 100).toFixed(1)}%"></span></div></div>`;
};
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
const filaMini = x => `<div class="mini1${x.d ? ' si' : ''}"><input type="checkbox" data-ls="${E(x.id)}" aria-label="${E(x.t)}, hecho" ${x.d ? 'checked' : ''}><button class="tx" data-a="miniEd" data-id="${E(x.id)}">${E(x.t)}<small>${x.s === undefined ? 'Cuando puedas' : 'Cerca de las ' + T(x.s)}${x.tarde ? ', viene de otro día' : ''}</small></button></div>`;
const dMinis = k => { const L = minis(k); return L.length ? `<div class="minis"><small>Pequeños pendientes: no ocupan espacio</small>${L.map(filaMini).join('')}</div>` : ''; };
// Qué tan productivo va ahora mismo. El cálculo y sus partes están en mente.js.
function dProd() {
  const p = productividad(cur), hoy = cur === today(), c = hoy ? comoVa(p) : { uso: '', sube: '' }, v = p.v;
  $('cProd').hidden = cur > today();
  pinta('cProd', tit('rayo', hoy ? 'Productividad ahora' : 'Productividad', hoy ? 'a las ' + T(nowM()) : '') + `<div class="prod"><svg viewBox="0 0 120 120" role="img" aria-label="${v === null ? 'Aún sin datos' : 'Productividad: ' + v + '%'}"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff33" stroke-width="11"/>${v ? `<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${v * 3.1416} 400" transform="rotate(-90 60 60)"/>` : ''}<text class="n" x="60" y="66" text-anchor="middle" font-size="${v === 100 ? 30 : 34}" fill="#fff">${v === null ? '–' : v + '<tspan font-size="18">%</tspan>'}</text><text x="60" y="83" text-anchor="middle" font-size="12" fill="#e6f0ff">${v === null ? 'por medir' : v >= 85 ? 'excelente' : v >= 65 ? 'buen ritmo' : v >= 40 ? 'en camino' : 'por subir'}</text></svg>
    <div>${p.P.map(([n, q, , d]) => `<div class="pp"><span>${n}</span><b>${d || Math.round(q * 100) + '%'}</b><i><u style="width:${Math.round(q * 100)}%"></u></i></div>`).join('') || nada(hoy ? 'Marca lo que ya hiciste, o dímelo en "Surgió algo", y lo calculo.' : 'Ese día no tiene nada confirmado.')}</div></div>${c.uso ? `<p>${E(c.uso)}</p>` : ''}${c.sube ? `<p class="mut">${E(c.sube.replace(/^Confirme/, 'Confirma'))}</p>` : ''}`);
}
// En computadora la agenda tiene su propio desplazamiento: se abre en lo que toca ahora, y solo se vuelve a mover al cambiar de día o de bloque.
function alAhora() {
  const c = $('cAgenda').querySelector('h2+div'); if (view !== 'hoy' || !c || c.scrollHeight < c.clientHeight + 4 || !c.clientHeight) return;
  const q = c.querySelector('.ev.ahora') || c.querySelector('.ev:not(.pas)'), k = cur + (cur === today() && q ? q.querySelector('.tx').dataset.s : ''); if (alAhora.k === k) return; alAhora.k = k;
  c.scrollTop = cur === today() && q ? q.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - 44 : 0;
}
function dHoy() {
  const hoy = cur === today(), L = plan(cur), day = S.days[cur] || {}, n = nowM(), act = hoy ? L.filter(x => x.s <= n && n < x.e).pop() : null, sig1 = hoy ? L.find(x => x.s > n) : L[0], g = cfg(), ES = L.map(x => estado(cur, x));
  const sab = ES.filter(e => e.v !== null), va = sab.length ? Math.round(sab.reduce((a, e) => a + e.v, 0) / sab.length * 100) : null, d = P(cur), cum = fechas(cur).map(f => f.t).join(', '), Du = cur <= today() ? dudas(cur) : [];
  const lib = gaps(L, Math.max(360, hoy ? n : 0), 1320).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0], an = desvio(cur), X = m => Math.max(0, (m - 240) / 12);
  const td = tipoD(cur), pal = palabra(cur);
  pinta('hero', `<div class="alto"><h1>${d.getDate()} ${E(d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '').slice(0, 3))}</h1>
   <svg id="ring" viewBox="0 0 120 120" role="img" aria-label="${va === null ? 'Sin datos de cumplimiento' : va + '% cumplido'}"><circle cx="60" cy="60" r="50" fill="none" stroke="#ffffff33" stroke-width="11"/>${va ? `<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="${va * 3.1416} 400" transform="rotate(-90 60 60)"/>` : ''}<text class="n" x="60" y="66" text-anchor="middle" font-size="34" fill="#fff">${va === null ? '–' : va}${va === null ? '' : '<tspan font-size="18">%</tspan>'}</text><text x="60" y="83" text-anchor="middle" font-size="12" fill="#e6f0ff">${va === null ? 'por medir' : 'cumplido'}</text></svg></div>
   <p class="diaL">${E(F(cur, { weekday: 'long' }).replace(/^./, c => c.toUpperCase()))}${an ? ', ' + (an === 1 ? 'mañana' : an === -1 ? 'ayer' : an > 0 ? 'en ' + an + ' días' : 'hace ' + -an + ' días') : ''}${cum ? '. <b>' + E(cum) + '</b>' : ''}</p>${pal ? `<p class="pal">${ic(pal.si ? 'abierto' : 'candado')}<span>${pal.si ? 'Palabra del día' : 'Tu palabra se abre a las'}</span> <b class="n">${pal.si ? E(pal.t) : T(pal.h)}</b></p>` : ''}${cur >= today() ? dClima(cur) + dUV(cur) : ''}<div class="fila cielo">${td ? `<button class="chip tipo" data-a="tipo" data-k="${cur}" aria-label="${nomTipo(td)}. Cambiar">${td.finde && !td.ent ? '<svg class="i ic"><use href="#i-luna"/></svg>' : icT(td.finde ? 'salud' : td.ofi ? 'ruta' : 'casa')}${nomTipo(td)}</button>` : ''}${hoy && n >= 240 && !day.cs?.[tramoDe(n)] ? '<button class="chip tipo" data-a="como">¿Cómo estás?</button>' : ''}${(!td || td.finde) && cur > today() && [0, 6].includes(wd(cur)) && deOutlook(cur) && !conSalida(cur) ? `<button class="chip tipo" data-a="sale">${icT('salida')}Planear ${E(nom('salida'))}</button>` : ''}</div>
   <div class="ahorita">${hoy ? `<div style="--c:${act ? cx(act) : '#fff'}"><small>Ahora</small><b>${E(act ? nomEnt(cur, act) : 'Libre')}</b><span>${act ? 'hasta las ' + T(act.e) + ', quedan ' + H(act.e - n) : sig1 ? 'por ' + H(sig1.s - n) : 'hasta mañana'}</span></div>` : ''}
   <div style="--c:${sig1 ? cx(sig1) : '#fff'}"><small>${hoy ? 'Después' : 'Empieza con'}</small><b>${E(sig1 ? sig1.t : hoy ? 'Nada más hoy' : 'Día libre')}</b><span>${sig1 ? 'a las ' + T(sig1.s) : ''}</span></div>
   <div style="--c:#fff"><small>Tu mejor espacio</small><b>${lib ? H(lib[1] - lib[0]) : 'Ninguno'}</b><span>${lib ? T(lib[0]) + ' a ' + T(lib[1]) : 'el día está completo'}</span></div></div>`);
  pinta('tira', `<div class="tira" role="img" aria-label="Tu día de 4 a 24 horas">${L.filter(x => x.e > 240).map(x => `<i title="${E(x.t)}, ${T(x.s)}" style="left:${X(x.s)}%;width:${Math.max(.6, X(x.e) - X(x.s) - .25)}%;background:${cx(x)}${hoy && x.e <= n ? ';opacity:.35' : ''}"></i>`).join('')}${hoy && n > 240 ? `<u style="left:${X(n)}%"></u>` : ''}</div><div class="horas"><span>4</span><span>8</span><span>12</span><span>16</span><span>20</span><span>24</span></div>`);
  dCielo(cur, horaBase());
  pinta('heroP', `<button class="red" data-a="paso" data-n="-1" aria-label="Día anterior">←</button><button data-a="hoy">Hoy</button><button class="red" data-a="paso" data-n="1" aria-label="Día siguiente">→</button>${Du.length ? `<button class="go fin" data-a="cierre" data-k="${cur}">Confirmar ${Du.length}</button>` : ''}`);
  const hoyD = today(); dProd();
  pinta('cTop', tit('tres', 'Tres prioridades') + topDe(cur).map((x, i) => `<div class="li"><input type="checkbox" data-top="${i}" data-k="${cur}" aria-label="Prioridad ${i + 1} lista" ${x.d ? 'checked' : ''}><input id="t${i}" data-top="${i}" data-k="${cur}" maxlength="90" aria-label="Prioridad ${i + 1}" placeholder="${['Lo más importante', 'Después', 'Si alcanza'][i]}" value="${E(x.t)}"></div>`).join('') + (cur >= hoyD && topDe(cur).some(x => x.au) ? nada('Las propongo según tu día. Toca una para cambiarla.') : ''));
  pinta('cAgenda', tit('semana', 'Agenda', sab.length ? ES.filter(e => e.v === 1).length + ' de ' + L.length : '') + '<div>' + (L.map((x, i) => { const at = `data-k="${cur}" data-id="${E(x.id)}" data-s="${x.s}"`, e = ES[i], z = EST[e.v] || (e.duda ? ['duda', '?', 'por confirmar'] : ['', '', 'sin marcar']); return `<div class="ev ${x === act ? 'ahora' : ''}${paso(cur, x) ? ' pas' : ''} ${z[0]}" style="--c:${cx(x)}"><button class="est ${z[0]}" data-a="est" ${at} aria-label="${E(x.t)}: ${z[2]}">${z[1]}</button><i>${T(x.s)} a ${T(x.e)}</i><button class="tx" data-a="ev" ${at}>${icT(x.a)}${E(nomEnt(cur, x))}</button><span class="tag">${x === act ? 'ahora' : e.por === 'auto' ? 'auto' : x.mv ? 'movido' : ''}</span></div>`; }).join('') || nada('Nada agendado.')) + '</div>' + dMinis(cur)
    + hiceDe(cur).map((x, i) => `<div class="obj" style="--c:${col(x.a)}"><b>${E(nom(x.a))}, ${T(x.s)} a ${T(x.e)}</b><small>Lo que hiciste de verdad.</small><button data-a="hiceX" data-n="${i}">Quitar</button></div>`).join('')
    + (oc => oc ? `<div class="obj" style="--c:${col(oc.a)}"><b>Parece que hiciste ${E(nom(oc.a))}, ${T(oc.s)} a ${T(oc.e)}</b><small>${oc.x.length ? 'Tu horario decía ' + E(oc.x.map(x => x.t.trim()).join(' y ')) + '.' : 'No estaba en tu horario.'}</small><div class="fila"><button class="go" data-a="hice" data-s="${oc.s}" data-e="${oc.e}">Anotarlo</button><button data-a="hiceNo" data-s="${oc.s}">No</button></div></div>` : '')(cur <= hoyD ? otraCosa(cur) : null)
    + (cur <= hoyD ? `<div class="fila"><button data-a="hice">${cur === hoyD ? 'Estoy en otra cosa' : 'Hice otra cosa'}</button></div>` : ''));
  alAhora();
  const Q = Object.entries(S.lista).filter(x => !x[1].mini).sort((a, b) => !!a[1].d - !!b[1].d || a[1].n - b[1].n), hace = x => { const n = Math.floor((Date.now() - x.n) / 864e5); return x.n > 1e12 && n > 0 ? 'hace ' + cuantos(n, 'día', 'días') : ''; };
  const pri = Q.find(x => !x[1].d), cabe = pri && sugerencias(pri[1].t, pri[1].dur || 30, today(), 14).find(g => !g.x);
  const mj = CH.nuevo && [...CH.L].reverse().find(m => m.L); pinta('cJar', tit('rayo', 'Jarvis', mj ? 'tiene algo que decirle' : 'pídale lo que sea') + (mj ? `<button class="avisoJ" data-a="ver" data-v="hablar">${mj.L.slice(0, 2).map(t => `<span>${E(t)}</span>`).join('')}</button>` : '') + (cur === today() ? vivoJ().map(([, i, t, a]) => { const q = `${i === 'salud' ? icT('salud') : ic(i)}<span>${E(t)}</span>`; return a ? `<button class="nt rc" ${a}>${q}</button>` : `<p class="rc vivo">${q}</p>`; }).join('') : '') + '<button class="go" data-a="ver" data-v="hablar">Hablar con Jarvis</button>');
  pinta('cLista', (Q.length ? `<div class="fila"><b>Sin fecha</b><small class="fin">${cuantos(Q.filter(x => !x[1].d).length, 'pendiente', 'pendientes')}</small></div>` : '') + Q.map(([id, x]) => `<div class="li"><input type="checkbox" data-ls="${E(id)}" aria-label="${E(x.t)}, hecho" ${x.d ? 'checked' : ''}><span style="${x.d ? 'text-decoration:line-through;opacity:.6' : ''}">${E(x.t)}${x.d ? '' : `<small style="display:block">${pri[0] === id && cabe ? 'Cabe el ' + E(F(cabe.k, { weekday: 'long', day: 'numeric' })) + ', ' + T(cabe.s) : hace(x)}</small>`}</span>${x.d ? '' : `<button class="chip" data-a="lsVer" data-id="${E(id)}">Buscar espacio</button>${(x.dur || 30) <= 30 && !lugar(x.t)?.[1] ? `<button class="chip" data-a="aMini" data-id="${E(id)}">Hacerlo hoy</button>` : ''}`}<button class="red" data-a="lsDel" data-id="${E(id)}" aria-label="Borrar ${E(x.t)}">×</button></div>`).join('')
    + (Nq => Nq.length ? `<div class="fila"><b>Notas</b><button class="chip fin" data-a="notaVer">Ver ${Nq.length === 1 ? 'la nota' : 'las ' + Nq.length}</button></div>` + Nq.slice(0, 3).map(([id, x]) => `<button class="nt" data-a="notaVer" data-id="${E(id)}">${E(x.t || x.x.slice(0, 60) || 'Sin título')}</button>`).join('') : '')(Object.entries(S.notas).sort((a, b) => b[1].n - a[1].n)));
  const Rp = pendientesDe(2);
  pinta('cRecu', tit('vuelve', 'Por recuperar', Rp.length ? 'sin tocar tu horario' : '') + (Rp.map(({ k, x, g }) => { const c = `data-k="${k}" data-c="${E(x.id + x.s)}"`; return `<div class="rec" style="--c:${col(x.a)}"><div><b>${E(x.t)}</b><small>${E(k === today() ? 'Hoy' : F(k, { weekday: 'long' }))} no se cumplió (${H(x.e - x.s)})</small></div><p>${g ? `Cabe ${g.e - g.s < x.e - x.s ? H(g.e - g.s) + ' ' : ''}el <b>${E(F(g.k, { weekday: 'long', day: 'numeric' }))}, ${T(g.s)} a ${T(g.e)}</b>` : 'No hay espacio en los próximos 7 días.'}</p><div class="fila">${g ? `<button class="go" data-a="recu" ${c}>Ponerlo ahí</button>` : ''}<button data-a="recuVer" ${c}>Otra hora</button><button data-a="recuNo" ${c}>Dejarlo pasar</button></div></div>`; }).join('') || nada('Vas al día. Si no cumples algo importante, aquí te propongo cuándo recuperarlo.')));
  const S7 = [...Array(7)].map((_, i) => add(cur, i - 6)), z = noche(cur), W = sueno(7, cur), man = add(cur, 1), I = cur >= today() ? ideal(man) : null, ok = S.days[man]?.si, ju = z && juzga(z.h, z.a);
  pinta('cSueno', tit('luna', 'Sueño', W.prom ? 'promedio ' + H(Math.round(W.prom * 60)) : '') + `<div class="fila"><b class="n g">${z ? H(Math.round(z.h * 60)) : '–'}</b>${ju ? `<span class="juz ${ju[0]} fin">${ju[1]}</span>` : ''}</div>`
    + (z?.a !== undefined ? `<p>${reloj(z.a)} a ${reloj(z.b)}<small> ${{ tú: 'confirmado por ti', calendario: 'calculado con tu calendario', pantalla: 'calculado con tu calendario y tus pantallas' }[z.por]}</small></p>` : '')
    + `<div class="fila">${z && z.por !== 'tú' ? `<button class="go" data-a="suenoSi" data-k="${cur}">Es correcto</button>` : ''}<button data-a="suenoEd" data-k="${cur}">${z ? 'Corregir' : 'Anotar'}</button></div><div class="bars">${W.L.map(({ k, n }) => `<span class="${k === cur ? 'hoy' : ''}"><i class="${n ? juzga(n.h, n.a)[0] : ''}" style="height:${n ? Math.min(100, n.h * 10) : 0}%"></i>${L7[wd(k)]}</span>`).join('')}</div>`
    + (I ? `<div class="obj" style="--c:${col('aseo')}"><b>${cur === today() ? 'Esta noche' : 'Esa noche'}, a las ${reloj(I.a)}</b><small>Así duermes ${H(I.h * 60)} y te levantas a las ${T(I.b)}.${I.tarde ? ` Tu calendario termina a las ${reloj(I.tarde.a)}: con eso dormirías ${H(Math.round(I.tarde.h * 60))}.` : ''}</small>${ok ? '<small>✓ Meta aceptada.</small>' : `<button data-a="suenoId" data-k="${man}">Aceptar esta meta</button>`}</div>` : ''));
  const Hb = habs(cur);
  pinta('cHabitos', tit('tres', 'Hábitos', Hb.length ? Hb.filter(([i, h]) => hecho(i, h, cur)).length + ' de ' + Hb.length : '') + '<div>' + (Hb.map(([id, h]) => `<div class="li"><input type="checkbox" data-a="hab" data-id="${E(id)}" aria-label="${E(h.t)}" ${hecho(id, h, cur) ? 'checked' : ''}><span>${E(h.t)}</span><span class="pts" title="Últimos 7 días">${S7.map(k => `<i class="${hecho(id, h, k) ? 's' : h.days.includes(wd(k)) ? '' : 'x'}"></i>`).join('')}</span><small title="Racha">${racha(id, h)}</small></div>`).join('') || nada('Hoy no toca ninguno: día de descanso.')) + '</div>');
  const lc = lectura(), lm = lectura(cur < today() ? today() : cur).ritmo || 1, le = day.leo || 0, fL = E(F(lc.fin, { day: 'numeric', month: 'long' }));
  pinta('cLectura', tit('libro', 'Lectura', lc.faltan === null ? '' : lc.leidas + ' de ' + g.libroPag + ' páginas') + `<button data-a="libro" style="text-align:left;border-style:dashed">${E(g.libro || 'Elige tu libro')}</button><b class="n g">${le}<small> / ${lm} páginas ${hoy ? 'hoy' : 'ese día'}</small></b><div class="prog"><i style="width:${Math.min(100, le / lm * 100)}%"></i></div><div class="dial">${[-5, -1, 1, 5, 10].map(n => `<button data-a="leo" data-n="${n}">${n > 0 ? '+' + n : '−' + -n}</button>`).join('')}</div>`);
  const en = entrenos(cur), mE = Math.max(en.meta, en.si), esta = lunes(cur) === lunes(today()), fal = en.meta - en.si;
  pinta('cObj', tit('tres', 'Tus objetivos') + `<div class="obj" style="--c:${col('salud')}"><b>Entrenar ${en.meta} veces por semana</b><div class="pesas" role="img" aria-label="${en.si} de ${en.meta}">${[...Array(mE)].map((_, i) => `<span class="${i < en.si ? 's' : ''}">${icT('salud')}</span>`).join('')}<b class="n">${en.si}/${en.meta}</b></div>${dRut(cur)}<small>${fal <= 0 ? '¡Meta cumplida!' : (en.va ? 'Te quedan ' + en.va + ' en el calendario. ' : '') + (en.duda ? en.duda + ' por confirmar. ' : '') + (en.si + en.va + en.duda >= en.meta ? 'Vas bien.' : en.g ? 'Con lo agendado no alcanza.' : en.fin < today() ? 'Esa semana faltaron ' + fal + '.' : 'Esta semana ya no alcanza.')}</small>${en.g ? `<button class="go" ${en.g.tipo ? 'data-a="tipo" data-n="1"' : `data-a="entrena" data-s="${en.g.s}"`} data-k="${en.g.k}">Entrenar el ${E(F(en.g.k, { weekday: 'long' }))}${en.g.tipo ? '' : ', ' + T(en.g.s)}</button>` : ''}${en.r ? `<small>Son ${en.r.lar} días seguidos. Si descansas el ${E(F(en.r.k, { weekday: 'long' }))}, te quedan ${en.r.quedan} entrenos.</small><button data-a="tipo" data-n="0" data-k="${en.r.k}">Descansar el ${E(F(en.r.k, { weekday: 'long' }))}</button>` : ''}</div>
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
  pinta('wkD', movil.matches ? D.map(k => { const t = tipoD(k); return `<button data-a="verDia" data-k="${k}" class="${Vi.includes(k) ? 'v' : ''} ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" aria-pressed="${k === cur}" aria-label="${E(F(k, { weekday: 'long', day: 'numeric' }))}${t ? ', ' + nomTipo(t).toLowerCase() : ''}">${L7[wd(k)]}<b class="n">${P(k).getDate()}</b><span>${t?.ofi ? icT('ruta') : ''}${vaEnt(k) ? icT('salud') : ''}</span></button>`; }).join('') : '');
  $('wk').style.setProperty('--n', Vi.length);
  pinta('wk', '<span></span>' + Vi.map(k => `<button class="hd ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-a="dia" data-k="${k}">${F(k, { weekday: 'short' })}<b class="n">${P(k).getDate()}</b>${fechas(k).map(f => `<em>${E(f.t.replace(/^Cumple(años)? (de |del )?/, 'Cumple: ').replace('Feriado: ', ''))}</em>`).join('')}</button>`).join('')
    + '<span></span>' + Vi.map(k => { const t = tipoD(k); return t ? `<button class="tp ${k === hoy ? 't' : ''}" data-a="tipo" data-k="${k}" aria-label="${F(k, { weekday: 'long' })}: ${nomTipo(t)}. Cambiar">${t.finde ? (t.ent ? icT('salud') : '<svg class="i ic"><use href="#i-luna"/></svg>') + nomTipo(t) : icT(t.ofi ? 'ruta' : 'casa') + (t.ofi ? 'Oficina' : 'Casa') + (t.ent ? icT('salud') : '')}</button>` : `<span class="tp ${k === hoy ? 't' : ''}"></span>`; }).join('')
    + '<div class="hr">' + [...Array(10)].map((_, i) => `<span style="top:${i * 120 * esc}px">${4 + i * 2}</span>`).join('') + '</div>'
    + D.map(k => { const cru = new Set(cruces(k).flatMap(c => [c.a, c.b]).map(x => x.id + x.s)); for (const x of hiceDe(k)) (ar[x.a] ||= { p: 0, h: 0, d: 0 }).h += x.e - x.s; const c = `<div class="col ${k === hoy ? 't' : k < hoy ? 'ant' : ''}" data-k="${k}">` + carriles(plan(k)).map(x => { const q = ar[x.a] ||= { p: 0, h: 0, d: 0 }, re = realidad(k, x); q.p += x.e - x.s; const h = Math.max(16, (x.e - Math.max(HI, x.s)) * esc - 2); const e = estado(k, x); if (e.v === 1) q.h += re ? re.e - re.s : x.e - x.s; else if (e.v === 0 && re) q.h += re.e - re.s; else if (e.duda) q.d += x.e - x.s; return (re && re.e > HI ? `<i class="real" title="Real: ${E(x.t)}, ${T(re.s)} a ${T(re.e)}" style="--c:${col(x.a)};top:${px(re.s)}px;height:${Math.max(6, (re.e - Math.max(HI, re.s)) * esc)}px"></i>` : '') + `<button class="bk ${e.v === 1 ? 'ok' : e.v === 0 ? 'mal' : ''}${h < 30 ? ' min' : ''}${paso(k, x) ? ' pas' : ''}${x.f ? ' lib' : ''}${cru.has(x.id + x.s) ? ' cru' : ''}${x.n > 2 ? ' fino' : ''}${filtro && filtro !== x.a ? ' apaga' : ''}${k === hoy && x.s <= n && n < x.e ? ' va' : ''}" style="--c:${cx(x)};--b:${bx(x)};top:${px(x.s)}px;height:${h}px;left:calc(${x.c / x.n * 100}% + 2px);width:calc(${100 / x.n}% - 4px)" data-k="${k}" data-id="${E(x.id)}" data-s="${x.s}" aria-label="${E(nomEnt(k, x))}, ${T(x.s)} a ${T(x.e)}"><b>${x.n < 2 || x.n > 2 ? icT(x.a) : ''}${e.v === 1 ? '✓ ' : e.v === 0 ? '× ' : ''}${E(nomEnt(k, x).replace(/^.*: /, '').replace(/^./, c => c.toUpperCase()))}</b>${h > 38 ? `<span>${T(x.s)}</span>` : ''}${x.l && h > 90 && x.n < 2 ? `<span class="lug">${E(x.l)}</span>` : ''}${movil.matches || !x.id ? '' : `${x.s > HI && h > 30 ? '<i class="asa ar" data-t="a"></i>' : ''}<i class="asa" data-t="b"></i>`}</button>`; }).join('') + (k === hoy && n >= HI ? `<div class="ya" style="top:${px(n)}px"></div>` : '') + minis(k).filter(x => x.s !== undefined && (!x.d || x.dk === k)).map(x => `<button class="mn${x.d ? ' si' : ''}" data-a="miniEd" data-id="${E(x.id)}" style="top:${px(x.s)}px" aria-label="${E(x.t)}, cerca de las ${T(x.s)}. No ocupa espacio">${E(x.t)}</button>`).join('') + '</div>'; return Vi.includes(k) ? c : ''; }).join(''));
  for (const a of ['otro', 'descanso']) ar[a] ||= { p: 0, h: 0, d: 0 }; // estas dos se ven siempre
  const mx = Math.max(1, ...Object.values(ar).map(q => Math.max(q.p, q.h))), hs = m => (m / 60).toFixed(1).replace('.0', ''), dd = Object.values(ar).reduce((a, q) => a + q.d, 0);
  const W4 = [21, 14, 7, 0].map(n => { const l = add(lunes(cur), -n), L = [...Array(7)].flatMap((_, i) => { const k = add(l, i); return k > hoy ? [] : plan(k).filter(x => x.a !== 'descanso').map(x => estado(k, x).v).filter(v => v !== null); }); return { l, v: L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 100) : null }; });
  pinta('cArea', tit('pulso', 'Plan y realidad', 'hecho de lo planeado') + (Object.entries(ar).sort((a, b) => b[1].p - a[1].p).map(([a, q]) => `<button class="bar" data-a="filtra" data-c="${a}" aria-pressed="${filtro === a}" style="--c:${col(a)}"><span>${icT(a)}${E(nom(a))}</span><div class="pista" style="width:${Math.max(q.p, q.p ? 0 : q.h) / mx * 100}%"><u style="width:${q.p ? Math.min(100, q.h / q.p * 100) : q.h ? 100 : 0}%"></u></div><b>${q.p ? hs(q.h) + ' de ' + hs(q.p) : hs(q.h)} h</b></button>`).join('') || nada('Semana libre.')) + nada('Toca una categoría para resaltarla en la semana. El descanso resta a la productividad.')
    + (dd ? nada(hs(dd) + ' h por confirmar en los cierres del día.') : '') + `<p><b>Cumplimiento por semana</b></p><div class="bars alt">${W4.map(w => `<span class="${w.l === lunes(hoy) ? 'hoy' : ''}">${w.v === null ? '–' : w.v + '%'}<i style="height:${(w.v || 0) * .7}%"></i>${f(w.l)}</span>`).join('')}</div>`);
  const Co = correcciones(), Gy = otroGym();
  pinta('cCorr', tit('rayo', 'Correcciones sugeridas', Co.length ? 'según tus últimas 4 semanas' : '') + (Gy.length ? `<div class="rec" style="--c:${col('salud')}"><div><b>Gimnasio de tus entrenos</b><small>${Gy.length === 1 ? 'Uno no coincide' : Gy.length + ' no coinciden'} con el que elegiste</small></div><div class="fila"><button class="go" data-a="gym">Ver y corregir</button></div></div>` : '') + (Co.map(c => `<div class="rec" style="--c:${col(c.a)}"><div><b>${E(c.t)}: ${T(c.s0)} a ${T(c.s0 + c.d0)}</b><small>${E(c.por)}</small></div><p>Pasarlo a <b>${T(c.s)} a ${T(c.s + c.d)}</b>, en ${c.F.length} ${c.F.length === 1 ? 'fecha' : 'fechas'} de las próximas 4 semanas${c.salta ? '. ' + (c.salta === 1 ? 'Una queda igual porque ese día está ocupado' : c.salta + ' quedan igual porque esos días están ocupados') : ''}.</p><div class="fila"><button class="go" data-a="corr" data-c="${E(c.c)}">Corregir</button><button data-a="corrNo" data-c="${E(c.c)}">Dejar como está</button></div></div>`).join('')
    || nada('Comparo lo que planeas con lo que pasa. Cuando algo se repite 3 veces, aquí preparo la corrección:') + '<ul class="mut"><li>Siempre lo haces a otra hora: lo paso a tu hora real.</li><li>Te toma más o menos tiempo: ajusto la duración.</li><li>Casi nunca se cumple: busco otra hora libre.</li></ul>'));
  pinta('cHabSem', tit('tres', 'Hábitos de la semana') + '<div>' + (Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}</span><span class="dias">${D.map(k => h.days.includes(wd(k)) ? `<button data-a="hab" data-id="${E(id)}" data-k="${k}" aria-pressed="${!!hecho(id, h, k)}" aria-label="${E(h.t)}, ${E(F(k))}">${L7[wd(k)]}</button>` : '').join('')}</span></div>`).join('') || nada('Agrega hábitos en la vista Yo.')) + '</div>');
}
const alDia = () => { const c = $('wk').querySelector('.col.t'), s = $('wkS'); if (view !== 'semana') return; if (c) s.scrollLeft = c.offsetLeft - 44; if (s.scrollHeight > s.clientHeight + 4) s.scrollTop = (c ? Math.max(0, nowM() - 150 - HI) : 60) * esc; };

// La copia de un bloque en otro día u hora, con su mismo nombre, categoría y duración
const duplicar = (x, k, s) => ensayar(pon => {
  const e = Math.min(s + x.e - x.s, 1439), q = redistribuye(k, { s, e }), ev = x.o && calDe(x.o)?.ev; aplicaR(pon, k, q);
  if (ev) { const { t, c, l, a, w } = ev; meteCal(pon, { i: 'mio' + nid(), k, t, s, e, c: c || '', ...l ? { l } : {}, ...a ? { a } : {}, ...w ? { w } : {} }); } else pon('items/' + nid(), { t: x.t.trim(), a: x.a, date: k, s: T(s), e: T(e) });
  return { ev: [{ t: x.t, k, s, e }], ch: q.ch, warn: q.warn };
});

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
  // Estirar: el borde de arriba cambia la hora de inicio y el de abajo la de fin, en pasos de 15 minutos
  const estira = e => {
    const m = Math.round((HI + (e.clientY - arr.g.parentNode.getBoundingClientRect().top) / esc) / 15) * 15;
    if (arr.tira === 'b') arr.e2 = num(m, arr.s + 15, 1439); else arr.s2 = num(m, HI, arr.e - 15);
    arr.g.style.top = px(arr.s2) + 'px'; arr.g.style.height = Math.max(16, (arr.e2 - Math.max(HI, arr.s2)) * esc - 2) + 'px'; arr.g.lastChild.textContent = `${T(arr.s2)} a ${T(arr.e2)} · ${H(arr.e2 - arr.s2)}`;
  };
  const tomaB = e => {
    const { b } = arr, x = plan(b.dataset.k).find(z => z.id === b.dataset.id && z.s === +b.dataset.s); if (!x) return arr = null;
    const g = document.createElement('div'); g.className = 'bk meta estira'; g.style.cssText = `--c:${cx(x)};--b:${bx(x)};left:${b.style.left};width:${b.style.width}`; g.append(x.t, document.createElement('span'));
    b.parentNode.append(g); Object.assign(arr, { va: true, g, k: b.dataset.k, s: x.s, e: x.e, s2: x.s, e2: x.e, id: x.id, o: x.o }); b.classList.add('sale'); document.documentElement.classList.add('estirando'); estira(e);
  };
  const toma = e => {
    const { b } = arr, x = plan(b.dataset.k).find(z => z.id === b.dataset.id && z.s === +b.dataset.s);
    if (!x) return arr = null;
    const g = document.createElement('div'); g.className = 'bk meta'; g.style.cssText = `--c:${cx(x)};--b:${bx(x)};left:2px;right:2px;height:${Math.max(34, x.dur || (x.e - x.s) * esc - 2)}px`;
    g.append(x.t, document.createElement('span'));
    Object.assign(arr, { va: true, g, dur: x.e - x.s, off: lugar({ clientX: arr.x, clientY: arr.y }).m - x.s, k: b.dataset.k, s: x.s, id: x.id, o: x.o }); b.classList.add('sale'); pone(e);
    if (e.pointerType !== 'mouse') navigator.vibrate?.(15);
  };
  // Duplicar: clic derecho y Duplicar, o arrastrar con Ctrl o Alt. La copia sigue al cursor y queda donde se suelta; el original no se toca
  const menu = document.createElement('div'); menu.id = 'mCtx'; menu.setAttribute('role', 'menu'); menu.hidden = true; document.body.append(menu); let deQ = null;
  const cierraM = () => { if (menu.hidden) return; menu.hidden = true; deQ = null; };
  const abreM = (b, X, Y) => { deQ = { b, X, Y }; menu.innerHTML = [['dup', 'Duplicar y arrastrar'], ['ver', 'Abrir y cambiar'], ...b.dataset.id ? [['del', 'Eliminar']] : []].map(([m, t]) => `<button role="menuitem" data-m="${m}">${t}</button>`).join(''); menu.hidden = false; const q = menu.getBoundingClientRect(); menu.style.left = Math.max(6, Math.min(X, innerWidth - q.width - 6)) + 'px'; menu.style.top = Math.max(6, Math.min(Y, innerHeight - q.height - 6)) + 'px'; menu.firstChild.focus({ preventScroll: true }); };
  const copia = (e, b, X, Y) => { const q = b.getBoundingClientRect(); arr = { b, x: num(X, q.left, q.right), y: num(Y, q.top, q.bottom), copia: true }; toma(e); if (!arr) return; b.classList.remove('sale'); arr.g.classList.add('copia'); arr.libre = true; };
  menu.addEventListener('click', e => { const m = e.target.closest('[data-m]')?.dataset.m, d = deQ; if (!m || !d) return; e.stopPropagation(); cierraM(); if (m === 'ver') return editor(d.b.dataset.k, d.b.dataset.id, +d.b.dataset.s); if (m === 'del') return elimina(d.b.dataset); copia({ clientX: d.X, clientY: d.Y, pointerType: 'mouse' }, d.b, d.X, d.Y); avisar('Lleve la copia al día y la hora, y haga clic para dejarla. Esc la cancela.', null, 6000); });
  addEventListener('pointerdown', e => { if (!e.target.closest?.('#mCtx')) cierraM(); if (arr?.libre && e.button) { suelta(); draw(); } }, true);
  addEventListener('blur', cierraM); $('wkS').addEventListener('scroll', cierraM, { passive: true });
  // Eliminar: lo de un solo día se quita y se puede deshacer; lo que se repite pregunta si es solo ese día o todos
  const elimina = ({ k, id, s }) => { const x = plan(k).find(z => z.id === id && z.s === +s), it = S.items[id]; if (!x) return; if (x.o || !it?.wd) return x.o ? quitarFecha(k, x) : A.borrar({ id }); dlg('Eliminar ' + nomb(x), `<p>Se repite cada semana. ¿Lo quito solo del ${E(F(k, { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase())} o de todos?</p>`, [['Cancelar'], ['Todos los días', () => { setTimeout(() => A.borrar({ id })); }], ['Solo este día', () => { setTimeout(() => A.hoyNo({ k, id, s })); }, 1]]); };
  const suelta = () => { clearTimeout(arr?.t); arr?.g?.remove(); arr?.b.classList.remove('sale'); document.documentElement.classList.remove('estirando'); arr = null; };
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
    if (arr?.libre) return; const b = e.target.closest('.bk'); if (!b || e.button || !e.isPrimary) return;
    arr = { b, x: e.clientX, y: e.clientY }; const ti = e.target.closest(".asa"); if (ti) return arr.tira = ti.dataset.t;
    if (e.pointerType !== 'mouse') arr.t = setTimeout(() => arr && !arr.va && toma(e), 350);
  });
  addEventListener('pointermove', e => {
    if (!arr) return;
    if (arr.va) return arr.tira ? estira(e) : pone(e);
    if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < (arr.tira ? 3 : 6)) return; if (arr.tira) return tomaB(e);
    if (e.pointerType === 'mouse') e.ctrlKey || e.altKey ? copia(e, arr.b, arr.x, arr.y) : toma(e); else suelta();
  });
  addEventListener('touchmove', e => { if (arr?.va) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => { const b = e.target.closest?.('.bk'); if (b || arr?.libre) e.preventDefault(); if (!b || arr || e.pointerType === 'touch' || e.pointerType === 'pen' || !b.closest('#wk') || movil.matches) return; const q = b.getBoundingClientRect(); abreM(b, e.clientX || q.left + 12, e.clientY || q.top + 12); });
  addEventListener('pointercancel', () => arr && suelta());
  addEventListener('pointerup', e => {
    if (!arr || arr.libre && (e.button || e.target.closest?.('#mCtx'))) return; if (arr.libre && !e.target.closest?.('#wk')) { suelta(); solto = true; avisar('No dupliqué nada: la copia se soltó fuera de la semana.'); return draw(); }
    const a = arr; suelta();
    if (!a.va) return;
    solto = true;
    const x = a.o && plan(a.k).find(z => z.id === a.id && z.s === a.s);
    if (a.tira) { if (a.s2 !== a.s || a.e2 !== a.e) { if (x) cambiarFecha(a.k, x, { k: a.k, s: a.s2, e: a.e2, directo: true }); else aplicar(mover(a.k, a.id, a.s, a.k, a.s2, a.e2 - a.s2), `${S.items[a.id].t.trim()}: ${T(a.s2)} a ${T(a.e2)}.`, a.k); } return draw(); }
    if (a.copia) { const x = plan(a.k).find(z => z.id === a.id && z.s === a.s); if (x && !(a.k2 === a.k && a.s2 === a.s)) aplicar(duplicar(x, a.k2, a.s2), `${x.t.trim()} duplicado: ${F(a.k2, { weekday: 'long' })}, ${T(a.s2)}.`); return draw(); }
    if (a.k2 === a.k && a.s2 === a.s) return draw();
    if (x) cambiarFecha(a.k, x, { k: a.k2, s: a.s2, e: a.s2 + a.dur });
    else aplicar(mover(a.k, a.id, a.s, a.k2, a.s2), 'Movido a ' + F(a.k2, { weekday: 'long' }) + ', ' + T(a.s2) + '.');
    draw();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') cierraM(); if (e.key === 'Escape' && arr?.va) { suelta(); solto = true; draw(); } });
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
  ['m-consul', 'Consultoría de ingeniería', 'consul', /consultor|ingenier/, ['Definir servicios', 'Armar portafolio', 'Primeros clientes', 'Precios']],
  ['m-inver', 'Inversiones', 'inver', /inversi|invertir/, ['Aprender lo básico', 'Cuánto al mes', 'Dónde invertir', 'Revisar cada mes']]
];
// Inversiones llegó después que las demás: se agrega una sola vez a quien ya tenía sus mapas.
function siembraInv() { if (cfg().semInv) return; const [id, t, u, re, H] = TEMAS.at(-1); set('yo/main', { ...cfg(), semInv: true }); if (!Object.values(S.mapas).some(m => re.test(sig(m.t)))) set('mapas/' + id, { t, u, n: 5, h: H.map(t => ({ t, h: [] })) }); }
function siembra() { // las metas del año, una sola vez: si luego se borra una, no vuelve
  if (!lista()) return; if (cfg().sem27) return siembraInv();
  set('yo/main', { ...cfg(), sem27: true, semInv: true });
  TEMAS.forEach(([id, t, u, re, H], i) => { if (!Object.values(S.mapas).some(m => re.test(sig(m.t)))) set('mapas/' + id, { t, u, n: i + 1, h: H.map(t => ({ t, h: [] })) }); });
}
const pasos = r => r.h?.length ? r.h.map(pasos).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]) : [r.d ? 1 : 0, 1];
const avance = m => {
  if (m.u === 'salud') { const e = entrenos(); return e.si + ' de ' + e.meta + ' esta semana'; }
  if (m.u === 'libros') { const l = lectura(); return l.n + ' de ' + l.de + ' libros'; }
  if (!m.h?.length) return 'sin ramas';
  const [a, b] = pasos(m); return a + ' de ' + b + (b === 1 ? ' paso' : ' pasos');
};
const icM = m => m.u === 'libros' ? ic('libro') : m.u === 'inver' ? ic('inver') : icT({ influ: 'influ', salud: 'salud', consul: 'trabajo' }[m.u] || 'otro');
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
  dMio(); pinta('cAreas', tit('pulso', 'Tus áreas') + (q ? `<div class="pr"><b>Pregunta de hoy: del 1 al 10, ¿cómo va ${q}?</b><div class="diez">${[...Array(10)].map((_, i) => `<button data-a="valor" data-c="${q}" data-n="${i + 1}" aria-pressed="${r[q].v === i + 1}">${i + 1}</button>`).join('')}</div></div>` : '')
    + RUEDA.map(a => `<div class="ar"><span>${a}<small>${E(r[a].por)}</small></span><div class="prog"><i style="width:${r[a].v * 10}%"></i></div><output class="n">${r[a].v ? r[a].v.toFixed(1) : '–'}</output></div>`).join(''));
  dNoches();
  pinta('cEdHab', tit('tres', 'Tus hábitos') + '<div>' + Object.entries(S.habits).sort((a, b) => a[1].n - b[1].n).map(([id, h]) => `<div class="li"><span>${E(h.t)}<small style="display:block">${h.days.length === 7 ? 'Todos los días' : ORDEN.filter(d => h.days.includes(d)).map(d => NOM[d].slice(0, 3)).join(', ')}</small></span><button data-a="habEd" data-id="${E(id)}">Cambiar</button></div>`).join('') + '</div><button class="chip" data-a="habEd">Agregar hábito</button>');
  const vis = [...new Set([...Array(7)].flatMap((_, i) => senales(add(today(), -i)).flatMap(s => Object.values(s.ap || {}).flatMap(o => Object.keys(o)))))].sort().slice(0, 14), f = pc?.fase;
  const fila = (t, x, b = '') => `<div class="li alta"><span><b>${t}</b><small>${x}</small></span>${b}</div>`, bot = t => `<button class="go" data-a="pcSi">${t}</button>`;
  pinta('cDet', tit('oja', 'Detección automática') + '<div>'
    + fila('Computadora', { activa: 'Activa. Anota qué programa usas y si hay teclado o ratón. No lee lo que escribes.', permiso: 'Falta tu permiso. Claude avisará que la app puede ejecutar programas: lo uso solo para ver qué programa está al frente.', negado: 'Le negaste el permiso.', instalar: 'Instala esta página como app para detectar tu Proyecto IA mientras trabajas.', abrir: 'Ya está instalada. Ábrela y déjala minimizada.', error: E(pc?.msg) }[f] || 'Abre esta página en la app de Claude para computadora (Windows) y elige Instalar como app.', { permiso: bot('Activar'), negado: bot('Permisos'), instalar: bot('Instalar'), abrir: bot('Abrir'), error: bot('Reintentar') }[f])
    + fila('Celular y ubicación', 'Todavía no. Una página web no puede ver tu ubicación ni qué usas en el celular: eso lo hará la app de Android. Mientras tanto te pregunto al final del día, y para tu sueño uso la última y la primera vez que tocas esta página o tu computadora.') + '</div>'
    + (vis.length ? ['proyectos'].map(c => `<p class="mut">Programas que cuentan para ${nom(c)}${g.apps?.[c]?.length ? '' : ' (ahora, cualquiera)'}</p><div class="seg">${vis.map(n => `<button class="chip" data-a="app1" data-c="${c}" data-n="${E(n)}" aria-pressed="${!!g.apps?.[c]?.includes(n)}">${E(n)}</button>`).join('')}</div>`).join('') : ''));
  const Wc = Object.keys(S.cal).sort(), cl = S.yo.clima?.v;
  pinta('cAjustes', tit('semana', 'Tu agenda') + (trae ? nada(`Trayendo tus eventos de Outlook${trae.de ? ': ' + trae.n + ' de ' + trae.de + ' semanas' : ''}. No cierres la página.`) : (Wc.length ? nada(`${Wc.length} semanas guardadas, hasta el ${F(add(Wc.at(-1), 6), { day: 'numeric', month: 'long', year: 'numeric' })}. Es tuya: ya no depende de Outlook. Todo se cambia aquí.`) : nada('Usa tu rutina guardada.')) + (window.puente || !lector ? '' : `<div class="fila"><button data-a="oSinc">${Wc.length ? 'Traer otra vez de Outlook' : 'Traer de Outlook'}</button></div>`)) + nada(cl ? `Clima de Lima: pronóstico de hace ${H(Math.max(1, Math.round((Date.now() - cl) / 6e4)))}. Datos de Open-Meteo.` : 'Clima: uso lo normal de Lima en cada mes, no un pronóstico.')
    + `<div class="fila"><span>Tamaño de letra</span><div class="seg" role="group" aria-label="Tamaño de letra">${[['.92', 'Chica'], ['1', 'Normal'], ['1.12', 'Grande']].map(([n, t]) => `<button data-a="letra" data-n="${n}" aria-pressed="${(memoria.lee('letra') || '1') === n}">${t}</button>`).join('')}</div><small>Solo en este equipo.</small></div>`
    + (diaModelo()?.D.length ? `<div class="fila"><button data-a="modelo">${E(PRIV.semanal.tit)}</button><small>Horario nuevo por aplicar. Verás los cambios antes.</small></div>` : '') + `<div class="fila"><button data-a="mudo" aria-pressed="${!g.mudo}">Avisarme lo que me toca: ${g.mudo ? 'no' : 'sí'}</button><small>Funciona con la página abierta.</small></div><div class="fila"><button data-a="jarIc" aria-pressed="${conJarvis()}">Mostrar Jarvis: ${conJarvis() ? 'sí' : 'no'}</button></div>${filaY()}<div class="fila"><button data-a="directo" aria-pressed="${!!g.directo}">Agendar sin preguntar: ${g.directo ? 'sí' : 'no'}</button><small>Lo que digas en "Surgió algo" se aplica al momento, con Deshacer. Si se cruza con algo fijo, igual pregunto.</small></div><div class="fila"${window.puente ? '' : ' hidden'}><button data-a="seguido" aria-pressed="${!!g.seguido}">Seguir escuchando si pregunto: ${g.seguido ? 'sí' : 'no'}</button><small>Al hablar, el micrófono se vuelve a abrir para que contestes sin tocar nada.</small></div>`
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
// Dinero del mes y marcas de fuerza, con lo que el usuario le contó a Jarvis
function dMio() {
  const h = today(), L = dineroDe(h.slice(0, 8) + '01', h), G = L.filter(x => !x.a), t = sumaM(G), ah = sumaM(L.filter(x => x.a)), pr = cfg().presu, C = {}, M1 = new Map(); for (const x of G) C[x.c] = (C[x.c] || 0) + x.m; for (const x of marcasDe()) if (x.e !== 'Peso corporal') { const c = sig(x.e), b = M1.get(c); if (!b || x.p >= b.p) M1.set(c, x); }
  const O = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 6), bt = (t, x) => `<button class="chip" data-a="escribeJ" data-t="${t}">${x}</button>`;
  pinta('cMio', tit('inver', 'Dinero, fuerza y planes', 'lo que le cuenta a Jarvis') + `<div class="mio"><div><b>Este mes: ${SOL(t)}${pr ? ` de ${SOL(pr)}` : ''}</b>${pr ? `<div class="prog"><i style="background:${t > pr ? '#ff6f6f' : '#5ea0ff'};width:${Math.min(100, t / pr * 100)}%"></i></div>` : ''}${O.map(([c, v]) => `<div class="gx"><span>${E(c)}</span><i><u style="width:${v / O[0][1] * 100}%"></u></i><b>${SOL(v)}</b></div>`).join('') || '<p class="mut">Dígale a Jarvis "gasté 20 soles en almuerzo" y aparece aquí.</p>'}${ah ? `<p>Ahorro e inversión: ${SOL(ah)}</p>` : ''}<div class="fila">${bt('Gasté ', 'Anotar gasto')}${bt('Ahorré ', 'Anotar ahorro')}${pr ? '' : bt('Mi presupuesto es ', 'Poner presupuesto')}</div></div><div><b>Mejores marcas</b>${[...M1.values()].slice(-6).reverse().map(x => `<div class="gx dos1"><span>${E(x.e)}</span><b>${x.p} kg${x.r ? ' x ' + x.r : ''}</b></div>`).join('') || '<p class="mut">Dígale "hice sentadilla con 60 kilos, 8 repeticiones".</p>'}<div class="fila">${bt('Hice press de banca con ', 'Anotar marca')}</div></div><div><b>Planes por confirmar</b>${PLANES().map(p => `<div class="gx dos1"><span>${E(p.t)}<small> ${E(diasTx(p.H))}</small></span><button class="chip" data-a="escribeJ" data-t="Confirma el plan de ${E(p.t.toLowerCase())}">Confirmar</button></div>`).join('') || '<p class="mut">Pregúntele "¿en qué horario podría llevar clases de piano?" y le sugiere uno.</p>'}<div class="fila">${bt('¿En qué horario puedo ', 'Buscar horario')}</div></div></div>`);
}
function dHablar() {
  const c = REG.panel === 'c'; $('hablar').classList.toggle('cam', c); pinta('habT', [['', 'Conversación'], ['c', 'Cambios del horario']].map(([n, t]) => `<button data-a="habP" data-n="${n}" aria-pressed="${(REG.panel || '') === n}">${t}</button>`).join('')); dCambios();
}
const DIB = { hablar: () => {}, hoy: dHoy, semana: dSemana, anio: dAnio, mapas: dMapa, notas: dNotas, yo: dYo };
function draw() {
  if (arr?.va) return;
  for (const v in VISTAS) $(v).hidden = v !== view;
  dJarvis(); if (view === 'hablar') { CH.nuevo = false; dCharla(false); dHablar(); DIB.hoy(); }
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === (view === 'notas' ? 'hoy' : view) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('reloj').textContent = T(nowM());
  DIB[view]();
}
addEventListener('resize', () => { if (view === 'mapas') draw(); });

// ---------- Dictado (solo en navegadores que lo permiten) ----------
let dic = null, oye = false;
const tactil = matchMedia('(pointer:coarse)').matches;
const conMic = () => { document.querySelector('.mic').hidden = false; if (!angosto.matches) $('q').placeholder = 'Toca Hablar y di:\n"ya estoy empezando a entrenar"'; };
// Lo dictado queda escrito en "Surgió algo" y abre la misma propuesta. Nada se guarda sin confirmar.
const dictado = t => { t = t.trim(); if (!t) return; if (view !== 'hablar') A.ver({ v: 'hablar' }); const q = $('q'); q.value = (q.value.trim() ? q.value.trimEnd() + '\n' : '') + t; A.ordenar({ q: 'q' }); sigueOyendo(); };
// Si hizo una pregunta, vuelve a abrir el micrófono para la respuesta. Solo si el usuario lo activó en Yo.
function sigueOyendo() { if (cfg().seguido && !$('dl').open && (CH.pregunta || CH.L.at(-1)?.b?.some(b => b[2]))) setTimeout(() => { if (!oye && !document.hidden && !$('dl').open) dictar(); }, 900); }
// ---------- La conversación hablada: una vez que toca Hablar, sigue hasta que deje de hablar ----------
function abreV(cierra) {
  const antes = $('q').value; prendeV({ cierra, pinta: dMic, escribe: t => { $('q').value = t; crece(); }, envia: enviaV, despide: t => { CH.L.push({ yo: t, v: Date.now() }); dice(di('finv', 'A sus órdenes, señor.', 'Cuando guste, señor. Aquí estaré.', 'Muy bien, señor. Hasta luego.')); guardaCharla(); return CH.L.at(-1).L; }, sinVoz: () => avisar('Este equipo no me dejó usar la voz. Le contesto por escrito. Revise el volumen, o abra la página en Chrome o Edge.', null, 12000), fin: () => { if (antes.trim()) { $('q').value = antes; crece(); } if (nombrado.va) { nombrado.pausa = false; nombrado.sigue(); } const f = CV.luego; CV.luego = null; f?.(); } });
  if (view !== 'hablar') A.ver({ v: 'hablar' }); if (nombrado.va) { nombrado.pausa = true; nombrado.corta(); } $('q').value = '';
}
function dMic() { const b = document.querySelector('.mic'); oye = CV.on; b.classList.toggle('oye', CV.est === 'oye'); b.classList.toggle('resp', CV.est === 'habla'); b.setAttribute('aria-pressed', CV.on); b.querySelector('span').textContent = { abre: 'Un momento…', oye: 'Te escucho…', habla: 'Respondiendo…' }[CV.est] || 'Hablar'; b.title = CV.on ? 'Tocar para terminar la conversación' : ''; }
// Le pasa a Jarvis lo que oyó y devuelve lo que hay que decir en voz alta
function enviaV(t) {
  const z = limpia(t), n = CH.L.length; $('aviso').textContent = '';
  if ($('dl').open) { const go = $('df').querySelector('.go'); if (SI.test(z) && go) { go.click(); return [$('aviso').textContent.trim() || 'Listo, señor.']; } $('dl').close(); if (NOPE.test(z)) return ['De acuerdo, señor. No cambié nada.']; }
  ordenar(t); const L = CH.L.slice(n).flatMap(m => vozDe(m));
  if ($('dl').open) { const d = $('dc').innerText.split('\n').map(x => x.trim()).filter(x => x.length > 3).slice(0, 4); if (!L.length) L.push($('dt').textContent + '.', ...d); L.push($('df').querySelector('.go') ? '¿Lo confirmo, señor?' : 'Se lo dejo en pantalla, señor.'); }
  return L.length ? L : [$('aviso').textContent.trim() || 'Listo, señor.'];
}
// Con el reconocimiento del navegador, si no hay dictado.
function oyeUna() {
  let corta = null; abreV(() => corta?.());
  const mal = e => { apagaV(); avisar(/not-allowed|service/.test(e) ? 'Falta el permiso del micrófono. Actívalo en el candado de la dirección, o usa el micrófono de tu teclado.' : e === 'network' ? 'Se cortó el reconocimiento de voz. Revisa tu internet.' : 'No encontré un micrófono en este equipo.', null, 12000); };
  try { corta = oidoV(mal); estV('oye'); } catch { mal('not-allowed'); }
}
function dictar() {
  if (CV.on) return apagaV();
  if (!dic) { if (window.puente?.dictar) return window.puente.dictar(); if (reco()) return oyeUna(); $('q').focus(); return avisar(tactil ? 'Toca el micrófono de tu teclado, habla y luego pulsa Enviar.' : 'Aquí no puedo escucharte. Abre la página en Chrome, o pulsa Windows + H para dictar.', null, 12000); }
  if (oye) return dic.stop();
  const p = dic.start(); abreV(() => dic.stop().catch(() => {})); // start() va primero: tiene que salir del toque
  p.then(() => { if (CV.est === 'abre') estV('oye'); }).catch(e => { if (e?.code === 'stopped') return; apagaV(); if (/not_granted|unavailable/.test(e?.code || e)) document.querySelector('.mic').hidden = e?.code === 'unavailable'; avisar(e?.code === 'not_granted' ? 'Falta el permiso del micrófono. Actívelo en el menú de permisos de esta página.' : 'No se pudo usar el micrófono. Inténtelo de nuevo.'); });
}
window.dictado = dictado; if (window.puente?.dictar || !window.claude?.use) conMic(); // en la app, escucha el reconocimiento de voz del celular
window.claude?.use?.('dictation').then(d => {
  if (!d) return conMic();
  dic = d; conMic();
  d.onState(({ state, reason }) => { if (state === 'listening') { if (jar) { callar(); jar.habla = false; dJarvis(); } if (CV.est === 'abre') estV('oye'); } else if (state === 'idle' && CV.on && CV.est !== 'abre') { apagaV(); if (/rate_limited|upstream_error/.test(reason || '')) avisar('Se cortó el micrófono, señor. Toque Hablar para seguir.'); } });
  d.onPartial(({ text }) => oyeV(text, false)); d.onFinal(({ text }) => oyeV(text, true));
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
// En el celular la letra normal es un poco más chica. Quien elige Chica o Grande la sigue cambiando desde ahí.
function ponLetra() { document.documentElement.style.setProperty('--l', +((memoria.lee('letra') || 1) * (angosto.matches ? .93 : 1)).toFixed(3)); if (angosto.matches) $('q').placeholder = 'Escriba a Jarvis…'; }
function crece() { const q = $('q'); if (!angosto.matches || CSS.supports('field-sizing', 'content')) return q.style.height = ''; q.style.height = '42px'; q.style.height = Math.min(120, q.scrollHeight) + 'px'; }
angosto.addEventListener('change', () => { ponLetra(); crece(); }); $('q').addEventListener('input', crece);
ponLetra();
if (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 500) try { screen.orientation?.lock?.('portrait')?.catch(() => {}); } catch { /* el navegador no deja: queda el aviso de estilo.css */ }
draw();
avisar('Cargando…', null, 0);
(async () => {
  let armado = false; // charla y cambios pueden llegar después: esto corre una sola vez
  const lento = setTimeout(() => avisar('Aún no puedo leer tus datos. Revisa tu conexión.', null, 0), 10000);
  db = window.puente?.db || await window.claude?.use?.('db');
  if (!db) { clearTimeout(lento); return avisar('Abre la página con tu cuenta de Claude para ver tus datos.', null, 0); }
  for (const c in srv) db.collection(c).onSnapshot(s => {
    srv[c] = Object.fromEntries(s.docs.map(d => [d.id, unNombre(c, d.data())]));
    if (!s.metadata.fromCache && !ok[c]) {
      ok[c] = 1;
      if (lista() && !armado) { armado = true; clearTimeout(lento); $('aviso').innerHTML = ''; if (!Object.keys(base.items || srv.base.main?.items || {}).length) avisar(window.puente ? 'Tu agenda está vacía. Importa tu archivo en la vista Yo.' : 'Tu agenda está vacía. Escribe lo primero que tengas.', null, 0); window.revisarImportacion(); conectar(); oidos(); tocaCierre(); setTimeout(() => { corrigeT(); saludoJ(); tocaModelo(); tocaTrat(); tocaGym(); tocaJuntos(); revisaTrat(); tocaCruce(); siembraReg(); barreCharla(); }, 400); }
    }
    deriva(); draw();
  }, e => { clearTimeout(lento); avisar('No pude leer tus datos. Vuelve a abrir la página. ' + (e?.message || ''), null, 0); });
})();
const iconoApp = () => {
  // El mismo núcleo del icono del celular.
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 122), aro = (r, w, col, a = 0, b = 360) => { x.beginPath(); x.arc(128, 128, r, a * Math.PI / 180, b * Math.PI / 180); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
  g.addColorStop(0, '#3f8bff'); g.addColorStop(.45, '#1b4fb5'); g.addColorStop(1, '#071a4c'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); aro(120, 6, '#cfe6ff');
  aro(92, 14, '#669fe633'); aro(63, 10, '#669fe633'); aro(92, 14, '#9fd0ff', -13, 77); aro(92, 14, '#9fd0ff', 167, 257); aro(63, 10, '#9fd0ff', -138, -42); aro(63, 10, '#9fd0ff', 42, 138);
  x.fillStyle = '#fff'; x.shadowColor = '#bfe0ff'; x.shadowBlur = 26; x.beginPath(); x.arc(128, 128, 30, 0, 7); x.fill();
  return c.toDataURL('image/png');
};
// Lo de afuera se conecta cuando los datos ya cargaron, para no leer de más.
function conectar() {
  const re = () => { if (!document.activeElement?.matches('dialog *')) draw(); };
  if (window.puente?.pedirClima) { const va = () => { if (!document.hidden && Date.now() - (S.yo.clima?.v || 0) > 108e5) puente.pedirClima(); }; window.llegaClima = t => { const d = leeClima(t); if (d) set('yo/clima', d); }; va(); setInterval(va, 18e5); addEventListener('visibilitychange', va); }
  if (window.puente || !window.claude?.use) return;
  // Si ya hay una copia completa de la agenda, es la propia: no se vuelve a leer Outlook.
  if (!cfg().propio && semanasAgenda().every(k => S.cal[k])) conf(b => b.propio = today());
  if (!cfg().propio) { trae = { n: 0, de: 0 }; re(); }
  window.claude.use('mcp').then(mcp => { lector = mcp && Outlook({ mcp }); if (!cfg().propio) traer(); else re(); }).catch(() => { if (!cfg().propio) traer(); });
  window.claude.use('desktop').then(d => { if (d?.fs) ventana = d.window; if (d) { pc = Computadora({ desktop: d, leer: i => previo('senal/' + i), guardar: (i, x) => { set('senal/' + i, x); re(); }, cambio: re }); addEventListener('pagehide', () => pc.subir()); if (d.fs) d.app.dock.setIcon(iconoApp()).catch(() => {}); } }).catch(() => {});
}
// Copia de Outlook, una sola vez. Desde ahí la agenda es propia. Si no se puede leer, sirve la copia que ya había.
let lector = null;
const semanasAgenda = () => { const W = [], fin = add(today(), 56) > '2027-12-31' ? add(today(), 56) : '2027-12-31'; for (let k = add(lunes(today()), -7); k <= fin; k = add(k, 7)) W.push(k); return W; };
async function traer(manual) {
  const W = semanasAgenda();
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
const tic = () => { if (document.activeElement?.matches('input:not([type=checkbox]),textarea')) return; if (hoyEra !== today()) { if (cur === hoyEra) cur = today(); hoyEra = today(); } draw(); tocaCierre(); saludoJ(); tocaModelo(); tocaTrat(); tocaGym(); tocaJuntos(); revisaTrat(); tocaCruce(); siembraReg(); guardaPalabra(); guardaTop(); guardaEnt(); };
// La palabra se guarda al abrirse, para que ese día ya no cambie.
// Las tres prioridades propuestas quedan fijas al empezar el día: después solo las cambia el usuario.
// Deja anotado el grupo de hoy, para que mañana se sepa qué se entrenó aunque la semana cambie.
function guardaEnt() { const k = today(), y = S.days[k] || {}; if (!lista() || trae || y.ent) return; const z = rutina(k).D.find(z => z.d === k); if (!z.t || z.t === y.entA || z.v === 1 && y.entA) return; dia(b => { b.entA = z.t; }, k); }
// Los días de entreno de la semana con su grupo; tocar uno lo cambia.
function dRut(k) { const r = rutina(k); return r.A.length ? `<div class="rut">${r.A.map(z => `<button data-a="entTipo" data-k="${z.d}" class="${z.v === 1 ? 's' : ''}${z.d === today() ? ' h' : ''}" aria-label="${E(F(z.d, { weekday: 'long' }))}: ${E(gru(z.t))}${z.v === 1 ? ', hecho' : ''}. Cambiar"><small>${E(F(z.d, { weekday: 'short' }).replace('.', ''))}${z.v === 1 ? ' ✓' : ''}</small>${E(GRUPOS[z.t])}</button>`).join('')}</div>${r.falta.length ? `<small class="ojo">${E(faltaEnt(r))}</small>` : ''}` : ''; }
function guardaTop() { const k = today(); if (!lista() || trae || nowM() < 180 || S.days[k]?.topA) return; const top = topDe(k); if (top.some(x => x.t)) dia(b => { b.top = top; b.topA = 1; }, k); }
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
const VE = { hoy: 'hoy', jarvis: 'hablar', charla: 'hablar', historial: 'hablar', cambios: 'hablar', planificador: 'hoy', agenda: 'hoy', semana: 'semana', 2027: 'anio', metas: 'anio', mapa: 'mapas', mapas: 'mapas', yo: 'yo', perfil: 'yo' };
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
  if (si && CV.on) { CV.luego = () => porNombre(si, solo); return; } // un solo oído a la vez: espera a que termine la conversación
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
  const mi = !z && minis().find(x => !x.d && x.s !== undefined && !x.tarde && n >= x.s && n < x.s + 3 && !yaAviso.has(today() + x.id)); if (mi) { yaAviso.add(today() + mi.id); return avisaJ('Buen momento para: ' + mi.t + '.', 'buen momento para ' + mi.t + '.'); }
  if (!z) return;
  yaAviso.add(ll(z, y ? 'y' : 'a')); const dijo = avisaJ(y ? `Te toca: ${z.t.trim()}, hasta las ${T(z.e)}.` : `En ${z.s - n} min: ${z.t.trim()}, a las ${T(z.s)}.`, y ? `le toca ${z.t.trim()}, hasta las ${T(z.e)}.` : `en ${z.s - n} min tiene ${z.t.trim()}.`); navigator.vibrate?.([120, 80, 120]);
  if (dijo) return;
  try { const c = new AudioContext(), g = c.createGain(); g.connect(c.destination); g.gain.value = .06; [660, 880].forEach((q, i) => { const o = c.createOscillator(); o.frequency.value = q; o.connect(g); o.start(c.currentTime + i * .18); o.stop(c.currentTime + i * .18 + .15); }); setTimeout(() => c.close(), 900); } catch { /* sin sonido queda el aviso escrito */ }
}
setInterval(avisaToca, 20000);
// Para el sueño: el primer toque de la mañana y los de la noche. Solo guarda el cuarto de hora, nunca qué se tocó.
let toqueQ = '';
const anotaToque = () => { const m = nowM(), q = today() + (m / 15 | 0), p = 'senal/' + today() + '_us', v = S.senal[today() + '_us']?.u; if (q === toqueQ || !ok.senal || m >= 720 && m < 1140 || m >= 180 && m < 720 && Object.keys(v || {}).some(b => b * 15 >= 180 && b * 15 < 720)) return; toqueQ = q; set(p, { ...previo(p), u: { ...v, [m / 15 | 0]: 1 } }); };
for (const t of ['pointerdown', 'keydown']) addEventListener(t, anotaToque, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) tic(); else fNota(); });
// Lo que ordenes.js y consejos.js usan de aquí adentro.
Object.assign(HACE, HACEX); Object.assign(window, { SI, NOPE, conf, pideCorrer, calDe, comoNota, enCharla, E, $, memoria: window.memoria || memoria, lista, cfg, dice, CH, NO1, cuandoD, cuandoV, callado, entreDias, lee1, HACE, sinOut, conectado, A, quiere, trayendo: () => !!trae });
Object.defineProperty(window, 'base', { get: () => base, configurable: true });
}
