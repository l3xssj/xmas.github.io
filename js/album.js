'use strict';
/* Capítulo 3: álbum, caja sin orden, mensajes con estrella y el mensaje del 13 de octubre. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir, FOTOS, porArchivo, fecha, fechas, quien, alt, verFoto, deslizar, alVer } = R;

  /* ── Álbum ── */
  const GRUPOS = [['todas', 'Todas'], ['2024', '2024'], ['2025', '2025'], ['2026', '2026'], ['sin', 'Sin fecha'], ['imaginada', 'Imaginadas']];
  const delGrupo = (g) => FOTOS.map((f, i) => i).filter((i) => { const a = FOTOS[i].anio; return g === 'todas' || (g === 'sin' ? a == null : String(a) === g); });
  let orden = delGrupo('todas'); let pos = 0;
  const mini = (n, extra = {}) => el('img', { src: FOTOS[n].mini, alt: '', loading: 'lazy', decoding: 'async', width: 360, height: Math.round(360 * FOTOS[n].alto / FOTOS[n].ancho), ...extra });

  function mostrar(p, llevar = true) {
    pos = (p + orden.length) % orden.length; const f = FOTOS[orden[pos]];
    const img = $('al-img');
    img.width = f.ancho; img.height = f.alto; img.src = f.web; img.alt = alt(f);
    $('escenario').style.setProperty('--fondo', f.color);
    $('al-foto').classList.toggle('larga', f.alto / f.ancho > 1.7);
    $('al-foto').classList.toggle('polaroid', f.tipo === 'imaginada');
    if (!quieto) img.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 260 });
    $('al-cita').textContent = f.tipo === 'imaginada' ? f.cita : `«${f.cita}»`;
    $('al-meta').textContent = `${quien(f)}. ${fechas(f)}.`;
    $('al-num').textContent = `${pos + 1} de ${orden.length}`;
    $$('#tira button').forEach((b, i) => { if (i === pos) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const activo = $('tira').children[pos];
    if (activo && llevar) $('tira').scrollTo({ left: activo.offsetLeft - $('tira').clientWidth / 2 + activo.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' });
    [1, -1].forEach((d) => { new Image().src = FOTOS[orden[(pos + d + orden.length) % orden.length]].web; });
  }
  function elegir(g) {
    orden = delGrupo(g);
    $$('#filtros button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === g)));
    $('tira').replaceChildren(...orden.map((n, i) => el('button', { type: 'button', 'aria-label': alt(FOTOS[n]), onclick: () => mostrar(i) }, mini(n))));
    $('mesa').replaceChildren(...orden.map((n, i) => el('button', { type: 'button', 'aria-label': `Ver en grande. ${alt(FOTOS[n])}`, class: FOTOS[n].tipo === 'imaginada' ? 'polaroid' : null, onclick: () => verFoto(orden, i) }, mini(n))));
    mostrar(0);
  }
  $('filtros').append(...GRUPOS.map(([g, t]) => el('button', { type: 'button', 'data-g': g, onclick: () => elegir(g) }, t, el('small', {}, ` ${delGrupo(g).length}`))));
  // Las imágenes grandes no se piden hasta que se acerca al álbum
  alVer($('album'), () => elegir('todas'), { margen: '900px' });
  $('al-ant').onclick = () => mostrar(pos - 1);
  $('al-sig').onclick = () => mostrar(pos + 1);
  $('al-foto').onclick = $('al-ver').onclick = () => verFoto(orden, pos);
  $('album').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); mostrar(pos + (e.key === 'ArrowRight' ? 1 : -1));
    if (e.target.closest('#tira')) $('tira').children[pos].focus({ preventScroll: true });
  });
  deslizar($('escenario'), (d) => mostrar(pos + d));
  $('mesa-btn').onclick = () => {
    const abre = $('mesa').hidden; $('mesa').hidden = !abre;
    $('mesa-btn').setAttribute('aria-expanded', String(abre)); $('mesa-btn').textContent = abre ? 'Recoger la mesa' : 'Ponerlas todas sobre la mesa';
  };

  /* ── Caja sin orden: ninguna se repite hasta que han salido todas ── */
  let vistas = memoria.lista('recuerdosVistos').filter((id) => FOTOS.some((f) => f.id === id)); let ahora = -1;
  const cuenta = () => { $('azar-num').textContent = vistas.length ? `Han salido ${vistas.length} de ${FOTOS.length}.` : ''; };
  let frase = R.baraja(TEXTOS.alAzar.length);
  function sacar() {
    if (vistas.length >= FOTOS.length) vistas = [];
    const quedan = FOTOS.map((f, i) => i).filter((i) => !vistas.includes(FOTOS[i].id) && i !== ahora);
    ahora = quedan[Math.floor(Math.random() * quedan.length)]; const f = FOTOS[ahora];
    vistas.push(f.id); memoria.guardarLista('recuerdosVistos', vistas);
    const marco = $('azar-foto'); marco.classList.add('fuera'); marco.setAttribute('aria-label', `Ver en grande. ${alt(f)}`);
    const im = el('img', { src: f.web, alt: '', width: f.ancho, height: f.alto });
    marco.replaceChildren(el('span', { class: 'azar-marco' }, im), el('span', { class: 'azar-pie' }, f.tipo === 'imaginada' ? 'Esto no pasó, pero me gusta imaginarlo.' : TEXTOS.alAzar[frase()], el('small', {}, fechas(f))));
    if (!quieto) marco.firstChild.animate([{ transform: 'translateY(60px) rotate(-7deg)', opacity: 0 }, { transform: 'translateY(0) rotate(-1.5deg)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    cuenta(); $('sacar').textContent = vistas.length === FOTOS.length ? 'Volver a mezclarlos' : 'Sacar otro';
    if (vistas.length === FOTOS.length) { $('azar-num').textContent = `Ya han salido los ${FOTOS.length}. No queda ninguno en la caja.`; descubrir('logro-album'); }
  }
  R.sacarFoto = sacar;
  $('sacar').onclick = sacar;
  $('azar-foto').onclick = () => { if (ahora < 0) sacar(); else verFoto([ahora]); };
  cuenta();

  /* ── Mensajes con estrella ── */
  $('mensajes').append(...TEXTOS.mensajes.map(([dia, de, textos, archivo, respuesta, nota]) => {
    const n = porArchivo(archivo);
    return el('li', { class: `m-${de.toLowerCase()}` },
      el('p', { class: 'm-cab' }, el('b', {}, de), ` ${fecha(dia)}`),
      el('div', { class: 'globo' }, respuesta ? el('p', { class: 'm-resp' }, el('span', { class: 'solo-lector' }, 'En respuesta a Lex: '), respuesta) : null, ...textos.map((t) => el('p', {}, t))),
      nota ? el('p', { class: 'nota' }, nota) : null,
      n >= 0 ? el('button', { type: 'button', class: 'enlace', 'aria-label': `Ver la captura del ${fecha(dia)}`, onclick: () => verFoto([n]) }, 'Ver la captura') : null);
  }));

  /* ── «Lo transmites así»: las palabras se encienden al bajar ── */
  const zona = $('transmites'); const caja = $('trans-txt');
  if (!quieto && 'IntersectionObserver' in window) {
    const palabras = [];
    const partir = (nodo) => [...nodo.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const trozos = c.textContent.split(/(\s+)/).map((t) => { if (!t.trim()) return t; const sp = el('span', {}, t); palabras.push(sp); return sp; });
        c.replaceWith(...trozos);
      } else partir(c);
    });
    partir(caja); zona.classList.add('por-palabras');
    const mover = () => {
      const r = zona.getBoundingClientRect(); const recorrido = r.height - innerHeight;
      const t = Math.min(1, Math.max(0, (-r.top + innerHeight * 0.15) / (recorrido * 0.86)));
      const hasta = Math.round(t * palabras.length);
      palabras.forEach((p, i) => p.classList.toggle('luz', i < hasta));
      zona.classList.toggle('entera', t >= 1);
    };
    let activa = false; let pend = false;
    alVer(zona, (v) => { activa = v; if (v) mover(); }, { siempre: true });
    addEventListener('scroll', () => { if (activa && !pend) { pend = true; requestAnimationFrame(() => { pend = false; mover(); }); } }, { passive: true });
  } else zona.classList.add('entera');
})();
