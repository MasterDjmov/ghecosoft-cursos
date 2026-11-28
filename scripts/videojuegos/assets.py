"""Arma los archivos que trae la plataforma para los juegos (D126, R09 · La caja de herramientas): imágenes y sonidos
propios, dibujados y sintetizados acá (sin licencias de terceros). Se leen desde el juego como «assets/…».

    python3 scripts/videojuegos/assets.py

Después de cambiar la lista, sumar cada archivo nuevo a GAME_ASSETS en resources/js/runners/sdl.js.
"""
import math
import os
import struct
import wave

from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__)).rsplit('/', 2)[0]
OUT = os.path.join(ROOT, 'public/games/assets')

TEAL = (60, 200, 180, 255)       # el cuerpo de Latita (#3cc8b4)
DARK = (40, 140, 130, 255)       # el cañoncito (#288c82)
WHITE = (255, 255, 255, 255)     # el ojo
ANTENA = (230, 230, 240, 255)
BOLA = (255, 90, 90, 255)        # la bolita de la antena (#ff5a5a)
PATAS = (90, 90, 110, 255)       # las patas (#5a5a6e)


def rect(img, x0, y0, x1, y1, color):
    for y in range(y0, y1):
        for x in range(x0, x1):
            img.putpixel((x, y), color)


def latita():
    """Una hoja de 4 cuadros de 32 × 40, mirando a la derecha: quieta y tres pasos."""
    patas = [((9, 13), (19, 23)), ((5, 9), (21, 25)), ((10, 14), (17, 21)), ((13, 17), (23, 27))]
    hoja = Image.new('RGBA', (128, 40), (0, 0, 0, 0))
    for n, (izq, der) in enumerate(patas):
        cuadro = Image.new('RGBA', (32, 40), (0, 0, 0, 0))
        rect(cuadro, 15, 2, 17, 6, ANTENA)
        rect(cuadro, 14, 0, 18, 3, BOLA)
        rect(cuadro, 9, 6, 23, 14, TEAL)          # la cabeza
        rect(cuadro, 18, 8, 21, 11, WHITE)        # el ojo, del lado al que mira
        rect(cuadro, 6, 14, 26, 32, TEAL)         # el cuerpo
        rect(cuadro, 26, 19, 31, 24, DARK)        # el cañoncito
        rect(cuadro, izq[0], 32, izq[1], 40, PATAS)
        rect(cuadro, der[0], 32, der[1], 40, PATAS)
        hoja.paste(cuadro, (n * 32, 0))
    return hoja


def ficha():
    """Una ficha dorada de 20 × 20 con una cruz clara en el medio."""
    img = Image.new('RGBA', (20, 20), (0, 0, 0, 0))
    for y in range(20):
        for x in range(20):
            d = math.hypot(x - 9.5, y - 9.5)
            if d <= 9.5:
                img.putpixel((x, y), (200, 140, 20, 255) if d > 8 else (255, 200, 40, 255))
    rect(img, 9, 4, 11, 16, (255, 240, 160, 255))
    rect(img, 4, 9, 16, 11, (255, 240, 160, 255))
    return img


def guardar_wav(nombre, muestras, freq=22050):
    with wave.open(os.path.join(OUT, nombre), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(freq)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s)) * 12000)) for s in muestras))


def cuadrada(f, t):
    return 1.0 if math.sin(2 * math.pi * f * t) >= 0 else -1.0


def sonido_ficha(freq=22050):
    n = int(freq * 0.14)
    return [cuadrada(880 + 900 * i / n, i / freq) * (1 - i / n) for i in range(n)]


def musica(freq=22050):
    """Ocho compases cortos de una melodía alegre en onda cuadrada, con un bajo: se repite sin cortes."""
    notas = {'C4': 261.6, 'E4': 329.6, 'G4': 392.0, 'A4': 440.0, 'B4': 493.9, 'C5': 523.3, 'D5': 587.3, 'E5': 659.3,
             'F3': 174.6, 'G3': 196.0, 'C3': 130.8, 'A3': 220.0}
    melodia = ['E5', 'C5', 'G4', 'C5', 'D5', 'B4', 'G4', 'B4', 'C5', 'A4', 'E4', 'A4', 'B4', 'G4', 'D5', 'C5']
    bajo = ['C3', 'C3', 'G3', 'G3', 'A3', 'A3', 'G3', 'C3']
    paso = 0.25
    out = []
    for i, nota in enumerate(melodia * 2):
        b = notas[bajo[(i // 4) % len(bajo)]]
        n = int(freq * paso)
        for k in range(n):
            t = (i * n + k) / freq
            env = 1.0 if k < n * 0.8 else (n - k) / (n * 0.2)
            out.append(0.55 * cuadrada(notas[nota], t) * env + 0.35 * cuadrada(b, t))
    return out


if __name__ == '__main__':
    for carpeta in ('images', 'sounds', 'music'):
        os.makedirs(os.path.join(OUT, carpeta), exist_ok=True)
    latita().save(os.path.join(OUT, 'images/latita.png'))
    ficha().save(os.path.join(OUT, 'images/ficha.png'))
    guardar_wav('sounds/ficha.wav', sonido_ficha())
    guardar_wav('music/arcadia.wav', musica())
    print('ok', OUT)
