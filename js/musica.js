'use strict';
/* Capítulo 5: discos, playlist y canciones. */
(() => {
  const { $, el, descubrir, alVer } = R;
  alVer($('discos'), () => $('discos').classList.add('juntos'), { umbral: 0.45 });
  $('ver-spotify').onclick = () => {
    const c = $('spotify'); c.hidden = !c.hidden;
    if (!c.hidden && !c.firstChild) c.append(el('iframe', { src: 'https://open.spotify.com/embed/playlist/2tiBGuddUG7QdufzGYtGxS?utm_source=generator', width: '100%', height: '380', title: 'Nuestra playlist en Spotify', allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture', loading: 'lazy' }));
    $('ver-spotify').textContent = c.hidden ? 'Escucharla aquí mismo' : 'Guardar el reproductor';
  };
  $('canciones').append(...TEXTOS.canciones.map(([t, a, txt]) => el('details', { name: 'cancion' }, el('summary', {}, el('b', {}, t), el('span', {}, a)), el('p', {}, txt))));
  $('proxima').onclick = () => { $('proxima-txt').textContent = 'La próxima no la escucharemos cada uno desde su casa. La escucharemos juntos.'; descubrir('logro-musica'); };
})();
