/* Modo admin de Física 1. Las unidades ocultas están cifradas (AES-GCM); con la clave se descifran acá,
   en el navegador. La clave derivada se guarda solo en este dispositivo (localStorage). */
(function () {
  'use strict';
  const SAL = 'z/Og32BPjhVfmQaPsCAqGw==', ITER = 310000, VERIF = 'KMPluNkQ6gjWu7Vb83vhhP8jXwcIvrxAP29XLI8lx7Uv', LS = 'f1-admin';
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const enc = new TextEncoder(), dec = new TextDecoder();
  const guardada = () => { try { return localStorage.getItem(LS); } catch (e) { return null; } };
  async function importar(raw) { return crypto.subtle.importKey('raw', b64(raw), 'AES-GCM', false, ['decrypt']); }
  async function descifrar(key, s) { const d = b64(s.trim()); return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12))); }
  async function clave() { const r = guardada(); if (!r) return null; try { const k = await importar(r); await descifrar(k, VERIF); return k; } catch (e) { return null; } }
  async function entrar(pw) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(SAL), iterations: ITER, hash: 'SHA-256' }, base, 256);
    const raw = btoa(String.fromCharCode(...new Uint8Array(bits)));
    const k = await importar(raw);
    try { await descifrar(k, VERIF); } catch (e) { return false; }
    try { localStorage.setItem(LS, raw); } catch (e) { }
    return true;
  }
  function salir() { try { localStorage.removeItem(LS); } catch (e) { } location.reload(); }

  const CSS = `.adm-form{display:flex;flex-direction:column;gap:12px;max-width:380px;margin:40px auto;padding:22px;background:var(--panel);border:1px solid var(--line);border-radius:8px}
.adm-form h2{margin:0;font-family:var(--display);font-size:20px}.adm-form p{margin:0;color:var(--muted);font-size:15px}
.adm-form input{font:inherit;padding:9px 11px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--fg)}
.adm-form .fila{display:flex;gap:8px}.adm-form .fila input{flex:1;min-width:0}
.adm-form button,.adm-barra button{font:inherit;cursor:pointer;padding:8px 14px;border-radius:6px;border:1px solid var(--line);background:var(--fg);color:var(--bg)}
.adm-err{color:var(--mal)!important}
.adm-barra{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:50;display:flex;align-items:center;gap:10px;padding:6px 8px 6px 14px;border-radius:999px;background:var(--fg);color:var(--bg);font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.25)}
.adm-barra button{padding:4px 10px;border-radius:999px;background:transparent;color:var(--bg);border-color:currentColor;font-size:13px}
.tarj-oculta{border-style:dashed!important}.adm-et{font-size:11px;padding:1px 7px;border-radius:999px;border:1px solid currentColor;margin-left:6px;text-transform:none;letter-spacing:0}`;
  function estilo() { if (document.getElementById('adm-css')) return; const s = document.createElement('style'); s.id = 'adm-css'; s.textContent = CSS; document.head.appendChild(s); }
  function barra() { estilo(); if (document.querySelector('.adm-barra')) return;
    const b = document.createElement('div'); b.className = 'adm-barra'; b.innerHTML = '<span>🔓 Modo admin</span><button type="button">Salir</button>';
    b.querySelector('button').onclick = salir; document.body.appendChild(b); }
  function formulario(caja, alEntrar, texto) {
    estilo();
    caja.innerHTML = `<form class="adm-form"><h2>🔒 Modo admin</h2><p>${texto}</p><div class="fila"><input type="password" autocomplete="current-password" placeholder="Clave" aria-label="Clave"><button>Entrar</button></div><p class="adm-msg" hidden></p></form>`;
    const f = caja.querySelector('form'), inp = f.querySelector('input'), msg = f.querySelector('.adm-msg');
    inp.focus();
    f.onsubmit = async e => { e.preventDefault(); msg.hidden = false; msg.className = 'adm-msg'; msg.textContent = 'Comprobando…';
      if (await entrar(inp.value)) alEntrar(); else { msg.className = 'adm-msg adm-err'; msg.textContent = 'Clave incorrecta.'; inp.select(); } };
  }

  // Página cifrada (unidad oculta o una de sus lecciones)
  async function pagina() {
    const caja = document.getElementById('adm-caja'), datos = document.getElementById('cifrado').textContent;
    const abrir = async () => { const k = await clave(); if (!k) return false;
      const html = await descifrar(k, datos); const h = location.hash;
      document.open(); document.write(html); document.close();
      addEventListener('load', () => { barra(); if (h) { const el = document.getElementById(h.slice(1)); if (el) el.scrollIntoView(); } });
      setTimeout(barra, 300); return true; };
    if (!(await abrir())) formulario(caja, abrir, 'Esta página es privada. Ingresá la clave para verla.');
  }

  // Portada: agrega las tarjetas de las unidades ocultas
  async function portada() {
    const blob = document.getElementById('ocultas'); if (!blob) return;
    const mostrar = async () => { const k = await clave(); if (!k) return false;
      const t = document.createElement('template'); t.innerHTML = await descifrar(k, blob.textContent);
      t.content.querySelectorAll('a[data-n]').forEach(a => { const lugar = document.querySelector(`[data-oculta="${a.dataset.n}"]`); if (lugar) lugar.replaceWith(a); });
      const mats = document.getElementById('materias'); t.content.querySelectorAll('a[data-m]').forEach(a => { const h = a.getAttribute('href'), pr = document.querySelector(`[data-prox="${h}"]`); if (pr) pr.replaceWith(a); else if (mats && !document.querySelector(`a.tarj[href="${h}"]`)) mats.appendChild(a); });
      barra(); return true; };
    if (await mostrar()) return;
    const pedir = (forzar) => { if (forzar !== true && !/admin/i.test(location.hash + location.search)) return;
      if (document.getElementById('adm-caja')) return;
      const caja = document.createElement('div'); caja.id = 'adm-caja'; const w = document.querySelector('.wrap'); w.prepend(caja);
      formulario(caja, async () => { caja.remove(); await mostrar(); history.replaceState(null, '', location.pathname + '#inicio'); dispatchEvent(new HashChangeEvent('hashchange')); }, 'Ingresá la clave para ver también las materias y unidades ocultas.'); };
    addEventListener('hashchange', pedir); pedir();
    // atajo: tres clics seguidos sobre el pie de página («Física 1 · Rodrigo Vergara»)
    const pie = document.querySelector('footer'); if (pie) pie.addEventListener('click', e => { if (e.detail === 3) { pedir(true); scrollTo(0, 0); } });
  }

  window.F1A = { pagina };
  if (document.getElementById('ocultas')) (document.readyState === 'loading' ? addEventListener('DOMContentLoaded', portada) : portada());
})();
