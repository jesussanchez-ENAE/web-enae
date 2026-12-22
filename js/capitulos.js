/* ENAE · Interacción de los capítulos que siguen al índice. Nada se mueve solo:
   todo responde al scroll, al puntero, al teclado o a un clic. Sin este archivo, el contenido se lee entero. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const quieto = document.documentElement.classList.contains('reposo') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Áreas: la foto y los temas del área que se señala */
  const muro = $('.areas__muro');
  if (muro) {
    const caja = $('.areas__fotos'), temas = $('#areas-temas'), reposo = temas.textContent;
    const fotos = new Map();
    const ver = (a) => {
      fotos.forEach((img) => img.classList.remove('es-activa'));
      temas.textContent = a ? a.dataset.temas : reposo;
      if (!a) return;
      const src = a.dataset.foto;
      if (!fotos.has(src)) {
        const img = new Image();
        img.alt = ''; img.src = src;
        caja.append(img); fotos.set(src, img);
        img.getBoundingClientRect(); // fija el estado inicial para que la primera vez también se descubra
      }
      fotos.get(src).classList.add('es-activa');
    };
    muro.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') { const a = e.target.closest('a'); if (a) ver(a); } });
    muro.addEventListener('pointerleave', () => ver(null));
    muro.addEventListener('focusin', (e) => { if (e.target.matches('a:focus-visible')) ver(e.target); });
    muro.addEventListener('focusout', () => ver(null));
  }

  /* Cifras: la frase se enciende palabra a palabra con el scroll */
  const cifras = $('#cifras');
  if (cifras && !quieto) {
    const partir = (nodo) => [...nodo.childNodes].forEach((n) => {
      if (n.nodeType === 1) {
        // Los datos vivos (años, programas) se escriben desde fuera: van como una sola palabra
        if ([...n.attributes].some((at) => at.name.startsWith('data-'))) n.classList.add('pal'); else partir(n);
      } else if (n.nodeType === 3) {
        const trozo = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t.trim()) { trozo.append(t); return; }
          const s = document.createElement('span'); s.className = 'pal'; s.textContent = t; trozo.append(s);
        });
        n.replaceWith(trozo);
      }
    });
    partir(cifras);
    const pals = $$('.pal', cifras);
    let pendiente = false;
    const pintar = () => {
      pendiente = false;
      const r = cifras.getBoundingClientRect(), alto = innerHeight;
      if (r.top > alto * 1.2 || r.bottom < -alto * .2) return;
      // Empieza al asomar y termina cuando el centro de la frase llega al 60 % de la pantalla
      const avance = (alto * .92 - r.top) / (alto * .32 + r.height / 2);
      pals.forEach((p, i) => p.style.setProperty('--luz', Math.min(1, Math.max(.4, .4 + (avance * (pals.length + 6) - i) / 6 * .6)).toFixed(2)));
    };
    addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }, { passive: true });
    addEventListener('resize', pintar);
    pals.forEach((p) => p.style.setProperty('--luz', '.4'));
    pintar();
  }

  /* Razones: una abierta a la vez, con su foto */
  const razones = $('#razones');
  if (razones) {
    const botones = $$('.razon button', razones), fotos = $$('.razones__foto', razones);
    fotos[0].classList.add('es-activa', 'es-primera');
    botones.forEach((b, i) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-expanded') === 'true') { b.setAttribute('aria-expanded', 'false'); return; }
      botones.forEach((x) => x.setAttribute('aria-expanded', String(x === b)));
      if (fotos[i].classList.contains('es-activa')) return;
      fotos.forEach((f) => {
        f.classList.toggle('es-previa', f.classList.contains('es-activa'));
        f.classList.remove('es-activa', 'es-primera');
      });
      fotos[i].classList.add('es-activa');
    }));
  }

  /* Voces: el retrato elegido se abre; «Escuchar» pone su vídeo con sonido y la frase pasa a ser el subtítulo */
  const voces = $('#voces-lista');
  if (voces) {
    const items = $$('.voz', voces), icono = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
    let callar = null; // detiene la voz que esté sonando: nunca suenan dos
    const abrir = (v) => {
      if (callar && !v.contains(callar.video)) callar();
      items.forEach((o) => { o.classList.toggle('es-activa', o === v); $('.voz__elegir', o).setAttribute('aria-expanded', String(o === v)); });
    };
    items.forEach((v) => {
      const nombre = $('figcaption strong', v).textContent, enlace = $('.voz__ver', v), cita = $('blockquote', v), frase = cita.textContent;
      const elegir = document.createElement('button');
      elegir.type = 'button'; elegir.className = 'voz__elegir'; elegir.textContent = nombre;
      const ver = document.createElement('button');
      const reposo = () => { ver.innerHTML = `${icono('i-sonar')}<span>Escuchar, ${enlace.dataset.segundos} s</span>`; ver.setAttribute('aria-label', `Escuchar, ${enlace.dataset.segundos} s: ${nombre}`); };
      ver.type = 'button'; ver.className = 'voz__ver'; reposo();
      enlace.replaceWith(ver); v.append(elegir);
      elegir.addEventListener('click', () => { abrir(v); ver.focus({ preventScroll: true }); });

      let video;
      const parar = () => { video.pause(); video.currentTime = 0; v.classList.remove('es-sonando'); cita.textContent = frase; reposo(); if (callar === parar) callar = null; };
      ver.addEventListener('click', () => {
        if (v.classList.contains('es-sonando')) return parar();
        if (!video) { // se descarga solo si alguien quiere oírlo
          video = document.createElement('video');
          video.playsInline = true; video.src = v.dataset.video + '.mp4'; parar.video = video;
          const pista = document.createElement('track');
          pista.kind = 'captions'; pista.srclang = 'es'; pista.label = 'Español'; pista.src = v.dataset.video + '.vtt';
          video.append(pista); pista.track.mode = 'hidden';
          pista.track.addEventListener('cuechange', () => { const c = pista.track.activeCues[0]; if (c && v.classList.contains('es-sonando')) cita.textContent = c.text; });
          video.addEventListener('ended', parar);
          $('.voz__foto', v).after(video);
        }
        abrir(v); if (callar) callar();
        callar = parar; v.classList.add('es-sonando'); ver.innerHTML = `${icono('i-parar')}<span>Parar</span>`; ver.setAttribute('aria-label', `Parar: ${nombre}`);
        video.play().catch(parar);
      });
    });
    voces.classList.add('es-viva');
    abrir(items[0]);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (!e.isIntersecting && callar) callar(); }).observe(voces);
  }

  /* Enlaces que llegan al formulario con el programa ya elegido */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-elegir-programa]'), sel = $('#f-prog');
    if (!a || !sel) return;
    const op = [...sel.options].find((o) => o.textContent.trim().startsWith(a.dataset.elegirPrograma.slice(0, 19)));
    if (op) sel.value = op.value;
  });
})();
