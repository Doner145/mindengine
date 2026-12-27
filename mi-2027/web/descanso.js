// Descanso: categoría gris. Lo que el usuario descansa resta a la productividad del día; dormir de noche no cuenta.
// "Descansé 1 hora" lo anota en "lo que hizo de verdad"; "voy a descansar 30 minutos" propone el bloque desde ahora.
const FUED = /^(?:(?:hoy|ya|recien|acabo de|me|he|estuve|estaba) )*(?:descans(?:e|ando|ado)|relaj(?:e|ando(?:me)?|ado)|(?:dormi|tome|hice|tomando) (?:una |mi )?siesta|(?:tome|hice) un (?:descanso|respiro))\b/;
const QUIERED = /^(?:(?:ahora|ya) )?(?:voy a|quiero|necesito|dejame|me voy a) (?:descansar|relajarme|(?:tomar|hacer|dormir|echarme)(?:me)? un[ao]? (?:siesta|descanso|respiro|pausa))\b/;
function minD(z) {
  let m; if (/\bhora y media\b/.test(z)) return 90; if (/\bmedia hora\b/.test(z) && !/\d/.test(z)) return 30; if (m = z.match(/(\d+) ?(?:h|horas?)(?: y (media|(\d+)(?: ?min\w*)?))?\b/)) return +m[1] * 60 + (m[2] === 'media' ? 30 : +m[3] || 0);
  if (/\bun[ao]? hora\b/.test(z)) return 60; if (m = z.match(/(\d+) ?min/)) return +m[1]; return 0;
}
function intencionD(l) {
  const z = limpia(l); if (/^(?:y )?cuanto (?:tiempo )?(?:he )?(?:descans|llevo descans)/.test(z)) return { q: 'descansoVer', sem: /semana/.test(z) }; if (/[¿?]/.test(l)) return null;
  const f = FUED.test(z), v = !f && QUIERED.test(z); if (!f && !v || /\b(?:gym|gimnasio|entren\w*)\b/.test(z)) return null; const d = minD(z), r = z.match(/\b(?:de|desde) (?:las? )?(\d{1,2})(?::(\d\d))? (?:a|hasta) (?:las? )?(\d{1,2})(?::(\d\d))?(.*)/), ay = /\bayer\b/.test(z);
  if (f && r) { let s = +r[1] * 60 + (+r[2] || 0), e = +r[3] * 60 + (+r[4] || 0); const n = ay ? 1440 : nowM(), pm = /tarde|noche|\bpm\b/.test(r[5]); if (e <= s) e += 720; if (s < 720 && (pm || !/manana|madrugada|\bam\b/.test(r[5]) && e + 720 <= n)) { s += 720; e += 720; } if (e > 1440) return null; return { q: 'descansoFue', s, e, k: ay ? add(today(), -1) : today() }; }
  if (f) return { q: 'descansoFue', d, k: ay ? add(today(), -1) : today() }; if (!d || diaDe(z) && diaDe(z) !== today() || /\b(?:luego|despues|noche|tarde|a las?)\b/.test(z)) return null; return { q: 'descansoVa', d };
}
// Los ratos de descanso de ese día, juntando los que se pisan para no contarlos dos veces
const uneD = L => [...L].sort((a, b) => a.s - b.s).reduce((o, x) => { const u = o.at(-1); if (u && x.s <= u.e) u.e = Math.max(u.e, x.e); else o.push({ a: 'descanso', s: x.s, e: x.e }); return o; }, []);
const descD = k => uneD(plan(k).filter(x => x.a === 'descanso' && !x.f && estado(k, x).v === 1).concat(hiceDe(k).filter(x => x.a === 'descanso')));
const minDesc = k => descD(k).reduce((n, x) => n + x.e - x.s, 0);
Object.assign(HACEX, {
  descansoFue: ({ s, e, d, k }) => {
    const n = nowM(); if (s === undefined) { if (!d) { CH.pregunta = t => { const m = minD(limpia(t)) || +(t.match(/\d+/) || [])[0] || 0; m ? HACE.descansoFue({ d: m, k }) : responde(t); }; return dice('¿Cuánto tiempo descansó, señor?', [15, 30, 60].map(m => [H(m), () => { CH.pregunta = null; HACE.descansoFue({ d: m, k }); }])); } if (k !== today()) return dice('¿De qué hora a qué hora fue, señor? Por ejemplo: "ayer descansé de 4 a 5 de la tarde".'); e = n; s = Math.max(0, n - d); }
    if (k === today() && s >= n) return dice('Esa hora todavía no llega, señor. Si quiere, dígame "agenda descanso" con la hora.'); if (k === today()) e = Math.min(e, n);
    const antes = structuredClone(S.days[k] || {}), p0 = productividad(k).v; set('days/' + k, { ...antes, hice: [...(antes.hice || []).filter(x => x.a !== 'descanso'), ...uneD([...(antes.hice || []).filter(x => x.a === 'descanso'), { s, e }])].sort((a, b) => a.s - b.s) }); draw(); const p1 = productividad(k).v;
    dice([di('dsc', `Anotado, señor: descansó ${H(e - s)}, de ${T(s)} a ${T(e)}.`, `Queda anotado, señor. Descanso de ${T(s)} a ${T(e)}.`), p0 !== null && p1 !== p0 ? `Su productividad pasa de ${p0} % a ${p1} %.` : 'Resta a la productividad de ese día. Su horario no cambia.'], [['Deshacer', () => { set('days/' + k, antes); draw(); dice('Listo, señor. Quité ese descanso.'); }]]);
  },
  descansoVa: ({ d }) => { const r = lee1('agenda Descanso'), s = nowM(); Object.assign(r, { t: 'Descanso', a: 'descanso', k: today(), s, dur: d, f: true, dicho: true, mini: false, nota: false, pend: false, sug: false, por: '' }); propon([r]); },
  descansoVer: ({ sem }) => { const h = today(), D = sem ? [...Array(7)].map((_, i) => add(lunes(h), i)).filter(k => k <= h) : [h], n = D.reduce((a, k) => a + minDesc(k), 0), q = sem ? 0 : productividad(h).baja; dice(n ? [`${sem ? 'Esta semana' : 'Hoy'} lleva ${H(n)} de descanso, señor.`, q ? `Eso le resta ${q} puntos a la productividad de hoy.` : ''] : [`${sem ? 'Esta semana' : 'Hoy'} no tiene descanso anotado, señor.`, 'Dígame, por ejemplo, "descansé 30 minutos".']); }
});
