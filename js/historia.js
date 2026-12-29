'use strict';
/* Capítulos 1 y 2: los años y la distancia. */
(() => {
  const { $, el, quieto, FOTOS, verFoto, alt, alVer } = R;

  /* ── Años ── */
  const pasos2020 = [['instagram', 'Un amigo tuyo nos presentó y nos seguimos en Instagram.'], ['discord', 'Hablando y hablando, nos pasamos a Discord.'], ['fortnite', 'Cayeron las primeras partidas de Fortnite…'], ['rocket', '…y las de Rocket League. Sin comentarios sobre el marcador.']];
  Object.entries(TEXTOS.anios).forEach(([anio, [titulo, texto]]) => {
    const suyas = FOTOS.map((f, i) => i).filter((i) => String(FOTOS[i].anio) === anio);
    const li = el('li', { class: `anio a-${anio}` },
      el('h3', {}, anio),
      el('i', { class: 'bombilla grande', 'aria-hidden': 'true' }),
      el('div', { class: 'anio-txt' }, el('p', { class: 'anio-t' }, titulo), el('p', {}, texto)));
    const caja = li.lastChild;
    if (anio === '2020') caja.append(el('ol', { class: 'pasos' }, ...pasos2020.map(([k, t]) => el('li', {}, el('span', { html: ARTE.piezas[k], 'aria-hidden': 'true' }), el('p', {}, t)))));
    if (suyas.length) {
      caja.append(el('div', { class: 'anio-fotos' }, ...[...suyas].sort((a, b) => FOTOS[b].alto / FOTOS[b].ancho - FOTOS[a].alto / FOTOS[a].ancho).slice(0, 5).map((n, k) => el('button', { type: 'button', style: `--r:${[-3, 2, -1.5, 3, -2][k]}deg`, 'aria-label': `Ver: ${alt(FOTOS[n])}`, onclick: () => verFoto(suyas, suyas.indexOf(n)) }, el('img', { src: FOTOS[n].mini, alt: '', loading: 'lazy', decoding: 'async', width: 360, height: Math.round(360 * FOTOS[n].alto / FOTOS[n].ancho) })))),
        el('button', { type: 'button', class: 'btn-2', onclick: () => verFoto(suyas) }, `Abrir las ${suyas.length} capturas de ${anio}`));
    }
    $('anios').append(li);
    alVer(li.querySelector('.bombilla'), () => li.classList.add('encendido'), { margen: '0px 0px -42% 0px' });
  });
  $('bombilla-rota').onclick = () => { $('rota-txt').textContent = document.body.classList.contains('abrazo-dado') ? 'Esta era la del primer abrazo. Mira qué bien le sienta estar encendida.' : TEXTOS.bombillaRota; $('bombilla-rota').classList.add('tocada'); };

  /* ── Mapa ── */
  const M = MAPA; const [ax, ay] = M.caceres; const [lx, ly] = M.catC; const cx = (ax + lx) / 2; const cy = Math.min(ay, ly) - 120;
  const en = (t) => [(1 - t) ** 2 * lx + 2 * t * (1 - t) * cx + t * t * ax, (1 - t) ** 2 * ly + 2 * t * (1 - t) * cy + t * t * ay];
  const n = TEXTOS.distancia.length;
  const focos = TEXTOS.distancia.map((_, i) => { const [x, y] = en((i + 1) / (n + 1)); return `<g class="mb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="halo" r="46" cy="12" fill="url(#brillo)"/><path class="casq" d="M-5-3H5V8H-5z"/><path class="vid" d="M0 32C-12 22-11 8 0 8S12 22 0 32z"/></g>`; }).join('');
  $('mapa').innerHTML = `<svg viewBox="-10 -20 1030 800" role="img" aria-label="Mapa de la península: Cáceres, al oeste, y Cataluña, al nordeste, unidas por un cable de luces"><path class="pt" d="${M.portugal}"/><path class="es" d="${M.espana}"/><path class="in" d="${M.inner}"/><path class="reg r-ext" d="${M.ext}"/><path class="reg r-cat" d="${M.cat}"/><path class="cable" d="M${lx} ${ly}Q${cx} ${cy} ${ax} ${ay}"/>${focos}<g class="sitio-m"><circle cx="${ax}" cy="${ay}" r="9"/><text x="${ax - 4}" y="${ay + 52}" text-anchor="middle">Cáceres</text></g><g class="sitio-m"><circle cx="${lx}" cy="${ly}" r="9"/><text x="${lx + 6}" y="${ly + 54}" text-anchor="middle">Cataluña</text></g></svg>`;
  let k = 0;
  const etiquetas = ['Encender la primera luz', 'Encender la siguiente', 'Otra más', 'Otra', 'La última de aquí'];
  $('mandar-luz').onclick = () => {
    if (k >= n) { document.getElementById('recuerdos').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); return; }
    $('mapa').querySelectorAll('.mb')[k].classList.add('si');
    $('luces-lista').append(el('li', {}, TEXTOS.distancia[k]));
    k++;
    $('mandar-luz').textContent = k < n ? etiquetas[k] : 'Seguir';
    if (k === n) $('mapa').classList.add('unido');
  };
})();
