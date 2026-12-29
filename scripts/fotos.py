#!/usr/bin/env python3
"""Prepara y controla los recuerdos fotográficos del regalo.

Uso:
  python3 scripts/fotos.py            # genera versiones web/miniatura + assets/fotos/fotos.js y muestra el control
  python3 scripts/fotos.py --check    # solo comprueba (sale con error si falta algo)

Los originales viven en assets/fotos/originales y nunca se modifican.
"""
import hashlib
import json
import os
import sys

from PIL import Image, ImageOps

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(RAIZ, 'assets', 'fotos')
ORIG = os.path.join(BASE, 'originales')
WEB = os.path.join(BASE, 'web')
MINI = os.path.join(BASE, 'mini')
DATOS = os.path.join(BASE, 'recuerdos.json')
SALIDA = os.path.join(BASE, 'fotos.js')
EXT = ('.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif', '.tif', '.tiff', '.bmp')
ANCHO_WEB, ANCHO_MINI = 900, 360


def slug(nombre):
    base = os.path.splitext(nombre)[0].lower()
    return ''.join(c if c.isalnum() else '-' for c in base).strip('-')


def clave_fecha(fecha):
    d, m, a = (int(x) for x in fecha.split('/'))
    return (2000 + a, m, d)


def color_medio(im):
    r, g, b = im.convert('RGB').resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    return '#%02x%02x%02x' % (r, g, b)


def generar_version(origen, destino, ancho):
    with Image.open(origen) as im:
        im = ImageOps.exif_transpose(im).convert('RGB')
        if im.width > ancho:
            im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        im.save(destino, 'WEBP', quality=80, method=6)


def main():
    solo_comprobar = '--check' in sys.argv
    with open(DATOS, encoding='utf-8') as f:
        datos = {k: v for k, v in json.load(f).items() if not k.startswith('_')}

    encontrados = sorted(f for f in os.listdir(ORIG) if f.lower().endswith(EXT) and not f.startswith('._'))
    validos, errores, fotos = [], [], []
    for nombre in encontrados:
        ruta = os.path.join(ORIG, nombre)
        try:
            with Image.open(ruta) as im:
                im.load()
                im = ImageOps.exif_transpose(im)
                ancho, alto, color = im.width, im.height, color_medio(im)
        except Exception as error:  # archivo corrupto o no es una imagen
            errores.append((nombre, str(error)))
            continue
        validos.append(nombre)
        s = slug(nombre)
        web, mini = os.path.join(WEB, s + '.webp'), os.path.join(MINI, s + '.webp')
        if not solo_comprobar:
            for destino, ancho_max in ((web, ANCHO_WEB), (mini, ANCHO_MINI)):
                if not os.path.exists(destino):
                    generar_version(ruta, destino, ancho_max)
        info = datos.get(nombre, {})
        fechas = sorted(info.get('fechas', []), key=clave_fecha)
        fotos.append({
            'id': s,
            'archivo': nombre,
            'original': 'assets/fotos/originales/' + nombre,
            'web': 'assets/fotos/web/' + s + '.webp',
            'mini': 'assets/fotos/mini/' + s + '.webp',
            'ancho': ancho,
            'alto': alto,
            'color': color,
            'autor': info.get('autor'),
            'fechas': fechas,
            'fechaChat': info.get('fecha_chat'),
            'anio': info.get('anio'),
            'cita': info.get('cita'),
            'tipo': info.get('tipo', 'captura'),
            'md5': hashlib.md5(open(ruta, 'rb').read()).hexdigest(),
        })

    # Orden cronológico por la primera fecha visible; si no se ve, por la del chat; sin fecha al final, y las polaroids imaginadas cerrando.
    fotos.sort(key=lambda f: (f['tipo'] == 'imaginada', clave_fecha((f['fechas'] or [f['fechaChat']])[0]) if f['fechas'] or f['fechaChat'] else (9999, 0, 0), f['archivo']))

    if not solo_comprobar:
        with open(SALIDA, 'w', encoding='utf-8') as f:
            f.write('/* Generado por scripts/fotos.py: no editar a mano. Un objeto por cada fotografía original. */\n')
            f.write('window.FOTOS=' + json.dumps(fotos, ensure_ascii=False, separators=(',', ':')) + ';\n')

    optimizadas = [f for f in fotos if os.path.exists(os.path.join(RAIZ, f['web'])) and os.path.exists(os.path.join(RAIZ, f['mini']))]
    en_manifiesto = set()
    if os.path.exists(SALIDA):
        texto = open(SALIDA, encoding='utf-8').read()
        manifiesto = json.loads(texto[texto.index('=') + 1:].rstrip().rstrip(';'))
        en_manifiesto = {f['archivo'] for f in manifiesto}
    sin_texto = [n for n in validos if n not in datos]
    pendientes = [n for n in validos if n not in en_manifiesto or n not in {f['archivo'] for f in optimizadas}]

    print('CONTROL DE FOTOGRAFÍAS')
    print(f'  Archivos de imagen encontrados : {len(encontrados)}')
    print(f'  Fotografías válidas            : {len(validos)}')
    print(f'  Originales conservados         : {len(validos)}')
    print(f'  Versiones optimizadas (web+mini): {len(optimizadas)}')
    print(f'  Incorporadas al regalo (fotos.js): {len(en_manifiesto & set(validos))}')
    print(f'  Con errores                    : {len(errores)} {errores if errores else ""}')
    print(f'  Sin descripción en recuerdos.json: {len(sin_texto)} {sin_texto if sin_texto else ""}')
    print(f'  Pendientes                     : {len(pendientes)} {pendientes if pendientes else ""}')
    ok = not errores and not pendientes and len(en_manifiesto & set(validos)) == len(validos)
    print('  RESULTADO: ' + ('TODAS LAS FOTOGRAFÍAS VÁLIDAS ESTÁN INCORPORADAS' if ok else 'FALTAN FOTOGRAFÍAS'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
