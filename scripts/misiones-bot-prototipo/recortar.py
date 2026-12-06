#!/usr/bin/env python3
"""Recorta las piezas del prototipo de Misiones del bot (D131) de las hojas de Stitch sobre verde.

Uso (con numpy): ~/ia-imagenes/recortar/.venv/bin/python recortar.py
Lee fuentes/*.png y escribe img/*.webp. Cada pieza se corta de su caja en la hoja (PIEZAS).
"""
import os

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(AQUI, 'fuentes')
O = os.path.join(AQUI, 'img')

# nombre: (hoja, caja donde está la pieza en la hoja de 1200 x 896, ancho final en píxeles)
# La casilla de piso mide 256 de ancho; los objetos se ajustan a ojo a ese tamaño.
PIEZAS = {
    'piso': ('casillas-verde.png', (40, 110, 320, 400), 256),
    'puente': ('objetos-verde.png', (40, 80, 460, 410), 250),
    'rocas': ('objetos-verde.png', (480, 110, 800, 370), 190),
    'yunque': ('objetos-verde.png', (830, 95, 1100, 350), 150),
    'cofre': ('objetos-verde.png', (80, 470, 400, 800), 150),
    'cristal': ('objetos-verde.png', (510, 480, 760, 770), 110),
    'mineral': ('objetos-verde.png', (850, 520, 1130, 780), 120),
    'arbol-seco': ('objetos2-verde.png', (215, 20, 425, 315), 150),
    'arbol': ('objetos2-verde.png', (735, 25, 995, 305), 175),
    'pino': ('objetos2-verde.png', (235, 315, 405, 590), 115),
    'barril': ('objetos2-verde.png', (785, 365, 950, 565), 85),
    'cajon': ('objetos2-verde.png', (220, 620, 425, 835), 110),
    'columna': ('objetos2-verde.png', (790, 620, 950, 820), 80),
    # PixelShell: de frente hacia adelante-izquierda y de espaldas hacia atrás-derecha; espejadas, las otras dos
    'pixelshell-frente': ('pixelshell-vistas-verde.png', (60, 310, 530, 740), 170),
    'pixelshell-espalda': ('pixelshell-vistas-verde.png', (560, 310, 990, 740), 160),
}


def sin_verde(im):
    """Fondo verde a transparente, con el borde suavizado y sin el reflejo verde."""
    a = np.asarray(im.convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = g - np.maximum(r, b)
    alfa = np.clip((90 - k) * 255 // 60, 0, 255)
    g2 = np.minimum(g, (r + b) // 2 + 8)  # saca el verde que se refleja en los bordes y en los brillos
    return Image.fromarray(np.dstack([r, g2, b, alfa]).astype('uint8'), 'RGBA')


def main():
    os.makedirs(O, exist_ok=True)
    for nombre, (hoja, caja, ancho) in PIEZAS.items():
        p = sin_verde(Image.open(os.path.join(F, hoja)).crop(caja))
        p = p.crop(p.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())
        p = p.resize((ancho, round(p.height * ancho / p.width)), Image.LANCZOS)
        p.save(os.path.join(O, nombre + '.webp'), quality=90)
        print(nombre, p.size)
    # la lava: un pedazo del cauce sin orilla, repetido en espejo (2 × 2) para que se pueda repetir sin costuras
    hoja = Image.open(os.path.join(F, 'casillas-verde.png')).convert('RGB')
    t = hoja.crop((738, 180, 780, 210)).resize((96, 96), Image.LANCZOS)
    lava = Image.new('RGB', (192, 192))
    lava.paste(t, (0, 0)); lava.paste(t.transpose(Image.FLIP_LEFT_RIGHT), (96, 0))
    lava.paste(t.transpose(Image.FLIP_TOP_BOTTOM), (0, 96)); lava.paste(t.transpose(Image.ROTATE_180), (96, 96))
    lava.save(os.path.join(O, 'lava.webp'), quality=90)


main()
