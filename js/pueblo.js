'use strict';
/* El pueblo: la cámara, las luces, el humo, la nieve y la bola. Lo de dentro de cada sitio está en lugares.js. */
(() => {
  const { $, $$, el, quieto, memoria, abrir, alVer, baraja } = R;
  const P = window.PUEBLO; const T = TEXTOS.pueblo; const { W, H, SITIOS } = P;
  const vista = $('pb-vista'); const mundo = $('pb-mundo'); const pueblo = $('pueblo');
  const IDS = T.sitios.map((s) => s[0]); const info = Object.fromEntries(T.sitios.map((s) => [s[0], s]));
  const vistos = new Set(memoria.lista('pueblo').filter((id) => IDS.includes(id)));
  const encendido = {}; vistos.forEach((id) => { encendido[id] = -1e9; }); // cuándo se encendió cada sitio

  /* ── Las capas y los carteles que se pulsan ── */
  const FONDO = [['lejos', 0.2], ['medio', 0.5], ['pueblo', 1], ['cerca', 1.35]]; const capas = {};
  const lienzo = el('canvas', { class: 'pb-luz', 'aria-hidden': 'true' }); const cx = lienzo.getContext('2d');
  FONDO.forEach(([k, f]) => { capas[k] = { f, n: el('div', { class: `pb-capa pb-${k}`, 'aria-hidden': k === 'pueblo' ? null : 'true' }) }; mundo.append(capas[k].n); });
  mundo.insertBefore(lienzo, capas.cerca.n);
  const botones = {};
  T.sitios.forEach(([id, nombre, que]) => {
    const [x, y, w, h] = SITIOS[id].caja;
    const b = el('button', { type: 'button', class: 'pb-sitio-btn', 'data-sitio': id, style: `left:${x}px;top:${y}px;width:${w}px;height:${h}px`, 'aria-label': `${nombre}. ${que}` }, el('span', { 'aria-hidden': 'true' }, nombre));
    b.onclick = () => { if (!arrastrado) entrar(id); };
    b.onfocus = () => { if (!tocando) mirar(id); };
    capas.pueblo.n.append(b); botones[id] = b;
  });

  /* El gato del tejado y el muñeco de nieve */
  const TEJADOS = [[806, 640], [1330, 392], [2300, 472], [2850, 612], [300, 632]]; let tejado = 0; let maullido = 0;
  const gato = el('button', { type: 'button', class: 'pb-gato', 'aria-label': 'Un gato en el tejado', html: '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M8 42q-3-20 15-22 18-1 23 12 2 7-1 10z" fill="#d9a066"/><path d="M44 36q12 0 11-11-1-5-5-3 2 8-7 8z" fill="#d9a066"/><path d="M7 22L5 6l8 7q5-2 9 0l8-7-1 15q0 10-11 10T7 22z" fill="#d9a066"/><path d="M27 21q3 6 1 14M35 23q2 6 0 12" stroke="#b87f49" stroke-width="3" fill="none"/><circle cx="13" cy="20" r="1.900" fill="#2a1c18"/><circle cx="23" cy="20" r="1.900" fill="#2a1c18"/><path d="M16 24h4l-2 2.500z" fill="#a8433f"/></svg>' });
  const situarGato = () => { const [x, y] = TEJADOS[tejado]; gato.style.left = `${x}px`; gato.style.top = `${y}px`; };
  gato.onclick = () => { if (arrastrado) return; decir(T.gato[maullido++ % T.gato.length]); if (maullido % 4 === 0) return; tejado = (tejado + 1) % TEJADOS.length; gato.classList.add('salta'); setTimeout(() => { situarGato(); gato.classList.remove('salta'); }, quieto ? 0 : 420); };
  situarGato();
  const muneco = el('button', { type: 'button', class: 'pb-muneco', 'aria-label': 'Un muñeco de nieve' }); let saludos = 0;
  muneco.onclick = () => { if (arrastrado) return; decir(T.muneco[saludos % 3]); saludos++; if (!quieto) copos.forEach((c) => { c.vx += (Math.random() - 0.5) * 5; c.vy -= Math.random() * 5; }); };
  capas.pueblo.n.append(gato, muneco);

  /* ── La cámara: (x, y) es el centro en medidas del pueblo ── */
  let vw = 0; let vh = 0; let esc = 1; let dpr = 1; const cam = { x: 1300, y: H / 2, z: 1 }; let ruta = null; let inercia = 0; let raton = 0; let ratonS = 0;
  const topeX = (x, z = 1) => { const m = vw / esc / 2 / z; return m * 2 >= W ? W / 2 : Math.max(m, Math.min(W - m, x)); };
  function medir() {
    const r = vista.getBoundingClientRect(); if (!r.width) return; vw = r.width; vh = r.height; esc = Math.max(vh / H, vw / W); dpr = Math.min(devicePixelRatio || 1, 1.5);
    lienzo.width = Math.round(vw * dpr); lienzo.height = Math.round(vh * dpr); cam.x = topeX(cam.x); if (!ruta && !bola) cam.y = H - vh / esc / 2;
    $('pb-globo').style.setProperty('--r', `${Math.round(Math.min(vw * 0.45, vh * 0.385))}px`); nevar(); colocar();
  }
  const base = () => H - vh / esc / 2; // con pantallas anchas se ve la calle y se recorta cielo
  function punto(X, Y, f = 1) { // del pueblo a la pantalla
    const z = 1 + (cam.z - 1) * (f < 1 ? 0.35 + f * 0.65 : f); const l = cam.x + ratonS * 26 - vw / esc / 2; const t = cam.y - vh / esc / 2;
    return [((X - l * f) * esc - vw / 2) * z + vw / 2, ((Y - t * (f < 1 ? 0.5 + f * 0.5 : f)) * esc - vh / 2) * z + vh / 2, z * esc];
  }
  function colocar() { for (const [k, f] of FONDO) { const [x, y, s] = punto(0, 0, f); capas[k].n.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})`; } }
  const suave = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  function viajar(a, ms, luego) {
    inercia = 0; if (quieto || !ms) { Object.assign(cam, a); colocar(); ruta = null; cartel(); if (luego) luego(); return; }
    ruta = { de: { ...cam }, a: { ...cam, ...a }, t0: performance.now(), ms, luego }; despertar();
  }
  const mirar = (id, ms = 700) => { const [x, , w] = SITIOS[id].caja; viajar({ x: topeX(x + w / 2), y: base(), z: 1 }, ms); };

  /* ── El cartel de abajo dice delante de qué estás ── */
  let delante = null; let callado = 0;
  function cartel() {
    if (bola || performance.now() < callado) return;
    let mejor = null; let d = 1e9; IDS.forEach((id) => { const [x, , w] = SITIOS[id].caja; const q = Math.abs(x + w / 2 - cam.x); if (q < d) { d = q; mejor = id; } });
    // En los extremos la cámara no llega: manda el borde
    if (cam.x <= topeX(0) + 2 && !elegido) mejor = IDS[0]; if (cam.x >= topeX(W) - 2 && !elegido) mejor = IDS[IDS.length - 1]; if (elegido) mejor = elegido;
    if (mejor === delante) return; if (delante) botones[delante].classList.remove('delante');
    delante = mejor; botones[mejor].classList.add('delante'); $('pb-nombre').textContent = info[mejor][1]; $('pb-que').textContent = info[mejor][2]; $('pb-entrar').hidden = false; plano();
  }
  function decir(t) { callado = performance.now() + 4200; if (delante) botones[delante].classList.remove('delante'); delante = null; $('pb-nombre').textContent = t; $('pb-que').textContent = ''; $('pb-entrar').hidden = true; setTimeout(() => { if (performance.now() >= callado - 60) { callado = 0; cartel(); } }, 4300); }
  let elegido = null; // cuando se va con las flechas se respeta el sitio aunque la cámara tope
  const paso = (d) => { callado = 0; const i = IDS.indexOf(delante || IDS[4]); const id = IDS[(i + d + IDS.length) % IDS.length]; elegido = id; delante = null; mirar(id); cartel(); };
  $('pb-ant').onclick = () => paso(-1); $('pb-sig').onclick = () => paso(1); $('pb-entrar').onclick = () => entrar(delante);
  const luzPlano = IDS.map((id) => el('i', { class: 'bombilla', 'data-id': id })); $('pb-plano').append(...luzPlano);
  luzPlano.forEach((b, i) => { const t = (i + 0.5) / IDS.length; b.style.setProperty('--y', `${(4 * t * (1 - t) * 11).toFixed(1)}px`); b.onclick = () => { elegido = IDS[i]; delante = null; callado = 0; mirar(IDS[i]); cartel(); }; });
  function plano() { luzPlano.forEach((b) => { b.classList.toggle('si', vistos.has(b.dataset.id)); b.classList.toggle('aqui', b.dataset.id === delante); }); const n = vistos.size; $('pb-num').textContent = n === 9 ? 'Las nueve encendidas.' : n ? `${n} de 9 ${n === 1 ? 'encendida' : 'encendidas'}.` : 'Cada sitio en el que entres se queda con las luces puestas.'; pueblo.classList.toggle('entero', n === 9); }

  /* ── Entrar y salir ── */
  let volviendo = null;
  function entrar(id) {
    if (!id || ruta?.puerta || bola) return; const [px, py] = SITIOS[id].puerta; const d = $(`s-${id}`); volviendo = document.activeElement;
    const dentro = () => { d.style.setProperty('--ox', '50%'); d.style.setProperty('--oy', `${Math.round(vista.getBoundingClientRect().top + vh / 2)}px`); abrir(d); };
    if (quieto) { cam.x = topeX(px); colocar(); dentro(); } else { viajar({ x: px, y: py, z: 2.7 }, 760, dentro); ruta.puerta = true; }
    d.addEventListener('close', () => {
      elegido = id; const nuevo = !vistos.has(id);
      if (nuevo) { vistos.add(id); memoria.guardarLista('pueblo', [...vistos]); encendido[id] = performance.now() + 500; if (R.descubrir) R.descubrir(`sitio-${id}`); }
      delante = null; const [x, , w] = SITIOS[id].caja; viajar({ x: topeX(x + w / 2), y: base(), z: 1 }, 820, () => { if (nuevo && vistos.size === 9) { decir(T.todos); fugaz(); setTimeout(fugaz, 700); setTimeout(fugaz, 1300); } }); plano(); cartel();
    }, { once: true });
  }
  R.irAlSitio = (id) => { construir(); vista.scrollIntoView({ block: 'center', behavior: 'auto' }); medir(); entrar(id); };

  /* ── Arrastrar, con su inercia ── */
  let tocando = null; let arrastrado = false;
  vista.addEventListener('pointerdown', (e) => { if (e.button) return; arrastrado = false; tocando = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.x, ux: e.clientX, ut: e.timeStamp, v: 0 }; inercia = 0; });
  addEventListener('pointermove', (e) => {
    if (!tocando || e.pointerId !== tocando.id) { if (e.pointerType === 'mouse' && despierta) raton = e.clientX / innerWidth * 2 - 1; return; }
    const dx = e.clientX - tocando.x; if (!arrastrado && Math.abs(dx) > 7) { arrastrado = true; elegido = null; callado = 0; if (vista.setPointerCapture) try { vista.setPointerCapture(e.pointerId); } catch { /* ya se había soltado */ } }
    if (!arrastrado) return; const dt = Math.max(1, e.timeStamp - tocando.ut); tocando.v = (e.clientX - tocando.ux) / dt; tocando.ux = e.clientX; tocando.ut = e.timeStamp;
    if (bola) { bola.x = Math.max(-46, Math.min(46, dx * 0.5)); soplar(tocando.v * 1.6); return; }
    ruta = null; cam.z = 1; cam.y = base(); cam.x = topeX(tocando.cx - dx / esc); colocar(); cartel(); despertar();
  });
  const soltar = (e) => { if (!tocando || e.pointerId !== tocando.id) return; if (arrastrado && !bola) inercia = -tocando.v / esc * 16; if (bola) bola.x = 0; tocando = null; setTimeout(() => { arrastrado = false; }, 0); };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  vista.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || bola) return; e.preventDefault(); ruta = null; elegido = null; callado = 0; cam.x = topeX(cam.x + e.deltaX / esc); colocar(); cartel(); despertar(); }, { passive: false });
  vista.addEventListener('scroll', () => { vista.scrollLeft = 0; vista.scrollTop = 0; }); // al enfocar un cartel, el navegador no debe mover nada
  vista.addEventListener('keydown', (e) => { if (e.target !== vista) return; if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); } else if (e.key === 'Enter' && delante) entrar(delante); });
  // Las farolas se apagan y se encienden al tocarlas; la luna suelta una estrella fugaz
  const apagadas = new Set(); let luna = 0;
  vista.addEventListener('click', (e) => {
    if (arrastrado || bola || e.target.closest('button')) return; const r = vista.getBoundingClientRect(); const mx = e.clientX - r.left; const my = e.clientY - r.top;
    const f = P.luces.findIndex((l) => l.tono === 'c' && l.de === null && !l.capa && l.f === 1 && Math.hypot(punto(l.x, l.y)[0] - mx, punto(l.x, l.y + 60)[1] - my) < 60);
    if (f >= 0) { [f, f + 1].forEach((i) => (apagadas.has(i) ? apagadas.delete(i) : apagadas.add(i))); despertar(); return; }
    const L = $('pb-luna').getBoundingClientRect(); if (Math.hypot(L.left + L.width / 2 - e.clientX, L.top + L.height / 2 - e.clientY) < L.width) { luna++; fugaz(); }
  });
  function fugaz() { if (quieto) return; const s = el('i', { class: 'pb-fugaz', style: `left:${15 + Math.random() * 55}%;top:${4 + Math.random() * 16}%` }); $('pb-cielo').append(s); setTimeout(() => s.remove(), 1500); }

  /* ── Luz, humo y nieve ── */
  const sprite = (cs) => { const s = document.createElement('canvas'); s.width = s.height = 128; const c = s.getContext('2d'); const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); cs.forEach(([o, q]) => g.addColorStop(o, q)); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return s; };
  const S = {
    c: sprite([[0, 'rgba(255,214,140,.62)'], [0.3, 'rgba(250,182,92,.26)'], [1, 'rgba(240,150,60,0)']]), s: sprite([[0, 'rgba(255,206,128,.6)'], [0.45, 'rgba(246,176,86,.24)'], [1, 'rgba(240,150,60,0)']]),
    z: sprite([[0, 'rgba(120,200,214,.6)'], [1, 'rgba(70,140,160,0)']]), g: sprite([[0, 'rgba(236,128,108,.5)'], [0.4, 'rgba(200,84,79,.2)'], [1, 'rgba(168,67,63,0)']]),
    b: sprite([[0, 'rgba(255,248,226,1)'], [0.13, 'rgba(255,226,160,.95)'], [0.22, 'rgba(248,190,100,.42)'], [1, 'rgba(246,170,80,0)']]), h: sprite([[0, 'rgba(205,220,232,.5)'], [0.5, 'rgba(180,200,216,.2)'], [1, 'rgba(170,190,208,0)']]),
  };
  let copos = []; let miCopo = null;
  function nevar() { const n = Math.min(190, Math.round(vw * vh / 4200)); copos = Array.from({ length: quieto ? Math.round(n / 2) : n }, () => ({ x: Math.random() * vw, y: Math.random() * vh, p: 0.35 + Math.random() ** 1.6 * 1.25, f: Math.random() * 6.3, vx: 0, vy: 0 })); }
  R.ponerCopo = (c) => { miCopo = c; }; // el que diseña en el taller cae aquí
  let ultX = 0;
  function pintar(t) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, vw, vh); cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < P.luces.length; i++) {
      const l = P.luces[i]; if (apagadas.has(i)) continue; const [x, y, s] = punto(l.x, l.y, l.capa ? 0.5 : 1); const r = l.r * s; if (x < -r || x > vw + r) continue;
      const on = l.de ? (vistos.has(l.de) && t > encendido[l.de] ? 1 : 0.6) : 0.9; cx.globalAlpha = Math.min(1, l.f * on * (0.94 + 0.06 * Math.sin(t / 900 + i * 2.1) + (l.tono === 'g' ? 0.05 * Math.sin(t / 130 + i) : 0)));
      const ry = l.tono === 's' ? r * 0.24 : r; cx.drawImage(S[l.tono], x - r, y - ry, r * 2, ry * 2);
    }
    const T9 = vistos.size === 9;
    for (const b of P.bombillas) {
      const [x, y, s] = punto(b.x, b.y); if (x < -12 || x > vw + 12) continue; const suyo = vistos.has(b.de) && t > encendido[b.de] + b.i * 70; const r = (b.r || 1) * 15 * s;
      if (!suyo && !b.siempre) { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 0.9; cx.fillStyle = '#2a3f55'; cx.beginPath(); cx.arc(x, y, r * 0.2, 0, 7); cx.fill(); cx.globalCompositeOperation = 'lighter'; continue; }
      const ola = b.carrera ? 0.55 + 0.45 * Math.sin(t / 170 - b.i * 1.3) : b.arbol ? 0.72 + 0.28 * Math.sin(t / 620 + b.i * 1.7) : 0.88 + 0.12 * Math.sin(t / 800 + b.i);
      cx.globalAlpha = quieto ? 0.9 : ola; const R2 = r * (suyo || T9 ? 1.25 : 1); cx.drawImage(S.b, x - R2, y - R2, R2 * 2, R2 * 2);
    }
    cx.globalCompositeOperation = 'source-over';
    for (const u of P.humos) for (let k = 0; k < 5; k++) {
      const a = quieto ? k / 5 : (t / 9000 + k / 5 + u.x / 999) % 1; const [x, y, s] = punto(u.x + Math.sin(a * 5 + u.x) * 16 * a + a * 46, u.y - a * 190); const r = (13 + a * 58) * s; if (x < -r || x > vw + r) continue;
      cx.globalAlpha = (1 - a) * 0.5 * Math.min(1, a * 8); cx.drawImage(S.h, x - r, y - r, r * 2, r * 2);
    }
    const dx = (cam.x - ultX) * esc; ultX = cam.x; const dt = Math.min(3, (t - (pintar.t || t)) / 16.7); pintar.t = t; cx.fillStyle = '#f1f6fa';
    for (let i = 0; i < copos.length; i++) {
      const c = copos[i]; if (!quieto) { c.vx *= 0.95; c.vy *= 0.95; c.x += (Math.sin(t / 1700 + c.f) * 0.35 + c.vx) * dt - dx * c.p * 0.9; c.y += (0.35 + c.p * 0.75 + c.vy) * dt; }
      if (c.y > vh + 6) { c.y = -6; c.x = Math.random() * vw; } if (c.x < -8) c.x += vw + 16; else if (c.x > vw + 8) c.x -= vw + 16;
      cx.globalAlpha = Math.min(0.95, 0.35 + c.p * 0.4); if (miCopo && i % 9 === 0) { const r = 8 + c.p * 7; cx.save(); cx.translate(c.x, c.y); cx.rotate(t / 2600 + c.f); cx.drawImage(miCopo, -r, -r, r * 2, r * 2); cx.restore(); } else { cx.beginPath(); cx.arc(c.x, c.y, 0.7 + c.p * 1.5, 0, 7); cx.fill(); }
    }
    if (bola) remolino(t, dt);
    cx.globalAlpha = 1;
  }

  /* ── El bucle: solo trabaja cuando se ve, y a media velocidad si no pasa nada ── */
  let visible = false; let cuadro = 0; let antes = 0; let despierta = false; let activoHasta = 0;
  const despertar = () => { activoHasta = performance.now() + 900; };
  function bucle(t) {
    cuadro = 0; if (!visible || document.hidden || !vw) return; cuadro = requestAnimationFrame(bucle); const activo = ruta || inercia || bola || t < activoHasta || tocando; if (!activo && t - antes < 31) return;
    const f = Math.min(3, (t - antes) / 16.7); antes = t;
    if (ruta) { const q = Math.min(1, (t - ruta.t0) / ruta.ms); const s = suave(Math.max(0, q)); ['x', 'y', 'z'].forEach((k) => { cam[k] = ruta.de[k] + (ruta.a[k] - ruta.de[k]) * s; }); if (q === 1) { const l = ruta.luego; ruta = null; if (l) l(); } cartel(); }
    else if (inercia) { cam.x = topeX(cam.x + inercia * f); inercia *= 0.94 ** f; if (Math.abs(inercia) < 0.3) inercia = 0; cartel(); }
    const m = ratonS; ratonS += (raton - ratonS) * 0.06 * f; if (ruta || inercia || tocando || bola || Math.abs(m - ratonS) > 0.0006 || activo) colocar(); pintar(t);
  }
  const seguir = () => { if (!cuadro && visible && !document.hidden && !quieto) cuadro = requestAnimationFrame(bucle); if (quieto && visible && vw) { colocar(); pintar(0); } };

  /* ── La bola de nieve ── */
  let bola = null; const frase = baraja(TEXTOS.bola.length); let nieveB = [];
  const centro = () => [vw / 2, vh * 0.43]; const radio = () => Math.min(vw * 0.45, vh * 0.385);
  function soplar(v) { nieveB.forEach((c) => { c.vx += v * (0.4 + Math.random()); c.vy -= Math.abs(v) * Math.random() * 0.8; }); }
  function sacudida() {
    const n = TEXTOS.bola[frase()]; $('pb-nombre').textContent = ''; $('bola-txt').textContent = n;
    const R0 = radio(); const [x0, y0] = centro();
    if (!nieveB.length) nieveB = Array.from({ length: Math.min(420, Math.round(R0 * R0 / 95)) }, () => { const a = Math.random() * 6.3; const r = Math.sqrt(Math.random()) * R0; return { x: x0 + Math.cos(a) * r, y: y0 + Math.abs(Math.sin(a)) * r, r: 0.8 + Math.random() ** 2 * 2.6, vx: 0, vy: 0, f: Math.random() * 6.3 }; });
    bola.giro = 1; nieveB.forEach((c) => { c.vx = (Math.random() - 0.5) * 20; c.vy = -3 - Math.random() * 15; });
    if (!quieto) $('pb-globo').animate([{ transform: 'none' }, { transform: 'translate(-22px,-8px) rotate(-7deg)' }, { transform: 'translate(24px,-4px) rotate(8deg)' }, { transform: 'translate(-18px,-10px) rotate(-6deg)' }, { transform: 'translate(14px,-3px) rotate(5deg)' }, { transform: 'translate(-6px,0) rotate(-2deg)' }, { transform: 'none' }], { duration: 1050, easing: 'ease-in-out' });
    else pintar(0);
  }
  function remolino(t, dt) {
    const R0 = radio() - 3; const [x0, y0] = centro(); bola.giro *= 0.987 ** dt; cx.fillStyle = '#fff'; const [mx] = [bola.x];
    $('pb-globo').style.translate = `${(bola.s = (bola.s || 0) + ((mx || 0) - (bola.s || 0)) * 0.2).toFixed(1)}px 0`;
    for (const c of nieveB) {
      const dx = c.x - x0; const dy = c.y - y0; const d = Math.hypot(dx, dy) || 1; c.vx += (-dy / d) * bola.giro * 0.34 * dt - dx / R0 * bola.giro * 0.5 * dt + Math.sin(t / 700 + c.f) * 0.02; c.vy += (dx / d) * bola.giro * 0.34 * dt - dy / R0 * bola.giro * 0.4 * dt + (0.035 + c.r * 0.012) * dt; c.vx *= 0.972 ** dt; c.vy *= 0.972 ** dt; c.x += c.vx * dt; c.y += c.vy * dt;
      const nx = c.x - x0; const ny = c.y - y0; const nd = Math.hypot(nx, ny); if (nd > R0) { const ux = nx / nd; const uy = ny / nd; const v = c.vx * ux + c.vy * uy; c.x = x0 + ux * R0; c.y = y0 + uy * R0; if (v > 0) { c.vx -= ux * v * 1.6; c.vy -= uy * v * 1.6; } }
      cx.globalAlpha = 0.55 + c.r * 0.15; cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 7); cx.fill();
    }
  }
  function enBola(si) {
    if (si === Boolean(bola)) return; elegido = null; $('agitar').textContent = si ? 'Otra sacudida' : 'Agitar el pueblo'; $('pb-dejar').hidden = !si; $('pb-pie').inert = si; pueblo.classList.toggle('en-bola', si); $$('button', capas.pueblo.n).forEach((b) => { b.inert = si; });
    if (si) { bola = { x: 0, giro: 0 }; if (delante) botones[delante].classList.remove('delante'); delante = null; viajar({ x: 1740, y: base() - 40, z: 0.86 }, 950); setTimeout(() => bola && sacudida(), quieto ? 0 : 900); } else { bola = null; nieveB = []; $('pb-globo').style.translate = ''; $('bola-txt').textContent = ''; viajar({ x: topeX(1765), y: base(), z: 1 }, 900); }
  }
  $('agitar').onclick = () => { construir(); if (bola) sacudida(); else enBola(true); if (R.descubrir) R.descubrir('bola'); };
  $('pb-dejar').onclick = () => { enBola(false); $('agitar').focus({ preventScroll: true }); };

  /* ── Sonido del pueblo: viento y alguna campanilla, hechos aquí mismo. Solo si se pide ── */
  let audio = null;
  function sonido(si) {
    $('pb-sonido').setAttribute('aria-pressed', String(si)); $('pb-sonido').textContent = si ? 'Quitar el viento' : 'Oír el viento';
    if (!si) { if (audio) { clearInterval(audio.reloj); audio.sal.gain.linearRampToValueAtTime(0, audio.ac.currentTime + 0.4); const a = audio; audio = null; setTimeout(() => a.ac.close(), 600); } return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { decir('Este navegador no me deja hacer ruido.'); $('pb-sonido').setAttribute('aria-pressed', 'false'); return; }
    const ac = new AC(); const sal = ac.createGain(); sal.gain.value = 0; sal.connect(ac.destination); sal.gain.linearRampToValueAtTime(0.5, ac.currentTime + 2);
    const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = buf.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = (u + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 3.2; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); }
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const fi = ac.createBiquadFilter(); fi.type = 'bandpass'; fi.frequency.value = 420; fi.Q.value = 0.7; const lfo = ac.createOscillator(); const lg = ac.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 230; lfo.connect(lg).connect(fi.frequency); s.connect(fi).connect(sal); s.start(); lfo.start();
    const NOTAS = [1046.5, 1174.7, 1318.5, 1568, 1760]; const reloj = setInterval(() => { if (Math.random() < 0.45) { const o = ac.createOscillator(); const g = ac.createGain(); const t = ac.currentTime; o.frequency.value = NOTAS[Math.floor(Math.random() * 5)]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); o.connect(g).connect(sal); o.start(t); o.stop(t + 2.5); } }, 1900);
    audio = { ac, sal, reloj };
  }
  $('pb-sonido').onclick = () => sonido(!audio);

  /* ── En marcha: el dibujo se monta cuando ya falta poco para llegar ── */
  let hecho = false;
  function construir() {
    if (hecho) return; hecho = true; const t = P.todo(); for (const k in t) capas[k].n.insertAdjacentHTML('afterbegin', t[k]); vista.classList.add('lista');
    const h = new Date().getHours(); if ((h >= 7 && h < 9) || (h >= 18 && h < 20)) $('pb-cielo').classList.add('ocaso');
    let e = ''; for (let i = 0; i < 90; i++) e += `<circle cx="${(Math.random() * 100).toFixed(1)}" cy="${(Math.random() ** 1.4 * 52).toFixed(1)}" r="${(0.04 + Math.random() ** 3 * 0.14).toFixed(2)}" opacity="${(0.35 + Math.random() * 0.6).toFixed(2)}"/>`; $('pb-estrellas').innerHTML = `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMin slice" fill="#eaf2f8" aria-hidden="true">${e}</svg>`;
  }
  plano();
  alVer(vista, () => { construir(); medir(); cartel(); }, { margen: '1200px 0px' });
  alVer(vista, (v) => { visible = v; despierta = v; if (v && !vw) medir(); if (!v && audio) sonido(false); if (v && delante === null && !bola) cartel(); seguir(); }, { siempre: true });
  document.addEventListener('visibilitychange', () => { seguir(); if (document.hidden && audio) sonido(false); });
  let espera = 0; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { if (bola) enBola(false); medir(); seguir(); }, 160); });
})();
