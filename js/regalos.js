'use strict';
/* Capítulos 7, 8 y 9: vales, confesiones, promesas, deseos, cápsula y carta. */
(() => {
  const { $, $$, el, quieto, memoria, descubrir } = R;

  /* ── Vales ── */
  const abiertos = new Set(memoria.lista('cajasAbiertas').map(String)); const usados = new Set(memoria.lista('valesUsados').map(String));
  TEXTOS.vales.forEach(([t, p], i) => {
    const id = String(i);
    const usar = el('button', { type: 'button', class: 'enlace', onclick: () => { if (usados.has(id)) usados.delete(id); else usados.add(id); memoria.guardarLista('valesUsados', [...usados]); pintar(); } });
    const cortar = el('button', { type: 'button', class: 'talon', onclick: () => { abiertos.add(id); memoria.guardarLista('cajasAbiertas', [...abiertos]); pintar(); usar.focus({ preventScroll: true }); if (abiertos.size === 6) descubrir('logro-cajas'); } }, el('span', {}, 'Arrancar'));
    const li = el('li', { class: 'vale' }, el('div', { class: 'vale-c' }, el('small', {}, `Vale ${i + 1} de 6`), el('h3', {}, t), el('p', {}, p), usar), cortar);
    function pintar() {
      const a = abiertos.has(id); const u = usados.has(id); li.classList.toggle('abierto', a); li.classList.toggle('usado', u); li.querySelector('.vale-c p').setAttribute('aria-hidden', String(!a));
      cortar.hidden = a && quieto; cortar.inert = a; cortar.setAttribute('aria-label', `Arrancar el vale: ${t}`); usar.hidden = !a; usar.textContent = u ? 'Canjeado. Desmarcar' : 'Marcar como canjeado';
    }
    pintar(); $('vales').append(li);
  });

  /* ── Notas dobladas, razones y promesas ── */
  $('confesiones').append(...TEXTOS.nuncaDicho.map((t, i) => el('details', { class: 'doblada', style: `--r:${[-1.5, 1, -0.6, 1.6, -1, 0.7][i]}deg` }, el('summary', {}, `Desdoblar la nota ${i + 1}`), el('p', {}, t))));
  $('razones').append(...TEXTOS.razones.map((t) => el('li', {}, t)));
  const prom = new Set(memoria.lista('promesasGuardadas').map(String));
  const contar = () => { $('promesas-num').textContent = prom.size ? `${prom.size} de 8 ${prom.size === 1 ? 'encendida' : 'encendidas'}.${prom.size === 8 ? ' Todas. Y todas van en serio.' : ''}` : ''; };
  $('promesas').append(...TEXTOS.promesas.map((t, i) => { const id = String(i); return el('li', {}, el('button', { type: 'button', 'aria-pressed': String(prom.has(id)), onclick: (e) => { if (prom.has(id)) prom.delete(id); else prom.add(id); e.currentTarget.setAttribute('aria-pressed', String(prom.has(id))); memoria.guardarLista('promesasGuardadas', [...prom]); contar(); } }, el('i', { class: 'farol', 'aria-hidden': 'true' }), t)); })); contar();

  /* ── Deseos: se respetan los que ya hubiera guardado con la página anterior ── */
  const campos = [0, 1, 2].map((n) => $(`d-${n}`));
  const cargar = () => { const d = memoria.lista('deseos2027'); campos.forEach((c, i) => { c.value = d[i] || ''; }); $('d-veamos').value = memoria.leer('deseo') || ''; };
  cargar();
  $('deseos').onsubmit = (e) => {
    e.preventDefault(); const tres = campos.map((c) => c.value.trim()); const dia = $('d-veamos').value.trim();
    if (!tres.some(Boolean) && !dia) { $('deseos-nota').textContent = 'Escribe al menos uno. Vale cualquiera, hasta una tontería.'; return; }
    const ok = memoria.guardarLista('deseos2027', tres) && (dia ? memoria.poner('deseo', dia) : (memoria.quitar('deseo'), true));
    $('deseos-nota').textContent = ok ? 'Guardados. Cuando vuelvas seguirán aquí.' : 'Este navegador no me deja guardarlos. Prueba fuera del modo privado.';
  };
  $('deseos-borrar').onclick = () => { if (!confirm('¿Borro tus deseos de este dispositivo?')) return; memoria.quitar('deseos2027'); memoria.quitar('deseo'); cargar(); $('deseos-nota').textContent = 'Borrados.'; };

  /* ── Cápsula ── */
  const llegada = new Date(2027, 11, 1); const falta = Math.ceil((llegada - new Date()) / 864e5); const yaEs = falta <= 0;
  $('cap-estado').textContent = yaEs ? 'Ya es la hora. Esto llevaba esperándote desde la Navidad de 2026.' : `He dejado algo aquí dentro pensado para diciembre de 2027. Faltan ${falta} días. Si la curiosidad te puede, no se lo cuento a nadie.`;
  $('cap-abrir').textContent = yaEs ? 'Abrir la cápsula' : 'Romper el sello antes de tiempo';
  const capsula = (abierta, foco) => { $('cap-cerrada').hidden = abierta; $('cap-abierta').hidden = !abierta; if (foco) (abierta ? $('cap-cerrar') : $('cap-abrir')).focus({ preventScroll: true }); };
  capsula(memoria.leer('capsulaAbierta') === 'true');
  $('cap-abrir').onclick = () => { memoria.poner('capsulaAbierta', 'true'); capsula(true, true); descubrir('logro-capsula'); };
  $('cap-cerrar').onclick = () => { memoria.quitar('capsulaAbierta'); capsula(false, true); };
  $('nota-2027').value = memoria.leer('notaCapsula') || '';
  $('cap-nota').onsubmit = (e) => { e.preventDefault(); const t = $('nota-2027').value.trim(); if (!t) { memoria.quitar('notaCapsula'); $('nota-estado').textContent = 'La nota está en blanco.'; return; } $('nota-estado').textContent = memoria.poner('notaCapsula', t) ? 'Dentro. Nos vemos en diciembre de 2027.' : 'Este navegador no me deja guardarla. Prueba fuera del modo privado.'; };

  /* ── Carta ── */
  const carta = $('carta');
  const abrirCarta = (foco) => { carta.classList.add('leida'); if (foco) { $('papel').tabIndex = -1; $('papel').focus({ preventScroll: true }); $('papel').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); } };
  if (memoria.leer('cartaAbierta') === 'true') abrirCarta();
  $('sobre').onclick = () => { memoria.poner('cartaAbierta', 'true'); carta.classList.add('abriendo'); setTimeout(() => { carta.classList.remove('abriendo'); abrirCarta(true); }, quieto ? 0 : 750); };
  $('imprimir').onclick = () => { document.body.classList.add('imprimir-carta'); print(); };
  addEventListener('afterprint', () => document.body.classList.remove('imprimir-carta'));
})();
