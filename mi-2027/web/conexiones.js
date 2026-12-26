// Lo que la página lee de afuera: el calendario de Outlook y el uso de la computadora. Ninguno existe en la app de Android.

// ---------- Outlook ----------
const ZONA = 'SA Pacific Standard Time'; // Lima
function Outlook({ mcp, extras, leida, guardar, cambio }) {
  const MS = 'Microsoft 365', o = { fase: 'espera', n: 0, de: 0, msg: '', activo: false };
  const llamar = (t, x, c) => mcp.callTool(MS, t, x, c);
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const pon = x => { Object.assign(o, x); cambio(); };
  // Cada evento llega en su propio bloque de texto; el último dice cuántos hay en total.
  const partes = r => (r.content || []).filter(b => b.type === 'text').flatMap(b => { try { return [JSON.parse(b.text)].flat(); } catch { return []; } });
  async function pagina(k, cal, offset, repetir = true) {
    try {
      const L = partes(await llamar('outlook_calendar_search', { query: '*', afterDateTime: k + 'T00:00:00', beforeDateTime: add(k, 7) + 'T00:00:00', limit: 25, offset, order: 'oldest', ...(cal ? { calendarName: cal } : {}) }, { cache: false }));
      return { ev: L.filter(x => x.start && x.id), fin: L.find(x => 'totalResultCount' in x || 'nextOffset' in x) || {} };
    } catch (e) {
      if (!e?.retryable || !repetir) throw e;
      await espera((e.retryAfterMs || 4000) + Math.random() * 1000);
      return pagina(k, cal, offset, false);
    }
  }
  const hora = x => /^UTC$/i.test(x.timeZone) ? new Date(x.dateTime.slice(0, 19) + 'Z') : new Date(x.dateTime.slice(0, 19));
  function convertir(x, k) {
    const c = x.categories?.[0], b = { i: x.id, t: (x.subject || 'Sin título').trim(), ...(x.otro ? { w: true } : { c: c ? sig(c).replace(/^categoria /, '') : '' }) }, fin = add(k, 6);
    if (x.isAllDay) {
      const o = [], ult = add(x.end.dateTime.slice(0, 10), -1);
      for (let d = x.start.dateTime.slice(0, 10); d <= ult && d <= fin; d = add(d, 1)) if (d >= k) o.push({ ...b, k: d, all: true });
      return o;
    }
    const s = hora(x.start), e = hora(x.end), d = K(s), m = s.getHours() * 60 + s.getMinutes();
    if (d < k || d > fin) return [];
    return [{ ...b, k: d, s: m, e: Math.max(m + 5, Math.min(1439, m + Math.round((e - s) / 6e4))), ...(x.showAs === 'free' ? { f: true } : {}), ...(x.attendees?.length ? { g: true } : {}), ...(x.location ? { l: String(x.location).slice(0, 120) } : {}) }];
  }
  // Lee una semana completa. Si falta una parte, falla: nunca se guarda una semana a medias.
  async function semana(k) {
    const todo = new Map();
    for (const cal of ['', ...extras()]) {
      let a;
      try { a = await pagina(k, cal, 0); } catch (e) { // un segundo calendario que falla no detiene al principal
        if (!cal || e?.code !== 'tool_error') throw e;
        o.falta = cal; continue;
      }
      if (cal === o.falta) o.falta = '';
      const total = a.fin.totalResultCount ?? null, P = [a];
      if (total !== null) P.push(...await Promise.all([...Array(Math.max(0, Math.ceil(total / 25) - 1))].map((_, i) => pagina(k, cal, 25 * (i + 1)))));
      else for (let s = a.fin.nextOffset; s; ) { const b = await pagina(k, cal, s); P.push(b); s = b.fin.nextOffset; }
      const ev = P.flatMap(p => p.ev);
      if (total !== null && new Set(ev.map(x => x.id)).size < total) throw { code: 'incompleta', message: 'Outlook no entregó todos los eventos.' };
      ev.forEach(x => x.isCancelled || todo.has(x.id) || todo.set(x.id, cal ? { ...x, otro: true } : x));
    }
    guardar(k, { n: 3, v: Date.now(), ev: [...todo.values()].flatMap(x => convertir(x, k)).sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : (a.s || 0) - (b.s || 0)) });
  }
  const CAUSA = {
    needs_reauth: 'Tu conexión con Outlook venció. Vuelve a conectarla en Claude, Ajustes, Conectores.', server_not_connected: 'Microsoft 365 no está conectado en Claude. Conéctalo en Ajustes, Conectores.',
    not_in_manifest: 'La página no tiene permiso para leer Outlook.', approval_required: 'Falta tu permiso para leer Outlook.', consent_required: 'Falta tu permiso para leer Outlook.', rate_limited: 'Outlook pidió una pausa. Sigo en unos minutos.'
  };
  const causa = e => CAUSA[e?.code] || 'No pude leer Outlook. ' + (e?.message || '');
  // Las semanas cercanas se releen seguido; las lejanas, cada tres días.
  const vence = (k, hoy) => { const n = Math.abs(P(k) - P(hoy)) / 6048e5; return n < 1.5 ? 6e5 : n < 6 ? 216e5 : 2592e5; };
  o.pasada = async (primera, forzar) => {
    if (o.activo) return;
    const hoy = lunes(today()), hasta = today() < '2027-12-31' ? '2027-12-31' : add(hoy, 56), W = [primera, hoy];
    for (let k = add(hoy, -7); k <= hasta; k = add(k, 7)) W.push(k);
    const F = [...new Set(W)].filter(k => forzar && Math.abs(P(k) - P(hoy)) < 9e8 || Date.now() - (leida(k) || 0) > vence(k, hoy));
    if (!F.length) return pon({ fase: 'listo' });
    pon({ activo: true, fase: 'leyendo', n: 0, de: F.length, msg: '' });
    try { for (const k of F) { await semana(k); pon({ n: o.n + 1 }); await espera(400); } pon({ fase: 'listo' }); }
    catch (e) { pon({ fase: 'error', msg: causa(e) }); }
    finally { pon({ activo: false }); }
  };
  o.semana = semana;
  const cuando = (k, m) => ({ dateTime: k + 'T' + T(m) + ':00', timeZone: ZONA });
  o.cambiar = (id, x) => llamar('outlook_update_event', { eventId: id, start: cuando(x.k, x.s), end: cuando(x.k, x.e), ...(x.t ? { subject: x.t } : {}), ...(x.l !== undefined ? { location: x.l } : {}) });
  o.crear = async x => partes(await llamar('outlook_create_event', { subject: x.t.trim(), start: cuando(x.k, x.s), end: cuando(x.k, x.e), ...(x.f ? { showAs: 'free' } : {}), ...(x.l ? { location: x.l } : {}) })).find(r => r.id || r.eventId || r.event?.id);
  o.quitar = id => llamar('outlook_delete_event', { eventId: id });
  o.causa = causa;
  return o;
}

