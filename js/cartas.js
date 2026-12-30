'use strict';
/* La carta larga, las cortas, las que tienen fecha y los vales. */
(() => {
  const { $, el, quieto, memoria, abrir } = R;

  /* ── La carta: sale del sobre, se despliega, y una vela se va gastando mientras la lee ── */
  const carta = $('carta'); const papel = $('papel');
  function abrirCarta(foco) {
    carta.classList.add('leida'); document.dispatchEvent(new Event('recolocar'));
    if (!foco) return;
    papel.tabIndex = -1; papel.focus({ preventScroll: true }); papel.scrollIntoView({ block: 'start', behavior: 'auto' });
    if (!quieto) papel.animate([{ clipPath: 'inset(0 0 calc(100% - 34vh) 0)', transform: 'translateY(26px)', opacity: 0.4 }, { clipPath: 'inset(0 0 calc(100% - 34vh) 0)', transform: 'none', opacity: 1, offset: 0.3 }, { clipPath: 'inset(0 0 calc(100% - 68vh) 0)', offset: 0.62 }, { clipPath: 'inset(0 0 calc(100% - 110vh) 0)' }], { duration: 1500, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }
  if (memoria.leer('cartaAbierta') === 'true') abrirCarta();
  let abriendo = false;
  $('sobre').onclick = () => { if (abriendo) return; abriendo = true; memoria.poner('cartaAbierta', 'true'); carta.classList.add('abriendo'); setTimeout(() => { abriendo = false; carta.classList.remove('abriendo'); abrirCarta(true); }, quieto ? 0 : 1500); };
  $('doblar').onclick = () => { memoria.quitar('cartaAbierta'); carta.classList.remove('leida'); $('sobre').focus({ preventScroll: true }); $('sobre').scrollIntoView({ block: 'center', behavior: 'auto' }); document.dispatchEvent(new Event('recolocar')); };
  let rafV = 0; const vela = () => { rafV = 0; const q = papel.getBoundingClientRect(); if (!q.height || q.bottom < -200 || q.top > innerHeight) return; $('vela').style.setProperty('--q', Math.max(0, Math.min(1, (innerHeight * 0.5 - q.top) / q.height)).toFixed(3)); };
  addEventListener('scroll', () => { if (!rafV) rafV = requestAnimationFrame(vela); }, { passive: true });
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
  const cortas = [];
  TEXTOS.cartas.forEach(([id, t, p, boton, accion]) => {
    const k = String(id); const marca = el('span', { class: 's-fav' });
    const pintar = () => { marca.textContent = favs.has(k) ? 'Guardada' : ''; }; pintar();
    const abrirla = () => {
      const fav = el('button', { type: 'button', class: 'enlace', 'aria-pressed': String(favs.has(k)), onclick: () => { if (favs.has(k)) favs.delete(k); else favs.add(k); memoria.guardarLista('cartasFavoritas', [...favs]); fav.setAttribute('aria-pressed', String(favs.has(k))); fav.textContent = favs.has(k) ? 'Quitarla de las guardadas' : 'Guardármela'; pintar(); } }, favs.has(k) ? 'Quitarla de las guardadas' : 'Guardármela');
      const extra = !accion ? null : el('button', { type: 'button', class: 'btn', onclick: () => { document.querySelectorAll('dialog[open]').forEach((x) => x.close()); if (accion === 'llamada') abrir($('s-llamada')); else if (accion === 'musica') R.musica.poner(); else R.sacar(); } }, boton);
      leer(t, p, el('div', { class: 'fila' }, ...[extra, fav].filter(Boolean)));
    };
    $('sobres').append(el('li', {}, el('button', { type: 'button', class: 'sobrecito', onclick: abrirla }, el('span', { class: 's-t' }, t), marca)));
    cortas.push({ t, lista: true, abrir: abrirla, get fav() { return favs.has(k); } });
  });

  /* ── Con fecha: se abren ese día y ya se quedan abiertas ── */
  const abiertas = new Set(memoria.lista('fechasAbiertas'));
  let selladas = [];
  const conFecha = () => {
    selladas = [];
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    $('fechas').replaceChildren(...TEXTOS.fechas.map(([id, dia, t, p]) => {
      const [a, m, x] = dia.split('-').map(Number); const falta = Math.round((new Date(a, m - 1, x) - hoy) / 864e5);
      const lista = falta <= 0 || abiertas.has(id); const cuando = R.fecha(`${x}/${m}/${a}`); const abrirla = () => { abiertas.add(id); memoria.guardarLista('fechasAbiertas', [...abiertas]); leer(t, p); };
      selladas.push({ t, lista, abrir: abrirla, estado: `«${t}» se abre el ${cuando}. ${falta === 1 ? 'Es mañana.' : `Faltan ${falta} días.`}` });
      const li = el('li', { class: lista ? 'lista' : null }, el('p', { class: 'fe-dia' }, cuando), el('p', { class: 'fe-t' }, t));
      if (lista) li.append(el('button', { type: 'button', class: 'btn', onclick: abrirla }, 'Abrirla'));
      else li.append(el('p', { class: 'fe-falta' }, falta === 1 ? 'Mañana.' : `Faltan ${falta} días.`));
      return li;
    }));
  };
  conFecha(); R.alCambiarDia(conFecha);
  /** Correos usa las mismas cartas: las cortas y las que llevan fecha */
  R.buzon = () => [...cortas, ...selladas];
})();
