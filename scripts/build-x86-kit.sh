#!/usr/bin/env bash
# Arma el kit de fasm2 que va adentro del .zip «Para la compu» del curso de Ensamblador 32/64 (D139, fase 9):
#   public/toolchains/x86-kit/linux.zip    → fasm2/fasmg (el ELF x64), fasm2/include, fasm2/license.txt, grimorio/, plataforma/
#   public/toolchains/x86-kit/windows.zip  → fasm2/fasmg.exe (la consola), fasm2/include, fasm2/license.txt, grimorio/, plataforma/
#   public/toolchains/x86-kit/sdl2-windows.zip → SDL2.dll de 64 bits y su README, de la página oficial (licencia zlib): solo se
#                                              suma si el programa usa SDL2 (R04, «Junta las gemas»)
# El navegador baja uno de los dos y le suma el .asm del alumno (y sus archivos), los lanzadores y el LEEME
# (resources/js/runners/x86-zip.js). fasm2 = fasmg + el paquete de includes fasm2.inc, de Tomasz Grysztar (licencia BSD,
# license.txt se incluye). El grimorio y la capa de plataforma son los mismos que arma el emulador (armar-includes.mjs),
# para que lo que anda en el tablero arme igual en la compu con  fasm2 programa.asm programa .
# Las versiones tienen que ser las del material (con esas se validó el curso byte a byte: probar-material.mjs --fasm).
# Uso: scripts/build-x86-kit.sh   (una vez, o al cambiar el fasm2 del material)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/toolchains/x86-kit"
MATERIAL="${X86_MATERIAL:-$HOME/Programas/Cursos/FullCursos/28-Ensamblador-32-64}"
FASM2="$MATERIAL/herramientas/fasm2"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$OUT"

[[ -f "$FASM2/fasmg.x64" ]] || { echo "No está $FASM2/fasmg.x64 (fasm2 del material). Indicá otra carpeta con X86_MATERIAL=…" >&2; exit 1; }

# El grimorio y la plataforma, de las dos regiones (sin colisiones de nombre), como armar-includes.mjs.
GRIMORIO=("$MATERIAL"/1-x86-32-La-Forja/grimorio/*.inc "$MATERIAL"/2-x86-64-Supernova/grimorio/*.inc)
PLATAFORMA=("$MATERIAL"/1-x86-32-La-Forja/plataforma/*.inc "$MATERIAL"/2-x86-64-Supernova/plataforma/*.inc)

# Fecha fija: el mismo kit da el mismo .zip (deploy.sh sube public/toolchains solo si cambió).
stamp() { find "$1" -exec touch -h -d '2026-01-01 00:00:00' {} +; }
pack() { (cd "$1" && rm -f "$2" && find . -type f | LC_ALL=C sort | sed 's|^\./||' | zip -X -9 -q "$2" -@); }

build_os() { # $1 = linux|windows, $2 = binario (fasmg.x64|fasmg.exe), $3 = nombre destino (fasmg|fasmg.exe)
    local os="$1" src="$2" dst="$3" d="$WORK/$1"
    mkdir -p "$d/fasm2" "$d/grimorio" "$d/plataforma"
    cp -r "$FASM2/include/." "$d/fasm2/include/"
    cp "$FASM2/$src" "$d/fasm2/$dst"
    cp "$FASM2/license.txt" "$d/fasm2/license.txt"
    cp "${GRIMORIO[@]}" "$d/grimorio/"
    cp "${PLATAFORMA[@]}" "$d/plataforma/"
    chmod +x "$d/fasm2/$dst" 2>/dev/null || true
    stamp "$d"
    pack "$d" "$OUT/$os.zip"
}

build_os linux  fasmg.x64 fasmg
build_os windows fasmg.exe fasmg.exe

# SDL2 para Windows: el .zip oficial, comprobado con su sha256.
SDL2=2.32.10
SDL2_SHA=6cf9706eefd0a4a06dc764007934d428afaf029fabdd408a9e646048c91e18fb
curl -fsSL -o "$WORK/sdl2.zip" "https://github.com/libsdl-org/SDL/releases/download/release-$SDL2/SDL2-$SDL2-win32-x64.zip"
echo "$SDL2_SHA  $WORK/sdl2.zip" | sha256sum -c --quiet || { echo "El .zip de SDL2 no es el esperado." >&2; exit 1; }
mkdir -p "$WORK/sdl2"
unzip -q "$WORK/sdl2.zip" SDL2.dll README-SDL.txt -d "$WORK/sdl2"
stamp "$WORK/sdl2"
pack "$WORK/sdl2" "$OUT/sdl2-windows.zip"

RAW="$("$FASM2/fasmg.x64" 2>&1 || true)"
VER="$(printf '%s\n' "$RAW" | grep -oiE 'version [^[:space:]]+' | head -1 | awk '{print $2}')"
[[ -n "$VER" ]] || VER='?'
printf '{"fasmg":"%s","includes":"fasm2","sdl2":"%s"}\n' "$VER" "$SDL2" > "$OUT/versions.json"
ls -la "$OUT"