// ---------- Uso de la computadora ----------
// Solo en la app de escritorio de Claude y con permiso. Cada 20 s anota qué programa está al frente y si hubo teclado o ratón.
// No lee títulos de ventanas, textos ni teclas.
const SONDA = `$ErrorActionPreference='Stop'
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Mi27 {
  [StructLayout(LayoutKind.Sequential)] struct U { public uint n; public uint t; }
  [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref U u);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  public static uint Quieto() { U u = new U(); u.n = 8; GetLastInputInfo(ref u); return ((uint)Environment.TickCount - u.t) / 1000; }
  public static uint Frente() { uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return p; }
}
'@
while ($true) {
  $n = ''; try { $n = (Get-Process -Id ([Mi27]::Frente())).ProcessName } catch {}
  [Console]::Out.WriteLine('' + [Mi27]::Quieto() + '|' + $n); [Console]::Out.Flush(); Start-Sleep -Seconds 20
}`;
function Computadora({ desktop, leer, guardar, cambio }) {
  const o = { fase: 'no', msg: '' }, pon = x => { Object.assign(o, x); cambio(); };
  let equipo = 'a', cuenta = null, dia = '', ultimo = 0, resto = '', subio = 0;
  try { equipo = localStorage.getItem('equipo') || Math.random().toString(36).slice(2, 6); localStorage.setItem('equipo', equipo); } catch {}
  const subir = () => { if (cuenta && dia) { subio = Date.now(); guardar(dia + '_pc_' + equipo, structuredClone(cuenta)); } };
  o.muestra = (quieto, prog, ahora = Date.now()) => {
    const k = today(), b = nowM() / 15 | 0, m = Math.min(ahora - (ultimo || ahora - 20000), 60000) / 60000;
    ultimo = ahora;
    if (k !== dia) { subir(); dia = k; cuenta = structuredClone(leer(k + '_pc_' + equipo) || { on: {}, ap: {} }); }
    const mas = (x, c) => x[c] = Math.min(15, Math.round(((x[c] || 0) + m) * 100) / 100);
    mas(cuenta.on, b);
    if (quieto < 120 && prog) mas(cuenta.ap[b] ||= {}, prog.toLowerCase().replace(/[^\w -]/g, '').slice(0, 30));
    if (ahora - subio > 180000) subir();
  };
  o.empezar = async () => {
    if (o.fase === 'activa') return;
    if (await desktop.os.platform() !== 'win32') return pon({ fase: 'error', msg: 'Por ahora solo funciona en Windows.' });
    const p = desktop.childProcess.spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', SONDA]);
    p.stdout.on('data', c => {
      const L = (resto + c).split(/\r?\n/); resto = L.pop();
      for (const l of L) { const [q, n] = l.split('|'); if (n !== undefined && !isNaN(+q)) { o.muestra(+q, n); if (o.fase !== 'activa') pon({ fase: 'activa', msg: '' }); } }
    });
    p.on('error', e => pon({ fase: 'error', msg: 'No se pudo activar. ' + (e?.message || '') }));
    p.on('exit', () => { subir(); if (o.fase !== 'error') pon({ fase: 'error', msg: 'La detección se detuvo. Vuelve a activarla.' }); });
  };
  (async () => {
    if (!desktop?.fs) return pon({ fase: { available: 'instalar', installed: 'abrir' }[await desktop?.install?.state().catch(() => '')] || 'no' });
    const s = await desktop.permissions.state('full-access');
    if (s === 'granted') o.empezar(); else pon({ fase: s === 'prompt' ? 'permiso' : s === 'denied' ? 'negado' : 'no' });
  })().catch(e => pon({ fase: 'error', msg: e?.message || '' }));
  o.subir = subir;
  o.instalar = () => desktop.install[o.fase === 'abrir' ? 'open' : 'request']();
  o.permisos = () => desktop.permissions.manage();
  return o;
}
