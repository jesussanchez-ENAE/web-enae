/* ENAE International Business School · Comportamiento compartido (home, ficha, estrategia y figma) */
(function () {
  'use strict';
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reposo\b/.test(location.search);
  if (reducir) document.documentElement.classList.add('reposo');
  if (/[?&]auditoria\b/.test(location.search)) document.documentElement.classList.add('es-auditoria');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Años de historia desde 1988 ---------- */
  var aniosDesde1988 = new Date().getFullYear() - 1988;
  $$('[data-anios-enae], #cota-anios').forEach(function (el) { el.textContent = aniosDesde1988; });

  /* ---------- Fechas y estados ---------- */
  var HOY = new Date(); HOY.setHours(0, 0, 0, 0);
  var fmtCorto = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  function dias(iso) { var d = new Date(iso + 'T00:00:00'); return Math.round((d - HOY) / 864e5); }
  function estado(iso) {
    if (!iso) return null;
    var n = dias(iso);
    if (n < 0) return { texto: 'En curso · próxima edición por anunciar', pronto: false };
    if (n === 0) return { texto: 'Empieza hoy', pronto: true };
    if (n <= 60) return { texto: 'Empieza en ' + n + (n === 1 ? ' día' : ' días'), pronto: true };
    return { texto: 'Inscripción abierta', pronto: false };
  }
  function pintarEstados() {
    $$('[data-inicio]').forEach(function (el) {
      var e = estado(el.getAttribute('data-inicio'));
      var marca = $('.estado', el);
      if (!e || !marca) return;
      marca.textContent = e.texto;
      marca.classList.toggle('estado--pronto', e.pronto);
      if (el.classList.contains('prog-card')) el.classList.toggle('is-pronto', e.pronto);
    });
    var proximo = $('#proximo-inicio');
    if (proximo) {
      var filasFuturas = $$('#cuadro-inicios .fila[data-inicio], #cuadro-inicios .prog-card[data-inicio], #cuadro-inicios .prog-ac[data-inicio], #cuadro-inicios tr[data-inicio]').filter(function (f) {
        var iso = f.getAttribute('data-inicio'); return iso && dias(iso) >= 0;
      });
      var filasMasterEs = filasFuturas.filter(function (f) {
        var lang = (f.getAttribute('data-lang') || '').toUpperCase();
        var txt = (f.textContent || '');
        return f.getAttribute('data-tipo') !== 'curso' && lang !== 'EN' && !/\bmaster'?s\b|\bin english\b/i.test(txt);
      });
      var filasMaster = filasFuturas.filter(function (f) {
        return f.getAttribute('data-tipo') !== 'curso';
      });
      var candidatas = (filasMasterEs.length ? filasMasterEs : (filasMaster.length ? filasMaster : filasFuturas)).sort(function (a, b) {
        return a.getAttribute('data-inicio') < b.getAttribute('data-inicio') ? -1 : 1;
      });
      if (candidatas.length) {
        var f = candidatas[0], iso = f.getAttribute('data-inicio');
        var enlaceFila = $('.c-prog-link, .c-prog a', f);
        var titFila = $('.prog-card__titulo, .prog-ac__titulo', f);
        var nombre = (titFila ? titFila.textContent : '') || (enlaceFila ? enlaceFila.textContent : '');
        proximo.innerHTML = '';
        var a = document.createElement('a');
        a.href = (enlaceFila && enlaceFila.getAttribute('href')) || '#inicios';
        a.textContent = nombre + ' · ' + fmtCorto.format(new Date(iso + 'T00:00:00')).replace('.', '');
        proximo.appendChild(a);
        var e = estado(iso);
        var pe = $('#proximo-estado');
        if (e && pe) {
          pe.textContent = e.texto;
          pe.classList.toggle('estado--pronto', e.pronto);
        }
      }
    }
  }
  pintarEstados();

  /* ---------- Navegación ---------- */
  var nav = $('#nav');
  var portada = $('.portada') || $('.ficha-cabeza');
  if (nav && portada && !nav.classList.contains('nav--clara')) {
    var actNav = function () { nav.classList.toggle('is-solida', portada.getBoundingClientRect().bottom <= nav.offsetHeight); };
    window.addEventListener('scroll', actNav, { passive: true });
    window.addEventListener('resize', actNav);
    actNav();
  }
  var barra = $('#barra-movil');
  if (barra) {
    var actBarra = function () {
      var cierre = $('#contacto') || $('#descarga');
      var enCierre = cierre && cierre.getBoundingClientRect().top < window.innerHeight * 1.05;
      // En la ficha el formulario está en la portada: la barra sale cuando ya ha pasado
      var solicitud = $('#solicitud');
      var pasada = solicitud ? solicitud.getBoundingClientRect().bottom < 160 : window.scrollY > 480;
      barra.classList.toggle('is-visible', pasada && !enCierre);
    };
    window.addEventListener('scroll', actBarra, { passive: true });
    actBarra();
  }

  /* Menú móvil con trampa de foco */
  var abrir = $('.nav__abrir'), panel = $('#panel-menu');
  if (abrir && panel) {
    var cerrarBtn = $('.panel-menu__cerrar', panel);
    var cerrar = function (volver) {
      panel.classList.remove('is-abierto'); abrir.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = ''; if (volver) abrir.focus();
    };
    abrir.addEventListener('click', function () {
      panel.classList.add('is-abierto'); abrir.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden'; setTimeout(function () { if (cerrarBtn) cerrarBtn.focus(); }, 50);
    });
    if (cerrarBtn) cerrarBtn.addEventListener('click', function () { cerrar(true); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { cerrar(false); }); });
    document.addEventListener('keydown', function (e) {
      if (!panel.classList.contains('is-abierto')) return;
      if (e.key === 'Escape') cerrar(true);
      if (e.key === 'Tab') {
        var foc = $$('a, button', panel), pri = foc[0], ult = foc[foc.length - 1];
        if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
        else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
      }
    });
  }

  /* ---------- Apariciones y trazos ---------- */
  if ('IntersectionObserver' in window && !reducir) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visto', 'is-trazado'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$('.aparece, .traza-al-ver').forEach(function (el) { io.observe(el); });
  } else {
    $$('.aparece, .traza-al-ver').forEach(function (el) { el.classList.add('is-visto', 'is-trazado'); });
  }

  /* ---------- Plano de la E (si existe en la página) ---------- */
  var plano = $('#plano-portada');
  if (plano) {
    var vbAncho = plano.getAttribute('viewBox'), mq = window.matchMedia('(max-width: 1024px)');
    var ajustarVista = function () { plano.setAttribute('viewBox', mq.matches ? '-24 -88 320 584' : vbAncho); };
    ajustarVista(); if (mq.addEventListener) mq.addEventListener('change', ajustarVista);
    var piezas = $$('.pieza, .rotulo', plano).concat($$('.portada__leyenda .rotulo'));
    if (reducir) {
      plano.classList.add('is-trazado'); piezas.forEach(function (p) { p.classList.add('is-puesta'); });
    } else {
      requestAnimationFrame(function () {
        plano.classList.add('is-trazado');
        piezas.forEach(function (p) {
          var o = parseInt(p.getAttribute('data-orden'), 10) || 0;
          setTimeout(function () { p.classList.add('is-puesta'); }, 700 + o * 260);
        });
      });
    }
  }

  /* ---------- Índice de programas: buscador + filtros combinados. Las filas las monta catalogo.js ---------- */
  var CAT = window.ENAE_CATALOGO;
  var cuadro = $('#cuadro-inicios');
  var mostrarTodos = false;
  var LIMITE = 14;
  var inputBuscar = $('#inicios-buscar');
  var btnMas = $('#inicios-mas');
  var btnLimpiar = $('#inicios-limpiar');

  function normalizar(txt) {
    return (txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }

  function filasCuadro() {
    if (!cuadro) return [];
    var cards = $$('.fila, .prog-card', cuadro);
    if (cards.length) return cards;
    var items = $$('.prog-ac', cuadro);
    return items.length ? items : $$('tbody tr', cuadro);
  }

  function setAcordeonEstado(item, abierto) {
    if (!item || !item.classList.contains('prog-ac')) return;
    item.setAttribute('data-state', abierto ? 'open' : 'closed');
    var btn = $('.prog-ac__btn', item);
    if (btn) btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  }

  function filtrar() {
    if (!cuadro) return;
    if (!CAT) { aplicarFiltros(); return; }
    CAT.montar();
    CAT.cambiar(function () { CAT.ordenar(); aplicarFiltros(); });
  }

  function aplicarFiltros() {
    var perfil = ($('input[name="perfil"]:checked') || {}).value || 'todos';
    var tipo = ($('input[name="tipo"]:checked') || {}).value || 'todos';
    var modo = ($('input[name="modo"]:checked') || {}).value || 'todos';
    var q = inputBuscar ? normalizar(inputBuscar.value) : '';
    var hayFiltro = perfil !== 'todos' || tipo !== 'todos' || modo !== 'todos' || q.length > 0;
    var coincidentes = [];

    filasCuadro().forEach(function (item) {
      var perfAttr = item.getAttribute('data-perfil') || '';
      var tipoAttr = item.getAttribute('data-tipo') || '';
      var modoAttr = item.getAttribute('data-modo') || '';
      var textoFila = normalizar(item.textContent + ' ' + (item.getAttribute('data-area') || ''));

      var ok = (perfil === 'todos' || perfAttr.split(' ').indexOf(perfil) > -1) &&
               (CAT ? CAT.esTipo(item, tipo) : tipo === 'todos' || tipoAttr === tipo) &&
               (modo === 'todos' || modoAttr.split(' ').indexOf(modo) > -1) &&
               (!q || (CAT ? CAT.coincide(item, q) : textoFila.indexOf(q) > -1));
      if (ok) coincidentes.push(item);
      item.hidden = true;
    });

    var visibles = (mostrarTodos || hayFiltro) ? coincidentes.length : Math.min(coincidentes.length, LIMITE);
    var hayAbiertoVisible = false;
    for (var i = 0; i < visibles; i++) {
      coincidentes[i].hidden = false;
      if (coincidentes[i].getAttribute('data-state') === 'open') hayAbiertoVisible = true;
    }
    if (visibles > 0 && !hayAbiertoVisible && coincidentes[0].classList.contains('prog-ac')) {
      filasCuadro().forEach(function (it) { setAcordeonEstado(it, false); });
      setAcordeonEstado(coincidentes[0], true);
    }

    var cuenta = $('#inicios-cuenta');
    if (cuenta) {
      if (coincidentes.length === 0) cuenta.textContent = '0 programas encontrados';
      else if (visibles < coincidentes.length) cuenta.textContent = 'Mostrando ' + visibles + ' de ' + coincidentes.length + ' programas';
      else cuenta.textContent = coincidentes.length === 1 ? '1 programa' : coincidentes.length + ' programas';
    }
    var vacio = $('#inicios-vacio');
    if (vacio) vacio.hidden = coincidentes.length > 0;
    cuadro.hidden = coincidentes.length === 0;

    if (btnLimpiar) btnLimpiar.hidden = !hayFiltro;
    var activosTxt = $('#filtros-activos-txt');
    if (activosTxt) {
      var nAct = (perfil !== 'todos' ? 1 : 0) + (tipo !== 'todos' ? 1 : 0) + (modo !== 'todos' ? 1 : 0);
      activosTxt.textContent = nAct ? nAct + (nAct === 1 ? ' filtro activo' : ' filtros activos') : 'Mostrar / ocultar';
    }
    if (btnMas) {
      if (!hayFiltro && coincidentes.length > LIMITE) {
        btnMas.hidden = false;
        btnMas.textContent = mostrarTodos ? 'Mostrar menos programas' : 'Ver todos los ' + coincidentes.length + ' programas';
      } else {
        btnMas.hidden = true;
      }
    }
  }

  if (cuadro) {
    /* Acordeón exclusivo y colapsable en programas (#cuadro-inicios) */
    cuadro.addEventListener('click', function (e) {
      var btn = e.target.closest('.prog-ac__btn');
      if (btn) {
        var item = btn.closest('.prog-ac');
        if (!item) return;
        var estabaAbierto = item.getAttribute('data-state') === 'open';
        filasCuadro().forEach(function (it) { setAcordeonEstado(it, false); });
        if (!estabaAbierto) setAcordeonEstado(item, true);
        return;
      }
      var linkProg = e.target.closest('[data-elegir-prog]');
      if (linkProg) {
        var nombreProg = linkProg.getAttribute('data-elegir-prog') || '';
        var sel = $('#f-prog');
        if (sel && nombreProg) {
          var opt = $$('option', sel).find(function (o) {
            return normalizar(o.textContent).indexOf(normalizar(nombreProg).slice(0, 18)) > -1;
          });
          if (opt) sel.value = opt.value || opt.textContent;
        }
      }
    });

    var filtrosWrap = $('#inicios-filtros-wrap');
    if (filtrosWrap) {
      var mqMovil = window.matchMedia('(max-width: 720px)');
      var syncFiltrosMovil = function () { filtrosWrap.open = !mqMovil.matches; };
      syncFiltrosMovil();
      if (mqMovil.addEventListener) mqMovil.addEventListener('change', syncFiltrosMovil);
    }
    $$('input[name="perfil"], input[name="tipo"], input[name="modo"], #inicios-orden').forEach(function (i) {
      i.addEventListener('change', filtrar);
    });
    if (inputBuscar) inputBuscar.addEventListener('input', filtrar);
    if (btnMas) btnMas.addEventListener('click', function () { mostrarTodos = !mostrarTodos; filtrar(); });

    function resetearFiltros() {
      var p = $('input[name="perfil"][value="todos"]'); if (p) p.checked = true;
      var t = $('input[name="tipo"][value="todos"]'); if (t) t.checked = true;
      var m = $('input[name="modo"][value="todos"]'); if (m) m.checked = true;
      if (inputBuscar) inputBuscar.value = '';
      mostrarTodos = false;
      filtrar();
    }
    var reset = $('#inicios-reset');
    if (reset) reset.addEventListener('click', resetearFiltros);
    if (btnLimpiar) btnLimpiar.addEventListener('click', resetearFiltros);

    /* Delegado en el documento: el menú crea sus enlaces al abrirse */
    document.addEventListener('click', function (e) {
      var enlace = e.target.closest('[data-ir-inicios-tipo]');
      if (!enlace) return;
      var radioTipo = $('input[name="tipo"][value="' + enlace.getAttribute('data-ir-inicios-tipo') + '"]');
      if (!radioTipo) return;
      e.preventDefault();
      var m = $('input[name="modo"][value="todos"]'); if (m) m.checked = true;
      if (inputBuscar) inputBuscar.value = enlace.getAttribute('data-ir-buscar') || '';
      radioTipo.checked = true;
      filtrar();
      var sec = $('#inicios');
      if (sec) sec.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' });
      setTimeout(function () {
        var tit = $('#titulo-inicios');
        if (tit) { tit.setAttribute('tabindex', '-1'); tit.focus({ preventScroll: true }); }
      }, reducir ? 0 : 500);
    });

    filtrar();
  }

  /* Buscador de portada: lleva el momento elegido al cuadro */
  var buscador = $('#portada-buscador');
  if (buscador) buscador.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = ($('input[name="momento"]:checked', buscador) || {}).value || 'todos';
    var destino = $('input[name="perfil"][value="' + m + '"]');
    if (destino) destino.checked = true;
    var tipoTodos = $('input[name="tipo"][value="todos"]'); if (tipoTodos) tipoTodos.checked = true;
    var modoTodos = $('input[name="modo"][value="todos"]'); if (modoTodos) modoTodos.checked = true;
    if (inputBuscar) inputBuscar.value = '';
    filtrar();
    var sec = $('#inicios');
    if (sec) sec.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' });
    setTimeout(function () {
      var t = $('#titulo-inicios');
      if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    }, reducir ? 0 : 550);
  });

  /* ---------- Semana: aula o directo ---------- */
  $$('.semana__modo button').forEach(function (b) {
    b.addEventListener('click', function () {
      var modo = b.getAttribute('data-modo');
      $$('.semana__modo button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-aula]').forEach(function (el) {
        var v = el.getAttribute('data-' + modo);
        if (!v) return;
        if (el.tagName === 'IMG') {
          el.style.opacity = 0;
          setTimeout(function () { el.src = v; el.alt = el.getAttribute('data-alt-' + modo) || el.alt; el.style.opacity = 1; }, reducir ? 0 : 220);
        } else {
          el.textContent = v;
        }
      });
    });
  });

  /* ---------- Formularios (validan, no envían) ---------- */
  $$('form[data-lead], #formulario').forEach(function (form) {
    var reglas = {
      nombre: function (v) { return v.trim().length > 1 ? '' : 'Escribe tu nombre.'; },
      tel: function (v) { return /^[+\d][\d\s]{7,}$/.test(v.trim()) ? '' : 'Escribe un teléfono de al menos 9 cifras.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Revisa el correo: falta la @ o el dominio.'; },
      programa: function (v) { return v ? '' : 'Elige un programa o «Todavía no lo sé».'; }
    };
    function validar(campo) {
      var regla = reglas[campo.name]; if (!regla) return true;
      var msg = regla(campo.value), caja = campo.closest('.campo'), err = $('.error', caja);
      if (caja) caja.classList.toggle('is-error', !!msg);
      if (err) err.textContent = msg;
      campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err && err.id) campo.setAttribute('aria-describedby', err.id);
      return !msg;
    }
    $$('input, select', form).forEach(function (c) {
      c.addEventListener('blur', function () { if (c.value) validar(c); });
      c.addEventListener('input', function () { if (c.closest('.campo') && c.closest('.campo').classList.contains('is-error')) validar(c); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var primero = null;
      $$('input[name], select[name]', form).forEach(function (c) { if (!validar(c) && !primero) primero = c; });
      if (primero) { primero.focus(); return; }
      var nombre = (form.nombre && form.nombre.value.trim().split(' ')[0]) || '';
      // La ficha tiene el formulario en la portada y en el cierre: enviado uno, el otro también queda hecho
      $$('form[data-lead], #formulario').forEach(function (f) {
      var existente = $('.formulario__ok', f);
      if (existente) existente.remove();
      var ok = document.createElement('div');
      ok.className = 'formulario__ok'; ok.setAttribute('role', 'status'); ok.tabIndex = -1;
      ok.innerHTML = '<h4></h4><p>Prototipo: el formulario valida tus datos pero no envía nada. En la web real, recibirías el programa en tu correo en unos minutos.</p>';
      ok.querySelector('h4').textContent = 'Listo, ' + nombre + '.';
      $$('.campo, .casilla, .formulario__envio, .formulario__sub', f).forEach(function (el) { el.hidden = true; });
      f.appendChild(ok);
      if (f === form) ok.focus();
      });
    });
  });

  /* ---------- Ficha: subnavegación activa ---------- */
  var subnav = $('.subnav');
  if (subnav && 'IntersectionObserver' in window) {
    var enlaces = $$('a', subnav);
    var io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        enlaces.forEach(function (a) {
          var act = a.getAttribute('href') === '#' + en.target.id;
          if (act) { a.setAttribute('aria-current', 'true'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    enlaces.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) io2.observe(s); });
  }

  /* ---------- Ficha: en móvil el plan empieza plegado, para no alargar la página ---------- */
  if (window.matchMedia('(max-width: 720px)').matches) {
    $$('#plan details[open]').forEach(function (d) { d.removeAttribute('open'); });
  }

  /* ---------- Ficha: ¿es para ti? ---------- */
  var test = $('#es-para-ti');
  if (test) {
    var res = $('#es-para-ti-resultado');
    test.addEventListener('change', function () {
      var r = $$('input:checked', test).map(function (i) { return i.value; });
      if (r.length < 3) { res.hidden = true; return; }
      var si = r.filter(function (v) { return v === 'si'; }).length;
      var t, p;
      if (si === 3) { t = 'Encajas con el perfil de este máster.'; p = 'El siguiente paso es la entrevista de admisión: gratuita y sin compromiso.'; }
      else if (si === 2) { t = 'Encajas, con un matiz.'; p = 'Comenta con admisiones la respuesta que no encaja: hay casos que se resuelven con un módulo de nivelación o con otro formato.'; }
      else { t = 'Puede que otro programa te encaje mejor.'; p = 'Mira los másteres para quien acaba la carrera o habla 15 minutos con admisiones.'; }
      $('h3', res).textContent = t; $('p', res).textContent = p; res.hidden = false;
    });
  }

  /* ---------- Destacados de la portada (lista editorial, control manual) ----------
     Misma idea que el banner de enae.es: ENAE elige qué se destaca y en qué orden, sea un máster,
     un evento de la agenda, un ranking o una noticia. Cada pieza:
       tipo   Máster · Agenda · Empresas · Ranking · Noticia (va en la etiqueta)
       dato   [grande, pequeño] en el bloque granate: una fecha, un puesto…
       hasta  opcional, AAAA-MM-DD: a partir del día siguiente la pieza desaparece sola
     Contenido tomado de enae.es (banner y portada) el 18/12/2026. No hay avance automático. */
  var heroEventos = $('#hero-eventos');
  if (heroEventos) {
    var DESTACADOS = [
      { tipo: 'Máster', detalle: 'Inicio enero 2027', dato: ['29', 'ene 2027'], title: 'Máster en Dirección de Negocios Internacionales con IA', meta: 'Con la Cámara de Comercio de Murcia · Plazas limitadas', href: 'programa.html' },
      { tipo: 'Empresas', detalle: 'Red de contactos', dato: ['21', 'dic'], title: 'Quién es Quién en la Región de Murcia 2026', meta: 'Red de contactos empresariales de la Región · Inscripción hasta el 21 de diciembre', href: 'https://empresas.enae.es/login', hasta: '2026-12-21' },
      { tipo: 'Ranking', detalle: 'QS', dato: ['2.º', 'mundo'], title: 'International Trade, 2.º del mundo en contenido del programa', meta: 'El criterio con más peso del ranking QS (30 %) · 34.º global', href: 'https://www.enae.com/master/master-international-trade' },
      { tipo: 'Ranking', detalle: 'El Mundo', dato: ['2.º', 'España'], title: 'International Trade y Agronegocios, entre los mejores másteres online', meta: '2.º en Comercio internacional y 4.º en Medio ambiente', href: 'https://www.enae.es/ranking-de-los-masters-mejor-valorados' },
      { tipo: 'Noticia', detalle: 'Jornadas de la Solidaridad', dato: ['14', 'dic'], title: 'Más de 100 personas participan en el III ENAE Chess Open Solidario', meta: 'Organizado junto con el Club Thader Chess', href: 'https://www.enae.es/actualidad/jornada-solidaria-enae-2026' }
    ];
    var hoyDest = new Date().toISOString().slice(0, 10);
    DESTACADOS = DESTACADOS.filter(function (d) { return !d.hasta || d.hasta >= hoyDest; });

    var evIdx = 0;
    var evCard = $('#he-ev-card'), evFecha = $('#he-ev-fecha'), evTag = $('#he-ev-tag');
    var evTit = $('#he-ev-titulo'), evMeta = $('#he-ev-meta'), evCount = $('#he-ev-count');
    var evPrev = $('#he-ev-prev'), evNext = $('#he-ev-next'), evPuntos = $('#he-ev-puntos');
    var dosCifras = function (n) { return String(n).padStart(2, '0'); };

    function pintarPuntos() {
      if (!evPuntos) return;
      evPuntos.innerHTML = DESTACADOS.map(function (d, i) {
        return '<button type="button" data-dest="' + i + '" aria-label="' + d.tipo + ': ' + d.title.replace(/"/g, '&quot;') + '"></button>';
      }).join('');
    }
    function renderHeroEvent() {
      var d = DESTACADOS[evIdx];
      if (!d) return;
      var externo = /^https?:/.test(d.href);
      if (evCard) {
        evCard.setAttribute('href', d.href);
        evCard.setAttribute('data-tipo', d.tipo.toLowerCase());
        if (externo) { evCard.setAttribute('rel', 'noopener'); } else { evCard.removeAttribute('rel'); }
        evCard.classList.remove('is-entra'); void evCard.offsetWidth; evCard.classList.add('is-entra');
      }
      if (evFecha) evFecha.innerHTML = '<strong>' + d.dato[0] + '</strong><span>' + d.dato[1] + '</span>';
      if (evTag) evTag.textContent = d.tipo + ' · ' + d.detalle;
      if (evTit) evTit.textContent = d.title;
      if (evMeta) evMeta.textContent = d.meta;
      if (evCount) evCount.textContent = dosCifras(evIdx + 1) + ' / ' + dosCifras(DESTACADOS.length);
      if (evPuntos) $$('button', evPuntos).forEach(function (b, i) { b.setAttribute('aria-current', String(i === evIdx)); });
    }
    function stepHeroEvent(d) {
      evIdx = (evIdx + d + DESTACADOS.length) % DESTACADOS.length;
      renderHeroEvent();
    }
    if (evPrev) evPrev.addEventListener('click', function () { stepHeroEvent(-1); });
    if (evNext) evNext.addEventListener('click', function () { stepHeroEvent(1); });
    if (evPuntos) evPuntos.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      evIdx = parseInt(b.getAttribute('data-dest'), 10); renderHeroEvent();
    });
    heroEventos.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { stepHeroEvent(1); } else if (e.key === 'ArrowLeft') { stepHeroEvent(-1); }
    });
    /* ENAE Studio puede añadir el próximo máster que empieza. Entra en segundo lugar y no sustituye
       a ninguna pieza elegida a mano; si ya está destacado, no se duplica. */
    window.ENAE_HERO_EVENTS_SYNC = function (vivo) {
      if (!vivo || !vivo.title) return;
      DESTACADOS = DESTACADOS.filter(function (d) { return !d.auto; });
      var yaEsta = DESTACADOS.some(function (d) { return d.title.toLowerCase() === vivo.title.toLowerCase(); });
      if (!yaEsta) {
        DESTACADOS.splice(1, 0, { auto: true, tipo: 'Máster', detalle: 'Próximo inicio', dato: [vivo.day, vivo.mon.toLowerCase()], title: vivo.title, meta: vivo.meta, href: vivo.href });
      }
      evIdx = Math.min(evIdx, DESTACADOS.length - 1);
      pintarPuntos(); renderHeroEvent();
    };
    pintarPuntos();
    renderHeroEvent();
  }

  /* ---------- Orientador interactivo en 30 segundos (#orientador, bajo demanda) ---------- */
  var orientador = $('#orientador');
  var oriToggle = $('#orientador-toggle');
  if (orientador) {
    function setOrientadorAbierto(abierto) {
      orientador.hidden = !abierto;
      if (oriToggle) oriToggle.setAttribute('aria-expanded', String(abierto));
    }
    if (oriToggle) {
      oriToggle.addEventListener('click', function () {
        setOrientadorAbierto(orientador.hidden);
        if (!orientador.hidden) {
          var firstOpt = $('.orientador__opt', orientador);
          if (firstOpt) firstOpt.focus();
        }
      });
    }
    $$('a[href$="#orientador"]').forEach(function (a) {
      a.addEventListener('click', function () { setOrientadorAbierto(true); });
    });
    if (location.hash === '#orientador') setOrientadorAbierto(true);
    var ORI_AREAS = {
      fin: { label: 'Finanzas', m: ['Máster en Finanzas, Fintech y Control Estratégico', 'Próxima edición', '#inicios'], mba: ['MBA + Máster en Dirección Financiera', 'Próxima edición', '#inicios'] },
      mkt: { label: 'Marketing', m: ['Máster en IA Agéntica aplicada al Marketing', '26 ene 2027', '#inicios'], mba: ['Máster en IA Agéntica aplicada al Marketing', '26 ene 2027', '#inicios'] },
      ia: { label: 'IA y datos', m: ['Máster en Inteligencia Artificial y Data Science', '14 oct 2027', '#inicios'], mba: ['Máster en Big Data for Business', 'Próxima edición', 'programa.html'] },
      int: { label: 'Negocio internacional', m: ['Máster en Dirección de Negocios Internacionales con IA', '29 ene 2027', 'programa.html'], mba: ['Máster en Dirección de Negocios Internacionales con IA', '29 ene 2027', 'programa.html'] },
      ops: { label: 'Logística y operaciones', m: ['Máster Universitario en Logística y Dirección de Operaciones', '16 sep 2027', '#inicios'], mba: ['Máster Universitario en Logística y Dirección de Operaciones', '16 sep 2027', '#inicios'] },
      rh: { label: 'Personas y RR. HH.', m: ['Máster en Recursos Humanos, IA y Talento Digital', 'Próxima edición', '#inicios'], mba: ['Máster en Recursos Humanos, IA y Talento Digital', 'Próxima edición', '#inicios'] },
      agro: { label: 'Agronegocios', m: ['Máster Universitario en Dirección de Agronegocios', 'Próxima edición', '#inicios'], mba: ['Máster Universitario en Dirección de Agronegocios', 'Próxima edición', '#inicios'] },
      risk: { label: 'Riesgos', m: ['Máster Universitario en Gestión de Riesgos en las Organizaciones', 'Próxima edición', '#inicios'], mba: ['Máster Universitario en Gestión de Riesgos en las Organizaciones', 'Próxima edición', '#inicios'] }
    };
    var oriExec = {
      name: 'Global Executive MBA',
      start: '20 sep 2027 · Virtual Live',
      href: '#inicios'
    };
    var oriLevel = null;
    var q1Box = $('#orientador-q1'), q2Box = $('#orientador-q2'), resBox = $('#orientador-res');
    var oriTit = $('#orientador-t'), oriPaso = $('#orientador-paso'), oriBar = $('#orientador-barra-fill');
    var recNom = $('#orientador-rec-nombre'), recWhy = $('#orientador-rec-why'), recStart = $('#orientador-rec-start');
    var recVer = $('#orientador-rec-ver'), recCta = $('#orientador-rec-cta');

    function setOriStep(step) {
      if (q1Box) q1Box.hidden = step !== 1;
      if (q2Box) q2Box.hidden = step !== 2;
      if (resBox) resBox.hidden = step !== 3;
      if (oriPaso) oriPaso.textContent = step === 3 ? 'Resultado' : 'Paso ' + step + ' de 2';
      if (oriBar) oriBar.style.width = step === 1 ? '33%' : (step === 2 ? '66%' : '100%');
      if (oriTit) oriTit.textContent = step === 1 ? '¿En qué punto de tu carrera estás?' : (step === 2 ? '¿Qué área quieres impulsar?' : 'Tu itinerario recomendado');
    }

    $$('.orientador__opt', orientador).forEach(function (btn) {
      btn.addEventListener('click', function () {
        oriLevel = btn.getAttribute('data-level') || 'jr';
        setOriStep(2);
      });
    });

    $$('.orientador__chip', orientador).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-area-pick');
        var a = ORI_AREAS[key];
        if (!a) return;
        var rec;
        if (oriLevel === 'exec') {
          rec = {
            name: oriExec.name,
            start: oriExec.start,
            href: oriExec.href,
            why: 'Pensado para perfiles directivos que lideran equipos y buscan una visión global sin dejar de trabajar, complementable con ' + a.label.toLowerCase() + '.'
          };
        } else if (oriLevel === 'mid') {
          rec = {
            name: a.mba[0],
            start: 'Inicio: ' + a.mba[1],
            href: a.mba[2],
            why: 'Con tu experiencia, combinar la especialización en ' + a.label.toLowerCase() + ' con visión directiva e IA te prepara para el siguiente salto profesional.'
          };
        } else {
          rec = {
            name: a.m[0],
            start: 'Inicio: ' + a.m[1],
            href: a.m[2],
            why: 'Especialización práctica con empresas socias en el aula y bolsa de empleo oficial para impulsar tu carrera en ' + a.label.toLowerCase() + '.'
          };
        }
        if (recNom) recNom.textContent = rec.name;
        if (recWhy) recWhy.textContent = rec.why;
        if (recStart) recStart.textContent = rec.start;
        if (recVer) recVer.setAttribute('href', rec.href);
        if (recCta) {
          recCta.setAttribute('data-sel-prog', rec.name);
        }
        setOriStep(3);
      });
    });

    if (recCta) {
      recCta.addEventListener('click', function () {
        var prog = recCta.getAttribute('data-sel-prog');
        var sel = $('#f-prog');
        if (sel && prog) {
          var opt = $$('option', sel).find(function (o) { return o.textContent.toLowerCase().indexOf(prog.toLowerCase().slice(0, 18)) > -1; });
          if (opt) sel.value = opt.value || opt.textContent;
        }
      });
    }
    var btnOriBack = $('#orientador-back'), btnOriRestart = $('#orientador-restart');
    if (btnOriBack) btnOriBack.addEventListener('click', function () { setOriStep(1); });
    if (btnOriRestart) btnOriRestart.addEventListener('click', function () { oriLevel = null; setOriStep(1); });

    window.ENAE_ORIENTADOR_SYNC = function (liveMap, liveExec) {
      if (liveMap) {
        Object.keys(liveMap).forEach(function (k) {
          if (ORI_AREAS[k]) {
            if (liveMap[k].m) ORI_AREAS[k].m = liveMap[k].m;
            if (liveMap[k].mba) ORI_AREAS[k].mba = liveMap[k].mba;
          }
        });
      }
      if (liveExec) oriExec = liveExec;
    };
  }

  /* ---------- Próximos eventos: retira solos los pasados y deja tres como máximo ---------- */
  var agendaLista = $('#act-agenda-lista');
  if (agendaLista) {
    var hoyAg = new Date().toISOString().slice(0, 10), quedan = 0;
    $$('[data-hasta]', agendaLista).forEach(function (ev) {
      var vigente = ev.getAttribute('data-hasta') >= hoyAg && quedan < 3;
      ev.hidden = !vigente; if (vigente) quedan++;
    });
    var agendaVacio = $('#act-agenda-vacio');
    if (agendaVacio) agendaVacio.hidden = quedan > 0;
  }

  /* ---------- API pública para rehidratación viva desde ENAE Studio ---------- */
  window.ENAE_OBRA_REFRESH = function () {
    pintarEstados();
    if (cuadro) filtrar();
  };
})();
