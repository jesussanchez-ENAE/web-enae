/* ENAE Web · Puente de datos en vivo con ENAE Studio (/shared/enae-data.js + /api/calendars)
 * Cuando la web se sirve dentro de ENAE Studio (/apps/web-enae/), hidrata automáticamente:
 * - Catálogo completo de programas, precios, FUNDAE y fechas reales (knowledge/programs.json + calendarios-masters.json)
 * - Ficha dinámica de cualquier programa vía programa.html?id=<program.id> (módulos, ECTS, claustro, horario, precios, dossier)
 * - Rankings oficiales y sellos (knowledge/rankings.json)
 * - Datos de marca y textos legales oficiales (knowledge/brand.json + knowledge/legal.json)
 * Fuera de ENAE Studio (modo estático), no altera nada y mantiene el contenido de respaldo. */
(function () {
  'use strict';

  function bootWithEnaeData(cb) {
    if (window.ENAE && window.ENAE.ready) { cb(); return; }
    // Solo cargar /shared/enae-data.js cuando se sirve dentro de ENAE Studio (/apps/...)
    if (location.pathname.indexOf('/apps/') !== 0) return;
    var s = document.createElement('script');
    s.src = '/shared/enae-data.js';
    s.async = false;
    s.onload = function () { if (window.ENAE && window.ENAE.ready) cb(); };
    document.head.appendChild(s);
  }

  function initStudioSync() {
  if (!window.ENAE || !window.ENAE.ready) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var fmtEur = function (n) { return typeof n === 'number' && !isNaN(n) ? new Intl.NumberFormat('es-ES').format(n) + ' €' : ''; };
  var fmtDayMonth = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
  var fmtLong = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

  function parseIso(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
    var d = new Date(iso.slice(0, 10) + 'T00:00:00');
    return isNaN(d.getTime()) ? null : d;
  }

  function clasificarTipo(p) {
    var t = norm(p.type || '');
    var n = norm(p.name || '');
    if (p.kind === 'curso') return 'curso';
    if (n.indexOf('executive') > -1 || n.indexOf('mba') > -1 && t.indexOf('executive') > -1 || n.indexOf('magistrae') > -1 || n.indexOf('liderazgo') > -1) return 'executive';
    if (t.indexOf('oficial') > -1 || n.indexOf('universitario') > -1) return 'universitario';
    return 'master';
  }

  function clasificarPerfil(p, tipo) {
    if (tipo === 'executive') return 'dirijo crecer equipo';
    if (tipo === 'curso') return 'crecer dirijo equipo';
    return 'carrera crecer';
  }

  function clasificarModos(p) {
    var m = [];
    if (p.campus && p.campus !== '—') m.push('presencial');
    if (p.virtual && p.virtual !== '—') m.push('virtual');
    if (norm(p.type + ' ' + (p.desc || '')).indexOf('semipresencial') > -1) m.push('semipresencial');
    return m.length ? m : ['presencial', 'virtual'];
  }

  function normPrecio(str) {
    if (!str) return '';
    return String(str)
      .replace(/(\d{1,3}),(\d{3})(?=\s*€)/g, '$1.$2')
      .replace(/\b(\d)(\d{3})(?=\s*€)/g, '$1.$2');
  }

  function formatoLegible(p) {
    var hasC = p.campus && p.campus !== '—';
    var hasV = p.virtual && p.virtual !== '—';
    // Másters: el primer precio vale para Presencial y Virtual Live; el segundo es Virtual Live + inmersión en España
    if (hasC && hasV && p.kind === 'master') return 'Presencial o Virtual Live: ' + normPrecio(p.campus) + ' · Virtual Live + inmersión: ' + normPrecio(p.virtual);
    if (hasC && hasV) return 'Presencial (' + normPrecio(p.campus) + ') · Virtual Live (' + normPrecio(p.virtual) + ')';
    if (hasC) return 'Presencial · ' + normPrecio(p.campus);
    if (hasV) return 'Virtual Live · ' + normPrecio(p.virtual);
    if (p.price) return fmtEur(p.price) + (p.fundae ? ' · Bonificable FUNDAE (' + fmtEur(p.priceFundae) + ')' : '');
    return 'Por confirmar';
  }

  function buscarCalendario(p, cals) {
    if (!Array.isArray(cals) || !cals.length) return null;
    var sheet = p.calendar && p.calendar.sheet;
    if (sheet) {
      var bySheet = cals.find(function (c) { return c.sheet === sheet; });
      if (bySheet) return bySheet;
    }
    var pn = norm(p.name);
    return cals.find(function (c) {
      var cn = norm(c.programName);
      return cn && (pn.indexOf(cn) > -1 || cn.indexOf(pn) > -1);
    }) || null;
  }

  function resolverMediaStudio(ref, appBase) {
    if (!ref) return '';
    var s = String(ref).trim();
    if (/^(https?:|data:|\/)/i.test(s)) return s;
    if (/^[a-f0-9]{24,64}$/i.test(s)) return '/_blob/' + s;
    if (s.indexOf('./fig/') === 0) return '/apps/dossiers-cursos/' + s.slice(2);
    if (s.indexOf('./img/') === 0) return (appBase || '/apps/dossiers-masters/') + s.slice(2);
    return (appBase || '/apps/dossiers-masters/') + s.replace(/^\.\//, '');
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function buscarDossier(p, dossiers, courseDossiers) {
    var pn = norm(p.name);
    var isEn = p.lang === 'EN';
    var matchFrom = function (list, kind, base) {
      if (!Array.isArray(list) || !list.length) return null;
      var byUrl = p.dossier && p.dossier.url ? list.find(function (d) {
        return d.id && (p.dossier.url.indexOf(d.id) > -1);
      }) : null;
      if (byUrl) {
        return { kind: kind, id: byUrl.id, url: base + '?id=' + encodeURIComponent(byUrl.id), data: byUrl.data || byUrl, appBase: base };
      }
      var exact = list.find(function (d) {
        var dn = norm((d.data && (d.data.programa || d.data.name)) || d.programa || d.name || '');
        var dl = String((d.data && d.data.lang) || d.lang || '').toUpperCase();
        if (dl && ((isEn && dl !== 'EN' && dl !== 'EN ') || (!isEn && dl === 'EN'))) return false;
        return dn && (pn === dn || pn.indexOf(dn) > -1 || dn.indexOf(pn) > -1);
      });
      if (exact) {
        var did = exact.id || '';
        return { kind: kind, id: did, url: did ? base + '?id=' + encodeURIComponent(did) : base, data: exact.data || exact, appBase: base };
      }
      return null;
    };
    if (p.kind === 'curso') {
      return matchFrom(courseDossiers, 'curso', '/apps/dossiers-cursos/') || matchFrom(dossiers, 'master', '/apps/dossiers-masters/');
    }
    return matchFrom(dossiers, 'master', '/apps/dossiers-masters/') || matchFrom(courseDossiers, 'curso', '/apps/dossiers-cursos/');
  }

  function pickImageForProgram(p, bankItems) {
    if (!Array.isArray(bankItems) || !bankItems.length) return null;
    var text = norm((p.area || '') + ' ' + (p.name || ''));
    var catRules = [
      { rx: /agronegocio|agro|campo|hidrico|precision/, cat: 'agronegocios' },
      { rx: /automat|n8n|make/, cat: 'automatizacion' },
      { rx: /inteligencia artificial|\bia\b|data science|business intelligence|analytics|vision/, cat: 'inteligencia artificial' },
      { rx: /internacional|trade|logist|supply|export/, cat: 'internacional' },
      { rx: /finanz|fintech|control|riesg/, cat: 'finanzas' },
      { rx: /fiscal|tribut|asesor/, cat: 'fiscal' },
      { rx: /marketing|comercial|venta/, cat: 'marketing' },
      { rx: /rrhh|personas|talento/, cat: 'rrhh' },
      { rx: /executive|mba|liderazgo|magistrae|consejo/, cat: 'executive' },
      { rx: /business|direccion|estrategia/, cat: 'business' }
    ];
    var targetCat = '';
    for (var i = 0; i < catRules.length; i++) {
      if (catRules[i].rx.test(text)) { targetCat = catRules[i].cat; break; }
    }
    var valid = bankItems.filter(function (it) {
      return it && it.url && /^(JPG|JPEG|PNG|WEBP)$/i.test(it.ext || '') && (!it.sizeBytes || (it.sizeBytes > 10000 && it.sizeBytes <= 6500000));
    });
    if (!valid.length) return null;
    var pool = targetCat ? valid.filter(function (it) { return norm(it.category).indexOf(targetCat) > -1 || norm(it.title).indexOf(targetCat) > -1; }) : [];
    if (!pool.length) pool = valid.filter(function (it) { return norm(it.category) !== 'general'; });
    if (!pool.length) pool = valid;
    pool.sort(function (a, b) { return (a.sizeBytes || 9e9) - (b.sizeBytes || 9e9); });
    return pool[0] || null;
  }

  function pintarBadgeStudio(info) {
    var base = $('.pie__base');
    if (!base || $('.studio-live-pill', base)) return;
    var pill = document.createElement('span');
    pill.className = 'studio-live-pill';
    pill.style.cssText = 'display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border:1px solid rgba(255,255,255,.32);border-radius:4px;font:700 12px/1.6 var(--f-texto);color:#fff;background:rgba(169,24,49,.35);';
    pill.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#a91831;box-shadow:0 0 0 2px #fff;display:inline-block"></span>' + esc(info);
    base.appendChild(pill);
  }

  function pickLocalImgForProgram(p) {
    var text = norm((p.area || '') + ' ' + (p.name || ''));
    if (/agronegocio|agro/.test(text)) return 'img/recurso-edificio-enae.jpg';
    if (/inteligencia artificial|\bia\b|marketing|big data/.test(text)) return 'img/recurso-ia-ponencia.jpg';
    if (/internacional|trade|export/.test(text)) return 'img/recurso-campus-banderas.jpg';
    if (/logist|operaciones|supply/.test(text)) return 'img/recurso-red-empresas.jpg';
    if (/executive|mba|liderazgo|magistrae/.test(text)) return 'img/recurso-executive.jpg';
    if (/data|analytics|power bi|online/.test(text)) return 'img/recurso-online.jpg';
    if (/fiscal|tribut/.test(text)) return 'img/recurso-edificio-fachada.jpg';
    if (/riesg|finanz|tesor/.test(text)) return 'img/recurso-estrategia.jpg';
    return 'img/recurso-direccion.jpg';
  }

  function hidratarHome(progs, cals, ctx) {
    ctx = ctx || {};
    var promos = ctx.promos;
    var cuadroEl = $('#cuadro-inicios');
    var esTarjetas = cuadroEl && cuadroEl.classList.contains('progs-grid');
    var esAcordeon = cuadroEl && cuadroEl.classList.contains('acordeon-progs');
    var tbody = (!esTarjetas && !esAcordeon) ? $('#cuadro-inicios tbody') : null;
    if ((!esTarjetas && !esAcordeon && !tbody) || !progs.length) return;

    // Priorizar másteres principales (ES y EN) + cursos contrastados/con inicio
    var visibles = progs.filter(function (p) {
      if (p.kind === 'master') return p.rowType !== 'option';
      return p.verified || p.start || p.price;
    });

    // Ordenar: 1) Másteres/Executive con fecha futura, 2) Másteres próximos, 3) Cursos con fecha futura, 4) Resto de cursos
    var hoyIso = new Date().toISOString().slice(0, 10);
    visibles.sort(function (a, b) {
      var da = (a.calendar && a.calendar.startDate) || a.start || '';
      var db = (b.calendar && b.calendar.startDate) || b.start || '';
      var fa = a.kind === 'master' ? (da && da >= hoyIso ? 0 : 1) : (da && da >= hoyIso ? 2 : 3);
      var fb = b.kind === 'master' ? (db && db >= hoyIso ? 0 : 1) : (db && db >= hoyIso ? 2 : 3);
      if (fa !== fb) return fa - fb;
      if ((fa === 0 || fa === 2) && da !== db) return da < db ? -1 : 1;
      return (a.name || '').localeCompare(b.name || '', 'es');
    });

    var rowsHtml = visibles.map(function (p, idx) {
      var tipo = clasificarTipo(p);
      var perfil = clasificarPerfil(p, tipo);
      var modos = clasificarModos(p).join(' ');
      var iso = (p.calendar && p.calendar.startDate) || p.start || '';
      var d = parseIso(iso);
      var fechaCorta = d
        ? fmtDayMonth.format(d).replace('.', '') + ' ' + d.getFullYear()
        : 'Próxima ed.';
      var fechaLarga = d
        ? fmtDayMonth.format(d).replace('.', '') + ' ' + d.getFullYear()
        : 'Próxima edición' + (p.duration ? ' · ' + p.duration : '');
      var fechaHtml = d
        ? '<strong>' + esc(fmtDayMonth.format(d).replace('.', '')) + '</strong><span>' + d.getFullYear() + '</span>'
        : '<strong class="sin-fecha">Próxima edición</strong><span>' + esc(p.duration || 'Por anunciar') + '</span>';
      var metaParts = [p.type || (p.kind === 'master' ? 'Máster' : 'Curso')];
      if (p.awarded) metaParts.push(p.awarded);
      if (p.area) metaParts.push(p.area);
      if (p.duration) metaParts.push(p.duration);
      if (p.lang === 'EN') metaParts.push('In English');
      var areaSearch = [p.area, p.type, p.awarded, p.parentMaster, p.lang, p.kind].filter(Boolean).join(' ');
      var estadoTxt = d ? 'Inscripción abierta' : 'Fecha por anunciar';
      var mbaPromo = promos && promos.byProgram && promos.byProgram.mba && promos.byProgram.mba.tag;
      var promoTag = (tipo === 'executive' && norm(p.name).indexOf('mba') > -1 && mbaPromo) ? mbaPromo : '';
      var href = 'programa.html?id=' + encodeURIComponent(p.id);
      if (esTarjetas) {
        var imgObj = pickImageForProgram(p, ctx.imageBank);
        var imgUrl = (imgObj && imgObj.url) || pickLocalImgForProgram(p);
        var mesAnio = d ? (new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(d).replace('.', '') + ' ' + d.getFullYear()) : '';
        var selloFecha = d
          ? '<span class="prog-card__fecha" aria-label="Inicio: ' + esc(fechaLarga) + '"><strong>' + d.getDate() + '</strong><span>' + esc(mesAnio) + '</span></span>'
          : '<span class="prog-card__fecha prog-card__fecha--sin"><span>Próxima ed.</span></span>';
        var tipoBadge = tipo === 'universitario' ? 'Máster oficial' : (tipo === 'executive' ? 'Executive' : (tipo === 'curso' ? 'Curso' : 'Máster propio'));
        var tipoCls = tipo === 'universitario' ? 'prog-card__tipo prog-card__tipo--oficial' : 'prog-card__tipo';
        var areaLinea = [p.area || (p.kind === 'master' ? 'Posgrado' : 'Especialización'), p.awarded, p.lang === 'EN' ? 'In English' : ''].filter(Boolean).join(' · ');
        return '<article class="prog-card" data-inicio="' + esc(d ? iso.slice(0, 10) : '') + '" data-perfil="' + esc(perfil) + '" data-tipo="' + esc(tipo) + '" data-modo="' + esc(modos) + '" data-lang="' + esc(p.lang || 'ES') + '" data-area="' + esc(areaSearch) + '">' +
          '<div class="prog-card__media">' +
            '<img src="' + esc(imgUrl) + '" alt="' + esc(p.name) + '" loading="lazy">' +
            selloFecha +
            '<span class="' + tipoCls + '">' + esc(tipoBadge) + '</span>' +
          '</div>' +
          '<div class="prog-card__body">' +
            '<p class="prog-card__area">' + esc(areaLinea) + (promoTag ? ' <span class="c-promo-tag">' + esc(promoTag) + '</span>' : '') + '</p>' +
            '<h3 class="prog-card__titulo"><a class="prog-card__link c-prog-link" href="' + href + '">' + esc(p.name) + '</a></h3>' +
            '<div class="prog-card__datos">' +
              '<span class="prog-card__modo">' + esc(formatoLegible(p)) + '</span>' +
              '<span class="estado">' + esc(estadoTxt) + '</span>' +
            '</div>' +
            '<div class="prog-card__pie">' +
              '<a class="prog-card__ver" href="' + href + '">Ver ficha <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
              '<a class="prog-card__cta" href="#contacto" data-elegir-prog="' + esc(p.name) + '">Recibe el programa</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }
      if (esAcordeon) {
        var open = idx === 0;
        var pid = 'prog-live-' + idx;
        return '<article class="prog-ac" data-state="' + (open ? 'open' : 'closed') + '" data-inicio="' + esc(d ? iso.slice(0, 10) : '') + '" data-perfil="' + esc(perfil) + '" data-tipo="' + esc(tipo) + '" data-modo="' + esc(modos) + '" data-lang="' + esc(p.lang || 'ES') + '" data-area="' + esc(areaSearch) + '">' +
          '<h3 class="prog-ac__head"><button type="button" class="prog-ac__btn" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="' + pid + '">' +
            '<span class="prog-ac__fecha">' + esc(fechaCorta) + '</span>' +
            '<span class="prog-ac__titulo">' + esc(p.name) + '</span>' +
          '</button></h3>' +
          '<div class="prog-ac__panel" id="' + pid + '"><div class="prog-ac__inner">' +
            '<p class="prog-ac__meta">' + esc(metaParts.join(' · ')) + (promoTag ? ' <span class="c-promo-tag">' + esc(promoTag) + '</span>' : '') + '</p>' +
            '<dl class="prog-ac__datos">' +
              '<div><dt>Inicio</dt><dd>' + esc(fechaLarga) + '</dd></div>' +
              '<div><dt>Modalidad</dt><dd>' + esc(formatoLegible(p)) + '</dd></div>' +
              '<div><dt>Estado</dt><dd><span class="estado">' + esc(estadoTxt) + '</span></dd></div>' +
            '</dl>' +
            '<div class="prog-ac__acciones">' +
              '<a class="boton boton--primario c-prog-link" href="' + href + '">Ver ficha del programa <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
              '<a class="enlace" href="#contacto" data-elegir-prog="' + esc(p.name) + '">Recibe el programa <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
            '</div>' +
          '</div></div>' +
        '</article>';
      }
      return '<tr data-inicio="' + esc(d ? iso.slice(0, 10) : '') + '" data-perfil="' + esc(perfil) + '" data-tipo="' + esc(tipo) + '" data-modo="' + esc(modos) + '" data-lang="' + esc(p.lang || 'ES') + '" data-area="' + esc(areaSearch) + '">' +
        '<td class="c-fecha">' + fechaHtml + '</td>' +
        '<td class="c-prog"><a href="' + href + '">' + esc(p.name) + '</a><small>' + esc(metaParts.join(' · ')) + (promoTag ? ' <span class="c-promo-tag">' + esc(promoTag) + '</span>' : '') + '</small></td>' +
        '<td class="c-form">' + esc(formatoLegible(p)) + '</td>' +
        '<td class="c-estado"><span class="estado">' + esc(estadoTxt) + '</span></td>' +
        '<td class="c-ir"><svg aria-hidden="true"><use href="#i-flecha"/></svg></td>' +
      '</tr>';
    }).join('');

    // Añadir ficha corporativa Incompany al final
    if (esTarjetas) {
      rowsHtml += '<article class="prog-card prog-card--empresas" data-inicio="" data-perfil="equipo" data-tipo="executive" data-modo="presencial virtual" data-area="in company empresas medida fundae equipos">' +
        '<div class="prog-card__media">' +
          '<img src="img/recurso-red-empresas.jpg" alt="Formación corporativa a medida para empresas en ENAE" loading="lazy">' +
          '<span class="prog-card__fecha prog-card__fecha--sin"><span>Todo el año</span></span>' +
          '<span class="prog-card__tipo">In company</span>' +
        '</div>' +
        '<div class="prog-card__body">' +
          '<p class="prog-card__area">Empresas · Bonificación FUNDAE</p>' +
          '<h3 class="prog-card__titulo"><a class="prog-card__link c-prog-link" href="#mas-enae">Formación a medida para tu empresa</a></h3>' +
          '<div class="prog-card__datos">' +
            '<span class="prog-card__modo">En tu empresa, en ENAE u online</span>' +
            '<span class="estado">Abierto todo el año</span>' +
          '</div>' +
          '<div class="prog-card__pie">' +
            '<a class="prog-card__ver" href="#mas-enae">Ver formación corporativa <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
            '<a class="prog-card__cta" href="#contacto" data-elegir-prog="Formación a medida para empresas">Habla con admisiones</a>' +
          '</div>' +
        '</div>' +
      '</article>';
      cuadroEl.innerHTML = rowsHtml;
    } else if (esAcordeon) {
      rowsHtml += '<article class="prog-ac" data-state="closed" data-inicio="" data-perfil="equipo" data-tipo="executive" data-modo="presencial virtual" data-area="in company empresas medida fundae equipos">' +
        '<h3 class="prog-ac__head"><button type="button" class="prog-ac__btn" aria-expanded="false" aria-controls="prog-live-incompany">' +
          '<span class="prog-ac__fecha">Todo el año</span>' +
          '<span class="prog-ac__titulo">Formación a medida para tu empresa</span>' +
        '</button></h3>' +
        '<div class="prog-ac__panel" id="prog-live-incompany"><div class="prog-ac__inner">' +
          '<p class="prog-ac__meta">Programas in company · Bonificación FUNDAE</p>' +
          '<dl class="prog-ac__datos">' +
            '<div><dt>Inicio</dt><dd>Todo el año · A medida</dd></div>' +
            '<div><dt>Modalidad</dt><dd>En tu empresa, en ENAE u online</dd></div>' +
            '<div><dt>Estado</dt><dd><span class="estado">Abierto todo el año</span></dd></div>' +
          '</dl>' +
          '<div class="prog-ac__acciones">' +
            '<a class="boton boton--primario c-prog-link" href="#mas-enae">Ver formación corporativa <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
            '<a class="enlace" href="#contacto" data-elegir-prog="Formación a medida para empresas">Habla con admisiones <svg aria-hidden="true"><use href="#i-flecha"/></svg></a>' +
          '</div>' +
        '</div></div>' +
      '</article>';
      cuadroEl.innerHTML = rowsHtml;
    } else {
      rowsHtml += '<tr data-inicio="" data-perfil="equipo" data-tipo="executive" data-modo="presencial virtual" data-area="in company empresas medida fundae equipos">' +
        '<td class="c-fecha"><strong class="sin-fecha">Todo el año</strong><span>A medida</span></td>' +
        '<td class="c-prog"><a href="#mas-enae">Formación a medida para tu empresa</a><small>Programas in company · Bonificación FUNDAE</small></td>' +
        '<td class="c-form">En tu empresa, en ENAE u online</td>' +
        '<td class="c-estado"><span class="estado">Abierto todo el año</span></td>' +
        '<td class="c-ir"><svg aria-hidden="true"><use href="#i-flecha"/></svg></td>' +
      '</tr>';
      tbody.innerHTML = rowsHtml;
    }

    var totalCatalogo = visibles.length + 1;
    $$('[data-total-programas]').forEach(function (el) { el.textContent = String(totalCatalogo); });

    var fuenteInicios = $('#inicios .indice__pie .fuente');
    if (fuenteInicios) {
      fuenteInicios.textContent = 'Calendario y tarifas oficiales 2026–2027 (' + totalCatalogo + ' programas activos en catálogo).';
    }

    // Actualizar desplegable de programas del formulario (deduplicado y agrupado por idioma)
    var sel = $('#f-prog');
    if (sel) {
      var vistos = {};
      var mastersEs = [];
      var mastersEn = [];
      visibles.filter(function (p) { return p.kind === 'master'; }).forEach(function (p) {
        var clave = norm(p.name);
        if (vistos[clave]) return;
        vistos[clave] = true;
        if (p.lang === 'EN') mastersEn.push(p.name);
        else mastersEs.push(p.name);
      });
      var opts = '<option value="">Elige un programa</option>';
      if (mastersEs.length) {
        opts += '<optgroup label="Másteres y Executive (Español)">' + mastersEs.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</optgroup>';
      }
      if (mastersEn.length) {
        opts += '<optgroup label="Masters in English">' + mastersEn.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</optgroup>';
      }
      opts += '<optgroup label="Empresas y orientación"><option>Formación a medida para empresas</option><option>Todavía no lo sé: ayudadme a elegir</option></optgroup>';
      sel.innerHTML = opts;
    }

    if (typeof window.ENAE_OBRA_REFRESH === 'function') window.ENAE_OBRA_REFRESH();

    // Hidratar carrusel 3D de dossiers en la portada editorial con enlaces y precios reales
    if (typeof window.ENAE_HERO_BOOKS_SYNC === 'function') {
      var specs = [
        { rx: /international trade|negocios internacionales/, theme: 'granate', tag: 'QS Top 35 Mundial', lines: ['Master', 'International', 'Trade'], topics: 'Comercio Exterior / IA / Inglés', fallbackLabel: 'Comercio internacional' },
        { rx: /global executive mba|executive mba/, theme: 'tinta', tag: 'QS =66 Europa', lines: ['Executive', 'MBA', 'ENAE'], topics: 'Alta Dirección / Estrategia / Finanzas', fallbackLabel: 'Alta dirección' },
        { rx: /logistica|supply chain/, theme: 'claro', tag: 'QS Top 5–7 España', lines: ['Logística y', 'Supply', 'Chain'], topics: 'Operaciones / Título Oficial UM', fallbackLabel: 'Título oficial' },
        { rx: /inteligencia artificial|data science|business intelligence/, theme: 'granate', tag: 'Tecnología y Datos', lines: ['IA y', 'Data', 'Science'], topics: 'IA / Analytics / Dirección', fallbackLabel: 'Innovación y datos' }
      ];
      var liveBooks = specs.map(function (sp) {
        var found = visibles.find(function (p) { return p.kind === 'master' && sp.rx.test(norm(p.name)); });
        if (!found) return null;
        return {
          theme: sp.theme,
          tag: sp.tag,
          lines: sp.lines,
          spine: found.name,
          chapter: [found.type || 'Máster', found.awarded || 'ENAE'].filter(Boolean).join(' · '),
          insideTitle: found.duration || 'Edición 2026–2027',
          text: formatoLegible(found) + '. Formación práctica con claustro directivo en activo.',
          folio: 'ENAE · 26/27',
          label: sp.fallbackLabel,
          topics: sp.topics,
          href: 'programa.html?id=' + encodeURIComponent(found.id)
        };
      }).filter(Boolean);
      if (liveBooks.length) window.ENAE_HERO_BOOKS_SYNC(liveBooks);
    }

    // Sincronizar Orientador 30 s, Carrusel de Áreas y Banner de Eventos con programas e imágenes vivas
    if (typeof window.ENAE_ORIENTADOR_SYNC === 'function') {
      var pickOri = function (rx, preferMba) {
        var cands = visibles.filter(function (p) { return p.kind === 'master' && rx.test(norm(p.name)); });
        if (!cands.length) return null;
        var chosen = preferMba
          ? (cands.find(function (p) { return /mba/.test(norm(p.name)); }) || cands[0])
          : (cands.find(function (p) { return !/\bmba\b/.test(norm(p.name)); }) || cands[0]);
        var isoP = (chosen.calendar && chosen.calendar.startDate) || chosen.start || '';
        var dP = parseIso(isoP);
        return [chosen.name, dP ? fmtLong.format(dP) : 'Próxima edición', 'programa.html?id=' + encodeURIComponent(chosen.id)];
      };
      var oriMap = {
        fin: { m: pickOri(/finanz/, false), mba: pickOri(/finanz/, true) },
        mkt: { m: pickOri(/market/, false), mba: pickOri(/market/, true) },
        ia: { m: pickOri(/inteligencia artificial|data science|big data/, false), mba: pickOri(/inteligencia artificial|data science|big data/, true) },
        int: { m: pickOri(/internacional|trade/, false), mba: pickOri(/internacional|trade/, true) },
        ops: { m: pickOri(/logist|operaciones/, false), mba: pickOri(/logist|operaciones/, true) },
        rh: { m: pickOri(/recursos humanos|talento|people/, false), mba: pickOri(/recursos humanos|talento|people/, true) },
        agro: { m: pickOri(/agroneg/, false), mba: pickOri(/agroneg/, true) },
        risk: { m: pickOri(/riesg/, false), mba: pickOri(/riesg/, true) }
      };
      var exFound = visibles.find(function (p) { return /global executive mba/.test(norm(p.name)); }) || visibles.find(function (p) { return /executive/.test(norm(p.name)); });
      var exIso = exFound ? ((exFound.calendar && exFound.calendar.startDate) || exFound.start || '') : '';
      var exD = parseIso(exIso);
      var oriExecLive = exFound ? {
        name: exFound.name,
        start: (exD ? fmtLong.format(exD) : 'Próxima edición') + ' · ' + formatoLegible(exFound),
        href: 'programa.html?id=' + encodeURIComponent(exFound.id)
      } : null;
      window.ENAE_ORIENTADOR_SYNC(oriMap, oriExecLive);
    }

    if (typeof window.ENAE_HERO_EVENTS_SYNC === 'function') {
      var nextMaster = visibles.find(function (p) {
        var isoP = (p.calendar && p.calendar.startDate) || p.start || '';
        return p.kind === 'master' && p.lang !== 'EN' && isoP && isoP >= hoyIso;
      });
      if (nextMaster) {
        var isoN = (nextMaster.calendar && nextMaster.calendar.startDate) || nextMaster.start;
        var dN = parseIso(isoN);
        if (dN) {
          var mesN = new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(dN).replace('.', '').toUpperCase() + ' ' + dN.getFullYear();
          window.ENAE_HERO_EVENTS_SYNC({
            day: String(dN.getDate()),
            mon: mesN,
            tag: 'Próximo inicio',
            title: nextMaster.name,
            meta: formatoLegible(nextMaster) + ' · Inscripción abierta',
            href: 'programa.html?id=' + encodeURIComponent(nextMaster.id)
          });
        }
      }
    }
  }

  /* Cada puesto de la home lleva data-rank con el id de rankings.json: se actualiza el número o se retira si ya no está vigente */
  function hidratarRankings() {
    var rk = window.ENAE.rankings();
    if (!$('.rankings') || !rk || !rk.length) return;
    $$('.rankings [data-rank]').forEach(function (li) {
      var id = li.getAttribute('data-rank');
      if (!id) return;
      var r = rk.find(function (x) { return x.id === id; });
      li.hidden = !r || r.status !== 'vigente';
      // En el Global MBA de QS se muestra el puesto en Europa, no «position» (España)
      if (r && r.position && id !== 'qs-gmba-2027') $('strong', li).textContent = r.position + '.º';
    });

    // Actualizar texto de redes y certificaciones AENOR ISO si vienen en rankings.json
    var recs = window.ENAE.data && window.ENAE.data.rankings && window.ENAE.data.rankings.recognitions;
    var redesP = $('.redes-banda p');
    if (redesP && Array.isArray(recs) && recs.length) {
      var isos = recs.filter(function (r) { return r.org === 'AENOR' || r.org === 'IQNET'; }).map(function (r) {
        return r.org + ' (' + (r.label && r.label.es ? r.label.es : r.id) + ')';
      });
      if (isos.length) {
        redesP.textContent = 'ENAE es miembro de AACSB, EFMD Global y CLADEA. Certificaciones vigentes: ' + isos.join(' · ') + '.';
      }
    }
  }


  /* La página trae escrito el Máster en Negocios Internacionales con IA. Para cualquier otro programa
     se oculta lo que solo vale para ese (data-solo-este) y se vacía lo que se va a rellenar. */
  function vaciarFichaPropia() {
    $$('[data-solo-este]').forEach(function (el) { el.hidden = true; });
    $$('[data-otros-src]').forEach(function (el) { el.src = el.getAttribute('data-otros-src'); });
    $$('[data-solo-otros]').forEach(function (el) { el.hidden = false; });
    $$('[data-generico]').forEach(function (el) {
      var partes = el.getAttribute('data-generico').split('|'); // «Titular|acento»
      el.innerHTML = esc(partes[0]) + (partes[1] ? ' <span class="acento">' + esc(partes[1]) + '</span>' : '');
    });
    ['#resultados .resultados', '#plan .plan', '#profesorado .claustro'].forEach(function (sel) {
      var el = $(sel);
      if (el) { el.textContent = ''; el.classList.remove('claustro--lista'); }
    });
    ['#plan .bloque__cab .texto', '#profesorado .bloque__cab .texto'].forEach(function (sel) {
      var el = $(sel);
      if (el) el.textContent = '';
    });
  }

  /* Una sección sin datos no se enseña con los de otro programa: se oculta, y su enlace también */
  function ocultarVacios() {
    [['#resultados', '.resultados'], ['#plan', '.plan'], ['#profesorado', '.claustro']].forEach(function (x) {
      var sec = $(x[0]), caja = sec && $(x[1], sec);
      if (caja && !caja.children.length) sec.hidden = true;
    });
    $$('.subnav li a').forEach(function (a) {
      var sec = $(a.getAttribute('href'));
      if (sec) a.parentNode.hidden = sec.hidden;
    });
  }

  /* Los datos para Google del HTML son de un máster concreto: se cambian por los del programa que se ve */
  function datosParaGoogle(p, cal) {
    var iso = (cal && cal.startDate) || (p.calendar && p.calendar.startDate) || p.start || '';
    var curso = {
      '@context': 'https://schema.org', '@type': 'Course', name: p.name, inLanguage: p.lang === 'EN' ? 'en' : 'es',
      description: p.desc || (p.name + ', programa de ENAE Business School en Murcia.'),
      provider: { '@type': 'CollegeOrUniversity', name: 'ENAE International Business School', url: 'https://www.enae.es/' }
    };
    if (/^\d{4}-\d{2}-\d{2}/.test(iso)) {
      var modos = [];
      if (p.campus && p.campus !== '—') modos.push('Onsite');
      if (p.virtual && p.virtual !== '—') modos.push('Online');
      curso.hasCourseInstance = { '@type': 'CourseInstance', startDate: iso.slice(0, 10), courseMode: modos };
    }
    var tag = $('#datos-google');
    if (tag) tag.textContent = JSON.stringify(curso);
    var canon = $('link[rel="canonical"]');
    if (canon) canon.setAttribute('href', location.href.split('#')[0]);
    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute('content', curso.description);
  }

  function hidratarFicha(progs, cals, ctx) {
    ctx = ctx || {};
    var promos = ctx.promos;
    var dossiers = ctx.dossiers || [];
    var courseDossiers = ctx.courseDossiers || [];
    var imageBank = ctx.imageBank || [];

    if (!$('#titulo-ficha')) return;
    var params = new URLSearchParams(location.search);
    var id = params.get('id');
    var p = id
      ? (progs.find(function (x) { return x.id === id; }) ||
         progs.find(function (x) { return x.id && x.id.indexOf(id) === 0; }) ||
         progs.find(function (x) { return x.id && (x.id.indexOf(id) > -1 || id.indexOf(x.id) > -1); }))
      : null;
    // Sin ?id la ficha es la del Máster en Dirección de Negocios Internacionales con IA, escrita en programa.html.
    // No está en programs.json: antes se rellenaba por error con los datos del Master's in International Trade.
    if (!p) return;
    vaciarFichaPropia();

    var cal = buscarCalendario(p, cals);
    var dossierMatch = buscarDossier(p, dossiers, courseDossiers);
    var dSlides = dossierMatch && dossierMatch.data ? (dossierMatch.data.slides || dossierMatch.data.pages || []) : [];
    document.title = p.name + ' · ENAE Business School';

    // Migas y cabecera
    var migaAct = $('.miga [aria-current="page"]');
    if (migaAct) migaAct.textContent = p.name;
    var epi = $('.ficha-cabeza__texto .epigrafe');
    if (epi) epi.textContent = [p.type || (p.kind === 'master' ? 'Máster' : 'Curso'), p.awarded, p.lang === 'EN' ? 'In English' : 'Español'].filter(Boolean).join(' · ');

    var badgesWrap = $('.ficha-badges');
    if (badgesWrap) {
      var hasC = p.campus && p.campus !== '—';
      var hasV = p.virtual && p.virtual !== '—';
      var badgeHtml = '';
      if (hasC) badgeHtml += '<span class="badge-mod badge-mod--presencial">Presencial</span>';
      if (hasV) badgeHtml += '<span class="badge-mod badge-mod--online">Virtual Live</span>';
      badgeHtml += '<span class="epigrafe" style="margin:0">' + esc([p.type || (p.kind === 'master' ? 'Máster' : 'Curso'), p.awarded, p.lang === 'EN' ? 'In English' : 'Español'].filter(Boolean).join(' · ')) + '</span>';
      badgesWrap.innerHTML = badgeHtml;
    }

    var bandaGrid = $('.ficha-banda-granate__grid');
    if (bandaGrid) {
      var hasCB = p.campus && p.campus !== '—';
      var hasVB = p.virtual && p.virtual !== '—';
      var modB = (hasCB && hasVB) ? 'Presencial o Virtual Live' : (hasVB ? 'Virtual Live en directo' : 'Presencial en campus');
      var horarioB = (cal && cal.schedule) || (p.calendar && p.calendar.schedule) || 'Según programa y edición';
      var avalB = p.awarded || (p.type || 'ENAE Business School');
      var ayudaB = p.fundae ? 'Bonificable FUNDAE (' + fmtEur(p.fundae) + ')' : 'Becas ENAE y FUNDAE';
      bandaGrid.innerHTML =
        '<div><dt>Horario compatible</dt><dd>' + esc(horarioB) + '</dd></div>' +
        '<div><dt>Modalidad</dt><dd>' + esc(modB) + '</dd></div>' +
        '<div><dt>Titulación</dt><dd>' + esc(avalB) + '</dd></div>' +
        '<div><dt>Financiación y ayudas</dt><dd>' + esc(ayudaB) + '</dd></div>';
    }

    var h1 = $('#titulo-ficha');
    if (h1) {
      var pref = p.kind === 'master' ? 'Programa de posgrado' : 'Curso ejecutivo';
      h1.innerHTML = '<span class="ligera">' + esc(p.type || pref) + '</span><span>' + esc(p.name) + '</span>';
      h1.classList.toggle('ficha-titulo--largo', p.name.length > 24);
    }
    var entradilla = $('.ficha-cabeza .entradilla');
    if (entradilla) {
      if (p.desc) entradilla.textContent = p.desc;
      else if (p.awarded) entradilla.textContent = 'Programa impartido por ENAE Business School con titulación ' + p.awarded + '. Formación práctica con claustro en activo y casos reales de empresa.';
    }

    // Enlace al dossier oficial en ENAE Studio (vía programs.json o coincidencia directa en /api/dossiers*)
    var dossierHref = (p.dossier && p.dossier.url) || (dossierMatch && dossierMatch.url) || '';
    if (dossierHref) {
      var acc = $('.ficha-acciones');
      if (acc && !$('.enlace-dossier-studio', acc)) {
        var dl = document.createElement('a');
        dl.className = 'boton boton--borde enlace-dossier-studio';
        dl.href = dossierHref;
        dl.target = '_blank';
        dl.rel = 'noopener';
        dl.innerHTML = 'Abrir dossier en ENAE Studio <svg aria-hidden="true"><use href="#i-flecha"/></svg>';
        acc.appendChild(dl);
      }
    }

    // Sello de ranking específico del programa desde knowledge/rankings.json (o QS Stars general)
    var selloBox = $('.sello-linea');
    if (selloBox) {
      var rks = (window.ENAE.rankings({ status: 'vigente' }) || []);
      var pn = norm(p.name);
      var matchRk = rks.find(function (r) {
        var rn = norm((r.program && r.program.es) || '');
        if (!rn) return false;
        if (pn.indexOf(rn) > -1 || rn.indexOf(pn) > -1) return true;
        if (/logist|supply/.test(pn) && /logist|supply/.test(rn)) return true;
        if (/riesg/.test(pn) && /riesg/.test(rn)) return true;
        if (/finanz/.test(pn) && /finanz/.test(rn)) return true;
        if (/market/.test(pn) && /market/.test(rn)) return true;
        if (/agroneg/.test(pn) && /agroneg/.test(rn)) return true;
        if (/datos|analytics|big data/.test(pn) && /datos|analytics/.test(rn)) return true;
        if (/executive mba/.test(pn) && /executive mba/.test(rn)) return true;
        if (/international mba|\bmba\b/.test(pn) && /international mba|global mba/.test(rn)) return true;
        if (/\btrade\b/.test(pn) && /trade/.test(rn)) return true;
        return false;
      });
      if (matchRk) {
        var rkImg = matchRk.badgeUrl || 'img/sellos/qs-stars-5-excellent.png';
        // El forbes-2025.png de Studio (/hub/resources/rankings) ha perdido las letras: se usa la copia buena
        var esForbes = /forbes-2025/.test(rkImg);
        if (esForbes) rkImg = 'img/sellos/forbes-2025-blanco.png';
        var rkTag = matchRk.org + ' ' + matchRk.edition;
        var rkTxt = (matchRk.communicationClaim && matchRk.communicationClaim.es)
          ? matchRk.communicationClaim.es.replace(/[«»]/g, '').trim()
          : matchRk.line('es');
        var rkHtml = rkTxt.indexOf(rkTag) > -1 ? esc(rkTxt) : esc(rkTxt.replace(/\.$/, '')) + ' <strong>(' + esc(rkTag) + ')</strong>.';
        selloBox.innerHTML =
          '<img src="' + esc(rkImg) + '" alt="' + esc(rkTag) + '" width="' + (esForbes ? 128 : 64) + '" height="64" style="flex:none;object-fit:contain">' +
          '<p>' + rkHtml + '</p>';
      } else {
        var st = window.ENAE.stars();
        selloBox.innerHTML =
          '<img src="img/sellos/qs-stars-5-excellent.png" alt="QS Stars 5 Estrellas Rated Excellent" width="64" height="64" style="flex:none;object-fit:contain">' +
          '<p>Escuela reconocida con <strong>' + esc((st && st.label && st.label.es) || '5 Estrellas de Excelencia Global (QS Stars)') + '</strong> y miembro de AACSB, EFMD y CLADEA.</p>';
      }
    }

    // Resultados y perfil «¿Es para ti?» del programa que se visualiza
    {
      var resFuente = $('#resultados .bloque__cab .fuente');
      var resLista = $('#resultados .resultados');
      if (resLista && cal && Array.isArray(cal.modules) && cal.modules.length) {
        if (resFuente) resFuente.textContent = 'Competencias derivadas de los módulos oficiales 2026–2027 (ENAE Studio).';
        var topMods = cal.modules.filter(function (m) { return !/acto|presentaci|inaugur|tfm|trabajo fin/i.test(m.name); }).slice(0, 5);
        if (topMods.length) {
          resLista.innerHTML = topMods.map(function (m) {
            return '<li><svg viewBox="0 0 40 24" aria-hidden="true"><use href="#i-pieza" color="#a91831"/></svg>Dominar <strong>' + esc(m.name) + '</strong>' + (m.hours ? ' (' + esc(m.hours) + ' h lectivas)' : '') + ' aplicado a casos reales de empresa.</li>';
          }).join('');
        }
      } else if (resFuente) {
        resFuente.textContent = 'Competencias específicas de ' + p.name + ' disponibles en el dossier oficial.';
      }
      var perfilP = $('#para-ti .para-ti__perfil');
      if (perfilP) {
        perfilP.textContent = 'Orientado a profesionales y titulados que buscan especializarse en ' + (p.area || p.name) + ' con metodología práctica y profesorado en activo.';
      }
      var q1Legend = $('#es-para-ti fieldset legend');
      if (q1Legend) {
        q1Legend.textContent = '¿Trabajas o quieres impulsar tu carrera en el ámbito de ' + (p.area || p.name) + '?';
      }
      var q2Legend = $$('#es-para-ti fieldset legend')[1];
      if (q2Legend && cal && cal.schedule) {
        q2Legend.textContent = '¿Puedes compatibilizar el formato oficial (' + cal.schedule + ') presencial o en Virtual Live?';
      }
    }

    // Cajetín de Datos Clave
    var dk = $('.datos-clave');
    if (dk) {
      var startIso = (cal && cal.startDate) || (p.calendar && p.calendar.startDate) || p.start || '';
      var endIso = (cal && cal.endDate) || (p.calendar && p.calendar.endDate) || p.end || '';
      var sd = parseIso(startIso);
      dk.setAttribute('data-inicio', sd ? startIso.slice(0, 10) : '');
      var totalH = (cal && cal.totalHours) || p.hours || '';
      var totalEcts = cal && Array.isArray(cal.modules)
        ? Math.round(cal.modules.reduce(function (acc, m) { return acc + (Number(m.ects) || 0); }, 0))
        : 0;
      var durTxt = [p.duration, totalH ? totalH + ' h' : '', totalEcts ? totalEcts + ' ECTS' : ''].filter(Boolean).join(' · ') || 'Por confirmar';
      var horarioTxt = (cal && cal.schedule) || (p.calendar && p.calendar.schedule) || 'Presencial en Espinardo o Virtual Live';
      var aulaTxt = (cal && cal.classroom) || (p.calendar && p.calendar.classroom) || '';
      var precioTxt = formatoLegible(p);

      dk.innerHTML =
        '<div><dt>Titulación</dt><dd>' + esc([p.type, p.awarded].filter(Boolean).join(' · ') || 'ENAE Business School') + '</dd></div>' +
        '<div><dt>Duración</dt><dd>' + esc(durTxt) + '</dd></div>' +
        '<div><dt>Formato</dt><dd>' + esc(horarioTxt + (aulaTxt ? ' · ' + aulaTxt : '')) + '</dd></div>' +
        '<div><dt>Idioma</dt><dd>' + esc(p.lang === 'EN' ? 'Inglés (In English)' : 'Español') + '</dd></div>' +
        '<div><dt>Inicio</dt><dd>' + esc(sd ? fmtLong.format(sd) + (endIso && parseIso(endIso) ? ' – ' + fmtLong.format(parseIso(endIso)) : '') : 'Próxima edición por confirmar') + '<br><span class="estado">Inscripción abierta</span></dd></div>' +
        '<div><dt>Precio</dt><dd>' + esc(precioTxt) + '</dd></div>';
    }

    // Plan de estudios real desde calendarios-masters.json
    if (cal && Array.isArray(cal.modules) && cal.modules.length) {
      var planBox = $('#plan .plan');
      var planCab = $('#plan .bloque__cab');
      if (planCab) {
        var pTexto = $('.texto', planCab);
        if (pTexto) pTexto.textContent = cal.modules.length + ' módulos oficiales' + (cal.totalHours ? ' (' + cal.totalHours + ' horas lectivas)' : '') + '.';
        var pFuente = $('.fuente', planCab);
        if (pFuente) pFuente.textContent = 'Fuente viva: ' + (cal.sheet ? 'calendario ' + cal.sheet + ' · ' : '') + '0_CALENDARIOS MASTER 2026_2027.xlsx (ENAE Studio).';
      }
      if (planBox) {
        var chunkSize = Math.ceil(cal.modules.length / 4);
        var htmlPlan = '';
        for (var b = 0; b < cal.modules.length; b += chunkSize) {
          var slice = cal.modules.slice(b, b + chunkSize);
          var bloqueNum = Math.floor(b / chunkSize) + 1;
          htmlPlan += '<details' + (bloqueNum === 1 ? ' open' : '') + '><summary><h3>Bloque ' + bloqueNum + ' · Módulos ' + (b + 1) + '–' + (b + slice.length) + '</h3><span>' + slice.length + ' módulos</span></summary><ul>';
          slice.forEach(function (m) {
            var meta = [m.hours ? m.hours + ' h' : '', m.ects ? m.ects + ' ECTS' : '', m.professor || ''].filter(Boolean).join(' · ');
            htmlPlan += '<li><strong>' + esc(m.name) + '</strong>' + (meta ? '<br><span class="fuente" style="margin:0">' + esc(meta) + '</span>' : '') + '</li>';
          });
          htmlPlan += '</ul></details>';
        }
        htmlPlan += '<div class="plan__acciones"><a class="boton boton--primario" href="#solicitud">Recibe el programa y el precio <svg aria-hidden="true"><use href="#i-baja"/></svg></a></div>';
        planBox.innerHTML = htmlPlan;
      }
    }

    // Imagen contextual real desde Banco de Imágenes (/api/image-bank) o portada del dossier
    var areaImg = pickImageForProgram(p, imageBank);
    var portadaSlide = dSlides.find(function (s) { return s.type === 'portada'; });
    var portadaRef = portadaSlide && ((portadaSlide.data && portadaSlide.data.imagen) || (portadaSlide.d && portadaSlide.d.foto));
    var chosenImgUrl = (areaImg && areaImg.url) || (portadaRef ? resolverMediaStudio(portadaRef, dossierMatch && dossierMatch.appBase) : '');
    var resCab = $('#resultados .bloque__cab');
    if (chosenImgUrl && resCab && !$('.ficha-recurso-foto', resCab)) {
      var figR = document.createElement('figure');
      figR.className = 'foto ficha-recurso-foto';
      var capR = areaImg
        ? ('Recurso gráfico · ' + areaImg.category + ' (Banco de ENAE Studio)')
        : ('Portada oficial de ' + p.name + ' (ENAE Studio)');
      figR.innerHTML = '<img src="' + esc(chosenImgUrl) + '" alt="' + esc(p.name) + '" loading="lazy"><figcaption>' + esc(capR) + '</figcaption>';
      resCab.appendChild(figR);
    }

    // Si el programa no tiene módulos en calendario XLSX, completar resultados y plan con su dossier oficial en ENAE Studio
    if ((!cal || !Array.isArray(cal.modules) || !cal.modules.length) && dSlides.length) {
      var objSlides = dSlides.filter(function (s) { return s.type === 'objetivos'; });
      var objItems = [];
      objSlides.forEach(function (s) {
        var box = s.data || s.d || {};
        if (Array.isArray(box.items)) {
          box.items.forEach(function (it) { objItems.push(typeof it === 'string' ? it : (it.texto || it.titulo || '')); });
        } else if (typeof box.objetivos === 'string') {
          box.objetivos.split(/\n+/).forEach(function (line) { if (line.trim()) objItems.push(line.trim()); });
        }
      });
      var resListaD = $('#resultados .resultados');
      var resFuenteD = $('#resultados .bloque__cab .fuente');
      if (objItems.length && resListaD) {
        if (resFuenteD) resFuenteD.textContent = 'Objetivos oficiales del dossier en ENAE Studio (' + (dossierMatch.data.name || p.name) + ').';
        resListaD.innerHTML = objItems.filter(Boolean).slice(0, 6).map(function (txt) {
          return '<li><svg viewBox="0 0 40 24" aria-hidden="true"><use href="#i-pieza" color="#a91831"/></svg>' + esc(txt) + '</li>';
        }).join('');
      }

      var modSlides = dSlides.filter(function (s) { return s.type === 'modulos'; });
      var planBoxD = $('#plan .plan');
      var planCabD = $('#plan .bloque__cab');
      if (modSlides.length && planBoxD) {
        var bloquesHtml = modSlides.map(function (s, idx) {
          var box = s.data || s.d || {};
          var mods = Array.isArray(box.modulos) ? box.modulos : [];
          if (!mods.length) return '';
          var tituloB = (box.titulo || ('Bloque ' + (idx + 1))).replace(/\n+/g, ' ');
          var liHtml = mods.map(function (m) {
            var n = m.titulo || m.nombre || '';
            var d = m.texto || '';
            return '<li><strong>' + esc(n) + '</strong>' + (d ? '<br><span class="fuente" style="margin:0">' + esc(d) + '</span>' : '') + '</li>';
          }).join('');
          return '<details' + (idx === 0 ? ' open' : '') + '><summary><h3>' + esc(tituloB) + '</h3><span>' + mods.length + ' módulos</span></summary><ul>' + liHtml + '</ul></details>';
        }).filter(Boolean).join('');
        if (bloquesHtml) {
          if (planCabD) {
            var pt = $('.texto', planCabD);
            var pfD = $('.fuente', planCabD);
            if (pt) pt.textContent = 'Estructura académica oficial del dossier en ENAE Studio.';
            if (pfD) pfD.textContent = 'Fuente viva: dossier «' + (dossierMatch.data.name || p.name) + '» (ENAE Studio).';
          }
          planBoxD.innerHTML = bloquesHtml + '<div class="plan__acciones"><a class="boton boton--primario" href="#solicitud">Recibe el programa y el precio <svg aria-hidden="true"><use href="#i-baja"/></svg></a></div>';
        }
      }
    }

    // Claustro real combinado: Dossier oficial en ENAE Studio (fotos + cargos + bio) + Calendario 2026-27
    var profCal = (cal && Array.isArray(cal.professors) && cal.professors.length)
      ? cal.professors
      : (p.calendar && Array.isArray(p.calendar.professors) ? p.calendar.professors : []);
    var modPorProf = {};
    if (cal && Array.isArray(cal.modules)) {
      cal.modules.forEach(function (m) {
        if (m.professor) {
          modPorProf[m.professor] = modPorProf[m.professor] || [];
          if (modPorProf[m.professor].indexOf(m.name) === -1) modPorProf[m.professor].push(m.name);
        }
      });
    }
    var profMap = {};
    var profList = [];
    dSlides.filter(function (s) { return s.type === 'profesores'; }).forEach(function (s) {
      var box = s.data || s.d || {};
      (box.profesores || []).forEach(function (pr) {
        if (!pr || !pr.nombre) return;
        var key = norm(pr.nombre);
        if (profMap[key]) return;
        profMap[key] = true;
        profList.push({
          nombre: pr.nombre,
          cargo: pr.cargo || '',
          materia: pr.etiqueta || '',
          foto: pr.foto ? resolverMediaStudio(pr.foto, dossierMatch && dossierMatch.appBase) : '',
          fuente: 'Dossier oficial · ENAE Studio'
        });
      });
    });
    profCal.forEach(function (nombre) {
      var key = norm(nombre);
      var mat = modPorProf[nombre] ? modPorProf[nombre].slice(0, 2).join(' · ') : '';
      if (profMap[key]) {
        var ex = profList.find(function (x) { return norm(x.nombre) === key; });
        if (ex && mat) ex.materia = ex.materia ? (ex.materia + ' · ' + mat) : mat;
        return;
      }
      profMap[key] = true;
      profList.push({
        nombre: nombre,
        cargo: '',
        materia: mat || 'Docente del programa',
        foto: '',
        fuente: 'Calendario oficial 2026–2027 (ENAE Studio)'
      });
    });

    if (profList.length) {
      var profCab = $('#profesorado .bloque__cab .texto');
      if (profCab) profCab.textContent = profList.length + ' docentes confirmados en el claustro oficial de ENAE Studio para este programa.';
      var claustro = $('#profesorado .claustro');
      if (claustro) {
        claustro.innerHTML = profList.slice(0, 12).map(function (pr) {
          var iniciales = pr.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join('');
          var subtitulo = [pr.cargo, pr.materia].filter(Boolean).join(' · ') || 'Docente del programa';
          var fotoInner = pr.foto
            ? '<img src="' + esc(pr.foto) + '" alt="' + esc(pr.nombre) + '" loading="lazy" data-initials="' + esc(iniciales) + '">'
            : '<span style="font:900 24px/1 var(--f-display);color:var(--granate)">' + esc(iniciales) + '</span>';
          return '<article class="docente">' +
            '<div class="docente__foto">' + fotoInner + '</div>' +
            '<div><h3>' + esc(pr.nombre) + '</h3><p>' + esc(subtitulo) + '</p><p class="fuente">' + esc(pr.fuente) + '.</p></div>' +
          '</article>';
        }).join('');
        $$('.docente__foto img', claustro).forEach(function (imgEl) {
          imgEl.addEventListener('error', function () {
            var ini = imgEl.getAttribute('data-initials') || 'EN';
            var box = imgEl.parentNode;
            if (box) box.innerHTML = '<span style="font:900 24px/1 var(--f-display);color:var(--granate)">' + esc(ini) + '</span>';
          }, { once: true });
        });
      }
    }

    // Formato oficial real (#formato .formato-tira)
    var formatoTira = $('#formato .formato-tira');
    if (formatoTira) {
      var horarioF = (cal && cal.schedule) || (p.calendar && p.calendar.schedule) || 'Según programa y edición';
      var aulaF = (cal && cal.classroom) || (p.calendar && p.calendar.classroom) || 'Campus de Espinardo, Murcia';
      var hasCampus = p.campus && p.campus !== '—';
      var hasVirt = p.virtual && p.virtual !== '—';
      var modF = (hasCampus && hasVirt)
        ? 'Presencial y Virtual Live'
        : (hasVirt ? 'Virtual Live en directo' : 'Presencial en campus');
      var modDesc = hasVirt
        ? 'La clase en directo con turno de palabra, conectando con el aula en tiempo real.'
        : 'Sesiones presenciales orientadas a trabajo práctico, dinámicas de caso y networking.';
      formatoTira.innerHTML =
        '<div><p class="val negrita">' + esc(horarioF) + '</p><p>' + esc(aulaF) + ' · diseñado para compatibilizar estudios y trabajo.</p></div>' +
        '<div><p class="val negrita">' + esc(modF) + '</p><p>' + esc(modDesc) + '</p></div>' +
        '<div><p class="val negrita">Si vienes de fuera</p><p>Ayuda de alojamiento y asesoramiento internacional para las fases presenciales.</p></div>';
    }

    // Precio oficial real
    var precioGrande = $('#precio .precio-grande');
    if (precioGrande) {
      var principal = p.campus && p.campus !== '—' ? normPrecio(p.campus) : (p.virtual && p.virtual !== '—' ? normPrecio(p.virtual) : (p.price ? fmtEur(p.price) : 'Consultar tarifa'));
      precioGrande.textContent = principal;
      var pf = $('#precio .precio-grande + .fuente');
      if (pf) {
        var detP = [];
        var dosModos = p.kind === 'master' && p.virtual && p.virtual !== '—';
        if (p.campus && p.campus !== '—') detP.push((dosModos ? 'Presencial o Virtual Live: ' : 'Presencial: ') + normPrecio(p.campus));
        if (p.virtual && p.virtual !== '—') detP.push((dosModos ? 'Virtual Live + inmersión en España: ' : 'Virtual Live: ') + normPrecio(p.virtual));
        if (p.fundae) detP.push('Bonificación FUNDAE estimada: ' + fmtEur(p.fundae) + ' (coste neto: ' + fmtEur(p.priceFundae) + ')');
        pf.textContent = (detP.length ? detP.join(' · ') + ' · ' : '') + 'Fuente oficial: ' + (p.source || 'ENAE Studio') + '.';
      }
      var tablaPre = $('#precio .precio-tabla tbody');
      if (tablaPre) {
        $$('tr', tablaPre).forEach(function (tr) {
          var th = $('th', tr);
          var td = $('td', tr);
          if (!th || !td) return;
          var label = norm(th.textContent);
          if (label.indexOf('empresa') > -1 && p.fundae) {
            td.textContent = 'Formación bonificable vía FUNDAE: bonificación estimada de ' + fmtEur(p.fundae) + (p.priceFundae ? ' (coste neto empresa: ' + fmtEur(p.priceFundae) + ')' : '') + '.';
          }
          if (label.indexOf('becas') > -1 && promos && promos.current && promos.current.highlight) {
            var isMba = norm(p.name).indexOf('mba') > -1 || norm(p.type || '').indexOf('executive') > -1;
            var tagP = (isMba && promos.byProgram && promos.byProgram.mba && promos.byProgram.mba.tag) || promos.current.tag || '';
            td.textContent = 'Promoción vigente en ENAE Studio: ' + promos.current.highlight + (tagP ? ' (' + tagP + ')' : '') + ', acumulable al estudio de becas propias.';
          }
        });
      }
    }

    // Preguntas frecuentes contextualizadas al programa
    var faqBox = $('#preguntas .faq');
    if (faqBox) {
      var esOficial = norm(p.type || '').indexOf('oficial') > -1 || norm(p.awarded || '').indexOf('oficial') > -1;
      var esIngles = p.lang === 'EN';
      var tieneVirtual = !(p.virtual === '—') || norm(p.type + ' ' + (p.desc || '')).indexOf('virtual') > -1;
      var faqTitleTxt = esOficial
        ? 'Sí. Es un máster universitario oficial' + (p.awarded ? ' expedido por ' + p.awarded : '') + ', con validez en el Espacio Europeo de Educación Superior (EEES).'
        : 'Es un título propio especializado de ENAE Business School' + (p.awarded ? ' (' + p.awarded + ')' : '') + ', con enfoque eminentemente práctico y alta empleabilidad.';
      var faqVirtualTxt = tieneVirtual
        ? 'Sí. Puedes cursar ' + p.name + ' en modalidad Virtual Live en directo, con el mismo claustro y turno de palabra desde cualquier país.'
        : 'Esta edición está concebida principalmente en formato presencial para potenciar la dinámica de aula. Consulta con admisiones si necesitas una alternativa híbrida.';
      var faqLangTxt = esIngles
        ? 'Este programa se imparte 100 % en inglés. Se recomienda acreditar fluidez profesional para aprovechar los debates y casos prácticos internacionales.'
        : 'Las clases de este programa se imparten en español, con bibliografía y casos internacionales de apoyo.';
      var ponFaq = function (clave, txt) { var el = $('[data-faq="' + clave + '"] p', faqBox); if (el) el.textContent = txt; };
      ponFaq('titulo', faqTitleTxt);
      ponFaq('virtual', faqVirtualTxt);
      ponFaq('idioma', faqLangTxt);
    }

    ocultarVacios();
    datosParaGoogle(p, cal);

    if (typeof window.ENAE_OBRA_REFRESH === 'function') window.ENAE_OBRA_REFRESH();
  }

  function hidratarMarcaYRecursos(ctx) {
    var brand = window.ENAE.brand && window.ENAE.brand();
    var promos = ctx.promos;
    var brandAssets = ctx.brandAssets || [];
    var dossiers = ctx.dossiers || [];
    var flags = ctx.flags || [];

    // 1. Cifras y contacto desde knowledge/brand.json
    if (brand) {
      if (brand.figures && brand.figures.years && brand.figures.years.n) {
        $$('[data-anios-enae]').forEach(function (el) { el.textContent = String(brand.figures.years.n); });
      }
      if (brand.contact) {
        if (brand.contact.phone) {
          var telClean = brand.contact.phone.replace(/\s+/g, '');
          $$('a[href^="tel:"]').forEach(function (a) {
            a.href = 'tel:+34' + telClean;
            var svg = $('svg', a);
            if (svg) { a.innerHTML = ''; a.appendChild(svg); a.appendChild(document.createTextNode(brand.contact.phone)); }
            else a.textContent = brand.contact.phone;
          });
        }
        if (brand.contact.email) {
          $$('a[href^="mailto:"]').forEach(function (a) {
            a.href = 'mailto:' + brand.contact.email;
            var svg = $('svg', a);
            if (svg) { a.innerHTML = ''; a.appendChild(svg); a.appendChild(document.createTextNode(brand.contact.email)); }
            else a.textContent = brand.contact.email;
          });
        }
      }
      if (brand.entity) {
        $$('.pie__datos p').forEach(function (pEl) {
          if (norm(pEl.textContent).indexOf('adscripcion') > -1) {
            pEl.innerHTML = '<strong><svg class="ico" aria-hidden="true"><use href="#i-universidad"/></svg>Adscripción académica</strong>' + esc(brand.entity) + ' · Centro adscrito a la Universidad de Murcia y a la UPCT.';
          }
        });
      }
    }

    // 2. Promoción vigente (/api/promotions) en la portada
    if (promos && promos.current && promos.current.highlight) {
      var eyebrowSheet = $('.he-sheet-eyebrow');
      if (eyebrowSheet && !$('.he-promo-badge', eyebrowSheet)) {
        var bSpan = document.createElement('span');
        bSpan.className = 'he-promo-badge';
        bSpan.textContent = promos.current.highlight;
        eyebrowSheet.appendChild(bSpan);
      }
    }

    // 3. Sellos y logotipos originales desde /api/brand/assets (recursos/brand-assets y recursos/rankings)
    if (Array.isArray(brandAssets) && brandAssets.length) {
      var assetByFile = {};
      brandAssets.forEach(function (a) {
        var fname = (a.path || '').split('/').pop();
        if (fname && a.url) assetByFile[fname.toLowerCase()] = a.url;
      });
      $$('img[src^="img/sellos/"]').forEach(function (imgEl) {
        var fallback = imgEl.getAttribute('src');
        var fname = fallback.split('/').pop().toLowerCase();
        var liveUrl = assetByFile[fname];
        if (liveUrl && liveUrl !== fallback) {
          imgEl.addEventListener('error', function () {
            if (imgEl.getAttribute('src') !== fallback) imgEl.setAttribute('src', fallback);
          }, { once: true });
          imgEl.setAttribute('src', liveUrl);
        }
      });
    }

    // 4. Testimonios reales desde los dossieres de ENAE Studio (/api/dossiers) en #reconocimientos
    var vozBloque = $('#reconocimientos .voz__bloque');
    if (vozBloque && dossiers.length) {
      var testimonios = [];
      var vistosT = {};
      var vistosVideos = {};
      var dossiersOrdenados = dossiers.slice().sort(function (a, b) {
        var la = (a.data && a.data.lang) === 'en' ? 1 : 0;
        var lb = (b.data && b.data.lang) === 'en' ? 1 : 0;
        return la - lb;
      });
      dossiersOrdenados.forEach(function (d) {
        var sl = (d.data && d.data.slides) || [];
        sl.forEach(function (s) {
          if (s.type !== 'testimonios' || !s.data || !Array.isArray(s.data.items)) return;
          s.data.items.forEach(function (it) {
            if (!it || !it.nombre || !it.cita) return;
            var k = norm(it.nombre);
            if (vistosT[k]) return;
            vistosT[k] = true;
            var vid = it.video || '';
            if (vid && vistosVideos[vid]) vid = '';
            if (vid) vistosVideos[vid] = true;
            testimonios.push({
              nombre: it.nombre,
              rol: it.rol || (d.data.programa || d.data.name || 'Alumni ENAE'),
              cita: it.cita.replace(/^[«"]|[»"]$/g, ''),
              foto: it.foto ? resolverMediaStudio(it.foto, '/apps/dossiers-masters/') : 'img/recurso-posgrado.jpg',
              video: vid,
              fuente: 'Testimonio verificado · Dossier ' + (d.data.programa || d.data.name || 'ENAE Studio')
            });
          });
        });
      });

      if (testimonios.length) {
        var idxT = 0;
        var bq = $('blockquote p', vozBloque);
        var cap = $('figcaption', vozBloque);
        var imgT = $('.voz__retrato img', vozBloque);
        var epT = $('.voz__cita .epigrafe', vozBloque);
        if (epT && !$('.voz__head', vozBloque)) {
          var headWrap = document.createElement('div');
          headWrap.className = 'voz__head';
          epT.parentNode.insertBefore(headWrap, epT);
          headWrap.appendChild(epT);
          if (testimonios.length > 1) {
            var nav = document.createElement('div');
            nav.className = 'voz__nav';
            nav.innerHTML =
              '<button type="button" class="voz__btn" data-voz="prev" aria-label="Testimonio anterior">&#8592;</button>' +
              '<span class="voz__cuenta">01 / ' + String(testimonios.length).padStart(2, '0') + '</span>' +
              '<button type="button" class="voz__btn" data-voz="next" aria-label="Siguiente testimonio">&#8594;</button>';
            headWrap.appendChild(nav);
          }
        }
        var renderTestimonio = function (i) {
          var t = testimonios[i];
          if (bq) bq.textContent = '«' + t.cita + '»';
          if (cap) {
            cap.innerHTML =
              '<strong>' + esc(t.nombre) + '</strong>' +
              '<span>' + esc(t.rol) + '</span>' +
              '<span class="fuente" style="margin:0">' + esc(t.fuente) + '</span>' +
              (t.video ? '<a class="voz__enlace" href="' + esc(t.video) + '" target="_blank" rel="noopener">Ver historia completa</a>' : '');
          }
          if (imgT && t.foto) {
            imgT.onerror = function () { if (imgT.getAttribute('src') !== 'img/recurso-posgrado.jpg') imgT.setAttribute('src', 'img/recurso-posgrado.jpg'); };
            imgT.setAttribute('src', t.foto);
            imgT.setAttribute('alt', t.nombre + ' · ' + t.rol);
          }
          var cnt = $('.voz__cuenta', vozBloque);
          if (cnt) cnt.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(testimonios.length).padStart(2, '0');
        };
        renderTestimonio(0);
        $$('.voz__btn', vozBloque).forEach(function (btn) {
          btn.addEventListener('click', function () {
            idxT = btn.getAttribute('data-voz') === 'prev'
              ? (idxT - 1 + testimonios.length) % testimonios.length
              : (idxT + 1) % testimonios.length;
            renderTestimonio(idxT);
          });
        });
      }
    }

    // 5. Banderas SVG oficiales (/api/flags) en las 4 tarjetas regionales de #internacional
    var regCards = $$('#internacional .inter__regiones li');
    if (regCards.length && Array.isArray(flags) && flags.length) {
      var flagByCode = {};
      flags.forEach(function (f) { flagByCode[String(f.code || '').toLowerCase()] = f; });
      var grupos = [
        ['mx', 'co', 'pe', 'ec', 'us'],
        ['cn', 'jp', 'kr', 'sg'],
        ['in', 'ae'],
        ['ma', 'ng', 'za', 'ke']
      ];
      regCards.forEach(function (li, i) {
        if ($('.inter__flags', li)) return;
        var codes = grupos[i] || [];
        var valid = codes.map(function (c) { return flagByCode[c]; }).filter(Boolean);
        if (!valid.length) return;
        var div = document.createElement('div');
        div.className = 'inter__flags';
        div.innerHTML = valid.map(function (f) {
          return '<img src="' + esc(f.url_4x3) + '" alt="' + esc(f.name) + '" title="' + esc(f.name) + '" width="22" height="16" loading="lazy">';
        }).join('');
        var pFu = $('.fuente', li);
        if (pFu) li.insertBefore(div, pFu);
        else li.appendChild(div);
      });
    }
  }

  function hidratarLegal() {
    var txt = window.ENAE.legal('es', { precios: true });
    var notice = window.ENAE.legalNotice('es');
    var pieDatos = $('.pie__datos');
    if (txt && pieDatos && !$('.pie__legal-studio', pieDatos.parentNode)) {
      var p = document.createElement('p');
      p.className = 'fuente pie__legal-studio';
      p.style.cssText = 'margin-top:24px;color:rgba(255,255,255,.68);max-width:none;';
      p.innerHTML = '<strong>' + esc(notice || 'Aviso legal:') + '</strong> ' + esc(txt);
      pieDatos.parentNode.insertBefore(p, $('.pie__base'));
    }
  }

  window.ENAE.ready.then(function () {
    if (!window.ENAE.online) return;
    var progs = window.ENAE.programs() || [];
    Promise.all([
      fetchJson('/api/calendars'),
      fetchJson('/api/promotions'),
      fetchJson('/api/dossiers'),
      fetchJson('/api/dossiers-cursos'),
      fetchJson('/api/image-bank'),
      fetchJson('/api/brand/assets'),
      fetchJson('/api/flags')
    ]).then(function (res) {
      var calData = res[0];
      var promos = res[1];
      var dossiers = Array.isArray(res[2]) ? res[2] : [];
      var courseDossiers = Array.isArray(res[3]) ? res[3] : [];
      var bankData = res[4];
      var brandAssets = Array.isArray(res[5]) ? res[5] : [];
      var flagsData = res[6];

      var cals = (calData && calData.calendars) || [];
      var imageBank = (bankData && (Array.isArray(bankData.images) ? bankData.images : (Array.isArray(bankData.items) ? bankData.items : []))) || [];
      var flags = (flagsData && Array.isArray(flagsData.flags)) ? flagsData.flags : [];
      var ctx = {
        promos: promos,
        dossiers: dossiers,
        courseDossiers: courseDossiers,
        imageBank: imageBank,
        brandAssets: brandAssets,
        flags: flags
      };

      hidratarHome(progs, cals, ctx);
      hidratarRankings();
      hidratarMarcaYRecursos(ctx);
      hidratarFicha(progs, cals, ctx);
      hidratarLegal();
      if (typeof window.ENAE_MENU_SYNC === 'function') {
        window.ENAE_MENU_SYNC(progs);
      }
      var totalDossiers = dossiers.length + courseDossiers.length;
      pintarBadgeStudio(
        'ENAE Studio · ' + progs.length + ' programas · ' + cals.length + ' calendarios · ' +
        totalDossiers + ' dossieres · ' + imageBank.length + ' recursos'
      );
    });
  });
  }

  bootWithEnaeData(initStudioSync);
})();
