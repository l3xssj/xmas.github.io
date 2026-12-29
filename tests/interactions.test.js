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
const texto = (p, s) => p.locator(s).innerText();
const sitio = async (p, n) => { await p.locator(`button[data-sitio="${n}"]:not(.punto)`).click(); await p.locator(`#s-${n}[open]`).waitFor(); };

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

test('un enlace a un capítulo abre el regalo por ese capítulo', async (t) => {
  const p = await abrir(t); await p.evaluate(() => { location.hash = '#musica'; });
  await p.waitForFunction(() => !document.body.classList.contains('cerrado') && Math.abs(document.getElementById('musica').getBoundingClientRect().top) < 200);
});

test('están los 35 recuerdos y todas sus imágenes, y la página no referencia nada que falte', async (t) => {
  const p = await dentro(t); const fotos = await p.evaluate(() => R.FOTOS.map((f) => [f.web, f.mini]));
  assert.equal(fotos.length, 35);
  assert.equal(fs.readdirSync(path.join(RAIZ, 'assets/fotos/originales')).length, 35);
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

test('línea del tiempo: siete años, y cada uno abre sus capturas', async (t) => {
  const p = await dentro(t); assert.equal(await p.locator('#anios > *').count(), 7);
  const abre = p.locator('#anios button', { hasText: 'capturas de' }); assert.equal(await abre.count(), 3);
  await abre.last().click(); assert.match(await texto(p, '#vi-num'), /^1 de 18$/);
  await p.keyboard.press('Escape'); await p.locator('#visor').waitFor({ state: 'hidden' });
  await p.locator('#bombilla-rota').click(); assert.ok((await texto(p, '#rota-txt')).length > 20);
});

test('álbum: flechas, filtros, mesa y visor con teclado', async (t) => {
  const p = await dentro(t, { hash: '#recuerdos' }); await p.locator('#tira button').first().waitFor(); assert.match(await texto(p, '#al-num'), /1 de 35/);
  await p.locator('#al-sig').click(); assert.match(await texto(p, '#al-num'), /2 de 35/);
  await p.keyboard.press('ArrowRight'); assert.match(await texto(p, '#al-num'), /3 de 35/);
  await p.locator('#filtros button', { hasText: '2025' }).click(); assert.match(await texto(p, '#al-num'), /1 de 6/);
  await p.locator('#filtros button', { hasText: 'Imaginadas' }).click(); assert.match(await texto(p, '#al-num'), /1 de 4/);
  await p.locator('#filtros button', { hasText: 'Todas' }).click();
  await p.locator('#mesa-btn').click(); assert.equal(await p.locator('#mesa button').count(), 35);
  await p.locator('#al-ver').click(); await p.locator('#visor[open]').waitFor(); const antes = await texto(p, '#vi-num');
  await p.keyboard.press('ArrowRight'); assert.notEqual(await texto(p, '#vi-num'), antes);
  await p.locator('#vi-zoom').click(); assert.match(await p.locator('#vi-orig').getAttribute('href'), /assets\/fotos\/originales\//);
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.activeElement.id), 'al-ver', 'el foco vuelve a su sitio');
  assert.deepEqual(p.fallos, []);
});

test('la caja saca los 35 recuerdos sin repetir ninguno', async (t) => {
  const p = await dentro(t); const vistos = new Set();
  for (let i = 0; i < 35; i++) { await p.evaluate(() => document.getElementById('sacar').click()); vistos.add(await p.locator('#azar-foto img').getAttribute('src')); }
  assert.equal(vistos.size, 35); assert.ok((await lista(p, 'logros')).includes('logro-album'));
});

test('distancia, museo, habitación y música responden', async (t) => {
  const p = await dentro(t); const luz = p.locator('#mandar-luz');
  for (let i = 0; i < 6 && await luz.isVisible() && await luz.isEnabled(); i++) await luz.click();
  assert.ok((await texto(p, '#luces-lista')).length > 100);
  const piezas = p.locator('#piezas button'); const titulos = new Set();
  for (let i = 0; i < await piezas.count(); i++) { await piezas.nth(i).click(); titulos.add(await texto(p, '#pz-t')); }
  assert.equal(titulos.size, 8);
  const cosas = await p.locator('#cuarto [data-cosa]').evaluateAll((b) => b.map((x) => x.dataset.cosa)); const frases = new Set();
  for (const c of cosas.filter((x) => x !== 'lampara')) { await p.locator(`#cuarto [data-cosa="${c}"]`).click(); frases.add(await texto(p, '#cuarto-txt')); }
  assert.equal(frases.size, cosas.length - 1);
  await p.locator('[data-cosa="lampara"]').click(); await p.locator('.estrella').first().click(); assert.ok((await lista(p, 'logros')).includes('logro-universo'));
  await p.locator('#ver-spotify').click(); assert.match(await p.locator('#spotify iframe').getAttribute('src'), /2tiBGuddUG7QdufzGYtGxS/);
  assert.equal(await p.locator('#canciones details').count(), 7); await p.locator('#canciones summary').first().click();
  await p.locator('#proxima').click(); assert.match(await texto(p, '#proxima-txt'), /juntos/);
  assert.deepEqual(p.fallos, []);
});

test('el pueblo: los nueve sitios se abren y hacen lo suyo', async (t) => {
  const p = await dentro(t); await p.locator('#agitar').click(); assert.ok((await texto(p, '#bola-txt')).length > 5);
  await sitio(p, 'correos'); const cartas = p.locator('#cartas button'); assert.equal(await cartas.count(), 7);
  for (let i = 0; i < 7; i++) { await cartas.nth(i).click(); assert.ok((await texto(p, '#cc-p')).length > 60); }
  await p.locator('#cc-fav').click(); assert.deepEqual(await lista(p, 'cartasFavoritas'), [6]);
  await p.locator('#mensajito').click(); assert.ok((await texto(p, '#mensajito-txt')).length > 5); await p.keyboard.press('Escape');
  await sitio(p, 'cine');
  for (const [n, total] of [[0, 5], [1, 10]]) { await p.locator('[data-peli]').nth(n).click(); for (let i = 1; i < total; i++) await p.locator('#ci-sig').click(); assert.equal(await texto(p, '#ci-num'), `${total} de ${total}`); await p.locator('#ci-salir').click(); }
  await p.keyboard.press('Escape');
  await sitio(p, 'ventanas'); for (let i = 0; i < 12; i++) await p.locator('#doce button').nth(i).click(); assert.match(await texto(p, '#doce-num'), /Las doce/); await p.keyboard.press('Escape');
  await sitio(p, 'arbol'); for (let i = 0; i < 6; i++) await p.locator('.adorno').nth(i).click(); assert.ok((await texto(p, '#arbol-txt')).length > 40); await p.keyboard.press('Escape');
  await sitio(p, 'recreativos'); await p.locator('#girar').click(); await p.waitForFunction(() => document.getElementById('ruleta-txt').textContent.length > 5); await p.locator('#palanca').click(); assert.ok((await texto(p, '#maquina-txt')).length > 5); await p.keyboard.press('Escape');
  await sitio(p, 'taller'); await p.locator('#copo-brazos').fill('9'); await p.locator('#copo-guardar').click(); assert.equal(JSON.parse(await leer(p, 'copo')).brazos, 9);
  const [baja] = await Promise.all([p.waitForEvent('download'), p.locator('#copo-bajar').click()]); assert.equal(baja.suggestedFilename(), 'copo-de-ale.png'); await p.keyboard.press('Escape');
  await sitio(p, 'mirador'); await p.locator('#abrazar').click(); await p.locator('#abrazar').click(); assert.equal(await leer(p, 'contadorAbrazos'), '2'); await p.keyboard.press('Escape');
  await sitio(p, 'calle'); for (let i = 0; i < 12 && !/primera esquina/.test(await texto(p, '#relato')); i++) await p.locator('#relato button').first().click(); assert.match(await texto(p, '#relato'), /primera esquina/); await p.keyboard.press('Escape');
  assert.deepEqual(p.fallos, []);
});

test('los nueve edificios se pueden tocar en el dibujo', async (t) => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const p = await dentro(t, { viewport }); const ids = await p.locator('.punto[data-sitio]').evaluateAll((b) => b.map((x) => x.dataset.sitio)); assert.equal(ids.length, 9);
    for (const id of ids) { await p.locator(`.punto[data-sitio="${id}"]`).click(); assert.equal(await p.locator(`#s-${id}[open]`).count(), 1, id); await p.keyboard.press('Escape'); }
  }
});

