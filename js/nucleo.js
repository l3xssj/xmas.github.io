'use strict';
/* Piezas comunes: utilidades, memoria del navegador, diálogos, visor de fotos y nieve. */
window.R = (() => {
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Crea un elemento: el('button', {class:'btn', onclick(){}}, 'texto', otroNodo) */
  function el(etiqueta, props = {}, ...hijos) {
    const n = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'html') n.innerHTML = v; // solo con ilustraciones propias
      else if (k.startsWith('on')) n[k] = v;
      else if (k === 'style') n.style.cssText = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...hijos.filter((h) => h != null));
    return n;
  }

  /* ── Memoria: todo se queda en este navegador ── */
  const CLAVE = 'regaloAle.';
  const memoria = {
    leer(k) { try { return localStorage.getItem(CLAVE + k); } catch { return null; } },
    poner(k, v) { try { localStorage.setItem(CLAVE + k, v); return true; } catch { return false; } },
    quitar(k) { try { localStorage.removeItem(CLAVE + k); } catch { /* sin almacenamiento */ } },
    lista(k) { try { const v = JSON.parse(this.leer(k)); return Array.isArray(v) ? v : []; } catch { return []; } },
    guardarLista(k, v) { return this.poner(k, JSON.stringify(v)); },
  };

  /* ── Avisos breves ── */
  function aviso(titulo, texto) {
    const caja = $('avisos');
    const n = el('p', { class: 'aviso' }, el('b', {}, titulo), texto ? ` ${texto}` : '');
    while (caja.children.length > 1) caja.firstChild.remove();
    caja.append(n);
    setTimeout(() => n.remove(), 5200);
  }

  /* ── Lo que ya hubiera guardado con la versión anterior sigue valiendo ── */
  const ANTES = { distancia: 'universo', cosas: 'universo', transmites: 'recuerdos', 'para-ti': 'cartas' };
  const mudar = (id) => ANTES[id] || id;

  /** Descarga un texto o una imagen como archivo */
  function bajar(contenido, nombre, tipo = 'text/plain;charset=utf-8') {
    const u = URL.createObjectURL(contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo }));
    const a = el('a', { href: u, download: nombre }); document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }

  /** Trocito de chat: [['A', 'texto'], …] */
  const chat = (ls) => el('div', { class: 'chat' }, ...ls.map(([q, t]) => el('p', { class: `ch-${q.toLowerCase()}` }, el('span', { class: 'solo-lector' }, q === 'A' ? 'Ale: ' : 'Lex: '), t)));

  /* ── Diálogos ── */
  let origen = null;
  function abrir(d) {
    if (d.open) return;
    if (!document.querySelector('dialog[open]')) origen = document.activeElement;
    d.showModal();
    d.scrollTop = 0;
    d.dispatchEvent(new Event('abierto'));
  }
  $$('dialog').forEach((d) => {
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-cerrar]')) d.close();
    });
    d.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]') && origen) { origen.focus({ preventScroll: true }); origen = null; }
    });
  });

  /* ── Al entrar en pantalla (una vez, o cada vez que cambia) ── */
  function alVer(nodo, fn, opciones = {}) {
    if (!nodo) return;
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (opciones.siempre) fn(e.isIntersecting);
      else if (e.isIntersecting) { io.disconnect(); fn(true); }
    }), { rootMargin: opciones.margen || '0px', threshold: opciones.umbral || 0 });
    io.observe(nodo);
  }

  /* ── En el móvil la pestaña se queda abierta días: al volver, lo que depende de la fecha se pone al día ── */
  let ultimoDia = new Date().toDateString(); const alDia = [];
  const alCambiarDia = (fn) => alDia.push(fn);
  const mirarDia = () => { const d = new Date().toDateString(); if (document.hidden || d === ultimoDia) return; ultimoDia = d; alDia.forEach((fn) => fn()); };
  document.addEventListener('visibilitychange', mirarDia); addEventListener('pageshow', mirarDia);

  /* ── Fotos ── */
  const FOTOS = (window.FOTOS || []).filter((f) => f.tipo !== 'imaginada'); // las imaginadas no son recuerdos: van aparte, en el corcho
  const IMAGINADAS = (window.FOTOS || []).filter((f) => f.tipo === 'imaginada');
  const porArchivo = (a) => FOTOS.findIndex((f) => f.archivo === a);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fecha(f) {
    const [d, m, a] = f.split('/').map(Number);
    return `${d} de ${MESES[m - 1]} de ${a < 100 ? 2000 + a : a}`;
  }
  function fechas(foto) {
    if (foto.tipo === 'imaginada') return 'Ilustración imaginada, no es una foto real';
    const dias = foto.fechaChat ? [...foto.fechas, foto.fechaChat] : foto.fechas; // la del chat completa a las que se ven
    if (!dias.length) return 'La captura no muestra la fecha';
    if (dias.length === 1) return fecha(dias[0]);
    // «Del 2 al 9 de abril de 2025»: lo que se repite, sobra
    const a = fecha(dias[0]).split(' de '); const b = fecha(dias[dias.length - 1]).split(' de ');
    const corta = a[2] !== b[2] ? a : a[1] !== b[1] ? a.slice(0, 2) : a.slice(0, 1);
    return `Del ${corta.join(' de ')} al ${b.join(' de ')}`;
  }
  const quien = (f) => (f.tipo === 'imaginada' ? 'Texto de Lex' : f.autor === 'Lex' ? 'Mensajes de Lex, guardados por Ale' : 'Mensajes de Ale, guardados por Lex');
  const alt = (f) => (f.tipo === 'imaginada' ? `Ilustración imaginada, no es una foto real: ${f.cita}` : `Captura guardada de mensajes de ${f.autor}: «${f.cita}»`);

  /* ── Visor: en las capturas largas se lee a lo ancho; «Ver entera» la encaja en pantalla ── */
  const visor = $('visor'); const lienzo = $('vi-lienzo'); const img = $('vi-img');
  let lista = []; let i = 0; let deDonde = null; let zoom = 1;
  const deFoto = (f) => ({ src: f.web, original: f.original, w: f.ancho, h: f.alto, alt: alt(f), pie: `${quien(f)}. ${fechas(f)}.`, id: f.id });
  function pintar() {
    const f = lista[i];
    img.src = f.src; img.alt = f.alt; img.width = f.w; img.height = f.h;
    $('vi-orig').href = f.original; $('vi-pie').textContent = f.pie;
    $('vi-num').textContent = lista.length > 1 ? `${i + 1} de ${lista.length}` : '';
    $('vi-ant').hidden = $('vi-sig').hidden = lista.length < 2;
    lienzo.scrollTop = 0; ampliar(1);
    if (deDonde) { $$('.sacada').forEach((x) => x.classList.remove('sacada')); const o = deDonde(i); if (o) o.closest('button').classList.add('sacada'); }
    const larga = f.h / f.w > 1.3; $('vi-solo').hidden = lista.length < 3;
    $('vi-zoom').hidden = !larga;
    const sig = lista[(i + 1) % lista.length];
    if (sig !== f) new Image().src = sig.src;
  }
  function modo(entera) { visor.classList.toggle('entera', entera); $('vi-zoom').textContent = entera ? 'Leer de cerca' : 'Ver entera'; }
  function mover(d) {
    if (lista.length < 2) return; i = (i + d + lista.length) % lista.length; pintar();
    if (!quieto && img.animate) img.animate([{ transform: `translateX(${d * 90}px) rotate(${d * 1.6}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  /** Acercar un punto de la captura: con doble toque, con un clic o con + y − */
  function ampliar(z, x, y) {
    if (z === zoom && z !== 1) return; const r = img.getBoundingClientRect(); const l = lienzo.getBoundingClientRect(); const base = r.width / zoom; const px = x == null ? 0.5 : (x - r.left) / r.width; const py = y == null ? 0.5 : (y - r.top) / r.height;
    zoom = z; visor.classList.toggle('cerca', z > 1); if (z === 1) { img.style.width = ''; img.style.maxHeight = ''; return; }
    img.style.width = `${base * z}px`; img.style.maxHeight = 'none'; const n = img.getBoundingClientRect(); lienzo.scrollLeft += n.left + n.width * px - (x == null ? l.left + l.width / 2 : x); lienzo.scrollTop += n.top + n.height * py - (y == null ? l.top + l.height / 2 : y);
  }
  let toque = 0; let tx = 0; let ty = 0;
  img.addEventListener('click', (e) => { if (matchMedia('(hover:hover)').matches) ampliar(zoom > 1 ? 1 : 1.9, e.clientX, e.clientY); });
  img.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0]; const ahora = performance.now(); if (e.touches.length) return;
    if (ahora - toque < 320 && Math.hypot(t.clientX - tx, t.clientY - ty) < 30) { e.preventDefault(); ampliar(zoom > 1 ? 1 : 2.2, t.clientX, t.clientY); toque = 0; } else { toque = ahora; tx = t.clientX; ty = t.clientY; }
  });
  /* Pasarlas solas: cada una dura según lo que haya que leer */
  let reloj = 0;
  function solas(si) {
    clearTimeout(reloj); reloj = 0; $('vi-solo').textContent = si ? 'Parar' : 'Pasarlas solas'; $('vi-solo').setAttribute('aria-pressed', String(si));
    if (si) { modo(true); reloj = setTimeout(() => { mover(1); solas(true); }, 5000 + Math.min(6000, lista[i].h / lista[i].w * 2200)); }
  }
  $('vi-solo').onclick = () => solas(!reloj);
  /* La foto sale de su sitio en el álbum y, al cerrar, vuelve a él */
  const enPantalla = (r) => r.bottom > 40 && r.top < innerHeight - 40 && r.width > 0;
  let ultima = null; const apuntar = () => { ultima = img.getBoundingClientRect(); };
  function ver(nueva, inicio = 0, sinTocar = false, de = null) {
    lista = nueva; i = inicio; deDonde = de; const o = de && de(i); const a = o && o.getBoundingClientRect(); modo(false); pintar(); abrir(visor); lienzo.focus({ preventScroll: true });
    if (a && !quieto && img.animate && enPantalla(a)) { const b = img.getBoundingClientRect(); if (b.width) img.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width}) rotate(-1deg)` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
    if (sinTocar) solas(true);
  }
  visor.addEventListener('cancel', apuntar); visor.addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]')) apuntar(); }, true);
  visor.addEventListener('close', () => {
    const o = deDonde && deDonde(i); deDonde = null; if (!o) return; const boton = o.closest('button'); const listo = () => boton.classList.remove('sacada');
    if (!enPantalla(o.getBoundingClientRect())) o.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const b = o.getBoundingClientRect(); if (quieto || !ultima || !ultima.width || !img.animate) { listo(); return; }
    const v = o.cloneNode(); v.className = 'vuela'; v.alt = ''; Object.assign(v.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` }); document.body.append(v);
    v.animate([{ transform: `translate(${ultima.left - b.left}px,${ultima.top - b.top}px) scale(${ultima.width / b.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = () => { listo(); v.remove(); }; ultima = null;
  });
  if (document.fullscreenEnabled) {
    $('vi-pant').hidden = false;
    $('vi-pant').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : visor.requestFullscreen().catch(() => {}));
    document.addEventListener('fullscreenchange', () => { $('vi-pant').textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'; });
  }
  visor.addEventListener('close', () => { solas(false); if (document.fullscreenElement) document.exitFullscreen(); });
  const verFoto = (indices, inicio = 0, sinTocar = false, de = null) => ver(indices.map((n) => (typeof n === 'number' ? deFoto(FOTOS[n]) : n)), inicio, sinTocar, de);
  $('vi-zoom').onclick = () => modo(!visor.classList.contains('entera'));
  $('vi-ant').onclick = () => { solas(false); mover(-1); };
  $('vi-sig').onclick = () => { solas(false); mover(1); };
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { solas(false); mover(-1); } else if (e.key === 'ArrowRight') { solas(false); mover(1); } else if (e.key === 'Home') { i = 0; pintar(); } else if (e.key === 'End') { i = lista.length - 1; pintar(); } else if (e.key === '+') ampliar(1.9); else if (e.key === '-') ampliar(1);
  });
  deslizar(lienzo, (d) => { if (zoom > 1) return; solas(false); mover(d); });
  /** Gesto horizontal en pantallas táctiles */
  function deslizar(nodo, fn) {
    let x = 0; let y = 0;
    nodo.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    nodo.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x; const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* Imágenes sueltas que no pasan por el álbum */
  const suelta = (src, w, h, texto, id) => ({ src, original: src, w, h, alt: texto, pie: texto, id: id || src });
  $$('[data-suelta]').forEach((b) => {
    const m = b.querySelector('img');
    b.onclick = () => ver([suelta(b.dataset.suelta, +m.getAttribute('width'), +m.getAttribute('height'), m.alt)]);
    b.setAttribute('aria-label', `Ver en grande. ${m.alt}`);
  });

  /** Reparte una lista sin repetir hasta que se acaba */
  function baraja(n) {
    let mazo = []; let ultima = -1;
    return () => {
      if (!mazo.length) {
        mazo = [...Array(n).keys()].sort(() => Math.random() - 0.5);
        if (n > 1 && mazo[mazo.length - 1] === ultima) mazo.reverse();
      }
      ultima = mazo.pop();
      return ultima;
    };
  }

  /** Nieve ligera en un canvas; se para sola cuando no se ve. */
  function nieve(canvas, opciones = {}) {
    const ctx = canvas.getContext('2d'); let copos = []; let soplo = 0; let borroso = null; let visible = false; let cuadro = 0; let fuerza = 1; let w = 0; let h = 0; let antes = 0;
    const medir = () => {
      const r = canvas.getBoundingClientRect(); const k = Math.min(devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height; canvas.width = w * k; canvas.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
      const n = Math.min(opciones.max || 130, Math.round(w * h / (opciones.densidad || 9000)));
      copos = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.7 + Math.random() ** 2 * 2.6, f: Math.random() * 6.3, vx: 0, vy: 0 }));
      // El plano más cercano: pocos copos, grandes y desenfocados, como delante de una cámara
      if (opciones.cerca && !quieto) copos.push(...Array.from({ length: Math.round(Math.min(opciones.cerca, w / 90)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 7 + Math.random() * 13, f: Math.random() * 6.3, vx: 0, vy: 0, z: 1 })));
      if (opciones.cerca && !borroso) { borroso = document.createElement('canvas'); borroso.width = borroso.height = 64; const b = borroso.getContext('2d'); const g = b.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(238,244,247,1)'); g.addColorStop(0.55, 'rgba(238,244,247,.55)'); g.addColorStop(1, 'rgba(238,244,247,0)'); b.fillStyle = g; b.fillRect(0, 0, 64, 64); }
    };
    const dibujar = (t) => {
      const dt = Math.min(50, t - antes) / 16.7; antes = t;
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#eef4f7'; soplo *= 0.97;
      for (const c of copos) {
        c.vx *= 0.96; c.vy *= 0.96;
        const e = c.r + 4; c.y += (c.z ? 1.1 + c.r * 0.07 : c.r * 0.32 + 0.12) * fuerza * dt + c.vy * dt; c.x += (Math.sin(t / 1900 + c.f) * 0.22 + soplo * (0.25 + c.r * 0.16)) * dt + c.vx * dt;
        if (c.y > h + e) { c.y = -e; c.x = Math.random() * w; } if (c.y < -e * 2) c.y = h; if (c.x < -e) c.x = w; if (c.x > w + e) c.x = 0;
        if (c.z) { ctx.globalAlpha = 0.2 - c.r / 130; ctx.drawImage(borroso, c.x - c.r, c.y - c.r, c.r * 2, c.r * 2); continue; }
        ctx.globalAlpha = 0.3 + c.r / 4.5; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.3); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (visible && !quieto && !document.hidden) cuadro = requestAnimationFrame(dibujar);
    };
    medir(); dibujar(0);
    let espera = 0;
    addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { if (Math.abs(canvas.getBoundingClientRect().width - w) > 2 || !w) { medir(); if (quieto || !visible) dibujar(0); } }, 180); });
    const seguir = () => { cancelAnimationFrame(cuadro); if (visible && !quieto && !document.hidden) { antes = performance.now(); cuadro = requestAnimationFrame(dibujar); } };
    alVer(canvas, (v) => { visible = v; if (v && !w) medir(); seguir(); }, { siempre: true });
    document.addEventListener('visibilitychange', seguir);
    return {
      fuerza(f) { fuerza = f; },
      viento(v) { soplo = Math.max(-3, Math.min(3, soplo + v)); },
      agitar() { copos.forEach((c) => { c.vx = (Math.random() - 0.5) * 22; c.vy = -Math.random() * 20; }); },
      medir,
    };
  }

  /** Un copo de nieve con sus brazos, sus detalles y lo que se le haya dibujado encima. c = {brazos, color, detalles, trazos} */
  function dibujarCopo(cx, lado, c, simple = false) {
    const n = Math.min(12, Math.max(4, +c.brazos || 6)); const det = Math.min(5, Math.max(1, +c.detalles || 3)); const r = 235; const k = lado / 600;
    cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, 600, 600); cx.save(); cx.translate(300, 300); cx.strokeStyle = cx.fillStyle = /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#dfe9f0'; cx.lineWidth = simple ? 22 : 5; cx.lineCap = cx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      cx.save(); cx.rotate(i * Math.PI * 2 / n); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -r);
      for (let j = simple ? det : 1; j <= det; j++) { const y = -r * (0.24 + j * 0.12); const l = simple ? 70 : 24 + (det - j) * 6; cx.moveTo(-l, y - l * 0.72); cx.lineTo(0, y); cx.lineTo(l, y - l * 0.72); }
      cx.stroke(); cx.beginPath(); cx.arc(0, -r, 5 + det, 0, 6.3); cx.fill();
      if (!simple) for (const t of Array.isArray(c.trazos) ? c.trazos : []) for (const espejo of [1, -1]) { cx.save(); cx.scale(espejo, 1); cx.beginPath(); t.forEach((p, q) => (q ? cx.lineTo(+p[0], +p[1]) : cx.moveTo(+p[0], +p[1]))); cx.stroke(); cx.restore(); }
      cx.restore();
    }
    cx.beginPath(); cx.arc(0, 0, 11, 0, 6.3); cx.fill(); cx.restore();
  }

  /* ── Hallazgos: lo que va encontrando sin que nadie le diga dónde está ── */
  const hallados = new Set(memoria.lista('hallazgos'));
  function descubrir(id) {
    if (hallados.has(id)) return false; hallados.add(id); memoria.guardarLista('hallazgos', [...hallados]);
    document.dispatchEvent(new CustomEvent('hallazgo', { detail: id })); return true;
  }

  return { $, $$, el, quieto, memoria, aviso, mudar, dibujarCopo, hallados, descubrir, bajar, chat, abrir, alVer, alCambiarDia, FOTOS, IMAGINADAS, porArchivo, fecha, fechas, quien, alt, ver, verFoto, deFoto, suelta, deslizar, baraja, nieve };
})();
