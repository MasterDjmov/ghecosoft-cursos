#!/bin/sh
# Compila el juego con el SDL3 que viene en la carpeta sdl3/ y lo abre (Linux).
# Doble clic («Ejecutar en una terminal») o, en una terminal abierta en esta carpeta: ./jugar.sh
cd "$(dirname "$0")" || exit 1

# Sin terminal (doble clic) se abre una, así se ven los errores y lo que escribe el juego.
if [ ! -t 1 ] && [ -z "$ARCADIA_EN_TERMINAL" ]; then
    export ARCADIA_EN_TERMINAL=1
    for t in x-terminal-emulator gnome-terminal konsole xfce4-terminal xterm; do
        if command -v "$t" >/dev/null 2>&1; then
            case "$t" in
                gnome-terminal) exec "$t" -- sh ./jugar.sh "$@" ;;
                *) exec "$t" -e sh ./jugar.sh "$@" ;;
            esac
        fi
    done
fi

esperar() { printf '\nApretá Enter para cerrar. '; read -r _; }

if ! command -v gcc >/dev/null 2>&1; then
    echo "Falta el compilador de C (gcc). Instalalo con:  sudo apt install gcc"
    esperar; exit 1
fi

L=sdl3/lib
echo "Compilando…"
if ! gcc -std=c11 -Wall -Wextra *.c -o juego -Isdl3/include \
        "$L/libSDL3_image.so.0" "$L/libSDL3_ttf.so.0" "$L/libSDL3_mixer.so.0" "$L/libSDL3_net.so.0" "$L/libSDL3.so.0" \
        -lm -Wl,--disable-new-dtags,-rpath,'$ORIGIN/sdl3/lib'; then
    echo; echo "No compiló: arriba dice en qué línea está el error."
    esperar; exit 1
fi

echo "Abriendo el juego…"
./juego "$@"
codigo=$?
if [ "$codigo" -ne 0 ]; then
    echo; echo "El juego terminó con el código $codigo."
    [ -n "$ARCADIA_EN_TERMINAL" ] && esperar
fi
exit "$codigo"
