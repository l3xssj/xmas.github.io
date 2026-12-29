'use strict';
/* Capítulo 4: museo y habitación. */
(() => {
  const { $, $$, el, descubrir } = R;
  const P = TEXTOS.museo;
  function pieza(i, tocada) {
    const [k, t, txt] = P[i];
    $('pieza').innerHTML = ARTE.piezas[k]; $('pz-t').textContent = t; $('pz-p').textContent = txt;
    $$('#piezas button').forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    if (tocada) {
      descubrir('logro-museo');
      if (!R.quieto) $('pieza').animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'ease-out' });
    }
  }
  $('piezas').append(...P.map(([k, t], i) => el('button', { type: 'button', onclick: () => pieza(i, true) }, el('span', { html: ARTE.piezas[k], 'aria-hidden': 'true' }), t)));
  pieza(0);

  /* ── Habitación ── */
  const cuarto = $('cuarto'); const cielo = $('constelacion'); const txt = $('cuarto-txt'); const tocadas = new Set();
  const E = TEXTOS.estrellas;
  cielo.innerHTML = `<svg viewBox="0 0 100 62" preserveAspectRatio="none"><polyline points="${E.map((e) => `${e[1]},${e[2]}`).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`;
  E.forEach(([t, x, y, frase]) => cielo.append(el('button', { type: 'button', class: 'estrella', style: `left:${x}%;top:${y / 0.62}%`, onclick: () => { decir(t, frase); descubrir('logro-universo'); } }, el('i', { 'aria-hidden': 'true' }), el('span', {}, t))));
  function decir(titulo, frase, accion) {
    txt.replaceChildren(el('p', {}, titulo ? el('b', {}, `${titulo}. `) : null, frase));
    if (accion) {
      const [t, a] = accion;
      if (a.startsWith('#')) txt.append(el('a', { class: 'btn-2', href: a }, t));
      else txt.append(el('button', { type: 'button', class: 'btn-2', onclick: () => { if (a === 'musica') txt.firstChild.textContent = R.musica.alternar(); else { $('sacar').scrollIntoView({ block: 'center' }); R.sacarFoto(); $('sacar').focus({ preventScroll: true }); } } }, t));
    }
  }
  function luz(encendida) {
    cuarto.classList.toggle('a-oscuras', !encendida); cielo.setAttribute('aria-hidden', String(encendida)); cielo.inert = encendida;
    $$('.punto', cuarto).forEach((b) => { if (b.dataset.cosa !== 'lampara') b.inert = !encendida; });
  }
  cielo.inert = true;
  $$('[data-cosa]', cuarto).forEach((b) => {
    b.onclick = () => {
      const [t, frase, accion] = TEXTOS.cuarto[b.dataset.cosa]; tocadas.add(b.dataset.cosa);
      if (b.dataset.cosa === 'lampara') {
        const apagar = !cuarto.classList.contains('a-oscuras'); luz(!apagar);
        if (apagar) decir('', 'Aunque se apague la luz, aquí sigo. Y mira la pared: cada estrella es algo nuestro.'); else decir(t, frase);
        return;
      }
      decir(t, frase, accion);
    };
  });
  // En pantallas estrechas la escena se arrastra: se empieza por el centro
  $$('.paneo').forEach((p) => R.alVer(p, () => { p.scrollLeft = (p.scrollWidth - p.clientWidth) * 0.42; }));
})();
