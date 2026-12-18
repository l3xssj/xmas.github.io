'use strict';
/* Experiencias nuevas que no dependen de las fotos: Wrapped, habitación, abrazo, sorpresa escondida,
   índice de capítulos, barra de progreso y apariciones suaves al hacer scroll. */
(() => {
  const $ = (id) => document.getElementById(id);
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logro = (id) => { if (typeof desbloquearLogro === 'function') desbloquearLogro(id); };
  const confeti = (n, colores) => { if (typeof lanzarConfetti === 'function') lanzarConfetti(n, colores); };
  const formatear = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  document.documentElement.classList.add('js');

  /* ── Contadores animados (Wrapped y comparativa) ── */
  const contar = (el) => {
    const hasta = +el.dataset.hasta;
    if (rm) { el.textContent = formatear(hasta); return; }
    const t0 = performance.now(), dur = hasta > 1000 ? 1800 : 1200;
    const paso = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - (1 - p) ** 3;
      el.textContent = formatear(Math.round(hasta * e));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const ioCuentas = new IntersectionObserver((entradas, o) => entradas.forEach((x) => {
    if (!x.isIntersecting) return;
    x.target.querySelectorAll('.cuenta').forEach(contar);
    x.target.classList.add('visible');
    o.unobserve(x.target);
  }), { threshold: 0.3 });
  document.querySelectorAll('.wrapped-card, .comparativa').forEach((el) => ioCuentas.observe(el));

  /* Imágenes originales del Wrapped a pantalla completa */
  const WRAPPED = [
    { src: 'assets/wrapped/lex-wrapped-ysy-a.jpg', mini: 'assets/wrapped/lex-wrapped-ysy-a.webp', original: 'assets/wrapped/lex-wrapped-ysy-a.jpg', alt: 'Spotify Wrapped de Lex con YSY A', color: '#2a6f73', pie: '<span class="pie-quien">Lex · Mi universo musical</span><span class="pie-fecha">14.704 minutos · IDM</span>' },
    { src: 'assets/wrapped/ale-wrapped-quevedo.jpg', mini: 'assets/wrapped/ale-wrapped-quevedo.webp', original: 'assets/wrapped/ale-wrapped-quevedo.jpg', alt: 'Spotify Wrapped de Ale con Quevedo', color: '#3a5a86', pie: '<span class="pie-quien">Ale · Su universo musical</span><span class="pie-fecha">14.884 minutos · Reggaetón</span>' },
  ];
  document.querySelectorAll('.wrapped-img').forEach((b) => { b.onclick = () => window.Visor && window.Visor.abrir(WRAPPED, +b.dataset.wrapped); });

  const proxima = $('proxima-cancion');
  if (proxima) proxima.onclick = () => {
    const t = $('proxima-cancion-texto');
    const abrir = t.hidden;
    t.hidden = !abrir;
    proxima.setAttribute('aria-expanded', String(abrir));
    if (abrir) { logro('logro-musica'); confeti(28, ['#f7a1a8', '#f4a28c', '#ffd1dc', '#ffffff', '#d9c3ff']); }
  };

  /* ── Nuestra habitación virtual ── */
  const OBJETOS = [
    ['ventana', '❄', 'La ventana', 'Desde esta ventana no se ve Cáceres, pero el cielo que hay encima es el mismo para los dos.', 22, 30],
    ['mapa', '🗺', 'El mapa', 'Cáceres y Cataluña, con más de 800 kilómetros entre medias y un hilo que no se ha roto en seis años.', 47, 20, '#c4', 'Ir a los 800 kilómetros'],
    ['calendario', '📅', 'El calendario', '2020 → 2026. Seis años tachados a distancia. El próximo que tachemos, ojalá sea en persona.', 80, 22],
    ['fotos', '📷', 'Las fotos', 'Un montón de capturas guardadas con estrella. Te saco una al azar.', 62, 41, 'foto'],
    ['lampara', '💡', 'La lámpara', 'Prueba a apagarla.', 14, 60, 'lampara'],
    ['carta', '✉', 'La carta', 'Hay una carta escrita para ti, sin prisas y con seis años de cosas dentro.', 35, 66, '#c8', 'Leer la carta'],
    ['tocadiscos', '💿', 'El tocadiscos', 'Pone nuestra canción de fondo, o la para si te apetece silencio.', 52, 64, 'musica'],
    ['movil', '📱', 'El móvil', 'Tiene un mensaje fijado del 13/10/2026: «Lo transmites así». Tres palabras que me sé de memoria.', 67, 69],
    ['mando', '🎮', 'El mando', 'Fortnite, Rocket League y todas las partidas que nos han ido juntando desde Discord.', 82, 66],
    ['maleta', '🧳', 'La maleta', 'Berlín, unos días en Alemania o donde sea. Y una invitación que va en serio: cuando quieras venir a casa, aquí tienes sitio.', 88, 86],
  ];
  const hab = $('habitacion');
  if (hab) {
    OBJETOS.forEach(([id, icono, titulo, , x, y]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hab-obj'; b.dataset.obj = id;
      b.style.left = x + '%'; b.style.top = y + '%';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span aria-hidden="true">${icono}</span><small>${titulo}</small>`;
      hab.appendChild(b);
    });
    hab.addEventListener('click', (e) => {
      const b = e.target.closest('.hab-obj'); if (!b) return;
      const [id, icono, titulo, texto, , , accion, enlace] = OBJETOS.find((o) => o[0] === b.dataset.obj);
      hab.querySelectorAll('.hab-obj').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      let extra = '';
      let cuerpo = texto;
      if (accion === 'foto' && window.FOTOS && window.FOTOS.length) { window.abrirRecuerdo(Math.floor(Math.random() * window.FOTOS.length)); }
      if (accion === 'lampara') {
        const oscuro = hab.classList.toggle('a-oscuras');
        cuerpo = oscuro ? 'Ahora mira la pared.' : 'Luz encendida otra vez. Lo que había en la pared sigue ahí, aunque no se vea.';
      }
      if (accion === 'musica' && typeof window.alternarMusica === 'function') { cuerpo += ' ' + window.alternarMusica(); }
      if (accion && accion.startsWith('#')) extra = `<a class="enlace-ficha" href="${accion}">${enlace} →</a>`;
      $('hab-nota').innerHTML = `<span class="ficha-sello" aria-hidden="true">${icono}</span><div><h3>${titulo}</h3><p>${cuerpo}</p>${extra}</div>`;
    });
  }

  /* ── Un abrazo que atraviesa la pantalla ── */
  const escena = $('abrazo-escena');
  if ($('abrazo-cruzado') && escena) {
    let origen = null;
    const cerrar = () => { escena.classList.remove('activa'); escena.hidden = true; document.documentElement.classList.remove('modal-abierto'); if (origen) origen.focus({ preventScroll: true }); };
    $('abrazo-cruzado').onclick = () => {
      origen = document.activeElement;
      escena.hidden = false; document.documentElement.classList.add('modal-abierto');
      void escena.offsetWidth; escena.classList.add('activa');
      setTimeout(() => confeti(40, ['#ffd1dc', '#d9c3ff', '#f6f1e7', '#e3c58a']), rm ? 0 : 2300);
      $('abrazo-cerrar').focus({ preventScroll: true });
    };
    $('abrazo-cerrar').onclick = cerrar;
    escena.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  }

  /* ── Sorpresa escondida: el copo del pie de página ── */
  let toques = 0;
  if ($('copo-secreto')) $('copo-secreto').onclick = () => {
    toques++;
    $('copo-secreto').classList.add('tocado');
    setTimeout(() => $('copo-secreto').classList.remove('tocado'), 400);
    if (toques === 3) { $('secreto-encontrado').hidden = false; logro('logro-secreto'); confeti(30); }
  };

  /* ── Contador de nuestra amistad (sin inventar el día: cuenta desde que acabó 2020) ── */
  const inicioSeguro = new Date(2021, 0, 1, 0, 0, 0);
  const pintarContador = () => {
    const ms = Date.now() - inicioSeguro;
    const s = Math.floor(ms / 1000), dias = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), seg = s % 60;
    if ($('contador-tiempo-amistad')) $('contador-tiempo-amistad').textContent = `${formatear(dias)} días, ${h} h, ${m} min y ${seg} s`;
    if ($('portada-dias')) $('portada-dias').textContent = '+' + formatear(dias);
  };
  pintarContador();
  setInterval(pintarContador, 1000);

  /* ── Índice de capítulos ── */
  const indice = $('indice'), btnIndice = $('btn-indice');
  if (indice && btnIndice) {
    const abrir = (si) => { indice.hidden = !si; btnIndice.setAttribute('aria-expanded', String(si)); if (si) (indice.querySelector('a.act') || indice.querySelector('a'))?.focus({ preventScroll: true }); };
    btnIndice.onclick = () => abrir(indice.hidden);
    $('cerrar-indice').onclick = () => { abrir(false); btnIndice.focus(); };
    indice.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !indice.hidden) { abrir(false); btnIndice.focus(); } });
  }

  /* ── Barra de progreso de lectura ── */
  const barra = document.querySelector('#progreso i');
  let pendiente = false;
  const actualizar = () => { pendiente = false; const max = document.documentElement.scrollHeight - innerHeight; barra.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } }, { passive: true });

  /* ── Apariciones suaves al entrar cada capítulo ── */
  if (!rm && 'IntersectionObserver' in window) {
    const ioSec = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('en-vista'); ioSec.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    document.querySelectorAll('main > section:not(#c1)').forEach((s) => { s.classList.add('revelable'); ioSec.observe(s); });
  }
})();