test('test de amistad completo', async (t) => {
  const p = await dentro(t); await sitio(p, 'cafe'); await p.locator('#quiz .btn').click();
  const buenas = await p.evaluate(() => TEXTOS.quiz.map((q) => q[2])); assert.equal(buenas.length, 10);
  for (const b of buenas) { await p.locator('.opciones button').nth(b).click(); await p.locator('#quiz .btn').click(); }
  assert.match(await texto(p, '#quiz'), /10 de 10/); assert.ok((await lista(p, 'logros')).includes('logro-quiz'));
});

test('búsqueda del tesoro: cinco estrellas y premio', async (t) => {
  const p = await dentro(t);
  for (const n of [1, 2, 3]) await p.locator(`[data-pista="${n}"]`).click();
  await sitio(p, 'arbol'); await p.locator('[data-pista="4"]').click(); await p.keyboard.press('Escape');
  await sitio(p, 'cine'); await p.locator('[data-pista="5"]').click();
  await p.locator('#cofre').waitFor(); assert.match(await texto(p, '#cofre'), /Tu verdadero premio/); assert.ok((await lista(p, 'logros')).includes('logro-tesoro'));
});

test('vales, notas, promesas, deseos y cápsula se guardan en el dispositivo', async (t) => {
  const p = await dentro(t); p.on('dialog', (d) => d.accept());
  for (let i = 0; i < 6; i++) await p.locator('.talon').nth(i).click({ force: true });
  assert.equal((await lista(p, 'cajasAbiertas')).length, 6); await p.locator('.vale .enlace').first().click(); assert.deepEqual(await lista(p, 'valesUsados'), ['0']);
  await p.locator('#confesiones summary').first().click(); assert.equal(await p.locator('#confesiones details[open]').count(), 1);
  await p.locator('#promesas button').first().click(); assert.deepEqual(await lista(p, 'promesasGuardadas'), ['0']);
  await p.fill('#d-0', 'uno'); await p.fill('#d-veamos', 'pasear'); await p.locator('#deseos [type=submit]').click(); assert.deepEqual(await lista(p, 'deseos2027'), ['uno', '', '']);
  await p.locator('#cap-abrir').click(); await p.locator('#cap-abierta').waitFor(); await p.fill('#nota-2027', 'hola'); await p.locator('#cap-nota [type=submit]').click();
  await p.reload(); assert.equal(await p.inputValue('#d-0'), 'uno'); assert.equal(await p.inputValue('#d-veamos'), 'pasear'); assert.equal(await p.inputValue('#nota-2027'), 'hola'); assert.equal(await p.locator('.vale.abierto').count(), 6);
  await p.locator('#deseos-borrar').click(); assert.equal(await leer(p, 'deseos2027'), null); assert.equal(await p.inputValue('#d-0'), '');
  assert.deepEqual(p.fallos, []);
});

