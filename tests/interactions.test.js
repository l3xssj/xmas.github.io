'use strict';
/* Pruebas del regalo en un navegador real. Uso: npm install && npm test
   (CHROMIUM_PATH permite indicar otro Chromium). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { after, before, describe, test } = require('node:test');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const SUB = '/xmas.github.io/'; // igual que en GitHub Pages
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
let servidor; let navegador; let url;

before(async () => {
  servidor = http.createServer((q, r) => {
    const ruta = decodeURIComponent(q.url.split('?')[0]);
    if (!ruta.startsWith(SUB)) { r.writeHead(404).end(); return; }
    const f = path.join(RAIZ, ruta.slice(SUB.length) || 'index.html');
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => { servidor.listen(0, '127.0.0.1', ok); });
  url = `http://127.0.0.1:${servidor.address().port}${SUB}`;
  navegador = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});
after(async () => { await navegador?.close(); servidor?.close(); });

/* Abre la página apuntando cada error de consola, excepción o recurso roto propio */
async function abrir(t, { guardado = {}, hash = '', ...opciones } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...opciones });
  t.after(() => ctx.close());
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await ctx.addInitScript((g) => { if (window !== top || sessionStorage.sembrado) return; sessionStorage.sembrado = '1'; Object.entries(g).forEach(([k, v]) => localStorage.setItem(`regaloAle.${k}`, v)); }, guardado);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.fallos = [];
  p.on('pageerror', (e) => p.fallos.push(`excepción: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) p.fallos.push(`consola: ${m.text()}`); });
  p.on('response', (r) => { if (r.status() >= 400) p.fallos.push(`${r.status()} ${r.url()}`); });
  await p.goto(url + hash, { waitUntil: 'load' });
  return p;
}
const dentro = (t, o = {}) => abrir(t, { hash: '#historia', ...o });
const leer = (p, k) => p.evaluate((c) => localStorage.getItem(`regaloAle.${c}`), k);
const lista = async (p, k) => JSON.parse((await leer(p, k)) || '[]');
const cosa = (p, n) => p.locator(`#objetos [data-cosa="${n}"]`).click();
const texto = (p, s) => p.locator(s).innerText();

describe('regalo', { concurrency: 4 }, () => {
test('el regalo se abre, recuerda que está abierto y no suena si no quiere', async (t) => {
  const p = await abrir(t);
  assert.equal(await p.evaluate(() => document.body.classList.contains('cerrado')), true);
  assert.equal(await p.locator('iframe').count(), 0, 'nada suena antes de tocar');
  await p.locator('#con-musica').uncheck(); await p.locator('#abrir').click();
  await p.locator('#empezar').waitFor(); assert.equal(await p.locator('iframe').count(), 0);
  assert.equal(await leer(p, 'abierto'), 'true');
  await p.locator('#empezar').click(); await p.waitForFunction(() => scrollY > 300);
  await p.reload(); assert.equal(await p.evaluate(() => document.body.classList.contains('cerrado')), false);
  assert.deepEqual(p.fallos, []);
});

test('la portada se abre también sin reducir movimiento', async (t) => {
  const p = await abrir(t, { reducedMotion: 'no-preference' });
  await p.evaluate(() => { document.getElementById('con-musica').checked = false; document.getElementById('abrir').click(); });
  await p.waitForFunction(() => !document.body.classList.contains('cerrado') && document.getElementById('empezar').offsetWidth > 0, null, { timeout: 15000 });
  assert.deepEqual(p.fallos, []);
});

test('la música de fondo es «Como Hermanos», en bucle, y no tapa el botón de empezar', async (t) => {
  const p = await abrir(t, { viewport: { width: 390, height: 844 } });
  await p.context().route('https://www.youtube.com/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: `window.YT={Player:function(id,o){window.pedido=o;this.getPlayerState=()=>1;this.setVolume=this.pauseVideo=this.playVideo=()=>{};setTimeout(()=>{o.events.onReady({target:this});o.events.onStateChange({data:1});});}};onYouTubeIframeAPIReady();` }));
  assert.equal(await p.evaluate(() => Boolean(window.pedido)), false, 'nada se pide antes de abrir');
  await p.locator('#abrir').click(); await p.waitForFunction(() => document.body.classList.contains('suena'));
  assert.deepEqual(await p.evaluate(() => [pedido.videoId, pedido.playerVars.playlist, pedido.playerVars.loop]), ['PsVZ4atk9D4', 'PsVZ4atk9D4', 1]);
  for (const [width, height] of [[320, 568], [360, 740], [390, 844], [430, 932], [600, 900]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(60);
    assert.ok(await p.evaluate(() => { const r = document.getElementById('reproductor').getBoundingClientRect(); const b = document.getElementById('empezar').getBoundingClientRect(); return (b.left >= r.right || b.bottom <= r.top) && b.right <= innerWidth && b.left >= 0; }), `a ${width}`);
  }
  await p.locator('#rep-cerrar').click(); assert.equal(await p.locator('#reproductor').isVisible(), false); assert.equal(await p.evaluate(() => document.body.classList.contains('con-rep')), false);
  assert.deepEqual(p.fallos, []);
});

test('un enlace a un capítulo abre el regalo por ese capítulo', async (t) => {
  const p = await abrir(t); await p.evaluate(() => { location.hash = '#musica'; });
  await p.waitForFunction(() => !document.body.classList.contains('cerrado') && Math.abs(document.getElementById('musica').getBoundingClientRect().top) < 200);
});

test('están los 38 recuerdos y todas sus imágenes, y la página no referencia nada que falte', async (t) => {
  const p = await dentro(t); const fotos = await p.evaluate(() => [...R.FOTOS, ...R.IMAGINADAS].map((f) => [f.web, f.mini]));
  assert.equal(fotos.length, 38);
  assert.equal(fs.readdirSync(path.join(RAIZ, 'assets/fotos/originales')).length, 38);
  const malas = await p.evaluate(async (us) => (await Promise.all(us.map((u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(null); i.onerror = () => ok(u); i.src = u; })))).filter(Boolean), fotos.flat());
  assert.deepEqual(malas, []);
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  for (const [, r] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) if (!/^(https?:|data:|mailto:)/.test(r)) { assert.ok(!r.startsWith('/'), `ruta absoluta: ${r}`); assert.ok(fs.existsSync(path.join(RAIZ, r.split('?')[0])), `falta ${r}`); }
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `ancla rota #${id}`);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, 'ids repetidos');
  const alturas = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < alturas; y += 700) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(25); }
  await p.waitForLoadState('networkidle');
  assert.deepEqual(await p.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') && i.complete && !i.naturalWidth).map((i) => i.src)), []);
  assert.deepEqual(p.fallos, []);
});

test('enlaces de la versión anterior llevan al capítulo que los sustituye', async (t) => {
  for (const [viejo, nuevo] of [['pueblo', 'universo'], ['para-ti', 'cartas'], ['distancia', 'universo']]) {
    const p = await abrir(t, { hash: `#${viejo}` });
    await p.waitForFunction((id) => !document.body.classList.contains('cerrado') && Math.abs(document.getElementById(id).getBoundingClientRect().top) < 200, nuevo);
  }
});

test('álbum: las 34 capturas y las 2 copias, enteras, en orden y sin nada imaginado', async (t) => {
  const p = await dentro(t); assert.equal(await p.locator('#momentos figure').count(), 36);
  const d = await p.evaluate(() => ({ faltan: R.FOTOS.filter((f) => !document.querySelector(`#momentos img[src="${f.web}"]`)).map((f) => f.archivo), imaginadas: document.querySelectorAll('#momentos img[src*="imaginada"]').length }));
  assert.deepEqual(d, { faltan: [], imaginadas: 0 });
  // orden de los días y pies: la fecha tapada en la captura sale del chat
  assert.deepEqual(await p.locator('.mo-cuando').evaluateAll((x) => x.slice(-4).map((e) => e.textContent)), ['13 de octubre de 2026', '17 de octubre de 2026', '9 de noviembre de 2026', '25 de diciembre de 2026']);
  assert.ok(await p.locator('.sola').evaluateAll((ms) => ms.length === 2 && ms.every((m) => m.querySelector('header').getBoundingClientRect().right <= m.querySelector('img').getBoundingClientRect().left && Math.abs(m.querySelector('header').offsetTop - m.querySelector('.copias').offsetTop) < 4)), 'la captura larga que va sola, al lado de su texto');
  assert.match(await p.locator('[data-momento="navidad"] figcaption').textContent(), /^Del 9 de noviembre al 25 de diciembre de 2026$/);
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await p.setViewportSize(viewport); await p.locator('#momentos img').evaluateAll((is) => Promise.all(is.map((i) => { i.loading = 'eager'; return i.decode(); })));
    const cortadas = await p.locator('#momentos img').evaluateAll((is) => is.filter((i) => Math.abs(i.offsetWidth / i.offsetHeight - i.naturalWidth / i.naturalHeight) > 0.02).map((i) => i.src));
    assert.deepEqual(cortadas, [], `recortadas a ${viewport.width}`);
  }
});

test('álbum: sin huecos en el móvil, sin capturas sueltas en pantalla ancha y años a mano', async (t) => {
  const p = await dentro(t, { viewport: { width: 390, height: 844 } });
  const hueco = () => p.locator('.copias').evaluateAll((ts) => ts.map((t) => { const f = [...t.children].sort((a, b) => Math.abs(a.offsetLeft + a.offsetWidth / 2 - t.scrollLeft - t.clientWidth / 2) - Math.abs(b.offsetLeft + b.offsetWidth / 2 - t.scrollLeft - t.clientWidth / 2))[0]; return Math.round(t.clientHeight - f.offsetHeight); }));
  assert.ok((await hueco()).every((h) => h >= 0 && h < 40), `huecos: ${await hueco()}`);
  const tira = p.locator('[data-momento="septiembre"] .copias'); const corta = await tira.evaluate((x) => x.offsetHeight);
  await tira.evaluate((x) => { x.scrollLeft = x.scrollWidth; }); await p.waitForFunction((h) => document.querySelector('[data-momento="septiembre"] .copias').offsetHeight > h + 100, corta); await p.waitForTimeout(350); assert.ok((await hueco()).every((h) => h >= 0 && h < 40));
  const fuera = () => p.locator('#al-nav').evaluate((n) => n.classList.contains('fuera')); const ir = async (y) => { await p.evaluate((d) => scrollBy({ top: d, behavior: 'instant' }), y); await p.waitForTimeout(80); };
  await p.locator('[data-momento="invierno"]').evaluate((x) => x.scrollIntoView({ behavior: 'instant' })); await ir(200); assert.equal(await fuera(), true, 'bajando se aparta'); await ir(-120); assert.equal(await fuera(), false, 'subiendo vuelve');
  await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForFunction(() => !document.querySelector('.copias').style.height);
  assert.equal(await p.locator('[data-momento="noviembre"] .copias').evaluate((x) => new Set([...x.children].map((f) => f.offsetTop)).size), 1, 'las cuatro de noviembre, en una fila');
  assert.deepEqual(p.fallos, []);
});

test('visor: teclado, zoom y pase automático', async (t) => {
  const p = await dentro(t); await p.locator('#momentos figure button').nth(1).click(); assert.equal(await texto(p, '#vi-num'), '2 de 36');
  await p.keyboard.press('ArrowRight'); assert.equal(await texto(p, '#vi-num'), '3 de 36'); await p.keyboard.press('Home'); await p.keyboard.press('ArrowLeft'); assert.equal(await texto(p, '#vi-num'), '36 de 36');
  await p.locator('#vi-zoom').click(); await p.keyboard.press('Escape'); await p.locator('#visor').waitFor({ state: 'hidden' });
  await p.clock.install(); await p.locator('#ver-solas').click(); assert.equal(await texto(p, '#vi-num'), '1 de 36'); await p.clock.runFor(12000); assert.notEqual(await texto(p, '#vi-num'), '1 de 36');
  await p.locator('#vi-solo').click(); const n = await texto(p, '#vi-num'); await p.clock.runFor(20000); assert.equal(await texto(p, '#vi-num'), n);
  assert.deepEqual(p.fallos, []);
});

test('la caja de los días no repite nada hasta vaciarse', async (t) => {
  const p = await dentro(t); const total = await p.evaluate(() => R.FOTOS.length + TEXTOS.caja.length); assert.ok(total > 40);
  await p.evaluate((n) => { for (let i = 0; i < n; i++) document.getElementById('sacar').click(); }, total);
  const v = await lista(p, 'recuerdosVistos'); assert.equal(new Set(v).size, total); assert.match(await texto(p, '#azar-num'), /vacía/i);
  await p.locator('#sacar').click(); assert.equal((await lista(p, 'recuerdosVistos')).length, 1);
});

test('los cuartos: pared, lámpara, gato, mapa, corcho y maleta', async (t) => {
  const p = await dentro(t); const quitada = () => p.evaluate(() => document.getElementById('cuarto').classList.contains('sin-pared'));
  await p.locator('#pared-btn').click(); assert.equal(await quitada(), true); await p.locator('#pared-btn').click(); assert.equal(await quitada(), false);
  await p.locator('.punto[data-cosa=pared]').click(); assert.equal(await quitada(), true);
  await cosa(p, 'lampara'); await p.locator('.estrella').first().click(); assert.match(await texto(p, '#cuarto-txt'), /^Instagram/); await cosa(p, 'lampara');
  for (let i = 0; i < 4; i++) await cosa(p, 'gato'); assert.match(await texto(p, '#cuarto-txt'), /247/);
  await cosa(p, 'ventana'); for (let i = 0; i < 5; i++) await p.locator('#mandar-luz').click(); assert.equal(await p.locator('#luces-lista li').count(), 5); await p.locator('#mandar-luz').click(); await p.locator('#s-mapa').waitFor({ state: 'hidden' });
  await cosa(p, 'fotos'); assert.equal(await p.locator('#polas li').count(), 4); assert.match(await texto(p, '#s-fotos'), /imaginad/i); await p.locator('#polas button').first().click(); assert.match(await texto(p, '#vi-pie'), /imaginada/i); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await cosa(p, 'maleta'); const b = p.locator('#maleta-l button'); for (let i = 0; i < 7; i++) await b.nth(i).click(); assert.equal((await lista(p, 'maleta')).length, 6); assert.match(await texto(p, '#maleta-txt'), /No cabe/);
  assert.deepEqual(p.fallos, []);
});

test('todos los objetos se pueden tocar en el dibujo', async (t) => {
  const p = await dentro(t, { viewport: { width: 1500, height: 900 } }); await p.locator('#paneo').scrollIntoViewIfNeeded();
  const mal = await p.evaluate(() => { document.getElementById('cuarto').scrollIntoView({ block: 'center' }); return [...document.querySelectorAll('.punto')].filter((x) => { const r = x.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !e || e.closest('.punto') !== x; }).map((x) => x.dataset.cosa); });
  assert.deepEqual(mal, []);
});

test('la partida termina, hay resultado y se guarda', async (t) => {
  const p = await dentro(t); await cosa(p, 'tele');
  for (let i = 0; i < 5; i++) { await p.locator('#chutar').click(); await p.waitForFunction((n) => { const b = document.getElementById('chutar'); return !b.disabled && document.getElementById('juego-txt').textContent && (n < 4 || b.textContent === 'Ver el resultado'); }, i); await p.waitForTimeout(850); }
  await p.locator('#chutar').click(); assert.equal(await texto(p, '#chutar'), 'Otra partida'); assert.match(await texto(p, '#juego-txt'), /Has ganado|Empate|He ganado/);
  await p.locator('#chutar').click(); assert.match(await texto(p, '#marcador'), /Ale 0, Lex 0/); assert.deepEqual(p.fallos, []);
});

test('la llamada cuenta, bromea y se cuelga', async (t) => {
  const p = await dentro(t); await cosa(p, 'llamada'); assert.match(await texto(p, '#contador'), /^\d+ años, \d+ días y \d\d:\d\d:\d\d$/);
  await p.locator('#ds-mic').click(); assert.equal(await p.locator('#ds-mic').getAttribute('aria-pressed'), 'true');
  for (let i = 0; i < 6; i++) await p.locator('#ds-colgar').click(); await p.locator('#s-llamada').waitFor({ state: 'hidden' });
  assert.equal(await p.locator('#ds-chat li').count(), 6); assert.deepEqual(p.fallos, []);
});

test('examen, diploma y deberes de Lex', async (t) => {
  const p = await dentro(t, { acceptDownloads: true }); await cosa(p, 'dicc');
  for (let i = 0; i < 8; i++) { const bien = await p.evaluate((n) => TEXTOS.examen.preguntas[n][2], i); await p.locator('.opciones button').nth(bien).click(); await p.locator('#examen .btn').click(); }
  assert.match(await texto(p, '#examen h3 >> nth=0'), /Matrícula/); const [d] = await Promise.all([p.waitForEvent('download'), p.getByText('Descargar mi diploma').click()]); assert.equal(d.suggestedFilename(), 'diploma-c7.png');
  await p.fill('#pal-3', 'cualquier cosa'); await p.getByText('Guardar mis deberes').click(); assert.equal(JSON.parse(await leer(p, 'diccionario')).pejiguera, 'cualquier cosa'); assert.deepEqual(p.fallos, []);
});

test('archivo secreto: se encuentra o se enseña, nunca se bloquea', async (t) => {
  const p = await dentro(t); assert.equal(await p.locator('.maduixa').count(), 5);
  await p.locator('.m-1').click(); await p.locator('#s-archivo[open]').waitFor(); assert.equal(await p.locator('#fichas .abierta').count(), 1);
  for (let i = 0; i < 4; i++) await p.getByText('Enséñamela ya').first().click(); assert.equal(await p.locator('#fichas .abierta').count(), 5); assert.equal((await lista(p, 'pistasTesoro')).length, 5);
  const q = await dentro(t); await cosa(q, 'cajon');
  for (const i of [0, 1, 2, 3, 4]) { await q.getByText('Llévame cerca').nth(i).click(); await q.waitForFunction((n) => { const r = document.querySelector(`[data-maduixa="${n}"]`).getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }, i + 1); await q.evaluate(() => R.abrir(document.getElementById('s-archivo'))); }
});

test('cartas cortas, favoritas y vales', async (t) => {
  const p = await dentro(t); assert.equal(await p.locator('.sobrecito').count(), 6);
  for (let i = 0; i < 6; i++) { await p.locator('.sobrecito').nth(i).click(); assert.ok((await texto(p, '#cc')).length > 180); await p.keyboard.press('Escape'); }
  await p.locator('.sobrecito').first().click(); await p.getByText('Guardármela').click(); assert.deepEqual(await lista(p, 'cartasFavoritas'), ['0']); await p.keyboard.press('Escape');
  await p.locator('.sobrecito').nth(3).click(); await p.getByText('Sacar uno sin mirar').click(); assert.equal((await lista(p, 'recuerdosVistos')).length, 1);
  await p.locator('.talon').first().click(); await p.locator('.talon').first().waitFor({ state: 'hidden' }); await p.getByText('Marcar como canjeado').first().click(); assert.equal((await lista(p, 'valesUsados')).length, 1); assert.deepEqual(p.fallos, []);
});

test('el lacre de los sobres no tapa lo que pone', async (t) => {
  const p = await dentro(t);
  await p.evaluate(() => Promise.all([...document.fonts].map((f) => f.load().catch(() => 0))));
  for (const width of [320, 360, 390, 430, 540, 620, 768, 900, 1366]) {
    await p.setViewportSize({ width, height: 800 });
    const medir = () => p.locator('.sobrecito').evaluateAll((bs) => bs.filter((b) => { const c = getComputedStyle(b, '::after'); const lacre = parseFloat(c.top) + parseFloat(c.height); const r = document.createRange(); r.selectNodeContents(b.querySelector('.s-t')); const x = r.getBoundingClientRect(); const y = b.getBoundingClientRect(); return x.top - y.top < lacre || x.bottom > y.bottom || x.right > y.right; }).map((b) => b.textContent));
    let mal = await medir(); for (let k = 0; k < 10 && mal.length; k++) { await p.waitForTimeout(100); mal = await medir(); } // hasta que acabe de recolocarse
    assert.deepEqual(mal, [], `a ${width}`);
  }
});

test('las cartas con fecha esperan a su día', async (t) => {
  const p = await abrir(t, { guardado: { abierto: 'true' } }); await p.clock.setFixedTime(new Date(2026, 11, 29, 12)); await p.goto(`${url}?a#cartas`); assert.equal(await p.locator('#fechas .lista').count(), 0);
  // la pestaña que se quedó abierta el día 31 se entera de que ya es Año Nuevo
  await p.clock.setFixedTime(new Date(2026, 11, 31, 23, 50)); await p.goto(`${url}?d#cartas`); assert.match(await texto(p, '#fechas'), /Mañana/);
  await p.clock.setFixedTime(new Date(2027, 0, 1, 0, 5)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); assert.equal(await p.locator('#fechas .lista').count(), 1); assert.match(await p.locator('#saludo').textContent(), /Feliz año/);
  await p.clock.setFixedTime(new Date(2027, 5, 14, 0, 1)); await p.goto(`${url}?b#cartas`); assert.equal(await p.locator('#fechas .lista').count(), 2);
  await p.locator('#fechas .lista .btn').first().click(); assert.match(await texto(p, '#cc'), /Feliz año/);
  await p.clock.setFixedTime(new Date(2027, 11, 2)); await p.goto(`${url}?c#cartas`); assert.match(await texto(p, '#cap-estado'), /Ya es la hora/);
});

test('cartelito, deseos, cápsula y copia de seguridad', async (t) => {
  const p = await dentro(t, { acceptDownloads: true }); await p.fill('#cartel-txt', 'el de la t final'); assert.equal(await p.locator('#cartel').textContent(), 'EL DE LA T FINAL');
  const baja = async (sel) => { const [d] = await Promise.all([p.waitForEvent('download'), p.locator(sel).click()]); return d; };
  assert.equal((await baja('#cartel-bajar')).suggestedFilename(), 'cartelito.png');
  await p.fill('#d-0', 'uno'); await p.locator('#deseos [type=submit]').click(); assert.deepEqual(await lista(p, 'deseos2027'), ['uno', '', '']);
  await p.fill('#nota-2027', 'hola, yo'); await p.locator('#cap-nota [type=submit]').click(); assert.equal(await leer(p, 'notaCapsula'), 'hola, yo');
  assert.match(fs.readFileSync(await (await baja('#nota-bajar')).path(), 'utf8'), /hola, yo/);
  await p.locator('#cap-abrir').click(); await p.locator('#cap-abrir').click(); assert.equal(await p.locator('#cap-abierta').isVisible(), true);
  await p.locator('#abrir-indice').click(); assert.match(await texto(p, '#cosas-txt'), /nota en la cápsula/); const copia = await (await baja('#copia-bajar')).path();
  const q = await dentro(t); await q.locator('#abrir-indice').click(); await Promise.all([q.waitForEvent('load'), q.setInputFiles('#copia-subir', copia)]); await q.waitForFunction(() => document.getElementById('nota-2027').value === 'hola, yo');
  await q.locator('#abrir-indice').click(); await q.setInputFiles('#copia-subir', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') }); await q.waitForFunction(() => /no es una copia/.test(document.getElementById('copia-nota').textContent));
  assert.deepEqual(p.fallos, []);
});

test('lo guardado con la página anterior sigue ahí', async (t) => {
  const p = await dentro(t, { guardado: { deseos2027: '["a","b","c"]', deseo: 'reírnos', notaCapsula: 'nota vieja', logros: '["logro-inicio","logro-quiz"]', cajasAbiertas: '[0,2]', promesasGuardadas: '["1"]', pistasTesoro: '[1,2]', contadorAbrazos: '7', capsulaAbierta: 'true', copo: '{"brazos":8,"color":"#ff0000","detalles":2}', recuerdosVistos: '["no-existe"]' } });
  assert.equal(await p.inputValue('#d-1'), 'b'); assert.equal(await p.inputValue('#nota-2027'), 'nota vieja'); assert.equal(await p.locator('.vale.abierto').count(), 2); assert.equal(await p.locator('#cap-abierta').isVisible(), true);
  await p.locator('#abrir-indice').click(); assert.equal(await p.locator('#copo-lienzo').isVisible(), true); assert.match(await texto(p, '#cosas-txt'), /7 abrazos/); assert.equal(await p.locator('#fichas .abierta').count(), 2);
  assert.equal(await leer(p, 'logros'), '["logro-inicio","logro-quiz"]', 'no se borra nada antiguo');
  assert.deepEqual(p.fallos, []);
});

test('datos guardados ilegibles no rompen la página', async (t) => {
  const p = await dentro(t, { guardado: { deseos2027: '{mal', logros: '5', cajasAbiertas: 'null', copo: 'x', contadorAbrazos: 'abc', abrazo: 'ayer', maleta: '{}', partidas: '7', diccionario: 'null', pistasTesoro: '9', ultimo: 'no-existe' } });
  assert.equal(await p.locator('.vale').count(), 6); assert.deepEqual(p.fallos, []);
});

test('la carta se abre entera y se puede imprimir', async (t) => {
  const p = await dentro(t); await p.evaluate(() => { window.print = () => { window.impreso = document.body.className; }; });
  await p.locator('#sobre').click(); await p.locator('#papel').waitFor(); assert.ok((await texto(p, '#papel')).length > 1500);
  await p.locator('#imprimir').click(); assert.match(await p.evaluate(() => window.impreso), /imprimir-carta/);
});

test('final: 34 luces, la que falta y el día del abrazo', async (t) => {
  const p = await dentro(t); await p.locator('#falta').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelectorAll('.colgada.si').length === 34);
  assert.ok((await p.locator('.cable-fila').evaluateAll((f) => f.map((x) => x.querySelectorAll('.colgada').length))).every((n) => n > 2), 'ninguna se queda sola en un cable');
  await p.locator('#bombilla-final').click(); assert.match(await texto(p, '#falta-frase'), /el día que nos veamos/);
  await p.locator('#ya-dia').click(); await p.fill('#fecha-abrazo', await p.locator('#fecha-abrazo').getAttribute('max')); await p.locator('#form-abrazo [type=submit]').click();
  assert.match(await texto(p, '#bf-txt'), /Ya no falta ninguna/); await p.reload(); assert.match(await p.locator('#bf-txt').textContent(), /Ya no falta/);
  await p.locator('#abrazo-deshacer').click(); assert.equal(await leer(p, 'abrazo'), null);
  assert.deepEqual(p.fallos, []);
});

test('índice con teclado y foco visible', async (t) => {
  const p = await dentro(t); await p.locator('#abrir-indice').focus(); await p.keyboard.press('Enter'); await p.locator('#indice[open]').waitFor();
  assert.equal(await p.locator('#indice-caps a').count(), 7); await p.keyboard.press('Tab');
  const foco = await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return { dentro: Boolean(e.closest('#indice')), visible: c.outlineStyle !== 'none' && c.outlineWidth !== '0px' }; }); assert.deepEqual(foco, { dentro: true, visible: true });
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.activeElement.id), 'abrir-indice');
  await p.locator('#abrir-indice').click(); await p.locator('#indice-caps a[href="#cartas"]').click(); await p.waitForFunction(() => Math.abs(document.getElementById('cartas').getBoundingClientRect().top) < 120);
});

