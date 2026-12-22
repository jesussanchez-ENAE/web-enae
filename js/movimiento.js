/* ENAE · Movimiento con anime.js (v5.1.0, MIT, copia local en js/vendor/)
   Un solo carácter de movimiento: entra una vez, sube unos píxeles y se asienta.
   Nada se repite en bucle. Sin movimiento con «prefers-reduced-motion» ni con ?reposo:
   en ese caso el script inline del <head> no pone la clase .mov y aquí no se hace nada. */
import { animate, createTimeline, stagger, onScroll, utils, cubicBezier } from './vendor/anime.esm.min.js';

const html = document.documentElement;

if (html.classList.contains('mov')) {
  html.classList.add('mov-listo');

  const sale = cubicBezier(0.16, 1, 0.3, 1); // la misma curva que --sale en obra.css
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  // Solo se anima lo que aún no se ha visto: si la página carga a mitad de scroll, lo de arriba queda quieto
  const porDebajo = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.88;
  // Avisa una vez cuando el elemento entra en pantalla (o ya ha quedado arriba, al llegar con un ancla).
  // IntersectionObserver y no onScroll: la E y ENAE Studio cambian el alto de la página después de cargar.
  const alVer = (el, fn) => {
    const io = new IntersectionObserver((entradas) => {
      if (!entradas.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      io.disconnect();
      fn();
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
  };

  /* 1 · Portada: entrada rápida y limpia (~780 ms) sin bloquear la percepción de carga */
  const portada = createTimeline({ defaults: { duration: 580, ease: sale } });
  portada
    .add('.he-giant-first', { opacity: [0, 1], y: ['22%', '0%'] }, 0)
    // «translate» y no «y»: el retrato se centra con transform: translateX(-50%) y no hay que pisarlo
    .add('.he-portrait.is-activa', { opacity: [0, 1], translate: ['0px 18px', '0px 0px'], duration: 680 }, 30)
    .add('.he-giant-mid', { opacity: [0, 1], x: ['-0.3em', '0em'], duration: 600 }, 80)
    .add('.he-giant-last', { opacity: [0, 1], y: ['22%', '0%'] }, 110)
    .add('.he-intro > *', { opacity: [0, 1], y: [12, 0], duration: 500, delay: stagger(40) }, 140)
    .add('.he-pad', { opacity: [0, 1], y: [12, 0], duration: 500 }, 220)
    .call(() => html.classList.remove('mov'), 780);

  /* 2 · Títulos mixtos: la línea pesada sube y la itálica de acento llega un instante después */
  $$('main section:not(.portada):not(.gran-e) h2').forEach((h) => {
    if (h.classList.contains('sr') || !porDebajo(h)) return;
    const acento = $('.acento', h);
    utils.set(h, { opacity: 0, y: 24 });
    if (acento) utils.set(acento, { opacity: 0, x: '-0.3em' });
    const tl = createTimeline({ defaults: { ease: sale }, autoplay: false });
    tl.add(h, { opacity: 1, y: 0, duration: 800 });
    if (acento) tl.add(acento, { opacity: 1, x: '0em', duration: 900 }, 160);
    alVer(h, () => tl.play());
  });

  /* 3 · Fotos: se descubren de izquierda a derecha; las esquinas las pone el marco */
  $$('main section:not(#areas) .foto img').forEach((img) => {
    if (!porDebajo(img)) return;
    utils.set(img, { clipPath: 'inset(0% 100% 0% 0%)' });
    // Se observa el marco: la foto está recortada a cero y no cuenta como visible
    alVer(img.parentElement, () => animate(img, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1200, ease: sale }));
  });

  /* 4 · Pie: el ENAE gigante se levanta letra a letra al ritmo del scroll */
  const marca = $('.pie__marca-gigante');
  if (marca) {
    marca.innerHTML = marca.textContent.trim().split('').map((l) => `<span>${l}</span>`).join('');
    const letras = $$('span', marca);
    letras.forEach((s) => { s.style.display = 'inline-block'; });
    animate(letras, {
      y: ['45%', '0%'], opacity: [0.15, 1], ease: 'linear', delay: stagger(60),
      autoplay: onScroll({ target: marca, enter: 'bottom top', leave: 'bottom bottom', sync: 0.25 }),
    });
  }
}
