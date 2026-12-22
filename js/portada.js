/* ENAE · Portada: la foto central cambia cada 10 s y acompaña levemente al ratón
   Petición del propietario (22-12-2026). Es la única pieza de la web que cambia sola, por eso lleva botón de pausa.
   Con «prefers-reduced-motion» o ?reposo no hay cambio ni seguimiento: queda la primera foto. */
(() => {
  'use strict';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reposo\b/.test(location.search);
  const portada = document.querySelector('#portada-elias'), capa = document.querySelector('#he-retratos');
  if (!portada || !capa || quieto) return;
  const CADA = 10000;

  /* ---------- Cambio de foto ---------- */
  const fotos = [...capa.querySelectorAll('.he-portrait')], boton = document.querySelector('#he-pausa');
  let i = 0, reloj = 0, parado = false, aLaVista = true;
  const activo = () => !parado && aLaVista && !document.hidden && !portada.inert;

  async function cambiar() {
    if (!activo()) return;
    const sale = fotos[i], entra = fotos[(i + 1) % fotos.length];
    if (entra.dataset.src) { entra.src = entra.dataset.src; delete entra.dataset.src; }
    try { await entra.decode(); } catch { return; } // si no carga, se queda la que hay
    if (!activo()) return;
    // La entrada de la página (movimiento.js) deja estilos en línea que taparían el relevo
    fotos.forEach((f) => { f.style.opacity = f.style.translate = ''; });
    capa.classList.add('en-relevo');
    sale.classList.remove('is-activa'); sale.setAttribute('aria-hidden', 'true');
    entra.classList.add('is-activa'); entra.removeAttribute('aria-hidden');
    i = fotos.indexOf(entra);
  }
  // Cada vez que se retoma, la cuenta empieza de cero: nunca cambia nada más volver
  const contar = () => { clearInterval(reloj); if (activo()) reloj = setInterval(cambiar, CADA); };

  if (fotos.length > 1) {
    if (boton) {
      boton.hidden = false;
      boton.addEventListener('click', () => {
        parado = !parado;
        boton.setAttribute('aria-label', parado ? 'Reanudar el cambio de foto' : 'Pausar el cambio de foto');
        boton.querySelector('use').setAttribute('href', parado ? '#i-sonar' : '#i-pausa');
        contar();
      });
    }
    document.addEventListener('visibilitychange', contar);
    new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; contar(); }).observe(portada);
    contar();
  }

  /* ---------- Seguimiento del ratón ----------
     Solo ratón y escritorio. «ARE» no se mueve: js/la-e.js mide su «E» para la transición al menú. */
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ancho = matchMedia('(min-width: 1180px)');
  // [elemento, px en horizontal, px en vertical]. La foto va con el ratón; las palabras, al revés
  const capas = [[capa, 18, 6], [portada.querySelector('.he-giant-mid'), -12, -8], [portada.querySelector('.he-giant-last'), -8, -5]];
  let x = 0, y = 0, mx = 0, my = 0, cuadro = 0, antes = 0;
  function mover(t) {
    const k = 1 - Math.exp(-Math.min(50, t - antes) / 180); antes = t; // misma suavidad a 60 o 120 Hz
    x += (mx - x) * k; y += (my - y) * k;
    const llega = Math.abs(mx - x) + Math.abs(my - y) < 0.002;
    if (llega) { x = mx; y = my; }
    capas.forEach(([el, h, v]) => {
      // La foto está cortada por abajo: solo baja, para que nunca se vea el corte
      const dy = el === capa ? Math.max(0, y) * v : y * v;
      el.style.translate = x || y ? `${(x * h).toFixed(2)}px ${dy.toFixed(2)}px` : '';
    });
    cuadro = llega ? 0 : requestAnimationFrame(mover);
  }
  const ir = (a, b) => { mx = a; my = b; if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(mover); } };
  portada.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !ancho.matches) return;
    const r = portada.getBoundingClientRect();
    ir((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
  });
  portada.addEventListener('pointerleave', () => ir(0, 0));
})();
