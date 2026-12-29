'use strict';
/* Capítulo 10: todos los recuerdos colgados y el hueco que falta. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir, alVer, FOTOS, verFoto, alt, fecha } = R;
  const zona = $('ultima'); const N = FOTOS.length;

  /* Las 35 colgadas de cables; cuántas caben por cable depende del ancho */
  const todas = FOTOS.map((_, i) => i);
  const fichas = FOTOS.map((f, i) => el('button', { type: 'button', class: 'colgada', 'aria-label': alt(f), onclick: () => verFoto(todas, i) }, el('i', { class: 'bombilla', 'aria-hidden': 'true' }), el('span', { class: 'foto' }, el('img', { src: f.mini, alt: '', loading: 'lazy', decoding: 'async', width: 360, height: Math.round(360 * f.alto / f.ancho) }))));
  let porCable = 0;
  function tender() {
    const w = innerWidth; const n = w < 520 ? 5 : w < 900 ? 7 : w < 1500 ? 9 : 12; if (n === porCable) return; porCable = n;
    const filas = [];
    for (let i = 0; i < N; i += n) {
      const g = fichas.slice(i, i + n); g.forEach((b, k) => { const t = (k + 0.5) / g.length; b.style.setProperty('--y', (4 * t * (1 - t)).toFixed(3)); b.style.setProperty('--r', `${((i + k) * 37 % 7) - 3}deg`); });
      filas.push(el('div', { class: 'cable-fila', style: `--n:${n}` }, el('span', { class: 'cable-c', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 0Q50 40 100 0" vector-effect="non-scaling-stroke"/></svg>' }), ...g));
    }
    $('cables').replaceChildren(...filas);
  }
  tender(); addEventListener('resize', tender);

  let hecho = false; let t = 0; let terminar = null;
  function encender() {
    if (hecho) return; hecho = true;
    let i = 0; const total = quieto ? 0 : 4600;
    const fin = () => { clearInterval(t); fichas.forEach((b) => b.classList.add('si')); zona.classList.add('completa'); $('cables-num').textContent = `Están los ${N}. Los de verdad y los imaginados.`; descubrir('logro-final'); };
    terminar = fin;
    if (!total) { fin(); return; }
    t = setInterval(() => { fichas[i].classList.add('si'); i++; $('cables-num').textContent = `${i} de ${N}`; if (i === N) { clearInterval(t); setTimeout(fin, 500); } }, total / N);
  }
  $('cables-num').setAttribute('aria-live', 'off');
  alVer($('cables'), encender, { umbral: 0.12 });

  // Si baja deprisa, no se encuentra el hueco vacío
  alVer($('falta'), () => { encender(); if (terminar) terminar(); }, { margen: '0px 0px -25% 0px' });

  /* ── La que falta ── */
  const frases = { frase: $('falta-frase').textContent, largo: $('falta-largo').textContent };
  function abrazo(dia, reciente) {
    const si = Boolean(dia); document.body.classList.toggle('abrazo-dado', si);
    $('bf-txt').textContent = si ? 'Ya no falta ninguna' : 'Falta una';
    $('ya-dia').hidden = si; $('abrazo-deshacer').hidden = !si; $('form-abrazo').hidden = true;
    if (si) {
      const [a, m, d] = dia.split('-'); $('falta-txt').hidden = false;
      $('falta-frase').textContent = `${fecha(`${d}/${m}/${a}`)}. Nuestro primer abrazo.`;
      $('falta-largo').textContent = 'Ya no falta ninguna. Cuando hice esto no sabía qué día iba a ser, solo que llegaría. Ahora toda la guirnalda está encendida, y ya no se apaga.';
      if (reciente) $('bombilla-final').focus({ preventScroll: true });
    } else { $('falta-frase').textContent = frases.frase; $('falta-largo').textContent = frases.largo; }
  }
  const guardado = memoria.leer('abrazo'); if (/^\d{4}-\d{2}-\d{2}$/.test(guardado || '')) abrazo(guardado);
  $('bombilla-final').onclick = () => { $('falta-txt').hidden = false; $('bombilla-final').classList.add('tocada'); $('falta-txt').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); };
  $('ya-dia').onclick = () => { $('form-abrazo').hidden = false; $('ya-dia').hidden = true; const h = new Date(); $('fecha-abrazo').max = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; $('fecha-abrazo').focus(); };
  $('abrazo-no').onclick = () => { $('form-abrazo').hidden = true; $('ya-dia').hidden = false; $('ya-dia').focus(); };
  $('form-abrazo').onsubmit = (e) => { e.preventDefault(); const v = $('fecha-abrazo').value; if (!v) return; if (!memoria.poner('abrazo', v)) $('abrazo-nota').textContent = 'Este navegador no guarda datos: se quedará encendida solo mientras no cierres.'; abrazo(v, true); };
  $('abrazo-deshacer').onclick = () => { memoria.quitar('abrazo'); abrazo(null); $('ya-dia').focus(); };

  /* ── Contador (desde que terminó 2020: no se inventa el día) ── */
  const inicio = new Date(2021, 0, 1); let reloj = 0;
  function contar() {
    const ms = Date.now() - inicio; const d = Math.floor(ms / 864e5); const h = Math.floor(ms / 36e5) % 24; const m = Math.floor(ms / 6e4) % 60; const s = Math.floor(ms / 1e3) % 60;
    $('contador').textContent = `${d.toLocaleString('es-ES', { useGrouping: 'always' })} días, ${h} h, ${m} min y ${s} s`;
  }
  const hoy = new Date(); const inviernos = hoy.getFullYear() - (hoy.getMonth() >= 11 ? 2020 : 2021);
  if (inviernos > 6) $('contador-nota').textContent = `Cuando te lo regalé eran seis inviernos. Ya vamos por ${inviernos}.`;
  alVer($('contador'), (v) => { clearInterval(reloj); if (v) { contar(); reloj = setInterval(contar, 1000); } }, { siempre: true });
  const momento = (v) => { $('momento').textContent = v ? 'Momento guardado' : 'Guardar este momento'; }; momento(memoria.leer('momentoGuardado'));
  $('momento').onclick = () => { memoria.poner('momentoGuardado', 'true'); momento(true); $('momento-nota').textContent = 'Guardado. Yo también me lo quedo.'; };

  /* ── Copo secreto ── */
  let toques = 0;
  $('copo-secreto').onclick = () => { toques++; $('copo-secreto').style.setProperty('--g', `${toques * 60}deg`); if (toques === 3) { $('secreto').hidden = false; descubrir('logro-secreto'); } };
})();
