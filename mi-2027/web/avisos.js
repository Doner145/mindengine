// El recuadro de Jarvis en Hoy: una o dos sugerencias sobre cómo va el día, que cambian solas. Sin frases célebres ni chistes: esos salen a veces en la conversación.
// Cada una: [peso, icono, texto, acción]. Con peso 3 o más va fija porque es de ahora; las demás se turnan cada 10 minutos. Solo usa lo marcado o agendado, no supone cómo se siente.
function vivoJ() {
  const k = today(), n = nowM(), d = S.days[k] || {}, c = d.cs?.[tramoDe(n)] || {}, { act, sigue } = ahoraY(), O = [], pon = (p, i, t, a = '') => { if (t) O.push([p, i, t, a]); }, preg = t => `data-a="pregJ" data-t="${t.replace(/"/g, "")}"`, p = productividad(), falta = sigue ? sigue.s - n : 1440, T3 = topDe(k).find(x => x.t && !x.d), M1 = minis().find(x => !x.d);
  if (falta <= 20) pon(4, 'reloj', `En ${H(falta)} toca ${nomb(sigue)}${act ? '. Vaya cerrando ' + nomb(act) : ''}.`);
  if (c.t >= 4) pon(3, 'yo', 'Marcó el estrés alto. Respire un minuto conmigo y siga.', 'data-a="respira"');
  if (n >= 360 && n < 1320) { if (!c.t) pon(2, 'pulso', c.a || c.e ? 'Ya marcó su ánimo. Falta la casilla de estrés.' : d.tension ? 'Ya pasaron dos horas: ¿cómo va su estrés ahora? Márquelo aquí.' : 'Hoy no ha marcado su estrés. Toque aquí, son dos segundos.', 'data-a="como"'); else if (!c.a && !c.e) pon(1, 'pulso', 'Ya marcó su estrés. ¿Y el ánimo y la energía?', 'data-a="como"'); }
  if (c.e && c.e <= 2) pon(2, 'yo', 'Marcó poca energía: empiece por algo corto y deje lo difícil para más tarde.', preg('¿Qué me recomiendas?'));
  if (p.falta) pon(2, 'tres', `Tiene ${cuantos(p.falta, 'actividad', 'actividades')} por confirmar. ¿La${p.falta > 1 ? 's' : ''} revisamos?`, `data-a="cierre" data-k="${k}"`);
  if (p.v !== null) { const v = comoVa(p); pon(1, 'pulso', v.m === null ? `Va al ${p.v} % de lo que tocaba hasta ahora.` : p.v - v.m >= 5 ? `Va al ${p.v} %: mejor que otros días a esta hora.` : v.m - p.v >= 5 ? `Va al ${p.v} %, algo menos que otros días. Con un bloque más se empareja.` : `Va al ${p.v} %, a su ritmo de siempre.`, preg('¿Qué tan productivo voy?')); }
  if (act && act.e - n > 20) pon(1, 'reloj', `Le quedan ${H(act.e - n)} de ${nomb(act)}.${act.e - act.s >= 100 && n - act.s >= 50 && ['proyectos', 'influ', 'trabajo'].includes(act.a) ? ' Una pausa de 5 minutos le vendría bien.' : ''}`);
  if (!act && falta >= 40 && falta < 1440) pon(2, 'reloj', `Tiene ${H(falta)} libres hasta ${nomb(sigue)}.${T3 ? ` Buen momento para "${T3.t}".` : ''}`, preg('¿Qué me recomiendas?'));
  if (T3 && n >= 600) pon(1, 'tres', `De sus prioridades falta "${T3.t}".`, preg('¿Qué me recomiendas?')); if (M1) pon(1, 'tres', `Un punto fácil: ${M1.t}.`);
  { const l = lectura(), f = l.ritmo ? Math.ceil(l.ritmo) - (d.leo || 0) : 0; if (S.yo.main?.libro && n >= 1020 && f > 0) pon(1, 'libro', `Le faltan ${cuantos(f, 'página', 'páginas')} para su lectura de hoy.`); }
  { const g = recoG(); if (g) pon(1, 'salud', g[0] + '.', preg(`¿Dónde me conviene entrenar el ${F(g[1], { day: 'numeric', month: 'long' })}?`)); }
  if (n >= 1140) { const m = plan(add(k, 1)).find(x => !x.f && x.s > 180), I = ideal(add(k, 1)); if (m) pon(1, 'luna', `Mañana empieza a las ${T(m.s)} con ${nomb(m)}.${vaEnt(add(k, 1)) ? ' Deje lista la ropa del gimnasio.' : ''}`); if (I) pon(n >= 1230 ? 3 : 1, 'luna', `Para dormir bien, acuéstese a las ${T((I.a + 1440) % 1440)}.`); }
  const fijas = O.filter(x => x[0] >= 3).sort((a, b) => b[0] - a[0]).slice(0, 1), R = O.filter(x => x[0] < 3).flatMap(x => Array(x[0]).fill(x)), t = Math.floor(n / 10), dos = R.length ? [R[t * 7 % R.length]] : []; if (R.length && !fijas.length) { const o = [...new Set(R)].filter(x => x !== dos[0]); if (o.length) dos.push(o[t * 5 % o.length]); }
  return [...fijas, ...dos];
}
