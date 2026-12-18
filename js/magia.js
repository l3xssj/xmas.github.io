'use strict';
/* Pequeños detalles: actos que aparecen, cuenta atrás a Navidad y destellos al tocar. */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Actos: aparecen al llegar a ellos */
  const actos = document.querySelectorAll('.acto');
  if ('IntersectionObserver' in window && !rm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('en-vista'); io.unobserve(e.target); } }), { threshold: 0.35 });
    actos.forEach((a) => io.observe(a));
  } else actos.forEach((a) => a.classList.add('en-vista'));

  /* Cuenta atrás a Navidad (hora local de quien lo abre) */
  const nav = document.getElementById('portada-navidad');
  if (nav) {
    const hoy = new Date(); const y = hoy.getFullYear(), m = hoy.getMonth(), d = hoy.getDate();
    let texto;
    if (m === 11 && d === 24) texto = '✦ Esta noche es Nochebuena';
    else if (m === 11 && d === 25) texto = '✦ ¡Feliz Navidad, miniña!';
    else if ((m === 11 && d > 25) || (m === 0 && d <= 6)) texto = '✦ Feliz Navidad, aunque ya haya pasado el día';
    else if (m === 11 || m === 10) {
      const faltan = Math.round((new Date(y, 11, 25) - new Date(y, m, d)) / 864e5);
      texto = `✦ ${faltan === 1 ? 'Falta 1 día' : `Faltan ${faltan} días`} para Navidad`;
    } else texto = '✦ Para volver aquí siempre que quieras';
    nav.textContent = texto;
  }

  /* Destellos al tocar o hacer clic (y una estela suave con el ratón) */
  if (rm) return;
  const COLORES = ['#d9c3ff', '#e3c58a', '#f2b8c6', '#dfe3ee'];
  let vivos = 0;
  const chispa = (x, y, ang, dist, t) => {
    if (vivos > 60) return;
    const s = document.createElement('span');
    s.className = 'destello';
    s.style.setProperty('--x0', `${x}px`); s.style.setProperty('--y0', `${y}px`);
    s.style.setProperty('--x1', `${x + Math.cos(ang) * dist}px`); s.style.setProperty('--y1', `${y + Math.sin(ang) * dist}px`);
    s.style.setProperty('--c', COLORES[Math.floor(Math.random() * COLORES.length)]);
    s.style.setProperty('--t', `${t}px`);
    vivos++;
    s.addEventListener('animationend', () => { s.remove(); vivos--; }, { once: true });
    document.body.appendChild(s);
  };
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('input, textarea, select, dialog, iframe')) return;
    for (let i = 0; i < 8; i++) chispa(e.clientX, e.clientY, (i / 8) * Math.PI * 2 + Math.random() * 0.4, 26 + Math.random() * 30, 4 + Math.random() * 4);
  }, { passive: true });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let ultimo = 0;
    addEventListener('pointermove', (e) => {
      const t = performance.now(); if (t - ultimo < 55) return; ultimo = t;
      chispa(e.clientX, e.clientY, Math.PI / 2 + (Math.random() - 0.5), 14 + Math.random() * 14, 3 + Math.random() * 2);
    }, { passive: true });
  }
})();

/* Rendimiento: las animaciones de las secciones que no se ven quedan en pausa. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fuera', !e.isIntersecting)), { rootMargin: '200px 0px' });
  document.querySelectorAll('main > section, main > figure, .bokeh').forEach(el => { if (el.id !== 'c1') io.observe(el); });
})();
