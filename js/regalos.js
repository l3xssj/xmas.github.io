'use strict';
/* Regalos de papel y de luz: notas dobladas, el tarro de razones, los vales y los farolillos. Todo se guarda en este navegador. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir } = R;
  const MUELLE = 'cubic-bezier(.2,.9,.25,1)';

  /* ── Notas dobladas: se desdoblan en dos veces, como el papel ── */
  $('confesiones').append(...TEXTOS.nuncaDicho.map((t, i) => {
    const hoja = el('span', { class: 'nd-hoja', 'aria-hidden': 'true' }); const txt = el('span', { class: 'nd-txt', hidden: '' }, t); const pista = el('span', { class: 'nd-pista' }, `Desdoblar la nota ${i + 1}`);
    const b = el('button', { type: 'button', class: 'nota-d', 'aria-expanded': 'false', style: `--r:${[-2.4, 1.6, -1, 2.2, -1.6, 1.2][i]}deg`, onclick: () => {
      const abrir = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(abrir)); txt.hidden = !abrir; pista.hidden = abrir;
      if (quieto) return;
      if (abrir) { hoja.animate([{ transform: 'scale(.62,.46)' }, { transform: 'scale(.62,1)', offset: 0.45 }, { transform: 'scale(.62,1)', offset: 0.52 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.4,0,.2,1)' }); txt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 620, fill: 'backwards' }); } else hoja.animate([{ transform: 'none' }, { transform: 'scale(.62,1)', offset: 0.5 }, { transform: 'scale(.62,.46)' }], { duration: 520, easing: 'ease-in-out' });
    } }, hoja, pista, txt);
    return el('li', {}, b);
  }));

  /* ── El tarro: doce estrellas de papel, y dentro de cada una, una razón ── */
  const S = [[74, 268, 14], [112, 276, -8], [152, 270, 22], [190, 274, -16], [92, 238, 40], [132, 242, 6], [172, 238, -30], [74, 208, -12], [114, 206, 26], [152, 208, -4], [188, 204, 18], [130, 176, -20]]; const TONO = ['#f6bd60', '#c8574f', '#f3e9d8', '#7ba7a0'];
  const estrella = (c) => `<path d="M0-21l6.500 13 14.500 2-10.500 10 2.500 14.500L0 11.500-13 18.500l2.500-14.500L-21-6l14.500-2z" fill="${c}"/><path d="M0-21V-4L-6.500-8zM21-6L4-1 6.500-8zM13 18.500L2 4l8.500 0zM-13 18.500L0 11.500 0 4zM-21-6L-4-1-10.500 4z" fill="#000" opacity=".13"/>`;
  $('tarro').innerHTML = `<svg viewBox="0 0 264 330"><defs><linearGradient id="ta-v" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".16" stop-color="#fff" stop-opacity=".05"/><stop offset=".8" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".26"/></linearGradient><radialGradient id="ta-l"><stop offset="0" stop-color="#ffc873" stop-opacity=".5"/><stop offset="1" stop-color="#ffc873" stop-opacity="0"/></radialGradient></defs><ellipse cx="132" cy="220" rx="130" ry="110" fill="url(#ta-l)"/><ellipse cx="132" cy="304" rx="104" ry="12" fill="#000" opacity=".4"/><g id="tarro-e">${S.map(([x, y, g], i) => `<g class="ta-e" data-k="${i}" transform="translate(${x} ${y}) rotate(${g})">${estrella(TONO[i % 4])}</g>`).join('')}</g><path d="M62 66h140q26 22 26 52v152q0 32-32 32H68q-32 0-32-32V118q0-30 26-52z" fill="url(#ta-v)" stroke="#e8f1f6" stroke-opacity=".55" stroke-width="2.500"/><path d="M54 124q-4 60 0 132" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round" fill="none"/><g class="ta-tapa"><path d="M58 40h148v28H58z" fill="#9a6a45"/><path d="M58 40h148v8H58z" fill="#c08d62"/><path d="M58 52h148M58 59h148" stroke="#6d452b" stroke-width="1.500"/></g><path d="M52 78q80 18 160 0" stroke="#7a2a2e" stroke-width="5" fill="none"/><path d="M196 80l26 26 12-20z" fill="#f3e9d8"/><path d="M196 80l26 26" stroke="#7a2a2e" stroke-width="2"/></svg>`;
  let sacadas = memoria.lista('razonesSacadas').map(Number).filter((n) => n >= 0 && n < 12);
  $('razones').append(...TEXTOS.razones.map((t) => el('li', {}, t)));
  function tarro() {
    const n = sacadas.length; $$('.ta-e').forEach((g, i) => { g.style.display = i >= 12 - n ? 'none' : ''; }); $('razon-sacar').hidden = n === 12; $('razon-meter').hidden = !n;
    $('razon-num').textContent = !n ? '' : n < 12 ? `${n} de 12.` : 'Ya no quedan en el tarro. Quedan fuera, que son más.'; $('tira').hidden = !n; if (n) $('tira-txt').textContent = TEXTOS.razones[sacadas[n - 1]];
  }
  tarro();
  $('razon-sacar').onclick = () => {
    const quedan = TEXTOS.razones.map((_, i) => i).filter((i) => !sacadas.includes(i)); if (!quedan.length) return;
    const k = quedan.length === 1 || !quedan.includes(11) ? quedan[Math.floor(Math.random() * quedan.length)] : quedan.filter((i) => i !== 11)[Math.floor(Math.random() * (quedan.length - 1))]; // «Porque eres tú» sale siempre la última
    const g = $$('.ta-e')[11 - sacadas.length]; const de = g.getBoundingClientRect(); const tono = TONO[(11 - sacadas.length) % 4];
    sacadas.push(k); memoria.guardarLista('razonesSacadas', sacadas); tarro(); const tira = $('tira'); if (sacadas.length === 12) descubrir('razones');
    if ($('razon-sacar').hidden) $('razon-meter').focus({ preventScroll: true });
    if (quieto) return;
    const a = tira.getBoundingClientRect(); const v = el('div', { class: 'ta-vuela', 'aria-hidden': 'true', html: `<svg viewBox="-24 -24 48 48">${estrella(tono)}</svg>`, style: `left:${de.left + de.width / 2 - 24}px;top:${de.top + de.height / 2 - 24}px` }); document.body.append(v);
    $('tarro').querySelector('.ta-tapa').animate([{ transform: 'none' }, { transform: 'translate(40px,-34px) rotate(16deg)', offset: 0.3 }, { transform: 'translate(40px,-34px) rotate(16deg)', offset: 0.6 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
    const dx = a.left + 30 - de.left; const dy = a.top + a.height / 2 - de.top - de.height / 2;
    v.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.3}px,${Math.min(dy, 0) - 190}px) rotate(200deg) scale(1.500)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(540deg) scale(1.100)`, opacity: 1, offset: 0.92 }, { transform: `translate(${dx}px,${dy}px) rotate(560deg) scale(.2)`, opacity: 0 }], { duration: 900, easing: 'ease-in-out' }).finished.then(() => v.remove(), () => v.remove());
    tira.animate([{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }, { clipPath: 'inset(0 92% 0 0)', opacity: 1, offset: 0.2 }, { clipPath: 'inset(-10px -10px -20px 0)' }], { duration: 900, delay: 800, fill: 'backwards', easing: MUELLE });
  };
  $('razon-meter').onclick = () => { sacadas = []; memoria.quitar('razonesSacadas'); tarro(); $('razon-sacar').focus({ preventScroll: true }); };

  /* ── Vales (mismas claves que antes: lo canjeado sigue canjeado) ── */
  const ICONO = ["<path d=\"M6 20h52v34H6z\"/><path d=\"M6 20l4-12 50-2-2 14M18 19l6-12M34 18l6-12M48 18l6-12\"/><path d=\"M27 30l13 8-13 8z\"/>", "<path d=\"M10 34a22 22 0 0 1 44 0\"/><path d=\"M8 34h9v18H8zM47 34h9v18h-9z\"/><path d=\"M52 52q0 8-14 8\"/>", "<path d=\"M18 22h28q12 0 14 20 1 14-7 14-6 0-11-10H22q-5 10-11 10-8 0-7-14 2-20 14-20z\"/><path d=\"M21 29v10M16 34h10\"/><circle cx=\"43\" cy=\"30\" r=\"2\"/><circle cx=\"48\" cy=\"36\" r=\"2\"/>", "<circle cx=\"32\" cy=\"32\" r=\"25\"/><circle cx=\"32\" cy=\"32\" r=\"9\"/><circle cx=\"32\" cy=\"32\" r=\"1.500\"/><path d=\"M32 13a19 19 0 0 1 19 19M32 51a19 19 0 0 1-19-19\"/>", "<path d=\"M8 46a24 24 0 0 1 48 0z\"/><path d=\"M4 46h56v6H4z\"/><circle cx=\"32\" cy=\"18\" r=\"3.500\"/><path d=\"M18 40q2-9 10-12\"/>", "<path d=\"M32 6l8 17 18 2-13 13 4 19-17-9-17 9 4-19L6 25l18-2z\"/>"];
  const arrancados = new Set(memoria.lista('cajasAbiertas').map(String)); const usados = new Set(memoria.lista('valesUsados').map(String));
  TEXTOS.vales.forEach(([t, p], i) => {
    const id = String(i);
    const usar = el('button', { type: 'button', class: 'enlace', onclick: () => { const u = !usados.has(id); if (u) usados.add(id); else usados.delete(id); memoria.guardarLista('valesUsados', [...usados]); pintar(); if (u && !quieto) li.querySelector('.va-sello').animate([{ transform: 'rotate(-14deg) scale(2.600)', opacity: 0 }, { transform: 'rotate(-14deg) scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-14deg)' }], { duration: 340, easing: 'cubic-bezier(.5,0,.9,.5)' }); } });
    const cortar = el('button', { type: 'button', class: 'talon', onclick: () => { arrancados.add(id); memoria.guardarLista('cajasAbiertas', [...arrancados]); pintar(true); usar.focus({ preventScroll: true }); setTimeout(pintar, 800); } }, el('span', {}, 'Arrancar'));
    const li = el('li', { class: `vale${i === 5 ? ' oro' : ''}` }, el('div', { class: 'vale-c' }, el('span', { class: 'va-ico', 'aria-hidden': 'true', html: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round">${ICONO[i]}</svg>` }), el('small', {}, `Vale ${i + 1} de 6`), el('h4', {}, t), el('p', {}, p), usar, el('b', { class: 'va-sello', 'aria-hidden': 'true' }, 'Canjeado')), cortar);
    function pintar(volando) {
      const a = arrancados.has(id); const u = usados.has(id); li.classList.toggle('abierto', a); li.classList.toggle('usado', u); li.querySelector('.vale-c p').setAttribute('aria-hidden', String(!a));
      cortar.hidden = a && (quieto || volando !== true); // ya caído, no estorba fuera de la pantalla
      cortar.inert = a; cortar.setAttribute('aria-label', `Arrancar el vale: ${t}`); usar.hidden = !a; usar.textContent = u ? 'Canjeado. Desmarcar' : 'Marcar como canjeado';
    }
    pintar(); $('vales').append(li);
  });

  /* ── Promesas: ocho farolillos. Con los ocho encendidos, se sueltan unos cuantos ── */
  const prom = new Set(memoria.lista('promesasGuardadas').map(String).filter((x) => /^[0-7]$/.test(x)));
  const FAROL = '<svg viewBox="0 0 80 124" aria-hidden="true"><path d="M40 0v20" stroke="#6d879e" stroke-width="2"/><path d="M28 20h24l4 8H24z" fill="#8a5a3c"/><path class="fa-papel" d="M22 28h36q17 14 17 34T58 96H22Q5 82 5 62t17-34z"/><path d="M12 44h56M6 60h68M9 76h62M24 28q-10 34 0 68M40 28v68M56 28q10 34 0 68" stroke="#000" stroke-opacity=".17" stroke-width="1.500" fill="none"/><path class="fa-llama" d="M40 50q9 13 5 20a5.500 5.500 0 0 1-10 0q-4-7 5-20z"/><path d="M24 96h32l-4 8H28z" fill="#8a5a3c"/><path d="M40 104v18M34 104l-2 13M46 104l2 13" stroke="#a8433f" stroke-width="2"/></svg>';
  const contar = () => { const n = prom.size; $('promesas').classList.toggle('todas', n === 8); $('promesas-num').textContent = !n ? '' : `${n} de 8 ${n === 1 ? 'encendida' : 'encendidas'}.${n === 8 ? ' Todas. Y todas van en serio.' : ''}`; };
  $('promesas').append(...TEXTOS.promesas.map((t, i) => { const id = String(i); return el('li', { style: `--k:${i % 4};--t:${(3.6 + (i * 7) % 5 * 0.4).toFixed(1)}s` }, el('button', { type: 'button', class: 'farol', 'aria-pressed': String(prom.has(id)), onclick: (e) => {
    const si = !prom.has(id); if (si) prom.add(id); else prom.delete(id); e.currentTarget.setAttribute('aria-pressed', String(si)); memoria.guardarLista('promesasGuardadas', [...prom]); contar(); if (si && prom.size === 8) { descubrir('promesas'); soltar(); }
  } }, el('span', { class: 'fa-dib', html: FAROL }), el('span', { class: 'fa-t' }, t))); })); contar();
  function soltar() {
    if (quieto) return; const c = el('div', { class: 'sueltos', 'aria-hidden': 'true' }); document.body.append(c);
    for (let i = 0; i < 16; i++) { const g = 0.35 + Math.random() * 0.75; const f = el('i', { html: FAROL, style: `left:${3 + i * 6 + Math.random() * 3}%;width:${Math.round(62 * g)}px;filter:blur(${g < 0.55 ? 1.5 : 0}px)` }); c.append(f); f.animate([{ transform: 'translate(0,20vh)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.75 }, { transform: `translate(${Math.round(Math.random() * 120 - 60)}px,-125vh)`, opacity: 0 }], { duration: 9000 / (0.6 + g * 0.6), delay: Math.random() * 1800, fill: 'both', easing: 'cubic-bezier(.3,.1,.6,1)' }); }
    setTimeout(() => c.remove(), 13500);
  }
})();
