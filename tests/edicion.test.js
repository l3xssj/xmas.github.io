'use strict';
/* Lo que añadió la edición definitiva: pueblo, habitación, música, regalos, la carta, el final y lo escondido. */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { describe, test } = require('node:test');
const { RAIZ, T, abrir, dentro, leer, lista, cosa, texto } = require('./apoyo.js');
const LUGARES = ['taller', 'correos', 'calle', 'ventanas', 'arbol', 'cine', 'cafe', 'recreativos', 'mirador'];

describe('edición definitiva', { concurrency: 4 }, () => {
test('cada capítulo tiene su bombilla, su entrada en el índice y su sitio en el orden', async (t) => {
  const p = await dentro(t); const orden = ['historia', 'recuerdos', 'universo', 'musica', 'pueblo', 'cartas', 'queda', 'carta', 'ultima'];
  assert.deepEqual(await p.evaluate(() => ['[data-cap]', '#hilo ol a', '#indice-caps a'].map((s) => [...document.querySelectorAll(s)].map((e) => e.id || e.getAttribute('href').slice(1)))), [orden, orden, orden]);
  assert.equal(await p.locator('.viaje').count(), 8, 'un tramo de viaje antes de cada capítulo menos el primero');
  const luz = () => p.evaluate(() => parseFloat(document.getElementById('hilo').style.getPropertyValue('--p')) || 0); const vistas = [];
  for (const id of orden) { await p.evaluate((x) => document.getElementById(x).scrollIntoView({ behavior: 'instant' }), id); await p.waitForTimeout(90); vistas.push(await luz()); }
  assert.ok(vistas.every((v, i) => !i || v > vistas[i - 1]) && vistas.at(-1) <= 1, `la luz avanza: ${vistas}`); assert.deepEqual(p.fallos, []);
});

test('la carta es la original, palabra por palabra', async (t) => {
  const p = await dentro(t); await p.locator('#sobre').click();
  const carta = await p.locator('#papel > p').evaluateAll((x) => x.map((e) => e.textContent.replace(/\s+/g, ' ').trim()).join('\n'));
  assert.equal(crypto.createHash('sha256').update(carta).digest('hex'), '174666a571af62aa18726081b379380d346cf8862e23a20e87244a00b31bbff7', 'alguien ha tocado la carta de Lex');
  await p.locator('#doblar').click(); assert.equal(await p.locator('#papel').isVisible(), false); assert.equal(await leer(p, 'cartaAbierta'), null);
});

test('al imprimir sale solo la carta, en papel blanco', async (t) => {
  const p = await dentro(t, { guardado: { cartaAbierta: 'true' } }); await p.evaluate(() => document.body.classList.add('imprimir-carta')); await p.emulateMedia({ media: 'print' });
  const v = await p.evaluate(() => { const ve = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; return { carta: ve(document.getElementById('papel')), resto: [...document.querySelectorAll('main > *, #carta > *, .vela, .papel-pie, .hilo, #reproductor')].filter((e) => !e.contains(document.getElementById('papel')) && ve(e)).map((e) => e.id || e.className) }; });
  assert.deepEqual(v, { carta: true, resto: [] }); assert.deepEqual(await p.evaluate(() => [document.documentElement, document.body, document.getElementById('papel')].map((e) => getComputedStyle(e).backgroundColor)), Array(3).fill('rgb(255, 255, 255)'), 'sin bloques oscuros'); const pdf = await p.pdf({ format: 'A4' }); const hojas = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length; assert.ok(hojas >= 2 && hojas <= 5, `${hojas} hojas`);
});

test('el pueblo: los nueve lugares se abren, se cierran y quedan encendidos', async (t) => {
  const p = await dentro(t); await p.locator('#pueblo').scrollIntoViewIfNeeded();
  for (const id of LUGARES) { await p.evaluate((x) => R.irAlSitio(x), id); await p.locator(`#s-${id}[open]`).waitFor(); assert.ok((await texto(p, `#s-${id}`)).length > 30, id); await p.keyboard.press('Escape'); await p.locator(`#s-${id}`).waitFor({ state: 'hidden' }); }
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('regaloAle.pueblo') || '[]').length === 9); assert.deepEqual((await lista(p, 'pueblo')).sort(), [...LUGARES].sort()); await p.locator('#agitar').click(); assert.ok((await lista(p, 'hallazgos')).includes('bola')); assert.deepEqual(p.fallos, []);
});

