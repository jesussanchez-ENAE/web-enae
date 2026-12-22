/* Propuestas de la home · piezas comunes.
   La portada y los programas se leen de ../index.html: una sola fuente, sin copias que se queden viejas. */
export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('reposo');
export const CURVA = 'cubic-bezier(.16, 1, .3, 1)';
export const norm = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const flecha = '<svg aria-hidden="true"><use href="#i-flecha"/></svg>';

const ruta = (u) => (/^(https?:|\.\.\/)/.test(u) ? u : u.startsWith('#') ? '../index.html' + u : '../' + u);
const PREFIJOS = [/^Máster Universitario en /, /^MBA \+ Máster en /, /^Máster en /, /^Programa Superior de /];
const AREAS = {
  finanzas: /finanz|tesoreria|fiscal/, marketing: /marketing/, datos: /\bia\b|datos|data/, internacional: /internacional/,
  operaciones: /logistica|operaciones/, personas: /personas|liderazgo/, agro: /agro/, riesgos: /riesgos/, direccion: /mba|estrategia/,
};

function leerPrograma(card, i) {
  const txt = (s) => ($(s, card)?.textContent || '').trim();
  const t = txt('.prog-card__titulo');
  const inicio = card.dataset.inicio || '';
  const d = inicio ? new Date(inicio + 'T00:00:00') : null;
  const empresas = card.classList.contains('prog-card--empresas');
  const dias = d ? Math.ceil((d - new Date()) / 864e5) : null;
  const pre = PREFIJOS.map((r) => t.match(r)?.[0]).find(Boolean) || '';
  const claves = norm(card.dataset.area);
  return {
    i, t, inicio, empresas,
    prefijo: pre.trim() || (card.dataset.tipo === 'curso' ? 'Curso de' : empresas ? 'In company' : 'Executive'),
    nucleo: t.slice(pre.length),
    dia: d ? d.getDate() : '', mes: d ? d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '') + ' ' + d.getFullYear() : '',
    estado: empresas ? 'Abierto todo el año' : !d ? 'Fecha por confirmar' : dias < 0 ? 'En curso' : dias <= 60 ? `Empieza en ${dias} días` : 'Inscripción abierta',
    tipo: card.dataset.tipo, tipoTxt: txt('.prog-card__tipo'),
    modos: (card.dataset.modo || '').split(' ').filter(Boolean), modoTxt: txt('.prog-card__modo'),
    perfil: (card.dataset.perfil || '').split(' '),
    area: txt('.prog-card__area').split(' · ')[0],
    areas: Object.keys(AREAS).filter((k) => AREAS[k].test(claves)),
    buscar: ' ' + norm(t + ' ' + card.dataset.area + ' ' + txt('.prog-card__area') + ' ' + txt('.prog-card__tipo')),
    href: ruta($('a', card).getAttribute('href')), img: ruta($('img', card).getAttribute('src')),
  };
}

export async function montar(actual) {
  const doc = new DOMParser().parseFromString(await (await fetch('../index.html')).text(), 'text/html');
  const programas = $$('.prog-card', doc).map(leerPrograma);

  const iconos = $('#i-flecha', doc)?.closest('svg');
  if (iconos) document.body.prepend(document.importNode(iconos, true));

  const portada = document.importNode($('#portada-elias', doc), true);
  $$('img', portada).forEach((im) => im.setAttribute('src', ruta(im.getAttribute('src'))));
  $$('a', portada).forEach((a) => {
    const h = a.getAttribute('href');
    a.setAttribute('href', h === '#inicios' ? '#programas' : ruta(h));
  });
  // El carrusel de destacados vive en obra.js: aquí se queda la primera pieza, sin mandos que no hacen nada
  $$('.he-events__nav, .he-events__puntos', portada).forEach((n) => n.remove());
  $('#portada').replaceWith(portada);

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="p-cab"><a href="../index.html" aria-label="ENAE, volver a la home"><img src="../img/logo-blanco.svg" alt="ENAE International Business School" width="152" height="31"></a>
      <a class="p-cab__cta" href="../index.html#contacto">Recibe el programa</a></header>`);
  const op = [['A', 'La estantería', 'a-estanteria.html'], ['B', 'El índice', 'b-indice.html'], ['C', 'La E', 'c-la-e.html']];
  document.body.insertAdjacentHTML('beforeend', `<nav class="p-cambio" aria-label="Propuestas"><a href="index.html">Propuestas</a>${op
    .map(([l, n, h]) => `<a href="${h}"${l === actual ? ' aria-current="page"' : ''}>${l}<span> · ${n}</span></a>`).join('')}</nav>`);
  return { programas, portada };
}

/* FLIP: mide, cambia, y anima cada elemento desde donde estaba */
export function flip(els, cambiar) {
  const antes = new Map(els.map((e) => [e, e.hidden ? null : e.getBoundingClientRect()]));
  cambiar();
  if (quieto) return;
  els.forEach((e) => {
    if (e.hidden) return;
    const a = antes.get(e), b = e.getBoundingClientRect();
    if (!a) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: CURVA });
    else if (a.top !== b.top || a.left !== b.left)
      e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 600, easing: CURVA });
  });
}
