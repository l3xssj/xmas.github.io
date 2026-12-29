# Seis inviernos, una amistad

El regalo de Navidad de 2026 de Lex para Ale. Es una página estática: HTML, CSS y JavaScript, sin servidor, sin cuentas y sin nada que compilar.

## Verla en tu ordenador

Abre `index.html` con el navegador. Para verla igual que publicada, con un servidor local:

```bash
python3 -m http.server 8000
```

y entra en `http://localhost:8000`.

## Cambiar cosas

- **Textos** (cartas cortas, vales, test, museo, ventanas, promesas, canciones…): `js/textos.js`.
- **Títulos de los capítulos y la carta larga**: `index.html`.
- **Fotos y capturas**: los originales están en `assets/fotos/originales`. Sus fechas y citas, en `assets/fotos/recuerdos.json`. Si añades alguna, ejecuta `python3 scripts/fotos.py` para crear las versiones ligeras y regenerar `assets/fotos/fotos.js`.
- **Colores y letras**: las variables del principio de `css/base.css`.

Si cambias un archivo CSS o JS ya publicado, sube el número de `?v=1` en `index.html` para que el navegador de Ale no use la versión antigua.

## Cómo está organizado

| Archivo | Qué contiene |
| --- | --- |
| `js/nucleo.js` | Piezas comunes: memoria del navegador, diálogos, visor de fotos, nieve |
| `js/portada.js` | Apertura del regalo, guirnalda, índice y estrellas escondidas |
| `js/historia.js` | Años de 2020 a 2026 y mapa |
| `js/album.js` | Álbum, caja sin orden y mensajes con estrella |
| `js/cuarto.js`, `js/musica.js` | Museo, habitación, discos y canciones |
| `js/pueblo.js` | Los nueve sitios del pueblo |
| `js/regalos.js` | Vales, notas, promesas, deseos, cápsula y carta |
| `js/final.js` | La última luz |
| `js/arte.js`, `js/mapa.js` | Ilustraciones y mapa en SVG |

## Lo que Ale guarda

Deseos, notas, vales y progreso se quedan en el `localStorage` de su navegador, con el prefijo `regaloAle.`. No se envían a ninguna parte. Si borra los datos del navegador o cambia de dispositivo, no aparecerán.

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

La página anterior al rediseño está en el commit `8b85bca`. Para verla sin tocar nada:

```bash
git worktree add ../regalo-anterior 8b85bca
```
