# Seis inviernos, una amistad

El regalo de Navidad de 2026 de Lex para Ale. Es una página estática: HTML, CSS y JavaScript, sin servidor, sin cuentas y sin nada que compilar.

## Verla en tu ordenador

Abre `index.html` con el navegador. Para verla igual que publicada, con un servidor local:

```bash
python3 -m http.server 8000
```

y entra en `http://localhost:8000`.

## Cambiar cosas

- **Textos** (álbum, caja de los días, cartas cortas y con fecha, examen, archivo secreto, maleta, vales, canciones…): `js/textos.js`. Las citas de WhatsApp están copiadas tal cual: si no quieres que salga alguna, bórrala ahí.
- **Títulos de los capítulos y la carta larga**: `index.html`.
- **Fotos y capturas**: los originales están en `assets/fotos/originales`. Sus fechas y citas, en `assets/fotos/recuerdos.json`. Si la fecha no se ve en la captura pero la sabes por el chat, va en `fecha_chat`. Si añades alguna, ejecuta `python3 scripts/fotos.py` para crear su versión ligera y regenerar `assets/fotos/fotos.js`, y ponla en un momento del álbum en `js/textos.js`. Si se te olvida, saldrá igualmente al final.
- **Colores y letras**: las variables del principio de `css/base.css`.

Si cambias un archivo CSS o JS ya publicado, sube el número de `?v=6` en `index.html` para que el navegador de Ale no use la versión antigua.

## Cómo está organizado

| Archivo | Qué contiene |
| --- | --- |
| `js/nucleo.js` | Piezas comunes: memoria del navegador, diálogos, visor de fotos, nieve |
| `js/portada.js` | Apertura del regalo, guirnalda, música, índice y copia de seguridad |
| `js/album.js` | Años, álbum por momentos, mensaje del 13 de octubre y caja de los días |
| `js/cuartos.js` | Los dos cuartos: mapa, corcho, partida, llamada, examen, archivo secreto y maleta |
| `js/musica.js` | Discos, playlist y canciones |
| `js/cartas.js` | Carta larga, cartas cortas, cartas con fecha y vales |
| `js/futuro.js` | Cartelito, deseos, cápsula y última luz |
| `js/arte.js`, `js/mapa.js` | Ilustraciones y mapa en SVG |

## Lo que Ale guarda

Deseos, notas, vales y progreso se quedan en el `localStorage` de su navegador, con el prefijo `regaloAle.`. No se envían a ninguna parte. Si borra los datos del navegador, cambia de dispositivo o pasa mucho tiempo sin entrar desde Safari, no aparecerán: en el índice hay un botón para descargar una copia y otro para recuperarla. Lo que guardó en la versión anterior se conserva.

## Pruebas

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm test
```

## Publicarla

GitHub Pages sirve la rama `main` en <https://l3xssj.github.io/xmas.github.io/>. Los cambios se ven un par de minutos después de llegar a esa rama.

La página pide a los buscadores que no la indexen, pero cualquiera con el enlace puede verla, y las capturas también se ven en el repositorio si es público.

## Recuperar la versión anterior

La página anterior a este rediseño está en el commit `21aaa6e`, y la original en `8b85bca`. Para ver una sin tocar nada:

```bash
git worktree add ../regalo-anterior 21aaa6e
```
