'use strict';
/* El pueblo, dibujado a mano con código: cuatro capas de SVG con un mismo punto de fuga.
   Aquí solo está lo que no se mueve. Las luces, el humo y la nieve van en un canvas por encima (pueblo.js). */
window.PUEBLO = (() => {
  const W = 3800; const H = 1300; const FUGA = [1720, 770]; // hacia la plaza
  let semilla = 7;
  const az = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const n = (v) => +v.toFixed(1);
  const lej = ([x, y], k) => [x + (FUGA[0] - x) * k, y + (FUGA[1] - y) * k];
  const pol = (ps, f, e = '') => `<path d="M${ps.map((p) => `${n(p[0])} ${n(p[1])}`).join('L')}z" fill="${f}" ${e}/>`;
  const r = (x, y, w, h, f, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${e}/>`;
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const li = (d, c, g, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${g}" ${e}/>`;
  const c = (x, y, ra, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(ra)}" fill="${f}" ${e}/>`;
  const el = (x, y, a, b, f, e = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${e}/>`;
  const t = (x, y, s, txt, f, e = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Ibarra,Georgia,serif" ${e}>${txt}</text>`;

  /* Lo que el canvas necesita saber: focos, bombillas y chimeneas, en coordenadas del pueblo */
  const luces = []; const bombillas = []; const humos = [];
  const foco = (x, y, ra, de, tono = 'c', f = 1) => luces.push({ x, y, r: ra, de, tono, f });

  /* ── Nieve posada: por arriba lisa, por abajo a trompicones ── */
  function nieve(x1, y1, x2, y2, grosor = 16, hilos = true) {
    const largo = Math.hypot(x2 - x1, y2 - y1); const k = Math.max(2, Math.round(largo / 34)); let d = `M${n(x1)} ${n(y1)}`; let car = '';
    d += `Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 - grosor * 0.55)} ${n(x2)} ${n(y2)}`;
    for (let i = k; i > 0; i--) {
      const a = i / k; const b = (i - 1) / k; const h = grosor * (0.55 + az() * 0.75);
      const xb = x1 + (x2 - x1) * b; const yb = y1 + (y2 - y1) * b; const xm = x1 + (x2 - x1) * (a + b) / 2; const ym = y1 + (y2 - y1) * (a + b) / 2;
      d += `Q${n(xm)} ${n(ym + h * 1.7)} ${n(xb)} ${n(yb + (b ? grosor * 0.3 : 0))}`;
      if (hilos && az() > 0.62) { const l = 9 + az() * 17; car += `M${n(xm - 2.4)} ${n(ym + h * 0.7)}l2.4 ${n(l)} 2.4-${n(l)}z`; }
    }
    return p(`${d}z`, 'url(#pb-nieve)') + (car ? p(car, '#cfe0ec', 'opacity=".75"') : '');
  }

  /* ── Ventana encendida, con cortina, cruceta y alféizar nevado ── */
  function ventana(x, y, w, h, o = {}) {
    const arco = o.arco ? `M${n(x)} ${n(y + h)}V${n(y + w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w)} ${n(y + w / 2)}V${n(y + h)}z` : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h-${n(w)}z`;
    const m = o.marco || '#2a1b16'; const s = li(arco, m, 7) + p(arco, o.apagada ? 'url(#pb-vidrio-no)' : 'url(#pb-vidrio)');
    let q = '';
    if (o.cortina !== false && !o.apagada) q += p(`M${n(x)} ${n(y + (o.arco ? w * 0.3 : 0))}q${n(w * 0.34)} ${n(h * 0.3)} ${n(w * 0.06)} ${n(h * 0.92)}h-${n(w * 0.06)}zM${n(x + w)} ${n(y + (o.arco ? w * 0.3 : 0))}q-${n(w * 0.34)} ${n(h * 0.3)}-${n(w * 0.06)} ${n(h * 0.92)}h${n(w * 0.06)}z`, o.tela || '#a8433f', 'opacity=".55"');
    if (o.cruz !== false) q += li(`M${n(x + w / 2)} ${n(y)}V${n(y + h)}M${n(x)} ${n(y + h * 0.45)}H${n(x + w)}`, m, Math.max(3, w * 0.055));
    if (o.alfeizar !== false) q += r(x - 6, y + h + 2, w + 12, 6, '#1d2733') + p(`M${n(x - 8)} ${n(y + h + 3)}q${n(w * 0.2)}-9 ${n(w * 0.5)}-7t${n(w * 0.5 + 16)} 6q2 5-4 5H${n(x - 5)}q-5 0-3-4z`, '#e4eef5');
    if (!o.apagada && o.de) foco(x + w / 2, y + h / 2, Math.max(w, h) * 1.5, o.de, 'c', 0.55);
    return s + q;
  }

  /* Muro con su lateral en perspectiva, textura y sombra */
  const hondo = (x, w, k) => Math.min(k, 58 / Math.abs(FUGA[0] - (x + w / 2 < FUGA[0] ? x + w : x)));
  function muro(x, b, w, h, k0, color, lado, trama) {
    const k = hondo(x, w, k0);
    const t0 = b - h; const der = x + w / 2 < FUGA[0]; const e = der ? x + w : x;
    const A = [e, b]; const B = [e, t0]; const lat = [A, B, lej(B, k), lej(A, k)];
    return pol(lat, lado) + pol(lat, 'url(#pb-lat)') + r(x, t0, w, h, color) + (trama ? r(x, t0, w, h, `url(#pb-${trama})`) : '') + r(x, t0, w, h, 'url(#pb-muro)');
  }
  /* Tejado a dos aguas con el frontón de cara */
  function fronton(x, b, w, a, k0, color, vuelo = 26) {
    const k = hondo(x, w, k0);
    const L = [x - vuelo, b + 10]; const R = [x + w + vuelo, b + 10]; const P = [x + w / 2, b - a]; const der = x + w / 2 < FUGA[0]; const E = der ? R : L; const E2 = lej(E, k); const P2 = lej(P, k);
    return pol([P, E, E2, P2], '#8fa8bc') + pol([P, E, E2, P2], 'url(#pb-agua)') + pol([[x - 4, b + 2], [x + w + 4, b + 2], P], color) + pol([[x - 4, b + 2], [x + w + 4, b + 2], P], 'url(#pb-muro)')
      + li(`M${n(L[0])} ${n(L[1])}L${n(P[0])} ${n(P[1])}L${n(R[0])} ${n(R[1])}`, '#2b1c18', 15, 'stroke-linejoin="round"') + nieve(L[0] - 4, L[1] - 6, P[0], P[1] - 12, 14, false) + nieve(P[0], P[1] - 12, R[0] + 4, R[1] - 6, 14, false);
  }
  /* Tejado con el faldón hacia nosotros */
  function faldon(x, b, w, a, k0, color, vuelo = 24) {
    const k = hondo(x, w, k0);
    const L = [x - vuelo, b + 6]; const R = [x + w + vuelo, b + 6]; const cL = lej([x, b - a], k / 2); const cR = lej([x + w, b - a], k / 2); const der = x + w / 2 < FUGA[0]; const e = der ? [x + w, b] : [x, b];
    return pol([e, der ? cR : cL, lej(e, k)], color) + pol([e, der ? cR : cL, lej(e, k)], 'url(#pb-lat)') + pol([L, R, cR, cL], '#c3d4e1') + pol([L, R, cR, cL], 'url(#pb-tejado)') + nieve(L[0], L[1] - 3, R[0], R[1] - 3, 20) + li(`M${n(cL[0])} ${n(cL[1])}L${n(cR[0])} ${n(cR[1])}`, '#f3f8fb', 8, 'stroke-linecap="round"');
  }
  function chimenea(x, y, h, de) { humos.push({ x: x + 17, y: y - h - 10, de }); return r(x, y - h, 34, h + 20, '#4a2d27') + r(x, y - h, 34, h + 20, 'url(#pb-ladrillo)') + r(x + 20, y - h, 14, h + 20, '#000', 'opacity=".25"') + p(`M${x - 6} ${y - h + 2}q4-14 22-14t24 14q-10 6-23 4t-23-4z`, '#edf4f8'); }
  /* Farola de fundición con su charco de luz en la nieve */
  function farola(x, b, e = 1, de = null) {
    const y = b - 190 * e; foco(x, y - 16 * e, 150 * e, de, 'c', 1); foco(x, b - 6, 150 * e, de, 's', 0.6);
    return `<g transform="translate(${x} ${b}) scale(${e})">${el(4, 0, 30, 6, '#0a1420', 'opacity=".35"')}<path d="M-13 2h26l-5-14H-8z" fill="#17212c"/><path d="M-4-10h8l-2-168h-4z" fill="#1d2935"/><path d="M-1-10h3l-1-168h-1z" fill="#516579" opacity=".6"/><path d="M-9-60h18v5H-9zM-7-150h14v5H-7z" fill="#1d2935"/><path d="M-14-222h28l-6 42H-8z" fill="url(#pb-vidrio)"/><path d="M-14-222h28l-6 42H-8zM0-222v42" fill="none" stroke="#17212c" stroke-width="3"/><path d="M-20-222q20-26 40 0z" fill="#17212c"/><path d="M-22-223q4-19 22-20t22 20q-8 5-22 3t-22-3z" fill="#edf4f8"/></g>`;
  }
  /* Abeto nevado */
  function abeto(x, b, e = 1, tono = '#16302b') {
    let s = `<g transform="translate(${n(x)} ${n(b)}) scale(${n(e * 10) / 10})">${el(0, 0, 46, 8, '#0a1420', 'opacity=".3"')}<path d="M-6-26H6V2H-6z" fill="#2c1b14"/>`;
    [[62, -18, 74], [50, -66, 66], [38, -112, 58], [25, -152, 50]].forEach(([a, y, h]) => { s += `<path d="M-${a} ${y}Q-${a * 0.3} ${y - h * 0.35} 0 ${y - h}Q${a * 0.3} ${y - h * 0.35} ${a} ${y}q-${a * 0.25} 9-${a * 0.5} 3-${a * 0.25} 8-${a * 0.5} 3-${a * 0.25} 7-${a * 0.5} 2-${a * 0.25} 4-${a * 0.5}-8z" fill="${tono}"/><path d="M-${a * 0.86} ${y - 6}Q-${a * 0.28} ${y - h * 0.4} 0 ${y - h}Q${a * 0.12} ${y - h * 0.55} ${a * 0.24} ${y - h * 0.46}q-${a * 0.2} 6-${a * 0.34} 12-${a * 0.1}-3-${a * 0.22} 9-${a * 0.18}-2-${a * 0.3} 10z" fill="#dbe7ef" opacity=".85"/>`; });
    return `${s}</g>`;
  }
  /* Guirnalda en el alero: se enciende cuando se ha entrado */
  function alero(x1, y1, x2, y2, caida, k, de) {
    const cx = (x1 + x2) / 2; const cy = (y1 + y2) / 2 + caida * 2;
    for (let i = 0; i <= k; i++) { const s = i / k; bombillas.push({ x: (1 - s) ** 2 * x1 + 2 * s * (1 - s) * cx + s * s * x2, y: (1 - s) ** 2 * y1 + 2 * s * (1 - s) * cy + s * s * y2 + 6, de, i }); }
    return li(`M${n(x1)} ${n(y1)}Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}`, '#0c1219', 2.4);
  }
  const corona = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="15" fill="none" stroke="#1f4535" stroke-width="9"/><circle r="15" fill="none" stroke="#3a7257" stroke-width="4" stroke-dasharray="4 5"/><path d="M0 14l-9 10 4 2 5-8 5 8 4-2z" fill="#a8433f"/><circle cy="14" r="3.5" fill="#c4564f"/></g>`;
  const charco = (x, y, a, b, o = 0.75) => el(x, y, a, b, 'url(#pb-charco)', `opacity="${o}"`);
  const sombra = (x, b, w) => el(x + w / 2, b + 4, w * 0.6, 16, '#0b1a29', 'opacity=".4"');
  const puerta = (x, b, w, h, color, o = {}) => r(x - 7, b - h - 7, w + 14, h + 7, '#21150f') + r(x, b - h, w, h, color) + r(x, b - h, w, h, 'url(#pb-muro)') + (o.doble ? li(`M${x + w / 2} ${b - h}V${b}`, '#1a100c', 3) : '') + (o.vidrio !== false ? r(x + 9, b - h + 10, w - 18, h * 0.42, 'url(#pb-vidrio)') + (o.doble ? r(x + w / 2 - 6, b - h + 8, 12, h * 0.44, color) : '') : '') + c(x + w - 10, b - h * 0.42, 3.6, '#e0b25e') + r(x - 14, b - 5, w + 28, 9, '#b9cbd9');

  /* ════════ Los nueve lugares ════════ */
  const sitio = (id, ...s) => `<g id="p-${id}" class="pb-sitio">${s.join('')}</g>`;

  function taller() {
    const x = 120; const b = 985; const w = 330; const k = 0.1; let troncos = '';
    for (let i = 0; i < 9; i++) troncos += r(x - 8, b - 226 + i * 25, w + 16, 22, i % 2 ? '#5a3d2a' : '#64452f', 'rx="10"') + r(x - 8, b - 209 + i * 25, w + 16, 5, '#2b1a11', 'opacity=".4" rx="2"');
    let rueda = ''; for (let i = 0; i < 6; i++) rueda += `<g transform="rotate(${i * 60})"><path d="M0 0V-44M0-22l-10-10M0-22l10-10M0-34l-7-7M0-34l7-7"/></g>`;
    foco(x + 108, b - 120, 190, 'taller', 'c', 0.8); foco(x + 100, b + 22, 190, 'taller', 's', 0.8);
    let lena = ''; for (let f = 0; f < 3; f++) for (let i = 0; i < 5 - f; i++) lena += c(x + w + 34 + i * 25 + f * 12.5, b - 14 - f * 22, 12.5, '#8a6242') + c(x + w + 34 + i * 25 + f * 12.5, b - 14 - f * 22, 7, '#b58a5c') + c(x + w + 34 + i * 25 + f * 12.5, b - 14 - f * 22, 2.5, '#8a6242');
    return sitio('taller', sombra(x, b, w + 60), muro(x, b, w, 226, k, '#4a3122', '#2f1f17'), troncos, r(x - 8, b - 226, w + 16, 226, 'url(#pb-muro)'), chimenea(x + 250, b - 318, 66, 'taller'), faldon(x, b - 226, w, 128, k, '#3b2519', 34),
      c(x + 108, b - 122, 66, '#21150f'), c(x + 108, b - 122, 57, 'url(#pb-vidrio)'), `<g transform="translate(${x + 108} ${b - 122})" stroke="#2f4a63" stroke-width="5.5" stroke-linecap="round" fill="none">${rueda}</g>`,
      puerta(x + 222, b, 66, 136, '#2f5a68'), corona(x + 255, b - 78, 0.7), alero(x - 26, b - 214, x + w + 28, b - 214, 16, 13, 'taller'),
      `<g transform="rotate(-2 ${x + 165} ${b - 262})">${r(x + 66, b - 288, 200, 42, '#2a1810', 'rx="4"')}${t(x + 166, b - 259, 27, 'Taller de copos', '#f3e0bd')}</g>`, lena, p(`M${x + w + 18} ${b - 66}q30-20 62-18t58 26q-26 8-60 4t-60-12z`, '#e8f1f6'), charco(x + 112, b + 26, 170, 34));
  }

  function correos() {
    const x = 560; const b = 1000; const w = 350; const k = 0.11; const y = b - 290;
    foco(x + w / 2, b - 90, 170, 'correos', 'c', 0.7); foco(x + w / 2, b + 24, 230, 'correos', 's', 0.9);
    return sitio('correos', sombra(x, b, w + 50), muro(x, b, w, 290, k, '#7b6f63', '#4a443f', 'piedra'), chimenea(x + 268, y - 60, 76, 'correos'), fronton(x, y, w, 150, k, '#6e6258', 32),
      c(x + w / 2, y - 52, 34, '#2b1c18'), c(x + w / 2, y - 52, 27, '#f0e2c4'), li(`M${x + w / 2} ${y - 52}v-17M${x + w / 2} ${y - 52}l11 7`, '#2b1c18', 4, 'stroke-linecap="round"'),
      r(x - 6, b - 40, w + 12, 40, '#544b44'), r(x - 6, b - 40, w + 12, 40, 'url(#pb-piedra)'),
      ventana(x + 32, b - 176, 68, 100, { de: 'correos', tela: '#c9973c' }), ventana(x + w - 100, b - 176, 68, 100, { de: 'correos', tela: '#c9973c' }),
      r(x + 24, b - 262, w - 48, 54, '#1f1511', 'rx="3"'), r(x + 29, b - 257, w - 58, 44, '#c9973c', 'rx="2"'), t(x + w / 2, b - 223, 36, 'Correos', '#2a1b12', 'font-weight="600"'),
      puerta(x + 132, b, 86, 150, '#7a2a2e', { doble: true }), alero(x - 14, y + 6, x + w + 14, y + 6, 14, 14, 'correos'),
      // El buzón
      el(x - 44, b + 16, 34, 8, '#0b1a29', 'opacity=".4"'), r(x - 68, b - 84, 48, 98, '#d2a13f', 'rx="4"'), r(x - 34, b - 84, 14, 98, '#8f6a22', 'rx="4"'), p(`M${x - 72} ${b - 82}q0-24 28-24t28 24z`, '#c08f31'), p(`M${x - 74} ${b - 88}q2-26 30-27t30 27q-14 7-30 5t-30-5z`, '#edf4f8'), r(x - 60, b - 66, 32, 6, '#2b1c12', 'rx="3"'), r(x - 72, b + 10, 56, 8, '#7d5c1d'),
      // Un trineo con paquetes
      `<g transform="translate(${x + w + 26} ${b + 26})">${li('M-6 0q-16-2-14-16M-6 0H104M8 0V-16M90 0V-16', '#5a3426', 6, 'stroke-linecap="round"')}${r(-2, -24, 104, 9, '#8a5a3a', 'rx="3"')}${r(8, -62, 42, 38, '#a8433f')}${r(26, -62, 6, 38, '#f0d9a6')}${r(54, -52, 36, 28, '#2f5a68')}${r(69, -52, 6, 28, '#f0d9a6')}${r(26, -84, 32, 22, '#c9973c')}${p('M5-63q20-9 47-1l-2 5q-24 5-44 1z', '#edf4f8')}</g>`, charco(x + w / 2, b + 30, 210, 36));
  }

  function calle() {
    const cx = 1075; const b = 1010; const F = [cx, 742]; const hacia = ([a, d], s) => [a + (F[0] - a) * s, d + (F[1] - d) * s];
    let s = pol([[cx - 120, b], [cx + 120, b], hacia([cx + 120, b], 0.92), hacia([cx - 120, b], 0.92)], 'url(#pb-calle)');
    const col = [['#4d3a3b', '#5d4642'], ['#33434c', '#3d525c'], ['#54422f', '#634d37']];
    [-1, 1].forEach((d) => { // casas a cada lado, metiéndose hacia el fondo
      for (let i = 2; i >= 0; i--) {
        const s0 = i * 0.27; const s1 = s0 + 0.25; const X = cx + d * 122; const alto = 330 + ((i * 53 + (d > 0 ? 40 : 0)) % 60);
        const A = hacia([X, b], s0); const B = hacia([X, b], s1); const C = hacia([X, b - alto], s1); const D = hacia([X, b - alto], s0);
        s += li(`M${n(D[0])} ${n(D[1])}L${n(C[0])} ${n(C[1])}`, '#eef5f9', 9 - i * 2, 'stroke-linecap="round"') + pol([A, B, C, D], col[i][d > 0 ? 0 : 1]) + pol([A, B, C, D], 'url(#pb-muro)');
        for (let f = 0; f < 2; f++) for (let v = 0; v < 2; v++) { const q = s0 + 0.055 + v * 0.1; const q2 = q + 0.055; const y0 = b - 90 - f * 118; const V = [hacia([X, y0], q), hacia([X, y0], q2), hacia([X, y0 - 62], q2), hacia([X, y0 - 62], q)]; const on = (i + f + v + (d > 0 ? 1 : 0)) % 3; s += pol(V, on ? 'url(#pb-vidrio)' : '#1c2a38', 'stroke="#1a120e" stroke-width="3"'); }
      }
    });
    for (let i = 0; i < 6; i++) { // guirnaldas de lado a lado
      const q = 0.04 + i * 0.145; const y = b - 292 + (i % 2) * 18; const A = hacia([cx - 122, y], q); const B = hacia([cx + 122, y + 12], q); const caida = 26 * (1 - q); const k = Math.max(5, Math.round(11 * (1 - q * 0.7)));
      s += alero(A[0], A[1], B[0], B[1], caida, k, 'calle'); for (let j = 0; j <= k; j++) { const u = bombillas[bombillas.length - 1 - j]; u.r = 1.05 - q * 0.75; u.siempre = true; }
    }
    foco(cx, 830, 210, 'calle', 'c', 0.9); foco(cx, b - 30, 230, 'calle', 's', 1);
    s += `<g transform="translate(${cx + 118} ${b + 34})">${el(0, 2, 26, 6, '#0b1a29', 'opacity=".4"')}<path d="M-5 0V-128H5V0z" fill="#4a2f20"/><path d="M-62-120H34l20 16-20 16h-96z" fill="#6b4630"/><path d="M-62-120H34l20 16-20 16h-96z" fill="url(#pb-muro)"/><path d="M-66-119q24-14 50-10t54 8q-20 8-52 5t-52-3z" fill="#edf4f8"/>${t(-8, -97, 21, '¿Por aquí?', '#f3e0bd', 'font-style="italic"')}</g>`;
    return sitio('calle', s);
  }

  function ventanas() {
    const x = 1270; const b = 985; const w = 300; const h = 560; const k = 0.1; const y = b - h; let v = '';
    for (let f = 0; f < 4; f++) for (let i = 0; i < 3; i++) { const q = f * 3 + i; const vx = x + 32 + i * 88; const vy = y + 34 + f * 108; v += `<g data-v="${q}">${r(vx - 16, vy, 13, 70, '#2f5a4a')}${r(vx + 61, vy, 13, 70, '#2f5a4a')}${ventana(vx, vy, 58, 70, { apagada: ![1, 3, 5, 7, 8, 10].includes(q), de: [1, 3, 5, 7, 8, 10].includes(q) ? null : undefined, marco: '#efe3cc', cortina: q % 2 === 0 ? false : undefined })}</g>`; }
    foco(x + w / 2, y + 200, 300, 'ventanas', 'c', 0.55); foco(x + w / 2, b + 22, 210, 'ventanas', 's', 0.8);
    return sitio('ventanas', sombra(x, b, w + 40), muro(x, b, w, h, k, '#7d4a35', '#472a21', 'ladrillo'), chimenea(x + 34, y - 88, 60, 'ventanas'), chimenea(x + 232, y - 92, 70, 'ventanas'), faldon(x, y, w, 118, k, '#3b2519', 20),
      `<g transform="translate(${x + w / 2} ${y - 34})"><path d="M-30 26V-14L0-40 30-14V26z" fill="#5b3527"/>${ventana(-15, -10, 30, 34, { marco: '#efe3cc', cortina: false })}${nieve(-38, -8, 0, -42, 9, false)}${nieve(0, -42, 38, -8, 9, false)}</g>`,
      r(x - 5, y + 2, w + 10, 13, '#d9c7a4'), v, r(x - 5, b - 92, w + 10, 9, '#d9c7a4'), puerta(x + 114, b, 72, 78, '#2f5a4a', { vidrio: false }), p(`M${x + 114} ${b - 78}a36 26 0 0 1 72 0z`, 'url(#pb-vidrio)'), corona(x + 150, b - 44, 0.85), alero(x - 8, y + 20, x + w + 8, y + 20, 12, 12, 'ventanas'), charco(x + w / 2, b + 24, 180, 30));
  }

  function arbol() {
    const x = 1765; const b = 1070; let s = el(x, b + 16, 330, 62, '#6f8da6') + el(x, b + 8, 320, 56, '#bccfdd') + el(x, b + 6, 250, 40, '#a3bbce') + el(x, b + 4, 190, 26, '#0c2233', 'opacity=".35"');
    s += p(`M${x - 24} ${b + 2}V${b - 80}H${x + 24}V${b + 2}q-24 10-48 0z`, '#3a2418');
    [[205, -46, 210, '#143027'], [176, -178, 196, '#17382d'], [144, -300, 180, '#1b4234'], [110, -408, 160, '#204c3c'], [74, -502, 140, '#265744']].forEach(([a, y, h, f], i) => {
      const Y = b + y; let d = `M${n(x - a)} ${Y}Q${n(x - a * 0.36)} ${n(Y - h * 0.3)} ${x} ${Y - h}Q${n(x + a * 0.36)} ${n(Y - h * 0.3)} ${n(x + a)} ${Y}`; const m = 7 - i; for (let j = 0; j < m; j++) d += `q-${n(a / m)} ${22 - i * 2}-${n(a * 2 / m)} 0`;
      s += p(`${d}z`, f) + p(`M${n(x + a * 0.1)} ${n(Y - h * 0.7)}Q${n(x + a * 0.4)} ${n(Y - h * 0.25)} ${n(x + a)} ${Y}q-${n(a * 0.2)} 16-${n(a * 0.42)} 4Q${n(x + a * 0.3)} ${n(Y - h * 0.3)} ${n(x + a * 0.1)} ${n(Y - h * 0.7)}z`, '#06140f', 'opacity=".4"');
      for (let j = 0; j < 3; j++) { const u = -0.72 + j * 0.42 + az() * 0.1; const px = x + a * u; const py = Y - h * (1 - Math.abs(u)) * 0.42 - 2; s += p(`M${n(px - a * 0.16)} ${n(py + 9)}q${n(a * 0.13)}-${n(19 - i * 2)} ${n(a * 0.36)}-5-${n(a * 0.1)} 14-${n(a * 0.36)} 5z`, '#e9f2f7', 'opacity=".9"'); }
      // Luces en espiral
      const q = 9 - i; for (let j = 0; j < q; j++) { const u = -0.86 + 1.72 * (j / (q - 1)); bombillas.push({ x: x + a * u * 0.93, y: Y - 12 - (1 - u * u) * -14 - Math.abs(u) * 10, de: 'arbol', i: j + i, r: 1.5, arbol: true, siempre: true }); bombillas.push({ x: x + a * u * 0.6, y: Y - h * 0.34 + (1 - u * u) * 12, de: 'arbol', i: j + i + 3, r: 1.2, arbol: true, siempre: (j + i) % 2 === 0 }); }
    });
    [[-104, -120, '#a8433f'], [66, -96, '#d8a24a'], [-40, -230, '#5d8fae'], [88, -238, '#a8433f'], [-66, -345, '#d8a24a'], [30, -430, '#c4564f']].forEach(([a, y, f]) => { s += c(x + a, b + y, 14, f) + c(x + a - 4, b + y - 5, 4, '#fff', 'opacity=".55"') + r(x + a - 3, b + y - 19, 6, 6, '#d8c49c'); });
    foco(x, b - 660, 170, null, 'c', 1.1); foco(x, b - 280, 360, 'arbol', 'c', 0.6); foco(x, b + 14, 380, 'arbol', 's', 0.9);
    s += `<g transform="translate(${x} ${b - 652})">${p('M0-40l10.6 25 27 2.200-20.600 17.700 6.200 26.400L0 17.300l-23.200 14 6.200-26.400-20.600-17.700 27-2.200z', '#ffdf9a')}${p('M0-40l10.600 25 27 2.200-20.600 17.700 6.200 26.400L0 17.300z', '#e2a640')}</g>`;
    [[-150, 8, 62, 44, '#7a2a2e', '#f0d9a6'], [-96, 16, 44, 56, '#2f5a68', '#e9c37a'], [88, 14, 70, 40, '#c9973c', '#7a2a2e'], [142, 6, 40, 34, '#3f6b52', '#f3e9d8']].forEach(([a, y, w, h, f, l]) => { s += r(x + a, b + y - h, w, h, f) + r(x + a + w * 0.7, b + y - h, w * 0.3, h, '#000', 'opacity=".22"') + r(x + a + w * 0.4, b + y - h, 9, h, l) + p(`M${n(x + a - 3)} ${n(b + y - h + 2)}q${w / 2}-13 ${w + 6} 0z`, '#eef5f9'); });
    return sitio('arbol', s);
  }

  function cine() {
    const x = 2130; const b = 1000; const w = 450; const h = 400; const k = 0.1; const y = b - h; let cart = '';
    for (let i = 0; i < 25; i++) { bombillas.push({ x: x + 16 + i * 17.4, y: b - 190, de: 'cine', i, r: 0.95, carrera: true, siempre: true }); bombillas.push({ x: x + 16 + i * 17.4, y: b - 116, de: 'cine', i: 24 - i, r: 0.95, carrera: true, siempre: true }); }
    for (let i = 0; i < 12; i++) bombillas.push({ x: x - 38 + (i % 2) * 58, y: y - 42 + Math.floor(i / 2) * 47, de: 'cine', i, r: 0.9, carrera: true });
    [[28, '#7a2a2e'], [w - 104, '#2f5a68']].forEach(([a, f]) => { cart += r(x + a - 5, b - 102, 86, 96, '#d8b469') + r(x + a, b - 97, 76, 86, f) + c(x + a + 38, b - 62, 20, '#f3e0bd', 'opacity=".9"') + p(`M${x + a} ${b - 11}v-20q20-16 38-6t38 0v26z`, '#0f1a26'); });
    foco(x + w / 2, b - 150, 330, 'cine', 'c', 0.9); foco(x + w / 2, b + 26, 320, 'cine', 's', 1);
    return sitio('cine', sombra(x, b, w + 30), muro(x, b, w, h, k, '#274552', '#152731', 'estuco'), muro(x + 95, y, w - 190, 66, k * 0.8, '#274552', '#152731'), muro(x + 160, y - 66, w - 320, 42, k * 0.7, '#2d4e5c', '#152731'),
      nieve(x - 8, y - 1, x + 95, y - 1, 15), nieve(x + w - 95, y - 1, x + w + 8, y - 1, 15), nieve(x + 89, y - 67, x + 160, y - 67, 13), nieve(x + w - 160, y - 67, x + w - 89, y - 67, 13), nieve(x + 154, y - 109, x + w - 154, y - 109, 14),
      [0, 1, 2, 3, 4].map((i) => r(x + 113 + i * 50, y - 50, 24, 230, i % 2 ? '#1c3541' : '#33596a', 'opacity=".8"')).join(''), c(x + w / 2, y + 30, 52, '#152731'), c(x + w / 2, y + 30, 43, '#e8cf9c'), [0, 60, 120, 180, 240, 300].map((q) => c(x + w / 2 + 26 * Math.cos(q * Math.PI / 180), y + 30 + 26 * Math.sin(q * Math.PI / 180), 9, '#274552')).join(''), c(x + w / 2, y + 30, 8, '#274552'),
      ventana(x + 26, y + 60, 60, 92, { de: 'cine', arco: true, marco: '#d8b469' }), ventana(x + w - 86, y + 60, 60, 92, { de: 'cine', arco: true, marco: '#d8b469' }),
      // Marquesina
      pol([[x - 14, b - 196], [x + w + 14, b - 196], [x + w + 14, b - 110], [x - 14, b - 110]], '#7a2a2e'), r(x + 12, b - 178, w - 24, 50, '#f6ead0'), r(x + 12, b - 178, w - 24, 50, 'url(#pb-calor)'), t(x + w / 2, b - 143, 27, 'Hoy: Una noche de diciembre', '#2a1b16', 'font-weight="600"'), nieve(x - 20, b - 197, x + w + 20, b - 197, 14),
      cart, puerta(x + 134, b, 182, 98, '#a5793a', { doble: true }), r(x + 134 + 40, b - 98, 5, 98, '#6d4d20'), r(x + 134 + 137, b - 98, 5, 98, '#6d4d20'), pol([[x + 150, b + 3], [x + 300, b + 3], [x + 340, b + 60], [x + 110, b + 60]], '#7a2a2e', 'opacity=".9"'),
      // El rótulo vertical
      r(x - 46, y - 58, 74, 286, '#5e1f24', 'rx="6"'), r(x - 40, y - 52, 62, 274, '#8b3034', 'rx="4"'), 'CINE'.split('').map((l, i) => t(x - 9, y + 4 + i * 62, 60, l, '#ffe7b8', 'font-weight="700"')).join(''), nieve(x - 50, y - 59, x + 32, y - 59, 12), charco(x + w / 2, b + 34, 290, 40));
  }

  function cafe() {
    const x = 2680; const b = 1005; const w = 340; const k = 0.1; const y = b - 268; let toldo = ''; const tw = w - 34; for (let i = 0; i < 10; i++) toldo += p(`M${n(x + 17 + i * tw / 10)} ${y + 82}h${n(tw / 10)}l${n((i - 4) * 1.6)} 44q-${n(tw / 20)} 15-${n(tw / 10)} 0z`, i % 2 ? '#efe3cc' : '#8b3034');
    foco(x + 120, b - 90, 210, 'cafe', 'c', 0.9); foco(x + 130, b + 26, 240, 'cafe', 's', 1);
    return sitio('cafe', sombra(x, b, w + 50), muro(x, b, w, 268, k, '#2c4f41', '#18302a', 'tabla'), chimenea(x + 62, y - 72, 72, 'cafe'), faldon(x, y, w, 128, k, '#22402f', 26),
      ventana(x + 30, b - 146, 170, 106, { de: 'cafe', cortina: false, marco: '#1a2e25' }),
      // Dentro: dos lámparas, la cafetera y dos tazas esperando
      li(`M${x + 78} ${b - 146}v20M${x + 152} ${b - 146}v20`, '#4a2d1a', 2.5), p(`M${x + 64} ${b - 118}l8-14h12l8 14zM${x + 138} ${b - 118}l8-14h12l8 14z`, '#8b3034'), p(`M${x + 34} ${b - 42}h162v-13H${x + 34}z`, '#5a3426'), p(`M${x + 92} ${b - 55}h16v-12H${x + 92}zM${x + 126} ${b - 55}h16v-12h-16z`, '#fff7e6'), li(`M${x + 108} ${b - 65}q7 1 5 7h-5M${x + 142} ${b - 65}q7 1 5 7h-5`, '#fff7e6', 2.4),
      toldo, nieve(x + 12, y + 81, x + w - 12, y + 81, 12, false), puerta(x + 240, b, 72, 144, '#6b3a2a'), corona(x + 276, b - 96, 0.75),
      r(x + 40, y + 24, w - 80, 46, '#152a22', 'rx="4"'), t(x + w / 2, y + 56, 27, 'Café de las Tres Horas', '#f6dca6'), alero(x - 18, y + 14, x + w + 18, y + 14, 13, 14, 'cafe'),
      // El reloj, parado a las tres
      li(`M${x + w} ${y + 40}h44`, '#17212c', 6), c(x + w + 52, y + 66, 30, '#17212c'), c(x + w + 52, y + 66, 24, '#f3e6c8'), li(`M${x + w + 52} ${y + 66}v-17M${x + w + 52} ${y + 66}h13`, '#2a1b16', 4, 'stroke-linecap="round"'), p(`M${x + w + 24} ${y + 42}q6-15 28-15t28 15q-12 6-28 4t-28-4z`, '#edf4f8'),
      // Mesa de fuera
      `<g transform="translate(${x + 66} ${b + 40})">${el(0, 2, 58, 10, '#0b1a29', 'opacity=".35"')}${li('M0 0V-44M-16 2L0-10 16 2', '#17212c', 5)}${el(0, -46, 38, 9, '#2a3947')}${p('M-37-48q18-15 38-14t36 14q-18 8-38 7t-36-7z', '#eef5f9')}${li('M-66 4V-26M-40 4V-26M-66-26h26M-66-26V-62', '#17212c', 5)}${p('M-70-28q14-10 34-2l-2 5h-30z', '#eef5f9')}</g>`, charco(x + 130, b + 28, 220, 36));
  }

  function recreativos() {
    const x = 3118; const b = 1015; const w = 346; const k = 0.1; const y = b - 246; let maq = '';
    ['#3e7f8c', '#a8504a', '#c9973c'].forEach((f, i) => { const a = x + 44 + i * 60; maq += r(a, b - 122, 46, 92, '#141b26', 'rx="3"') + r(a + 6, b - 112, 34, 28, f) + p(`M${a + 2} ${b - 76}h42l5 14h-52z`, '#27313f') + c(a + 14, b - 69, 3.4, '#f6bd60') + c(a + 26, b - 69, 3.4, '#c4564f'); foco(a + 23, b - 98, 78, 'recreativos', i === 0 ? 'z' : i === 1 ? 'g' : 'c', 0.9); });
    for (let i = 0; i < 20; i++) bombillas.push({ x: x + 14 + i * ((w - 28) / 19), y: y - 12, de: 'recreativos', i, r: 1, carrera: true, siempre: true });
    foco(x + w / 2, y + 40, 250, 'recreativos', 'g', 0.8); foco(x + w / 2, b + 24, 270, 'recreativos', 's', 0.9);
    return sitio('recreativos', sombra(x, b, w + 30), muro(x, b, w, 246, k, '#3b2a3a', '#201724', 'estuco'), r(x - 8, y - 22, w + 16, 32, '#5e1f24'), nieve(x - 14, y - 23, x + w + 14, y - 23, 16),
      r(x + 28, b - 136, 200, 110, '#2a1a1f'), r(x + 28, b - 136, 200, 110, 'url(#pb-calor)'), maq, li(`M${x + 28} ${b - 136}h200v110h-200z`, '#1a1016', 8), li(`M${x + 44} ${b - 30}L${x + 96} ${b - 132}M${x + 62} ${b - 30}L${x + 112} ${b - 132}`, '#fff', 5, 'opacity=".09"'),
      puerta(x + 256, b, 70, 136, '#2f5a68'),
      // El letrero de neón
      r(x + 22, y + 24, w - 44, 60, '#170f18', 'rx="8"'), `<g class="pb-neon">${t(x + w / 2, y + 66, 38, 'Recreativos', '#ffb9a0', 'font-weight="600" stroke="#c4564f" stroke-width="1.4"')}</g>`, li(`M${x + 32} ${y + 34}h${w - 64}v40h-${w - 64}z`, '#c4564f', 3, 'opacity=".75"'),
      charco(x + 140, b + 26, 230, 36));
  }

  function mirador() {
    const x = 3560; const b = 700; let s = p(`M3180 1010Q3330 960 3390 830T3480 ${b + 4}Q3570 ${b - 12} 3680 ${b + 2}Q3760 760 3800 900V1040H3180z`, 'url(#pb-loma)') + p(`M3480 ${b + 4}Q3570 ${b - 12} 3680 ${b + 2}Q3600 ${b + 26} 3480 ${b + 4}z`, '#eef5f9');
    for (let i = 0; i < 13; i++) { const q = i / 12; const yy = 985 - q * (985 - b - 16); const xx = 3420 + Math.sin(q * 5) * 34 + q * 74; const a = 62 - q * 26; s += r(xx - a / 2, yy, a, 9, '#8ba0b2', 'rx="2"') + r(xx - a / 2, yy - 5, a, 7, '#f0f6fa', 'rx="3"'); }
    foco(x, b - 118, 220, 'mirador', 'c', 1); foco(x, b - 4, 200, 'mirador', 's', 0.9);
    s += r(x - 84, b - 12, 168, 18, '#6d7f8f', 'rx="3"') + r(x - 84, b - 16, 168, 8, '#eef5f9', 'rx="4"');
    s += [-72, -26, 26, 72].map((a) => r(x + a - 6, b - 150, 12, 138, Math.abs(a) > 40 ? '#5a3a28' : '#452b1d')).join('') + li(`M${x - 72} ${b - 54}h46M${x + 26} ${b - 54}h46M${x - 72} ${b - 38}h46M${x + 26} ${b - 38}h46`, '#6b4630', 6);
    s += pol([[x - 104, b - 146], [x + 104, b - 146], [x + 16, b - 232], [x - 16, b - 232]], '#7a2a2e') + pol([[x + 104, b - 146], [x + 16, b - 232], [x, b - 232], [x + 30, b - 146]], '#000', 'opacity=".28"') + nieve(x - 108, b - 149, x - 14, b - 236, 15, false) + nieve(x - 14, b - 236, x + 14, b - 236, 10, false) + nieve(x + 14, b - 236, x + 108, b - 149, 15, false) + li(`M${x} ${b - 240}v-24`, '#17212c', 5) + c(x, b - 268, 6, '#e0b25e');
    s += li(`M${x} ${b - 146}v14`, '#17212c', 3) + r(x - 10, b - 132, 20, 26, 'url(#pb-vidrio)', 'rx="3" stroke="#17212c" stroke-width="3"');
    s += `<g transform="translate(${x + 44} ${b - 62})">${li('M0 0l-14 46M0 0l12 46M0 0v46', '#17212c', 4)}<path d="M-28 10L26-20l7 11-54 30z" fill="#c9973c"/><path d="M24-22l12-5 9 14-11 7z" fill="#e0b25e"/></g>`;
    s += alero(x - 92, b - 138, x + 92, b - 138, 10, 9, 'mirador');
    return sitio('mirador', s);
  }

  /* ════════ Capas ════════ */
  const defs = `<defs>
<linearGradient id="pb-nieve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dfeaf2"/><stop offset="1" stop-color="#a7bfd1"/></linearGradient>
<linearGradient id="pb-tejado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fbfd" stop-opacity=".75"/><stop offset="1" stop-color="#6d8aa3" stop-opacity=".55"/></linearGradient>
<linearGradient id="pb-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eff5" stop-opacity=".55"/><stop offset="1" stop-color="#34506a" stop-opacity=".6"/></linearGradient>
<linearGradient id="pb-muro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071220" stop-opacity=".58"/><stop offset=".6" stop-color="#0a1625" stop-opacity=".16"/><stop offset="1" stop-color="#ffcf87" stop-opacity=".16"/></linearGradient>
<linearGradient id="pb-lat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050c15" stop-opacity=".35"/><stop offset="1" stop-color="#050c15" stop-opacity=".62"/></linearGradient>
<radialGradient id="pb-vidrio" cx=".5" cy=".72" r=".85"><stop offset="0" stop-color="#fff0c8"/><stop offset=".45" stop-color="#ffcb74"/><stop offset="1" stop-color="#c77a35"/></radialGradient>
<linearGradient id="pb-vidrio-no" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33495e"/><stop offset=".5" stop-color="#17263a"/><stop offset="1" stop-color="#223850"/></linearGradient>
<radialGradient id="pb-charco"><stop offset="0" stop-color="#ffd58c" stop-opacity=".62"/><stop offset=".5" stop-color="#f3b45c" stop-opacity=".24"/><stop offset="1" stop-color="#f3b45c" stop-opacity="0"/></radialGradient>
<radialGradient id="pb-calor"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".5"/><stop offset="1" stop-color="#ffb14d" stop-opacity=".08"/></radialGradient>
<linearGradient id="pb-calle" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cfdee9"/><stop offset=".5" stop-color="#f0cf96"/><stop offset="1" stop-color="#ffdca0"/></linearGradient>
<linearGradient id="pb-suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f6f8a"/><stop offset=".2" stop-color="#7f9bb2"/><stop offset=".5" stop-color="#a3bacc"/><stop offset="1" stop-color="#5d7b95"/></linearGradient>
<linearGradient id="pb-loma" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#d3e1eb"/><stop offset=".45" stop-color="#86a0b7"/><stop offset=".78" stop-color="#8ba6bb"/><stop offset="1" stop-color="#8ba6bb" stop-opacity="0"/></linearGradient>
<linearGradient id="pb-senda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7690" stop-opacity=".15"/><stop offset="1" stop-color="#5a7690" stop-opacity=".7"/></linearGradient>
<pattern id="pb-ladrillo" width="28" height="20" patternUnits="userSpaceOnUse"><path d="M0 0h28M0 10h28M7 0v10M21 10v10" stroke="#1d0f0b" stroke-width="1.6" opacity=".45"/><path d="M8 1.500h12v7H8z" fill="#fff" opacity=".04"/></pattern>
<pattern id="pb-piedra" width="66" height="44" patternUnits="userSpaceOnUse"><path d="M0 0h66M0 22h66M20 0v22M50 0v22M4 22v22M36 22v22" stroke="#1c1713" stroke-width="2" opacity=".32"/><path d="M22 2h26v18H22zM38 24h28v18H38z" fill="#fff" opacity=".05"/></pattern>
<pattern id="pb-tabla" width="22" height="60" patternUnits="userSpaceOnUse"><path d="M0 0v60" stroke="#07140f" stroke-width="2.400" opacity=".42"/><path d="M12 6v20" stroke="#fff" opacity=".05"/></pattern>
<pattern id="pb-estuco" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M8 12h9M34 28h12M20 48h8M50 8h5" stroke="#fff" opacity=".06" stroke-width="2"/></pattern>
</defs>`;
  const svg = (w, cont, extra = '') => `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" aria-hidden="true" focusable="false" ${extra}>${cont}</svg>`;

  function cordillera(y, alto, id, paso, rug) {
    // Perfil roto a base de partir segmentos: cada cumbre con sus aristas y su nieve
    let ps = [[0, y]]; for (let x = 0, i = 0; x < W; i++) { x += paso * (0.35 + az() * 0.45); ps.push([Math.min(x, W), i % 2 ? y - alto * (0.05 + az() * 0.25) : y - alto * (0.6 + az() * 0.5)]); }
    for (let v = 0; v < 4; v++) { const q = [ps[0]]; for (let i = 1; i < ps.length; i++) { const [a, b] = [ps[i - 1], ps[i]]; q.push([(a[0] + b[0]) / 2 + (az() - 0.5) * 6, (a[1] + b[1]) / 2 + (az() - 0.5) * Math.abs(b[0] - a[0]) * rug], b); } ps = q; }
    let s = p(`M0 ${H}L${ps.map((q) => `${n(q[0])} ${n(q[1])}`).join('L')}V${H}z`, `url(#${id})`); let sombraD = '';
    for (let i = 2; i < ps.length - 9; i++) { const q = ps[i]; if (q[1] < ps[i - 1][1] && q[1] < ps[i + 1][1] && q[1] < y - alto * 0.3) { const l = (y - q[1]) * (0.5 + az() * 0.4); const [m1, m2, m3] = [ps[i + 2], ps[i + 5], ps[i + 8]]; sombraD += `M${n(q[0])} ${n(q[1])}L${n(m1[0])} ${n(m1[1])}L${n(m2[0])} ${n(m2[1])}L${n(m3[0])} ${n(m3[1] + l * 0.4)}L${n(q[0] + l * 0.2)} ${n(q[1] + l)}L${n(q[0] + l * 0.04)} ${n(q[1] + l * 0.6)}L${n(q[0] + l * 0.13)} ${n(q[1] + l * 0.35)}z`; } }
    return s + p(sombraD, '#0c1c2f', 'opacity=".36"');
  }
  function casitas(cuantas, y0, f) { // el resto del pueblo, monte arriba
    let s = ''; const lista = Array.from({ length: cuantas }, () => ({ x: az() * W, y: y0 + az() * 90 })).sort((a, b) => a.y - b.y);
    lista.forEach(({ x, y }) => { const w = 34 + az() * 34; const h = 24 + az() * 30; s += r(x, y - h, w, h, f) + p(`M${n(x - 6)} ${n(y - h + 2)}L${n(x + w / 2)} ${n(y - h - w * 0.42)}L${n(x + w + 6)} ${n(y - h + 2)}z`, '#8ea9c0'); if (az() > 0.25) { s += r(x + w * 0.2, y - h * 0.62, 8, 10, '#ffcf80'); if (az() > 0.6) luces.push({ x: x + w * 0.2 + 4, y: y - h * 0.62 + 5, r: 34, de: null, tono: 'c', f: 0.5, capa: 1 }); } if (az() > 0.45) s += r(x + w * 0.6, y - h * 0.62, 8, 10, '#f0b661'); });
    return s;
  }

  function todo() {
    const gr = (id, a, b, y1, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const lejos = svg(W, `<defs>${gr('pb-m1', '#7f9ab4', '#1b3149', 330, 720)}${gr('pb-m2', '#8aa5bd', '#223c56', 520, 800)}<linearGradient id="pb-bruma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8daa" stop-opacity="0"/><stop offset="1" stop-color="#7d9cb6" stop-opacity=".5"/></linearGradient></defs>` + cordillera(720, 330, 'pb-m1', 520, 0.34) + r(0, 520, W, 260, 'url(#pb-bruma)') + cordillera(770, 190, 'pb-m2', 330, 0.3) + r(0, 620, W, 220, 'url(#pb-bruma)'));
    let medio = p(`M0 ${H}V760Q300 650 640 720T1300 700Q1660 640 2050 712T2900 690Q3300 610 3800 700V${H}z`, '#233f59') + p(`M0 ${H}V790Q420 716 900 772T1900 770Q2400 716 2900 778T3800 760V${H}z`, '#2f4f69');
    medio += casitas(46, 720, '#1c3247'); for (let i = 0; i < 42; i++) medio += abeto(az() * W, 742 + az() * 80, 0.3 + az() * 0.3, '#1c3a42');
    medio = svg(W, medio);
    let calleMayor = p(`M0 ${H}V900Q500 852 1000 876T1760 900Q2300 850 2900 880T3800 905V${H}z`, 'url(#pb-suelo)');
    [[60, 900, 0.95], [508, 912, 0.8], [955, 905, 0.7], [1235, 892, 0.75], [2078, 905, 0.85], [2648, 915, 0.8], [3062, 915, 0.85], [3500, 1000, 0.9], [3740, 960, 1.05], [3645, 700, 0.62], [3470, 706, 0.55]].forEach(([x, b, e]) => { if (b > 720) calleMayor += abeto(x, b, e, '#17352f'); });
    calleMayor += mirador() + abeto(3672, 706, 0.6, '#17352f') + abeto(3458, 716, 0.5, '#17352f');
    // La calle pisada que lo une todo
    calleMayor += p('M0 1120Q500 1040 1000 1062T1780 1120Q2400 1040 3000 1066T3800 1110V1180Q3300 1120 2900 1128T1780 1196Q1300 1120 900 1124T0 1196z', 'url(#pb-senda)');
    calleMayor += calle() + taller() + correos() + ventanas() + cine() + cafe() + recreativos();
    let huellas = ''; for (let i = 0; i < 92; i++) { const x = 90 + i * 40; const y = 1118 + Math.sin(i / 7) * 20 + (i % 2) * 15; huellas += `M${n(x)} ${n(y)}q5-4 11 0t-1 6-10-1z`; }
    calleMayor += p(huellas, '#486581', 'opacity=".6"') + arbol();
    calleMayor += [[62, 1052, 1], [975, 1050, 1.02], [1225, 1035, 0.92], [1615, 1120, 1.08], [2075, 1052, 1], [2632, 1052, 1], [3074, 1056, 1.02], [3500, 1062, 0.98]].map((f) => farola(...f)).join('') + farola(3650, 846, 0.5) + farola(3420, 800, 0.44);
    // Un muñeco de nieve y un banco
    calleMayor += `<g transform="translate(1482 1112)">${el(6, 4, 54, 12, '#0b1a29', 'opacity=".3"')}<circle cy="-34" r="40" fill="url(#pb-nieve)"/><circle cy="-94" r="29" fill="url(#pb-nieve)"/><circle cy="-140" r="21" fill="url(#pb-nieve)"/><path d="M-26-117q26 14 52 0l1 9q-27 13-54 0zM14-110l14 34-11 3-11-34z" fill="#a8433f"/><path d="M-22-155h44v6h-44zM-14-155v-26h28v26z" fill="#1d2935"/><path d="M-14-163h28v6h-28z" fill="#a8433f"/><path d="M2-140l24 5-23 4z" fill="#d98a3a"/><circle cx="-7" cy="-146" r="2.800"/><circle cx="8" cy="-146" r="2.800"/><circle cy="-98" r="3"/><circle cy="-84" r="3"/><path d="M-26-100l-32-22m6 5l-3-12M26-98l34-16m-8 4l9 8" stroke="#3a2418" stroke-width="4.500" stroke-linecap="round" fill="none"/></g>`;
    calleMayor += `<g transform="translate(2036 1130)">${el(0, 4, 72, 10, '#0b1a29', 'opacity=".3"')}${li('M-54 2V-34M54 2V-34M-54-34V-70M54-34V-70', '#17212c', 6)}${r(-66, -40, 132, 9, '#6b4630', 'rx="2"')}${r(-66, -62, 132, 8, '#6b4630', 'rx="2"')}${r(-66, -76, 132, 8, '#6b4630', 'rx="2"')}${p('M-68-41q34-17 70-12t66 12q-30 6-68 5t-68-5z', '#eef5f9')}</g>`;
    calleMayor = svg(W, defs + calleMayor);
    const WC = Math.round(W * 1.35); let cerca = p(`M0 ${H}V1236Q300 1186 760 1222T1600 1230Q2100 1176 2700 1220T3700 1226Q4300 1180 ${WC} 1220V${H}z`, '#4a6881') + p(`M0 ${H}V1262Q500 1224 1100 1254T2400 1256Q3200 1218 4000 1252T${WC} 1250V${H}z`, '#35516a');
    [[40, 1.9], [250, 1.45], [1260, 1.5], [1420, 1.15], [2330, 1.2], [3010, 1.65], [4010, 1.3], [4180, 1.7], [4920, 1.8]].forEach(([x, e]) => { cerca += abeto(x, 1310, e, '#0b1b26'); });
    cerca = svg(WC, cerca);
    return { lejos, medio, pueblo: calleMayor, cerca };
  }

  /* Dónde se pone la cámara para mirar cada lugar y dónde está la puerta */
  const SITIOS = {
    taller: { caja: [96, 640, 400, 365], puerta: [255 + 120, 915] }, correos: { caja: [530, 560, 420, 460], puerta: [735, 920] }, calle: { caja: [945, 600, 262, 450], puerta: [1075, 850] },
    ventanas: { caja: [1250, 300, 350, 700], puerta: [1420, 940] }, arbol: { caja: [1560, 380, 410, 720], puerta: [1765, 830] }, cine: { caja: [2080, 480, 520, 540], puerta: [2355, 940] },
    cafe: { caja: [2650, 600, 440, 440], puerta: [2956, 930] }, recreativos: { caja: [3096, 720, 385, 325], puerta: [3409, 945] }, mirador: { caja: [3440, 430, 250, 300], puerta: [3560, 620] },
  };
  /** El árbol a solas, con sus bombillas, para verlo de cerca */
  function deCerca() {
    const antes = [luces.length, bombillas.length]; const dibujo = arbol(); const suyas = bombillas.splice(antes[1]); luces.length = antes[0];
    return `<svg viewBox="1535 370 460 790" aria-hidden="true" focusable="false">${dibujo}${suyas.map((b, i) => `<circle class="bomb" style="--i:${i % 7}" cx="${n(b.x)}" cy="${n(b.y)}" r="${n(b.r * 3)}"/>`).join('')}</svg>`;
  }
  return { W, H, SITIOS, luces, bombillas, humos, todo, deCerca, defs };
})();