test('lo guardado con la página anterior sigue ahí', async (t) => {
  const p = await dentro(t, { guardado: { deseos2027: '["a","b","c"]', deseo: 'reírnos', notaCapsula: 'nota vieja', logros: '["logro-inicio","logro-quiz"]', cajasAbiertas: '[0,2]', promesasGuardadas: '["1"]', pistasTesoro: '[1,2]', contadorAbrazos: '7', capsulaAbierta: 'true', copo: '{"brazos":8,"color":"#ff0000","detalles":2}', recuerdosVistos: '["no-existe"]' } });
  assert.equal(await p.inputValue('#d-1'), 'b'); assert.equal(await p.inputValue('#nota-2027'), 'nota vieja'); assert.equal(await p.locator('.vale.abierto').count(), 2); assert.equal(await p.locator('#cap-abierta').isVisible(), true);
  assert.equal(await p.inputValue('#copo-brazos'), '8'); await p.locator('#abrir-indice').click(); assert.equal(await p.locator('#indice-pistas .si').count(), 2); assert.match(await texto(p, '#luces-num'), /encontrado \d+ de 11/);
  assert.deepEqual(p.fallos, []);
});

test('datos guardados ilegibles no rompen la página', async (t) => {
  const p = await dentro(t, { guardado: { deseos2027: '{mal', logros: '5', cajasAbiertas: 'null', copo: 'x', contadorAbrazos: 'abc', abrazo: 'ayer', ultimo: 'no-existe' } });
  assert.equal(await p.locator('.vale').count(), 6); assert.deepEqual(p.fallos, []);
});

