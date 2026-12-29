'use strict';
/* Los dos cuartos y todo lo que se abre desde ellos: mapa, corcho, partida, llamada, examen, archivo y maleta. */
(() => {
  const { $, $$, el, quieto, memoria, abrir, bajar, chat, aviso, IMAGINADAS, ver, deFoto, baraja } = R;
  const cuarto = $('cuarto'); const cielo = $('constelacion'); const txt = $('cuarto-txt');
  const decir = (t) => { txt.textContent = t; };
  /** Avisa cuando un diálogo se abre o se cierra */
  const alAbrir = (d, fn) => new MutationObserver(() => fn(d.open)).observe(d, { attributes: true, attributeFilter: ['open'] });

  /* ── La pared ── */
  const intro = txt.textContent;
  function pared(quitada) {
    cuarto.classList.toggle('sin-pared', quitada); $('pared-btn').setAttribute('aria-pressed', String(quitada));
    $('pared-btn').textContent = quitada ? 'Volver a ponerla' : 'Quitar la pared'; $$('.punto-pared').forEach((p) => { p.hidden = quitada; });
    decir(quitada ? 'Mucho mejor. Un sofá, dos tazas y ninguna excusa para no echar otra partida.' : intro);
    if (quitada) { const p = $('paneo'); p.scrollTo({ left: (p.scrollWidth - p.clientWidth) / 2, behavior: quieto ? 'auto' : 'smooth' }); }
  }
  $('pared-btn').onclick = () => { luz(true); pared(!cuarto.classList.contains('sin-pared')); };

  /* ── La lámpara y las estrellas ── */
  const E = TEXTOS.estrellas;
  cielo.innerHTML = `<svg viewBox="0 0 100 62" preserveAspectRatio="none"><polyline points="${E.map((e) => `${e[1]},${e[2]}`).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`;
  E.forEach(([t, x, y, frase]) => cielo.append(el('button', { type: 'button', class: 'estrella', style: `left:${x}%;top:${y / 0.62}%`, onclick: () => decir(`${t}. ${frase}`) }, el('i', { 'aria-hidden': 'true' }), el('span', {}, t))));
  function luz(encendida) {
    cuarto.classList.toggle('a-oscuras', !encendida); cielo.setAttribute('aria-hidden', String(encendida)); cielo.inert = encendida;
    $$('.punto, .maduixa', cuarto).forEach((b) => { if (b.dataset.cosa !== 'lampara') b.inert = !encendida; });
  }
  cielo.inert = true;

  /* ── Lo que hace cada cosa ── */
  let maullido = 0;
  const cosas = {
    ventana: () => abrir($('s-mapa')), fotos: () => abrir($('s-fotos')), tele: () => abrir($('s-partida')), llamada: () => abrir($('s-llamada')),
    dicc: () => abrir($('s-examen')), cajon: () => abrir($('s-archivo')), maleta: () => abrir($('s-maleta')), pared: () => pared(true),
    toca: () => decir(R.musica.alternar()),
    gato: () => { const G = TEXTOS.gato; const n = maullido++; decir(n > 0 && n % 4 === 3 ? G.dato : `${G.dice[n % G.dice.length]}.`.replace('….', '…')); if (!quieto) cuarto.querySelector('.o-gato').animate([{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 260 }); },
    lampara: () => { const apagar = !cuarto.classList.contains('a-oscuras'); luz(!apagar); decir(apagar ? 'Aunque se apague la luz, aquí sigo. Cada estrella es algo nuestro.' : 'Luz. Ya puedes volver a cotillear.'); },
  };
  $$('[data-cosa]').forEach((b) => { b.onclick = () => { if (b.closest('#objetos') && b.dataset.cosa !== 'lampara') luz(true); cosas[b.dataset.cosa](); if (b.closest('#objetos') && ['gato', 'lampara', 'toca'].includes(b.dataset.cosa)) $('paneo').scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); }; });
  // Al pasar por encima (o enfocar) se ilumina el dibujo, no un recuadro
  const DIB = { ventana: 'o-ventana', fotos: 'o-fotos', tele: 'o-tele', gato: 'o-gato', llamada: 'o-llamada', dicc: 'o-dicc', lampara: 'o-lamp', cajon: 'o-cajon', toca: 'o-toca', maleta: 'o-maleta', pared: 'pared' };
  $$('.punto', cuarto).forEach((b) => { const g = cuarto.querySelector(`svg .${DIB[b.dataset.cosa]}`); if (!g) return; ['mouseenter', 'focus'].forEach((e) => b.addEventListener(e, () => g.classList.add('aqui'))); ['mouseleave', 'blur'].forEach((e) => b.addEventListener(e, () => g.classList.remove('aqui'))); });
  // En el móvil la escena se arrastra: se empieza enseñando la pared, que es la gracia
  R.alVer($('paneo'), () => { const p = $('paneo'); p.scrollLeft = (p.scrollWidth - p.clientWidth) / 2; });

  /* ── La ventana: el mapa ── */
  const M = MAPA; const [ax, ay] = M.caceres; const [lx, ly] = M.catC; const cx = (ax + lx) / 2; const cy = Math.min(ay, ly) - 120;
  const en = (t) => [(1 - t) ** 2 * lx + 2 * t * (1 - t) * cx + t * t * ax, (1 - t) ** 2 * ly + 2 * t * (1 - t) * cy + t * t * ay];
  const D = TEXTOS.distancia;
  const focos = D.map((_, i) => { const [x, y] = en((i + 1) / (D.length + 1)); return `<g class="mb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="halo" r="46" cy="12" fill="url(#brillo)"/><path class="casq" d="M-5-3H5V8H-5z"/><path class="vid" d="M0 32C-12 22-11 8 0 8S12 22 0 32z"/></g>`; }).join('');
  $('mapa').innerHTML = `<svg viewBox="-10 -20 1030 800" role="img" aria-label="Mapa de la península: Cáceres, al oeste, y Cataluña, al nordeste, unidas por un cable de luces"><path class="pt" d="${M.portugal}"/><path class="es" d="${M.espana}"/><path class="in" d="${M.inner}"/><path class="reg r-ext" d="${M.ext}"/><path class="reg r-cat" d="${M.cat}"/><path class="cable" d="M${lx} ${ly}Q${cx} ${cy} ${ax} ${ay}"/>${focos}<g class="sitio-m"><circle cx="${ax}" cy="${ay}" r="9"/><text x="${ax - 4}" y="${ay + 52}" text-anchor="middle">Cáceres</text></g><g class="sitio-m"><circle cx="${lx}" cy="${ly}" r="9"/><text x="${lx + 6}" y="${ly + 54}" text-anchor="middle">Cataluña</text></g></svg>`;
  let k = 0;
  $('mandar-luz').onclick = () => {
    if (k >= D.length) { $('s-mapa').close(); return; }
    $$('.mb', $('mapa'))[k].classList.add('si'); $('luces-lista').append(el('li', {}, D[k])); k++;
    $('mandar-luz').textContent = ['', 'Encender la siguiente', 'Otra más', 'Otra', 'La última'][k] || 'Volver a los cuartos';
    if (k === D.length) $('mapa').classList.add('unido');
  };

  /* ── El corcho: las cuatro ilustraciones, y se dice que lo son ── */
  const polas = TEXTOS.polaroids.map(([a, t]) => ({ f: IMAGINADAS.find((x) => x.archivo === a), t })).filter((p) => p.f);
  $('polas').append(...polas.map((p, i) => el('li', { style: `--r:${[-2, 1.4, -1, 2][i]}deg` }, el('button', { type: 'button', 'aria-label': `Ver en grande la ilustración. ${p.t}`, onclick: () => ver(polas.map((x) => deFoto(x.f)), i) }, el('img', { src: p.f.web, alt: '', width: p.f.ancho, height: p.f.alto, loading: 'lazy', decoding: 'async' })), el('small', {}, 'Imaginada'))));

  /* ── La tele: penaltis. El portero es un coche, el balón es grande y Lex tiene excusas ── */
  const P = TEXTOS.partida; const lienzo = $('campo'); const c = lienzo.getContext('2d');
  let j = null; let bucle = 0; let hist = { ale: 0, lex: 0 };
  try { const h = JSON.parse(memoria.leer('partidas') || 'null'); if (h) hist = { ale: +h.ale || 0, lex: +h.lex || 0 }; } catch { /* ilegible: a cero */ }
  const pintarHist = () => { $('historico').textContent = hist.ale + hist.lex ? `Partidas ganadas en este dispositivo: Ale ${hist.ale}, Lex ${hist.lex}.` : ''; };
  const marcador = () => { $('marcador').textContent = `Ale ${j.ale}, Lex ${j.lex}`; $('chutar').textContent = j.fase === 'fin' ? 'Otra partida' : j.tiro === 5 ? 'Ver el resultado' : 'Chutar'; };
  function nueva() { j = { ale: 0, lex: 0, tiro: 0, fase: 'apunta', t: 0, portero: 450, x: 450, y: 440, r: 40, giro: 0 }; $('juego-txt').textContent = 'Yo soy el portero. La flecha va sola: tú decides cuándo.'; marcador(); }
  const PAL = { izq: 190, der: 710, arr: 120, sue: 330 };
  const caja = (...m) => (c.roundRect ? c.roundRect(...m) : c.rect(...m.slice(0, 4))); // Safari antiguo
  const elegir = (l) => l[Math.floor(Math.random() * l.length)];
  function chutar() {
    if (j.fase === 'vuela') return;
    if (j.fase === 'fin') { nueva(); return; }
    if (j.tiro === 5) { // resultado
      j.fase = 'fin'; const r = j.ale > j.lex ? 'gana' : j.ale < j.lex ? 'pierde' : 'empate';
      if (r === 'gana') hist.ale++; if (r === 'pierde') hist.lex++; memoria.poner('partidas', JSON.stringify(hist)); pintarHist();
      $('juego-txt').textContent = P.fin[r]; marcador(); return;
    }
    const mira = 450 + Math.sin(j.t * 1.9) * 264; j.fase = 'vuela'; j.v = 0; j.de = { x: 450, y: 440 }; j.a = { x: mira, y: 235 - Math.abs(Math.cos(j.t * 2.6)) * 55 };
    // Se tira tarde, a donde cree que vas, se queda corto y una de cada cuatro veces va al otro lado
    j.va = Math.max(260, Math.min(640, 450 + (mira - 450) * (Math.random() < 0.25 ? -0.5 : 0.1 + Math.random() * 0.72) + (Math.random() - 0.5) * 90)); $('chutar').disabled = true; j.salida = j.portero;
  }
  function llega() {
    const fuera = j.a.x < PAL.izq + 14 || j.a.x > PAL.der - 14; const para = !fuera && Math.abs(j.a.x - j.portero) < 70;
    j.tiro++; let t;
    if (fuera) t = P.fuera[(j.tiro) % 2]; else if (para) { j.lex++; t = elegir(P.parada); } else { t = P.gol[Math.min(j.ale, P.gol.length - 1)]; j.ale++; }
    j.ultimo = fuera ? 'fuera' : para ? 'para' : 'gol'; j.espera = 0.75; $('juego-txt').textContent = t; $('chutar').disabled = false; j.fase = 'pausa'; marcador();
  }
  function dibuja() {
    c.clearRect(0, 0, 900, 520); c.fillStyle = '#0f2138'; c.fillRect(0, 0, 900, 340); c.fillStyle = '#1d4a3c'; c.fillRect(0, 330, 900, 190);
    for (let i = 0; i < 34; i++) { c.fillStyle = i % 5 === 0 ? '#f6bd60' : '#5f7d98'; c.fillRect(i * 27 + (i * 13) % 9, 34 + (i * 37) % 62, 4, 4); }
    c.fillStyle = '#24563f'; for (let i = 0; i < 5; i++) c.fillRect(i * 200, 330, 100, 190);
    c.strokeStyle = '#d9e6ec'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 510); c.lineTo(150, 332); c.lineTo(750, 332); c.lineTo(840, 510); c.stroke();
    c.strokeStyle = 'rgba(217,230,236,.28)'; c.lineWidth = 1.5; for (let x = PAL.izq; x <= PAL.der; x += 26) { c.beginPath(); c.moveTo(x, PAL.arr); c.lineTo(x, PAL.sue); c.stroke(); } for (let y = PAL.arr; y <= PAL.sue; y += 26) { c.beginPath(); c.moveTo(PAL.izq, y); c.lineTo(PAL.der, y); c.stroke(); }
    c.strokeStyle = '#f3e9d8'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(PAL.izq, PAL.sue); c.lineTo(PAL.izq, PAL.arr); c.lineTo(PAL.der, PAL.arr); c.lineTo(PAL.der, PAL.sue); c.stroke();
    // portero
    c.save(); c.translate(j.portero, 300); const salto = j.fase === 'vuela' ? Math.sin(Math.min(1, j.v) * Math.PI * 0.6) * 62 : j.fase === 'pausa' && j.ultimo === 'para' ? 50 : 0; c.translate(0, -salto); if (j.fase === 'vuela') c.rotate((j.va - j.salida) / 1600);
    c.fillStyle = '#7a2a2e'; c.beginPath(); caja(-74, -26, 148, 38, 10); c.fill(); c.fillStyle = '#a8433f'; c.beginPath(); c.moveTo(-46, -26); c.lineTo(-28, -58); c.lineTo(30, -58); c.lineTo(52, -26); c.fill(); c.fillStyle = '#b9d3e0'; c.beginPath(); c.moveTo(-32, -29); c.lineTo(-20, -51); c.lineTo(24, -51); c.lineTo(38, -29); c.fill();
    c.fillStyle = '#14202c'; [-44, 44].forEach((x) => { c.beginPath(); c.arc(x, 14, 18, 0, 7); c.fill(); }); c.fillStyle = '#8fa3b3'; [-44, 44].forEach((x) => { c.beginPath(); c.arc(x, 14, 8, 0, 7); c.fill(); }); c.fillStyle = '#ffe3ad'; [-64, 64].forEach((x) => { c.beginPath(); c.arc(x, -12, 6, 0, 7); c.fill(); });
    c.fillStyle = '#c8403f'; c.beginPath(); c.moveTo(-24, -58); c.quadraticCurveTo(0, -100, 34, -78); c.quadraticCurveTo(14, -80, 24, -58); c.fill(); c.fillStyle = '#f3e9d8'; c.beginPath(); caja(-28, -64, 56, 11, 5); c.fill(); c.beginPath(); c.arc(35, -77, 7, 0, 7); c.fill(); c.restore();
    // flecha
    if (j.fase === 'apunta') { const m = Math.sin(j.t * 1.9); const alto = 60 + Math.abs(Math.cos(j.t * 2.6)) * 30; c.save(); c.translate(450, 388); c.rotate(Math.atan2(m * 264, 200)); c.strokeStyle = c.fillStyle = '#f6bd60'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -alto); c.stroke(); c.beginPath(); c.moveTo(0, -alto - 24); c.lineTo(16, -alto + 2); c.lineTo(-16, -alto + 2); c.fill(); c.restore(); }
    // balón
    c.save(); c.translate(j.x, j.y); c.rotate(j.giro); c.fillStyle = '#f3e9d8'; c.beginPath(); c.arc(0, 0, j.r, 0, 7); c.fill(); c.fillStyle = '#2b3d50'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const q = i ? j.r * 0.72 : 0; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, j.r * 0.21, 0, 7); c.fill(); } c.restore();
  }
  function paso(ahora) {
    const dt = Math.min(0.05, (ahora - (paso.antes || ahora)) / 1000); paso.antes = ahora;
    if (j.fase === 'apunta' || j.fase === 'fin') { j.t += dt; if (j.fase === 'apunta') j.portero = 450 + Math.sin(j.t * 1.1) * 60; }
    if (j.fase === 'vuela') { j.v += dt * 1.75; const v = Math.min(1, j.v); const s = 1 - (1 - v) ** 2; j.x = j.de.x + (j.a.x - j.de.x) * s; j.y = j.de.y + (j.a.y - j.de.y) * s - Math.sin(v * Math.PI) * 40; j.r = 40 - 17 * s; j.giro += dt * 9; j.portero = j.salida + (j.va - j.salida) * s; if (v === 1) llega(); }
    if (j.fase === 'pausa') { j.espera -= dt; if (j.ultimo === 'para') j.x += (j.portero - j.x) * 0.2; if (j.espera <= 0) { if (j.tiro < 5) { j.fase = 'apunta'; j.x = 450; j.y = 440; j.r = 40; } else j.fase = 'espera'; marcador(); } }
    dibuja(); bucle = requestAnimationFrame(paso);
  }
  $('chutar').onclick = () => { if (j.fase === 'pausa') { j.espera = 0; if (j.tiro < 5) return; } chutar(); };
  lienzo.onclick = () => $('chutar').disabled || $('chutar').click();
  lienzo.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat && !$('chutar').disabled) $('chutar').click(); } };
  nueva(); pintarHist();
  alAbrir($('s-partida'), (si) => { cancelAnimationFrame(bucle); paso.antes = 0; if (si) bucle = requestAnimationFrame(paso); });

  /* ── La llamada: solo es un dibujo, y el reloj cuenta desde que acabó 2020 ── */
  const L = TEXTOS.llamada; const inicio = new Date(2021, 0, 1); let tic = 0; let colgadas = 0;
  function reloj() {
    const h = new Date(); let a = h.getFullYear() - 2021; const base = new Date(2021 + a, 0, 1); if (base < inicio) a = 0;
    const s = Math.floor((h - base) / 1000); const dos = (n) => String(n).padStart(2, '0');
    $('contador').textContent = `${a} años, ${Math.floor(s / 86400)} días y ${dos(Math.floor(s / 3600) % 24)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
  }
  alAbrir($('s-llamada'), (si) => { clearInterval(tic); if (si) { reloj(); tic = setInterval(() => { reloj(); if (!quieto && Math.random() < 0.5) { const q = $(Math.random() < 0.5 ? 'ds-a' : 'ds-l'); q.classList.add('habla'); setTimeout(() => q.classList.remove('habla'), 700); } }, 1000); } });
  const boton = (id, frases, on, off) => { $(id).onclick = () => { const si = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', String(si)); $(id).textContent = si ? on : off; $('ds-txt').textContent = frases[si ? 0 : 1]; }; };
  boton('ds-mic', L.silencio, 'Activar el micro', 'Silenciar'); boton('ds-pan', L.pantalla, 'Dejar de compartir', 'Compartir pantalla');
  $('ds-colgar').onclick = () => { if (colgadas < L.colgar.length) $('ds-txt').textContent = L.colgar[colgadas++]; else { colgadas = 0; $('ds-txt').textContent = ''; $('s-llamada').close(); decir('Has colgado tú. Que conste.'); } };
  $('ds-chat').append(...L.chat.map(([f, q, t], i) => el('li', {}, i && L.chat[i - 1][0] === f ? null : el('time', {}, R.fecha(f)), el('p', {}, el('b', {}, q === 'A' ? 'Ale' : 'Lex'), ` ${t}`))));

  /* ── Examen de C7 ── */
  const X = TEXTOS.examen; const hoja = $('examen'); let n = 0; let nota = 0;
  const foco = (x) => { x.tabIndex = -1; x.focus({ preventScroll: true }); $('s-examen').scrollTop = 0; };
  function pregunta() {
    const [q, ops, bien, porque] = X.preguntas[n];
    const titulo = el('p', { class: 'grande' }, q); const sale = el('div', { 'aria-live': 'polite' });
    const bs = ops.map((o, i) => el('button', { type: 'button', onclick: () => {
      bs.forEach((b, m) => { b.disabled = true; if (m === bien) b.classList.add('bien'); }); if (i === bien) nota++; else bs[i].classList.add('mal');
      const sig = el('button', { type: 'button', class: 'btn', onclick: () => { n++; if (n < X.preguntas.length) pregunta(); else resultado(); } }, n < X.preguntas.length - 1 ? 'Siguiente' : 'Ver la nota');
      sale.replaceChildren(el('p', { class: 'porque' }, `${i === bien ? 'Bien.' : 'No.'} ${porque}`), sig); sig.focus({ preventScroll: true }); sig.scrollIntoView({ block: 'nearest' });
    } }, o));
    hoja.replaceChildren(el('p', { class: 'nota' }, `Pregunta ${n + 1} de ${X.preguntas.length}`), titulo, el('div', { class: 'opciones' }, ...bs), sale); if (n) foco(titulo);
  }
  function resultado() {
    const T = X.preguntas.length; const titulo = el('h3', {}, nota === T ? 'Matrícula de honor' : nota >= 5 ? 'Aprobada, y con acento propio' : 'Aprobada por enchufe');
    let def = {}; try { def = JSON.parse(memoria.leer('diccionario') || '{}') || {}; } catch { /* ilegible */ }
    const guardado = el('p', { class: 'nota', 'aria-live': 'polite' });
    hoja.replaceChildren(titulo, el('p', {}, `${nota} de ${T}. ${nota >= 5 ? 'El 18 de enero de 2025 te diste el título tú sola:' : 'No pasa nada, el tribunal soy yo. Además, el título ya te lo habías dado tú:'}`),
      chat([['A', 'C7 en catalán tengo ya'], ['A', 'un premio deberían darme']]), el('p', {}, 'Pues toma.'),
      el('div', { class: 'fila' }, el('button', { type: 'button', class: 'btn', onclick: diploma }, 'Descargar mi diploma'), el('button', { type: 'button', class: 'enlace', onclick: () => { n = 0; nota = 0; pregunta(); foco(hoja.querySelector('.grande')); } }, 'Repetir el examen')),
      el('form', { class: 'mi-turno', onsubmit: (e) => { e.preventDefault(); const d = {}; X.palabras.forEach((p, i) => { const v = e.target.elements[i].value.trim(); if (v) d[p] = v; }); guardado.textContent = memoria.poner('diccionario', JSON.stringify(d)) ? 'Apuntado en este navegador. Mándame una foto y me lo estudio.' : 'Este navegador no me deja guardarlo. Mándame una foto igualmente.'; } },
        el('h3', {}, 'Ahora me toca a mí'), el('p', {}, 'Mis palabras pendientes. Escríbeme qué significa cada una, que yo de momento solo sé pronunciarlas mal.'),
        ...X.palabras.map((p, i) => el('div', {}, el('label', { for: `pal-${i}` }, p), el('input', { id: `pal-${i}`, maxlength: 120, autocomplete: 'off', value: def[p] || '' }))),
        el('button', { type: 'submit', class: 'btn-2' }, 'Guardar mis deberes'), guardado),
      el('div', { class: 'acento' }, el('h3', {}, 'Y sobre la T final'), el('p', {}, 'El asunto quedó cerrado el 24 de junio de 2026. O eso creía yo.'), chat(X.chat.map(([, q, t]) => [q, t])), el('p', {}, 'Ya sabes por qué está esa captura en el álbum. De nada, España.')));
    foco(titulo);
  }
  async function diploma() {
    const cv = el('canvas', { width: 1754, height: 1240 }); const x = cv.getContext('2d'); if (document.fonts) await Promise.all(['500 90px Ibarra', '600 90px Caveat', '400 30px Figtree'].map((f) => document.fonts.load(f).catch(() => 0)));
    x.fillStyle = '#f3e9d8'; x.fillRect(0, 0, 1754, 1240); x.strokeStyle = '#7a2a2e'; x.lineWidth = 14; x.strokeRect(54, 54, 1646, 1132); x.lineWidth = 3; x.strokeRect(80, 80, 1594, 1080);
    x.textAlign = 'center'; x.fillStyle = '#2a2320'; const t = (s, y, f, col) => { x.font = f; x.fillStyle = col || '#2a2320'; x.fillText(s, 877, y); };
    t('Diploma de catalán', 270, '500 110px Ibarra, serif', '#7a2a2e'); t('El tribunal, formado por Lex, certifica que', 380, '400 36px Figtree, sans-serif'); t('Alejandra', 545, '600 190px Caveat, cursive'); t('ha alcanzado el nivel C7, que no existe, pero se lo ha ganado.', 660, '400 40px Figtree, sans-serif');
    t(`Nota: ${nota} de ${X.preguntas.length}`, 760, '500 54px Ibarra, serif'); t('Especialidad: maduixa', 830, '500 54px Ibarra, serif'); t('Validez: ilimitada, salvo que vuelva a decir «escoba».', 910, '400 32px Figtree, sans-serif', '#5d4f45'); t('Lex', 1065, '600 100px Caveat, cursive', '#7a2a2e'); t('bona niT', 1125, '400 30px Figtree, sans-serif', '#5d4f45');
    cv.toBlob((b) => (b ? bajar(b, 'diploma-c7.png') : aviso('Este navegador no me deja crear la imagen.')));
  }
  pregunta();

  /* ── El cajón: cinco maduixes, cinco fichas. Nada obliga a encontrarlas ── */
  const vistas = new Set(memoria.lista('pistasTesoro').map(String)); const A = TEXTOS.archivo; const fichas = [];
  const modelo = document.querySelector('.maduixa'); const dos = modelo.cloneNode(true); dos.dataset.maduixa = '2'; dos.className = 'maduixa m-2'; document.querySelector('[data-momento=junio] header').append(dos);
  function ficha(i) {
    const id = String(i + 1); const [t, f, ch, fin, donde, cap] = A[i]; const ab = vistas.has(id);
    fichas[i].className = ab ? 'abierta' : '';
    fichas[i].replaceChildren(...(ab ? [el('p', { class: 'fi-f' }, R.fecha(f)), el('h3', {}, t), chat(ch), el('p', { class: 'fi-fin' }, fin)]
      : [el('h3', {}, `Ficha ${id}`), el('p', {}, `${donde}.`), el('div', { class: 'fila' }, el('button', { type: 'button', class: 'btn-2', onclick: () => hallar(id, true) }, 'Enséñamela ya'), el('button', { type: 'button', class: 'enlace', onclick: () => { $('s-archivo').close(); const m = document.querySelector(`[data-maduixa="${id}"]`); if (cap === 'universo') $('paneo').scrollLeft = 0; m.classList.add('llama'); setTimeout(() => m.classList.remove('llama'), 6000); requestAnimationFrame(() => m.scrollIntoView({ block: 'center', inline: 'center', behavior: quieto ? 'auto' : 'smooth' })); m.focus({ preventScroll: true }); } }, 'Llévame cerca'))]));
  }
  function hallar(id, dentro) {
    vistas.add(id); memoria.guardarLista('pistasTesoro', [...vistas]); $$(`[data-maduixa="${id}"]`).forEach((m) => m.classList.add('cogida')); ficha(+id - 1);
    if (!dentro) abrir($('s-archivo'));
    const f = fichas[+id - 1]; f.tabIndex = -1; f.focus({ preventScroll: true }); f.scrollIntoView({ block: 'nearest' });
  }
  A.forEach((_, i) => { fichas[i] = el('li', {}); $('fichas').append(fichas[i]); ficha(i); });
  $$('.maduixa').forEach((m) => { if (vistas.has(m.dataset.maduixa)) m.classList.add('cogida'); m.onclick = () => hallar(m.dataset.maduixa); });

  /* ── La maleta ── */
  const dentro = new Set(memoria.lista('maleta').map(Number).filter((i) => i >= 0 && i < TEXTOS.maleta.length)); const TOPE = 6;
  const cuantas = () => (dentro.size === TOPE ? 'Cerrada. He tenido que sentarme encima.' : dentro.size ? `Van ${dentro.size} de ${TOPE}.` : '');
  $('maleta-txt').textContent = cuantas();
  $('maleta-l').append(...TEXTOS.maleta.map(([t, frase], i) => {
    const b = el('button', { type: 'button', 'aria-pressed': String(dentro.has(i)), onclick: () => {
      if (dentro.has(i)) { dentro.delete(i); $('maleta-txt').textContent = `Fuera. ${cuantas()}`; } else if (dentro.size >= TOPE) { $('maleta-txt').textContent = 'No cabe nada más. Saca algo, y no me mires a mí.'; return; } else { dentro.add(i); $('maleta-txt').textContent = `${frase} ${cuantas()}`; }
      b.setAttribute('aria-pressed', String(dentro.has(i))); memoria.guardarLista('maleta', [...dentro]);
    } }, t); return el('li', {}, b);
  }));
})();
