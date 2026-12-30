'use strict';
/* Lo que hay detrás de cada puerta del pueblo. */
(() => {
  const { $, $$, el, quieto, memoria, abrir, bajar, FOTOS, IMAGINADAS, porArchivo, baraja, descubrir } = R;
  const cerca = (n) => n.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });

  /* ── Correos: doce casilleros con todas las cartas y la ventanilla ── */
  function casillas() {
    $('casillas').replaceChildren(...R.buzon().map((c) => el('li', { class: `${c.lista ? '' : 'cerrada'}${c.fav ? ' fav' : ''}` }, el('button', { type: 'button', 'aria-label': `${c.t}. ${c.lista ? 'Abrir la carta' : c.estado}`, onclick: (e) => {
      if (!c.lista) { $('correos-txt').textContent = c.estado; return; }
      $('correos-txt').textContent = ''; const s = e.currentTarget.querySelector('.ca-sobre'); const ir = () => c.abrir();
      if (quieto || !s.animate) ir(); else { s.animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-3deg) scale(1.06)', offset: 0.6 }, { transform: 'translateY(-52%) scale(1.12)', opacity: 0.2 }], { duration: 380, easing: 'ease-in' }).onfinish = ir; }
    } }, el('span', { class: 'ca-hueco', 'aria-hidden': 'true' }, el('i', { class: 'ca-sobre' })), el('span', { class: 'ca-placa' }, c.t)))));
  }
  $('s-correos').addEventListener('abierto', casillas); $('s-carta').addEventListener('close', () => { if ($('s-correos').open) casillas(); });
  const msj = baraja(TEXTOS.mensajitos.length);
  $('mensajito').onclick = () => { const p = $('mensajito-txt'); p.textContent = TEXTOS.mensajitos[msj()]; $('mensajito').textContent = 'Otro'; if (!quieto) p.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-14px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 520, easing: 'steps(9)' }); };

  /* ── El cine: la película se rueda con el propio pueblo y con las casas de la portada ── */
  const nocturno = (extra) => { let e = ''; for (let i = 0; i < 80; i++) e += `<circle cx="${(Math.random() * 210).toFixed(1)}" cy="${(Math.random() ** 1.3 * 80).toFixed(1)}" r="${(0.1 + Math.random() ** 3 * 0.45).toFixed(2)}" opacity="${(0.4 + Math.random() * 0.6).toFixed(2)}"/>`; return `<svg class="plano-noche" viewBox="0 0 210 100" preserveAspectRatio="xMidYMin slice" fill="#eaf2f8">${e}</svg>${extra}`; };
  const cabana = (x, c) => `<g transform="translate(${x} 0)"><path d="M-62 330V262h124v68z" fill="${c}"/><path d="M-78 268L0 196l78 72-9 8-69-60-69 60z" fill="#eaf2f7"/><path d="M-46 262L0 220l46 42z" fill="${c}"/><path d="M-40 278h26v24h-26zM14 278h26v24H14z" fill="#ffd98f"/><path d="M-9 290H9v40H-9z" fill="#2a1c18"/></g>`;
  const orilla = (k) => { const s = document.querySelector(`.orilla-${k} svg`); return s ? s.outerHTML.replace(/ id="[^"]*"/g, '') : ''; };
  const hilo = (n) => { let s = ''; for (let i = 1; i <= n; i++) { const t = i / (n + 1); s += `<circle style="--i:${i}" cx="${(t * 1000).toFixed(1)}" cy="${(60 + 4 * t * (1 - t) * 190 + 12).toFixed(1)}" r="9"/>`; } return `<svg class="plano-hilo" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice"><path d="M0 60Q500 440 1000 60"/>${s}</svg>`; };
  const ROLLO = {
    ciudad: () => { const t = PUEBLO.todo(); PUEBLO.bombillas.length = marca[0]; PUEBLO.luces.length = marca[1]; PUEBLO.humos.length = marca[2]; return `<div class="plano-pueblo">${['lejos', 'medio', 'pueblo', 'cerca'].map((k) => `<div class="pp-${k}">${t[k]}</div>`).join('')}</div>`; },
    dos: () => nocturno(`<div class="plano-dos"><div>${orilla('ale')}<b>Cáceres</b></div><div>${orilla('lex')}<b>Cataluña</b></div></div>`),
    cable: () => nocturno(`<div class="plano-dos">${`<div>${orilla('ale')}</div><div>${orilla('lex')}</div>`}</div>${hilo(17)}`),
    cosas: () => nocturno(`<div class="plano-cosas">${['instagram', 'discord', 'fortnite', 'rocket'].map((k, i) => `<div style="--i:${i}">${ARTE.piezas[k]}</div>`).join('')}</div>`),
    cielo: () => nocturno(`<div class="plano-cielo"><i></i><i></i></div><svg class="plano-hilo" viewBox="0 0 1000 476" preserveAspectRatio="xMidYMax slice"><path d="M-300 480V380Q500 260 1300 380V480z" fill="#a9c0d2"/>${cabana(420, '#7a2a2e')}${cabana(590, '#24414d')}</svg>`),
  };
  let marca = [0, 0, 0];
  let peli = null; let esc = 0; let anda = false; let reloj = 0;
  function escena(n) {
    const E = peli.escenas; esc = (n + E.length) % E.length; const s = E[esc]; const c = $('cuadro');
    if (s.arte) { marca = [PUEBLO.bombillas.length, PUEBLO.luces.length, PUEBLO.humos.length]; c.innerHTML = ROLLO[s.arte](); } else {
      const f = FOTOS[porArchivo(s.foto)] || IMAGINADAS.find((x) => x.archivo === s.foto);
      c.replaceChildren(el('img', { src: f.web, alt: R.alt(f), class: f.alto / f.ancho > 1.7 ? 'alta' : null, width: f.ancho, height: f.alto }), f.tipo === 'imaginada' ? el('small', {}, 'Ilustración imaginada') : null);
    }
    c.style.setProperty('--ms', `${peli.ms}ms`); c.style.setProperty('--k', (c.clientHeight / 1010).toFixed(4)); $('subtitulo').textContent = s.texto; $('ci-num').textContent = `${esc + 1} de ${E.length}`;
    clearTimeout(reloj); if (anda) reloj = setTimeout(() => { if (esc < E.length - 1) escena(esc + 1); else andar(false); }, peli.ms);
  }
  function andar(si) {
    anda = si; $('cuadro').classList.toggle('anda', si); clearTimeout(reloj); const fin = peli && esc === peli.escenas.length - 1;
    $('ci-play').textContent = si ? 'Pausar' : fin ? 'Verla otra vez' : 'Seguir'; if (si) escena(esc);
  }
  const sala = $('s-cine');
  $$('[data-peli]').forEach((b) => { b.onclick = () => { peli = TEXTOS.peliculas[b.dataset.peli]; esc = 0; $('cartelera').hidden = true; $('pantalla').hidden = false; sala.classList.add('a-oscuras-cine'); escena(0); andar(!quieto); $('ci-play').focus({ preventScroll: true }); }; });
  $('ci-play').onclick = () => { if (!anda && esc === peli.escenas.length - 1) esc = 0; andar(!anda); };
  $('ci-ant').onclick = () => escena(esc - 1); $('ci-sig').onclick = () => escena(esc + 1);
  function salirCine() { clearTimeout(reloj); anda = false; $('pantalla').hidden = true; $('cartelera').hidden = false; $('cuadro').replaceChildren(); sala.classList.remove('a-oscuras-cine'); }
  $('ci-salir').onclick = () => { salirCine(); $('cartelera').querySelector('button').focus(); };
  sala.addEventListener('close', salirCine);
  sala.addEventListener('keydown', (e) => { if (!peli || $('pantalla').hidden) return; if (e.key === 'ArrowLeft') escena(esc - 1); if (e.key === 'ArrowRight') escena(esc + 1); });

  /* ── Las doce ventanas: las que abre se quedan abiertas ── */
  const abiertas = new Set(memoria.lista('ventanas').map(Number).filter((i) => i >= 0 && i < 12));
  const contarV = () => { $('doce-num').textContent = abiertas.size === 12 ? 'Las doce encendidas. Ahora sí parece una casa.' : abiertas.size ? `Llevas ${abiertas.size} de 12.` : ''; $('doce').classList.toggle('llena', abiertas.size === 12); };
  $('doce').append(...TEXTOS.ventanas.map(([t, p], i) => el('button', { type: 'button', class: abiertas.has(i) ? 'abierta' : null, 'aria-label': `Ventana ${i + 1}`, onclick: (e) => {
    const b = e.currentTarget; abiertas.add(i); memoria.guardarLista('ventanas', [...abiertas]); b.classList.add('abierta'); $$('#doce button').forEach((x) => x.classList.toggle('esta', x === b));
    $('doce-txt').replaceChildren(el('h3', {}, t), el('p', {}, p)); if (i === 8) $('doce-txt').append(el('a', { class: 'btn-2', href: 'https://open.spotify.com/playlist/2tiBGuddUG7QdufzGYtGxS', target: '_blank', rel: 'noopener noreferrer' }, 'Abrir la playlist'));
    contarV(); cerca($('doce-txt'));
  } }, el('span', { class: 'dv-luz', 'aria-hidden': 'true' }), el('span', { class: 'dv-hoja i', 'aria-hidden': 'true' }), el('span', { class: 'dv-hoja d', 'aria-hidden': 'true' }), el('span', { class: 'dv-num' }, String(i + 1))))); contarV();

  /* ── El árbol, de cerca ── */
  const ADORNOS = [[-104, -120], [66, -96], [-40, -230], [88, -238], [-66, -345], [30, -430]]; const tocados = new Set(); let conArbol = false;
  $('s-arbol').addEventListener('abierto', () => {
    if (conArbol) return; conArbol = true; const c = $('arbol-d'); c.innerHTML = PUEBLO.deCerca(); if (!$('pb-vidrio')) c.insertAdjacentHTML('beforeend', `<svg width="0" height="0" aria-hidden="true">${PUEBLO.defs}</svg>`);
    c.append(...ADORNOS.map(([a, y], i) => el('button', { type: 'button', class: 'adorno', style: `left:${((1765 + a - 1535) / 4.6).toFixed(2)}%;top:${((1070 + y - 370) / 7.9).toFixed(2)}%`, 'aria-label': `Adorno ${i + 1}`, onclick: (e) => {
      tocados.add(i); e.currentTarget.classList.add('visto'); $$('.adorno', c).forEach((x) => x.classList.toggle('esta', x === e.currentTarget)); const fin = tocados.size === 6 && !c.classList.contains('lleno');
      $('arbol-txt').textContent = TEXTOS.arbol[i]; if (fin) { c.classList.add('lleno'); $('arbol-fin').textContent = TEXTOS.arbolFinal; } cerca($('arbol-txt'));
    } })));
  });

  /* ── El café: diez preguntas y una taza que se va llenando ── */
  let q = 0; let aciertos = 0; const Q = TEXTOS.quiz; const mesa = $('quiz');
  const taza = () => $('taza').style.setProperty('--nivel', `${aciertos / Q.length * 100}%`);
  const notas = [[10, 'Pleno. Oficialmente sabes de nosotros más que yo.'], [7, 'Muy bien. Las que has fallado las repasamos en una llamada de «solo cinco minutos».'], [4, 'Aprobada con cariño del profesor.'], [0, 'Te invito a otro café y lo repites. Aquí nadie suspende.']];
  function pregunta() {
    const [t, ops, ok, exp] = Q[q]; const res = el('div', { 'aria-live': 'polite' });
    const lista = el('div', { class: 'opciones' }, ...ops.map((o, i) => el('button', { type: 'button', onclick: (e) => {
      const bien = i === ok; if (bien) { aciertos++; taza(); }
      $$('button', lista).forEach((b, n) => { b.disabled = true; if (n === ok) b.classList.add('bien'); }); if (!bien) e.currentTarget.classList.add('mal');
      const sig = el('button', { type: 'button', class: 'btn', onclick: () => { q++; if (q < Q.length) pregunta(); else resultado(); } }, q < Q.length - 1 ? 'Siguiente' : 'Pedir la cuenta');
      res.append(el('p', {}, el('b', {}, bien ? 'Eso es. ' : `Casi. Era «${ops[ok]}». `), exp), sig); sig.focus({ preventScroll: true }); cerca(sig);
    } }, o)));
    mesa.replaceChildren(el('p', { class: 'nota' }, `Pregunta ${q + 1} de ${Q.length}`), el('h3', { tabindex: '-1' }, t), lista, res); if (q) mesa.querySelector('h3').focus({ preventScroll: true });
  }
  function resultado() {
    descubrir('logro-quiz');
    mesa.replaceChildren(el('p', { class: 'cifra' }, `${aciertos} de ${Q.length}`), el('p', { class: 'grande', tabindex: '-1' }, notas.find((n) => aciertos >= n[0])[1]), el('button', { type: 'button', class: 'btn-2', onclick: carta }, 'Otra ronda')); mesa.querySelector('.grande').focus({ preventScroll: true });
  }
  function carta() { q = 0; aciertos = 0; taza(); mesa.replaceChildren(el('p', { class: 'grande' }, 'Siéntate, que invito yo. Diez preguntas sobre nosotros. Tranquila, que llevas seis años estudiando.'), el('button', { type: 'button', class: 'btn', onclick: pregunta }, 'Empezar el test')); }
  carta();

  /* ── Los recreativos ── */
  const PR = TEXTOS.ruleta; const col = ['#8b3034', '#efe3cc', '#24414d', '#d8a24a']; let giro = 0; const premio = baraja(PR.length);
  $('ruleta-svg').innerHTML = PR.map(([t], i) => { const a = (i * 45 - 22.5) * Math.PI / 180; const b = (i * 45 + 22.5) * Math.PI / 180; return `<path d="M0 0L${100 * Math.sin(a)} ${-100 * Math.cos(a)}A100 100 0 0 1 ${100 * Math.sin(b)} ${-100 * Math.cos(b)}z" fill="${col[i % 4]}"/><text transform="rotate(${i * 45}) translate(0 -66)" text-anchor="middle" fill="${i % 2 ? '#2a2320' : '#fff'}">${t}</text>`; }).join('') + '<circle r="14" fill="#2a2320"/><circle r="5" fill="#f6bd60"/>';
  $('girar').onclick = () => {
    const i = premio(); const obj = 360 * 5 - i * 45; giro += obj - (((giro % 360) + 360) % 360); $('girar').disabled = true; $('ruleta-txt').textContent = '';
    $('ruleta-svg').style.transform = `rotate(${giro}deg)`; $('ruleta').classList.add('gira');
    setTimeout(() => { $('ruleta').classList.remove('gira'); $('girar').disabled = false; $('girar').textContent = 'Girar otra vez'; $('ruleta-txt').replaceChildren(el('b', {}, `${PR[i][0]}. `), PR[i][1]); }, quieto ? 0 : 3400);
  };
  const claves = ['estrella', 'maleta', 'llamadas', 'rocket', 'mapa', 'discord']; const anec = baraja(TEXTOS.maquina.length); const rod = [...$('rodillos').children]; const poner = (r, k) => { r.innerHTML = ARTE.piezas[k]; }; rod.forEach((r, i) => poner(r, claves[i]));
  $('palanca').onclick = () => {
    const gordo = Math.random() < 0.18; const uno = claves[Math.floor(Math.random() * 6)]; const fin = [0, 1, 2].map(() => (gordo ? uno : claves[Math.floor(Math.random() * 6)])); if (!gordo && new Set(fin).size === 1) fin[2] = claves[(claves.indexOf(fin[2]) + 1) % 6];
    $('palanca').disabled = true; $('maquina-txt').textContent = ''; const M = $('rodillos'); M.classList.remove('premio');
    const acabar = () => { fin.forEach((k, i) => poner(rod[i], k)); $('palanca').disabled = false; M.classList.toggle('premio', gordo); $('maquina-txt').textContent = gordo ? TEXTOS.maquinaPremio : TEXTOS.maquina[anec()]; };
    if (quieto) { acabar(); return; }
    let v = 0; const t = setInterval(() => { rod.forEach((r, i) => { const para = v >= 7 + i * 6; r.classList.toggle('rueda', !para); poner(r, para ? fin[i] : claves[(v + i * 2) % 6]); }); if (++v > 20) { clearInterval(t); acabar(); } }, 80);
  };
  $('a-penaltis').onclick = () => abrir($('s-partida'));

  /* ── El taller de copos: a mano, con simetría, o con los mandos ── */
  const lz = $('taller-lienzo'); const cx = lz.getContext('2d'); const br = $('copo-brazos'); const de = $('copo-detalle'); const co = $('copo-color'); let trazos = []; let trazo = null;
  try { const g = JSON.parse(memoria.leer('copo') || 'null'); if (g) { br.value = g.brazos; co.value = g.color; de.value = g.detalles; if (Array.isArray(g.trazos)) trazos = g.trazos.filter((t) => Array.isArray(t) && t.length > 1); $('copo-nota').textContent = 'Este es el último que guardaste.'; } } catch { /* diseño ilegible: se empieza de nuevo */ }
  const datos = () => ({ brazos: +br.value, color: co.value, detalles: +de.value, trazos });
  const redibuja = () => R.dibujarCopo(cx, 600, datos()); redibuja();
  [br, de, co].forEach((x) => x.addEventListener('input', redibuja));
  const enCopo = (e) => { const r = lz.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 600 - 300), Math.round((e.clientY - r.top) / r.height * 600 - 300)]; };
  lz.addEventListener('pointerdown', (e) => { trazo = [enCopo(e)]; trazos.push(trazo); lz.setPointerCapture(e.pointerId); e.preventDefault(); });
  lz.addEventListener('pointermove', (e) => { if (!trazo) return; const p = enCopo(e); const u = trazo[trazo.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 7 || trazo.length > 90) return; trazo.push(p); redibuja(); });
  const fin = () => { if (trazo && trazo.length < 2) trazos.pop(); trazo = null; if (trazos.length > 24) trazos.shift(); redibuja(); }; lz.addEventListener('pointerup', fin); lz.addEventListener('pointercancel', fin);
  $('copo-borrar').onclick = () => { trazos = []; redibuja(); $('copo-nota').textContent = 'Dibujo borrado. Los mandos siguen donde estaban.'; };
  const enNieve = () => { let c = null; try { c = JSON.parse(memoria.leer('copo') || 'null'); } catch { /* nada */ } if (!c || !c.brazos) return; const s = document.createElement('canvas'); s.width = s.height = 64; R.dibujarCopo(s.getContext('2d'), 64, c, true); R.ponerCopo(s); }; enNieve();
  $('copo-guardar').onclick = () => { const ok = memoria.poner('copo', JSON.stringify(datos())); $('copo-nota').textContent = ok ? 'Guardado. A partir de ahora, en el pueblo nieva con copos tuyos.' : 'Este navegador no deja guardar, pero puedes descargarlo.'; if (ok) { enNieve(); descubrir('copo'); } };
  $('copo-bajar').onclick = () => lz.toBlob((b) => { if (!b) { $('copo-nota').textContent = 'No se ha podido crear la imagen en este navegador.'; return; } bajar(b, 'copo-de-ale.png'); $('copo-nota').textContent = 'Ya tienes tu copo en PNG.'; });

  /* ── El mirador: dos luces que salen a la vez de cada casa y se encuentran a medio camino ── */
  let abz = parseInt(memoria.leer('contadorAbrazos'), 10) || 0;
  const cuantos = () => { $('abrazo-num').textContent = abz ? `Llevas ${abz} ${abz === 1 ? 'abrazo recibido' : 'abrazos recibidos'}. El de verdad llegará, con seis años de retraso y todo incluido.` : ''; $('abrazo-esc').style.setProperty('--n', Math.min(abz, 40)); }; cuantos();
  const LA = $('mi-a'); const LL = $('mi-l'); const LX = $('mi-x'); let via = null; let viajes = [];
  function trazar() { // el arco se calcula con el tamaño real, para que en el móvil también salgan las dos ciudades
    const e = $('abrazo-esc'); const w = e.clientWidth; const h = e.clientHeight; if (!w) return; const m = Math.min(w * 0.14, 170); const y = h * 0.7; const c = Math.max(-h * 0.08, y - w * 0.8);
    via = (t) => [(1 - t) * m + t * (w - m), (1 - t) ** 2 * y + 2 * t * (1 - t) * c + t * t * y]; $('mi-via').parentNode.setAttribute('viewBox', `0 0 ${w} ${h}`); $('mi-via').setAttribute('d', `M${m} ${y}Q${w / 2} ${c} ${w - m} ${y}`);
    const pon = (n, t) => { const [a, b] = via(t); n.style.transform = `translate(${a}px,${b}px)`; }; pon(LA, quieto ? 0.5 : 0); pon(LL, quieto ? 0.5 : 1); pon(LX, 0.5);
  }
  $('s-mirador').addEventListener('abierto', trazar); addEventListener('resize', () => { if ($('s-mirador').open) trazar(); });
  function encontrarse() {
    if (!via) trazar(); if (!via) return; viajes.forEach((a) => a.cancel()); viajes = []; if (quieto || !LA.animate) { LX.style.opacity = 0.8; return; }
    const K = [...Array(21).keys()]; const de = (f) => K.map((k) => { const [x, y] = via(f(k / 20)); return { transform: `translate(${x}px,${y}px)` }; }); const o = { duration: 1900, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }; const [x, y] = via(0.5); const en = `translate(${x}px,${y}px)`;
    viajes = [LA.animate(de((t) => t / 2), o), LL.animate(de((t) => 1 - t / 2), o), LX.animate([{ opacity: 0, transform: `${en} scale(.2)` }, { opacity: 1, transform: `${en} scale(1)`, offset: 0.25 }, { opacity: 0, transform: `${en} scale(2.1)` }], { duration: 3600, delay: 1700, easing: 'ease-out' })];
  }
  $('abrazar').onclick = () => { encontrarse(); $('abrazo-txt').textContent = TEXTOS.abrazos[abz % TEXTOS.abrazos.length]; abz++; memoria.poner('contadorAbrazos', String(abz)); $('abrazar').textContent = 'Otro'; cuantos(); };

  /* ── La calle de las luces: cada decisión enciende una farola ── */
  let andado = 0; const LUZ = $('calle-luces'); LUZ.append(...Array.from({ length: 4 }, () => el('i')));
  function ir(id, foco) {
    const n = TEXTOS.relato[id]; const c = $('relato'); andado = id === 'inicio' ? 0 : andado + 1; [...LUZ.children].forEach((l, i) => l.classList.toggle('si', i <= andado || Boolean(n.final)));
    c.replaceChildren(el('p', { class: 'grande', tabindex: '-1' }, n.texto), ...(n.final ? [el('p', {}, TEXTOS.relatoFin)] : []), el('div', { class: 'opciones' }, ...(n.final ? [['Volver a la primera esquina', 'inicio']] : n.opciones).map(([t, a]) => el('button', { type: 'button', onclick: () => ir(a, true) }, t))));
    if (!quieto) c.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); if (foco) c.firstChild.focus({ preventScroll: true });
  }
  ir('inicio'); $('s-calle').addEventListener('abierto', () => ir('inicio'));
})();
