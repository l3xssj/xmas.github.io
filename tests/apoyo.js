'use strict';
/* Lo que comparten las pruebas: un servidor local con la misma ruta que GitHub Pages y un navegador de verdad. */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { after, before } = require('node:test');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '..');
const SUB = '/xmas.github.io/'; // igual que en GitHub Pages
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const T = { url: '', navegador: null }; let servidor;

before(async () => {
  servidor = http.createServer((q, r) => {
    const ruta = decodeURIComponent(q.url.split('?')[0]);
    if (!ruta.startsWith(SUB)) { r.writeHead(404).end(); return; }
    const f = path.join(RAIZ, ruta.slice(SUB.length) || 'index.html');
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => { servidor.listen(0, '127.0.0.1', ok); });
  T.url = `http://127.0.0.1:${servidor.address().port}${SUB}`;
  T.navegador = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});
after(async () => { await T.navegador?.close(); servidor?.close(); });

/* Abre la página apuntando cada error de consola, excepción o recurso roto propio */
async function abrir(t, { guardado = {}, hash = '', ...opciones } = {}) {
  const ctx = await T.navegador.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...opciones });
  t.after(() => ctx.close());
  await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  await ctx.addInitScript((g) => { if (window !== top || sessionStorage.sembrado) return; sessionStorage.sembrado = '1'; Object.entries(g).forEach(([k, v]) => localStorage.setItem(`regaloAle.${k}`, v)); }, guardado);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.fallos = [];
  p.on('pageerror', (e) => p.fallos.push(`excepción: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) p.fallos.push(`consola: ${m.text()}`); });
  p.on('response', (r) => { if (r.status() >= 400) p.fallos.push(`${r.status()} ${r.url()}`); });
  await p.goto(T.url + hash, { waitUntil: 'load' });
  return p;
}
const dentro = (t, o = {}) => abrir(t, { hash: '#historia', ...o });
const leer = (p, k) => p.evaluate((c) => localStorage.getItem(`regaloAle.${c}`), k);
const lista = async (p, k) => JSON.parse((await leer(p, k)) || '[]');
const cosa = (p, n) => p.locator(`#objetos [data-cosa="${n}"]`).click();
const texto = (p, s) => p.locator(s).innerText();

module.exports = { RAIZ, T, abrir, dentro, leer, lista, cosa, texto };
