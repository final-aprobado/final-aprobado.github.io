/* «Dónde está esto en el libro»: muestra las referencias del paso actual de la lección.
   - Va debajo de la lección: en la compu, para verlo hay que bajar con la ruedita.
   - Pinta la barra de pasos con dos colores: teoría que está en el libro, y ejemplos,
     ejercicios o explicaciones propias de la lección.
   Las descripciones pueden traer las fórmulas ya dibujadas (campos tH y porH). */
(function () {
  'use strict';
  const R = window.LIBRO_REFS, raiz = document.getElementById('libro-refs');
  if (!R || !raiz) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = s => esc(s).replace(/_\{([^}]+)\}|_([A-Za-z0-9]+)/g, (m, a, b) => '<sub>' + (a || b) + '</sub>');
  // "2–3, 7, 15" → {2,3,7,15}
  const pasosDe = p => { const s = new Set(); String(p).split(',').forEach(t => { const m = t.trim().match(/^(\d+)\s*[–-]\s*(\d+)$/); if (m) { for (let k = +m[1]; k <= +m[2]; k++) s.add(k); } else if (/^\d+$/.test(t.trim())) s.add(+t.trim()); }); return s; };
  R.forEach(r => { r._p = pasosDe(r.pasos); });
  // En el modo Teoría se muestran solo algunos pasos: se pasan los números viejos a los nuevos
  const MAPA = window.FAmodo && window.FAmodo.mapa;
  if (MAPA) R.forEach(r => { r._p = new Set([...r._p].filter(k => MAPA[k]).map(k => MAPA[k])); });

  // ---------- Tipo de cada paso: L = teoría del libro · P = ejemplo, ejercicio o explicación propia ----------
  let P = null; try { if (typeof PASOS !== 'undefined') P = PASOS; } catch (e) { }
  const plano = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent || ''; };
  const PRACT = /\bTP\b|ejercicio|ejemplo|problema|probalo|con números|aplicaci|pregunta/i;
  let tipos = typeof window.LIBRO_TIPOS === 'string' ? window.LIBRO_TIPOS : null;
  if (tipos && MAPA) tipos = [...tipos].filter((c, k) => MAPA[k + 1]).join('');
  if (!tipos && P) tipos = P.map((p, k) => (R.some(r => r._p.has(k + 1)) && !p.explora && !PRACT.test(plano(p.titulo))) ? 'L' : 'P').join('');
  const tipo = n => (tipos && tipos[n - 1]) || (R.some(r => r._p.has(n)) ? 'L' : 'P');

  const barra = document.getElementById('barra'), cont = document.getElementById('cont');
  function pintar() {
    if (!barra) return;
    [...barra.children].forEach((b, k) => {
      const t = tipo(k + 1);
      b.classList.toggle('lr-L', t === 'L'); b.classList.toggle('lr-P', t !== 'L');
      b.title = 'Paso ' + (k + 1) + (t === 'L' ? ' · teoría del libro' : ' · ejemplo o explicación propia');
    });
  }
  // Leyenda en el mismo renglón que «Paso N de M» (no agrega alto)
  if (cont && barra) {
    const ley = document.createElement('span'); ley.className = 'lr-leyenda'; ley.setAttribute('aria-hidden', 'true');
    ley.innerHTML = '<i class="lr-cL"></i>libro<i class="lr-cP"></i>ejemplo o propio';
    const card = cont.parentElement; card.classList.add('lr-card'); card.appendChild(ley);
    const ubicar = () => { ley.style.top = cont.offsetTop + 'px'; };
    ubicar(); addEventListener('resize', ubicar); addEventListener('load', ubicar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ubicar);
  }

  // ---------- El recuadro, debajo de la lección ----------
  raiz.innerHTML = `<details class="lr" open><summary><span>📖 Dónde está esto en el libro</span><span class="lr-tipo"></span><span class="lr-cuenta"></span><span class="lr-flecha" aria-hidden="true">▾</span></summary><div class="lr-cuerpo"></div></details>`;
  const cuerpo = raiz.querySelector('.lr-cuerpo'), cuenta = raiz.querySelector('.lr-cuenta'), etTipo = raiz.querySelector('.lr-tipo');
  const esExplorador = n => { if (P && P[n - 1]) return !!P[n - 1].explora;
    const t = document.getElementById('titulo'); return !!t && /probalo vos/i.test(t.textContent); };
  let ultimo = null;
  function actualizar() {
    pintar();
    const m = cont && cont.textContent.match(/Paso\s+(\d+)\s+de\s+(\d+)/); if (!m) return;
    const n = +m[1]; if (n === ultimo) return; ultimo = n;
    const aca = R.filter(r => r._p.has(n)), t = tipo(n);
    cuenta.textContent = 'paso ' + n;
    etTipo.className = 'lr-tipo ' + (t === 'L' ? 'lr-tL' : 'lr-tP');
    etTipo.textContent = t === 'L' ? 'teoría del libro' : 'ejemplo o propio';
    raiz.querySelector('.lr').classList.toggle('lr-esP', t !== 'L');
    if (!aca.length) {
      const tit = (document.getElementById('titulo') || {}).textContent || '';
      cuerpo.innerHTML = esExplorador(n)
        ? `<p class="lr-no"><b>Este paso no está en el libro.</b> Es un explorador interactivo para probar con tus propios valores lo que viste en la lección.</p>`
        : /\bTP\b/.test(tit)
        ? `<p class="lr-no"><b>Este paso no está en el libro.</b> Resuelve un ejercicio del trabajo práctico de la cátedra, con lo que se vio en los pasos anteriores.</p>`
        : `<p class="lr-no"><b>Este paso no está en el libro.</b> Es una forma didáctica de entender el tema, con un ejemplo cotidiano o una explicación propia de esta lección: no figura así en el Sears–Zemansky ni en el Giancoli.</p>`;
      return;
    }
    const fuentes = [...new Set(aca.map(r => r.libro + ', ' + esc(r.cap).replace(/^Capítulo/, 'capítulo')))];
    cuerpo.innerHTML = (t !== 'L' ? `<p class="lr-aviso">Este paso es un <b>ejemplo práctico</b>: el libro trae uno parecido, o la teoría que se usa para resolverlo.</p>` : '') +
      fuentes.map(f => `<p class="lr-fuente">${f}</p>`).join('') +
      `<ol class="lr-lista">${aca.map(r => `<li class="lr-nuevo"><span class="lr-pg">pág. ${r.P}</span><div><p class="lr-d"><mark>${r.tH || txt(r.t)}</mark>. ${r.porH || txt(r.por)}</p><p class="lr-ps">${esc(r.sec)}</p></div></li>`).join('')}</ol>` +
      `<p class="lr-nota">Lo resaltado es lo que conviene leer. Las páginas son las de la edición que está en el proyecto de la materia. El texto del libro no se reproduce acá porque tiene derechos de autor.</p>`;
  }
  actualizar();
  if (cont) new MutationObserver(actualizar).observe(cont, { childList: true, characterData: true, subtree: true });
})();
