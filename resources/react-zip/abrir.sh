#!/bin/sh
# Abre tu app de React en el navegador (Linux).
# Doble clic («Ejecutar en una terminal») o, en una terminal abierta en esta carpeta: ./abrir.sh
# La primera vez instala lo que hace falta (npm install, con internet); después abre Vite (npm run abrir).
cd "$(dirname "$0")" || exit 1

# Sin terminal (doble clic) se abre una, así se ve lo que pasa y se puede cerrar con Ctrl+C.
if [ ! -t 1 ] && [ -z "$PRISMALIA_EN_TERMINAL" ]; then
    export PRISMALIA_EN_TERMINAL=1
    for t in x-terminal-emulator gnome-terminal konsole xfce4-terminal xterm; do
        if command -v "$t" >/dev/null 2>&1; then
            case "$t" in
                gnome-terminal) exec "$t" -- sh ./abrir.sh "$@" ;;
                *) exec "$t" -e sh ./abrir.sh "$@" ;;
            esac
        fi
    done
fi

esperar() { printf '\nApretá Enter para cerrar. '; read -r _; }

# Node instalado con nvm: un doble clic no lee el .bashrc, así que se carga acá.
if ! command -v node >/dev/null 2>&1 && [ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then
    . "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
fi

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
    echo "Falta Node.js. Instalalo con nvm (la versión LTS):"
    echo "  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash"
    echo "  (cerrá y abrí la terminal)"
    echo "  nvm install --lts"
    esperar; exit 1
fi

mayor=$(node -p 'process.versions.node.split(".")[0]')
if [ "$mayor" -lt 22 ]; then
    echo "Tu Node.js es muy viejo (versión $mayor): hace falta la 22 o una más nueva."
    echo "Con nvm:  nvm install --lts"
    esperar; exit 1
fi

if [ ! -d node_modules ]; then
    echo "Instalando React, Vite y lo demás (la primera vez tarda un par de minutos y necesita internet)…"
    if ! npm install; then
        echo; echo "No se pudo instalar: revisá la conexión a internet y volvé a abrir abrir.sh."
        esperar; exit 1
    fi
fi

echo; echo "Abriendo… (para cerrarlo, Ctrl+C)"
npm run abrir
[ -n "$PRISMALIA_EN_TERMINAL" ] && esperar
exit 0
