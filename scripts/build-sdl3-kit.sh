#!/usr/bin/env bash
# Arma el kit de SDL3 que va adentro del .zip «Bajar para la compu» de los juegos (D126, fase 6):
#   public/toolchains/sdl3-kit/windows.zip  → sdl3/ con include/, lib/ (las .dll.a) y bin/ (las .dll), x86_64 (mingw)
#   public/toolchains/sdl3-kit/linux.zip    → sdl3/ con include/ y lib/ (las .so con su soname), x86_64
# El navegador baja uno de los dos y le suma el juego, sus archivos y los lanzadores (resources/js/runners/sdl-zip.js).
# Windows: los «devel mingw» oficiales de libsdl-org (se bajan una vez a ~/.cache/sdl3-kit).
# Linux: las bibliotecas armadas de FullCursos (external/SDL3, solo se leen); piden glibc 2.38 (Ubuntu 24.04 o más nuevo).
# Las versiones tienen que ser las de FullCursos (con esas se probó que el curso compila igual en la web y en la compu).
# Uso: scripts/build-sdl3-kit.sh   (una vez, o al cambiar las versiones de acá abajo)
set -euo pipefail

SDL=3.4.20; IMAGE=3.4.8; TTF=3.2.2; MIXER=3.2.4; NET=3.2.0

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/public/toolchains/sdl3-kit"
CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/sdl3-kit"
LINUX_SRC="${SDL3_LINUX:-/home/djmov/Programas/Cursos/FullCursos/external/SDL3}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$OUT" "$CACHE"

# Fecha fija: el mismo kit da el mismo .zip (deploy.sh sube public/toolchains solo si cambió).
stamp() { find "$1" -exec touch -h -d '2026-01-01 00:00:00' {} +; }
pack() { (cd "$1" && rm -f "$2" && find sdl3 -type f | LC_ALL=C sort | zip -X -9 -q "$2" -@); }

# --- Windows ---
W="$WORK/windows/sdl3"
mkdir -p "$W/include" "$W/lib" "$W/bin"
for pair in "SDL:SDL3:$SDL" "SDL_image:SDL3_image:$IMAGE" "SDL_ttf:SDL3_ttf:$TTF" "SDL_mixer:SDL3_mixer:$MIXER" "SDL_net:SDL3_net:$NET"; do
    IFS=: read -r repo name version <<< "$pair"
    file="$name-devel-$version-mingw.tar.gz"
    if [[ ! -f "$CACHE/$file" ]]; then
        echo "→ Bajando $file"
        curl -fsSL -o "$CACHE/$file.part" "https://github.com/libsdl-org/$repo/releases/download/release-$version/$file"
        mv "$CACHE/$file.part" "$CACHE/$file"
    fi
    tar xzf "$CACHE/$file" -C "$WORK"
    arch="$WORK/$name-$version/x86_64-w64-mingw32"
    cp -r "$arch/include/." "$W/include/"
    cp "$arch"/lib/*.dll.a "$W/lib/"
    cp "$arch"/bin/*.dll "$W/bin/"
    for license in LICENSE.txt COPYING.txt; do
        [[ -f "$WORK/$name-$version/$license" ]] && cp "$WORK/$name-$version/$license" "$W/LICENCIA-$name.txt"
    done
done
stamp "$WORK/windows"
pack "$WORK/windows" "$OUT/windows.zip"

# --- Linux ---
if [[ ! -f "$LINUX_SRC/lib/libSDL3.so.0" ]]; then
    echo "No está $LINUX_SRC/lib/libSDL3.so.0 (las bibliotecas de FullCursos). Indicá otra carpeta con SDL3_LINUX=…" >&2
    exit 1
fi
L="$WORK/linux/sdl3"
mkdir -p "$L/include" "$L/lib"
cp -r "$LINUX_SRC/include/." "$L/include/"
# Una sola copia de cada biblioteca, con el nombre que se busca al abrir el juego (su soname).
for lib in "$LINUX_SRC"/lib/*.so*; do
    soname=$(readelf -d "$lib" 2>/dev/null | sed -n 's/.*(SONAME).*\[\(.*\)\]/\1/p')
    [[ -n "$soname" && ! -e "$L/lib/$soname" ]] && cp -L "$lib" "$L/lib/$soname"
done
grep -q "define SDL_MICRO_VERSION   ${SDL##*.}$" "$L/include/SDL3/SDL_version.h" \
    || { echo "SDL3 de Linux no es la $SDL: revisá las versiones." >&2; exit 1; }
for license in "$W"/LICENCIA-*.txt; do cp "$license" "$L/"; done
stamp "$WORK/linux"
pack "$WORK/linux" "$OUT/linux.zip"

printf '{"sdl":"%s","image":"%s","ttf":"%s","mixer":"%s","net":"%s"}\n' "$SDL" "$IMAGE" "$TTF" "$MIXER" "$NET" > "$OUT/versions.json"
ls -la "$OUT"
