#!/usr/bin/env python3
"""Arma una hoja para revisar correcciones: por fila, la escena actual (izquierda) y la versión nueva de Stitch (derecha).

Uso: python3 scripts/escenas/antes-despues.py SALIDA.jpg RESPUESTA1.txt ESCENA1.webp [RESPUESTA2.txt ESCENA2.webp …]
RESPUESTA es el .txt que deja `download_file` de Stitch (JSON con la imagen en base64).
"""
import base64
import io
import json
import sys

from PIL import Image, ImageDraw

pares = list(zip(sys.argv[2::2], sys.argv[3::2]))
hoja = Image.new('RGB', (1376, 390 * len(pares)))
d = ImageDraw.Draw(hoja)
for k, (txt, escena) in enumerate(pares):
    nueva = Image.open(io.BytesIO(base64.b64decode(json.load(open(txt))['image']))).convert('RGB').resize((688, 384))
    actual = Image.open(escena).convert('RGB').resize((688, 384))
    hoja.paste(actual, (0, k * 390))
    hoja.paste(nueva, (688, k * 390))
    d.rectangle((0, k * 390, 120, k * 390 + 16), fill='black')
    d.text((3, k * 390 + 2), escena.split('/')[-1].rsplit('.', 1)[0], fill='yellow')
import os
os.makedirs(os.path.dirname(os.path.abspath(sys.argv[1])), exist_ok=True)
hoja.save(sys.argv[1], quality=85)
