'use strict';
/* Capítulo 6: el pueblo y lo que hay detrás de cada puerta. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir, abrir, FOTOS, porArchivo, baraja } = R;
  const copos = R.nieve($('nieve-pueblo'), { densidad: 9000, max: 120 });
  $$('[data-sitio]').forEach((b) => {
    const s = b.dataset.sitio;
    b.onclick = () => abrir($(`s-${s}`));
    if (b.classList.contains('punto')) ['pointerenter', 'focus', 'pointerleave', 'blur'].forEach((ev, i) => b.addEventListener(ev, () => $(`p-${s}`).classList.toggle('aqui', i < 2)));
  });
  const bola = baraja(TEXTOS.bola.length);
  $('agitar').onclick = () => {
    copos.agitar(); $('bola-txt').textContent = TEXTOS.bola[bola()];
    if (!quieto) $('escena-pueblo').animate([{ transform: 'none' }, { transform: 'rotate(-1.2deg) translateX(-8px)' }, { transform: 'rotate(1.1deg) translateX(8px)' }, { transform: 'rotate(-.6deg)' }, { transform: 'none' }], { duration: 620 });
  };

  /* ── Correos: cartas para cada momento ── */
  let favoritas = memoria.lista('cartasFavoritas').map(Number); let carta = -1;
  function pintarCartas() {
    $('cartas').replaceChildren(...TEXTOS.cartas.map(([t], i) => el('li', {}, el('button', { type: 'button', class: favoritas.includes(i) ? 'fav' : null, 'aria-pressed': String(carta === i), onclick: () => leer(i) }, t, favoritas.includes(i) ? el('small', {}, 'En tu casillero') : null))));
  }
  function leer(i) {
    carta = i; const [t, p] = TEXTOS.cartas[i];
    $('cc-t').textContent = t; $('cc-p').textContent = p; $('carta-corta').hidden = false;
    $('cc-fav').textContent = favoritas.includes(i) ? 'Sacarla de mi casillero' : 'Guardarla en mi casillero';
    pintarCartas(); $('carta-corta').focus(); $('carta-corta').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
  }
  $('cc-fav').onclick = () => {
    favoritas = favoritas.includes(carta) ? favoritas.filter((x) => x !== carta) : [...favoritas, carta];
    memoria.guardarLista('cartasFavoritas', favoritas); $('cc-fav').textContent = favoritas.includes(carta) ? 'Sacarla de mi casillero' : 'Guardarla en mi casillero'; pintarCartas();
  };
  pintarCartas();
  const msj = baraja(TEXTOS.mensajitos.length);
  $('mensajito').onclick = () => { $('mensajito-txt').textContent = TEXTOS.mensajitos[msj()]; $('mensajito').textContent = 'Otro'; };

  /* ── Cine ── */
  let peli = null; let esc = 0; let anda = false; let reloj = 0;
  function escena(n) {
    const E = peli.escenas; esc = (n + E.length) % E.length; const s = E[esc];
    if (s.arte) $('cuadro').innerHTML = ARTE.escenas[s.arte];
    else { const f = FOTOS[porArchivo(s.foto)]; $('cuadro').replaceChildren(el('img', { src: f.web, alt: R.alt(f), class: f.alto / f.ancho > 1.7 ? 'alta' : null, width: f.ancho, height: f.alto })); }
    $('cuadro').style.setProperty('--ms', `${peli.ms}ms`);
    $('subtitulo').textContent = s.texto; $('ci-num').textContent = `${esc + 1} de ${E.length}`;
    clearTimeout(reloj); if (anda) reloj = setTimeout(() => { if (esc < E.length - 1) escena(esc + 1); else andar(false); }, peli.ms);
  }
  function andar(si) {
    anda = si; $('cuadro').classList.toggle('anda', si); clearTimeout(reloj);
    const fin = peli && esc === peli.escenas.length - 1;
    $('ci-play').textContent = si ? 'Pausar' : fin ? 'Verla otra vez' : 'Seguir';
    if (si) escena(esc);
  }
  $$('[data-peli]').forEach((b) => { b.onclick = () => { peli = TEXTOS.peliculas[b.dataset.peli]; esc = 0; $('cartelera').hidden = true; $('pantalla').hidden = false; escena(0); andar(!quieto); $('ci-play').focus(); }; });
  $('ci-play').onclick = () => { if (!anda && esc === peli.escenas.length - 1) esc = 0; andar(!anda); };
  $('ci-ant').onclick = () => escena(esc - 1); $('ci-sig').onclick = () => escena(esc + 1);
  function salirCine() { clearTimeout(reloj); anda = false; $('pantalla').hidden = true; $('cartelera').hidden = false; }
  $('ci-salir').onclick = () => { salirCine(); $('cartelera').firstChild.focus(); };
  $('s-cine').addEventListener('close', salirCine);
  $('s-cine').addEventListener('keydown', (e) => { if (!peli || $('pantalla').hidden) return; if (e.key === 'ArrowLeft') escena(esc - 1); if (e.key === 'ArrowRight') escena(esc + 1); });

  /* ── Doce ventanas ── */
  const abiertas = new Set();
  $('doce').append(...TEXTOS.ventanas.map(([t, p], i) => el('button', { type: 'button', 'aria-label': `Ventana ${i + 1}`, onclick: (e) => {
    const b = e.currentTarget; abiertas.add(i); b.classList.add('abierta'); $$('#doce button').forEach((x) => x.classList.toggle('esta', x === b));
    $('doce-txt').replaceChildren(el('h3', {}, t), el('p', {}, p)); if (i === 8) $('doce-txt').append(el('a', { class: 'btn-2', href: 'https://open.spotify.com/playlist/2tiBGuddUG7QdufzGYtGxS', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir la playlist'));
    $('doce-num').textContent = abiertas.size === 12 ? 'Las doce encendidas. Ahora sí parece una casa.' : `Llevas ${abiertas.size} de 12.`;
    $('doce-txt').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
  } }, el('span', { class: 'hoja', 'aria-hidden': 'true' }), el('span', { class: 'num' }, String(i + 1)))));

  /* ── Árbol ── */
  const adornos = [[50, 24, '#f6bd60'], [38, 40, '#a8433f'], [61, 44, '#5a90b0'], [33, 62, '#ffe3ad'], [54, 66, '#a8433f'], [69, 76, '#f6bd60']]; const vistos = new Set();
  $('arbol-d').innerHTML = '<svg viewBox="0 0 300 360" aria-hidden="true"><path d="M136 320h28v36h-28z" fill="#4c2f1e"/><path d="M30 326Q100 300 150 180q50 120 120 146-120 26-240 0z" fill="#234a38"/><path d="M50 256Q110 232 150 118q40 114 100 138-100 24-200 0z" fill="#2a5742"/><path d="M72 184Q120 164 150 66q30 98 78 118-78 20-156 0z" fill="#31644c"/><path d="M94 118q36-14 56-78 20 64 56 78-56 16-112 0z" fill="#3a7257"/><path class="punta" d="M150 8l7 17 18 1-14 12 4 18-15-10-15 10 4-18-14-12 18-1z"/></svg>';
  $('arbol-d').append(...adornos.map(([x, y, c], i) => el('button', { type: 'button', class: 'adorno', style: `left:${x}%;top:${y}%;--c:${c}`, 'aria-label': `Adorno ${i + 1}`, onclick: (e) => {
    vistos.add(i); e.currentTarget.classList.add('visto'); const fin = vistos.size === 6 && !$('arbol-d').classList.contains('lleno');
    $('arbol-txt').textContent = TEXTOS.arbol[i]; if (fin) { $('arbol-d').classList.add('lleno'); $('arbol-txt').textContent = `${TEXTOS.arbol[i]} ${TEXTOS.arbolFinal}`; }
  } })));

  /* ── Test de amistad ── */
  let q = 0; let aciertos = 0;
  const Q = TEXTOS.quiz; const mesa = $('quiz');
  const notas = [[10, 'Pleno. Oficialmente sabes de nosotros más que yo.'], [7, 'Muy bien. Las que has fallado las repasamos en una llamada de «solo cinco minutos».'], [4, 'Aprobada con cariño del profesor.'], [0, 'Te invito a otro café y lo repites. Aquí nadie suspende.']];
  function pregunta() {
    const [t, ops, ok, exp] = Q[q]; const res = el('div', { 'aria-live': 'polite' });
    const lista = el('div', { class: 'opciones' }, ...ops.map((o, i) => el('button', { type: 'button', onclick: (e) => {
      const bien = i === ok; if (bien) aciertos++;
      $$('button', lista).forEach((b, n) => { b.disabled = true; if (n === ok) b.classList.add('bien'); }); if (!bien) e.currentTarget.classList.add('mal');
      const sig = el('button', { type: 'button', class: 'btn', onclick: () => { q++; if (q < Q.length) pregunta(); else resultado(); } }, q < Q.length - 1 ? 'Siguiente' : 'Pedir la cuenta');
      res.append(el('p', {}, el('b', {}, bien ? 'Eso es. ' : `Casi. Era «${ops[ok]}». `), exp), sig); sig.focus();
    } }, o)));
    mesa.replaceChildren(el('p', { class: 'nota' }, `Pregunta ${q + 1} de ${Q.length}`), el('h3', { tabindex: '-1' }, t), lista, res); if (q) mesa.querySelector('h3').focus();
  }
  function resultado() {
    descubrir('logro-quiz');
    mesa.replaceChildren(el('p', { class: 'cifra' }, `${aciertos} de ${Q.length}`), el('p', { class: 'grande', tabindex: '-1' }, notas.find((n) => aciertos >= n[0])[1]), el('button', { type: 'button', class: 'btn-2', onclick: portadaQuiz }, 'Otra ronda')); mesa.querySelector('.grande').focus();
  }
  function portadaQuiz() { q = 0; aciertos = 0; mesa.replaceChildren(el('p', { class: 'grande' }, 'Siéntate, que invito yo. Diez preguntas sobre nosotros. Tranquila, que llevas seis años estudiando.'), el('button', { type: 'button', class: 'btn', onclick: pregunta }, 'Empezar el test')); }
  portadaQuiz();

  /* ── Recreativos ── */
  const PR = TEXTOS.ruleta; const col = ['#a8433f', '#f3e9d8', '#24414d', '#f6bd60']; let giro = 0; const premio = baraja(PR.length);
  $('ruleta-svg').innerHTML = PR.map(([t], i) => { const a = (i * 45 - 22.5) * Math.PI / 180; const b = (i * 45 + 22.5) * Math.PI / 180; return `<path d="M0 0L${100 * Math.sin(a)} ${-100 * Math.cos(a)}A100 100 0 0 1 ${100 * Math.sin(b)} ${-100 * Math.cos(b)}z" fill="${col[i % 4]}"/><text transform="rotate(${i * 45}) translate(0 -66)" text-anchor="middle" fill="${i % 2 ? '#2a2320' : '#fff'}">${t}</text>`; }).join('') + '<circle r="14" fill="#2a2320"/><circle r="5" fill="#f6bd60"/>';
  $('girar').onclick = () => {
    const i = premio(); const obj = 360 * 4 - i * 45; giro += obj - (((giro % 360) + 360) % 360); $('girar').disabled = true; $('ruleta-txt').textContent = '';
    $('ruleta-svg').style.transform = `rotate(${giro}deg)`;
    setTimeout(() => { $('girar').disabled = false; $('girar').textContent = 'Girar otra vez'; $('ruleta-txt').replaceChildren(el('b', {}, `${PR[i][0]}. `), PR[i][1]); }, quieto ? 0 : 2700);
  };
  const claves = ['estrella', 'maleta', 'llamadas', 'rocket', 'mapa', 'discord']; const anec = baraja(TEXTOS.maquina.length); const rod = [...$('rodillos').children];
  const poner = (r, k) => { r.innerHTML = ARTE.piezas[k]; }; rod.forEach((r, i) => poner(r, claves[i]));
  $('palanca').onclick = () => {
    const premioGordo = Math.random() < 0.18; const uno = claves[Math.floor(Math.random() * 6)];
    let fin = [0, 1, 2].map(() => (premioGordo ? uno : claves[Math.floor(Math.random() * 6)])); if (!premioGordo && new Set(fin).size === 1) fin[2] = claves[(claves.indexOf(fin[2]) + 1) % 6];
    $('palanca').disabled = true; $('maquina-txt').textContent = '';
    const acabar = () => { fin.forEach((k, i) => poner(rod[i], k)); $('palanca').disabled = false; $('maquina-txt').textContent = premioGordo ? TEXTOS.maquinaPremio : TEXTOS.maquina[anec()]; };
    if (quieto) { acabar(); return; }
    let v = 0; const t = setInterval(() => { rod.forEach((r, i) => { if (v < 6 + i * 5) poner(r, claves[(v + i * 2) % 6]); else poner(r, fin[i]); }); if (++v > 17) { clearInterval(t); acabar(); } }, 85);
  };

  /* ── Taller de copos (misma forma de guardar que antes) ── */
  const lz = $('copo-lienzo'); const cx = lz.getContext('2d'); const br = $('copo-brazos'); const de = $('copo-detalle'); const co = $('copo-color');
  try { const g = JSON.parse(memoria.leer('copo') || 'null'); if (g) { br.value = g.brazos; co.value = g.color; de.value = g.detalles; $('copo-nota').textContent = 'Este es el último que guardaste.'; } } catch { /* diseño ilegible: se empieza de nuevo */ }
  function copo() {
    const n = +br.value; const det = +de.value; const r = 235; cx.clearRect(0, 0, 600, 600); cx.save(); cx.translate(300, 300); cx.strokeStyle = cx.fillStyle = co.value; cx.lineWidth = 4; cx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      cx.save(); cx.rotate(i * Math.PI * 2 / n); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -r);
      for (let j = 1; j <= det; j++) { const y = -r * (0.24 + j * 0.12); const l = 24 + (det - j) * 6; cx.moveTo(-l, y - l * 0.72); cx.lineTo(0, y); cx.lineTo(l, y - l * 0.72); }
      cx.stroke(); cx.beginPath(); cx.arc(0, -r, 5 + det, 0, 6.3); cx.fill(); cx.restore();
    }
    cx.beginPath(); cx.arc(0, 0, 11, 0, 6.3); cx.fill(); cx.restore();
  }
  [br, de, co].forEach((x) => x.addEventListener('input', copo)); copo();
  $('copo-guardar').onclick = () => { $('copo-nota').textContent = memoria.poner('copo', JSON.stringify({ brazos: +br.value, color: co.value, detalles: +de.value })) ? 'Guardado en este navegador.' : 'Este navegador no deja guardar, pero puedes descargarlo.'; };
  $('copo-bajar').onclick = () => lz.toBlob((b) => { if (!b) { $('copo-nota').textContent = 'No se ha podido crear la imagen en este navegador.'; return; } const u = URL.createObjectURL(b); el('a', { href: u, download: 'copo-de-ale.png' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000); $('copo-nota').textContent = 'Ya tienes tu copo en PNG.'; });

  /* ── Mirador ── */
  let abz = parseInt(memoria.leer('contadorAbrazos'), 10) || 0;
  const cuantos = () => { $('abrazo-num').textContent = abz ? `Llevas ${abz} ${abz === 1 ? 'abrazo recibido' : 'abrazos recibidos'}. El de verdad llegará, con seis años de retraso y todo incluido.` : ''; }; cuantos();
  $('abrazar').onclick = () => { const e = $('abrazo-esc'); e.classList.remove('juntos'); void e.offsetWidth; e.classList.add('juntos'); $('abrazo-txt').textContent = TEXTOS.abrazos[abz % TEXTOS.abrazos.length]; abz++; memoria.poner('contadorAbrazos', String(abz)); $('abrazar').textContent = 'Otro'; cuantos(); };

  /* ── Relato ── */
  function paso(id, foco) {
    const n = TEXTOS.relato[id]; const c = $('relato');
    c.replaceChildren(el('p', { class: 'grande', tabindex: '-1' }, n.texto), ...(n.final ? [el('p', {}, TEXTOS.relatoFin)] : []), el('div', { class: 'opciones' }, ...(n.final ? [['Volver a la primera esquina', 'inicio']] : n.opciones).map(([t, a]) => el('button', { type: 'button', onclick: () => paso(a, true) }, t))));
    if (foco) c.firstChild.focus();
  }
  $('s-calle').addEventListener('abierto', () => paso('inicio'));
})();
