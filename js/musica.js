'use strict';
/* Discos, playlist, tocadiscos y las fundas de las canciones. Las fundas son dibujos propios: no son las portadas de los discos. */
(() => {
  const { $, $$, el, alVer, quieto } = R;
  alVer($('discos'), () => $('discos').classList.add('juntos'), { umbral: 0.45 });
  alVer($('musica').querySelector('.minutos'), () => $('musica').querySelector('.minutos').classList.add('crece'), { umbral: 0.6 });
  // El reproductor de Spotify solo se carga si ella lo pide
  $('ver-spotify').onclick = () => {
    const c = $('spotify'); c.hidden = !c.hidden;
    if (!c.hidden && !c.firstChild) c.append(el('iframe', { src: 'https://open.spotify.com/embed/playlist/2tiBGuddUG7QdufzGYtGxS?utm_source=generator', width: '100%', height: '380', title: 'Nuestra playlist en Spotify', allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', loading: 'lazy' }));
    $('ver-spotify').textContent = c.hidden ? 'Escucharla aquí mismo' : 'Guardar el reproductor';
  };

  /* ── Tocadiscos: es otro mando de la misma canción de fondo, así nunca suenan dos a la vez ── */
  $('plato-luces').append(...Array.from({ length: 13 }, (_, i) => el('i', { style: `--i:${i};--a:${(0.35 + Math.abs(Math.sin(i * 1.7)) * 0.65).toFixed(2)}` })));
  $('plato-play').onclick = () => R.musica.alternar();
  document.addEventListener('musica', (e) => { $('plato-play').textContent = e.detail ? 'Levantar la aguja' : 'Poner la aguja'; });

  /* ── Siete fundas ── */
  const D = {
    puerta: '<path d="M0 0h200v200H0z" fill="#2b2140"/><path d="M0 150h200v50H0z" fill="#1d162d"/><path d="M62 40h76v112H62z" fill="#120d1e"/><path d="M84 46l48-6v112l-48-4z" fill="#f6bd60"/><path d="M62 40l30 12v108l-30-8z" fill="#5b3f6b"/><circle cx="86" cy="104" r="3" fill="#f6bd60"/><path d="M84 148l48 4 44 48H66z" fill="#f6bd60" opacity=".28"/><path d="M30 60q8-10 16 0M150 34q8-10 16 0" stroke="#f3e9d8" stroke-width="3" fill="none" opacity=".6"/>',
    medusa: '<path d="M0 0h200v200H0z" fill="#10394a"/><circle cx="100" cy="86" r="66" fill="#1b5a6d"/><path d="M52 92q0-52 48-52t48 52q-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0-8 10-16 0z" fill="#ffc7b0"/><path d="M66 78q4-24 26-28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/><path d="M68 98q-12 24 2 44t-4 40M88 98q-10 28 4 46t-2 44M110 98q12 26-2 48t6 42M132 98q12 22-2 42t6 38" stroke="#ff9d8a" stroke-width="4.500" stroke-linecap="round" fill="none"/>',
    mp3: '<path d="M0 0h200v200H0z" fill="#e9b7c4"/><path d="M0 200L200 0v200z" fill="#e2a0b3"/><g transform="rotate(-9 100 100)"><rect x="58" y="30" width="84" height="140" rx="14" fill="#f8f1ea"/><rect x="68" y="42" width="64" height="48" rx="5" fill="#2a2340"/><path d="M78 76v-16l8-4v16M92 72v-20l8-4v20" stroke="#f6bd60" stroke-width="3" fill="none"/><circle cx="80" cy="77" r="4" fill="#f6bd60"/><circle cx="94" cy="73" r="4" fill="#f6bd60"/><circle cx="100" cy="129" r="27" fill="#d7c8c0"/><circle cx="100" cy="129" r="10" fill="#f8f1ea"/><path d="M97 124l9 5-9 5z" fill="#2a2340"/></g>',
    gotas: '<path d="M0 0h200v200H0z" fill="#15151b"/><path d="M0 0h200v44q-10 26-20 0-8 60-18 0-12 20-22 0-6 96-18 0-12 34-22 0-8 70-20 0-10 24-22 0-6 42-18 0-10 18-20 0-10 14-20-6z" fill="#c8403f"/><path d="M122 154q9 13 0 20-9-7 0-20zM162 116q7 10 0 16-7-6 0-16zM80 130q7 10 0 16-7-6 0-16z" fill="#c8403f"/><path d="M84 190q38-10 76 0" stroke="#c8403f" stroke-width="3" fill="none" opacity=".5"/>',
    luna: '<path d="M0 0h200v200H0z" fill="#101c3a"/><g fill="#f3e9d8"><circle cx="30" cy="36" r="1.600"/><circle cx="168" cy="28" r="2"/><circle cx="178" cy="150" r="1.600"/><circle cx="24" cy="150" r="2"/><circle cx="60" cy="178" r="1.400"/><circle cx="142" cy="60" r="1.300"/></g><circle cx="100" cy="100" r="42" fill="#f1ead9"/><path d="M100 58a42 42 0 0 1 0 84 54 54 0 0 0 0-84z" fill="#d8cbb0"/><circle cx="86" cy="86" r="8" fill="#ddd0b5"/><circle cx="96" cy="118" r="6" fill="#ddd0b5"/><ellipse cx="100" cy="100" rx="82" ry="25" fill="none" stroke="#f6bd60" stroke-width="2.500" stroke-dasharray="7 7" transform="rotate(-20 100 100)"/><path d="M170 66l13-5-4 13-4-5z" fill="#f6bd60"/>',
    fusion: '<path d="M0 0h200v200H0z" fill="#efe2c8"/><circle cx="76" cy="100" r="52" fill="#f6bd60"/><circle cx="124" cy="100" r="52" fill="#a8433f"/><path d="M100 54a52 52 0 0 1 0 92 52 52 0 0 1 0-92z" fill="#7a2a2e"/><path d="M100 84q-9-9-14 0-3 10 14 20 17-10 14-20-5-9-14 0z" fill="#ffe9c9"/>',
    nueva: '<path d="M0 0h200v200H0z" fill="#d9ccb3"/><path d="M0 0h200v200H0z" fill="none" stroke="#b9a988" stroke-width="10"/><circle cx="100" cy="100" r="58" fill="none" stroke="#8f7f63" stroke-width="3" stroke-dasharray="9 9"/><circle cx="100" cy="100" r="17" fill="none" stroke="#8f7f63" stroke-width="3" stroke-dasharray="6 6"/><path d="M42 172h116" stroke="#8f7f63" stroke-width="2.500" stroke-dasharray="3 7"/>',
  };
  const orden = ['puerta', 'medusa', 'mp3', 'gotas', 'luna', 'fusion', 'nueva']; const caja = $('canciones'); const abierta = $('cancion-abierta');
  const dibujo = (k) => `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${D[orden[k]]}</svg>`;
  function poner(k, mover) {
    const [t, a, txt] = TEXTOS.canciones[k]; $$('button', caja).forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    abierta.replaceChildren(el('div', { class: `ca-disco${k === 6 ? ' vacio' : ''}`, 'aria-hidden': 'true' }, el('i'), el('span', { html: dibujo(k) })), el('div', { class: 'ca-txt' }, el('h4', {}, t), el('p', { class: 'ca-de' }, a), el('p', {}, txt)));
    if (mover && !quieto) { abierta.querySelector('span').animate([{ transform: 'translateY(34px) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); abierta.querySelector('i').animate([{ transform: 'translateX(-46%) rotate(-160deg)' }, { transform: 'none' }], { duration: 900, delay: 160, fill: 'backwards', easing: 'cubic-bezier(.3,.8,.2,1)' }); }
  }
  caja.append(...TEXTOS.canciones.map(([t, a], k) => el('button', { type: 'button', class: 'funda', 'aria-label': `${t}, de ${a}`, 'aria-pressed': 'false', style: `--k:${k}`, onclick: () => { poner(k, true); if (abierta.getBoundingClientRect().bottom > innerHeight) abierta.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); } }, el('span', { class: 'funda-dib', html: dibujo(k) }), el('b', {}, t), el('small', {}, a))));
  poner(0);
})();
