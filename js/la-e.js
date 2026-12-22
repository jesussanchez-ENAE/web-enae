/* ENAE · La E como entrada al catálogo
   Se mide la «E» de «ARE» y, con el scroll, crece hasta llenar la escena: sus tres brazos son el menú.
   Solo en escritorio y con movimiento. En el resto es un bloque quieto (css/catalogo.css). */
(() => {
  'use strict';
  const viaje = document.querySelector('#viaje');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]reposo\b/.test(location.search);
  if (!viaje || quieto) return;
  const $ = (s) => viaje.querySelector(s);
  const escena = $('.escena'), portada = $('.portada-elias'), E = $('.gran-e'), letra = $('.he-e');
  const mq = matchMedia('(min-width: 1181px) and (min-height: 640px)');
  const CAB = 72, AIRE = 24;
  let ini = null, fin = null;
  // El lomo acaba en 288 px, el ancho de su texto
  const mezcla = (a, b, t) => a + (b - a) * t;

  // Posición dentro de la escena sin transformaciones: así la animación de entrada no falsea la medida
  function sitio(el) {
    let x = 0, y = 0;
    for (let n = el; n && n !== escena; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y };
  }
  function medir() {
    const cs = getComputedStyle(letra), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `900 ${cs.fontSize} SFUIDisplay`;
    const m = ctx.measureText('E');
    // Un punto sin alto apoyado en la línea da la base exacta de la letra
    const punto = document.createElement('i');
    punto.style.cssText = 'display:inline-block;width:0;height:0';
    letra.append(punto);
    const base = sitio(punto).y;
    punto.remove();
    const alto = m.actualBoundingBoxAscent;
    ini = { x: sitio(letra).x - m.actualBoundingBoxLeft, y: base - alto, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h: alto };
    const raiz = getComputedStyle(document.documentElement), margen = parseFloat(raiz.getPropertyValue('--margen'));
    const w = Math.min(escena.clientWidth - margen * 2, parseFloat(raiz.getPropertyValue('--ancho')));
    fin = { x: (escena.clientWidth - w) / 2, y: AIRE, w, h: escena.clientHeight - AIRE - 32 };
  }
  function pintar() {
    if (!ini) return;
    const t = Math.min(1, Math.max(0, (CAB - viaje.getBoundingClientRect().top) / (innerHeight * 0.9)));
    const p = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    const menu = p > 0.96;
    E.style.cssText = `left:${mezcla(ini.x, fin.x, p)}px;top:${mezcla(ini.y, fin.y, p)}px;width:${mezcla(ini.w, fin.w, p)}px;height:${mezcla(ini.h, fin.h, p)}px;`
      + `--lomo:${mezcla(37, 28800 / fin.w, p)}%;--hueco:${mezcla(ini.h * 0.165, 16, p)}px;--medio:${mezcla(92, 90, p)}%;--esquina:${mezcla(0, 16, p)}px;z-index:${p > 0.02 ? 5 : 0}`;
    portada.style.opacity = 1 - Math.min(1, Math.max(0, p - 0.02) * 1.6);
    portada.inert = p > 0.5;
    viaje.classList.toggle('en-marcha', t > 0);
    viaje.classList.toggle('es-menu', menu);
    E.inert = !menu;
  }
  function ajustar() {
    const vivo = mq.matches;
    viaje.classList.toggle('es-vivo', vivo);
    if (vivo) { medir(); pintar(); return; }
    ini = null;
    E.removeAttribute('style'); portada.removeAttribute('style');
    E.inert = portada.inert = false;
    viaje.classList.remove('en-marcha', 'es-menu');
  }

  document.fonts.load('900 100px SFUIDisplay').catch(() => {}).then(() => {
    ajustar();
    // La página ha crecido: si se llega con un ancla (index.html#inicios), se vuelve a colocar
    const destino = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (destino && mq.matches) destino.scrollIntoView();
    addEventListener('resize', ajustar);
    addEventListener('scroll', pintar, { passive: true });
  });
})();
