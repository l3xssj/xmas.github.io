'use strict';
/* Portada: la cámara que sigue la luz, la música, el índice y el cable de capítulos. */
(() => {
  const { $, $$, el, quieto, memoria, mudar, bajar, abrir, nieve } = R;
  const cuerpo = document.body; const NS = 'http://www.w3.org/2000/svg';
  const copos = nieve($('nieve'), { densidad: 8200, max: 150 });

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
    camino = { W, H, ale, lex };
    const movil = W < 760 || W < H; const paso = movil ? 30 : 46;
    const cuenta = (a, b) => Math.max(3, Math.round(Math.hypot(a.x - b.x, a.y - b.y) / paso));
    // De tejado en tejado; en el móvil, rodeando la pantalla
    const izq = movil ? { x: -8, y: H * 0.37 } : de($('portada').querySelector('.ciguenas'));
    const der = movil ? { x: W + 8, y: H * 0.35 } : de($('portada').querySelector('.campanar'));
    const c = H * (movil ? 0.04 : 0.06);
    camino.medio = { x: (izq.x + der.x) / 2, y: (izq.y + der.y) / 2 + c / 2 };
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
  /* ── Abrir ── */
  let relojes = [];
  function terminar(yaVisto) {
    relojes.forEach(clearTimeout); relojes = []; if (camara) { camara.cancel(); camara = null; }
    cuerpo.classList.remove('cerrado', 'abriendo'); cuerpo.classList.add('abierto');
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
    relojes.push(setTimeout(() => terminar(), 5150));
  };
  $('saltar-intro').onclick = () => terminar();

  /* Al volver, saluda según la hora y la fecha */
  function saludar() {
    const hoy = new Date(); const mes = hoy.getMonth(); const dia = hoy.getDate(); const hora = hoy.getHours();
    if (memoria.leer('abierto') !== 'true' && !memoria.lista('logros').includes('logro-inicio')) return;
    const n = Math.floor(hoy / 864e5) % TEXTOS.mensajitos.length;
    $('hola').textContent = hora >= 6 && hora < 13 ? 'Bon die, miniña.' : hora >= 13 && hora < 21 ? 'Anda, si has vuelto.' : 'Bona niT, petitona.';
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
  saludar(); R.alCambiarDia(saludar);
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
        onStateChange(e) { const suena = e.data === 1; $('rep-play').textContent = suena ? 'Pausar' : 'Seguir'; cuerpo.classList.toggle('suena', suena); if (suena) nota(''); $('ind-musica').textContent = suena ? 'Parar la música' : 'Poner música'; },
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
  $('rep-vol').oninput = (e) => { if (yt && yt.setVolume) yt.setVolume(+e.target.value); };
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
  // El copo que diseñó en la versión anterior no se pierde
  function copo() {
    let c = null; try { c = JSON.parse(memoria.leer('copo') || 'null'); } catch { /* ilegible */ }
    const lz = $('copo-lienzo'); lz.hidden = !(c && c.brazos); if (lz.hidden) return;
    const cx = lz.getContext('2d'); const n = Math.min(12, Math.max(4, +c.brazos || 6)); const det = Math.min(5, Math.max(1, +c.detalles || 3)); const r = 235;
    cx.setTransform(0.5, 0, 0, 0.5, 0, 0); cx.clearRect(0, 0, 600, 600); cx.save(); cx.translate(300, 300); cx.strokeStyle = cx.fillStyle = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#dfe9f0'; cx.lineWidth = 4; cx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      cx.save(); cx.rotate(i * Math.PI * 2 / n); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -r);
      for (let j = 1; j <= det; j++) { const y = -r * (0.24 + j * 0.12); const l = 24 + (det - j) * 6; cx.moveTo(-l, y - l * 0.72); cx.lineTo(0, y); cx.lineTo(l, y - l * 0.72); }
      cx.stroke(); cx.beginPath(); cx.arc(0, -r, 5 + det, 0, 6.3); cx.fill(); cx.restore();
    }
    cx.beginPath(); cx.arc(0, 0, 11, 0, 6.3); cx.fill(); cx.restore();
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