test('la habitación: cada objeto contesta algo o abre algo', async (t) => {
  const p = await dentro(t); const cosas = await p.locator('#objetos [data-cosa]').evaluateAll((x) => x.map((b) => b.dataset.cosa)); assert.ok(cosas.length >= 14, `${cosas.length}`); const base = await texto(p, '#cuarto-txt');
  for (const c of cosas) {
    await p.evaluate(() => { document.getElementById('cuarto-txt').textContent = ''; }); await cosa(p, c);
    await p.waitForFunction(() => document.querySelector('dialog[open]') || document.getElementById('cuarto-txt').textContent.length > 2, null, { timeout: 4000 }).catch(() => assert.fail(`«${c}» no hace nada`));
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); if (c === 'lampara') await cosa(p, c);
  }
  assert.ok(base.length > 20); await cosa(p, 'calendario'); await p.locator('#s-calendario[open]').waitFor(); assert.deepEqual(p.fallos, []);
});

test('música: el tocadiscos y el reproductor son el mismo mando, y las siete fundas cuentan lo suyo', async (t) => {
  const p = await dentro(t); let pedidos = 0;
  await p.context().route('https://www.youtube.com/iframe_api', (r) => { pedidos++; return r.fulfill({ contentType: 'text/javascript', body: `window.YT={Player:function(id,o){let e=1;window.vol=[];this.getPlayerState=()=>e;this.setVolume=(v)=>vol.push(v);const pon=(x)=>{e=x;o.events.onStateChange({data:x})};this.pauseVideo=()=>pon(2);this.playVideo=()=>pon(1);setTimeout(()=>{o.events.onReady({target:this});pon(1)})}};onYouTubeIframeAPIReady();` }); });
  assert.equal(pedidos, 0); await p.locator('#plato-play').click(); await p.waitForFunction(() => document.body.classList.contains('suena')); assert.equal(await texto(p, '#plato-play'), 'Levantar la aguja');
  await p.locator('#plato-vol').fill('30'); assert.equal(await p.inputValue('#rep-vol'), '30'); assert.equal(await p.evaluate(() => vol.at(-1)), 30);
  await p.locator('#plato-play').click(); await p.waitForFunction(() => !document.body.classList.contains('suena')); assert.equal(await texto(p, '#rep-play'), 'Seguir'); await p.locator('#plato-play').click(); await p.waitForFunction(() => document.body.classList.contains('suena')); assert.equal(pedidos, 1, 'nunca dos reproductores');
  const f = p.locator('.funda'); assert.equal(await f.count(), 7); const vistos = new Set(); for (let i = 0; i < 7; i++) { await f.nth(i).click(); assert.equal(await f.nth(i).getAttribute('aria-pressed'), 'true'); vistos.add(await texto(p, '#cancion-abierta')); } assert.equal(vistos.size, 7); assert.deepEqual(p.fallos, []);
});

test('notas dobladas, tarro de razones y farolillos, y siguen ahí al volver', async (t) => {
  const p = await dentro(t, { guardado: { promesasGuardadas: '["1"]' } }); const n = p.locator('.nota-d'); assert.equal(await n.count(), 6);
  for (let i = 0; i < 6; i++) { await n.nth(i).click(); assert.equal(await n.nth(i).locator('.nd-txt').textContent(), await p.evaluate((k) => TEXTOS.nuncaDicho[k], i)); }
  const salidas = []; for (let i = 0; i < 12; i++) { await p.locator('#razon-sacar').click(); salidas.push(await texto(p, '#tira-txt')); }
  assert.equal(new Set(salidas).size, 12); assert.match(salidas[11], /eres tú, Ale/); assert.equal(await p.locator('#razon-sacar').isVisible(), false);
  const f = p.locator('.farol'); assert.equal(await f.count(), 8); assert.equal(await f.nth(1).getAttribute('aria-pressed'), 'true', 'la que encendió en la versión anterior');
  for (const i of [0, 2, 3, 4, 5, 6, 7]) await f.nth(i).click(); assert.match(await texto(p, '#promesas-num'), /Todas/); await p.reload();
  assert.equal(await p.locator('.farol[aria-pressed=true]').count(), 8); assert.match(await p.locator('#razon-num').textContent(), /no quedan/); assert.deepEqual((await lista(p, 'hallazgos')).sort(), ['promesas', 'razones']); assert.deepEqual(p.fallos, []);
});

