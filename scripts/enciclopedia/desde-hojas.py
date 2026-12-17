#!/usr/bin/env python3
"""Retrato (320×320) y cuerpo entero (672×900) de la Enciclopedia desde una hoja de personaje (fila de vistas sobre un fondo liso).

  python3 scripts/enciclopedia/desde-hojas.py <slug> <hoja.webp> [vista|x0-x1|x0-x1-y1] [alto de la cara, en fracción de la figura]

Toma la vista pedida (0 = la primera, de frente; si las vistas se tocan, sus bordes en fracciones de la hoja), la recorta por el fondo y la centra. Para lo que todavía no tiene su
cuerpo entero propio; si después se dibuja uno, imagenes.py lo pisa.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

OUT = Path(__file__).resolve().parents[2] / 'public/img/enciclopedia'


def perfil(m, eje):
    """Cuántos puntos dibujados hay en cada columna (eje 0) o fila (eje 1) de la máscara."""
    w, h = m.size
    d = m.convert('F').resize((w, 1) if eje == 0 else (1, h), Image.BOX)
    return [v / 255 * (h if eje == 0 else w) for v in d.getdata()]


def vistas(im, fondo):
    w, h = im.size
    r, g, b = ImageChops.difference(im, Image.new('RGB', im.size, fondo)).split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > 26 else 0)
    m.paste(0, (0, 0, w, int(h * .02))); m.paste(0, (0, int(h * .95), w, h))
    col = [v > 4 for v in perfil(m, 0)] + [False] * 8
    tramos, ini = [], None
    for x in range(len(col)):
        if col[x] and ini is None: ini = x
        if not col[x] and ini is not None and not any(col[x:x + 8]):
            if x - ini > 60: tramos.append((ini, x))
            ini = None
    return m, tramos


def main(slug, hoja, vista=0, cara=.3):
    im = Image.open(hoja).convert('RGB')
    franja = im.crop((0, 0, im.width, 12)).getdata(); fondo = tuple(sorted(c)[len(c) // 2] for c in zip(*franja))
    m, t = vistas(im, fondo); alto = im.height
    if '-' in str(vista):
        b = [float(v) for v in vista.split('-')]; x0, x1 = (int(v * im.width) for v in b[:2]); alto = int(alto * (b[2:] or [1])[0])
    else:
        x0, x1 = t[int(vista)]
    filas = [y for y, v in enumerate(perfil(m.crop((x0, 0, x1, alto)), 1)) if v > 3]; y0, y1 = filas[0], filas[-1]
    fig = im.crop((x0, y0, x1, y1 + 1)); w, h = fig.size
    k = min(600 / w, 820 / h); cuerpo = Image.new('RGB', (672, 900), fondo)
    f = fig.resize((round(w * k), round(h * k)), Image.LANCZOS); cuerpo.paste(f, ((672 - f.width) // 2, (900 - f.height) // 2))
    cuerpo.save(OUT / f'{slug}-cuerpo.webp', quality=86, method=6)
    lado = int(h * cara); fr = perfil(m.crop((x0, y0, x1, y0 + int(lado * .75))), 0); cx = int(sum(x * v for x, v in enumerate(fr)) / sum(fr))
    r = Image.new('RGB', (lado, lado), fondo); r.paste(fig, (lado // 2 - cx, int(lado * .06)))
    r.resize((320, 320), Image.LANCZOS).save(OUT / f'{slug}.webp', quality=88, method=6)
    print(slug, len(t), 'vistas', fig.size)


if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3] if sys.argv[3:] else 0, float(sys.argv[4]) if sys.argv[4:] else .3)
