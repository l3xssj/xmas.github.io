'use strict';
/* El cartelito, los deseos, la cápsula y la última luz. */
(() => {
  const { $, el, quieto, memoria, bajar, alVer, FOTOS, verFoto, alt, fecha } = R;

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
    $('deseos-nota').textContent = ok ? 'Guardados en este navegador.' : NO;
  };
  $('deseos-borrar').onclick = () => { if (!confirm('¿Borro tus deseos de este dispositivo?')) return; memoria.quitar('deseos2027'); memoria.quitar('deseo'); cargar(); $('deseos-nota').textContent = 'Borrados.'; };

  /* ── Cápsula ── */
  let seguro = false;
  function sello() {
    const falta = Math.ceil((new Date(2027, 11, 1) - new Date()) / 864e5); const yaEs = falta <= 0; seguro = yaEs;
    $('cap-estado').textContent = yaEs ? 'Ya es la hora. Esto llevaba esperándote desde la Navidad de 2026.' : `Dentro hay algo que he escrito para ti, para diciembre de 2027. Faltan ${falta} días.`;
    $('cap-abrir').textContent = yaEs ? 'Abrir la cápsula' : 'Romper el sello antes de tiempo';
  }
  sello(); R.alCambiarDia(sello);
  const capsula = (abierta, foco) => { $('cap-cerrada').hidden = abierta; $('cap-abierta').hidden = !abierta; if (foco) (abierta ? $('cap-cerrar') : $('cap-abrir')).focus({ preventScroll: true }); };
  capsula(memoria.leer('capsulaAbierta') === 'true');
  $('cap-abrir').onclick = () => {
    if (!seguro) { seguro = true; $('cap-abrir').textContent = 'Sí, la abro igual'; $('cap-estado').textContent = 'Te vas a cargar la sorpresa de la Ale del año que viene. ¿Segura?'; return; }
    memoria.poner('capsulaAbierta', 'true'); capsula(true, true);
  };
  $('cap-cerrar').onclick = () => { memoria.quitar('capsulaAbierta'); capsula(false, true); };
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

  const frases = { frase: $('falta-frase').textContent, largo: $('falta-largo').textContent };
  function abrazo(dia, reciente) {
    const si = Boolean(dia); document.body.classList.toggle('abrazo-dado', si);
    $('bf-txt').textContent = si ? 'Ya no falta ninguna' : 'Falta una';
    $('ya-dia').hidden = si; $('abrazo-deshacer').hidden = !si; $('form-abrazo').hidden = true;
    if (si) {
      const [a, m, d] = dia.split('-'); $('falta-txt').hidden = false;
      $('falta-frase').textContent = `${fecha(`${d}/${m}/${a}`)}. Por fin.`;
      $('falta-largo').textContent = 'Cuando hice esto no sabía qué día iba a ser. Ahora está toda la guirnalda encendida, y ya no se apaga.';
      if (reciente) $('bombilla-final').focus({ preventScroll: true });
    } else { $('falta-frase').textContent = frases.frase; $('falta-largo').textContent = frases.largo; }
  }
  const guardado = memoria.leer('abrazo'); if (/^\d{4}-\d{2}-\d{2}$/.test(guardado || '')) abrazo(guardado);
  $('bombilla-final').onclick = () => { $('falta-txt').hidden = false; $('bombilla-final').classList.add('tocada'); $('falta-txt').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); };
  $('ya-dia').onclick = () => { $('form-abrazo').hidden = false; $('ya-dia').hidden = true; const h = new Date(); $('fecha-abrazo').max = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; $('fecha-abrazo').focus(); };
  $('abrazo-no').onclick = () => { $('form-abrazo').hidden = true; $('ya-dia').hidden = false; $('ya-dia').focus(); };
  $('form-abrazo').onsubmit = (e) => { e.preventDefault(); const v = $('fecha-abrazo').value; if (!v) return; abrazo(v, true); if (!memoria.poner('abrazo', v)) R.aviso('Encendida.', 'Pero este navegador no guarda datos: solo durará hasta que cierres.'); };
  $('abrazo-deshacer').onclick = () => { memoria.quitar('abrazo'); abrazo(null); $('ya-dia').focus(); };
})();