test('la carta se abre entera y se puede imprimir', async (t) => {
  const p = await dentro(t); await p.evaluate(() => { window.print = () => { window.impreso = document.body.className; }; });
  await p.locator('#sobre').click(); await p.locator('#papel').waitFor(); assert.ok((await texto(p, '#papel')).length > 1500);
  await p.locator('#imprimir').click(); assert.match(await p.evaluate(() => window.impreso), /imprimir-carta/);
});

test('final: 35 luces, la que falta y el día del abrazo', async (t) => {
  const p = await dentro(t); await p.locator('#falta').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelectorAll('.colgada.si').length === 35);
  await p.locator('#bombilla-final').click(); assert.match(await texto(p, '#falta-frase'), /primer abrazo/);
  await p.locator('#ya-dia').click(); await p.fill('#fecha-abrazo', await p.locator('#fecha-abrazo').getAttribute('max')); await p.locator('#form-abrazo [type=submit]').click();
  assert.match(await texto(p, '#bf-txt'), /Ya no falta ninguna/); await p.reload(); assert.match(await p.locator('#bf-txt').textContent(), /Ya no falta/);
  await p.locator('#abrazo-deshacer').click(); assert.equal(await leer(p, 'abrazo'), null);
  await p.locator('#momento').click(); assert.equal(await leer(p, 'momentoGuardado'), 'true');
  for (let i = 0; i < 3; i++) await p.locator('#copo-secreto').click(); await p.locator('#secreto').waitFor();
  assert.deepEqual(p.fallos, []);
});

test('índice con teclado y foco visible', async (t) => {
  const p = await dentro(t); await p.locator('#abrir-indice').focus(); await p.keyboard.press('Enter'); await p.locator('#indice[open]').waitFor();
  assert.equal(await p.locator('#indice-caps a').count(), 10); await p.keyboard.press('Tab');
  const foco = await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return { dentro: Boolean(e.closest('#indice')), visible: c.outlineStyle !== 'none' && c.outlineWidth !== '0px' }; }); assert.deepEqual(foco, { dentro: true, visible: true });
  await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => document.activeElement.id), 'abrir-indice');
  await p.locator('#abrir-indice').click(); await p.locator('#indice-caps a[href="#carta"]').click(); await p.waitForFunction(() => Math.abs(document.getElementById('carta').getBoundingClientRect().top) < 120);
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
  assert.equal(await p.locator('#al-img').evaluate((i) => i.decode().then(() => i.naturalWidth > 0)), true); assert.deepEqual(fallos, []);
});

test('sin JavaScript queda la carta', async (t) => {
  const ctx = await navegador.newContext({ javaScriptEnabled: false }); t.after(() => ctx.close()); const p = await ctx.newPage(); await p.goto(url);
  assert.match(await p.locator('body').innerText(), /miniña/);
});
});