test('nada se sale de la pantalla y todo control tiene nombre', async (t) => {
  for (const width of [320, 375, 430, 768, 1024, 1366, 1920]) {
    const p = await dentro(t, { viewport: { width, height: 800 } });
    const m = await p.evaluate(() => {
      const nombre = (e) => (e.getAttribute('aria-label') || e.textContent || e.title || '').trim() || (e.labels && [...e.labels].map((l) => l.textContent).join('').trim()) || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.textContent);
      const ancho = document.documentElement.clientWidth; const dialogos = [];
      document.querySelectorAll('dialog').forEach((d) => { d.showModal(); if (d.scrollWidth > d.clientWidth + 1 || d.getBoundingClientRect().right > innerWidth + 1) dialogos.push(d.id); d.close(); });
      return { sobra: Math.max(0, document.documentElement.scrollWidth - ancho), dialogos, mudos: [...document.querySelectorAll('button,a,input,textarea,summary')].filter((e) => !nombre(e)).map((e) => e.outerHTML.slice(0, 80)), sinAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length };
    });
    assert.deepEqual(m, { sobra: 0, dialogos: [], mudos: [], sinAlt: 0 }, `ancho ${width}`);
  }
});

test('también funciona abriendo el archivo directamente', async (t) => {
  const ctx = await navegador.newContext({ reducedMotion: 'reduce' }); t.after(() => ctx.close()); const p = await ctx.newPage(); const fallos = [];
  p.on('pageerror', (e) => fallos.push(e.message)); await p.goto(`file://${path.join(RAIZ, 'index.html')}#recuerdos`);
  assert.equal(await p.locator('#momentos img').first().evaluate((i) => i.decode().then(() => i.naturalWidth > 0)), true); assert.deepEqual(fallos, []);
});

