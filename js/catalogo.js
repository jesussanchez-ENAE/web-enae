/* ENAE · Índice de programas (#cuadro-inicios)
   Las fichas .prog-card de index.html o de studio-sync.js son los datos: aquí se convierten en filas.
   Los filtros viven en obra.js, que llama a window.ENAE_CATALOGO en cada cambio. */
(() => {
  'use strict';
  const cuadro = document.querySelector('#cuadro-inicios');
  if (!cuadro) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reposo\b/.test(location.search);
  const CURVA = 'cubic-bezier(.16, 1, .3, 1)';
  const norm = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const texto = (el) => (el ? el.textContent.trim() : '');
  const nodo = (tag, clase, contenido) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (contenido != null) e.append(contenido);
    return e;
  };
  const PREFIJO = /^(?:MBA \+ )?(?:Máster|Programa Superior|Curso)(?: Universitario| Internacional| Superior| Ejecutivo)? (?:en|de|in) /i;
  const REDUNDANTE = /^(ficha |curso especializado$|título universitario oficial$)/i;
  const fecha = (iso) => {
    const d = new Date(iso + 'T00:00:00');
    return `${d.getDate()} ${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')} ${d.getFullYear()}`;
  };
  const futura = (iso) => iso && new Date(iso + 'T23:59:59') >= new Date();
  let serie = 0;

  function crearFila(card) {
    const id = `programa-${++serie}`, iso = card.dataset.inicio || '', titulo = texto($('.prog-card__titulo', card));
    const empresas = card.classList.contains('prog-card--empresas');
    const tipo = texto($('.prog-card__tipo', card)), promo = $('.c-promo-tag', card);
    if (promo) promo.remove();
    const [area, ...resto] = texto($('.prog-card__area', card)).split(' · ');
    const pre = (titulo.match(PREFIJO) || [''])[0];

    const f = nodo('article', 'fila');
    Object.assign(f.dataset, card.dataset);
    f.dataset.titulo = norm(titulo.slice(pre.length));
    f.dataset.rama = norm(area);
    f.dataset.clave = ' ' + norm([titulo, card.dataset.area, area, ...resto, tipo, texto($('.prog-card__modo', card))].join(' '));
    if (empresas) f.dataset.siempre = '';

    const btn = nodo('button', 'fila__btn');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    // El título completo queda junto en .prog-card__titulo: obra.js lo lee de ahí
    const t = nodo('span', 'fila__titulo prog-card__titulo');
    const sPre = nodo('span', 'fila__pre', pre || (norm(titulo).includes(norm(tipo)) ? tipo.split(' ')[0] : tipo) + ' '), sNucleo = nodo('span', 'fila__nucleo', titulo.slice(pre.length));
    if (pre) t.append(sPre, sNucleo); else t.append(sNucleo);
    const mas = nodo('span', 'fila__mas');
    mas.setAttribute('aria-hidden', 'true');
    btn.append(nodo('span', iso ? 'fila__fecha' : 'fila__fecha es-abierta', (iso ? fecha(iso) : empresas ? 'Todo el año' : 'Por confirmar')), ' ');
    if (!pre) btn.append(sPre);
    btn.append(t, ' ', nodo('span', 'fila__area', area), mas);
    const h = nodo('h3', '', btn);

    const img = $('img', card);
    if (img) { img.alt = ''; img.loading = 'lazy'; }
    const dl = nodo('dl');
    const dato = (k, ...v) => { const dd = nodo('dd'); dd.append(...v); dl.append(nodo('dt', '', k), dd); };
    if (iso) dato('Inicio', fecha(iso));
    dato(iso ? 'Estado' : 'Inicio', $('.estado', card) || 'Por confirmar');
    dato('Modalidad', texto($('.prog-card__modo', card)) || 'Por confirmar');
    dato('Título', [tipo, ...resto.filter((r) => !REDUNDANTE.test(r))].join(' · '));
    if (promo) dato('Promoción', promo);

    const acciones = nodo('div', 'fila__acciones'), ver = $('.prog-card__ver', card), cta = $('.prog-card__cta', card);
    if (ver) { ver.className = 'boton boton--claro c-prog-link'; acciones.append(ver); }
    if (cta) { cta.className = ''; acciones.append(cta); }
    const int = nodo('div', 'fila__int');
    if (img) int.append(img);
    int.append(dl, acciones);
    const panel = nodo('div', 'fila__panel', nodo('div', '', int));
    panel.id = id;
    f.append(h, panel);
    return f;
  }

  /* Convierte las fichas que haya (al cargar y cada vez que ENAE Studio las regenera) */
  function montar() {
    const cards = $$('.prog-card', cuadro);
    if (!cards.length) return;
    cuadro.classList.add('es-indice');
    cards.forEach((c) => c.replaceWith(crearFila(c)));
    resumir();
  }

  const filas = () => $$('.fila', cuadro);
  const esTipo = (f, tipo) => tipo === 'todos' || f.dataset.tipo === tipo || (tipo === 'master' && f.dataset.tipo === 'universitario');

  /* Recuentos de las pestañas y de la E, y el próximo inicio de cada brazo */
  function resumir() {
    const todas = filas();
    $$('[data-cuenta-tipo]').forEach((el) => {
      const n = todas.filter((f) => esTipo(f, el.dataset.cuentaTipo)).length;
      el.textContent = el.hasAttribute('data-con-nombre') ? `${n} ${n === 1 ? 'programa' : 'programas'}` : n;
    });
    $$('[data-cuenta-buscar]').forEach((el) => { el.textContent = todas.filter((f) => coincide(f, el.dataset.cuentaBuscar)).length; });
    $$('[data-proximo-tipo]').forEach((el) => {
      const p = todas.filter((f) => esTipo(f, el.dataset.proximoTipo)).map((f) => f.dataset.inicio).filter(futura).sort()[0];
      el.textContent = p ? `Próximo inicio, ${fecha(p)}` : 'Fechas por confirmar';
    });
  }

  /* Por fecha: primero lo que está por empezar, luego sin fecha, luego lo que ya empezó y al final empresas */
  const CLAVES = {
    fecha: (f) => ('siempre' in f.dataset ? '3' : !f.dataset.inicio ? '1' : futura(f.dataset.inicio) ? '0' + f.dataset.inicio : '2' + f.dataset.inicio),
    area: (f) => f.dataset.rama,
    nombre: (f) => f.dataset.titulo,
  };
  function ordenar() {
    const k = CLAVES[($('#inicios-orden') || {}).value] || CLAVES.fecha;
    const antes = filas();
    const orden = antes.map((f, i) => [k(f), i, f]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])).map((x) => x[2]);
    if (orden.some((f, i) => f !== antes[i])) cuadro.append(...orden);
  }

  /* FLIP: cada fila va desde donde estaba hasta su sitio nuevo. Solo si el índice está a la vista */
  let estrenado = false;
  function cambiar(fn) {
    const r = cuadro.getBoundingClientRect();
    if (quieto || !estrenado || r.top > innerHeight || r.bottom < 0) { estrenado = true; fn(); return; }
    const antes = new Map(filas().map((f) => [f, f.hidden ? null : f.offsetTop]));
    fn();
    filas().forEach((f) => {
      if (f.hidden) return;
      const a = antes.get(f), b = f.offsetTop;
      if (a == null) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: CURVA });
      else if (a !== b) f.animate([{ transform: `translateY(${a - b}px)` }, { transform: 'none' }], { duration: 600, easing: CURVA });
    });
  }

  // «rrhh», «RR. HH.» y «recursos humanos» son la misma búsqueda
  const palabras = (f, q) => q.split(/\s+/).filter(Boolean).every((w) => f.dataset.clave.includes(' ' + w));
  const coincide = (f, q) => { const n = norm(q); return palabras(f, n) || palabras(f, n.replace(/\brr\.?\s*hh\b\.?|\brrhh\b/g, 'recursos humanos')); };

  function abrir(f) {
    filas().forEach((x) => {
      x.classList.toggle('abierta', x === f);
      $('.fila__btn', x).setAttribute('aria-expanded', x === f);
    });
  }
  cuadro.addEventListener('click', (e) => {
    const b = e.target.closest('.fila__btn');
    if (!b) return;
    const f = b.closest('.fila');
    abrir(f.classList.contains('abierta') ? null : f);
    ocultar();
  });

  /* La foto sigue al puntero con un poco de retraso; el bucle se para en cuanto llega */
  const lupa = nodo('div', 'lupa');
  lupa.setAttribute('aria-hidden', 'true');
  document.body.append(lupa);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, vista = null;
  const ocultar = () => lupa.classList.remove('es-visible');
  function paso() {
    const v = quieto ? 1 : 0.16;
    x += (tx - x) * v; y += (ty - y) * v;
    lupa.style.transform = `translate(${x}px, ${y}px)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(paso) : 0;
  }
  cuadro.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = e.target.closest('.fila__btn'), f = b && b.closest('.fila'), foto = f && $('img', f);
    if (!foto || f.classList.contains('abierta')) { ocultar(); return; }
    // En vertical se apoya en la fila, para no tapar lo que se está leyendo
    const r = f.getBoundingClientRect();
    tx = Math.min(Math.max(e.clientX + 32, innerWidth * 0.62), innerWidth - 320);
    ty = r.top - 200 > 80 ? r.top - 200 : r.bottom;
    if (!lupa.classList.contains('es-visible')) { x = tx; y = ty; }
    if (vista !== f) {
      vista = f;
      const im = new Image();
      im.alt = ''; im.src = foto.src;
      lupa.append(im);
      while (lupa.children.length > 2) lupa.firstChild.remove();
    }
    lupa.classList.add('es-visible');
    if (!raf) raf = requestAnimationFrame(paso);
  });
  cuadro.addEventListener('pointerleave', ocultar);
  addEventListener('scroll', ocultar, { passive: true });

  window.ENAE_CATALOGO = { montar, ordenar, cambiar, coincide, esTipo };
})();
