'use strict';
/* Portada: la guirnalda que se enciende, la música, el índice y el cable de capítulos. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir, luces, alCambiar, abrir, alVer, nieve } = R;
  const cuerpo = document.body; const NS = 'http://www.w3.org/2000/svg';
  const copos = nieve($('nieve'), { densidad: 8200, max: 150 });

  /* ── La guirnalda se calcula con el tamaño real de la pantalla ── */
  const g = $('guirnalda'); let bombillas = [];
  const s = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
  function colgar(p, q, caida, n, clase) {
    const cx = (p.x + q.x) / 2; const cy = Math.max(p.y, q.y) + caida;
    g.append(s('path', { d: `M${p.x} ${p.y}Q${cx} ${cy} ${q.x} ${q.y}`, class: 'cable' }));
    const salida = [];
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1); const x = (1 - t) ** 2 * p.x + 2 * t * (1 - t) * cx + t * t * q.x; const y = (1 - t) ** 2 * p.y + 2 * t * (1 - t) * cy + t * t * q.y;
      const b = s('g', { class: `bb ${clase || ''}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      b.append(s('circle', { class: 'halo', r: 30, cy: 11, fill: 'url(#brillo)' }), s('path', { class: 'casq', d: 'M-3 -2h6v7h-6z' }), s('path', { class: 'vid', d: 'M0 21C-8 14-7 5 0 5S8 14 0 21z' }));
      g.append(b); salida.push({ x, b });
    }
    return salida;
  }
  function montar() {
    const P = $('portada').getBoundingClientRect(); const W = P.width; const H = P.height;
    g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.replaceChildren(); bombillas = [];
    const de = (n) => { const r = n.getBoundingClientRect(); return { x: r.left - P.left + r.width / 2, y: r.top - P.top }; };
    const ale = de($('portada').querySelector('.ale')); const lex = de($('portada').querySelector('.lex'));
    const movil = W < 760 || W < H; const paso = movil ? 30 : 46;
    const cuenta = (a, b) => Math.max(3, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / paso));
    // De tejado en tejado; en el móvil, rodeando la pantalla
    const izq = movil ? { x: -8, y: H * 0.37 } : de($('portada').querySelector('.ciguenas'));
    const der = movil ? { x: W + 8, y: H * 0.35 } : de($('portada').querySelector('.campanar'));
    const c = H * (movil ? 0.04 : 0.06);
    [[ale, izq, movil ? 0 : c * 0.7], [izq, der, c], [der, lex, movil ? 0 : c * 0.7]].forEach(([p, q, k]) => bombillas.push(...colgar(p, q, k, cuenta(p, q))));
    // La etiqueta cuelga del punto más bajo del cable central
    $('etiqueta').style.top = `${(izq.y + der.y) / 4 + (Math.max(izq.y, der.y) + c) / 2 - 2}px`;
    $('etiqueta').style.left = `${movil ? W / 2 : (izq.x + der.x) / 2}px`;
    // Dos cables más arriba, que solo se encienden al final
    const alto = movil ? 0.03 : 0.05;
    colgar({ x: -10, y: H * alto }, { x: W * (movil ? 1.05 : 0.46), y: -6 }, H * (movil ? 0.06 : 0.09), movil ? 9 : 13, 'tarde');
    if (!movil) colgar({ x: W * 0.54, y: -6 }, { x: W + 10, y: H * 0.07 }, H * 0.09, 13, 'tarde');
    // De derecha a izquierda: de la casa de Lex a la de Ale
    bombillas.reverse().forEach(({ b }, i) => b.style.setProperty('--d', `${Math.round(i / bombillas.length * 2600)}ms`));
  }
  $$('.v', $('portada')).forEach((v) => v.style.setProperty('--d', `${Math.round(Math.random() * 1500)}ms`));

  /* ── Abrir ── */
  let relojes = [];
  function terminar(yaVisto) {
    relojes.forEach(clearTimeout); relojes = [];
    cuerpo.classList.remove('cerrado', 'abriendo'); cuerpo.classList.add('abierto');
    if (yaVisto) cuerpo.classList.add('ya');
    $('saltar-intro').hidden = true; copos.fuerza(1.5); montar();
    descubrir('logro-inicio');
    dispatchEvent(new Event('regalo-abierto'));
    if (!yaVisto) { $('titulo').tabIndex = -1; $('titulo').focus({ preventScroll: true }); }
  }
  $('abrir').onclick = () => {
    if ($('con-musica').checked) musica.poner();
    memoria.poner('abierto', 'true');
    if (quieto) { terminar(); return; }
    cuerpo.classList.add('abriendo'); $('saltar-intro').hidden = false;
    relojes.push(setTimeout(() => terminar(), 4300));
  };
  $('saltar-intro').onclick = () => terminar();

  /* Saludo: cambia si es la primera vez, según la fecha o con un mensajito del día */
  const hoy = new Date(); const mes = hoy.getMonth(); const dia = hoy.getDate();
  const vuelve = memoria.leer('abierto') === 'true' || luces.has('logro-inicio');
  if (vuelve) {
    const n = Math.floor(hoy / 864e5) % TEXTOS.mensajitos.length;
    let hola = 'Qué bien que hayas vuelto.';
    if (mes === 11 && dia === 24) hola = 'Esta noche es Nochebuena, neni.';
    else if (mes === 11 && dia === 25) hola = 'Feliz Navidad, miniña.';
    else if (mes === 0 && dia === 6) hola = 'Que se porten bien los Reyes contigo.';
    const dado = (memoria.leer('abrazo') || '').split('-');
    if (dado.length === 3) hola = `Desde el ${R.fecha(dado.reverse().join('/'))} esta guirnalda no se apaga.`;
    $('saludo').textContent = `${hola} ${TEXTOS.mensajitos[n]}`;
    $('empezar').textContent = 'Verlo desde el principio';
    const ultimo = memoria.leer('ultimo');
    const cap = ultimo && document.getElementById(ultimo);
    if (cap && cap.dataset.cap && ultimo !== 'historia') { $('seguir').hidden = false; $('seguir').href = `#${ultimo}`; }
  }
  $('reabrir').onclick = () => {
    $('indice').close(); cuerpo.classList.remove('abierto', 'ya'); cuerpo.classList.add('cerrado');
    copos.fuerza(1); scrollTo(0, 0); montar(); $('abrir').focus({ preventScroll: true });
  };

  montar();
  let espera = 0; let anchoAntes = innerWidth;
  addEventListener('resize', () => { if (innerWidth === anchoAntes && innerWidth < 700) return; anchoAntes = innerWidth; clearTimeout(espera); espera = setTimeout(montar, 160); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(montar);

  // Un enlace directo a un capítulo entra sin pasar por la portada
  function porEnlace() {
    const destino = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!cuerpo.classList.contains('cerrado') || !destino || !destino.closest('main')) return;
    terminar(true); requestAnimationFrame(() => destino.scrollIntoView());
  }
  porEnlace(); addEventListener('hashchange', porEnlace);

  /* ── Música de fondo: YouTube, y solo si ella la pone ── */
  const VIDEO = 'YTRupZm8Zjg'; let yt = null; let pedida = false;
  const nota = (t) => { $('rep-nota').textContent = t; };
  function crear() {
    if (yt || !window.YT || !window.YT.Player) return;
    const playerVars = { autoplay: 1, controls: 1, playsinline: 1, loop: 1, playlist: VIDEO, rel: 0 };
    if (location.protocol.startsWith('http')) playerVars.origin = location.origin;
    yt = new YT.Player('yt-player', {
      width: 200, height: 200, videoId: VIDEO, playerVars,
      events: {
        onReady(e) { e.target.setVolume(+$('rep-vol').value); e.target.playVideo(); setTimeout(() => { if (yt && yt.getPlayerState && yt.getPlayerState() !== 1) nota('Toca el vídeo una vez para que empiece.'); }, 2500); },
        onStateChange(e) { const suena = e.data === 1; $('rep-play').textContent = suena ? 'Pausar' : 'Seguir'; cuerpo.classList.toggle('suena', suena); if (suena) nota(''); $('ind-musica').textContent = suena ? 'Parar la música' : 'Poner música'; },
        onError() { nota('YouTube no ha querido. La playlist sigue en «Nuestra música».'); },
      },
    });
  }
  const musica = {
    poner() {
      $('reproductor').hidden = false;
      if (yt && yt.playVideo) { yt.playVideo(); return; }
      if (pedida) return;
      pedida = true; nota('Un segundo…');
      window.onYouTubeIframeAPIReady = crear;
      const sc = el('script', { src: 'https://www.youtube.com/iframe_api', async: true });
      sc.onerror = () => { pedida = false; nota('No hay conexión con YouTube ahora mismo.'); };
      document.head.append(sc);
    },
    alternar() {
      if (yt && yt.getPlayerState && yt.getPlayerState() === 1) { yt.pauseVideo(); return 'La he parado. Vuelve a tocarlo cuando quieras.'; }
      musica.poner(); return 'Empieza a sonar.';
    },
  };
  R.musica = musica;
  $('rep-play').onclick = musica.alternar;
  $('ind-musica').onclick = musica.alternar;
  $('rep-vol').oninput = (e) => { if (yt && yt.setVolume) yt.setVolume(+e.target.value); };
  $('rep-cerrar').onclick = () => { if (yt && yt.pauseVideo) yt.pauseVideo(); $('reproductor').hidden = true; cuerpo.classList.remove('suena'); };

  /* ── Cable de capítulos ── */
  const caps = $$('[data-cap]'); const enlaces = $$('#hilo ol a'); const vistos = new Set(memoria.lista('capitulos'));
  enlaces.forEach((a, i) => { const t = (i + 0.5) / enlaces.length; a.parentNode.style.setProperty('--y', `${(4 * t * (1 - t) * 12).toFixed(1)}px`); });
  const pintarCable = () => enlaces.forEach((a, i) => a.classList.toggle('visto', vistos.has(caps[i].id)));
  pintarCable();
  let actual = -1;
  function donde() {
    const linea = innerHeight * 0.45; let n = -1;
    caps.forEach((c, i) => { if (c.getBoundingClientRect().top < linea) n = i; });
    $('hilo').classList.toggle('visible', scrollY > innerHeight * 0.55);
    if (n === actual) return;
    actual = n;
    enlaces.forEach((a, i) => { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $('cap-actual').textContent = n < 0 ? 'Índice' : enlaces[n].textContent;
    if (n >= 0) {
      memoria.poner('ultimo', caps[n].id);
      if (!vistos.has(caps[n].id)) { vistos.add(caps[n].id); memoria.guardarLista('capitulos', [...vistos]); pintarCable(); }
    }
  }
  let pend = false;
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; if (!cuerpo.classList.contains('cerrado')) donde(); }); } }, { passive: true });

  /* ── Índice, luces y estrellas escondidas ── */
  const pistas = new Set(memoria.lista('pistasTesoro').map(String));
  function pintarIndice() {
    $('luces-num').textContent = `Has encontrado ${TEXTOS.luces.filter((l) => luces.has(l[0])).length} de ${TEXTOS.luces.length}.`;
    $('indice-luces').replaceChildren(...TEXTOS.luces.map(([id, t, como]) => el('li', { class: luces.has(id) ? 'si' : null }, el('i', { class: 'bombilla', 'aria-hidden': 'true' }), el('span', {}, el('b', {}, t), ` ${como}`, el('span', { class: 'solo-lector' }, luces.has(id) ? ' (encontrada)' : ' (por encontrar)')))));
    $('indice-pistas').replaceChildren(...Object.entries(TEXTOS.pistas).map(([n, t]) => el('li', { class: pistas.has(n) ? 'si' : null }, t, pistas.has(n) ? el('b', {}, ' Encontrada') : null)));
    $('cofre').hidden = pistas.size < 5; $('cofre').textContent = TEXTOS.cofre;
  }
  $$('.pista').forEach((b) => {
    if (pistas.has(b.dataset.pista)) b.classList.add('cogida');
    b.onclick = () => {
      if (b.classList.contains('cogida')) return;
      b.classList.add('cogida'); pistas.add(b.dataset.pista); memoria.guardarLista('pistasTesoro', [...pistas]);
      if (pistas.size >= 5) { descubrir('logro-tesoro'); pintarIndice(); setTimeout(() => { $$('dialog[open]').forEach((d) => d.close()); abrir($('indice')); $('cofre').scrollIntoView({ block: 'center' }); }, quieto ? 0 : 900); } else R.aviso('Una estrella.', `Llevas ${pistas.size} de 5. Las pistas están en el índice.`);
    };
  });
  alCambiar.push(pintarIndice); pintarIndice();
  $('abrir-indice').onclick = () => { pintarIndice(); abrir($('indice')); };
  $$('#indice-caps a').forEach((a) => a.addEventListener('click', () => $('indice').close()));
  $('volver').onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); };
})();
