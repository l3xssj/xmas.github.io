'use strict';
/* El cartelito, los deseos, la cápsula y la última luz. */
(() => {
  const { $, $$, el, quieto, memoria, bajar, alVer, FOTOS, verFoto, alt, fecha, dibujarCopo, descubrir } = R;

  /* ── El cartelito de llegadas ── */
  const txt = $('cartel-txt'); const cartel = $('cartel');
  txt.value = memoria.leer('cartel') || '';
  function rotular() { const t = (txt.value.trim() || TEXTOS.cartel[0]).toUpperCase(); cartel.textContent = t; cartel.style.setProperty('--n', Math.max(4, Math.min(12, Math.max(...t.split(' ').map((p) => p.length), t.length / 2.4))).toFixed(1)); }
  txt.oninput = () => { rotular(); if (txt.value.trim()) memoria.poner('cartel', txt.value.trim()); else memoria.quitar('cartel'); };
  $('cartel-ideas').append(...TEXTOS.cartel.map((t) => el('button', { type: 'button', onclick: () => { txt.value = t; txt.oninput(); } }, t)));
  rotular();
  $('cartel-bajar').onclick = async () => {
    const W = 1754; const H = 1240; const c = el('canvas', { width: W, height: H }); const x = c.getContext('2d'); const t = (txt.value.trim() || TEXTOS.cartel[0]).toUpperCase();
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#17171a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let mejor = { s: 0, l: [t] }; const p = t.split(' ');
    for (let n = 1; n <= Math.min(4, p.length); n++) { // el reparto en líneas que deja la letra más grande
      const l = []; let resto = [...p];
      for (let k = n; k > 0; k--) { let trozo = resto.shift(); while (resto.length > k - 1 && `${trozo} ${resto[0]}`.length <= Math.ceil(t.length / n) + 1) trozo += ` ${resto.shift()}`; if (k === 1 && resto.length) { trozo += ` ${resto.join(' ')}`; resto = []; } l.push(trozo); }
      x.font = '800 100px Figtree, sans-serif'; const s = Math.min(560, (H - 200) / n / 1.05, ...l.map((q) => (W - 180) / x.measureText(q).width * 100));
      if (s > mejor.s) mejor = { s, l };
    }
    x.font = `800 ${mejor.s}px Figtree, sans-serif`; mejor.l.forEach((q, i) => x.fillText(q, W / 2, H / 2 + (i - (mejor.l.length - 1) / 2) * mejor.s * 1.05));
    c.toBlob((b) => { if (!b) { $('cartel-nota').textContent = 'Este navegador no me deja crear la imagen.'; return; } bajar(b, 'cartelito.png'); $('cartel-nota').textContent = 'Descargado. Sale en A4 apaisado, listo para imprimir.'; });
  };

  /* ── Deseos: se respetan los que ya hubiera guardado ── */
  const campos = [0, 1, 2].map((n) => $(`d-${n}`));
  const cargar = () => { const d = memoria.lista('deseos2027'); campos.forEach((c, i) => { c.value = d[i] || ''; }); $('d-veamos').value = memoria.leer('deseo') || ''; };
  cargar();
  const NO = 'Este navegador no me deja guardar. Prueba fuera del modo privado.';
  $('deseos').onsubmit = (e) => {
    e.preventDefault(); const tres = campos.map((c) => c.value.trim()); const dia = $('d-veamos').value.trim();
    if (!tres.some(Boolean) && !dia) { $('deseos-nota').textContent = 'Escribe al menos uno. Vale cualquiera, hasta una tontería.'; return; }
    const ok = memoria.guardarLista('deseos2027', tres) && (dia ? memoria.poner('deseo', dia) : (memoria.quitar('deseo'), true));
    $('deseos-nota').textContent = ok ? 'Guardados en este navegador.' : NO; if (ok && !quieto) { const f = el('i', { class: 'fugaz-d', 'aria-hidden': 'true' }); $('deseos').append(f); setTimeout(() => f.remove(), 1500); }
  };
  $('deseos-borrar').onclick = () => { if (!confirm('¿Borro tus deseos de este dispositivo?')) return; memoria.quitar('deseos2027'); memoria.quitar('deseo'); cargar(); $('deseos-nota').textContent = 'Borrados.'; };

  /* ── Cápsula: un bote de acero medio enterrado en la nieve, con su lacre y su cuenta atrás ── */
  $('cp-escena').innerHTML = `<svg viewBox="0 0 460 420"><defs>
<linearGradient id="cp-a" x1="0" x2="1"><stop offset="0" stop-color="#3f525f"/><stop offset=".18" stop-color="#b9c8d0"/><stop offset=".34" stop-color="#7f939e"/><stop offset=".72" stop-color="#4c606c"/><stop offset="1" stop-color="#22323c"/></linearGradient>
<linearGradient id="cp-t" x1="0" x2="1"><stop offset="0" stop-color="#5a4630"/><stop offset=".2" stop-color="#f0d29a"/><stop offset=".45" stop-color="#b98d50"/><stop offset="1" stop-color="#4b3822"/></linearGradient>
<linearGradient id="cp-r" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".95"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></linearGradient>
<radialGradient id="cp-h"><stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
<linearGradient id="cp-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeaf1"/><stop offset="1" stop-color="#6f8fa3"/></linearGradient></defs>
<path d="M0 330q90-34 190-16t270-20v126H0z" fill="#3a5a6b"/>
<g transform="rotate(-5 230 330)"><g class="cp-luz"><ellipse cx="230" cy="136" rx="210" ry="150" fill="url(#cp-h)"/><path d="M160 142L84-60h292L300 142z" fill="url(#cp-r)"/></g>
<g class="cp-carta"><path d="M176 150h108v74H176z" fill="#f3e9d8"/><path d="M176 150l54 40 54-40" fill="none" stroke="#c3ad83" stroke-width="3"/><path d="M196 206h44M196 214h30" stroke="#c3ad83" stroke-width="2"/></g>
<ellipse cx="230" cy="150" rx="78" ry="17" fill="#0a1319"/><path d="M152 150v222a78 17 0 0 0 156 0V150a78 17 0 0 1-156 0z" fill="url(#cp-a)"/><path d="M152 182a78 17 0 0 0 156 0v9a78 17 0 0 1-156 0zM152 300a78 17 0 0 0 156 0v9a78 17 0 0 1-156 0z" fill="#1d2b34" opacity=".55"/><g fill="#dbe6ec" opacity=".7"><circle cx="166" cy="176" r="2.600"/><circle cx="198" cy="184" r="2.600"/><circle cx="262" cy="184" r="2.600"/><circle cx="294" cy="176" r="2.600"/></g>
<g transform="translate(230 250)"><path d="M-56-30h112v58H-56z" fill="url(#cp-t)"/><path d="M-51-25H51v48H-51z" fill="none" stroke="#4b3822" stroke-width="1.500"/><g fill="#4b3822"><circle cx="-47" cy="-21" r="2"/><circle cx="47" cy="-21" r="2"/><circle cx="-47" cy="19" r="2"/><circle cx="47" cy="19" r="2"/></g><text y="-3" text-anchor="middle" font-family="Ibarra,Georgia,serif" font-size="23" font-weight="600" fill="#33220f">Para Ale</text><text y="15" text-anchor="middle" font-family="Ibarra,Georgia,serif" font-size="12.200" fill="#33220f">diciembre de 2027</text></g>
<g class="cp-tapa"><path d="M144 112v34a86 19 0 0 0 172 0v-34z" fill="url(#cp-t)"/><ellipse cx="230" cy="112" rx="86" ry="19" fill="#d9b577"/><ellipse cx="230" cy="112" rx="70" ry="14" fill="#a87f47"/><path d="M206 110a24 26 0 0 1 48 0" fill="none" stroke="#efd6a3" stroke-width="7"/><path d="M146 138q84 34 168 0" stroke="#fff" stroke-opacity=".28" stroke-width="2" fill="none"/><path class="cp-escarcha" d="M150 108q20-16 44-16 30-6 66 0 36 4 48 16-20 8-44 4-26 8-54 2-34 6-60-6z" fill="#eef5f9" opacity=".92"/></g>
<g class="cp-sa"><path d="M196 118l18 62-14 30 8 6 22-36V112z" fill="#7a2a2e"/><path d="M230 136a27 27 0 1 0 0 54l-7-12 8-11-9-13z" fill="#a8433f"/><path d="M230 143a20 20 0 1 0-4 39" fill="none" stroke="#7a2a2e" stroke-width="2.500"/></g>
<g class="cp-sb"><path d="M264 118l-18 62 14 30-8 6-22-36V112z" fill="#7a2a2e"/><path d="M230 136a27 27 0 1 1 0 54l-7-12 8-11-9-13z" fill="#b34a45"/><path d="M230 143a20 20 0 1 1-4 39" fill="none" stroke="#7a2a2e" stroke-width="2.500"/></g><text class="cp-27" x="230" y="170" text-anchor="middle" font-family="Ibarra,Georgia,serif" font-size="21" font-weight="600" fill="#ffe3ad">27</text></g>
<path d="M0 372q60-22 124-14 24 4 30 18 80 20 160-6 14-20 48-18 60-4 98 8v60H0z" fill="url(#cp-n)"/><path d="M118 360q26-4 38 16M312 368q12-16 44-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
<g class="cp-chispas" fill="#ffe3ad">${Array.from({ length: 18 }, (_, i) => `<circle cx="${170 + (i * 47) % 120}" cy="136" r="${1.6 + (i % 3)}" style="--i:${i};--x:${((i * 71) % 200) - 100}px"/>`).join('')}</g></svg>`;
  const tambores = [0, 1, 2].map(() => el('i', {}, el('b', {}, ...[...'0123456789'].map((n) => el('s', {}, n))))); $('cp-cuenta').append(...tambores, el('span', {}, 'días'));
  let seguro = false; let vista = false;
  function sello() {
    const falta = Math.ceil((new Date(2027, 11, 1) - new Date()) / 864e5); const yaEs = falta <= 0; seguro = yaEs;
    $('cap-estado').textContent = yaEs ? 'Ya es la hora. Esto llevaba esperándote desde la Navidad de 2026.' : `Dentro hay algo que he escrito para ti, para diciembre de 2027. Faltan ${falta} días.`;
    $('cap-abrir').textContent = yaEs ? 'Abrir la cápsula' : 'Romper el sello antes de tiempo';
    $('cp-cuenta').hidden = yaEs; if (vista || quieto) String(Math.max(0, falta)).padStart(3, '0').slice(-3).split('').forEach((n, i) => tambores[i].style.setProperty('--n', n));
  }
  sello(); R.alCambiarDia(sello); alVer($('cp-cuenta'), () => { vista = true; const s = seguro; sello(); seguro = s; }, { umbral: 0.6 });
  const capsula = (abierta, foco) => { $('cap-cerrada').hidden = abierta; $('cap-abierta').hidden = !abierta; if (foco) (abierta ? $('cap-cerrar') : $('cap-abrir')).focus({ preventScroll: true }); };
  capsula(memoria.leer('capsulaAbierta') === 'true');
  let rompiendo = false;
  $('cap-abrir').onclick = () => {
    if (rompiendo) return;
    if (!seguro) { seguro = true; $('cap-abrir').textContent = 'Sí, la abro igual'; $('cap-estado').textContent = 'Te vas a cargar la sorpresa de la Ale del año que viene. ¿Segura?'; return; }
    const abierta = () => { rompiendo = false; $('cp-escena').classList.remove('rota'); capsula(true, true); descubrir('capsula'); if (!quieto) $('cap-abierta').animate([{ clipPath: 'inset(0 0 80% 0)', opacity: 0.2, transform: 'translateY(30px)' }, { clipPath: 'inset(0 0 0 0)', opacity: 1, transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
    memoria.poner('capsulaAbierta', 'true'); if (quieto) { abierta(); return; }
    rompiendo = true; $('cp-escena').classList.add('rota'); $('cp-escena').scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(abierta, 3300);
  };
  $('cap-cerrar').onclick = () => { memoria.quitar('capsulaAbierta'); sello(); capsula(false, true); };
  const nota = $('nota-2027'); nota.value = memoria.leer('notaCapsula') || '';
  $('cap-nota').onsubmit = (e) => {
    e.preventDefault(); const t = nota.value.trim();
    if (!t) { memoria.quitar('notaCapsula'); $('nota-estado').textContent = 'La nota está en blanco.'; return; }
    $('nota-estado').textContent = memoria.poner('notaCapsula', t) ? 'Dentro. Llévate también una copia, por si acaso.' : `${NO} Llévate al menos una copia.`;
  };
  $('nota-bajar').onclick = () => {
    const t = nota.value.trim(); if (!t) { $('nota-estado').textContent = 'Primero escribe algo.'; nota.focus(); return; }
    bajar(`Para la Ale de diciembre de 2027\r\n\r\n${t}\r\n`, 'para-la-ale-de-2027.txt'); $('nota-estado').textContent = 'Descargada. Guárdala donde la vayas a encontrar en 2027.';
  };

  /* ── La última luz: una por captura. Cuántas caben por cable depende del ancho ── */
  const zona = $('ultima'); const N = FOTOS.length; const todas = FOTOS.map((_, i) => i);
  const fichas = FOTOS.map((f, i) => el('button', { type: 'button', class: 'colgada', 'aria-label': `Ver en grande. ${alt(f)}`, onclick: () => verFoto(todas, i) }, el('i', { class: 'bombilla', 'aria-hidden': 'true' }), el('span', { class: 'foto' }, el('img', { src: f.mini, alt: '', loading: 'lazy', decoding: 'async', width: 360, height: Math.round(360 * f.alto / f.ancho) }))));
  let porCable = 0;
  function tender() {
    const w = innerWidth; const n = w < 520 ? 5 : w < 900 ? 7 : w < 1500 ? 8 : 11; if (n === porCable) return; porCable = n;
    const filas = []; const total = Math.ceil(N / n); // repartidas: que no quede una sola en el último cable
    for (let i = 0, f = 0; f < total; f++) {
      const g = fichas.slice(i, i + Math.ceil((N - i) / (total - f))); i += g.length; g.forEach((b, k) => { const t = (k + 0.5) / g.length; b.style.setProperty('--y', (4 * t * (1 - t)).toFixed(3)); b.style.setProperty('--r', `${((i + k * 3) * 37 % 7) - 3}deg`); });
      filas.push(el('div', { class: 'cable-fila', style: `--n:${g.length}` }, el('span', { class: 'cable-c', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 0Q50 40 100 0" vector-effect="non-scaling-stroke"/></svg>' }), ...g));
    }
    $('cables').replaceChildren(...filas);
  }
  tender(); addEventListener('resize', tender);
  let hecho = false; let t = 0; let terminar = null;
  function encender() {
    if (hecho) return; hecho = true;
    let i = 0;
    terminar = () => { clearInterval(t); fichas.forEach((b) => b.classList.add('si')); zona.classList.add('completa'); $('cables-num').textContent = `Están las ${N}. Pero mira, aún queda un cable.`; };
    if (quieto) { terminar(); return; }
    t = setInterval(() => { fichas[i].classList.add('si'); i++; $('cables-num').textContent = `${i} de ${N}`; if (i === N) { clearInterval(t); setTimeout(terminar, 500); } }, 4200 / N);
  }
  alVer($('cables'), encender, { umbral: 0.12 });
  alVer($('falta'), () => { encender(); if (terminar) terminar(); }, { margen: '0px 0px -25% 0px' }); // si baja deprisa, que no encuentre un hueco vacío

  // Al llegar a la que falta, lo demás se calla
  alVer($('falta'), (v) => document.body.classList.toggle('callado', v), { siempre: true, margen: '-22% 0px -22% 0px' });

  const frases = { frase: $('falta-frase').textContent, largo: $('falta-largo').textContent };
  const manana = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
  function abrazo(dia, reciente) {
    const si = Boolean(dia); document.body.classList.toggle('abrazo-dado', si);
    $('bf-txt').textContent = si ? 'Ya no falta ninguna' : 'Falta una';
    $('ya-dia').hidden = si; $('abrazo-deshacer').hidden = !si; $('form-abrazo').hidden = true; $('marco').hidden = !si;
    if (si) {
      const [a, m, d] = dia.split('-'); $('falta-txt').hidden = false;
      $('falta-frase').textContent = `${fecha(`${d}/${m}/${a}`)}. Por fin.`; $('marco-pie').textContent = fecha(`${d}/${m}/${a}`);
      $('falta-largo').textContent = 'Cuando hice esto no sabía qué día iba a ser. Ahora está toda la guirnalda encendida, y ya no se apaga.';
      if (reciente) { $('falta-frase').tabIndex = -1; $('falta-frase').focus({ preventScroll: true }); }
    } else { $('falta-frase').textContent = frases.frase; $('falta-largo').textContent = frases.largo; }
  }
  /** El día que llegue: todo a oscuras, dos intentos, y desde esa bombilla se enciende lo demás */
  function encenderla(dia) {
    if (quieto) { abrazo(dia, true); return; }
    const b = $('bombilla-final'); $('form-abrazo').hidden = true; $('falta-txt').classList.add('espera'); zona.classList.add('apagon'); b.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => { b.classList.add('prueba'); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 1300);
    setTimeout(() => {
      b.classList.remove('prueba'); zona.classList.add('prende'); fichas.forEach((f) => f.classList.remove('si')); zona.classList.remove('apagon'); abrazo(dia);
      [...fichas].reverse().forEach((f, i) => setTimeout(() => f.classList.add('si'), 500 + i * 60));
      setTimeout(() => { $('falta-txt').classList.remove('espera'); abrazo(dia, true); }, 1900); setTimeout(() => zona.classList.remove('prende'), 3600);
    }, 3300);
  }
  const guardado = memoria.leer('abrazo'); if (/^\d{4}-\d{2}-\d{2}$/.test(guardado || '')) abrazo(guardado);
  $('bombilla-final').onclick = () => { const b = $('bombilla-final'); $('falta-txt').hidden = false; b.classList.remove('tocada'); void b.offsetWidth; b.classList.add('tocada'); $('falta-txt').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); };
  $('ya-dia').onclick = () => { $('form-abrazo').hidden = false; $('ya-dia').hidden = true; $('fecha-abrazo').max = manana(); $('fecha-abrazo').focus({ preventScroll: true }); $('form-abrazo').scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); };
  $('abrazo-no').onclick = () => { $('form-abrazo').hidden = true; $('ya-dia').hidden = false; $('ya-dia').focus(); };
  $('form-abrazo').onsubmit = (e) => { e.preventDefault(); const v = $('fecha-abrazo').value; if (!v) return; encenderla(v); if (!memoria.poner('abrazo', v)) R.aviso('Encendida.', 'Pero este navegador no guarda datos: solo durará hasta que cierres.'); };
  $('abrazo-deshacer').onclick = () => { memoria.quitar('abrazo'); abrazo(null); $('ya-dia').focus(); };

  /* ── El marco: solo aparece cuando la luz está encendida. La foto se queda en su navegador ── */
  const marco = (src) => { const si = /^data:image\/jpeg;base64,/.test(src || ''); const im = $('marco-img'); im.hidden = !si; if (si) im.src = src; else im.removeAttribute('src'); $('marco-hueco').hidden = si; $('marco-quitar').hidden = !si; $('marco-lb').textContent = si ? 'Cambiarla' : 'Poner la foto'; };
  marco(memoria.leer('fotoAbrazo'));
  $('marco-subir').onchange = (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f); const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)); const c = el('canvas', { width: Math.round(im.naturalWidth * k), height: Math.round(im.naturalHeight * k) }); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const d = c.toDataURL('image/jpeg', 0.84); marco(d); $('marco-nota').textContent = memoria.poner('fotoAbrazo', d) ? 'Guardada en este navegador. No se sube a ningún sitio.' : 'Este navegador no tiene sitio para guardarla: se verá hasta que cierres.';
      if (!quieto) $('marco-img').animate([{ filter: 'brightness(3) blur(9px)', opacity: 0 }, { filter: 'none', opacity: 1 }], { duration: 1500 });
    };
    im.onerror = () => { URL.revokeObjectURL(u); $('marco-nota').textContent = 'Ese archivo no lo sé abrir. Prueba con una foto JPG o PNG.'; }; im.src = u;
  };
  $('marco-quitar').onclick = () => { memoria.quitar('fotoAbrazo'); marco(null); $('marco-nota').textContent = 'Quitada.'; };

  /* ── El copo del pie: espera tres toques. Si diseñó el suyo en el taller, es el suyo ── */
  const copo = $('copo-secreto'); let toques = 0;
  function pintarCopo() { let c = null; try { c = JSON.parse(memoria.leer('copo') || 'null'); } catch { /* ilegible */ } const lz = $('copo-secreto-lz'); dibujarCopo(lz.getContext('2d'), lz.width, c && c.brazos ? c : { brazos: 6, color: '#ffe3ad', detalles: 4 }); }
  pintarCopo(); alVer(copo, pintarCopo, { siempre: true });
  if (memoria.lista('logros').includes('logro-secreto') || R.hallados.has('copo-secreto')) { $('secreto').hidden = false; copo.classList.add('abierto-c'); }
  copo.onclick = () => {
    toques++; copo.style.setProperty('--g', `${toques * 60}deg`); copo.style.setProperty('--z', String(1 + Math.min(toques, 3) * 0.32));
    if (toques % 3) return;
    $('secreto').hidden = false; copo.classList.add('abierto-c'); descubrir('copo-secreto'); $('secreto').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
    if (quieto) return;
    const q = copo.getBoundingClientRect(); const capa = el('div', { class: 'copos-s', 'aria-hidden': 'true' }); document.body.append(capa);
    for (let i = 0; i < 30; i++) {
      const lz = el('canvas', { width: 60, height: 60 }); lz.getContext('2d').drawImage($('copo-secreto-lz'), 0, 0, 60, 60); lz.style.cssText = `left:${q.left + q.width / 2 - 15}px;top:${q.top + q.height / 2 - 15}px`; capa.append(lz);
      const a = Math.random() * 6.28; const r = 90 + Math.random() * Math.min(innerWidth, 900) * 0.45; const x = Math.cos(a) * r; const y = Math.sin(a) * r * 0.7 - 160; const g = Math.random() * 500 - 250; const s = 0.4 + Math.random() * 1.1;
      lz.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${x}px,${y}px) rotate(${g}deg) scale(${s})`, opacity: 1, offset: 0.3, easing: 'ease-in' }, { transform: `translate(${x + 30}px,${y + innerHeight * 0.7}px) rotate(${g * 2}deg) scale(${s})`, opacity: 0 }], { duration: 3200 + Math.random() * 1800, fill: 'both', easing: 'cubic-bezier(.1,.8,.3,1)' });
    }
    setTimeout(() => capa.remove(), 5200); $('secreto').animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'none' }], { duration: 1600, delay: 300, fill: 'backwards' });
  };
})();
