// Clima de Lima y qué llevar según lo que toca ese día. Sin pronóstico, vale lo normal del mes, y se dice.
const NORMAL = [[26, 20, 13], [27, 21, 13], [26, 20, 12], [25, 18, 10], [22, 17, 7], [20, 16, 6], [19, 15, 6], [18, 15, 7], [19, 15, 9], [20, 16, 10], [22, 17, 11], [24, 18, 12]]; // máxima, mínima y radiación UV, aproximadas
const climaDe = k => {
  const r = S.yo.clima?.d?.[k]; if (r) return { ...r, real: true };
  const [max, min, uv] = NORMAL[+k.slice(5, 7) - 1]; return { max, min, uv, ll: 0, real: false };
};
// Temperatura a una hora: la del pronóstico, o una curva entre la mínima de las 6 y la máxima de las 13.
const gradosA = (c, m) => c.h?.[m / 60 | 0] ?? c.min + (c.max - c.min) * Math.max(0, Math.sin(Math.PI * (m / 60 - 6) / 14));
// Radiación UV en la escala mundial (OMS): desde qué índice, nombre, qué hacer.
const UV = [[0, 'Baja', 'puede salir sin protección'], [3, 'Moderada', 'use protector solar y lentes'], [6, 'Alta', 'use protector, gorra y busque sombra'], [8, 'Muy alta', 'evite el sol de 10:00 a 15:00'], [11, 'Extrema', 'evite el sol directo, porque la piel se quema en minutos']];
const verano = k => [12, 1, 2, 3].includes(+k.slice(5, 7)); // verano en Perú: de diciembre a marzo
const nivelUV = u => UV.findLastIndex(x => Math.round(u) >= x[0]);
// A una hora: la del pronóstico, o una curva con el máximo cerca de las 12 (el sol sale y se pone alrededor de las 6).
const uvA = (c, m) => { const h = m / 60; if (c.u) { const i = h | 0, a = c.u[i] ?? 0, b = c.u[i + 1] ?? a; return a + (b - a) * (h - i); } return c.uv * Math.max(0, Math.sin(Math.PI * (h - 6) / 12)) ** 2; };
// Horas del día con radiación alta (6 o más): [desde, hasta] o null.
const uvAlto = c => { const L = []; for (let m = 300; m <= 1140; m += 15) if (Math.round(uvA(c, m)) >= 6) L.push(m); return L.length ? [L[0], L.at(-1) + 15] : null; };
function consejoClima(k) {
  const c = climaDe(k), n = k === today() ? nowM() : 0, L = plan(k).filter(x => x.e > n), fuera = L.filter(x => x.a === 'ruta' || x.a === 'salida' || /(correr|caminar|parque|playa|bici)/.test(sig(x.t))), O = [], nom1 = x => x.t.trim();
  const moja = c.p && fuera.find(x => Math.max(...c.p.slice(x.s / 60 | 0, (x.e / 60 | 0) + 1)) >= 50), sol = c.uv >= 6 && fuera.find(x => x.s < 960 && x.e > 600), frio = fuera.find(x => gradosA(c, x.s) <= 17), suda = L.find(x => x.a === 'salud' && gradosA(c, x.s) >= 24);
  if (moja) O.push(`Puede llover a la hora de ${nom1(moja)} (${T(moja.s)}): lleva impermeable y sal 10 minutos antes.`);
  else if (c.ll >= 50) O.push('Puede llover: ten a mano un impermeable.');
  if (sol) O.push(`Sol fuerte a la hora de ${nom1(sol)} (${T(Math.max(sol.s, 600))}): lleva bloqueador y gorra.`);
  if (frio) O.push(`Lleva casaca: hará ${Math.round(gradosA(c, frio.s))}° al salir a las ${T(frio.s)}.`);
  if (suda) O.push(`Lleva más agua a ${nom1(suda)}: hará ${Math.round(gradosA(c, suda.s))}°.`);
  if (PRIV.trato?.sol && n < 1020 && k <= add(finTrat(), 1) && k >= PRIV.trato.desde) O.push(PRIV.trato.sol);
  if (!O.length) O.push(c.uv >= 11 && n < 960 ? 'Si sales entre 10 y 16 h, usa bloqueador: el sol quema rápido.' : c.max <= 19 ? 'Día fresco: una casaca ligera basta.' : c.max >= 27 ? 'Día caluroso: ropa ligera y agua.' : 'Día templado: ropa ligera está bien.');
  return O.slice(0, 2).join(' ');
}
// Respuesta de Open-Meteo, por horas, a { v, d: { día: { max, min, uv, ll, h, p } } }. Si no tiene la forma esperada, null.
function leeClima(t) {
  try {
    const o = (typeof t === 'string' ? JSON.parse(t) : t).hourly, d = {}, N = v => Number.isFinite(v) ? v : 0;
    o.time.forEach((x, i) => { const k = x.slice(0, 10), h = +x.slice(11, 13); if (!/^\d{4}-\d\d-\d\d$/.test(k) || !Number.isFinite(o.temperature_2m[i])) return; const z = d[k] ||= { h: [], p: [], u: [] }; z.h[h] = Math.round(o.temperature_2m[i] * 10) / 10; z.p[h] = N(o.precipitation_probability?.[i]); z.u[h] = N(o.uv_index?.[i]); });
    const r = {}; for (const k in d) if (d[k].h.filter(Number.isFinite).length === 24) r[k] = { max: Math.max(...d[k].h), min: Math.min(...d[k].h), uv: Math.max(...d[k].u), ll: Math.max(...d[k].p), h: d[k].h, p: d[k].p, u: d[k].u };
    return Object.keys(r).length ? { v: Date.now(), d: r } : null;
  } catch { return null; }
}
