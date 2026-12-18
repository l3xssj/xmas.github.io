'use strict';
/* Recuerdos: todas las capturas de assets/fotos (generadas por scripts/fotos.py) repartidas por el regalo.
   Cada experiencia usa la misma lista, así que si existe en fotos.js aparece aquí. */
(() => {
  const FOTOS = Array.isArray(window.FOTOS) ? window.FOTOS : [];
  const $ = (id) => document.getElementById(id);
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const porArchivo = Object.fromEntries(FOTOS.map((f, i) => [f.archivo, i]));
  const imaginada = (f) => f.tipo === 'imaginada';
  const fechas = (f) => (imaginada(f) ? 'Sin fecha: es imaginada' : !f.fechas.length ? 'Fecha no visible en la captura' : f.fechas.length === 1 ? f.fechas[0] : `${f.fechas[0]} – ${f.fechas[f.fechas.length - 1]}`);
  const quien = (f) => (imaginada(f) ? 'Polaroid imaginada · si nos hubiéramos conocido de pequeños' : f.autor === 'Lex' ? 'Mensajes míos que guardaste tú' : 'Palabras tuyas guardadas con estrella');
  const alt = (f) => imaginada(f) ? `Polaroid imaginada de dos niños, como si nos hubiéramos conocido de pequeños: «${f.cita}»` : `Captura de mensajes de ${f.autor === 'Lex' ? 'Lex' : 'Ale'} (${fechas(f)}): «${f.cita}»`;
  const corto = (t, n = 70) => (t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t);
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const logro = (id) => { if (typeof desbloquearLogro === 'function') desbloquearLogro(id); };
  const confeti = (n) => { if (typeof lanzarConfetti === 'function') lanzarConfetti(n); };

  const itemFoto = (f) => ({
    src: f.web, mini: f.mini, original: f.original, alt: alt(f), color: f.color,
    pie: `<span class="pie-quien">${esc(quien(f))}</span><span class="pie-fecha">${esc(fechas(f))}</span><q>${esc(f.cita)}</q>`,
  });
  const LISTA = FOTOS.map(itemFoto);

  /* ── Visor a pantalla completa (compartido por todo el regalo) ── */
  const visor = $('visor');
  const vImg = $('visor-img');
  const vFondo = visor.querySelector('.visor-fondo');
  let vLista = [], vI = 0, vOrigen = null;
  function vPintar(dir = 0) {
    const it = vLista[vI];
    vImg.classList.remove('cargada');
    vImg.style.setProperty('--desde', dir > 0 ? '40px' : dir < 0 ? '-40px' : '0px');
    vImg.onload = () => vImg.classList.add('cargada');
    vImg.src = it.src;
    vImg.alt = it.alt;
    $('visor-pie').innerHTML = it.pie || '';
    $('visor-cuenta').textContent = vLista.length > 1 ? `${vI + 1} / ${vLista.length}` : '';
    $('visor-original').href = it.original || it.src;
    vFondo.style.backgroundImage = `url("${it.mini || it.src}")`;
    visor.style.setProperty('--tono', it.color || '#1b1630');
    $('visor-ant').hidden = $('visor-sig').hidden = vLista.length < 2;
    [vI - 1, vI + 1].forEach((j) => { const v = vLista[(j + vLista.length) % vLista.length]; if (v) new Image().src = v.src; });
  }
  function mover(d) { if (vLista.length < 2) return; vI = (vI + d + vLista.length) % vLista.length; vPintar(d); }
  function abrirVisor(lista, i = 0) {
    if (!lista.length) return;
    vLista = lista; vI = i; vOrigen = document.activeElement;
    vPintar();
    if (!visor.open) { if (typeof visor.showModal === 'function') visor.showModal(); else visor.setAttribute('open', ''); }
    document.documentElement.classList.add('modal-abierto');
    $('visor-cerrar').focus({ preventScroll: true });
  }
  function cerrarVisor() { if (typeof visor.close === 'function' && visor.open) visor.close(); else visor.removeAttribute('open'); }
  visor.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-abierto');
    if (vOrigen && document.contains(vOrigen)) vOrigen.focus({ preventScroll: true });
  });
  $('visor-cerrar').onclick = cerrarVisor;
  $('visor-ant').onclick = () => mover(-1);
  $('visor-sig').onclick = () => mover(1);
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
  });
  visor.addEventListener('click', (e) => { if (e.target === visor || e.target === vFondo) cerrarVisor(); });
  let toqueX = null;
  visor.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX; toqueX = null;
    if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
  });
  window.Visor = { abrir: abrirVisor, cerrar: cerrarVisor, fotos: LISTA };
  window.abrirRecuerdo = (i) => abrirVisor(LISTA, i);

  const imgMini = (f, cargaPerezosa = true) => `<img src="${f.mini}" width="${f.ancho}" height="${f.alto}" ${cargaPerezosa ? 'loading="lazy"' : ''} decoding="async" alt="${esc(alt(f))}" style="background:${f.color}">`;

  /* ── A. Álbum de los seis inviernos: todas, agrupadas por año visible ── */
  const ESTILOS = ['polaroid', 'cinta', 'marco', 'polaroid', 'impresa', 'cinta', 'marco'];
  const GRUPOS = [[2024, '2024', 'Las primeras capturas que guardamos'], [2025, '2025', 'Un año más, de la manita'], [2026, '2026', 'El año de los seis inviernos'], [null, 'Sin fecha', 'En estas no se ve la fecha, así que no me la invento'], ['imaginada', 'Polaroids imaginadas', 'Cómo habría sido conocernos de pequeños']];
  const album = $('album');
  if (album) {
    album.innerHTML = GRUPOS.map(([anio, titulo, lema]) => {
      const fotos = FOTOS.map((f, i) => [f, i]).filter(([f]) => f.anio === anio);
      if (!fotos.length) return '';
      return `<div class="album-anio" data-anio="${anio ?? 'sin'}"><header class="album-cabecera"><h3>${titulo}</h3><p class="mano">${lema}</p><span>${fotos.length} ${fotos.length === 1 ? 'recuerdo' : 'recuerdos'}</span></header><div class="album-grid">${fotos.map(([f, i]) => {
        const estilo = imaginada(f) ? 'impresa' : ESTILOS[i % ESTILOS.length];
        const giro = ((hash(f.id) - 0.5) * 5).toFixed(2);
        return `<figure class="foto-album ${estilo}" style="--r:${giro}deg" data-i="${i}"><button type="button" class="foto-boton" aria-label="Ver en grande: ${esc(fechas(f))}">${imgMini(f)}</button><figcaption><time>${esc(fechas(f))}</time><span>${esc(corto(f.cita))}</span></figcaption></figure>`;
      }).join('')}</div></div>`;
    }).join('');
    album.addEventListener('click', (e) => { const fig = e.target.closest('.foto-album'); if (fig) abrirVisor(LISTA, +fig.dataset.i); });

    const filtros = $('album-filtros');
    const opciones = [['todas', 'Todas']].concat(GRUPOS.filter(([a]) => FOTOS.some((f) => f.anio === a)).map(([a, t]) => [String(a ?? 'sin'), t]));
    filtros.innerHTML = opciones.map(([v, t], i) => `<button type="button" data-filtro="${v}" aria-pressed="${i === 0}">${t}</button>`).join('');
    filtros.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      filtros.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      album.querySelectorAll('.album-anio').forEach((g) => { g.hidden = b.dataset.filtro !== 'todas' && g.dataset.anio !== b.dataset.filtro; });
    });

    /* Control interno: compara lo que hay en fotos.js con lo que realmente se ha pintado y cargado. */
    const figuras = album.querySelectorAll('.foto-album');
    const control = { encontradas: FOTOS.length, incorporadas: figuras.length, originales: FOTOS.filter((f) => f.original).length, optimizadas: FOTOS.filter((f) => f.web && f.mini).length, conError: 0, pendientes: FOTOS.length - figuras.length, cargadas: 0 };
    const pintarControl = () => {
      const ok = control.incorporadas === control.encontradas && control.conError === 0;
      $('album-control').innerHTML = ok
        ? `<strong>${control.incorporadas} de ${control.encontradas}</strong> recuerdos en el álbum ✦ No se ha quedado ninguno fuera.`
        : `<strong>${control.incorporadas} de ${control.encontradas}</strong> recuerdos en el álbum · ${control.conError} no se han podido cargar.`;
      document.documentElement.dataset.fotosIncorporadas = control.incorporadas;
    };
    figuras.forEach((fig) => {
      const img = fig.querySelector('img');
      const hecho = () => { control.cargadas++; };
      const fallo = () => { control.conError++; fig.classList.add('con-error'); pintarControl(); };
      if (img.complete && img.naturalWidth) hecho(); else { img.addEventListener('load', hecho, { once: true }); img.addEventListener('error', fallo, { once: true }); }
    });
    window.CONTROL_FOTOS = control;
    pintarControl();
  }
  if ($('portada-fotos')) $('portada-fotos').textContent = FOTOS.length;
  if ($('constelacion-total')) $('constelacion-total').textContent = FOTOS.length;

  /* ── C. Museo: la sala de las capturas, todas colgadas en la pared ── */
  const pared = $('pared-museo');
  if (pared) {
    const MARCOS = ['oro', 'paspartu', 'chincheta', 'madera', 'plata'];
    pared.innerHTML = FOTOS.map((f, i) => {
      const r = ((hash(f.id + 'm') - 0.5) * 7).toFixed(2);
      const y = Math.round((hash(f.id + 'y') - 0.5) * 36);
      const sala = imaginada(f) ? 'Sala de lo imaginado' : f.anio ? `Sala ${f.anio}` : 'Sala sin fecha';
      return `<figure class="cuadro ${MARCOS[i % MARCOS.length]}" style="--r:${r}deg;--y:${y}px"><button type="button" data-i="${i}" aria-label="Abrir cuadro ${i + 1}: ${esc(fechas(f))}">${imgMini(f)}</button><figcaption class="cartela"><strong>${sala}</strong><span>${esc(fechas(f))}</span></figcaption></figure>`;
    }).join('');
    pared.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) { abrirVisor(LISTA, +b.dataset.i); logro('logro-museo'); } });
  }

  /* ── B. Máquina del tiempo / cronología fotográfica 2020–2026 ── */
  const TEXTOS = {
    2020: 'El principio de todo. Un amigo tuyo, Instagram, Discord y los primeros pasos de algo que ninguno de los dos sabía lo importante que iba a ser.',
    2021: 'Seguimos construyendo, mensaje a mensaje y partida a partida.',
    2022: 'Otro año formando parte de la vida del otro.',
    2023: 'Nuestra historia continúa.',
    2024: 'Nuevos momentos, y cada vez más cerca aunque los kilómetros sigan ahí.',
    2025: 'Seguimos compartiendo nuestra vida a pesar de los kilómetros.',
    2026: 'Seis años de amistad y una Navidad que quiero convertir en un recuerdo especial.',
    sin: 'En estas capturas no se ve la fecha, así que no me la invento. Las guardo igual, porque también son nuestras.',
  };
  const tiempoAnios = $('tiempo-anios');
  if (tiempoAnios) {
    const claves = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'].concat(FOTOS.some((f) => f.anio === null) ? ['sin'] : []);
    tiempoAnios.innerHTML = claves.map((k, i) => `<button type="button" role="tab" id="tab-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-anio="${k}">${k === 'sin' ? 'Sin fecha' : k}</button>`).join('');
    const display = $('tiempo-display');
    let anioMostrado = 2020, rueda = null;
    const pintar = (k) => {
      const fotos = FOTOS.map((f, i) => [f, i]).filter(([f]) => (k === 'sin' ? f.anio === null : f.anio === +k));
      let extra;
      if (k === 'sin') extra = `${fotos.length} capturas sin fecha visible.`;
      else if (!fotos.length) extra = 'De este año no guardé ninguna captura en esta caja. Pero estuvo, y sin él no existiría nada de lo que viene después.';
      else {
        const valor = (d) => { const [a, b, c] = d.split('/').map(Number); return c * 10000 + b * 100 + a; };
        const todas = fotos.flatMap(([f]) => f.fechas).filter((d) => d.endsWith('/' + k.slice(2))).sort((a, b) => valor(a) - valor(b));
        extra = `${fotos.length} ${fotos.length === 1 ? 'captura guardada' : 'capturas guardadas'} que empiezan este año${todas.length ? `: la fecha más antigua que se ve es el ${todas[0]}` : ''}.${k === '2024' ? ' Son las más antiguas de toda la caja.' : ''}`;
      }
      $('tiempo-panel').innerHTML = `<h3>${k === 'sin' ? 'Sin fecha' : k}</h3><p>${esc(TEXTOS[k])}</p><p class="tiempo-extra">${esc(extra)}</p>${fotos.length ? `<div class="tiempo-fotos">${fotos.map(([f, i]) => `<button type="button" data-i="${i}" aria-label="Ver recuerdo ${esc(fechas(f))}">${imgMini(f)}<span>${esc(f.fechas[0] || 'sin fecha')}</span></button>`).join('')}</div>` : ''}`;
      $('tiempo-panel').setAttribute('aria-labelledby', `tab-${k}`);
      $('tiempo-panel').classList.remove('viaje'); void $('tiempo-panel').offsetWidth; if (!rm) $('tiempo-panel').classList.add('viaje');
      const destino = k === 'sin' ? null : +k;
      clearInterval(rueda);
      if (destino === null) { display.textContent = '¿?'; return; }
      if (rm) { display.textContent = destino; anioMostrado = destino; return; }
      rueda = setInterval(() => { anioMostrado += Math.sign(destino - anioMostrado); display.textContent = anioMostrado; if (anioMostrado === destino) clearInterval(rueda); }, 110);
    };
    tiempoAnios.addEventListener('click', (e) => {
      const b = e.target.closest('[role=tab]'); if (!b) return;
      tiempoAnios.querySelectorAll('[role=tab]').forEach((x) => { x.setAttribute('aria-selected', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      pintar(b.dataset.anio);
    });
    tiempoAnios.addEventListener('keydown', (e) => {
      const tabs = [...tiempoAnios.querySelectorAll('[role=tab]')];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[j].focus(); tabs[j].click();
    });
    $('tiempo-panel').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      const ids = [...$('tiempo-panel').querySelectorAll('button[data-i]')].map((x) => +x.dataset.i);
      abrirVisor(ids.map((i) => LISTA[i]), ids.indexOf(+b.dataset.i));
    });
    pintar('2020');
  }

  /* ── Constelación de recuerdos: una estrella por captura ── */
  const cons = $('constelacion');
  if (cons) {
    let semilla = 7;
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
    const puntos = [];
    FOTOS.forEach(() => {
      let p, intentos = 0;
      do { p = [6 + azar() * 88, 7 + azar() * 86]; intentos++; } while (intentos < 60 && puntos.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 11));
      puntos.push(p);
    });
    cons.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${puntos.map((p) => p.join(',')).join(' ')}"/></svg>` +
      FOTOS.map((f, i) => `<button type="button" class="estrella-recuerdo" style="left:${puntos[i][0].toFixed(2)}%;top:${puntos[i][1].toFixed(2)}%;--t:${(0.7 + hash(f.id) * 0.9).toFixed(2)};--d:${(hash(f.id + 'd') * 4).toFixed(2)}s" data-i="${i}" aria-label="Estrella ${i + 1}: ${imaginada(f) ? 'polaroid imaginada' : `recuerdo del ${esc(fechas(f))}`}"><span>${esc(imaginada(f) ? 'imaginada' : f.fechas[0] || '¿?')}</span></button>`).join('');
    cons.addEventListener('click', (e) => {
      const b = e.target.closest('.estrella-recuerdo'); if (!b) return;
      const f = FOTOS[+b.dataset.i];
      cons.querySelectorAll('.estrella-recuerdo').forEach((x) => x.classList.toggle('vista', x === b || x.classList.contains('vista')));
      $('constelacion-nota').textContent = `«${f.cita}» · ${fechas(f)}`;
      abrirVisor(LISTA, +b.dataset.i);
    });
  }

  /* ── E. Sala de proyección: recuerdos a pantalla completa ── */
  const DESTACADAS = [
    ['polaroid-imaginada-2.jpg', 'No nos conocimos de pequeños. Pero si hubiera sido así, seguro que habría sido algo así.'],
    ['IMG_5427.JPG', 'Éramos unos críos. Y mira todo lo que ha salido de ahí.'],
    ['IMG_5428.JPG', 'Tú me ves como tu hermano mayor. Yo te veo como la hermana que nunca tuve.'],
    ['IMG_5426.JPG', 'No hace falta hablar cada día. Pero me encanta que lo hagamos casi siempre.'],
    ['IMG_5425.JPG', 'Año tras año, de la manita. Ojalá sigamos sumando.'],
    ['IMG_5424.JPG', 'Lo dijiste en mayúsculas. Yo lo guardo en mayúsculas también.'],
    ['IMG_5419.JPG', 'Algo tan real y tan bonito, a más de 800 kilómetros.'],
    ['IMG_5409.JPG', 'Tu cable a tierra. Y tú, el mío, que lo sepas.'],
    ['IMG_5403.JPG', 'Lo escribiste en mayúsculas y yo lo guardé con estrella.'],
    ['IMG_5401.JPG', 'Tres palabras que me sé de memoria: «Lo transmites así».'],
  ].filter(([a]) => a in porArchivo);
  const proy = $('proyector');
  const portada = $('proyector-portada');
  if (proy && portada && DESTACADAS.length) {
    const primera = FOTOS[porArchivo[DESTACADAS[DESTACADAS.length - 1][0]]];
    portada.style.setProperty('--img', `url("${primera.web}")`);
    portada.querySelector('.antetitulo').textContent = `Sesión especial · ${DESTACADAS.length} recuerdos`;
    let pI = 0, reloj = null, origen = null;
    const pintarP = () => {
      const [archivo, frase] = DESTACADAS[pI];
      const f = FOTOS[porArchivo[archivo]];
      const img = $('proyector-foto');
      proy.classList.remove('entra'); void proy.offsetWidth; proy.classList.add('entra');
      img.src = f.web; img.alt = alt(f);
      $('proyector-fondo').style.backgroundImage = `url("${f.mini}")`;
      proy.style.setProperty('--tono', f.color);
      $('proyector-frase').textContent = frase;
      $('proyector-dato').textContent = `${quien(f)} · ${fechas(f)}`;
      $('proyector-cuenta').textContent = `${pI + 1} / ${DESTACADAS.length}`;
      const sig = FOTOS[porArchivo[DESTACADAS[(pI + 1) % DESTACADAS.length][0]]]; new Image().src = sig.web;
    };
    const parar = () => { clearInterval(reloj); reloj = null; $('proyector-pausa').textContent = '▶'; $('proyector-pausa').setAttribute('aria-label', 'Reproducir'); };
    const seguir = () => { clearInterval(reloj); reloj = setInterval(() => { pI = (pI + 1) % DESTACADAS.length; pintarP(); }, 7000); $('proyector-pausa').textContent = 'Ⅱ'; $('proyector-pausa').setAttribute('aria-label', 'Pausar'); };
    portada.onclick = () => {
      origen = document.activeElement; pI = 0; pintarP();
      if (typeof proy.showModal === 'function') proy.showModal(); else proy.setAttribute('open', '');
      document.documentElement.classList.add('modal-abierto');
      if (rm) parar(); else seguir();
      $('proyector-cerrar').focus({ preventScroll: true });
    };
    $('proyector-sig').onclick = () => { pI = (pI + 1) % DESTACADAS.length; pintarP(); if (reloj) seguir(); };
    $('proyector-ant').onclick = () => { pI = (pI - 1 + DESTACADAS.length) % DESTACADAS.length; pintarP(); if (reloj) seguir(); };
    $('proyector-pausa').onclick = () => (reloj ? parar() : seguir());
    $('proyector-cerrar').onclick = () => (typeof proy.close === 'function' ? proy.close() : proy.removeAttribute('open'));
    proy.addEventListener('close', () => { parar(); document.documentElement.classList.remove('modal-abierto'); if (origen) origen.focus({ preventScroll: true }); });
    proy.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') $('proyector-sig').click(); if (e.key === 'ArrowLeft') $('proyector-ant').click(); });
  }

  /* ── D. Un recuerdo al azar: sin repetir hasta haberlos visto todos ── */
  const vistosKey = 'regaloAle.recuerdosVistos';
  let vistos = new Set();
  try { vistos = new Set(JSON.parse(localStorage.getItem(vistosKey) || '[]').filter((id) => FOTOS.some((f) => f.id === id))); } catch {}
  let ronda = new Set(vistos);
  const MENSAJES = ['Este también lo guardé con estrella.', 'Mira lo que me he encontrado entre nuestros mensajes.', 'Uno de esos que releo cuando me hace falta.', 'Para que veas que me acuerdo de más cosas de las que crees.', 'Otro trocito de lo nuestro.', 'Este me sigue sacando una sonrisa.', 'Palabras tuyas que se quedaron conmigo.', 'Guardado para siempre, como los demás.'];
  const progreso = () => {
    const n = vistos.size;
    $('azar-progreso').textContent = n >= FOTOS.length ? `Ya los has visto todos (${FOTOS.length} de ${FOTOS.length}). Puedes seguir sacando: empieza otra vuelta.` : n ? `Has descubierto ${n} de ${FOTOS.length} recuerdos.` : `Hay ${FOTOS.length} recuerdos esperando.`;
  };
  if ($('azar-boton') && FOTOS.length) {
    progreso();
    let actual = -1;
    $('azar-boton').onclick = () => {
      if (ronda.size >= FOTOS.length) ronda = new Set();
      const quedan = FOTOS.map((f, i) => i).filter((i) => !ronda.has(FOTOS[i].id) && i !== actual);
      const i = quedan.length ? quedan[Math.floor(Math.random() * quedan.length)] : Math.floor(Math.random() * FOTOS.length);
      const f = FOTOS[i]; actual = i;
      ronda.add(f.id); vistos.add(f.id);
      try { localStorage.setItem(vistosKey, JSON.stringify([...vistos])); } catch {}
      const t = $('azar-tarjeta');
      t.hidden = false; t.classList.remove('revelando'); void t.offsetWidth; t.classList.add('revelando');
      t.style.setProperty('--r', `${((Math.random() - 0.5) * 6).toFixed(1)}deg`);
      $('azar-img').src = f.mini; $('azar-img').alt = alt(f);
      $('azar-mensaje').textContent = imaginada(f) ? 'Esta no pasó nunca: es cómo me imagino que habría sido conocernos de pequeños.' : f.autor === 'Lex' ? 'Esta es al revés: palabras mías que tú decidiste guardar.' : MENSAJES[Math.floor(Math.random() * MENSAJES.length)];
      $('azar-dato').textContent = `${fechas(f)} · «${corto(f.cita, 110)}»`;
      $('azar-boton').textContent = 'Sacar otro';
      $('azar-ver').onclick = () => abrirVisor(LISTA, i);
      progreso();
      if (vistos.size >= FOTOS.length) { logro('logro-album'); }
      confeti(6);
    };
  }

  /* ── F. Final fotográfico: todos los recuerdos van formando un corazón ── */
  const ff = $('final-foto');
  if (ff && FOTOS.length) {
    const muestras = [];
    for (let k = 0; k <= 2000; k++) {
      const t = (k / 2000) * Math.PI * 2;
      muestras.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
    }
    const acum = [0];
    for (let k = 1; k < muestras.length; k++) acum.push(acum[k - 1] + Math.hypot(muestras[k][0] - muestras[k - 1][0], muestras[k][1] - muestras[k - 1][1]));
    const total = acum[acum.length - 1];
    const pos = FOTOS.map((_, i) => {
      const objetivo = (total * i) / FOTOS.length;
      const k = acum.findIndex((a) => a >= objetivo);
      const [x, y] = muestras[Math.max(0, k)];
      return [50 + (x / 17) * 44, 47 + (y / 17.5) * 44];
    });
    ff.insertAdjacentHTML('beforeend', FOTOS.map((f, i) => `<button type="button" class="final-tile" data-i="${i}" style="--x:${pos[i][0].toFixed(2)}%;--y:${pos[i][1].toFixed(2)}%;--r:${((hash(f.id) - 0.5) * 16).toFixed(1)}deg;--d:${i * 110}ms" aria-label="Recuerdo ${i + 1} de ${FOTOS.length}: ${esc(fechas(f))}">${imgMini(f)}</button>`).join(''));
    const tiles = ff.querySelectorAll('.final-tile');
    let temporizadores = [];
    const cuenta = $('final-cuenta');
    const reproducir = () => {
      temporizadores.forEach(clearTimeout); temporizadores = [];
      ff.classList.remove('completo'); tiles.forEach((t) => t.classList.remove('colocada'));
      if (rm) { tiles.forEach((t) => t.classList.add('colocada')); ff.classList.add('completo'); cuenta.textContent = `${FOTOS.length} de ${FOTOS.length} · todos aquí`; return; }
      tiles.forEach((t, i) => temporizadores.push(setTimeout(() => { t.classList.add('colocada'); cuenta.textContent = `${i + 1} de ${FOTOS.length}`; if (i === tiles.length - 1) temporizadores.push(setTimeout(() => { ff.classList.add('completo'); cuenta.textContent = `${FOTOS.length} de ${FOTOS.length} · todos aquí`; confeti(30); }, 700)); }, 300 + i * 110)));
    };
    let reproducido = false;
    new IntersectionObserver((e) => { if (e[0].isIntersecting && !reproducido) { reproducido = true; reproducir(); } }, { threshold: 0.35 }).observe(ff);
    $('final-repetir').onclick = reproducir;
    ff.addEventListener('click', (e) => { const b = e.target.closest('.final-tile'); if (b) abrirVisor(LISTA, +b.dataset.i); });
  }

  if (FOTOS.length && window.console) console.info('[Recuerdos] fotos.js: %d · álbum: %d · museo: %d · constelación: %d · final: %d', FOTOS.length, document.querySelectorAll('#album .foto-album').length, document.querySelectorAll('#pared-museo .cuadro').length, document.querySelectorAll('#constelacion .estrella-recuerdo').length, document.querySelectorAll('#final-foto .final-tile').length);
})();
