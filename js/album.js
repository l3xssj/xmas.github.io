'use strict';
/* Los años, el álbum por momentos, el mensaje del 13 de octubre y la caja de los días. */
(() => {
  const { $, $$, el, quieto, memoria, FOTOS, porArchivo, fechas, quien, alt, verFoto, suelta, deFoto, alVer } = R;

  /* ── Años ── */
  [['instagram', 'Nos presentó y nos seguimos en Instagram.'], ['discord', 'Hablando y hablando, nos pasamos a Discord.'], ['fortnite', 'Cayeron las primeras partidas de Fortnite…'], ['rocket', '…y las de Rocket League. Sin comentarios sobre el marcador.']]
    .forEach(([k, t]) => $('pasos').append(el('li', {}, el('span', { html: ARTE.piezas[k], 'aria-hidden': 'true' }), el('p', {}, t))));
  $$('.anio').forEach((li) => alVer(li.querySelector('.bombilla'), () => li.classList.add('encendido'), { margen: '0px 0px -38% 0px' }));
  $('bombilla-rota').onclick = () => { $('rota-txt').textContent = document.body.classList.contains('abrazo-dado') ? 'Esta era la del día que nos vimos. Mira qué bien le sienta estar encendida.' : TEXTOS.bombillaRota; $('bombilla-rota').classList.add('tocada'); };

  /* ── Álbum: nada se recorta. Todas las capturas, por momentos y en orden ── */
  const todas = []; // lo que recorre el visor: índice de FOTOS o imagen suelta
  TEXTOS.momentos.forEach((m) => { m.fotos.forEach((a) => todas.push(porArchivo(a))); (m.sueltas || []).forEach((s) => todas.push(suelta(...s))); });
  // Si algún día se añade una foto y no se le asigna momento, sale igualmente al final
  const huerfanas = FOTOS.map((_, i) => i).filter((i) => !todas.includes(i));
  if (huerfanas.length) { TEXTOS.momentos.push({ id: 'mas', anio: 'Más', titulo: 'Y estas', cuando: '', nota: '', fotos: huerfanas.map((i) => FOTOS[i].archivo) }); todas.push(...huerfanas); }
  let n = 0;
  TEXTOS.momentos.forEach((m, k) => {
    const primero = k === 0 || TEXTOS.momentos[k - 1].anio !== m.anio;
    const copias = [...m.fotos.map((a) => { const f = FOTOS[porArchivo(a)]; return { ...deFoto(f), mini: f.web, pie: fechas(f), de: f.autor }; }), ...(m.sueltas || []).map((s) => ({ ...suelta(...s), mini: s[0], pie: 'Otra copia' }))];
    const tira = el('div', { class: `copias c-${Math.min(copias.length, 6)}`, role: 'group', 'aria-label': `Capturas: ${m.cuando}` }, ...copias.map((f, i) => {
      const cual = n++; const prop = f.h / f.w;
      return el('figure', { class: prop > 1.6 ? 'alta' : prop < 0.75 ? 'ancha' : 'media', style: `--r:${[-0.8, 0.6, -0.4, 0.9, -0.6, 0.4][i % 6]}deg` },
        el('button', { type: 'button', 'data-n': cual, 'aria-label': `Ver en grande. ${f.alt}`, onclick: () => verFoto(todas, cual) }, el('img', { src: f.mini, width: f.w, height: f.h, alt: '', loading: 'lazy', decoding: 'async' })),
        el('figcaption', {}, f.pie, f.de === 'Lex' ? ' (estos son míos)' : null));
    }));
    $('momentos').append(el('article', { class: `momento${copias.length === 1 && copias[0].h > copias[0].w * 1.6 ? ' sola' : ''}`, id: primero ? `album-${m.anio}` : null, 'data-momento': m.id },
      el('header', {}, el('p', { class: 'mo-cuando' }, m.cuando), el('h3', {}, m.titulo), m.nota ? el('p', { class: 'mo-nota' }, m.nota) : null), tira));
    if (primero) $('al-nav').append(el('a', { href: `#album-${m.anio}` }, String(m.anio)));
  });
  $('ver-todas').onclick = () => verFoto(todas, 0);
  $('ver-solas').onclick = () => verFoto(todas, 0, true);
  $('ver-todas').textContent = `Ver las ${todas.length} en grande`;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const anio = TEXTOS.momentos.find((m) => m.id === e.target.dataset.momento).anio; $$('#al-nav a').forEach((a) => { if (a.textContent === String(anio)) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); } }), { rootMargin: '-45% 0px -50% 0px' });
    $$('.momento').forEach((x) => io.observe(x));
  }

  /* En pantalla ancha, si bajando un poco la altura cabe una fila menos, se baja: así no queda una captura suelta.
     En el móvil la tira mide lo que mide la captura que estás viendo, sin huecos debajo de las cortas. */
  const estrecho = matchMedia('(max-width:760px)'); const tiras = $$('.copias');
  const filas = (t) => new Set([...t.children].map((f) => f.offsetTop)).size;
  function alto(t) {
    const centro = t.scrollLeft + t.clientWidth / 2; let cerca = null; let d = Infinity;
    [...t.children].forEach((f) => { const x = Math.abs(f.offsetLeft + f.offsetWidth / 2 - centro); if (x < d) { d = x; cerca = f; } });
    const c = getComputedStyle(t); t.style.height = `${Math.ceil(cerca.offsetHeight + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom))}px`;
  }
  function encajar() {
    if (!tiras[0].offsetParent) return; // todavía sin abrir
    tiras.forEach((t) => {
      t.style.setProperty('--alto', ''); t.style.height = '';
      if (estrecho.matches) { alto(t); return; }
      const antes = filas(t); if (antes < 2) return;
      const base = Math.min(innerHeight * 0.78, 640);
      for (let h = base - 10; h >= base * 0.78; h -= 10) { t.style.setProperty('--alto', `${Math.round(h)}px`); if (filas(t) < antes) return; }
      t.style.setProperty('--alto', '');
    });
  }
  tiras.forEach((t) => { let fin = 0; t.addEventListener('scroll', () => { if (!estrecho.matches) return; clearTimeout(fin); fin = setTimeout(() => alto(t), 110); }, { passive: true }); });
  encajar(); document.addEventListener('regalo-abierto', encajar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(encajar);
  let ancho = innerWidth; let esperaAncho = 0;
  addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(esperaAncho); esperaAncho = setTimeout(encajar, 150); });

  /* Los años salen cuando ya se está dentro del álbum; en el móvil, además, se apartan mientras se baja leyendo */
  let yAntes = scrollY; let pendAnios = false; const anios = $('al-nav'); anios.classList.add('fuera');
  addEventListener('scroll', () => {
    if (pendAnios) return; pendAnios = true;
    requestAnimationFrame(() => {
      pendAnios = false; const y = scrollY; const baja = y > yAntes + 4; const sube = y < yAntes - 4; const antes = $('momentos').getBoundingClientRect().top > innerHeight * 0.5;
      if (antes) anios.classList.add('fuera'); else if (!estrecho.matches || sube) anios.classList.remove('fuera'); else if (baja) anios.classList.add('fuera');
      if (baja || sube) yAntes = y;
    });
  }, { passive: true });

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
      const t = Math.min(1, Math.max(0, (-r.top + innerHeight * 0.3) / (recorrido * 0.86 + innerHeight * 0.3)));
      const hasta = Math.round(t * palabras.length);
      palabras.forEach((p, i) => p.classList.toggle('luz', i < hasta));
      zona.classList.toggle('entera', t >= 1);
    };
    let activa = false; let pend = false;
    alVer(zona, (v) => { activa = v; if (v) mover(); }, { siempre: true });
    addEventListener('scroll', () => { if (activa && !pend) { pend = true; requestAnimationFrame(() => { pend = false; mover(); }); } }, { passive: true });
  } else zona.classList.add('entera');

  /* ── La caja de los días: capturas y papelitos, sin repetir hasta que se vacía ── */
  const cosas = [...FOTOS.map((f, i) => ({ id: f.id, foto: i })), ...TEXTOS.caja.map((t, i) => ({ id: `papel-${i}`, texto: t }))];
  let vistas = memoria.lista('recuerdosVistos').filter((id) => cosas.some((c) => c.id === id)); let ahora = null;
  const frase = R.baraja(TEXTOS.cajaPie.length);
  const cuenta = () => { $('azar-num').textContent = vistas.length ? (vistas.length === cosas.length ? 'Caja vacía. La próxima vez lo mezclo todo otra vez.' : `Quedan ${cosas.length - vistas.length} dentro.`) : ''; };
  function sacar() {
    if (vistas.length >= cosas.length) vistas = [];
    const quedan = cosas.filter((c) => !vistas.includes(c.id) && c !== ahora);
    ahora = quedan[Math.floor(Math.random() * quedan.length)]; vistas.push(ahora.id); memoria.guardarLista('recuerdosVistos', vistas);
    const marco = $('azar-foto'); marco.classList.add('fuera');
    if (ahora.texto) {
      marco.setAttribute('aria-label', `${ahora.texto} Sacar otra cosa.`);
      marco.replaceChildren(el('span', { class: 'azar-papel' }, ahora.texto));
    } else {
      const f = FOTOS[ahora.foto]; marco.setAttribute('aria-label', `Ver en grande. ${alt(f)}`);
      marco.replaceChildren(el('span', { class: 'azar-marco' }, el('img', { src: f.web, alt: '', width: f.ancho, height: f.alto })), el('span', { class: 'azar-pie' }, TEXTOS.cajaPie[frase()], el('small', {}, `${quien(f)}. ${fechas(f)}.`)));
    }
    if (!quieto) marco.firstChild.animate([{ transform: 'translateY(60px) rotate(-7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    cuenta(); $('sacar').textContent = 'Sacar otra cosa';
  }
  R.sacar = () => { $('sacar').scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); sacar(); $('sacar').focus({ preventScroll: true }); };
  $('sacar').onclick = sacar;
  $('azar-foto').onclick = () => { if (!ahora || ahora.texto) sacar(); else verFoto([ahora.foto]); };
  cuenta();
})();
