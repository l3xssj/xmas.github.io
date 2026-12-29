'use strict';
/* La carta larga, las cortas, las que tienen fecha y los vales. */
(() => {
  const { $, el, quieto, memoria, abrir } = R;

  /* ── La carta ── */
  const carta = $('carta');
  const abrirCarta = (foco) => { carta.classList.add('leida'); if (foco) { $('papel').tabIndex = -1; $('papel').focus({ preventScroll: true }); $('papel').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); } };
  if (memoria.leer('cartaAbierta') === 'true') abrirCarta();
  $('sobre').onclick = () => { memoria.poner('cartaAbierta', 'true'); carta.classList.add('abriendo'); setTimeout(() => { carta.classList.remove('abriendo'); abrirCarta(true); }, quieto ? 0 : 750); };
  $('imprimir').onclick = () => { document.body.classList.add('imprimir-carta'); print(); };
  addEventListener('afterprint', () => document.body.classList.remove('imprimir-carta'));

  /* ── Una carta corta, en su papel ── */
  const d = $('s-carta');
  function leer(titulo, parrafos, ...pie) {
    $('t-carta').textContent = titulo;
    $('cc').replaceChildren(...parrafos.map((p) => el('p', {}, p)), el('p', { class: 'firma' }, 'Lex'), ...pie);
    abrir(d);
  }
  const favs = new Set(memoria.lista('cartasFavoritas').map(String));
  TEXTOS.cartas.forEach(([id, t, p, boton, accion]) => {
    const k = String(id); const marca = el('span', { class: 's-fav' });
    const pintar = () => { marca.textContent = favs.has(k) ? 'Guardada' : ''; }; pintar();
    $('sobres').append(el('li', {}, el('button', { type: 'button', class: 'sobrecito', onclick: () => {
      const fav = el('button', { type: 'button', class: 'enlace', 'aria-pressed': String(favs.has(k)), onclick: () => { if (favs.has(k)) favs.delete(k); else favs.add(k); memoria.guardarLista('cartasFavoritas', [...favs]); fav.setAttribute('aria-pressed', String(favs.has(k))); fav.textContent = favs.has(k) ? 'Quitarla de las guardadas' : 'Guardármela'; pintar(); } }, favs.has(k) ? 'Quitarla de las guardadas' : 'Guardármela');
      const extra = !accion ? null : el('button', { type: 'button', class: 'btn', onclick: () => { d.close(); if (accion === 'llamada') abrir($('s-llamada')); else R.sacar(); } }, boton);
      leer(t, p, el('div', { class: 'fila' }, ...[extra, fav].filter(Boolean)));
    } }, el('span', { class: 's-t' }, t), marca)));
  });

  /* ── Con fecha: se abren ese día y ya se quedan abiertas ── */
  const abiertas = new Set(memoria.lista('fechasAbiertas'));
  const conFecha = () => {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    $('fechas').replaceChildren(...TEXTOS.fechas.map(([id, dia, t, p]) => {
      const [a, m, x] = dia.split('-').map(Number); const falta = Math.round((new Date(a, m - 1, x) - hoy) / 864e5);
      const lista = falta <= 0 || abiertas.has(id); const cuando = R.fecha(`${x}/${m}/${a}`);
      const li = el('li', { class: lista ? 'lista' : null }, el('p', { class: 'fe-dia' }, cuando), el('p', { class: 'fe-t' }, t));
      if (lista) li.append(el('button', { type: 'button', class: 'btn', onclick: () => { abiertas.add(id); memoria.guardarLista('fechasAbiertas', [...abiertas]); leer(t, p); } }, 'Abrirla'));
      else li.append(el('p', { class: 'fe-falta' }, falta === 1 ? 'Mañana.' : `Faltan ${falta} días.`));
      return li;
    }));
  };
  conFecha(); R.alCambiarDia(conFecha);

  /* ── Vales (mismas claves que antes: lo canjeado sigue canjeado) ── */
  const arrancados = new Set(memoria.lista('cajasAbiertas').map(String)); const usados = new Set(memoria.lista('valesUsados').map(String));
  TEXTOS.vales.forEach(([t, p], i) => {
    const id = String(i);
    const usar = el('button', { type: 'button', class: 'enlace', onclick: () => { if (usados.has(id)) usados.delete(id); else usados.add(id); memoria.guardarLista('valesUsados', [...usados]); pintar(); } });
    const cortar = el('button', { type: 'button', class: 'talon', onclick: () => { arrancados.add(id); memoria.guardarLista('cajasAbiertas', [...arrancados]); pintar(true); usar.focus({ preventScroll: true }); setTimeout(pintar, 800); } }, el('span', {}, 'Arrancar'));
    const li = el('li', { class: 'vale' }, el('div', { class: 'vale-c' }, el('small', {}, `Vale ${i + 1} de 6`), el('h4', {}, t), el('p', {}, p), usar), cortar);
    function pintar(volando) {
      const a = arrancados.has(id); const u = usados.has(id); li.classList.toggle('abierto', a); li.classList.toggle('usado', u); li.querySelector('.vale-c p').setAttribute('aria-hidden', String(!a));
      cortar.hidden = a && (quieto || volando !== true); // ya caído, no estorba fuera de la pantalla
      cortar.inert = a; cortar.setAttribute('aria-label', `Arrancar el vale: ${t}`); usar.hidden = !a; usar.textContent = u ? 'Canjeado. Desmarcar' : 'Marcar como canjeado';
    }
    pintar(); $('vales').append(li);
  });
})();
