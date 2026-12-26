// La voz de Jarvis: un modelo neuronal (Piper) que corre en este equipo. No usa internet, cuentas, claves ni tokens.
// Corre aparte de la página (Worker) para no trabar la pantalla. Primero, texto a sonidos: el español se lee casi como se escribe.
const UNI = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
const enLetras = n => n < 30 ? UNI[n] : n < 100 ? DEC[n / 10 | 0] + (n % 10 ? ' y ' + UNI[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? CEN[n / 100 | 0] + (n % 100 ? ' ' + enLetras(n % 100) : '') : n < 1e6 ? (n < 2000 ? '' : corto(enLetras(n / 1000 | 0)) + ' ') + 'mil' + (n % 1000 ? ' ' + enLetras(n % 1000) : '') : String(n).split('').map(c => UNI[c]).join(' ');
const corto = t => t.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un'); // "veintiún días", "treinta y un minutos"
const femenino = /^(actividad|hora|pagina|página|semana|noche|sesion|sesión|cosa|tarea|prioridad|persona|vez|veces)/;
const numeros = t => t.replace(/(\d+)\s*%/g, '$1 por ciento').replace(/(\d+)[.,](\d+)/g, (_, a, b) => a + ' punto ' + b).replace(/\b(\d+)\b(\s+([a-záéíóúñ]+))?/gi, (_, n, s = '', p = '') => { const l = enLetras(+n); return (p && !/^(y|de|del|o|en|por|a|punto)$/i.test(p) ? femenino.test(p) ? l.replace(/uno$/, 'una').replace(/cientos/, 'cientas') : corto(l) : l) + s; });
// Palabras de otros idiomas y siglas, escritas como suenan.
const SUENA = { jarvis: 'yárvis', claude: 'clod', excel: 'éksel', outlook: 'áutluk', word: 'uórd', chrome: 'cróum', google: 'gúguel', youtube: 'yutúb', teams: 'tims', whatsapp: 'uátsap', autocad: 'autocád', online: 'onláin', office: 'ófis', smart: 'esmárt', center: 'cénter', home: 'jóum', email: 'iméil', influencer: 'influénser', chatgpt: 'chat ye pe té', excels: 'éksels', cad: 'cád', pc: 'pe cé', ok: 'okéi', tv: 'te vé', whisky: 'uíski', schrödinger: 'esrodínguer', schrodinger: 'esrodínguer', heisenberg: 'jáisenberg', newton: 'niúton', newtons: 'niútons', na: 'ná', mg: 'eme jé', muy: 'múi' };
const LETRA = { b: 'be', c: 'cé', d: 'dé', f: 'éfe', g: 'jé', h: 'áche', j: 'jóta', k: 'ká', l: 'éle', m: 'éme', n: 'éne', ñ: 'éñe', p: 'pé', q: 'cú', r: 'érre', s: 'ése', t: 'té', v: 'úve', w: 'dóble úve', x: 'équis', z: 'zéta' };
// Palabras que en la frase se dicen sin fuerza.
const DEBIL = new Set('el la los las de del a al en con por para que y o e u su sus mi mis tu se le les lo me nos si como pero sin ni un una'.split(' ')), V = 'aeiouáéíóúü', FU = 'aeoáéóíú';
// Una palabra: sus sonidos y el lugar del acento.
function suena(p) {
  const S = []; let i = 0; const n = p.length, v = c => c && V.includes(c), ei = c => c && 'eiéí'.includes(c); // S: [sonido, vocal, con tilde]
  while (i < n) {
    const c = p[i], d = p[i + 1], pon = (s, k = 1) => { S.push([s]); i += k; };
    if (v(c)) { const t = 'áéíóú'.indexOf(c), b = t >= 0 ? 'aeiou'[t] : c === 'ü' ? 'u' : c; S.push([b, 1, t >= 0]); i++; continue; }
    if (c === 'c') { if (d === 'h') pon('tʃ', 2); else if (ei(d)) pon('s'); else pon('k', d === 'c' && !ei(p[i + 2]) || d === 'k' ? 2 : 1); }
    else if (c === 'q') pon('k', d === 'u' && ei(p[i + 2]) ? 2 : 1);
    else if (c === 'g') { if (d === 'u' && ei(p[i + 2])) pon('G', 2); else pon(ei(d) ? 'x' : 'G'); }
    else if (c === 'h') { if (d === 'u' && v(p[i + 2])) { S.push(['w']); i += 2; } else if (d === 'i' && v(p[i + 2])) { S.push(['j']); i += 2; } else i++; }
    else if (c === 'l') pon(d === 'l' ? 'ʝ' : 'l', d === 'l' ? 2 : 1);
    else if (c === 'r') { const f = d === 'r'; pon(f || !i || 'nls'.includes(p[i - 1]) ? 'r' : 'ɾ', f ? 2 : 1); }
    else if (c === 'y') { if (v(d)) pon('ʝ'); else { S.push(['i', 1, false, 1]); i++; } }
    else if (c === 'x') { if (i) S.push(['k']); pon('s', d === 'c' && ei(p[i + 2]) ? 2 : 1); }
    else if (c === 'p' && !i && 'sn'.includes(d)) i++;
    else if (c === 's' && !i && d && !v(d)) { S.push(['e', 1, false], ['s']); i++; }
    else pon({ b: 'B', v: 'B', d: 'D', z: 's', ñ: 'ɲ', j: 'x', w: 'w', ç: 's' }[c] || c, d === c ? 2 : 1);
  }
  // Diptongos: la i y la u sin tilde se apoyan en la vocal vecina.
  for (let k = 0; k < S.length; k++) { const s = S[k], a = S[k - 1], b = S[k + 1]; if (!s[1] || s[2] || !'iu'.includes(s[0])) continue; if (b?.[1] && b[0] !== s[0] && !(a?.[1] && a[0] !== 'j' && a[0] !== 'w' && 0)) { S[k] = [s[0] === 'i' ? 'j' : 'w']; } else if (a?.[1] && !(a[2] && 'iu'.includes(a[0])) && !a[4]) S[k] = [s[0] === 'i' ? 'ɪ' : 'ʊ', 0, 0, 0, 1]; }
  const N = S.map((s, k) => s[1] ? k : -1).filter(k => k >= 0); let ac = N.findIndex(k => S[k][2]);
  if (ac < 0) ac = Math.max(0, N.length - (/[aeiouns]$/.test(p) || !/[a-z]/.test(p.at(-1)) ? 2 : 1));
  return { S: S.map(s => s[0]), N, ac };
}
// Un tramo entre signos de puntuación. La b, la d y la g suenan suaves entre vocales, también de una palabra a otra.
function sonidos(tramo) {
  const P = []; for (let w of tramo.toLowerCase().normalize('NFC').replace(/[àâä]/g, 'a').replace(/[èêë]/g, 'e').replace(/ö/g, 'o').replace(/[^a-zñáéíóúü\s]/g, ' ').split(/\s+/).filter(Boolean)) P.push(...(SUENA[w] || (w.length > 1 && !/[aeiouáéíóúüy]/.test(w) ? w.split('').map(c => LETRA[c] || c).join(' ') : LETRA[w] || w)).split(' '));
  const L = P.map(p => ({ p, ...suena(p) })); let o = '', antes = '';
  L.forEach((w, q) => {
    const debil = DEBIL.has(w.p) || w.p === 'y'; if (q) o += ' ';
    if (w.p === 'y') { o += 'i'; antes = 'i'; return; }
    w.S.forEach((s, k) => {
      const m = w.N.indexOf(k), sig = w.S[k + 1] || L[q + 1]?.S[0] || '';
      if (s === 'B') s = !antes || 'mn'.includes(antes) ? 'b' : 'β'; else if (s === 'D') s = !antes || 'mnl'.includes(antes) ? 'd' : 'ð'; else if (s === 'G') s = !antes || 'nŋ'.includes(antes) ? 'ɡ' : 'ɣ';
      if (s === 'n') s = 'Bbpm'.includes(sig || '-') ? 'm' : 'kG'.includes(sig || '-') ? 'ŋ' : 'n';
      if (m >= 0 && !debil) o += m === w.ac ? 'ˈ' : m <= w.ac - 2 && m % 2 === 0 ? 'ˌ' : '';
      o += s; antes = s;
    });
  });
  return o;
}
// La frase completa, con su puntuación, en números para el modelo.
function aSonidos(t) { return (numeros(t).replace(/[«»"“”()]/g, '').replace(/…|\.{2,}/g, ',').replace(/[—–]/g, ',').match(/[^.,:;?!¿¡]+|[.,:;?!¿¡]/g) || []).map(x => /[a-zñáéíóúü]/i.test(x) ? sonidos(x) : x.trim()).reduce((o, x) => o + (o && /^[\wˈˌβðɣɡŋɾʝɲ¿¡]/.test(x) && !/[¿¡]$/.test(o) ? ' ' : '') + x, ''); }
function aNumeros(t, M) { const o = [1]; for (const c of aSonidos(t)) if (M[c]) o.push(0, ...M[c]); return [...o, 0, 2]; }

if (typeof importScripts === 'function') {
  let ses = null, C = null; const T = f => new URL('voz/' + f, self.location.href).href;
  // El modelo se guarda en el equipo: se descarga una sola vez.
  async function trae(f, hecho) {
    const u = T(f); let c = null, r = null; try { c = await caches.open('jarvis-voz-1'); r = await c.match(u); } catch { /* sin almacén, se descarga cada vez */ }
    if (r) { const b = await r.arrayBuffer(); hecho(b.byteLength); return b; }
    r = await fetch(u); if (!r.ok) throw Error(f + ' ' + r.status);
    const L = r.body.getReader(), P = []; let n = 0; for (;;) { const { done, value } = await L.read(); if (done) break; P.push(value); n += value.length; hecho(n); }
    const b = await new Blob(P).arrayBuffer(); try { await c?.put(u, new Response(b.slice(0))); } catch { /* sin espacio: sigue igual */ } return b;
  }
  self.onmessage = async ({ data: d }) => {
    try {
      if (d.carga) {
        const N = {}, va = f => n => { N[f] = n; postMessage({ va: Math.min(99, Math.round((Object.values(N).reduce((a, b) => a + b, 0)) / 334300)) }); };
        const [w, m, c] = await Promise.all([trae('ort.wasm', va('w')), trae('jarvis.onnx', va('m')), fetch(T('jarvis.json')).then(r => r.json())]);
        importScripts(T('ort.wasm.min.js')); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w; ort.env.wasm.wasmPaths = { mjs: T('ort-modulo.js') }; C = c;
        ses = await ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); postMessage({ lista: true, hz: C.audio.sample_rate });
      } else if (d.t) {
        const I = aNumeros(d.t, C.phoneme_id_map), n = BigInt64Array.from(I, BigInt), r = await ses.run({ input: new ort.Tensor('int64', n, [1, I.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(I.length)), [1]), scales: new ort.Tensor('float32', Float32Array.of(d.ruido ?? .667, d.lento ?? 1, .8), [3]) });
        const x = Float32Array.from(r.output.data); postMessage({ id: d.id, x }, [x.buffer]);
      }
    } catch (e) { postMessage({ id: d.id, error: String(e?.message || e) }); }
  };
}
