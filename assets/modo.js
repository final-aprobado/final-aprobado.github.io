/* Final Aprobado · dos modos para Física 1: «Teoría» y «Con ejercicios».
   El modo elegido queda guardado en este navegador. Qué pasos se ven en Teoría está en modo-datos.js. */
(function () {
  'use strict';
  var html = document.documentElement, CLAVE = 'fa-modo', memoria = null;
  function leer() {
    try { return localStorage.getItem(CLAVE) === 'teoria' ? 'teoria' : 'completo'; } catch (e) { return memoria || 'completo'; }
  }
  function guardar(m) { memoria = m; try { localStorage.setItem(CLAVE, m); } catch (e) { } }
  var pedido = /[?&]modo=(teoria|completo)\b/.exec(location.search);
  if (pedido) guardar(pedido[1]);

  // En una lección, los datos dicen qué pasos van en Teoría
  var DATOS = window.FA_MODO || null;
  var slug = decodeURIComponent(location.pathname).split('/').pop().replace(/\.html$/, '');
  var L = DATOS && DATOS[slug] || null;
  var modo = leer();
  // Una lección que existe en un solo modo se muestra siempre completa, en el suyo
  if (L && L.solo) modo = 'teoria'; else if (L && !L.p.length) modo = 'completo';
  html.setAttribute('data-modo', modo);

  var FA = window.FAmodo = { modo: modo, mapa: null, aplicar: aplicar,
    // índice (desde 0) que el paso k tiene en la lección completa: lo usan las figuras que cambian según el paso
    original: function (k) { return FA.mapa ? L.p[k] - 1 : k; } };

  // Deja en PASOS solo los de Teoría. mapa: número de paso original -> número nuevo
  function aplicar(P) {
    if (!L || modo !== 'teoria') return;
    var campo = { t: 'titulo', h: 'html', e: 'ej', l: 'ejt' }, mapa = {}, todos = P.slice();
    var quedan = L.p.map(function (n, k) {
      var p = todos[n - 1]; mapa[n] = k + 1;
      (L.r && L.r[n] || []).forEach(function (r) { p[campo[r[0]]] = (p[campo[r[0]]] || '').replace(r[1], function () { return r[2]; }); });
      if (L.a && L.a[n]) p.ej = (p.ej ? p.ej + '<br>' : '') + L.a[n];
      return p;
    });
    P.length = 0; quedan.forEach(function (p) { P.push(p); });
    FA.mapa = mapa;
  }

  function pasoActual() { // número de paso original en el que está la lección
    var b = document.getElementById('barra'); if (!b) return 0;
    var k = Array.prototype.findIndex.call(b.children, function (x) { return x.classList.contains('act'); });
    if (k < 0) return 0;
    return FA.mapa ? L.p[k] : k + 1;
  }

  function cambiar(m) {
    if (m === modo) return;
    guardar(m);
    if (!L) { modo = FA.modo = m; html.setAttribute('data-modo', m); pintar(); return; }
    // Si la lección no está en el otro modo, se vuelve a la lista de la unidad
    if (L.solo || !L.p.length) { location.href = '../unidad-' + L.u + '.html#lecciones'; return; }
    try { sessionStorage.setItem('fa-paso', slug + ':' + pasoActual()); } catch (e) { }
    if (/[?&]modo=/.test(location.search)) location.replace(location.pathname); else location.reload();
  }

  function pintar() {
    document.querySelectorAll('.fa-modo button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.m === modo)); });
  }

  function boton(chico) {
    var d = document.createElement('div');
    d.className = 'fa-modo' + (chico ? ' chico' : ''); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Modo de estudio');
    [['teoria', 'Teoría'], ['completo', 'Con ejercicios']].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.m = x[0]; b.textContent = x[1];
      b.addEventListener('click', function () { cambiar(x[0]); }); d.appendChild(b);
    });
    return d;
  }

  function vecinas(caja, estilo) { // en Teoría, «anterior» y «siguiente» saltan las lecciones que no están
    var orden = Object.keys(DATOS).filter(function (s) { return DATOS[s].u === L.u && DATOS[s].p.length; }), k = orden.indexOf(slug);
    caja.textContent = '';
    [[orden[k - 1], '← ', ''], [orden[k + 1], '', ' →']].forEach(function (v) {
      if (!v[0]) return;
      var a = document.createElement('a'); a.setAttribute('style', estilo); a.href = v[0] + '.html'; a.textContent = v[1] + DATOS[v[0]].n + v[2];
      caja.appendChild(a);
    });
  }

  function listo() {
    document.querySelectorAll('[data-modo-aqui]').forEach(function (x) { x.appendChild(boton(false)); });
    if (L) {
      var volver = document.querySelector('body > div > a[href*="unidad-"]');
      if (volver) {
        var caja = volver.parentElement.querySelector('span');
        volver.insertAdjacentElement('afterend', boton(true));
        if (caja && modo === 'teoria') vecinas(caja, volver.getAttribute('style'));
      }
      // Al cambiar de modo se sigue en el mismo paso, o en el anterior más cercano
      var g = null; try { g = sessionStorage.getItem('fa-paso'); sessionStorage.removeItem('fa-paso'); } catch (e) { }
      if (g && g.split(':')[0] === slug) {
        var n = +g.split(':')[1], k = n - 1;
        if (FA.mapa) { k = 0; L.p.forEach(function (x, j) { if (x <= n) k = j; }); }
        var b = document.getElementById('barra'); if (b && k > 0 && b.children[k]) b.children[k].click();
      }
    }
    pintar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();

  // Al volver con «atrás», la página guardada puede estar en el modo viejo
  addEventListener('pageshow', function (e) {
    if (!e.persisted || leer() === modo) return;
    if (L) { if (!L.solo && L.p.length) location.reload(); }
    else { modo = FA.modo = leer(); html.setAttribute('data-modo', modo); pintar(); }
  });
})();
