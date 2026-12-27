// Sábado y domingo: no hay trabajo, así que el tipo de día es solo "Entreno" o "Descanso". Un toque reacomoda la mañana.
// Solo mueve la rutina propia (alistarse, ir, entrenar, bañarse, volver, desayuno, orden y proyectos). Citas, salidas y tratamiento no se tocan.
const tipoFinde = k => { if (![0, 6].includes(wd(k)) || !deOutlook(k)) return null; const L = plan(k).filter(x => !x.f); if (!L.length || L.some(esTrab)) return null; const E1 = L.filter(x => x.a === 'salud'); return { finde: true, ofi: false, ent: E1.length > 0, sal: !!saleF(L), ini: E1[0]?.s ?? 1440, fin: 0 }; };
const tipoD = k => tipoDia(k) || tipoFinde(k);
const PREP = /^(?:alistarse|banarse|ducharse)\b/, ELASF = ['proyectos', 'influ'];
const propioF = x => x.o && !x.w && !x.g && (!x.f || x.a === 'comida') && !esTrat(x), saleF = L => L.find(x => x.a === 'salida' && !x.f), corteF = L => saleF(L)?.s ?? L.find(x => /^alm/.test(sig(x.t)))?.s ?? 720;
// El sábado o domingo parecido más cercano: primero el mismo día de la semana.
function modeloFinde(k, ent) {
  const sal = !!saleF(plan(k)), va = d => { const t = tipoFinde(d); return t && t.ent === ent && !!saleF(plan(d)) === sal && !fechas(d).some(x => x.fer); };
  for (const mismo of [true, false]) for (let i = 1; i < 120; i++) for (const d of [add(k, -i), add(k, i)]) if ((wd(d) === wd(k)) === mismo && va(d)) return { k: d, L: plan(d) };
  return null;
}
function cambioFinde(k, ent) {
  const L = plan(k), corte = corteF(L), sal = saleF(L), m = modeloFinde(k, ent), Q = [], V = [], A = [], MA = L.filter(x => propioF(x) && x.s < corte && ['salud', 'ruta', 'aseo', 'comida', 'casa', ...ELASF].includes(x.a));
  const rut = x => ['salud', 'ruta', 'comida', 'casa'].includes(x.a) || PREP.test(sig(x.t)), fijos = MA.filter(x => rut(x)), el = MA.filter(x => ELASF.includes(x.a)), quieto = L.filter(x => !x.f && !esTrat(x) && !fijos.includes(x) && !el.includes(x)), pon = (x, s, e, l) => { if (x.s !== s || x.e !== e || l) V.push({ x, s, e, ...(l ? { l } : {}) }); };
  let fin = 0;
  if (ent) {
    if (!m) return { falta: true }; const cm = corteF(m.L), R = m.L.filter(x => x.s < cm && rut(x) && !esTrat(x) && !x.w && !x.g);
    for (const x of fijos) { const i = R.findIndex(y => sig(y.t) === sig(x.t) || y.a === 'comida' && x.a === 'comida' && sig(y.t).slice(0, 5) === sig(x.t).slice(0, 5)); if (i >= 0) { const [y] = R.splice(i, 1); pon(x, y.s, y.e); fin = Math.max(fin, y.e); } else if (x.a === 'ruta' || PREP.test(sig(x.t))) Q.push(x); }
    for (const y of R) if (['salud', 'ruta'].includes(y.a) || PREP.test(sig(y.t))) { A.push({ t: y.a === 'salud' && !sal ? 'Entrenamiento' : y.t.trim(), s: y.s, e: y.e, l: y.l }); fin = Math.max(fin, y.e); }
    // Lo de casa que no estaba en el modelo y ahora estorba va al terminar la mañana
    for (const x of fijos) if (!Q.includes(x) && !V.some(v => v.x === x) && [...A, ...V].some(y => y.s < x.e && y.e > x.s)) { pon(x, fin, fin + x.e - x.s); fin += x.e - x.s; }
  } else {
    const des = fijos.find(x => /^desayun/.test(sig(x.t))), ir = fijos.find(x => x.a === 'ruta' && x.s < (L.find(y => y.a === 'salud')?.s ?? 0));
    for (const x of fijos) if (['salud', 'ruta'].includes(x.a)) Q.push(x);
    if (sal) { // sin gimnasio, pero la salida sigue: alistarse, desayunar e ir
      let c = sal.s; const d = ir ? ir.e - ir.s : 60, al = fijos.find(x => /^alistarse/.test(sig(x.t))); A.push({ t: 'Ir al encuentro', s: c - d, e: c }); c -= d; for (const x of [des, al]) if (x) { pon(x, c - x.e + x.s, c); c -= x.e - x.s; } return conTrat(k, { Q, V, A, choca: chocaF(quieto, V, A), m: null });
    }
    const h0 = m?.L.find(x => /^desayun/.test(sig(x.t)))?.s ?? 420, igual = m && wd(m.k) === wd(k), sobra = x => /^alistarse/.test(sig(x.t)) || PREP.test(sig(x.t)) && igual && !m.L.some(y => sig(y.t) === sig(x.t)); fin = h0;
    for (const x of [des, ...fijos.filter(x => x !== des && !['salud', 'ruta'].includes(x.a))].filter(Boolean)) { if (sobra(x)) { Q.push(x); continue; } const d = x.e - x.s; for (let i = 0; i < 8; i++) { const y = quieto.find(y => y.s < fin + d && y.e > fin); if (!y) break; fin = y.e; } pon(x, fin, fin + d); fin += d; }
  }
  // Los proyectos de la mañana ocupan lo que queda hasta su hora de siempre
  for (const [i, x] of el.entries()) { const s = i ? Math.max(x.s, fin) : ent ? Math.max(fin, x.s) : fin; if (x.e - s < 30) Q.push(x); else pon(x, s, x.e); fin = Math.max(fin, x.e); }
  return conTrat(k, { Q, V, A, choca: chocaF(quieto, V, A), m: ent ? m : null });
}
const chocaF = (Z, V, A) => [...new Set(Z.filter(x => [...V, ...A].some(y => y.s < x.e && y.e > x.s)).map(x => x.t.trim()))];
// El tratamiento de la mañana va siempre al despertar: si cambia la hora de levantarse, lo acompaña. Nunca se quita.
function conTrat(k, c) {
  const x = PRIV.trato && plan(k).find(x => esTrat(x) && !esNocheT(x) && x.s < 720 && x.o && estado(k, x).v !== 1); if (!x) return c;
  const R = plan(k).filter(y => (!y.f || y.a === 'comida') && !esTrat(y) && !c.Q.some(q => q.id === y.id && q.s === y.s)).map(y => ({ t: y.t, s: (c.V.find(v => v.x === y || v.x.id === y.id && v.x.s === y.s) || y).s })).concat(c.A).filter(y => y.s < 720).sort((a, b) => a.s - b.s), a = R.find(y => /^(?:alistar|levantar|despertar)/.test(sig(y.t))), s = a ? a.s : R[0] ? Math.max(0, Math.min(R[0].s, 450) - (x.e - x.s)) : x.s;
  if (s !== x.s) c.V.push({ x, s, e: s + x.e - x.s }); return c;
}