test('cápsula y última luz con todas sus animaciones', async (t) => {
  const p = await dentro(t, { reducedMotion: 'no-preference' }); const pulsa = (s) => p.evaluate((x) => document.querySelector(x).click(), s);
  await pulsa('#cap-abrir'); assert.match(await p.locator('#cap-estado').textContent(), /¿Segura\?/); await pulsa('#cap-abrir'); await p.waitForFunction(() => !document.getElementById('cap-abierta').hidden, null, { timeout: 6000 });
  await p.evaluate(() => document.getElementById('bombilla-final').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForFunction(() => document.body.classList.contains('callado')); assert.equal(await p.evaluate(() => document.body.classList.contains('abrazo-dado')), false, 'no se enciende sola');
  await pulsa('#bombilla-final'); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => document.body.classList.contains('abrazo-dado')), false, 'ni por tocarla'); assert.equal(await p.locator('#marco').isVisible(), false);
  await pulsa('#ya-dia'); await p.evaluate(() => { const f = document.getElementById('fecha-abrazo'); f.value = f.max; }); await pulsa('#form-abrazo [type=submit]');
  await p.waitForFunction(() => document.body.classList.contains('abrazo-dado') && !document.querySelector('.espera') && document.querySelectorAll('.colgada.si').length === R.FOTOS.length, null, { timeout: 9000 });
  await p.setInputFiles('#marco-subir', path.join(RAIZ, 'assets/images/luces.jpg')); await p.waitForFunction(() => /^data:image\/jpeg/.test(localStorage.getItem('regaloAle.fotoAbrazo') || '')); await p.reload(); assert.equal(await p.evaluate(() => document.getElementById('marco-img').hidden), false); assert.deepEqual(p.fallos, []);
});

test('lo escondido no se anuncia, y el copo espera tres toques', async (t) => {
  const p = await dentro(t); assert.equal(await p.evaluate(() => document.getElementById('hz').hidden), true);
  const copo = p.locator('#copo-secreto'); await copo.click(); await copo.click(); assert.equal(await p.locator('#secreto').isVisible(), false); await copo.click(); assert.match(await texto(p, '#secreto'), /tres veces/);
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); for (const [width, height] of [[1280, 800], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844], [360, 640], [844, 390]]) { await p.setViewportSize({ width, height }); assert.equal(await p.evaluate(() => { const r = document.getElementById('estrella-s').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.id; }), 'estrella-s', `la estrella, tapada a ${width}`); }
  await p.locator('#estrella-s').click(); assert.ok((await texto(p, '#avisos')).length > 15);
  await p.evaluate(() => document.querySelector('.vj-tren').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.locator('#abrir-indice').focus(); await p.keyboard.press('Enter');
  assert.equal(await p.locator('#hz-lista .si').count(), 3); assert.match(await texto(p, '#hz-txt'), /^3 de 10/); assert.deepEqual(p.fallos, []);
});

test('no pide nada fuera: sin analítica, sin fuentes ni scripts de terceros', async (t) => {
  const ctx = await T.navegador.newContext({ reducedMotion: 'reduce' }); t.after(() => ctx.close()); const fuera = []; await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => { fuera.push(r.request().url()); return r.abort(); });
  const p = await ctx.newPage(); await p.goto(`${T.url}#historia`); const alto = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < alto; y += 900) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(15); } assert.deepEqual(fuera, []);
  const todo = ['index.html', ...fs.readdirSync(path.join(RAIZ, 'js')).map((f) => `js/${f}`), ...fs.readdirSync(path.join(RAIZ, 'css')).map((f) => `css/${f}`)].map((f) => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n');
  assert.doesNotMatch(todo, /google-analytics|gtag|googletagmanager|fbq\(|hotjar|plausible|sendBeacon|\+34|wa\.me|href="tel:/); // ni teléfonos
});

test('la portada cabe entera, también con el móvil tumbado', async (t) => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430], [1024, 600], [360, 640], [390, 844], [820, 1180], [1366, 768]]) {
    const p = await abrir(t, { viewport: { width, height }, hasTouch: width < 1000 }); const cabe = (s) => p.evaluate((x) => { const r = document.querySelector(x).getBoundingClientRect(); return r.width > 40 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }, s);
    assert.ok(await cabe('#abrir') && await cabe('#titulo'), `cerrada a ${width}×${height}`); await p.locator('#con-musica').uncheck(); await p.locator('#abrir').click(); await p.locator('#empezar').waitFor(); assert.ok(await cabe('#empezar') && await cabe('#titulo'), `abierta a ${width}×${height}`);
  }
});

test('tumbado, en tableta y en pantallas raras, nada se sale', async (t) => {
  for (const [width, height] of [[667, 375], [844, 390], [932, 430], [820, 1180], [1180, 820], [2560, 1440]]) {
    const p = await dentro(t, { viewport: { width, height }, hasTouch: width < 1200 }); assert.deepEqual(await p.evaluate(() => { const ancho = document.documentElement.clientWidth; const mal = []; document.querySelectorAll('dialog').forEach((d) => { d.showModal(); if (d.scrollWidth > d.clientWidth + 1 || d.offsetHeight > innerHeight) mal.push(d.id); d.close(); }); return { sobra: Math.max(0, document.documentElement.scrollWidth - ancho), mal }; }), { sobra: 0, mal: [] }, `${width}×${height}`);
  }
});
});
