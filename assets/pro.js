/* Final Aprobado · animaciones y ajustes comunes (se carga en todas las páginas públicas) */
(function () {
  'use strict';
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = document.documentElement, body = document.body;

  // ---------- Desplazamiento lento con duración propia (se nota, pero no aburre) ----------
  var curva = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function deslizar(caja, destino, ms) {
    var esVentana = !caja || caja === window;
    var desde = esVentana ? scrollY : caja.scrollTop, dist = destino - desde;
    if (quieto || Math.abs(dist) < 2) { esVentana ? scrollTo(0, destino) : (caja.scrollTop = destino); return; }
    ms = ms || Math.min(1100, 450 + Math.abs(dist) * 0.45);
    var t0 = null, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto'; if (!esVentana) caja.style.scrollBehavior = 'auto';
    (function paso(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / ms), y = desde + dist * curva(k);
      esVentana ? scrollTo(0, y) : (caja.scrollTop = y);
      if (k < 1) requestAnimationFrame(paso); else { html.style.scrollBehavior = prev; if (!esVentana) caja.style.scrollBehavior = ''; }
    })(performance.now());
  }
  window.FAdeslizar = deslizar;

  // Botones que bajan hasta una sección: data-ir="#id"
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ir]'); if (!a) return;
    var dest = document.querySelector(a.getAttribute('data-ir')); if (!dest) return;
    e.preventDefault();
    var nav = document.querySelector('.pro-nav'), off = nav ? nav.offsetHeight + 12 : 16;
    deslizar(window, scrollY + dest.getBoundingClientRect().top - off);
  });

  // ---------- Páginas con .wrap (portada, materias, unidades) ----------
  if (document.querySelector('body > .wrap') && !document.querySelector('.izq')) body.classList.add('pro-pag');
  var barraSup = document.querySelector('.pro-nav');
  if (barraSup) {
    var sombra = function () { barraSup.classList.toggle('pro-sombra', scrollY > 4); };
    sombra(); addEventListener('scroll', sombra, { passive: true });
  }

  // Lecciones de Economía y Materiales: la barra de "volver" pasa a ser un botón
  var volver = document.querySelector('body > a[style*="position:sticky"]');
  if (volver) {
    volver.classList.add('pro-volver');
    var alinear = function () {
      var ref = document.querySelector('body > header, main, body > .wrap'); if (!ref) return;
      var cs = getComputedStyle(body), x = ref.getBoundingClientRect().left - body.getBoundingClientRect().left - parseFloat(cs.paddingLeft || 0);
      volver.style.setProperty('margin-left', Math.max(0, x) + 'px', 'important');
    };
    alinear(); addEventListener('resize', alinear);
  }

  // ---------- Entrada escalonada ----------
  if (!quieto && 'IntersectionObserver' in window) {
    var sel = [
      '.pro-hero > *', '.portada:not(.pro-hero)', '.rot', 'a.tarj', '.prox', '.mat-cab', '.wrap > .eyebrow', '.wrap > h1', '.wrap > h2', '.wrap > p', '.nota',
      '.tabs', 'a.fila', '.lista > h2', '.wrap > footer',
      'body > header', '.wrap > header', '.izq > .fig', '.izq > .pz', '.grid > .card'
    ].join(',');
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    if (els.length) {
      html.classList.add('pro-anim');
      var tanda = 0, ultimo = 0;
      var io = new IntersectionObserver(function (entradas) {
        var ahora = performance.now();
        if (ahora - ultimo > 300) tanda = 0;
        ultimo = ahora;
        entradas.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.style.setProperty('--pro-d', Math.min(tanda++ * 90, 720) + 'ms');
          el.classList.add('pro-vis');
          io.unobserve(el);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
      els.forEach(function (el) { el.classList.add('pro-in'); io.observe(el); });
    }
  }

  // ---------- Lecciones ----------
  var titulo = document.getElementById('titulo');
  if (titulo) {
    var card = titulo.closest('.card') || titulo.parentElement;
    var sig = document.getElementById('sig');
    var navPaso = sig && sig.parentElement !== card ? sig.parentElement : null;
    if (navPaso) navPaso.classList.add('pro-navpaso');
    // la pista "también con las flechas del teclado" que queda suelta debajo de los botones
    if (navPaso && navPaso.nextElementSibling && /teclado/i.test(navPaso.nextElementSibling.textContent)) navPaso.nextElementSibling.classList.add('pro-pista');
    // "Dónde está esto en el libro" queda debajo de la lección: para verlo hay que bajar

    var partes = ['titulo', 'texto', 'cajas'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var fig = document.querySelector('.izq > .fig');
    var previo = titulo.textContent, primera = true;
    new MutationObserver(function () {
      var t = titulo.textContent;
      if (t === previo) return;
      previo = t;
      if (primera) { primera = false; return; }
      if (!quieto) partes.forEach(function (p) { p.classList.remove('pro-paso'); void p.offsetWidth; p.classList.add('pro-paso'); });
      // el paso nuevo arranca desde arriba, subiendo despacio
      var fijo = getComputedStyle(card).overflowY === 'auto' && card.scrollHeight > card.clientHeight;
      if (fijo) { if (card.scrollTop > 0) deslizar(card, 0, 650); }
      else if (innerWidth >= 900 && !(matchMedia('(min-height:500px)').matches && document.getElementById('libro-refs'))) { var r = card.getBoundingClientRect(); if (r.top < 0) deslizar(window, scrollY + r.top - 14, 650); }
    }).observe(titulo, { childList: true, characterData: true, subtree: true });

    // "Lo que tenemos hasta ahora": cuando se agrega un resultado, se desliza hasta verlo
    var pz = document.querySelector('.izq > .pz'), chips = document.getElementById('chips');
    if (pz && chips) new MutationObserver(function () {
      if (pz.scrollHeight > pz.clientHeight) deslizar(pz, pz.scrollHeight - pz.clientHeight, 500);
    }).observe(chips, { childList: true });
  }

  // ---------- Unidades: al cambiar de pestaña, el contenido entra suave ----------
  if (!quieto) {
    document.querySelectorAll('.wrap > .panel, .wrap > section[id]').forEach(function (p) {
      new MutationObserver(function () {
        if (!p.hidden) { p.classList.remove('pro-panel'); void p.offsetWidth; p.classList.add('pro-panel'); }
      }).observe(p, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
})();
