/* Final Aprobado · Plan de estudios y Mi plan (UTN FRLP).
   Usa window.PLANES_FRLP (assets/planes-utn-frlp.js). Mi plan guarda todo en este navegador (localStorage). */
(function () {
  'use strict';
  var DATOS = window.PLANES_FRLP;
  if (!DATOS) return;
  var VISTA = document.body.getAttribute('data-vista'); // 'plan' | 'mi'
  var ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  var NIV_TXT = ['', 'Primer nivel', 'Segundo nivel', 'Tercer nivel', 'Cuarto nivel', 'Quinto nivel', 'Sexto nivel'];
  var ICONOS = {
    civil: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 34h42M6 34V22M42 34V22M6 22c6 0 12-9 18-9s12 9 18 9M14 34v-8.5M24 34V13M34 34v-8.5M3 40h42"/></svg>',
    electrica: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M27 4 11 27h12l-3 17 17-24H25z"/></svg>',
    industrial: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 42V22l11 7v-7l11 7v-7l11 7V8h7v34z"/><path d="M11 36h4M21 36h4M31 36h4"/></svg>',
    mecanica: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="6"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/><circle cx="24" cy="24" r="14"/></svg>',
    quimica: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5h12M20 5v13L8 39a3 3 0 0 0 2.6 4.5h26.8A3 3 0 0 0 40 39L28 18V5"/><path d="M13 30h22"/><circle cx="21" cy="36" r="1.6" fill="currentColor"/><circle cx="28" cy="34" r="1.2" fill="currentColor"/></svg>',
    sistemas: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="40" height="28" rx="3"/><path d="M17 17l-5 5 5 5M31 17l5 5-5 5M26 15l-4 14M16 42h16"/></svg>'
  };
  var ICO_CANDADO = '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="7" width="10" height="7.5" rx="1.6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
  var ICO_LUPA = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>';

  // ---------- utilidades ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sinTildes(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function carrera(id) { for (var i = 0; i < DATOS.carreras.length; i++) if (DATOS.carreras[i].id === id) return DATOS.carreras[i]; return null; }
  function plural(n, s, p) { return n + ' ' + (n === 1 ? s : p); }
  function nombres(car, ns) { return ns.map(function (n) { return car.materias[n - 1].nom; }); }
  function listaY(arr) { return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1]; }
  // quiénes la piden como correlativa
  function habilita(car, n) {
    return car.materias.filter(function (m) { return m.c.indexOf(n) >= 0 || m.a.indexOf(n) >= 0; });
  }
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function hoyISO() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function fechaCorta(iso) { if (!iso) return ''; var p = iso.split('-'); return +p[2] + ' ' + MESES[+p[1] - 1]; }

  // ---------- hoja de detalle ----------
  var hoja = el('dialog', { 'class': 'pl-hoja', 'aria-labelledby': 'pl-hoja-t' });
  hoja.innerHTML = '<div class="caj" role="document"><div class="asa"></div><div class="top"><div class="ttl"><span class="eyebrow" id="pl-hoja-e"></span><h2 id="pl-hoja-t"></h2></div>' +
    '<button class="cerrar" type="button" aria-label="Cerrar">×</button></div><div class="cuerpo" id="pl-hoja-c"></div></div>';
  document.body.appendChild(hoja);
  var alCerrar = null;
  function cerrarHoja() { if (hoja.open) hoja.close(); }
  hoja.querySelector('.cerrar').addEventListener('click', cerrarHoja);
  hoja.addEventListener('click', function (e) { if (e.target === hoja) cerrarHoja(); });
  hoja.addEventListener('close', function () { if (alCerrar) alCerrar(); });
  // deslizar hacia abajo para cerrar (celu)
  (function () {
    var caj = hoja.querySelector('.caj'), y0 = null, dy = 0;
    caj.addEventListener('touchstart', function (e) {
      if (innerWidth >= 900) return;
      var c = $('#pl-hoja-c'); if (c.scrollTop > 0 && !e.target.closest('.top,.asa')) return;
      y0 = e.touches[0].clientY; dy = 0;
    }, { passive: true });
    caj.addEventListener('touchmove', function (e) {
      if (y0 === null) return; dy = e.touches[0].clientY - y0;
      if (dy > 0) { caj.style.transform = 'translateY(' + dy + 'px)'; caj.style.transition = 'none'; }
    }, { passive: true });
    caj.addEventListener('touchend', function () {
      if (y0 === null) return; caj.style.transition = 'transform .25s ease';
      if (dy > 110) { caj.style.transform = 'translateY(100%)'; setTimeout(function () { cerrarHoja(); caj.style.transform = ''; caj.style.transition = ''; }, 220); }
      else caj.style.transform = '';
      y0 = null;
    });
  })();
  function abrirHoja(eyebrow, titulo, cuerpoHTML) {
    $('#pl-hoja-e').textContent = eyebrow; $('#pl-hoja-t').textContent = titulo;
    var c = $('#pl-hoja-c'); c.innerHTML = cuerpoHTML; c.scrollTop = 0;
    if (!hoja.open) { if (hoja.showModal) hoja.showModal(); else hoja.setAttribute('open', ''); }
    return c;
  }

  // ---------- aviso flotante ----------
  var toast = el('div', { 'class': 'pl-toast', role: 'status', 'aria-live': 'polite' });
  document.body.appendChild(toast);
  var tToast;
  function avisar(html, ms) {
    toast.innerHTML = html; toast.classList.add('ver');
    clearTimeout(tToast); tToast = setTimeout(function () { toast.classList.remove('ver'); }, ms || 4200);
  }
  toast.addEventListener('click', function () { toast.classList.remove('ver'); });

  // ---------- selector de carreras ----------
  function tarjetasCarreras(cont, actual, alElegir) {
    cont.innerHTML = '';
    DATOS.carreras.forEach(function (car) {
      var b = el('button', { type: 'button', 'class': 'pl-carrera' + (car.id === actual ? ' act' : '') },
        ICONOS[car.id] + '<span><b>' + esc(car.nombre) + '</b><small>' + car.materias.length + ' materias obligatorias · ' + car.niveles + ' niveles</small></span>');
      b.addEventListener('click', function () { alElegir(car.id); });
      cont.appendChild(b);
    });
  }
  function tiraCarreras(cont, actual, alElegir) {
    cont.innerHTML = '';
    DATOS.carreras.forEach(function (car) {
      var b = el('button', { type: 'button', 'class': car.id === actual ? 'act' : null, 'aria-pressed': car.id === actual ? 'true' : 'false' }, esc(car.corto));
      b.addEventListener('click', function () { alElegir(car.id); });
      cont.appendChild(b);
    });
    var a = cont.querySelector('.act'); if (a) a.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // ---------- mapa ----------
  function dibujarMapa(cont, car, tarjeta) {
    cont.innerHTML = '';
    for (var nv = 1; nv <= car.niveles; nv++) {
      var ms = car.materias.filter(function (m) { return m.niv === nv; });
      var sec = el('section', { 'class': 'pl-nivel', 'aria-label': NIV_TXT[nv] });
      sec.appendChild(el('h2', null, NIV_TXT[nv] + ' <small>' + plural(ms.length, 'materia', 'materias') + '</small>'));
      var lista = el('div', { 'class': 'pl-lista' });
      ms.forEach(function (m) { lista.appendChild(tarjeta(m)); });
      sec.appendChild(lista);
      cont.appendChild(sec);
    }
  }
  function filtrarBusqueda(cont, q) {
    q = sinTildes(q.trim());
    cont.querySelectorAll('.pl-mat').forEach(function (b) {
      var ok = !q || sinTildes(b.getAttribute('data-nom')).indexOf(q) >= 0 || b.getAttribute('data-n') === q;
      b.classList.toggle('oculta', !ok);
    });
  }
  function chipMat(car, n, clase) {
    var m = car.materias[n - 1];
    return '<button type="button" class="pl-chip' + (clase ? ' ' + clase : '') + '" data-ir="' + n + '"><b>' + n + '</b>' + esc(m.nom) + '</button>';
  }

  // =====================================================================
  // PLAN DE ESTUDIOS
  // =====================================================================
  function vistaPlan() {
    var raiz = $('#pl-app');
    var actual = null, sel = null;
    raiz.innerHTML =
      '<div class="pl-carreras" id="pl-elegir"></div>' +
      '<div id="pl-plan" class="col" hidden>' +
      '  <div class="pl-tira" id="pl-tira" aria-label="Carreras"></div>' +
      '  <header class="pl-cab"><span class="eyebrow" id="pl-ord"></span><h2 id="pl-nombre" style="font-size:clamp(24px,3.6vw,32px)"></h2></header>' +
      '  <div class="pl-barra"><div class="pl-buscar">' + ICO_LUPA + '<input id="pl-q" type="search" placeholder="Buscar una materia" autocomplete="off" aria-label="Buscar una materia"></div></div>' +
      '  <div class="pl-leyenda"><span><i class="l-c"></i>Tenés que tenerla cursada</span><span><i class="l-a"></i>Tenés que tenerla aprobada</span><span><i class="l-h"></i>La habilita</span></div>' +
      '  <div class="pl-mapa" id="pl-mapa"></div>' +
      '  <div class="pl-fuentes" id="pl-fuentes"></div>' +
      '</div>';
    var mapa = $('#pl-mapa');

    function tarjeta(m) {
      var car = carrera(actual), nC = m.c.length + m.a.length, nH = habilita(car, m.n).length;
      var b = el('button', { type: 'button', 'class': 'pl-mat', 'data-n': m.n, 'data-nom': m.nom },
        '<span class="n">' + m.n + (m.int ? ' <em>Integradora</em>' : '') + '</span><span class="t">' + esc(m.nom) + '</span>' +
        '<span class="d">' + (nC ? plural(nC, 'correlativa', 'correlativas') : 'Sin correlativas') + (nH ? ' · habilita ' + nH : '') + '</span>');
      b.addEventListener('click', function () { elegir(m.n); });
      return b;
    }
    function marcar(n) {
      var car = carrera(actual);
      mapa.classList.toggle('foco', !!n);
      mapa.querySelectorAll('.pl-mat').forEach(function (b) { b.classList.remove('sel', 'r-c', 'r-a', 'r-h'); });
      if (!n) return;
      var m = car.materias[n - 1];
      var q = function (k) { return mapa.querySelector('.pl-mat[data-n="' + k + '"]'); };
      q(n).classList.add('sel');
      m.c.forEach(function (k) { q(k).classList.add('r-c'); });
      m.a.forEach(function (k) { q(k).classList.add('r-a'); });
      habilita(car, n).forEach(function (h) { q(h.n).classList.add('r-h'); });
    }
    function elegir(n) {
      var car = carrera(actual), m = car.materias[n - 1];
      sel = n; marcar(n);
      var hab = habilita(car, n);
      var rend = m.c.concat(m.a).sort(function (x, y) { return x - y; });
      var h = '';
      h += '<div class="pl-sec"><h3>Para cursarla necesitás</h3>';
      if (!m.c.length && !m.a.length) h += '<p class="pl-vacio">Nada: no tiene correlativas.</p>';
      if (m.c.length) h += '<p>Tener <b>cursadas</b> (regularizadas):</p><div class="pl-chips">' + m.c.map(function (k) { return chipMat(car, k, 'falta'); }).join('') + '</div>';
      if (m.a.length) h += '<p>Tener <b>aprobadas</b>:</p><div class="pl-chips">' + m.a.map(function (k) { return chipMat(car, k, 'ok'); }).join('') + '</div>';
      h += '</div>';
      h += '<div class="pl-sec"><h3>Para rendir el final</h3>';
      if (m.finalTodas) h += '<p>Tenés que tener aprobadas <b>todas</b> las materias anteriores del plan.</p>';
      else if (rend.length) h += '<p>Tenés que tener aprobadas todas sus correlativas:</p><div class="pl-chips">' + rend.map(function (k) { return chipMat(car, k, 'ok'); }).join('') + '</div>';
      else h += '<p class="pl-vacio">No pide correlativas aprobadas.</p>';
      h += '</div>';
      h += '<div class="pl-sec"><h3>Es correlativa de</h3>' + (hab.length ? '<div class="pl-chips">' + hab.map(function (x) { return chipMat(car, x.n); }).join('') + '</div>' : '<p class="pl-vacio">Ninguna materia obligatoria la pide.</p>') + '</div>';
      if (m.ver) h += '<p class="pl-aviso">' + esc(m.ver) + '</p>';
      var c = abrirHoja(car.corto + ' · ' + NIV_TXT[m.niv] + ' · N.º ' + m.n, m.nom, h);
      c.querySelectorAll('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { elegir(+b.getAttribute('data-ir')); }); });
    }
    alCerrar = function () { sel = null; marcar(null); };

    function mostrar(id) {
      var car = carrera(id);
      if (!car) {
        actual = null;
        $('#pl-elegir').hidden = false; $('#pl-plan').hidden = true;
        tarjetasCarreras($('#pl-elegir'), null, function (i) { location.hash = i; });
        $('#pl-titulo-intro').hidden = false;
        return;
      }
      actual = id;
      $('#pl-titulo-intro').hidden = true;
      $('#pl-elegir').hidden = true; $('#pl-plan').hidden = false;
      tiraCarreras($('#pl-tira'), id, function (i) { location.hash = i; });
      $('#pl-ord').textContent = 'UTN FRLP · ' + car.ord;
      $('#pl-nombre').textContent = car.nombre;
      dibujarMapa(mapa, car, tarjeta);
      filtrarBusqueda(mapa, $('#pl-q').value);
      $('#pl-fuentes').innerHTML = fuentesHTML(car);
      document.title = car.nombre + ' · Plan de estudios · Final Aprobado';
    }
    $('#pl-q').addEventListener('input', function () { filtrarBusqueda(mapa, this.value); });
    function ruta() { cerrarHoja(); var id = location.hash.slice(1); mostrar(id); if (carrera(id)) scrollTo(0, 0); }
    addEventListener('hashchange', ruta);
    ruta();
  }

  function fuentesHTML(car) {
    return '<span>Solo materias obligatorias (sin electivas). Fuente: ordenanzas publicadas por la UTN Facultad Regional La Plata:</span><ul>' +
      car.fuentes.map(function (f) { return '<li><a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + '</a></li>'; }).join('') + '</ul>' +
      (car.notas.length ? '<span>' + car.notas.map(esc).join(' ') + '</span>' : '') +
      '<span>Si ves algo distinto a lo que dice tu departamento, vale lo que dice la ordenanza.</span>';
  }

  // =====================================================================
  // MI PLAN
  // =====================================================================
  var CLAVE = 'finalAprobado.miPlan.v1';
  var ESTADOS = [['pend', 'Sin cursar'], ['cur', 'Cursando'], ['reg', 'Regular'], ['apr', 'Aprobada'], ['pro', 'Promocio­nada']];
  var EST_TXT = { cur: 'Cursando', reg: 'Regular', apr: 'Aprobada', pro: 'Promocionada' };
  var TIPOS = ['1er parcial', '2do parcial', 'Recuperatorio', 'TP', 'Final', 'Coloquio', 'Entrega', 'Otro'];

  function leer() {
    try { var d = JSON.parse(localStorage.getItem(CLAVE)); if (d && typeof d === 'object') return d; } catch (e) { }
    return { carrera: null, planes: {} };
  }
  function vistaMi() {
    var D = leer(), filtro = 'todas', selN = null, formAbierto = null, editando = null;
    D.planes = D.planes || {};
    function guardar() {
      try { localStorage.setItem(CLAVE, JSON.stringify(D)); }
      catch (e) { avisar('<b>No se pudo guardar</b>Tu navegador no deja guardar datos en esta página (¿modo incógnito?).', 6000); }
    }
    function plan() { var p = D.planes[D.carrera]; if (!p) p = D.planes[D.carrera] = { m: {} }; p.m = p.m || {}; return p; }
    function reg(n) { var p = plan(); return p.m[n] || (p.m[n] = { e: 'pend', nota: null, pend: [] }); }
    function est(n) { var r = plan().m[n]; return r ? r.e : 'pend'; }
    function esAprob(n) { var e = est(n); return e === 'apr' || e === 'pro'; }
    function esReg(n) { var e = est(n); return e === 'reg' || e === 'apr' || e === 'pro'; }
    function faltanCursar(m) {
      return { c: m.c.filter(function (k) { return !esReg(k); }), a: m.a.filter(function (k) { return !esAprob(k); }) };
    }
    function puedeCursar(m) { var f = faltanCursar(m); return !f.c.length && !f.a.length; }
    function faltanRendir(m) {
      var car = carrera(D.carrera), req = m.c.concat(m.a);
      if (m.finalTodas) req = car.materias.filter(function (x) { return x.n !== m.n; }).map(function (x) { return x.n; });
      return req.filter(function (k) { return !esAprob(k); }).sort(function (x, y) { return x - y; });
    }
    function clase(m) {
      var e = est(m.n);
      if (e === 'apr' || e === 'pro') return e === 'pro' ? 'pro' : 'apr';
      if (e === 'reg') return 'reg';
      if (e === 'cur') return 'cur';
      return puedeCursar(m) ? 'disp' : 'bloq';
    }
    function disponibles() {
      var car = carrera(D.carrera);
      return car.materias.filter(function (m) { return est(m.n) === 'pend' && puedeCursar(m); }).map(function (m) { return m.n; });
    }
    function pendAbiertos(n) { var r = plan().m[n]; return r && r.pend ? r.pend.filter(function (p) { return !p.hecho; }) : []; }

    var raiz = $('#pl-app');

    function pantallaElegir() {
      $('#mp-intro').hidden = false;
      raiz.innerHTML = '<div class="pl-sec"><h3 style="font-size:13px">¿Qué ingeniería cursás?</h3></div><div class="pl-carreras" id="pl-elegir"></div>' +
        '<p class="nota">Tu avance se guarda solo en este navegador. Podés cambiar de carrera cuando quieras y no se pierde lo que cargaste en otra.</p>';
      tarjetasCarreras($('#pl-elegir'), D.carrera, function (id) { D.carrera = id; guardar(); pantallaPlan(); scrollTo(0, 0); });
    }

    function pantallaPlan() {
      var car = carrera(D.carrera);
      if (!car) return pantallaElegir();
      $('#mp-intro').hidden = true;
      document.title = 'Mi plan · ' + car.corto + ' · Final Aprobado';
      raiz.innerHTML =
        '<div class="mp-cab"><header class="pl-cab"><span class="eyebrow">Mi plan · UTN FRLP · Plan 2023</span><h1 style="font-size:clamp(28px,4.4vw,40px)">' + esc(car.nombre) + '</h1></header>' +
        '<div class="acciones"><button type="button" id="mp-cambiar">Cambiar de ingeniería</button></div></div>' +
        '<div class="mp-resumen" id="mp-resumen"></div>' +
        '<div class="mp-barra" id="mp-barra"></div>' +
        '<section class="pl-sec" id="mp-prox-sec"><h3>Próximos pendientes</h3><div class="mp-prox" id="mp-prox"></div></section>' +
        '<div class="pl-barra"><div class="pl-buscar">' + ICO_LUPA + '<input id="pl-q" type="search" placeholder="Buscar una materia" autocomplete="off" aria-label="Buscar una materia"></div></div>' +
        '<div class="pl-filtros" id="mp-filtros" role="toolbar" aria-label="Filtrar materias"></div>' +
        '<div class="pl-leyenda"><span><i class="e-disp"></i>Podés cursarla</span><span><i class="e-cur"></i>Cursando</span><span><i class="e-reg"></i>Regular</span><span><i class="e-apr"></i>Aprobada</span><span><i class="e-bloq"></i>Te faltan correlativas</span></div>' +
        '<div class="pl-mapa" id="pl-mapa"></div>' +
        '<section class="pl-sec"><h3>Tus datos</h3><p class="nota">Todo se guarda en este navegador. Si cambiás de celu o de compu, bajá una copia y cargala en el otro.</p>' +
        '<div class="mp-herr"><button type="button" id="mp-exp">Bajar una copia</button><label>Cargar una copia<input type="file" id="mp-imp" accept="application/json,.json" hidden></label>' +
        '<button type="button" class="peligro" id="mp-borrar">Borrar esta carrera</button></div></section>' +
        '<div class="pl-fuentes">' + fuentesHTML(car) + '<span>Para rendir un final, esta página te pide aprobadas todas las correlativas de la materia (las de cursada y las de aprobada).</span></div>';
      $('#mp-cambiar').addEventListener('click', function () { D.carrera = null; guardar(); pantallaElegir(); scrollTo(0, 0); });
      $('#pl-q').addEventListener('input', function () { aplicarFiltro(); });
      $('#mp-exp').addEventListener('click', exportar);
      $('#mp-imp').addEventListener('change', importar);
      $('#mp-borrar').addEventListener('click', function () {
        if (!confirm('¿Borrar todo lo que cargaste en ' + car.nombre + '? No se puede deshacer.')) return;
        delete D.planes[D.carrera]; guardar(); refrescar();
        avisar('<b>Listo</b>Borré tu avance en ' + esc(car.corto) + '.');
      });
      dibujarMapa($('#pl-mapa'), car, tarjeta);
      refrescar();
    }

    function tarjeta(m) {
      var b = el('button', { type: 'button', 'class': 'pl-mat', 'data-n': m.n, 'data-nom': m.nom });
      b.addEventListener('click', function () { abrirMateria(m.n); });
      pintar(b, m);
      return b;
    }
    function pintar(b, m) {
      var k = clase(m), r = plan().m[m.n] || {}, abiertos = pendAbiertos(m.n);
      b.className = 'pl-mat e-' + k + (k === 'reg' && !faltanRendir(m).length ? ' rendir' : '');
      var det = '';
      if (k === 'bloq') { var f = faltanCursar(m); det = 'Te ' + (f.c.length + f.a.length === 1 ? 'falta 1 correlativa' : 'faltan ' + (f.c.length + f.a.length) + ' correlativas'); }
      else if (k === 'disp') det = 'Podés cursarla';
      else det = '<span class="est">' + EST_TXT[est(m.n)] + '</span>';
      if (abiertos.length) {
        var prox = abiertos.filter(function (p) { return p.fecha; }).sort(function (x, y) { return x.fecha < y.fecha ? -1 : 1; })[0];
        det += '<span class="pend-b">' + abiertos.length + (prox ? ' · ' + fechaCorta(prox.fecha) : ' pend.') + '</span>';
      }
      if ((k === 'apr' || k === 'pro') && r.nota != null) det += '<span class="nota-b">' + r.nota + '</span>';
      b.innerHTML = (k === 'bloq' ? ICO_CANDADO : '') + '<span class="n">' + m.n + (m.int ? ' <em>Integradora</em>' : '') + (k === 'pro' ? ' <em>Promo</em>' : '') + '</span><span class="t">' + esc(m.nom) + '</span><span class="d">' + det + '</span>';
      b.setAttribute('aria-label', m.nom + ': ' + b.querySelector('.d').textContent);
    }
    function refrescar() {
      var car = carrera(D.carrera); if (!car) return;
      var mapa = $('#pl-mapa');
      car.materias.forEach(function (m) { var b = mapa.querySelector('.pl-mat[data-n="' + m.n + '"]'); if (b) pintar(b, m); });
      resumen(car); proximos(car); filtros(car); aplicarFiltro();
    }
    function resumen(car) {
      var tot = car.materias.length, apr = 0, regu = 0, cur = 0, notas = [];
      car.materias.forEach(function (m) {
        var e = est(m.n), r = plan().m[m.n];
        if (e === 'apr' || e === 'pro') { apr++; if (r && r.nota != null && r.nota >= 1) notas.push(r.nota); }
        else if (e === 'reg') regu++;
        else if (e === 'cur') cur++;
      });
      var prom = notas.length ? (notas.reduce(function (s, x) { return s + x; }, 0) / notas.length) : null;
      var disp = disponibles().length, rend = car.materias.filter(function (m) { return est(m.n) === 'reg' && !faltanRendir(m).length; }).length;
      $('#mp-resumen').innerHTML =
        '<div class="mp-dato"><b>' + apr + '<small style="font-size:.5em;color:var(--muted)">/' + tot + '</small></b><span>materias aprobadas</span></div>' +
        '<div class="mp-dato"><b>' + (prom == null ? '–' : prom.toFixed(2).replace('.', ',')) + '</b><span>' + (notas.length ? 'promedio (' + plural(notas.length, 'nota', 'notas') + ')' : 'promedio: cargá tus notas') + '</span></div>' +
        '<button type="button" class="mp-dato" data-f="disp"><b>' + disp + '</b><span>podés cursar ya</span></button>' +
        '<button type="button" class="mp-dato" data-f="rendir"><b>' + rend + '</b><span>finales para rendir</span></button>';
      $('#mp-resumen').querySelectorAll('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filtro = b.getAttribute('data-f'); filtros(car); aplicarFiltro(); $('#mp-filtros').scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
      var pa = apr / tot * 100, pr = regu / tot * 100;
      $('#mp-barra').innerHTML = '<div class="pista" aria-hidden="true"><i style="width:' + pa + '%"></i><i class="reg" style="width:' + pr + '%"></i></div>' +
        '<div class="txt"><span>' + Math.round(pa) + ' % de la carrera aprobada</span><span>' + plural(regu, 'regular', 'regulares') + ' · ' + cur + ' cursando</span></div>';
    }
    function proximos(car) {
      var hoy = hoyISO(), items = [];
      car.materias.forEach(function (m) {
        pendAbiertos(m.n).forEach(function (p) { items.push({ m: m, p: p }); });
      });
      items.sort(function (x, y) {
        var a = x.p.fecha || '9999', b = y.p.fecha || '9999';
        return a < b ? -1 : a > b ? 1 : 0;
      });
      var sec = $('#mp-prox-sec'), cont = $('#mp-prox');
      if (!items.length) {
        cont.innerHTML = '<p class="pl-vacio">Todavía no cargaste pendientes. Tocá una materia y usá el botón + para sumar un parcial, un TP o un final.</p>';
        return;
      }
      cont.innerHTML = '';
      items.slice(0, 5).forEach(function (it) {
        var f = it.p.fecha, cl = !f ? '' : f < hoy ? 'pasado' : f === hoy ? 'hoy' : '';
        var dia = f ? '<b>' + +f.slice(8) + '</b><span>' + (f === hoy ? 'hoy' : MESES[+f.slice(5, 7) - 1]) + '</span>' : '<b>–</b><span>sin fecha</span>';
        var b = el('button', { type: 'button', 'class': 'fila-p' }, '<span class="dia ' + cl + '">' + dia + '</span><span class="q">' + esc(it.p.tipo + (it.p.txt ? ': ' + it.p.txt : '')) +
          '<small>' + esc(it.m.nom) + (cl === 'pasado' ? ' · ya pasó la fecha' : '') + '</small></span>');
        b.addEventListener('click', function () { abrirMateria(it.m.n); });
        cont.appendChild(b);
      });
      if (items.length > 5) cont.appendChild(el('p', { 'class': 'pl-vacio' }, 'Y ' + plural(items.length - 5, 'pendiente más', 'pendientes más') + '.'));
    }
    var FILTROS = [['todas', 'Todas'], ['disp', 'Podés cursar'], ['cur', 'Cursando'], ['rendir', 'Para rendir'], ['reg', 'Regulares'], ['aprob', 'Aprobadas'], ['bloq', 'Bloqueadas'], ['pend', 'Con pendientes']];
    function pasa(m, f) {
      var k = clase(m);
      switch (f) {
        case 'disp': return k === 'disp';
        case 'cur': return k === 'cur';
        case 'reg': return k === 'reg';
        case 'rendir': return k === 'reg' && !faltanRendir(m).length;
        case 'aprob': return k === 'apr' || k === 'pro';
        case 'bloq': return k === 'bloq';
        case 'pend': return pendAbiertos(m.n).length > 0;
        default: return true;
      }
    }
    function filtros(car) {
      var cont = $('#mp-filtros'); cont.innerHTML = '';
      FILTROS.forEach(function (f) {
        var n = car.materias.filter(function (m) { return pasa(m, f[0]); }).length;
        var b = el('button', { type: 'button', 'class': filtro === f[0] ? 'act' : null, 'aria-pressed': filtro === f[0] ? 'true' : 'false' }, f[1] + (f[0] === 'todas' ? '' : '<i>' + n + '</i>'));
        b.addEventListener('click', function () { filtro = f[0]; filtros(car); aplicarFiltro(); });
        cont.appendChild(b);
      });
    }
    function aplicarFiltro() {
      var car = carrera(D.carrera), mapa = $('#pl-mapa'), q = sinTildes(($('#pl-q') || { value: '' }).value.trim());
      car.materias.forEach(function (m) {
        var b = mapa.querySelector('.pl-mat[data-n="' + m.n + '"]');
        var ok = pasa(m, filtro) && (!q || sinTildes(m.nom).indexOf(q) >= 0 || String(m.n) === q);
        b.classList.toggle('oculta', !ok);
      });
      mapa.querySelectorAll('.pl-nivel').forEach(function (s) {
        s.hidden = !s.querySelector('.pl-mat:not(.oculta)');
      });
    }

    // ----- hoja de una materia -----
    function abrirMateria(n) {
      var car = carrera(D.carrera), m = car.materias[n - 1];
      if (selN !== n) { formAbierto = null; editando = null; }
      selN = n;
      var r = plan().m[n] || { e: 'pend', nota: null, pend: [] }, e = r.e;
      var f = faltanCursar(m), fr = faltanRendir(m), hab = habilita(car, n);
      var h = '';
      // estado
      h += '<div class="pl-sec"><h3>Estado</h3><div class="pl-estados" role="radiogroup" aria-label="Estado de la materia">' +
        ESTADOS.map(function (s) { return '<button type="button" role="radio" aria-checked="' + (e === s[0]) + '" data-e="' + s[0] + '" class="' + (e === s[0] ? 'act' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>';
      if ((e === 'pend' || e === 'cur') && (f.c.length || f.a.length) && e === 'cur') h += '<p class="pl-aviso">Ojo: según las correlativas todavía no podrías cursarla. Si la cursás por equivalencia o excepción, no pasa nada.</p>';
      if (e === 'apr' || e === 'pro') {
        h += '<div class="pl-nota"><label for="mp-nota">Nota ' + (e === 'pro' ? 'de promoción' : 'final') + '</label><span class="pl-num"><button type="button" data-d="-1" aria-label="Bajar nota">−</button>' +
          '<input id="mp-nota" type="number" inputmode="numeric" min="1" max="10" step="1" value="' + (r.nota == null ? '' : r.nota) + '" placeholder="–"><button type="button" data-d="1" aria-label="Subir nota">+</button></span></div>';
      }
      h += '</div>';
      // requisitos
      if (e === 'pend' || e === 'cur') {
        h += '<div class="pl-sec"><h3>Para cursarla</h3>';
        if (!m.c.length && !m.a.length) h += '<p class="pl-vacio">No tiene correlativas.</p>';
        else if (!f.c.length && !f.a.length) h += '<p class="pl-aviso ok">Tenés todas las correlativas. ¡Podés cursarla!</p>';
        if (m.c.length) h += '<p>Cursadas:</p><div class="pl-chips">' + m.c.map(function (k) { return chipMat(car, k, esReg(k) ? 'ok' : 'falta'); }).join('') + '</div>';
        if (m.a.length) h += '<p>Aprobadas:</p><div class="pl-chips">' + m.a.map(function (k) { return chipMat(car, k, esAprob(k) ? 'ok' : 'falta'); }).join('') + '</div>';
        h += '</div>';
      }
      if (e === 'reg' || e === 'cur') {
        h += '<div class="pl-sec"><h3>Para rendir el final</h3>';
        if (!fr.length) h += '<p class="pl-aviso ok">' + (e === 'reg' ? 'Tenés todas las correlativas aprobadas: ya podés rendirla.' : 'Las correlativas para el final ya están aprobadas.') + '</p>';
        else h += '<p>Te ' + (fr.length === 1 ? 'falta aprobar' : 'faltan aprobar') + ':</p><div class="pl-chips">' + (m.finalTodas && fr.length > 8 ? '<span class="pl-vacio">' + fr.length + ' materias anteriores del plan</span>' : fr.map(function (k) { return chipMat(car, k, 'falta'); }).join('')) + '</div>';
        h += '</div>';
      }
      // pendientes
      var lista = r.pend || [];
      h += '<div class="pl-sec"><h3>Pendientes</h3><div class="pl-pends">';
      if (!lista.length && formAbierto === null) h += '<p class="pl-vacio">Sumá parciales, TPs, recuperatorios o el final, con su fecha.</p>';
      lista.slice().sort(function (x, y) { return (x.hecho - y.hecho) || ((x.fecha || '9999') < (y.fecha || '9999') ? -1 : 1); }).forEach(function (p) {
        if (editando === p.id) { h += formHTML(p); return; }
        h += '<div class="pl-pend' + (p.hecho ? ' hecho' : '') + '" data-id="' + p.id + '"><input type="checkbox" ' + (p.hecho ? 'checked' : '') + ' aria-label="Hecho">' +
          '<span class="pt">' + esc(p.tipo + (p.txt ? ': ' + p.txt : '')) + '<small>' + [p.fecha ? fechaCorta(p.fecha) : 'Sin fecha', p.nota != null && p.nota !== '' ? 'Nota ' + esc(p.nota) : ''].filter(Boolean).join(' · ') + '</small></span>' +
          '<span class="acc"><button type="button" data-a="editar" aria-label="Editar">✎</button><button type="button" data-a="borrar" aria-label="Borrar">✕</button></span></div>';
      });
      if (formAbierto === 'nuevo') h += formHTML(null);
      else h += '<button type="button" class="pl-mas" id="mp-mas"><b>+</b> Agregar pendiente</button>';
      h += '</div></div>';
      // habilita
      h += '<div class="pl-sec"><h3>Es correlativa de</h3>' + (hab.length ? '<div class="pl-chips">' + hab.map(function (x) { return chipMat(car, x.n, esAprob(x.n) ? 'ok' : null); }).join('') + '</div>' : '<p class="pl-vacio">Ninguna materia obligatoria la pide.</p>') + '</div>';
      if (m.ver) h += '<p class="pl-aviso">' + esc(m.ver) + '</p>';

      var c = abrirHoja(car.corto + ' · ' + NIV_TXT[m.niv] + ' · N.º ' + n, m.nom, h);
      conectarHoja(c, m);
    }
    function formHTML(p) {
      var tipo = p ? p.tipo : '1er parcial';
      return '<div class="pl-form" data-id="' + (p ? p.id : '') + '"><div class="tipos" role="radiogroup" aria-label="Tipo">' +
        TIPOS.map(function (t) { return '<button type="button" role="radio" aria-checked="' + (t === tipo) + '" class="' + (t === tipo ? 'act' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
        '<label>Detalle (opcional)<input type="text" name="txt" maxlength="80" placeholder="Ej.: unidades 1 a 4, TP 3 de cinemática" value="' + esc(p ? p.txt : '') + '"></label>' +
        '<div class="fil"><label>Fecha<input type="date" name="fecha" value="' + esc(p ? p.fecha : '') + '"></label>' +
        '<label>Nota (opcional)<input type="text" inputmode="decimal" name="nota" maxlength="6" placeholder="–" value="' + esc(p && p.nota != null ? p.nota : '') + '"></label></div>' +
        '<div class="botones"><button type="button" data-a="cancelar">Cancelar</button><button type="button" class="prim" data-a="guardar">' + (p ? 'Guardar' : 'Agregar') + '</button></div></div>';
    }
    function conectarHoja(c, m) {
      var n = m.n;
      c.querySelectorAll('.pl-estados [data-e]').forEach(function (b) {
        b.addEventListener('click', function () { cambiarEstado(n, b.getAttribute('data-e')); });
      });
      var inp = c.querySelector('#mp-nota');
      if (inp) {
        var fijar = function (v) {
          v = v === '' || v == null || isNaN(v) ? null : Math.max(1, Math.min(10, Math.round(+v)));
          reg(n).nota = v; guardar(); inp.value = v == null ? '' : v; refrescar();
        };
        inp.addEventListener('change', function () { fijar(inp.value); });
        c.querySelectorAll('.pl-num [data-d]').forEach(function (b) {
          b.addEventListener('click', function () { var v = inp.value === '' ? (b.getAttribute('data-d') > 0 ? 5 : 7) : +inp.value; fijar(v + +b.getAttribute('data-d')); });
        });
      }
      c.querySelectorAll('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { abrirMateria(+b.getAttribute('data-ir')); }); });
      var mas = c.querySelector('#mp-mas');
      if (mas) mas.addEventListener('click', function () { formAbierto = 'nuevo'; editando = null; reabrir(c, function () { var t = c.querySelector('.pl-form input[name=txt]'); if (t) t.focus(); }); });
      c.querySelectorAll('.pl-pend').forEach(function (row) {
        var id = row.getAttribute('data-id');
        row.querySelector('input[type=checkbox]').addEventListener('change', function () {
          var p = buscarPend(n, id); p.hecho = this.checked; guardar(); refrescar(); reabrir(c);
          if (p.hecho) avisar('<b>¡Bien!</b>' + esc(p.tipo) + ' de ' + esc(m.nom) + ' marcado como hecho.', 2600);
        });
        row.querySelector('[data-a=editar]').addEventListener('click', function () { editando = id; formAbierto = null; reabrir(c); });
        row.querySelector('[data-a=borrar]').addEventListener('click', function () {
          var r = reg(n), p = buscarPend(n, id);
          r.pend = r.pend.filter(function (x) { return x.id !== id; }); guardar(); refrescar(); reabrir(c);
          avisar('<b>Borrado</b>' + esc(p.tipo) + (p.txt ? ': ' + esc(p.txt) : '') + ' <button type="button" class="btn" id="mp-deshacer" style="margin-top:6px;border-color:currentColor;color:inherit;padding:4px 10px;font-size:13px">Deshacer</button>', 5000);
          var d = $('#mp-deshacer'); if (d) d.addEventListener('click', function () { reg(n).pend.push(p); guardar(); refrescar(); if (selN === n && hoja.open) reabrir(c); toast.classList.remove('ver'); });
        });
      });
      var form = c.querySelector('.pl-form');
      if (form) {
        form.querySelectorAll('.tipos [data-t]').forEach(function (b) {
          b.addEventListener('click', function () { form.querySelectorAll('.tipos [data-t]').forEach(function (x) { x.classList.toggle('act', x === b); x.setAttribute('aria-checked', x === b); }); });
        });
        form.querySelector('[data-a=cancelar]').addEventListener('click', function () { formAbierto = null; editando = null; reabrir(c); });
        form.querySelector('[data-a=guardar]').addEventListener('click', function () {
          var datos = {
            tipo: form.querySelector('.tipos .act').getAttribute('data-t'),
            txt: form.querySelector('[name=txt]').value.trim(),
            fecha: form.querySelector('[name=fecha]').value || '',
            nota: form.querySelector('[name=nota]').value.trim() || null
          };
          var id = form.getAttribute('data-id'), r = reg(n);
          r.pend = r.pend || [];
          if (id) { var p = buscarPend(n, id); Object.keys(datos).forEach(function (k) { p[k] = datos[k]; }); }
          else { datos.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); datos.hecho = false; r.pend.push(datos); }
          formAbierto = null; editando = null; guardar(); refrescar(); reabrir(c);
          avisar('<b>' + (id ? 'Guardado' : 'Agregado') + '</b>' + esc(datos.tipo) + ' de ' + esc(m.nom) + (datos.fecha ? ' · ' + fechaCorta(datos.fecha) : '') + '.', 2600);
        });
      }
    }
    function reabrir(c, luego) {
      var y = c.scrollTop; abrirMateria(selN); var nc = $('#pl-hoja-c'); nc.scrollTop = y; if (luego) luego();
    }
    function buscarPend(n, id) { return (reg(n).pend || []).filter(function (p) { return p.id === id; })[0]; }

    function cambiarEstado(n, e) {
      var car = carrera(D.carrera), antes = disponibles(), rendAntes = car.materias.filter(function (m) { return est(m.n) === 'reg' && !faltanRendir(m).length; }).map(function (m) { return m.n; });
      var r = reg(n); r.e = e; if (e !== 'apr' && e !== 'pro') r.nota = null;
      guardar();
      var ahora = disponibles(), nuevas = ahora.filter(function (k) { return antes.indexOf(k) < 0; });
      var rendAhora = car.materias.filter(function (m) { return est(m.n) === 'reg' && !faltanRendir(m).length; }).map(function (m) { return m.n; });
      var nuevasR = rendAhora.filter(function (k) { return rendAntes.indexOf(k) < 0 && k !== n; });
      refrescar();
      var y = $('#pl-hoja-c').scrollTop; abrirMateria(n); $('#pl-hoja-c').scrollTop = y;
      var msg = '';
      if (nuevas.length) msg += '<b>' + (nuevas.length === 1 ? 'Se desbloqueó 1 materia' : 'Se desbloquearon ' + nuevas.length + ' materias') + '</b>Ya podés cursar ' + esc(listaY(nombres(car, nuevas))) + '.';
      if (nuevasR.length) msg += (msg ? '<br>' : '<b>Nuevo final para rendir</b>') + 'Ya podés rendir ' + esc(listaY(nombres(car, nuevasR))) + '.';
      if (msg) {
        avisar(msg, 5200);
        var mapa = $('#pl-mapa');
        nuevas.concat(nuevasR).forEach(function (k) { var b = mapa.querySelector('.pl-mat[data-n="' + k + '"]'); if (b) { b.classList.remove('nueva'); void b.offsetWidth; b.classList.add('nueva'); } });
      }
    }

    function exportar() {
      var txt = JSON.stringify({ app: 'Final Aprobado · Mi plan', version: 1, fecha: new Date().toISOString(), datos: D }, null, 1);
      var a = el('a', { href: URL.createObjectURL(new Blob([txt], { type: 'application/json' })), download: 'mi-plan-final-aprobado.json' });
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    function importar() {
      var f = this.files && this.files[0], inp = this; if (!f) return;
      var lr = new FileReader();
      lr.onload = function () {
        try {
          var o = JSON.parse(lr.result), d = o && o.datos ? o.datos : o;
          if (!d || typeof d.planes !== 'object') throw 0;
          if (!confirm('¿Reemplazar lo que tenés en este navegador por la copia?')) return;
          D = d; D.planes = D.planes || {}; guardar(); pantallaPlan();
          avisar('<b>Copia cargada</b>Ya tenés tu plan en este dispositivo.');
        } catch (e) { avisar('<b>No se pudo cargar</b>Ese archivo no es una copia de Mi plan.'); }
        inp.value = '';
      };
      lr.readAsText(f);
    }
    alCerrar = function () { selN = null; formAbierto = null; editando = null; };
    // si se guarda desde otra pestaña, se actualiza
    addEventListener('storage', function (e) { if (e.key === CLAVE) { D = leer(); D.planes = D.planes || {}; if (hoja.open) cerrarHoja(); D.carrera ? pantallaPlan() : pantallaElegir(); } });

    D.carrera && carrera(D.carrera) ? pantallaPlan() : pantallaElegir();
  }

  if (VISTA === 'plan') vistaPlan(); else if (VISTA === 'mi') vistaMi();
})();
