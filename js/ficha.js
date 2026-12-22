/* ENAE · Ficha de programa: la solicitud, siempre a mano.
   El formulario vive en la portada. Si se pide desde otra parte de la página, pasa a un panel lateral
   (en móvil, desde abajo) y vuelve a su sitio al cerrar. Lo que se escribe en él y en el de cierre es lo mismo.
   Sin este archivo, los enlaces #solicitud llevan al formulario de la portada. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const hueco = $('#solicitud'), form = hueco && $('form', hueco), panel = $('#panel-solicitud');
  if (!form || !panel || !panel.showModal) return;
  const cierre = $('#formulario'), nombre = $('#panel-programa');
  const formularios = [form, cierre].filter(Boolean);

  /* Mismo dato en los dos formularios: nadie lo escribe dos veces */
  formularios.forEach((f) => f.addEventListener('input', (e) => {
    const c = e.target;
    formularios.forEach((o) => {
      const par = o !== f && o.elements[c.name];
      if (!par) return;
      if (c.type === 'checkbox') par.checked = c.checked; else par.value = c.value;
    });
  }));

  const enPantalla = (f) => {
    const r = f.getBoundingClientRect(), tope = 120;
    return Math.min(r.bottom, innerHeight) - Math.max(r.top, tope) > Math.min(r.height, innerHeight - tope) * .6;
  };
  const enfocar = (f) => {
    const vacio = [...f.elements].find((c) => c.required && !c.value && c.offsetParent) || $('.formulario__ok', f);
    if (vacio) vacio.focus({ preventScroll: true });
  };

  let origen = null;
  const abrir = (enlace) => {
    origen = enlace;
    nombre.textContent = $('#titulo-ficha').textContent.replace(/\s+/g, ' ').trim();
    hueco.style.height = hueco.offsetHeight + 'px'; // la portada no se mueve mientras el formulario está fuera
    $('#panel-hueco').append(form);
    panel.showModal();
    // En táctil no se enfoca un campo: el teclado taparía el formulario
    if (matchMedia('(pointer: fine)').matches) enfocar(form); else $('.panel-solicitud__cerrar').focus();
  };
  panel.addEventListener('close', () => { hueco.append(form); hueco.style.height = ''; if (origen) origen.focus({ preventScroll: true }); });
  $('.panel-solicitud__cerrar').addEventListener('click', () => panel.close());
  panel.addEventListener('click', (e) => { if (e.target === panel) panel.close(); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#solicitud"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const visible = formularios.find(enPantalla);
    if (visible) enfocar(visible); else abrir(a);
  });
})();
