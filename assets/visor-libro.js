/* Visor local del libro — Física 1
   Abre el PDF que elige el estudiante, SOLO en su navegador (PDF.js). Nada del libro se sube ni se publica:
   la página guarda únicamente números de página, rectángulos (en fracciones de página) y huellas (hash) de
   algunas líneas para reconocer la página y alinear los resaltados en cualquier copia de la misma edición. */
(function () {
  'use strict';
  const D = window.LIBRO_LECCION; if (!D) return;
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const raiz = document.getElementById('libro-visor'); if (!raiz) return;
  const $ = (s, el) => (el || raiz).querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = s => esc(s).replace(/_\{([^}]+)\}|_([A-Za-z0-9]+)/g, (m, a, b) => '<sub>' + (a || b) + '</sub>');   // I_cm → I con subíndice
  const FR = D.frags;
  const usaPicker = !!window.showOpenFilePicker && location.protocol === 'https:';
  const caps = [...new Set(FR.map(f => f.cap))];

  // ---------- interfaz ----------
  raiz.innerHTML = `
<details class="lv">
  <summary><span>📖 ¿Dónde está esto en el libro?</span><span class="lv-flecha" aria-hidden="true">▾</span></summary>
  <div class="lv-cuerpo">
    <p class="lv-fuente">Fuente principal: <b>${esc(D.libro)}</b>${FR.some(f => f.libro !== D.libro) ? `<br>Complemento (solo donde el Sears–Zemansky no lo trata): <b>${esc(FR.find(f => f.libro !== D.libro).libro)}</b>` : ''}</p>
    <p class="lv-caps">${caps.map(esc).join(' · ')}</p>
    <ol class="lv-lista">${FR.map((f, k) => `
      <li data-k="${k}">
        <div class="lv-cab"><span class="lv-num">${k + 1}</span><span class="lv-tit">${txt(f.t)}</span><span class="lv-tipo">${esc(f.tipo)}</span>${f.libro !== D.libro ? '<span class="lv-tipo lv-gian">Giancoli</span>' : ''}</div>
        <div class="lv-meta">Sección ${esc(f.sec)} · <b>página ${f.P}</b>${f.pasos ? ` · en esta lección: paso${/[–,]/.test(f.pasos) ? 's' : ''} ${esc(f.pasos)}` : ''}</div>
        <p class="lv-por">${txt(f.por)}</p>
        <div class="lv-acc"><button type="button" class="lv-ver">Ver en el libro</button><span class="lv-donde"></span></div>
      </li>`).join('')}
    </ol>
    <div class="lv-carga">
      <p class="lv-estado">Para ver los fragmentos, elegí tu PDF del libro (14.ª edición): el capítulo suelto o el libro completo. Podés elegir varios.</p>
      <div class="lv-botones"><button type="button" class="lv-elegir">Elegir PDF del libro…</button><label class="lv-nativo" hidden>Elegir PDF del libro…<input type="file" accept="application/pdf,.pdf" multiple></label><button type="button" class="lv-reabrir" hidden></button></div>
      <p class="lv-soltar">También podés arrastrar el PDF hasta este recuadro.</p>
      <p class="lv-priv">🔒 El PDF se abre solo en tu dispositivo: no se sube a ningún servidor ni se guarda una copia. La página solo recuerda <i>cuál</i> archivo elegiste, para no pedírtelo cada vez (si tu navegador lo permite).</p>
    </div>
    <div class="lv-visor" hidden>
      <div class="lv-barra">
        <span class="lv-grupo"><button type="button" class="lv-fant" aria-label="Fragmento anterior">◀</button><span class="lv-finfo"></span><button type="button" class="lv-fsig" aria-label="Fragmento siguiente">▶</button></span>
        <span class="lv-grupo"><button type="button" class="lv-pant" aria-label="Página anterior">‹ pág</button><span class="lv-pinfo"></span><button type="button" class="lv-psig" aria-label="Página siguiente">pág ›</button></span>
        <span class="lv-grupo"><button type="button" class="lv-zmenos" aria-label="Alejar">−</button><span class="lv-zinfo">100%</span><button type="button" class="lv-zmas" aria-label="Acercar">+</button><button type="button" class="lv-ajustar">Ajustar</button><button type="button" class="lv-full" aria-label="Pantalla completa">⛶</button></span>
      </div>
      <p class="lv-aviso" hidden></p>
      <div class="lv-scroll"><div class="lv-hoja"><canvas></canvas><div class="lv-capa"></div></div></div>
    </div>
  </div>
</details>`;
  const det = $('details'), lista = $('.lv-lista'), estado = $('.lv-estado'), input = $('input[type=file]');
  const visor = $('.lv-visor'), scroll = $('.lv-scroll'), hoja = $('.lv-hoja'), canvas = $('canvas'), capa = $('.lv-capa'), aviso = $('.lv-aviso');

  // ---------- PDF.js (se carga recién al abrir el desplegable) ----------
  let pdfjsListo = null;
  function cargarPdfjs() {
    if (pdfjsListo) return pdfjsListo;
    pdfjsListo = new Promise((ok, mal) => {
      const s = document.createElement('script'); s.src = PDFJS + 'pdf.min.js';
      s.onload = async () => {
        const lib = window.pdfjsLib;
        if (location.protocol === 'file:') {   // abierto desde el disco: el lector trabaja en la página misma
          const w = document.createElement('script'); w.src = PDFJS + 'pdf.worker.min.js';
          w.onload = () => { lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; ok(lib); };
          w.onerror = () => mal(new Error('No se pudo cargar el lector de PDF (revisá la conexión a internet).'));
          document.head.appendChild(w); return;
        }
        try {   // el «worker» se arma desde un Blob local para que funcione aunque venga de otro dominio
          const code = await (await fetch(PDFJS + 'pdf.worker.min.js')).text();
          lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
          ok(lib);
        } catch (e) { mal(new Error('No se pudo cargar el lector de PDF (revisá la conexión a internet).')); }
      };
      s.onerror = () => mal(new Error('No se pudo cargar el lector de PDF (revisá la conexión a internet).'));
      document.head.appendChild(s);
    });
    return pdfjsListo;
  }

  // ---------- huellas: misma normalización y hash que al preparar los datos ----------
  const norm = s => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function fnv(t) { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(t)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }

  const docs = [];            // {nombre, pdf, cache: Map(i -> huellas), off: null}
  const ubic = {};            // P -> {d, i, pares}
  async function huellas(d, i) {
    if (d.cache.has(i)) return d.cache.get(i);
    const pg = await d.pdf.getPage(i + 1), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
    const m = new Map();
    for (const it of tc.items) {
      const n = norm(it.str || ''); if (n.length < 16) continue;
      const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
      const h = fnv(n.slice(0, 16)); if (!m.has(h)) m.set(h, [x / vp.width, y / vp.height]);
    }
    d.cache.set(i, m); return m;
  }
  function puntaje(m, K) {
    const fir = D.paginas[K] || []; const pares = [];
    for (const [h, fx, fy] of fir) if (m.has(h)) pares.push([fx, fy, ...m.get(h)]);
    return pares;
  }
  async function ubicar(f) {
    const K = f.k, P = f.P;
    if (ubic[K]) return ubic[K];
    const necesita = Math.min(3, Math.max(2, Math.floor((D.paginas[K] || []).length / 3)));
    for (const d of docs) {
      const n = d.pdf.numPages, vistos = new Set(), orden = [];
      const agrega = i => { if (i >= 0 && i < n && !vistos.has(i)) { vistos.add(i); orden.push(i); } };
      if (d.off && d.off[K[0] === 'G' ? 'G' : 'S'] !== undefined) agrega(P + d.off[K[0] === 'G' ? 'G' : 'S']);
      [273, 303, 339, 248].forEach(o => agrega(P - o));
      for (let k = -12; k <= 90; k++) agrega(P - 1 + k);
      for (let i = 0; i < n; i++) agrega(i);
      for (const i of orden) {
        const pares = puntaje(await huellas(d, i), K);
        if (pares.length >= necesita) { d.off = d.off || {}; d.off[K[0] === 'G' ? 'G' : 'S'] = i - P; return (ubic[K] = { d, i, pares }); }
      }
    }
    return null;
  }
  // ajuste lineal (x' = a x + b, y' = c y + e) a partir de las líneas reconocidas
  function ajuste(pares) {
    const fit = (u, v) => {
      const n = u.length, mu = u.reduce((a, b) => a + b) / n, mv = v.reduce((a, b) => a + b) / n;
      let sxx = 0, sxy = 0; for (let k = 0; k < n; k++) { sxx += (u[k] - mu) ** 2; sxy += (u[k] - mu) * (v[k] - mv); }
      const a = sxx > 1e-4 ? sxy / sxx : 1; return (a > 0.6 && a < 1.6) ? [a, mv - a * mu] : [1, mv - mu];
    };
    if (!pares || pares.length < 2) return { ax: 1, bx: 0, ay: 1, by: 0 };
    const [ax, bx] = fit(pares.map(p => p[0]), pares.map(p => p[2])), [ay, by] = fit(pares.map(p => p[1]), pares.map(p => p[3]));
    return { ax, bx, ay, by };
  }

  // ---------- cargar archivos ----------
  async function abrirArchivos(files) {
    estado.textContent = 'Preparando el lector de PDF…';
    const espera = setTimeout(() => { if (/^Preparando/.test(estado.textContent)) estado.textContent = 'El lector de PDF está tardando en cargar: revisá la conexión a internet (solo se descarga el lector; tu PDF no se sube).'; }, 12000);
    let lib; try { lib = await cargarPdfjs(); } finally { clearTimeout(espera); }
    for (const f of files) {
      if (docs.some(d => d.nombre === f.name && d.tam === f.size)) continue;
      estado.textContent = `Abriendo «${f.name}»…`;
      const buf = await f.arrayBuffer();
      const pdf = await lib.getDocument({ data: buf }).promise;
      docs.push({ nombre: f.name, tam: f.size, pdf, cache: new Map(), off: null });
    }
    for (const k in ubic) delete ubic[k];
    await localizarTodo();
  }
  async function localizarTodo() {
    estado.textContent = 'Buscando las páginas en tu PDF…';
    let ok = 0;
    for (const [k, f] of FR.entries()) {
      const u = await ubicar(f), li = lista.children[k], sp = $('.lv-donde', li);
      li.classList.toggle('lv-ok', !!u); li.classList.toggle('lv-no', !u);
      sp.textContent = u ? `✓ página ${u.i + 1} de «${u.d.nombre}»` : `No está en los PDF elegidos`;
      if (u) ok++;
    }
    const nom = docs.map(d => '«' + d.nombre + '»').join(', ');
    estado.textContent = ok === FR.length ? `Listo: encontré los ${ok} fragmentos en ${nom}.`
      : ok ? `Encontré ${ok} de ${FR.length} fragmentos en ${nom}. Para los demás (marcados abajo), elegí también el PDF que falta: ${[...new Set(FR.filter((f, k) => !lista.children[k].classList.contains('lv-ok')).map(f => f.libro !== D.libro ? 'Giancoli, capítulo 10' : 'Sears–Zemansky, ' + f.cap.split(':')[0].toLowerCase()))].join('; ')}.`
        : `No encontré estas páginas en ${nom}. El visor está preparado para la 14.ª edición del Sears–Zemansky (y la 4.ª del Giancoli): elegí ${[...new Set(FR.map(f => (f.libro !== D.libro ? 'el capítulo 10 del Giancoli' : 'el capítulo ' + f.cap.match(/\d+/)[0])))].join(' o ')}, o el libro completo.`;
    if (ok && visor.hidden) mostrar(FR.findIndex((f, k) => lista.children[k].classList.contains('lv-ok')));
  }

  // recordar el archivo elegido (solo el "permiso" del archivo, nunca su contenido)
  const IDB = 'fisica1-libro', ST = 'archivos';
  function idb() { return new Promise((ok, mal) => { const r = indexedDB.open(IDB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); }); }
  async function guardarHandles(hs) { try { const db = await idb(); const tx = db.transaction(ST, 'readwrite'); hs.forEach(h => tx.objectStore(ST).put(h, h.name)); } catch (e) { } }
  async function leerHandles() { try { const db = await idb(); return await new Promise(ok => { const r = db.transaction(ST).objectStore(ST).getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); } catch (e) { return []; } }
  let pendientes = [];
  async function restaurar() {
    if (!usaPicker) return;
    const hs = await leerHandles(); if (!hs.length) return;
    const listos = [];
    for (const h of hs) { try { if ((await h.queryPermission({ mode: 'read' })) === 'granted') listos.push(await h.getFile()); else pendientes.push(h); } catch (e) { } }
    if (pendientes.length) { const b = $('.lv-reabrir'); b.hidden = false; b.textContent = 'Volver a abrir ' + pendientes.map(h => '«' + h.name + '»').join(', '); }
    if (listos.length) await abrirArchivos(listos);
  }
  $('.lv-reabrir').addEventListener('click', async () => {
    const fs = [];
    for (const h of pendientes) { try { if ((await h.requestPermission({ mode: 'read' })) === 'granted') fs.push(await h.getFile()); } catch (e) { } }
    pendientes = []; $('.lv-reabrir').hidden = true; if (fs.length) abrirArchivos(fs).catch(err);
  });
  // En la web (https) se usa el selector que permite recordar el archivo; abierto como archivo local, o si el
  // navegador no lo tiene, un selector común (que siempre funciona).
  if (!usaPicker) { $('.lv-elegir').hidden = true; $('.lv-nativo').hidden = false; }
  $('.lv-elegir').addEventListener('click', async () => {
    try {
      const hs = await window.showOpenFilePicker({ multiple: true, types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }] });
      guardarHandles(hs); abrirArchivos(await Promise.all(hs.map(h => h.getFile()))).catch(err);
    } catch (e) {
      if (e.name !== 'AbortError') { $('.lv-elegir').hidden = true; $('.lv-nativo').hidden = false; estado.textContent = 'Tu navegador no dejó abrir el selector: usá el botón «Elegir PDF del libro…» de nuevo.'; }
    }
  });
  const zona = $('.lv-carga');
  ['dragenter', 'dragover'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add('lv-encima'); }));
  ['dragleave', 'drop'].forEach(ev => zona.addEventListener(ev, () => zona.classList.remove('lv-encima')));
  zona.addEventListener('drop', e => { e.preventDefault(); const fs = [...e.dataTransfer.files].filter(f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf'); if (fs.length) abrirArchivos(fs).catch(err); else estado.textContent = 'Eso no parece un PDF.'; });
  input.addEventListener('change', () => { if (input.files.length) abrirArchivos([...input.files]).catch(err); input.value = ''; });
  function err(e) { estado.textContent = 'No se pudo abrir el PDF: ' + (e && e.message || e); }

  // ---------- visor ----------
  let fAct = -1, docAct = null, idxAct = 0, zoom = window.innerWidth < 640 ? 2.2 : 1, ajusteAct = null, render = null;
  async function mostrar(k) {
    if (k < 0) return;
    fAct = k; const f = FR[k], u = await ubicar(f);
    [...lista.children].forEach((li, j) => li.classList.toggle('lv-act', j === k));
    visor.hidden = false;
    if (!u) { aviso.hidden = false; aviso.textContent = `No encontré la página ${f.P} en tus PDF. Buscá en el libro: ${f.sec}, página ${f.P} — ${f.t}.`; return; }
    aviso.hidden = true; docAct = u.d; idxAct = u.i; ajusteAct = ajuste(u.pares);
    await dibujar(true);
  }
  function fragsDePagina() { return FR.map((f, k) => [f, k]).filter(([f]) => ubic[f.k] && ubic[f.k].d === docAct && ubic[f.k].i === idxAct); }
  async function dibujar(irAlResaltado) {
    if (!docAct) return;
    const pg = await docAct.pdf.getPage(idxAct + 1), vp1 = pg.getViewport({ scale: 1 });
    const ancho = Math.max(280, scroll.clientWidth - 2) * zoom, esc1 = ancho / vp1.width, dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const vp = pg.getViewport({ scale: esc1 * dpr });
    canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
    hoja.style.width = (vp.width / dpr) + 'px'; hoja.style.height = (vp.height / dpr) + 'px';
    if (render) { try { render.cancel(); } catch (e) { } }
    render = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp });
    try { await render.promise; } catch (e) { if (e && e.name === 'RenderingCancelledException') return; }
    // resaltados del fragmento activo (y, más tenues, los otros fragmentos de la misma página)
    const pf = fragsDePagina(); const A = ajusteAct || { ax: 1, bx: 0, ay: 1, by: 0 };
    let primero = null, izq = null;
    capa.innerHTML = pf.map(([f, k]) => f.hl.map(h => h.r.map(r => {
      const x0 = A.ax * r[0] + A.bx, y0 = A.ay * r[1] + A.by, x1 = A.ax * r[2] + A.bx, y1 = A.ay * r[3] + A.by;
      if (k === fAct && (primero === null || y0 < primero)) primero = y0;
      if (k === fAct && (izq === null || x0 < izq)) izq = x0;
      return `<div class="lv-r lv-${h.k === 'texto' ? 't' : 'c'}${k === fAct ? '' : ' lv-otro'}" style="left:${(x0 * 100).toFixed(3)}%;top:${(y0 * 100).toFixed(3)}%;width:${((x1 - x0) * 100).toFixed(3)}%;height:${((y1 - y0) * 100).toFixed(3)}%" title="${esc(f.t)}"></div>`;
    }).join('')).join('')).join('');
    const f = FR[fAct], esta = pf.some(([, k]) => k === fAct);
    $('.lv-finfo').textContent = `Fragmento ${fAct + 1} de ${FR.length}`;
    $('.lv-pinfo').textContent = `pág. ${idxAct + 1} de ${docAct.pdf.numPages}` + (esta ? ` (impresa ${f.P})` : '');
    $('.lv-zinfo').textContent = Math.round(zoom * 100) + '%';
    if (irAlResaltado && primero !== null) scroll.scrollTo({ top: Math.max(0, primero * hoja.offsetHeight - 40), left: Math.max(0, izq * hoja.offsetWidth - 16), behavior: 'smooth' });
  }
  lista.addEventListener('click', e => { const b = e.target.closest('.lv-ver'); if (!b) return; const k = +b.closest('li').dataset.k;
    if (!docs.length) { estado.textContent = 'Primero elegí tu PDF del libro (abajo).'; (usaPicker ? $('.lv-elegir') : $('.lv-nativo input')).focus(); return; } mostrar(k).then(() => visor.scrollIntoView({ behavior: 'smooth', block: 'start' })); });
  $('.lv-fant').addEventListener('click', () => mostrar((fAct - 1 + FR.length) % FR.length));
  $('.lv-fsig').addEventListener('click', () => mostrar((fAct + 1) % FR.length));
  $('.lv-pant').addEventListener('click', () => { if (docAct && idxAct > 0) { idxAct--; dibujar(false); scroll.scrollTo(0, 0); } });
  $('.lv-psig').addEventListener('click', () => { if (docAct && idxAct < docAct.pdf.numPages - 1) { idxAct++; dibujar(false); scroll.scrollTo(0, 0); } });
  const zoomA = z => { const rel = scroll.scrollTop / Math.max(1, hoja.offsetHeight); zoom = Math.min(4, Math.max(0.5, z)); dibujar(false).then(() => scroll.scrollTop = rel * hoja.offsetHeight); };
  $('.lv-zmas').addEventListener('click', () => zoomA(zoom * 1.25));
  $('.lv-zmenos').addEventListener('click', () => zoomA(zoom / 1.25));
  $('.lv-ajustar').addEventListener('click', () => zoomA(1));
  scroll.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); zoomA(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); } }, { passive: false });
  $('.lv-full').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (visor.requestFullscreen) visor.requestFullscreen(); else visor.classList.toggle('lv-casi'); });
  document.addEventListener('fullscreenchange', () => setTimeout(() => dibujar(false), 120));
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!visor.hidden) dibujar(false); }, 200); });

  det.addEventListener('toggle', () => { if (det.open && !docs.length) { cargarPdfjs().catch(() => { }); restaurar().catch(() => { }); } });
})();
