'use strict';
/* Portada: la cámara que sigue la luz, la música, el índice y el cable de capítulos. */
(() => {
  const { $, $$, el, quieto, memoria, mudar, bajar, abrir, nieve } = R;
  const cuerpo = document.body; const NS = 'http://www.w3.org/2000/svg';
  const copos = nieve($('nieve'), { densidad: 8200, max: 150, cerca: 14 });
  let semilla = 11; const az = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

  /* ── Lo que hay detrás: estrellas, y una sierra nevada con su niebla ── */
  $('cielo').innerHTML = `<svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin slice" focusable="false">${Array.from({ length: 120 }, () => { const y = az() ** 1.4 * 620; return `<circle cx="${(az() * 1600).toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.5 + az() ** 3 * 1.7).toFixed(1)}"${az() > 0.8 ? ` class="tit" style="--i:${(az() * 9).toFixed(1)}"` : ''} opacity="${(0.25 + az() * 0.6).toFixed(2)}"/>`; }).join('')}</svg>`;
  const sierra = (y, alto, paso, color, nieveOp) => {
    const P = [[0, y]]; let x = 0; let k = 0; while (x < 1600) { x += paso * (0.5 + az()); k++; P.push([Math.min(1600, x), y - (k % 2 ? alto * (0.45 + az() * 0.55) : alto * az() * 0.25)]); }
    // La nieve de cada cima baja por las dos laderas y acaba en dientes
    const f1 = (v) => v.toFixed(0); let cimas = ''; P.forEach(([a, b], i) => {
      if (i % 2 === 0 || !P[i + 1]) return; const q = 0.3 + az() * 0.14; const pt = ([c, d], t) => [a + (c - a) * t, b + (d - b) * t]; const L = pt(P[i - 1], q); const D = pt(P[i + 1], q); const m = (t) => [L[0] + (D[0] - L[0]) * t, L[1] + (D[1] - L[1]) * t];
      const dientes = [0.84, 0.68, 0.5, 0.33, 0.16].map((t, k) => { const [x, y] = m(t); return `L${f1(x)} ${f1(y + (k % 2 ? 12 : -7) * (0.6 + az() * 0.6))}`; }).join('');
      cimas += `M${f1(L[0])} ${f1(L[1])}L${f1(a)} ${f1(b)}L${f1(D[0])} ${f1(D[1])}${dientes}z`;
    });
    return `<path d="M${P.map(([a, b]) => `${a.toFixed(0)} ${b.toFixed(0)}`).join('L')}L1600 420H0z" fill="${color}"/><path d="${cimas}" fill="#dce8f0" opacity="${nieveOp}"/>`;
  };
  $('montes').innerHTML = `<svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" focusable="false"><defs><linearGradient id="niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c7f97" stop-opacity="0"/><stop offset="1" stop-color="#5c7f97" stop-opacity=".42"/></linearGradient></defs>${sierra(330, 250, 150, '#1c374e', 0.24)}<path d="M0 170h1600v250H0z" fill="url(#niebla)"/>${sierra(400, 190, 105, '#172f46', 0.2)}<path d="M0 250h1600v170H0z" fill="url(#niebla)" opacity=".7"/></svg>`;

  /* ── La guirnalda se calcula con el tamaño real de la pantalla ── */
  const g = $('guirnalda'); let bombillas = []; let camino = null;
  const s = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
  function colgar(p, q, caida, n, clase) {
    const cx = (p.x + q.x) / 2; const cy = Math.max(p.y, q.y) + caida;
    g.append(s('path', { d: `M${p.x} ${p.y}Q${cx} ${cy} ${q.x} ${q.y}`, class: 'cable' }));
    const salida = [];
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1); const x = (1 - t) ** 2 * p.x + 2 * t * (1 - t) * cx + t * t * q.x; const y = (1 - t) ** 2 * p.y + 2 * t * (1 - t) * cy + t * t * q.y;
      const b = s('g', { class: `bb ${clase || ''}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      const agua = $('lago').offsetTop; if (agua && y < agua) g.append(s('ellipse', { class: `reflejo ${clase || ''}`, cx: x.toFixed(1), cy: (agua + 7 + (agua - y) * 0.13).toFixed(1), rx: 3.4, ry: 15, fill: 'url(#brillo)' }));
      b.append(s('circle', { class: 'halo', r: 30, cy: 11, fill: 'url(#brillo)' }), s('path', { class: 'casq', d: 'M-3 -2h6v7h-6z' }), s('path', { class: 'vid', d: 'M0 21C-8 14-7 5 0 5S8 14 0 21z' }));
      g.append(b); salida.push({ x, b });
    }
    return salida;
  }
  function reflejar() { // El hielo devuelve los dos pueblos, aplastados y borrosos
    $('lago').replaceChildren(...$$('.orilla', $('toma')).map((o) => { const c = o.cloneNode(true); $$('[class]', c).forEach((n) => n.classList.remove('ale', 'lex', 'ciguenas', 'campanar')); return c; }));
  }
  function montar() {
    const P = $('portada').getBoundingClientRect(); const W = P.width; const H = P.height;
    g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.replaceChildren(); bombillas = [];
    const de = (n) => { const r = n.getBoundingClientRect(); return { x: r.left - P.left + r.width / 2, y: r.top - P.top }; };
    const ale = de($('portada').querySelector('.ale')); const lex = de($('portada').querySelector('.lex'));
    camino = { W, H, ale, lex };
    const tumbado = matchMedia('(max-height:500px) and (orientation:landscape)').matches; const movil = !tumbado && (W < 760 || W < H); const paso = movil ? 30 : 46;
    const cuenta = (a, b) => Math.max(3, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / paso));
    // De tejado en tejado; en el móvil, rodeando la pantalla
    const izq = movil ? { x: -8, y: H * 0.37 } : de($('portada').querySelector('.ciguenas'));
    const der = movil ? { x: W + 8, y: H * 0.35 } : de($('portada').querySelector('.campanar'));
    const c = H * (movil ? 0.04 : 0.06);
    camino.medio = { x: (izq.x + der.x) / 2, y: (izq.y + der.y) / 2 + c / 2 };
    [[ale, izq, movil ? 0 : c * 0.7], [izq, der, c], [der, lex, movil ? 0 : c * 0.7]].forEach(([p, q, k]) => bombillas.push(...colgar(p, q, k, cuenta(p, q))));
    // La etiqueta cuelga del punto más bajo del cable central
    // (con el móvil tumbado no cabe debajo del título: cuelga de arriba, a su lado)
    $('etiqueta').style.top = tumbado ? '0px' : `${(izq.y + der.y) / 4 + (Math.max(izq.y, der.y) + c) / 2 - 2}px`;
    $('etiqueta').style.left = `${tumbado ? W * 0.74 : movil ? W / 2 : (izq.x + der.x) / 2}px`;
    // Dos cables más arriba, que solo se encienden al final
    const alto = tumbado ? 0 : movil ? 0.03 : 0.05; const panza = tumbado ? 0.035 : movil ? 0.06 : 0.09;
    colgar({ x: -10, y: H * alto }, { x: W * (movil ? 1.05 : 0.46), y: -6 }, H * panza, movil ? 9 : 13, 'tarde');
    if (!movil) colgar({ x: W * 0.54, y: -6 }, { x: W + 10, y: H * (tumbado ? 0 : 0.07) }, H * panza, 13, 'tarde');
    // De derecha a izquierda: de la casa de Lex a la de Ale
    bombillas.reverse().forEach(({ b }, i) => b.style.setProperty('--d', `${Math.round(i / bombillas.length * 2600)}ms`));
  }
  $$('.v', $('portada')).forEach((v) => v.style.setProperty('--d', `${Math.round(Math.random() * 1500)}ms`)); reflejar();

  /* ── El título se escribe letra a letra, como si se encendiera ── */
  function porLetras(nodo) {
    let k = 0; const txt = nodo.textContent; nodo.replaceChildren(...txt.split(/(\s+)/).map((w) => (w.trim() ? el('span', { class: 'pal' }, ...[...w].map((c) => el('span', { class: 'let', style: `--l:${k++}` }, c))) : w)));
  }
  $$('#titulo>span').forEach(porLetras);

  /* ── La profundidad: el cielo, la sierra y los pueblos no se mueven igual ── */
  const P = $('portada'); let raf = 0; let mx = 0; let my = 0; let xAntes = 0;
  const colocar = () => { raf = 0; P.style.setProperty('--mx', mx.toFixed(3)); P.style.setProperty('--my', my.toFixed(3)); P.style.setProperty('--sy', Math.min(1, scrollY / P.offsetHeight).toFixed(3)); };
  const pedir = () => { if (!raf && !quieto) raf = requestAnimationFrame(colocar); };
  P.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; pedir(); }
    copos.viento((e.clientX - xAntes) * 0.004); xAntes = e.clientX; rozar(e);
  }, { passive: true });
  P.addEventListener('pointerdown', (e) => { xAntes = e.clientX; rozar(e); }, { passive: true });
  addEventListener('scroll', () => { if (scrollY < P.offsetHeight * 1.1) pedir(); }, { passive: true });
  // Las bombillas apagadas se encienden un momento al pasar cerca
  function rozar(e) {
    if (!cuerpo.classList.contains('cerrado')) return; const r = g.getBoundingClientRect();
    bombillas.forEach((o) => { if (Math.abs(o.x - e.clientX + r.left) > 46) return; const q = o.b.getBoundingClientRect(); if (Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY) < 52) { o.b.classList.add('roce'); clearTimeout(o.t); o.t = setTimeout(() => o.b.classList.remove('roce'), 900); } });
  }

  /* ── El principio, como en el cine: se abre el plano, se escribe la frase y cae la etiqueta. Un toque lo salta ── */
  if (!quieto && cuerpo.classList.contains('cerrado') && !location.hash) {
    cuerpo.classList.add('entrada'); const fin = () => { cuerpo.classList.remove('entrada'); ['pointerdown', 'keydown', 'wheel'].forEach((e) => removeEventListener(e, fin)); };
    ['pointerdown', 'keydown', 'wheel'].forEach((e) => addEventListener(e, fin, { passive: true })); setTimeout(fin, 4200);
  }

  /* La cámara se acerca a la ventana de Lex, acompaña la luz por el cable y se abre al llegar a la de Ale */
  let camara = null;
  function rodar() {
    if (!camino || !$('toma').animate) return;
    const { W, H, ale, medio, lex } = camino; const z = W < 760 ? 1.9 : 2.3;
    const tope = (v, m) => Math.max(-m, Math.min(m, v));
    const a = (p, k = z) => `translate(${tope((W / 2 - p.x) * k, W / 2 * (k - 1)).toFixed(1)}px, ${tope((H * 0.52 - p.y) * k, H / 2 * (k - 1)).toFixed(1)}px) scale(${k})`;
    camara = $('toma').animate([
      { transform: 'none', offset: 0, easing: 'cubic-bezier(.6,0,.3,1)' }, { transform: a(lex), offset: 0.2, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: a(medio, z * 0.86), offset: 0.45, easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: a(ale), offset: 0.72, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'none', offset: 1 }], { duration: 5200 });
  }
  /** Un golpe de luz cálida que tapa el corte entre dos planos. A mitad, cuando no se ve nada, hace lo que se le pida */
  function destello(antes, luego) {
    const d = $('destello'); if (!d.animate) { luego(); return; }
    d.animate([{ opacity: 0, transform: 'scale(.35)' }, { opacity: 1, transform: 'none' }], { duration: antes, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = () => { luego(); d.getAnimations().forEach((a) => a.cancel()); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, easing: 'cubic-bezier(.2,.6,.3,1)' }); };
  }
  /** De la portada al primer capítulo se entra por la ventana de Ale */
  function entrar(e, id) {
    const destino = document.getElementById(id); if (quieto || !destino || !camino || !$('toma').animate) return;
    e.preventDefault(); const { W, H, ale } = camino; const z = 4.2;
    const zoom = $('toma').animate([{ transform: 'none' }, { transform: `translate(${((W / 2 - ale.x) * z).toFixed(1)}px, ${((H * 0.5 - ale.y - 8) * z).toFixed(1)}px) scale(${z})` }], { duration: 1150, easing: 'cubic-bezier(.6,0,.7,.6)', fill: 'forwards' });
    cuerpo.classList.add('entrando');
    setTimeout(() => destello(650, () => { zoom.cancel(); cuerpo.classList.remove('entrando'); history.pushState(null, '', `#${id}`); destino.scrollIntoView({ behavior: 'instant' }); destino.tabIndex = -1; destino.focus({ preventScroll: true }); }), 500);
  }
  $('empezar').addEventListener('click', (e) => entrar(e, 'historia'));
  $('seguir').addEventListener('click', (e) => entrar(e, $('seguir').hash.slice(1)));

  /* ── Abrir ── */
  let relojes = [];
  function terminar(yaVisto) {
    relojes.forEach(clearTimeout); relojes = []; if (camara) { camara.cancel(); camara = null; }
    cuerpo.classList.remove('cerrado', 'abriendo', 'entrada'); cuerpo.classList.add('abierto');
    if (yaVisto) cuerpo.classList.add('ya');
    $('saltar-intro').hidden = true; copos.fuerza(1.5); montar();
    document.dispatchEvent(new Event('regalo-abierto'));
    if (!yaVisto) { $('titulo').tabIndex = -1; $('titulo').focus({ preventScroll: true }); }
  }
  $('abrir').onclick = () => {
    if ($('con-musica').checked) musica.poner();
    memoria.poner('abierto', 'true');
    if (quieto) { terminar(); return; }
    cuerpo.classList.add('abriendo'); $('saltar-intro').hidden = false; rodar();
    // Cuando la luz llega a la ventana de Ale, la ventana lo llena todo y al otro lado está el pueblo encendido
    relojes.push(setTimeout(() => { if (cuerpo.classList.contains('abriendo')) destello(620, () => { if (cuerpo.classList.contains('abriendo')) terminar(); }); }, 3750));
  };
  $('saltar-intro').onclick = () => terminar();

  /* Al volver, saluda según la hora y la fecha */
  function saludar() {
    const hoy = new Date(); const mes = hoy.getMonth(); const dia = hoy.getDate(); const hora = hoy.getHours();
    if (memoria.leer('abierto') !== 'true' && !memoria.lista('logros').includes('logro-inicio')) return;
    const n = Math.floor(hoy / 864e5) % TEXTOS.mensajitos.length;
    $('hola').dataset.puesto = '1'; $('hola').textContent = hora >= 6 && hora < 13 ? 'Bon die, miniña.' : hora >= 13 && hora < 21 ? 'Anda, si has vuelto.' : 'Bona niT, petitona.';
    let hola = '';
    if (mes === 11 && dia === 24) hola = 'Esta noche es Nochebuena, neni. ';
    else if (mes === 11 && dia === 25) hola = 'Feliz Navidad, miniña. ';
    else if (mes === 0 && dia === 1) hola = 'Feliz año, neni. ';
    else if (mes === 0 && dia === 6) hola = 'Que se porten bien los Reyes contigo. ';
    else if (mes === 5 && dia === 14) hola = 'Felicidades, neni. ';
    else if (mes > 2 && mes < 10) hola = 'Ya sé que no es Navidad. Me da igual. ';
    const dado = (memoria.leer('abrazo') || '').split('-');
    if (dado.length === 3) hola = `Desde el ${R.fecha(dado.reverse().join('/'))} esta guirnalda no se apaga. `;
    $('saludo').textContent = hola + TEXTOS.mensajitos[n];
    $('empezar').textContent = 'Verlo desde el principio';
    const ultimo = mudar(memoria.leer('ultimo') || ''); const cap = ultimo && document.getElementById(ultimo);
    if (cap && cap.dataset.cap && ultimo !== 'historia') { $('seguir').hidden = false; $('seguir').href = `#${ultimo}`; }
  }
  saludar(); if ($('hola').dataset.puesto) porLetras($('hola')); R.alCambiarDia(saludar);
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
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* enlace mal escrito */ }
    const destino = id && (document.getElementById(id) || document.getElementById(mudar(id)));
    if (!cuerpo.classList.contains('cerrado') || !destino || !destino.closest('main')) return;
    terminar(true); let tocado = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, () => { tocado = true; }, { once: true, passive: true }));
    const ir = () => { if (!tocado) destino.scrollIntoView({ behavior: 'instant' }); };
    requestAnimationFrame(ir); // y otra vez cuando llegan las letras, que mueven el texto de encima
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(ir));
    if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(ir), { once: true });
  }
  porEnlace(); addEventListener('hashchange', porEnlace);

  /* ── Música de fondo: YouTube, y solo si ella la pone ── */
  const VIDEO = 'PsVZ4atk9D4'; /* «Como Hermanos», FUNZO y Baby Loud */ let yt = null; let pedida = false;
  const nota = (t) => { $('rep-nota').textContent = t; };
  function crear() {
    if (yt || !window.YT || !window.YT.Player) return;
    const playerVars = { autoplay: 1, controls: 1, playsinline: 1, loop: 1, playlist: VIDEO, rel: 0 };
    if (location.protocol.startsWith('http')) playerVars.origin = location.origin;
    yt = new YT.Player('yt-player', {
      width: 200, height: 200, videoId: VIDEO, playerVars,
      events: {
        onReady(e) { e.target.setVolume(+$('rep-vol').value); e.target.playVideo(); setTimeout(() => { if (yt && yt.getPlayerState && yt.getPlayerState() !== 1) nota('Toca el vídeo una vez para que empiece.'); }, 2500); },
        onStateChange(e) { const suena = e.data === 1; $('rep-play').textContent = suena ? 'Pausar' : 'Seguir'; cuerpo.classList.toggle('suena', suena); if (suena) nota(''); $('ind-musica').textContent = suena ? 'Parar la música' : 'Poner música'; document.dispatchEvent(new CustomEvent('musica', { detail: suena })); },
        onError() { nota('YouTube no ha querido. La playlist sigue en «Nuestra música».'); },
      },
    });
  }
  const musica = {
    poner() {
      $('reproductor').hidden = false; cuerpo.classList.add('con-rep');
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
  R.volumen = (v) => { ['rep-vol', 'plato-vol'].forEach((k) => { $(k).value = v; }); if (yt && yt.setVolume) yt.setVolume(+v); };
  ['rep-vol', 'plato-vol'].forEach((k) => { $(k).oninput = (e) => R.volumen(e.target.value); }); $('plato-vol').value = $('rep-vol').value;
  $('rep-cerrar').onclick = () => { if (yt && yt.pauseVideo) yt.pauseVideo(); $('reproductor').hidden = true; cuerpo.classList.remove('suena', 'con-rep'); };

  /* ── Cable de capítulos ── */
  const caps = $$('[data-cap]'); const enlaces = $$('#hilo ol a'); const vistos = new Set(memoria.lista('capitulos').map(mudar));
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

  /* ── Índice ── */
  const CLAVE = 'regaloAle.'; const mias = () => { try { return Object.keys(localStorage).filter((k) => k.startsWith(CLAVE)); } catch { return []; } };
  function tusCosas() {
    const hay = []; const di = (n, uno, varios) => { if (n) hay.push(`${n} ${n === 1 ? uno : varios}`); };
    di(memoria.lista('deseos2027').filter(Boolean).length + (memoria.leer('deseo') ? 1 : 0), 'deseo', 'deseos');
    di(memoria.leer('notaCapsula') ? 1 : 0, 'nota en la cápsula'); di(memoria.lista('cartasFavoritas').length, 'carta guardada', 'cartas guardadas');
    di(memoria.lista('valesUsados').length, 'vale canjeado', 'vales canjeados'); di(memoria.lista('promesasGuardadas').length, 'promesa encendida', 'promesas encendidas'); di(parseInt(memoria.leer('contadorAbrazos'), 10) || 0, 'abrazo recibido', 'abrazos recibidos');
    $('cosas-txt').textContent = `${hay.length ? `Aquí tienes ${hay.join(', ').replace(/, ([^,]*)$/, ' y $1')}. ` : ''}Lo que escribes se queda en este navegador y nadie más lo ve. Si cambias de móvil, llévate una copia.`;
    copo();
  }
  // El copo que diseñó en el taller también es cosa suya
  function copo() {
    let c = null; try { c = JSON.parse(memoria.leer('copo') || 'null'); } catch { /* ilegible */ }
    const lz = $('copo-lienzo'); lz.hidden = !(c && c.brazos); if (!lz.hidden) R.dibujarCopo(lz.getContext('2d'), lz.width, c);
  }
  $('copia-bajar').onclick = () => {
    const datos = {}; mias().forEach((k) => { datos[k] = localStorage.getItem(k); });
    bajar(JSON.stringify({ regalo: 'Seis inviernos', datos }, null, 1), 'mis-cosas-del-regalo.json', 'application/json'); $('copia-nota').textContent = 'Descargada. Guárdala donde no la borres sin querer.';
  };
  $('copia-subir').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const { datos } = JSON.parse(await f.text()); const buenas = Object.entries(datos).filter(([k, v]) => k.startsWith(CLAVE) && typeof v === 'string');
      if (!buenas.length) throw new Error('vacía');
      buenas.forEach(([k, v]) => localStorage.setItem(k, v)); location.reload();
    } catch { $('copia-nota').textContent = 'Ese archivo no es una copia del regalo. Busca «mis-cosas-del-regalo.json».'; }
    e.target.value = '';
  };
  $('abrir-indice').onclick = () => { tusCosas(); abrir($('indice')); };
  $$('#indice-caps a').forEach((a) => a.addEventListener('click', () => $('indice').close()));
  $$('[data-ir]').forEach((b) => { b.onclick = () => { $('indice').close(); abrir($(`s-${b.dataset.ir}`)); }; });
  $('volver').onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); };
})();