test('nada privado: ni teléfonos, ni direcciones, ni la exportación, ni terceros que rastreen', () => {
  const todos = fs.readdirSync(RAIZ, { recursive: true }).map(String).filter((f) => !/^(\.git|node_modules)(\/|$)/.test(f));
  assert.deepEqual(todos.filter((f) => /\.(zip|opus|vcf|mp4)$|WhatsApp|_chat/i.test(f)), []);
  for (const f of todos.filter((x) => /^(index\.html|js\/|css\/|assets\/fotos\/.*\.js)/.test(x) && /\.(html|js|css|json)$/.test(x))) {
    const s = fs.readFileSync(path.join(RAIZ, f), 'utf8'); assert.doesNotMatch(s, /\+34|(?<![\d.\w])[67]\d{2}[ .]?\d{3}[ .]?\d{3}(?![\d.\w])/, `teléfono en ${f}`); assert.doesNotMatch(s, /google-analytics|gtag\(|sendBeacon|fetch\(|XMLHttpRequest/, f);
  }
});

test('sin JavaScript queda la carta', async (t) => {
  const ctx = await navegador.newContext({ javaScriptEnabled: false }); t.after(() => ctx.close()); const p = await ctx.newPage(); await p.goto(url);
  assert.match(await p.locator('body').innerText(), /miniña/);
});
});
