#!/usr/bin/env python3
"""Desenfoca cajas de una escena con borde suave: para letras que Stitch escribe en carteles luminosos, donde
`tapar.py` (por brillo) deja restos porque las letras y el cartel tienen colores parecidos.

Uso: python3 scripts/escenas/borronear.py ESCENA.webp X0 Y0 X1 Y1 [X0 Y0 X1 Y1 …]   (coordenadas de 1376×768)
Deja una vista de la primera caja en /tmp/escenas-vista/borronear.jpg.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

ruta = sys.argv[1]
n = list(map(int, sys.argv[2:]))
im = Image.open(ruta).convert('RGB')
borrosa = im.copy()
for _ in range(4):
    borrosa = borrosa.filter(ImageFilter.GaussianBlur(5))
mascara = Image.new('L', im.size, 0)
d = ImageDraw.Draw(mascara)
for i in range(0, len(n), 4):
    d.rounded_rectangle(tuple(n[i:i + 4]), radius=6, fill=255)
Image.composite(borrosa, im, mascara.filter(ImageFilter.GaussianBlur(3))).save(ruta, 'WEBP', quality=88)
os.makedirs('/tmp/escenas-vista', exist_ok=True)
Image.open(ruta).convert('RGB').crop((max(0, n[0] - 40), max(0, n[1] - 40), n[2] + 40, n[3] + 40)).save('/tmp/escenas-vista/borronear.jpg')
