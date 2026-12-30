'use strict';
/* Lo escondido: nadie lo anuncia. El índice solo lleva la cuenta cuando ya ha encontrado algo. */
(() => {
  const { $, el, quieto, memoria, hallados, descubrir, baraja } = R;
  const SITIOS = 9; const vistas = () => new Set(memoria.lista('pistasTesoro').map(String)).size;
  const COSAS = [
    ['El tren que va a Cáceres', () => hallados.has('tren')], ['Una estrella de la portada que no era como las demás', () => hallados.has('estrella')],
    ['Las cinco maduixes', () => vistas() >= 5], ['La paciencia del gato', () => hallados.has('gato')], ['Lo que se ve con el cuarto a oscuras', () => hallados.has('oscuras')],
    ['El pueblo entero, encendido', () => [...hallados].filter((x) => x.startsWith('sitio-')).length >= SITIOS], ['El pueblo dentro de una bola de nieve', () => hallados.has('bola')],
    ['Las doce razones del tarro', () => hallados.has('razones')], ['Los ocho farolillos', () => hallados.has('promesas')], ['El copo que esperaba tres toques', () => hallados.has('copo-secreto')],
  ];
  function pintar() {
    const si = COSAS.map(([, f]) => f()); const n = si.filter(Boolean).length; $('hz').hidden = !n; document.body.classList.toggle('todo-hallado', n === COSAS.length);
    $('hz-lista').replaceChildren(...COSAS.map((_, i) => i).sort((a, b) => si[b] - si[a]).map((i) => el('li', { class: si[i] ? 'si' : null }, el('i', { class: 'bombilla', 'aria-hidden': 'true' }), el('span', { class: si[i] ? null : 'solo-lector' }, si[i] ? COSAS[i][0] : 'Algo por encontrar'))));
    $('hz-txt').textContent = n === COSAS.length ? 'Todo. No queda nada escondido, o eso creo.' : `${n} de ${COSAS.length}. Dónde está lo demás no te lo voy a decir.`;
  }
  pintar(); document.addEventListener('hallazgo', pintar); $('abrir-indice').addEventListener('click', pintar);

  /* La estrella de la portada: cae y trae un mensajito de los de siempre */
  const cual = baraja(TEXTOS.mensajitos.length);
  const caer = (b) => { if (quieto) return; const f = el('i', { class: 'fugaz-p', 'aria-hidden': 'true' }); b.parentNode.append(f); setTimeout(() => f.remove(), 1600); };
  $('estrella-s').onclick = () => { caer($('estrella-s')); R.aviso(TEXTOS.mensajitos[cual()]); descubrir('estrella'); };
  // Con todo encontrado, en la portada cae una de vez en cuando
  setInterval(() => { if (document.body.classList.contains('todo-hallado') && scrollY < innerHeight && !document.hidden) caer($('estrella-s')); }, 9000);
})();
