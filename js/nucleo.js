'use strict';
/* Piezas comunes: utilidades, memoria del navegador, diálogos, visor de fotos y descubrimientos. */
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

  /* ── Luces por encontrar (los antiguos logros) ── */
  const luces = new Set(memoria.lista('logros'));
  const alCambiar = [];
  function descubrir(id) {
    if (luces.has(id)) return;
    luces.add(id);
    memoria.guardarLista('logros', [...luces]);
    const l = TEXTOS.luces.find((x) => x[0] === id);
    if (l && id !== 'logro-inicio' && id !== 'logro-final') aviso('Luz encontrada.', l[1]);
    alCambiar.forEach((f) => f());
  }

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

  /* ── Fotos ── */
  const FOTOS = window.FOTOS || [];
  const porArchivo = (a) => FOTOS.findIndex((f) => f.archivo === a);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function fecha(f) {
    const [d, m, a] = f.split('/').map(Number);
    return `${d} de ${MESES[m - 1]} de ${a < 100 ? 2000 + a : a}`;
  }
  function fechas(foto) {
    if (foto.tipo === 'imaginada') return 'Imagen imaginada, no es una foto real';
    if (!foto.fechas.length) return 'La captura no muestra la fecha';
    if (foto.fechas.length === 1) return fecha(foto.fechas[0]);
    return `Del ${fecha(foto.fechas[0])} al ${fecha(foto.fechas[foto.fechas.length - 1])}`;
  }
  const quien = (f) => (f.tipo === 'imaginada' ? 'Texto de Lex' : f.autor === 'Lex' ? 'Mensajes de Lex, guardados por Ale' : 'Mensajes de Ale, guardados por Lex');
  const alt = (f) => (f.tipo === 'imaginada' ? `Polaroid imaginada: ${f.cita}` : `Captura guardada de mensajes de ${f.autor}: «${f.cita}»`);

  /* ── Visor: en las capturas largas se lee a lo ancho; «Ver entera» la encaja en pantalla ── */
  const visor = $('visor'); const lienzo = $('vi-lienzo'); const img = $('vi-img');
  let lista = []; let i = 0;
  const deFoto = (f) => ({ src: f.web, original: f.original, w: f.ancho, h: f.alto, alt: alt(f), pie: `${quien(f)}. ${fechas(f)}.`, id: f.id });
  function pintar() {
    const f = lista[i];
    img.src = f.src; img.alt = f.alt; img.width = f.w; img.height = f.h;
    $('vi-orig').href = f.original; $('vi-pie').textContent = f.pie;
    $('vi-num').textContent = lista.length > 1 ? `${i + 1} de ${lista.length}` : '';
    $('vi-ant').hidden = $('vi-sig').hidden = lista.length < 2;
    lienzo.scrollTop = 0;
    const larga = f.h / f.w > 1.3;
    $('vi-zoom').hidden = !larga;
    const sig = lista[(i + 1) % lista.length];
    if (sig !== f) new Image().src = sig.src;
  }
  function modo(entera) { visor.classList.toggle('entera', entera); $('vi-zoom').textContent = entera ? 'Leer de cerca' : 'Ver entera'; }
  function mover(d) { if (lista.length < 2) return; i = (i + d + lista.length) % lista.length; pintar(); }
  function ver(nueva, inicio = 0) { lista = nueva; i = inicio; modo(false); pintar(); abrir(visor); lienzo.focus({ preventScroll: true }); }
  const verFoto = (indices, inicio = 0) => ver(indices.map((n) => deFoto(FOTOS[n])), inicio);
  $('vi-zoom').onclick = () => modo(!visor.classList.contains('entera'));
  $('vi-ant').onclick = () => mover(-1);
  $('vi-sig').onclick = () => mover(1);
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mover(-1); else if (e.key === 'ArrowRight') mover(1);
  });
  deslizar(lienzo, mover);
  /** Gesto horizontal en pantallas táctiles */
  function deslizar(nodo, fn) {
    let x = 0; let y = 0;
    nodo.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    nodo.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x; const dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* Imágenes que no están en el álbum */
  $$('[data-suelta]').forEach((b) => {
    b.onclick = () => {
      const m = b.querySelector('img');
      ver([{ src: b.dataset.suelta, original: b.dataset.suelta, w: +m.getAttribute('width'), h: +m.getAttribute('height'), alt: m.alt, pie: m.alt }]);
    };
    b.setAttribute('aria-label', `Ver en grande. ${b.querySelector('img').alt}`);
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
    const ctx = canvas.getContext('2d'); let copos = []; let visible = false; let cuadro = 0; let fuerza = 1; let w = 0; let h = 0; let antes = 0;
    const medir = () => {
      const r = canvas.getBoundingClientRect(); const k = Math.min(devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height; canvas.width = w * k; canvas.height = h * k; ctx.setTransform(k, 0, 0, k, 0, 0);
      const n = Math.min(opciones.max || 130, Math.round(w * h / (opciones.densidad || 9000)));
      copos = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.7 + Math.random() ** 2 * 2.6, f: Math.random() * 6.3, vx: 0, vy: 0 }));
    };
    const dibujar = (t) => {
      const dt = Math.min(50, t - antes) / 16.7; antes = t;
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#eef4f7';
      for (const c of copos) {
        c.vx *= 0.96; c.vy *= 0.96;
        c.y += (c.r * 0.32 + 0.12) * fuerza * dt + c.vy * dt; c.x += Math.sin(t / 1900 + c.f) * 0.22 * dt + c.vx * dt;
        if (c.y > h + 4) { c.y = -4; c.x = Math.random() * w; } if (c.y < -8) c.y = h; if (c.x < -4) c.x = w; if (c.x > w + 4) c.x = 0;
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
      agitar() { copos.forEach((c) => { c.vx = (Math.random() - 0.5) * 22; c.vy = -Math.random() * 20; }); },
      medir,
    };
  }

  return { $, $$, el, quieto, memoria, aviso, descubrir, luces, alCambiar, abrir, alVer, FOTOS, porArchivo, fecha, fechas, quien, alt, verFoto, deslizar, baraja, nieve };
})();
