/* ENAE · Menú principal v4 — mega-panel temático, buscador con '/' y cajón móvil */
(() => {
  'use strict';
  const hdr = document.getElementById('hdr');
  if (!hdr) return;

  const isHome = /(?:^|\/)(?:index\.html)?$/.test(location.pathname);
  const toHome = hash => (isHome ? hash : 'index.html' + hash);
  const ctaHref = hdr.dataset.ctaHref || toHome('#contacto');

  const IMG = {
    gala: 'img/recurso-executive.jpg',
    digital: 'img/recurso-ia-ponencia.jpg',
    fjd: 'img/recurso-red-empresas.jpg'
  };

  const NAV = [
    ['master', 'Máster'],
    ['exec', 'Programas ejecutivos'],
    ['cursos', 'Cursos'],
    ['emp', 'Empresas'],
    ['news', 'Actualidad'],
    ['about', 'Sobre ENAE']
  ];
  const ORDER = [...NAV.map(n => n[0]), 'search'];
  const GLYPH = { master: '>>>', exec: '¨¨¨', cursos: 'CCC', emp: '***', news: '+++', about: '///', search: '' };

  const AREAS = ['Agronegocios', 'Comercial y marketing', 'Dirección y gestión', 'Finanzas', 'Legal y fiscal', 'Operaciones', 'Riesgos', 'Personas y RR. HH.', 'Tecnología y datos'];
  const MASTERS = [
    ['Máster en Dirección de Negocios Internacionales con IA', [1, 2], ['Título propio', 'Ficha disponible'], 'programa.html'],
    ['Máster en IA Agéntica aplicada al Marketing', [1, 8], ['Título propio'], toHome('#inicios')],
    ['Máster en Inteligencia Artificial y Data Science', [8], ['Título propio', 'Doble título MBA'], toHome('#inicios')],
    ['Máster en Big Data for Business', [8], ['Título propio', 'Ficha disponible'], 'programa.html'],
    ['Máster en Recursos Humanos, IA y Talento Digital', [7], ['Título propio', 'Doble título MBA'], toHome('#inicios')],
    ['Máster en People Analytics, IA y Data Science para RR. HH.', [7, 8], ['Título propio'], toHome('#inicios')],
    ['Máster en Asesoría Fiscal', [4], ['Título propio'], toHome('#inicios')],
    ['Máster en Finanzas, Fintech y Control Estratégico', [3], ['Título propio', 'Doble título MBA'], toHome('#inicios')],
    ['Máster in Digital Transformation, mención Fintech', [3, 8], ['In English'], toHome('#inicios')],
    ['Máster Universitario en Logística y Dirección de Operaciones', [5], ['Universitario', 'Doble título MBA'], toHome('#inicios')],
    ['Máster Universitario en Gestión de Riesgos en las Organizaciones', [6], ['Universitario', 'Doble título MBA'], toHome('#inicios')],
    ['Máster Universitario en Dirección de Agronegocios', [0], ['Universitario', 'Doble título MBA'], toHome('#inicios')],
    ['Máster en Marketing Digital e IA', [1, 8], ['Título propio'], toHome('#inicios')],
    ['Master International Trade', [1, 2], ['In English'], 'programa.html'],
    ['Executive MBA', [2], ['Executive'], toHome('#inicios')],
    ['Global Executive MBA', [2], ['Executive', 'Internacional'], toHome('#inicios')]
  ];

  const COURSES = [
    ['Power BI y Analítica de Negocio', [8], 'Online', 30, true, true],
    ['Conversion Rate Optimization (CRO)', [1], 'Online', 20, true, true],
    ['Ecommerce avanzado', [1], 'Semipresencial', 40, true, true],
    ['Agentes inteligentes MCP y automatización cognitiva', [8], 'Online', 24, true, true],
    ['Análisis exploratorio de datos y estadística', [8], 'Online', 30, true],
    ['Aprovisionamiento y gestión de compras', [5], 'Presencial', 20, true],
    ['Balanced Scorecard', [2], 'Presencial', 16, true],
    ['Bases para el estudio del sistema tributario español', [4], 'Online', 30, true],
    ['Business Analytics e IA aplicada a las finanzas', [3, 8], 'Semipresencial', 40, true],
    ['Casos de éxito y fracaso de la innovación', [2], 'Presencial', 12, false],
    ['Clima y wellbeing', [7], 'Presencial', 16, true],
    ['Control, tratamiento y mitigación del riesgo', [6], 'Online', 24, true],
    ['CRM, activación comercial y voice agents', [1, 8], 'Online', 20, true],
    ['Dashboards y reporting', [8], 'Online', 20, true],
    ['Data mining y machine learning', [8], 'Online', 40, true],
    ['Datos, APIs y marketing analytics', [1, 8], 'Online', 24, true],
    ['Deep learning: aplicación en visión y lenguaje', [8], 'Online', 30, false],
    ['Gestión de Tesorería', [3], 'Semipresencial', 24, true],
    ['Dirección comercial y negociación para la empresa agroalimentaria', [0, 1], 'Presencial', 20, true],
    ['Dirección de equipos de alto rendimiento', [7, 2], 'Presencial', 20, true],
    ['Dirección de proyectos de innovación', [2], 'Semipresencial', 24, true],
    ['Diseño organizacional', [7, 2], 'Presencial', 16, true]
  ];
  const CURSO_TOP = COURSES.filter(c => c[5]).map(c => c[0]);
  const CURSOS = COURSES.map(c => c[0]);
  const EXEC_OPEN = [
    'Programa Superior de Liderazgo para Directivas',
    'Global Executive MBA',
    'Inteligencia artificial y Business Analytics para finanzas',
    'Experto en ventas y dirección comercial con IA aplicada'
  ];
  const EXEC_SOON = [
    'Programa avanzado de control de gestión estratégico (Controller)',
    'Magistrae',
    'Escuela de gestores',
    'Liderando el consejo',
    'Dirección y gestión de la innovación',
    'El ciclo de vida del talento'
  ];
  const EMPRESAS = [
    { t: 'Formación a medida', d: 'Programas diseñados para las necesidades de tu equipo.', cta: 'Diseña tu programa', href: toHome('#mas-enae') },
    { t: 'FUNDAE: formación bonificada', d: 'Aprovecha los créditos de formación de tu empresa.', cta: 'Consultar condiciones', href: ctaHref },
    { t: 'Hazte empresa socia', d: 'Ventajas exclusivas y acceso a la red de conocimiento ENAE.', cta: 'Ver ventajas', href: toHome('#mas-enae') },
    { t: 'Patronato y empresas', d: 'Más de 200 organizaciones colaboran con nuestra escuela.', cta: 'Ver red empresarial', href: toHome('#mas-enae') }
  ];
  const ACTUALIDAD = [
    { t: 'Noticias y blog', d: 'Lo último de la escuela y artículos de nuestros profesores', href: 'https://www.enae.es/actualidad' },
    { t: 'Agenda', d: 'Webinars, masterclass y jornadas', href: toHome('#actualidad') },
    { t: 'Estrategia web', d: 'Dirección creativa y arquitectura de ENAE.es', href: 'estrategia.html' }
  ];
  const EVENTS = {
    gala: { img: IMG.gala, alt: 'Directivos conversando en el encuentro Executive MBA', tag: 'Evento', t: 'Gala 30 aniversario Executive MBA', href: ctaHref },
    digital: { img: IMG.digital, alt: 'Ponencia de inteligencia artificial y marketing digital', tag: 'Congreso', t: 'ENAE Digital Meeting: congreso de marketing digital', href: ctaHref }
  };
  const ABOUT = [
    { h: 'Conócenos', links: [['Quiénes somos', toHome('#por-que')], ['¿Por qué estudiar en ENAE?', toHome('#por-que')], ['Cómo se estudia', toHome('#inicios')], ['Documento de estrategia', 'estrategia.html']] },
    { h: 'Admisión', links: [['Recibe el programa', ctaHref], ['Becas y financiación', 'programa.html#precio'], ['Alumnos internacionales', toHome('#mas-enae')]] },
    { h: 'Calidad y reconocimientos', links: [['Rankings Forbes, QS y El Mundo', toHome('#reconocimientos')], ['Membresías AACSB, EFMD y CLADEA', toHome('#reconocimientos')], ['Universidad de Murcia y UPCT', toHome('#por-que')]] },
    { h: 'Institución', links: [['La Fundación (desde 1988)', toHome('#por-que')], ['Presencia global (América, Asia y África)', toHome('#mas-enae')], ['Contacto y horario', ctaHref]] }
  ];
  const PAGES = [
    ['Becas, financiación y bonificaciones', 'programa.html#precio'],
    ['Proceso de admisión', 'programa.html#admision'],
    ['Cómo se estudia', toHome('#inicios')],
    ['Bolsa de empleo y Agencia de Colocación', toHome('#mas-enae')],
    ['ENAE Internacional (América, China, India y África)', toHome('#mas-enae')],
    ['Rankings y redes académicas', toHome('#reconocimientos')]
  ];
  let INDEX = [
    ...MASTERS.map(m => ({ t: m[0], tag: 'Máster', href: m[3] })),
    ...EXEC_OPEN.map(t => ({ t, tag: 'Ejecutivo', href: toHome('#inicios') })),
    ...CURSOS.map(t => ({ t, tag: 'Curso', href: toHome('#inicios') })),
    ...PAGES.map(([t, href]) => ({ t, tag: 'Página', href }))
  ];
  const SUGG = ['MBA', 'Inteligencia artificial', 'Marketing', 'Logística', 'Becas'];
  /* Iconos de la librería de ENAE Studio (recursos/iconos) */
  const SOCIAL = [
    ['Instagram', '<path d="M4 8a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.5 7.5v.01" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    ['X', '<path d="M4 4l11.733 16h4.267l-11.733 -16z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    ['LinkedIn', '<path d="M8 11v5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 8v.01" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 16v-5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 16v-3a2 2 0 1 0 -4 0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    ['YouTube', '<path d="M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 9l5 3l-5 3z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>'],
    ['Facebook', '<path d="M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>']
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ARR = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l14 0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 16l4 -4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 8l4 4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CHEV = '<svg class="chev" viewBox="5 8 14 8" aria-hidden="true"><path d="M6 9l6 6l6 -6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SEARCH_I = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m21.393,18.565l7.021,7.021c.781.781.781,2.047,0,2.828h0c-.781.781-2.047.781-2.828,0l-7.021-7.021" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13" cy="13" r="10" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1280px)');
  const stg = i => `class="stg" style="--i:${Math.min(i, 14)}"`;

  function highlight(text, q) {
    const i = norm(text).indexOf(norm(q));
    if (!q || i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  const search = q => { const n = norm(q.trim()); return n ? INDEX.filter(r => norm(r.t).includes(n)).slice(0, 8) : []; };

  const featCard = (ev, glyph, eyebrow, title, text, cta, i) => `
    <a href="${esc(ev.href || ctaHref)}" class="feat stg" style="--i:${i}">
      <div class="media"><img src="${ev.img}" alt="${esc(ev.alt)}" loading="lazy"></div>
      <div class="body">
        <div class="top"><span class="eyebrow" style="color:inherit;opacity:.8">${esc(eyebrow)}</span>${glyph ? `<span class="glyph" aria-hidden="true">${esc(glyph)}</span>` : ''}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(text)}</p>
        <span class="cta"><span class="ul">${esc(cta)}</span>${ARR}</span>
      </div>
    </a>`;

  const evCard = (ev, i) => `
    <a href="${esc(ev.href || ctaHref)}" class="ev stg" style="--i:${i}">
      <div class="media"><img src="${ev.img}" alt="${esc(ev.alt)}" loading="lazy"></div>
      <span class="tag">${esc(ev.tag)}</span>
      <span class="t">${esc(ev.t)}</span>
      <span class="more">Ver más ${ARR}</span>
    </a>`;

  const colLinks = (head, links, start, light) => `
    <div>
      <div class="eyebrow col-h stg" style="--i:${start}">${esc(head)}</div>
      ${links.map(([label, href], i) => `<a href="${esc(href)}" class="lnk${light ? ' light' : ''}" ${stg(start + i + 1)}><span class="ul">${esc(label)}</span>${ARR}</a>`).join('')}
    </div>`;

  const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5l10 -10" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CATALOG = {
    master: { items: MASTERS.map(([t, a, tags, href]) => ({ t, a, tags, href })), all: 'Másteres', noun: ['programa', 'programas'], label: 'másteres', limit: 0, flags: [] },
    cursos: {
      items: COURSES.map(([t, a, mode, h, fundae, top]) => ({ t, a, mode, h, fundae, top: !!top, href: toHome('#inicios') })).sort((x, y) => y.top - x.top || x.t.localeCompare(y.t, 'es')),
      all: 'Cursos', noun: ['curso', 'cursos'], label: 'cursos', limit: 8,
      flags: [['fundae', 'Bonificable FUNDAE', it => it.fundae], ['online', 'Online', it => it.mode === 'Online']]
    }
  };
  const cat = { master: { area: 'Todos', q: '', on: new Set() }, cursos: { area: 'Todos', q: '', on: new Set() } };

  function catalogPanel(k, foot, aside) {
    const C = CATALOG[k];
    return `
      <div class="p-cat p-${k}">
        <div class="rail" role="group" aria-label="Áreas de educación"><div class="rail-in">
          <div class="eyebrow stg" style="--i:0">Áreas de educación</div>
          <div class="areas" id="${k}-areas"></div>
        </div></div>
        <div>
          <div class="m-head stg" style="--i:1">
            <div><h2 class="p-title" id="${k}-title"></h2><p class="p-sub" id="${k}-count" aria-live="polite"></p></div>
            <label class="field">${SEARCH_I}<input id="${k}-q" data-cat="${k}" type="text" placeholder="Filtrar por nombre" aria-label="Filtrar ${C.label} por nombre" autocomplete="off"></label>
          </div>
          ${C.flags.length ? `<div class="tgls stg" style="--i:2" role="group" aria-label="Filtros rápidos">${C.flags.map(([id, l]) => `<button type="button" class="tgl" data-cat="${k}" data-flag="${id}" aria-pressed="false">${CHECK}${esc(l)}</button>`).join('')}</div>` : ''}
          <div id="${k}-list"></div>
          ${foot}
        </div>
        ${aside}
      </div>`;
  }

  const PANELS = {
    master: () => catalogPanel('master',
      `<div class="foot stg" style="--i:14">
        <span class="help">¿No sabes cuál elegir? <a href="${esc(ctaHref)}" class="ul">Habla con admisiones</a></span>
        <a href="${esc(toHome('#inicios'))}" class="pill btn-p" data-ir-inicios-tipo="master">Ver todos los másteres ${ARR}</a>
      </div>`,
      featCard(EVENTS.digital, '>>>', 'Congreso · Marketing digital', '¿Conoces el ENAE Digital Meeting?', 'El evento de marketing digital y estrategia más completo de ENAE.', 'Descubre el programa', 3)),
    exec: () => `
      <div class="p-exec">
        <div>
          <div class="eyebrow col-h stg" style="--i:0"><span class="live" aria-hidden="true"></span>Inscripción abierta</div>
          ${EXEC_OPEN.map((l, i) => `<a href="${esc(toHome('#inicios'))}" class="lnk" data-ir-inicios-tipo="executive" ${stg(i + 1)}><span class="ul">${esc(l)}</span>${ARR}</a>`).join('')}
        </div>
        <div class="soon stg" style="--i:2">
          <div class="row col-h"><span class="eyebrow">Próximamente</span><a href="${esc(ctaHref)}" class="ul">Avísame cuando abran</a></div>
          ${EXEC_SOON.map((l, i) => `<a href="${esc(ctaHref)}" class="lnk light" ${stg(i + 3)}><span class="ul">${esc(l)}</span>${ARR}</a>`).join('')}
        </div>
        ${featCard(EVENTS.gala, '¨¨¨', 'Evento · Alumni', 'Gala 30 aniversario Executive MBA', 'Más de tres décadas formando directivos. Celébralo con la comunidad ENAE.', 'Más información', 4)}
      </div>
      <div class="foot stg" style="--i:12"><span class="help">Formación para directivos en activo, con clases compatibles con tu trabajo.</span><a href="${esc(toHome('#inicios'))}" class="pill btn-p" data-ir-inicios-tipo="executive">Ver programas ejecutivos ${ARR}</a></div>`,
    cursos: () => catalogPanel('cursos',
      `<div class="foot stg" style="--i:14">
        <span class="help">Formación corta para actualizar una competencia concreta.</span>
        <a href="${esc(toHome('#inicios'))}" class="pill btn-o" data-ir-inicios-tipo="curso">Ver catálogo de cursos (${COURSES.length}) ${ARR}</a>
      </div>`,
      `<div class="aside stg" style="--i:3">
        <div class="note">
          <span class="eyebrow">Formación bonificable</span>
          <h3>Tu empresa puede financiar tu curso</h3>
          <p>Muchos cursos pueden bonificarse con los créditos de formación de tu empresa a través de FUNDAE (condiciones por confirmar).</p>
          <a href="${esc(ctaHref)}" class="pill btn-p">Consultar bonificación ${ARR}</a>
        </div>
        <div class="advisor">
          <h3>¿No sabes cuál elegir?</h3>
          <p>Te orientamos en 15 minutos según tu perfil y objetivos.</p>
          <a href="${esc(ctaHref)}" class="lnk"><span class="ul">Habla con admisiones</span>${ARR}</a>
          <a href="tel:+34968899899" class="tel"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="m21.3832,18.2745l-3.1744,3.9688c-3.4906-2.0516-6.3996-4.9606-8.4513-8.4513l3.9702-3.1756L9.9013,1.9994l-6.4617,1.6761c-.9444.2466-1.555,1.1606-1.4212,2.1274,1.7626,12.5517,11.6278,22.4169,24.1795,24.1795.9665.1332,1.8799-.4773,2.1264-1.4212l1.6758-6.4603-8.6168-3.8264Z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="m19,8c2.7614,0,5,2.2386,5,5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="m19,3c5.5228,0,10,4.4772,10,10" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>968 899 899</a>
        </div>
      </div>`),
    emp: () => `
      <div class="p-emp">
        <div class="cards">
          ${EMPRESAS.map((c, i) => `<a href="${esc(c.href)}" class="card stg" style="--i:${i}"><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p><span class="go">${esc(c.cta)} ${ARR}</span></a>`).join('')}
        </div>
        ${featCard({ img: IMG.fjd, alt: 'Foro de talento y empresas colaboradoras de ENAE', href: toHome('#mas-enae') }, '***', 'Talento · Empleo', 'Agencia de Colocación', 'Bolsa de empleo propia y foro anual para conectar empresas con el talento ENAE.', 'Conocer la red', 4)}
      </div>`,
    news: () => `
      <div class="p-news">
        <div>${ACTUALIDAD.map((a, i) => `<a href="${esc(a.href)}" class="big stg" style="--i:${i}"><span class="t"><span class="ul">${esc(a.t)}</span>${ARR}</span><span class="d">${esc(a.d)}</span></a>`).join('')}</div>
        ${evCard(EVENTS.gala, 2)}
        ${evCard(EVENTS.digital, 3)}
      </div>`,
    about: () => `
      <div class="p-about">${ABOUT.map((g, gi) => colLinks(g.h, g.links, gi * 2, true)).join('')}</div>
      <div class="foot stg" style="--i:12">
        <div class="social"><span>Síguenos en</span>${SOCIAL.map(([n, p]) => `<a href="https://www.enae.es/" aria-label="ENAE en ${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></a>`).join('')}</div>
        <a href="${esc(ctaHref)}" class="pill btn-o">Contacto ${ARR}</a>
      </div>`,
    search: () => `
      <div class="p-search">
        <form class="s-form stg" style="--i:0" role="search" id="s-form">
          <label class="s-field">${SEARCH_I}<input id="s-q" type="search" placeholder="Busca un máster, curso, programa o página" aria-label="Buscar en ENAE" autocomplete="off"><kbd aria-hidden="true">Esc</kbd></label>
          <button class="s-btn" type="submit">Buscar</button>
        </form>
        <div id="s-out"></div>
      </div>`
  };

  function searchIdle() {
    return `
      <div class="s-grid">
        <div>
          <div class="eyebrow stg" style="--i:1">Búsquedas frecuentes</div>
          <div class="s-chips">${SUGG.map((s, i) => `<button type="button" class="s-chip stg" style="--i:${i + 2}" data-sugg="${esc(s)}">${esc(s)}</button>`).join('')}</div>
          <div class="eyebrow col-h stg" style="--i:6">Accesos directos</div>
          ${[
            ['Máster en Dirección de Negocios Internacionales con IA', 'programa.html'],
            ['Máster en Big Data for Business', 'programa.html'],
            ['Becas, financiación y bonificaciones', 'programa.html#precio'],
            ['Cómo se estudia', toHome('#inicios')]
          ].map(([l, href], i) => `<a href="${esc(href)}" class="lnk light" ${stg(i + 7)}><span class="ul">${esc(l)}</span>${ARR}</a>`).join('')}
        </div>
        <div>
          <div class="eyebrow col-h stg" style="--i:3">Destacados</div>
          <div class="s-evs">${evCard(EVENTS.gala, 4)}${evCard(EVENTS.digital, 5)}</div>
        </div>
      </div>`;
  }

  function renderSearch(q) {
    const out = $('#s-out');
    if (!out) return;
    if (!q.trim()) { out.innerHTML = searchIdle(); replay($('[data-panel="search"]'), 0, out); return; }
    const res = search(q);
    out.innerHTML = res.length
      ? `<div class="s-res" aria-live="polite">${res.map((r, i) => `<a href="${esc(r.href)}" class="res stg" style="--i:${i}"><span>${highlight(r.t, q.trim())}</span><span class="tag">${r.tag}</span></a>`).join('')}</div>`
      : `<p class="empty stg" aria-live="polite">Sin resultados para «${esc(q.trim())}». Revisa la ortografía o <a href="${esc(ctaHref)}" style="font-weight:700;text-decoration:underline">habla con admisiones</a>.</p>`;
    replay($('[data-panel="search"]'), 0, out);
  }

  function renderCatalog(k) {
    const C = CATALOG[k], s = cat[k], ai = AREAS.indexOf(s.area), q = s.q.trim(), ql = norm(q);
    const flagged = C.items.filter(it => C.flags.every(([id, , fn]) => !s.on.has(id) || fn(it)));
    const list = flagged.filter(it => (ai < 0 || it.a.includes(ai)) && (!ql || norm(it.t).includes(ql)));
    const areas = [{ n: 'Todos', c: flagged.length }, ...AREAS.map((n, i) => ({ n, c: flagged.filter(it => it.a.includes(i)).length, any: C.items.some(it => it.a.includes(i)) }))].filter(a => a.n === 'Todos' || a.any);
    $(`#${k}-areas`).innerHTML = areas.map((a, i) => `<button type="button" class="area stg" style="--i:${Math.min(i + 1, 14)}" data-cat="${k}" data-area="${esc(a.n)}" aria-pressed="${a.n === s.area}"${!a.c && a.n !== s.area ? ' aria-disabled="true"' : ''}><span>${esc(a.n)}</span><span class="n">${a.c}</span></button>`).join('');
    $(`#${k}-title`).textContent = s.area === 'Todos' ? C.all : s.area;
    const fundae = list.filter(it => it.fundae).length;
    $(`#${k}-count`).textContent = list.length + ' ' + C.noun[list.length === 1 ? 0 : 1]
      + (C.flags.length && !s.on.has('fundae') && fundae ? ' · ' + fundae + ' bonificables' : '')
      + (q ? ' para «' + q + '»' : '');
    $$(`[data-cat="${k}"][data-flag]`).forEach(b => b.setAttribute('aria-pressed', String(s.on.has(b.dataset.flag))));

    const shown = C.limit ? list.slice(0, C.limit) : list;
    const item = (it, i) => {
      const tags = it.tags || (it.top ? [['Más demandado', ' m-chip-hot']] : []);
      return `<a href="${esc(it.href || toHome('#inicios'))}" class="m-item stg" style="--i:${Math.min(i + 2, 14)}">
        <span class="t"><span>${ql ? highlight(it.t, q) : esc(it.t)}</span>${ARR}</span>
        ${it.mode ? `<span class="meta">${esc(it.mode)} · ${it.h} h${it.fundae ? ' · <b class="fz">Bonificable</b>' : ''}</span>` : ''}
        ${tags.length ? `<span class="tags">${tags.map(g => Array.isArray(g) ? `<span class="m-chip${g[1]}">${esc(g[0])}</span>` : `<span class="m-chip">${esc(g)}</span>`).join('')}</span>` : ''}
      </a>`;
    };
    const filtered = s.area !== 'Todos' || q || s.on.size;
    const more = filtered && list.length > shown.length
      ? `<a href="${esc(toHome('#inicios'))}" class="more-all stg" style="--i:${shown.length + 2}"><span class="ul">Ver los ${list.length} ${C.noun[1]}${s.area !== 'Todos' ? ' de ' + esc(s.area) : ''}</span>${ARR}</a>` : '';
    $(`#${k}-list`).innerHTML = list.length
      ? `<div class="m-grid">${shown.map(item).join('')}${more}</div>`
      : `<p class="empty">Ningún ${C.noun[0]} coincide con estos filtros. <button type="button" data-reset="${k}">Quitar filtros</button>.</p>`;
  }
  const refresh = k => { renderCatalog(k); replay($(`[data-panel="${k}"]`), 0, $(`#${k}-list`)); };

  const state = { open: null };
  const mega = $('#mega'), body = $('#mega-body'), wm = $('#wm'), ink = $('#ink'), scrim = $('#scrim'), searchBtn = $('#search-btn');
  $('#nav-list').innerHTML = NAV.map(([id, label]) => `<li><button type="button" class="nav-btn" id="nav-${id}" data-id="${id}" aria-expanded="false" aria-controls="mega">${esc(label)}${CHEV}</button></li>`).join('');
  const btns = $$('.nav-btn', hdr);
  body.innerHTML = ORDER.map(id => `<section class="panel" data-panel="${id}" ${id === 'search' ? 'aria-label="Buscador"' : `aria-labelledby="nav-${id}"`} hidden>${PANELS[id]()}</section>`).join('');
  renderCatalog('master');
  renderCatalog('cursos');
  renderSearch('');

  function replay(panel, dir, scope) {
    if (!panel) return;
    panel.style.setProperty('--dx', (dir * 24) + 'px');
    if (scope) { $$('.stg', scope).forEach(el => { el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; }); return; }
    panel.classList.remove('is-entering'); panel.offsetWidth; panel.classList.add('is-entering');
  }
  function setGlyph(id) {
    const g = GLYPH[id] || '';
    wm.innerHTML = [...g].map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('');
    wm.classList.remove('is-entering'); wm.offsetWidth; wm.classList.add('is-entering');
  }
  function moveInk(btn) {
    if (!btn) { ink.style.opacity = 0; return; }
    ink.style.width = btn.offsetWidth - 20 + 'px';
    ink.style.transform = `translateX(${btn.offsetLeft + 10}px)`;
    ink.style.opacity = 1;
  }

  let timer;
  const schedule = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };

  function open(id, opts = {}) {
    clearTimeout(timer);
    const prev = state.open;
    if (prev === id) { if (opts.focus) focusFirst(); return; }
    const panel = $(`[data-panel="${id}"]`, body);
    const from = prev ? body.offsetHeight : 0;
    $$('.panel', body).forEach(p => { p.hidden = p !== panel; });
    if (!prev) mega.classList.add('no-fade');
    mega.dataset.theme = id;
    mega.scrollTop = 0;
    if (!prev) { mega.offsetWidth; mega.classList.remove('no-fade'); }
    state.open = id;

    if (prev && !reduced.matches) {
      body.style.height = 'auto';
      const to = body.offsetHeight;
      body.style.height = from + 'px'; body.offsetHeight;
      body.style.height = to + 'px';
      const done = e => { if (e.target === body) { body.style.height = ''; body.removeEventListener('transitionend', done); } };
      body.addEventListener('transitionend', done);
    }
    const dir = prev ? Math.sign(ORDER.indexOf(id) - ORDER.indexOf(prev)) : 0;
    replay(panel, dir);
    if (!prev || GLYPH[prev] !== GLYPH[id]) setGlyph(id);

    mega.classList.add('is-open');
    scrim.classList.add('is-on');
    btns.forEach(b => b.setAttribute('aria-expanded', String(b.dataset.id === id)));
    searchBtn.setAttribute('aria-expanded', String(id === 'search'));
    moveInk(btns.find(b => b.dataset.id === id));
    if (id === 'search') setTimeout(() => { const sq = $('#s-q'); if (sq) sq.focus(); }, 60);
    if (opts.focus) focusFirst();
  }
  function focusFirst() {
    const f = $(`[data-panel="${state.open}"]`, body).querySelector('input, button, a');
    if (f) f.focus();
  }
  function close(returnFocus) {
    clearTimeout(timer);
    if (!state.open) return;
    const target = state.open === 'search' ? searchBtn : btns.find(b => b.dataset.id === state.open);
    state.open = null;
    mega.classList.remove('is-open');
    scrim.classList.remove('is-on');
    btns.forEach(b => b.setAttribute('aria-expanded', 'false'));
    searchBtn.setAttribute('aria-expanded', 'false');
    moveInk(null);
    if (returnFocus && target) target.focus();
  }

  btns.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') schedule(() => open(b.dataset.id), state.open ? 80 : 160); });
    b.addEventListener('click', () => { state.open === b.dataset.id ? close() : open(b.dataset.id); });
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const n = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
        n.focus(); if (state.open) open(n.dataset.id);
      }
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(b.dataset.id, { focus: true }); }
    });
  });
  hdr.addEventListener('pointerenter', () => { if (state.open) clearTimeout(timer); });
  hdr.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && state.open && state.open !== 'search') schedule(() => close(), 320); });
  $('.m-nav', hdr).addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !state.open) clearTimeout(timer); });
  searchBtn.addEventListener('click', () => { if (!desktop.matches) { openDrawer($('#d-q')); return; } state.open === 'search' ? close(true) : open('search'); });
  scrim.addEventListener('click', () => close());
  hdr.addEventListener('focusout', e => { if (state.open && e.relatedTarget && !hdr.contains(e.relatedTarget)) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (drawer.classList.contains('is-open')) closeDrawer(); else close(true); }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && desktop.matches) { e.preventDefault(); open('search'); }
  });

  body.addEventListener('click', e => {
    const a = e.target.closest('[data-area]');
    if (a) {
      if (a.getAttribute('aria-disabled') === 'true') return;
      const k = a.dataset.cat; cat[k].area = a.dataset.area; refresh(k);
      const focusTarget = $(`#${k}-areas [data-area="${CSS.escape(cat[k].area)}"]`);
      if (focusTarget) focusTarget.focus();
      return;
    }
    const f = e.target.closest('[data-flag]');
    if (f) { const k = f.dataset.cat, on = cat[k].on; on.has(f.dataset.flag) ? on.delete(f.dataset.flag) : on.add(f.dataset.flag); refresh(k); return; }
    const r = e.target.closest('[data-reset]');
    if (r) { const k = r.dataset.reset; Object.assign(cat[k], { area: 'Todos', q: '' }); cat[k].on.clear(); $(`#${k}-q`).value = ''; refresh(k); $(`#${k}-q`).focus(); return; }
    const s = e.target.closest('[data-sugg]');
    if (s) { $('#s-q').value = s.dataset.sugg; renderSearch(s.dataset.sugg); $('#s-q').focus(); return; }
    const link = e.target.closest('a[href]');
    if (link) close();
  });
  body.addEventListener('input', e => { const k = e.target.dataset.cat; if (k && CATALOG[k]) { cat[k].q = e.target.value; refresh(k); } });
  const sq = $('#s-q');
  if (sq) {
    sq.addEventListener('input', e => renderSearch(e.target.value));
    sq.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { const f = $('#s-out a, #s-out button'); if (f) { e.preventDefault(); f.focus(); } } });
  }
  const sForm = $('#s-form');
  if (sForm) sForm.addEventListener('submit', e => { e.preventDefault(); const f = $('#s-out .res'); if (f) f.focus(); });

  let ticking = false;
  const syncHdrH = () => {
    const bar = hdr.querySelector('.bar');
    if (bar) document.documentElement.style.setProperty('--hdr-h', bar.getBoundingClientRect().bottom + 'px');
  };
  addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => { hdr.classList.toggle('is-compact', scrollY > 24); syncHdrH(); ticking = false; });
    }
  }, { passive: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { syncHdrH(); if (state.open) moveInk(btns.find(b => b.dataset.id === state.open)); }).observe(hdr.querySelector('.bar'));
  }
  syncHdrH();

  /* ── Cajón móvil ────────────────────────────────────────────── */
  const drawer = $('#drawer'), burger = $('#burger');
  const DRAWER = [
    ['master', 'Máster', [['', MASTERS.map(m => [m[0], m[3]])]], ['Ver todos los másteres', toHome('#inicios')]],
    ['exec', 'Programas ejecutivos', [['Inscripción abierta', EXEC_OPEN.map(t => [t, toHome('#inicios')])], ['Próximamente', EXEC_SOON.map(t => [t, ctaHref])]], ['Ver programas ejecutivos', toHome('#inicios')]],
    ['cursos', 'Cursos', [['Los más demandados', CURSO_TOP.map(t => [t, toHome('#inicios')])]], [`Ver los ${COURSES.length} cursos`, toHome('#inicios')]],
    ['emp', 'Empresas', [['', EMPRESAS.map(c => [c.t, c.href])]], ['Red empresarial', toHome('#mas-enae')]],
    ['news', 'Actualidad', [['', ACTUALIDAD.map(a => [a.t, a.href])], ['Destacados', [[EVENTS.gala.t, EVENTS.gala.href], [EVENTS.digital.t, EVENTS.digital.href]]]], ['Ir a Reconocimientos', toHome('#reconocimientos')]],
    ['about', 'Sobre ENAE', ABOUT.map(g => [g.h, g.links]), ['Contacto', ctaHref]]
  ];
  function renderDrawerAccordions(drawerData) {
    $('#d-acc').innerHTML = drawerData.map(([id, label, groups, all]) => {
      let n = 0;
      return `<div class="acc">
        <button type="button" class="acc-btn" aria-expanded="false" aria-controls="acc-${id}" id="accb-${id}"><span>${esc(label)}</span><span class="g" aria-hidden="true">${esc(GLYPH[id])}</span>${CHEV}</button>
        <div class="acc-panel" id="acc-${id}" role="region" aria-labelledby="accb-${id}"><div><div class="in">
          ${groups.map(([h, links]) => `${h ? `<div class="eyebrow">${esc(h)}</div>` : ''}${links.map(([t, href]) => `<a href="${esc(href)}" style="--i:${Math.min(n++, 14)}">${esc(t)}</a>`).join('')}`).join('')}
          <a href="${esc(all[1])}" class="all" style="--i:${Math.min(n, 14)}">${esc(all[0])} ${ARR}</a>
        </div></div></div>
      </div>`;
    }).join('');
    $$('.acc-panel', drawer).forEach(p => { p.inert = true; });
  }
  renderDrawerAccordions(DRAWER);
  $('#d-acc').addEventListener('click', e => {
    const b = e.target.closest('.acc-btn');
    if (b) {
      const willOpen = b.getAttribute('aria-expanded') !== 'true';
      $$('.acc-btn', drawer).forEach(x => { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.inert = true; });
      if (willOpen) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.inert = false; }
      return;
    }
    if (e.target.closest('a[href]')) closeDrawer();
  });
  $('#d-q').addEventListener('input', e => {
    const q = e.target.value, res = search(q);
    $('#d-acc').hidden = !!q.trim();
    $('#d-res').innerHTML = !q.trim() ? '' : res.length
      ? res.map(r => `<a href="${esc(r.href)}"><span>${highlight(r.t, q.trim())}</span><span class="tag">${r.tag}</span></a>`).join('')
      : `<p class="d-meta">Sin resultados para «${esc(q.trim())}».</p>`;
  });
  $('#d-res').addEventListener('click', e => { if (e.target.closest('a[href]')) closeDrawer(); });
  drawer.addEventListener('click', e => { if (e.target.closest('.d-bottom a, .d-util a')) closeDrawer(); });

  let lastFocus;
  function openDrawer(focusEl) {
    lastFocus = document.activeElement;
    drawer.classList.add('is-open'); drawer.inert = false;
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-locked');
    setTimeout(() => (focusEl instanceof HTMLElement ? focusEl : $('#drawer-close')).focus(), 40);
  }
  function closeDrawer() {
    drawer.classList.remove('is-open'); drawer.inert = true;
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  }
  drawer.inert = true;
  burger.addEventListener('click', () => openDrawer());
  $('#drawer-close').addEventListener('click', closeDrawer);
  drawer.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('a, button, input', drawer).filter(el => el.offsetParent && !el.closest('[inert]'));
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  desktop.addEventListener('change', e => { if (e.matches) closeDrawer(); else close(); });

  /* ── Sincronización viva con ENAE Studio (knowledge/programs.json) ── */
  function mapAreas(p) {
    const txt = norm([p.area, p.name, p.type, p.parentMaster].filter(Boolean).join(' '));
    const idx = [];
    if (/agro|aliment/.test(txt)) idx.push(0);
    if (/market|comerc|venta|trade|negocios internacionales|ecommerce|cro|crm/.test(txt)) idx.push(1);
    if (/mba|direcc|gesti|lideraz|innovac|magistrae|proyect/.test(txt)) idx.push(2);
    if (/finanz|fintech|tesorer|contab|control/.test(txt)) idx.push(3);
    if (/fiscal|tribut|legal|jurid/.test(txt)) idx.push(4);
    if (/logist|operac|supply|compr|aprovision/.test(txt)) idx.push(5);
    if (/riesg/.test(txt)) idx.push(6);
    if (/rr\.?\s*hh|recursos humanos|talento|people|clima|equipo|organiz/.test(txt)) idx.push(7);
    if (/ia|inteligencia artificial|data|big data|analytics|power bi|deep learning|digital|agentes|mcp|api/.test(txt)) idx.push(8);
    return idx.length ? idx : [2];
  }

  window.ENAE_MENU_SYNC = function (progs) {
    if (!Array.isArray(progs) || !progs.length) return;
    const liveMasters = progs.filter(p => p.kind === 'master' && p.rowType !== 'option').map(p => {
      const tags = [];
      if (p.type) tags.push(p.type);
      if (p.lang === 'EN') tags.push('In English');
      if (p.awarded) tags.push(p.awarded);
      return {
        t: p.name,
        a: mapAreas(p),
        tags: tags.slice(0, 2),
        href: 'programa.html?id=' + encodeURIComponent(p.id)
      };
    });

    const liveCursos = progs.filter(p => p.kind === 'curso').map(p => {
      const mode = p.campus && p.campus !== '—' && p.virtual && p.virtual !== '—'
        ? 'Semipresencial'
        : (p.virtual && p.virtual !== '—' ? 'Online' : 'Presencial');
      const hoursNum = parseInt(String(p.hours || p.duration || '').replace(/[^\d]/g, ''), 10) || 20;
      return {
        t: p.name,
        a: mapAreas(p),
        mode,
        h: hoursNum,
        fundae: Boolean(p.fundae),
        top: Boolean(p.verified && p.start),
        href: 'programa.html?id=' + encodeURIComponent(p.id)
      };
    }).sort((x, y) => Number(y.top) - Number(x.top) || x.t.localeCompare(y.t, 'es'));

    if (liveMasters.length) CATALOG.master.items = liveMasters;
    if (liveCursos.length) CATALOG.cursos.items = liveCursos;

    INDEX = [
      ...CATALOG.master.items.map(m => ({ t: m.t, tag: 'Máster', href: m.href })),
      ...EXEC_OPEN.map(t => ({ t, tag: 'Ejecutivo', href: toHome('#inicios') })),
      ...CATALOG.cursos.items.map(c => ({ t: c.t, tag: 'Curso', href: c.href })),
      ...PAGES.map(([t, href]) => ({ t, tag: 'Página', href }))
    ];

    renderCatalog('master');
    renderCatalog('cursos');
    const cursosFootBtn = $('[data-panel="cursos"] .foot .pill');
    if (cursosFootBtn) cursosFootBtn.innerHTML = `Ver catálogo de cursos (${CATALOG.cursos.items.length}) ${ARR}`;

    const sqInput = $('#s-q');
    renderSearch(sqInput ? sqInput.value : '');

    const liveDrawer = [
      ['master', 'Máster', [['', CATALOG.master.items.slice(0, 14).map(m => [m.t, m.href])]], [`Ver todos los másteres (${CATALOG.master.items.length})`, toHome('#inicios')]],
      ['exec', 'Programas ejecutivos', [['Inscripción abierta', EXEC_OPEN.map(t => [t, toHome('#inicios')])], ['Próximamente', EXEC_SOON.map(t => [t, ctaHref])]], ['Ver programas ejecutivos', toHome('#inicios')]],
      ['cursos', 'Cursos', [['Destacados', CATALOG.cursos.items.slice(0, 8).map(c => [c.t, c.href])]], [`Ver los ${CATALOG.cursos.items.length} cursos`, toHome('#inicios')]],
      ['emp', 'Empresas', [['', EMPRESAS.map(c => [c.t, c.href])]], ['Red empresarial', toHome('#mas-enae')]],
      ['news', 'Actualidad', [['', ACTUALIDAD.map(a => [a.t, a.href])], ['Destacados', [[EVENTS.gala.t, EVENTS.gala.href], [EVENTS.digital.t, EVENTS.digital.href]]]], ['Ir a Reconocimientos', toHome('#reconocimientos')]],
      ['about', 'Sobre ENAE', ABOUT.map(g => [g.h, g.links]), ['Contacto', ctaHref]]
    ];
    renderDrawerAccordions(liveDrawer);
  };
})();
