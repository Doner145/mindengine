// Un tratamiento que se repite cada tantos días: algo en la noche, justo antes de dormir, y algo a la mañana siguiente.
// Los datos son personales y van en privado.js: PRIV.trato = { id, nom, corto, clave, claveM, mal, desde, hasta, cada, dur, noche, manana, hechos, sol }.
const esTrat = x => !!PRIV.trato && [PRIV.trato.noche, PRIV.trato.manana].some(t => sig(t) === sig(x.t));
const esNocheT = x => sig(x.t) === sig(PRIV.trato.noche);
// Primero la noche: después de la cena y de todo lo demás.
function ponNoche(pon, k) {
  const M = PRIV.trato, L = plan(k).filter(x => !x.f && x.s >= 1080), cena = L.some(x => x.a === 'comida' && x.s >= 1110), s = Math.min(1435 - M.dur, Math.max(cena ? 0 : 1260, ...L.map(x => x.e)));
  meteCal(pon, { i: 'trt' + nid(), k, t: M.noche, s, e: s + M.dur, c: '' });
}
// La mañana siguiente, al despertar: a la vez que "Alistarse"; sin ese bloque, antes de lo primero del día. No mueve nada.
function ponManana(pon, k) {
  const M = PRIV.trato, L = plan(k).filter(x => !x.f && !esTrat(x) && x.s < 720).sort((a, b) => a.s - b.s), a = L.find(x => /^(alistar|levantar|despertar)/.test(sig(x.t))), s = a ? a.s : L[0] ? Math.max(0, Math.min(L[0].s, 450) - M.dur) : 420;
  meteCal(pon, { i: 'trt' + nid(), k, t: M.manana, s, e: s + M.dur, c: '' });
}
// Quita lo que falta del tratamiento desde `k`. Lo ya cumplido se queda.
function sacaTrat(pon, k) { const Q = []; for (const w in S.cal) if (add(w, 6) >= k) for (const ev of S.cal[w].ev) if (ev.k >= k && esTrat(ev) && !plan(ev.k).some(x => x.o === ev.i && estado(ev.k, x).v === 1)) Q.push(ev.i); for (const o of Q) sacaCal(pon, o); }
const finTrat = () => S.yo.main?.tratH || PRIV.trato.hasta;
// Noches desde `k`, cada `cada` días, y su mañana siguiente. No toca lo que ya pasó, salvo lo que el usuario contó.
function ponTrat(pon, k) {
  const M = PRIV.trato, O = []; const v = d => d > today() || M.hechos?.includes(d);
  for (; k <= finTrat(); k = add(k, M.cada)) for (const [d, f, esN] of [[k, ponNoche, true], [add(k, 1), ponManana, false]]) {
    if (!(v(d) || d === today() && (esN || nowM() < 420)) || !deOutlook(d) || plan(d).some(x => esTrat(x) && esNocheT(x) === esN)) continue; f(pon, d);
    if (esN) O.push(d); const x = plan(d).find(x => esTrat(x) && esNocheT(x) === esN); if (x && d <= today() && M.hechos?.includes(d)) pon('days/' + d, { ...S.days[d], est: { ...S.days[d]?.est, [x.id + x.s]: 1 } });
  }
  return O;
}
// Faltó la noche `k0`: toda la serie se corre, con la misma cantidad de noches. Devuelve la nueva fecha.
function correTrat(pon, k0) { const u = plan(k0).find(x => esTrat(x) && esNocheT(x)), k1 = add(k0, 1) < today() ? today() : add(k0, 1), d = Math.round((P(k1) - P(k0)) / 864e5), ya = u && (k0 < today() || k0 === today() && u.s <= nowM()); if (ya) pon('days/' + k0, { ...S.days[k0], est: { ...S.days[k0]?.est, [u.id + u.s]: 0 } }); pon('yo/main', { ...S.yo.main, tratF: k0, tratH: add(finTrat(), d) }); sacaTrat(pon, k0 < today() ? today() : ya ? add(k0, 1) : k0); ponTrat(pon, k1); return k1; }
// La última noche que ya tocó (o que toca en un rato), hasta 3 días atrás.
const ultNoche = (de = 90) => { for (let i = 0; i < 4; i++) { const k = add(today(), -i), x = plan(k).find(x => esTrat(x) && esNocheT(x) && x.s <= (i ? 1440 : nowM() + de)); if (x) return { k, x }; } return null; };
// Lo siguiente (o lo último) del tratamiento: { k, x }.
const proxTrat = (noche = null) => { for (let i = 0; i < 70; i++) { const k = add(today(), i), x = plan(k).filter(x => esTrat(x) && (noche === null || esNocheT(x) === noche) && (i || x.e > nowM()) && estado(k, x).v !== 1)[0]; if (x) return { k, x }; } return null; };
const ultTrat = () => { for (let i = 0; i < 4; i++) { const k = add(today(), -i), x = plan(k).filter(x => esTrat(x) && x.s <= (i ? 1440 : nowM() + 90)).at(-1); if (x) return { k, x }; } return null; };
function intencionT(txt) {
  if (!PRIV.trato) return null; const z = limpia(txt), toca = new RegExp('\\b(?:' + PRIV.trato.clave + ')\\b').test(z), mal = !!PRIV.trato.mal && new RegExp(PRIV.trato.mal).test(z); if (mal) return { q: 'tratMal' }; if (!toca) return null;
  if (/\b(?:termin\w+|suspend\w+|dej[eo]|cancel\w+|quita\w*|acab\w+)\b.*\btratamiento\b/.test(z)) return { q: 'tratFin' };
  if (/\bno (?:me |lo |la |pude|alcance|voy|quiero|hice|use|eche|puse|aplique)|\b(?:olvid\w+|pasa\w*|mueve\w*|posterg\w+|salte|falt\w+)\b/.test(z) && !/[¿?]/.test(txt)) return { q: 'tratNo', hoy: /\b(?:hoy|esta noche)\b/.test(z), pas: /\b(?:eche|puse|aplique|use|olvid\w+|salte|falt\w+|pude|hice|alcance)\b/.test(z), cr: !!PRIV.trato.claveM && new RegExp('\\b(?:' + PRIV.trato.claveM + ')\\b').test(z) || /\b(?:esta|en la) manana\b/.test(z) };
  if (/[¿?]/.test(txt) || /^(?:cuando|que|como|a que|cada|hoy me toca|me toca|toca|cuanto)\b/.test(z)) return { q: 'tratQue' };
  if (/\b(?:ya|me eche|me puse|eche|puse|aplique|use|hice|listo)\b/.test(z)) return { q: 'tratSi' };
  return null;
}
