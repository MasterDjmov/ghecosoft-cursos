// «Para la compu» del curso de Ensamblador 32/64 (D139, fase 9): un .zip con el .asm del alumno (y sus archivos),
// fasm2 (fasmg + el paquete fasm2.inc, el kit de scripts/build-x86-kit.sh en /toolchains/x86-kit/), el grimorio y la
// capa de plataforma del curso, y un lanzador que arma el programa con  fasm2 programa.asm programa  y lo ejecuta.
// Se arma acá, en el navegador: el código del alumno no pasa por el servidor. Lo mismo que hace Videojuegos (sdl-zip.js).
// El lanzador se GENERA por descarga con los comandos concretos (bibliotecas y «; enlazar: gcc» incluidos), calcado de
// herramientas/verificar-parte.sh del material: así el batch de Windows queda lineal y sin parsear directivas.
import { crlf, newEntry, readZip, saveBlob, writeZip } from './zip.js';
import { sampleFiles } from './x86/muestras.js';

/** Lo que el archivo dice de sí mismo en los comentarios de arriba (igual que runners/x86/project.js). */
function directives(text) {
    const get = (name) => new RegExp(`^;\\s*${name}:[ \\t]*(.+?)\\s*$`, 'm').exec(text)?.[1] ?? null;
    const library = get('biblioteca');
    return { link: get('enlazar'), output: library ?? get('programa'), library: !!library };
}

/** El nombre de la carpeta: sin tildes, espacios ni símbolos (anda igual en Windows y en Linux). */
export function safeName(name) {
    const clean = String(name ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\.(asm|inc)$/i, '')
        .replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    return clean || 'programa';
}

/** El comando de enlace: «%o» = el objeto y «%e» = el resultado; si no aparecen, van al final (como verificar-parte.sh). */
function linkCommand(link, obj, out) {
    return /%o|%e/.test(link) ? link.replace(/%o/g, obj).replace(/%e/g, out) : `${link} ${obj} -o ${out}`;
}

/** El orden de armado: primero las bibliotecas y los programas auxiliares, después el principal (como buildProject). */
function plan(files, mainName, base, windows) {
    const asm = Object.entries(files).filter(([name]) => /\.asm$/i.test(name)).map(([name, text]) => ({ name, text, ...directives(text) }));
    const step = (a, out) => {
        if (a.link) return { file: a.name, obj: a.name.replace(/\.asm$/i, '.o'), out, link: linkCommand(a.link, a.name.replace(/\.asm$/i, '.o'), out) };
        return { file: a.name, out };
    };
    const steps = asm.filter((a) => a.output).sort((x, y) => Number(y.library) - Number(x.library)).map((a) => step(a, a.output));
    const main = asm.find((a) => a.name === mainName && !a.output) ?? asm.find((a) => !a.output);
    const bare = isBare(main?.text ?? '');
    const mainOut = bare ? `${base}.img` : windows ? `${base}.exe` : base;
    if (main) steps.push({ ...step(main, mainOut), main: true });
    return { steps, mainOut, bare };
}

/** Un disco que arranca solo (D139, fase 8): no es un programa de Linux ni de Windows, se prueba en QEMU. */
const isBare = (text) => /^\s*format\s+binary\b/im.test(text) && !/^[^;\n]*\bdb\b[^;\n]*'ELF'/im.test(text); // una cabecera ELF a mano es un programa de Linux
const QEMU_ARGS = (img) => `-drive file=${img},format=raw,if=floppy`;

/** ¿Usa SDL2? En Linux se enlaza con -lSDL2; en Windows se pide SDL2.DLL. */
const usesSdl2 = (files) => Object.values(files).some((text) => /-lSDL2\b|SDL2\.DLL/i.test(text));

const FASMG_LINUX = './fasm2/fasmg';
const FASMG_WIN = 'fasm2\\fasmg.exe';

/** El lanzador de Linux (armar.sh): arma cada archivo con fasmg y corre el principal; abre una terminal si hace falta. */
function armarSh({ steps, mainOut, bare }) {
    const needsGcc = steps.some((s) => s.link);
    const tool = steps.find((s) => s.link)?.link.split(/\s+/)[0] ?? 'gcc';
    const lines = [
        '#!/bin/sh',
        '# Arma tu programa con fasm2 (fasmg + el paquete fasm2.inc) y lo ejecuta (Linux).',
        '# Doble clic («Ejecutar en una terminal») o, en una terminal abierta acá: ./armar.sh',
        'cd "$(dirname "$0")" || exit 1',
        '',
        'if [ ! -t 1 ] && [ -z "$NOVA_EN_TERMINAL" ]; then',
        '    export NOVA_EN_TERMINAL=1',
        '    for t in x-terminal-emulator gnome-terminal konsole xfce4-terminal xterm; do',
        '        if command -v "$t" >/dev/null 2>&1; then',
        '            case "$t" in',
        '                gnome-terminal) exec "$t" -- sh ./armar.sh "$@" ;;',
        '                *) exec "$t" -e sh ./armar.sh "$@" ;;',
        '            esac',
        '        fi',
        '    done',
        'fi',
        '',
        'esperar() { printf "\\nApretá Enter para cerrar. "; read -r _; }',
        'export INCLUDE="fasm2/include"',
        `FASM="${FASMG_LINUX}"`,
        'chmod +x "$FASM" 2>/dev/null',
    ];
    if (needsGcc) {
        lines.push(
            `if ! command -v ${tool} >/dev/null 2>&1; then`,
            `    echo "Falta ${tool} (el compilador de C). En el curso de C está cómo instalarlo; en Ubuntu/Debian: sudo apt install gcc"`,
            '    esperar; exit 1',
            'fi',
        );
    }
    if (steps.some((s) => /-lSDL2\b/.test(s.link ?? ''))) {
        lines.push(
            'if ! command -v sdl2-config >/dev/null 2>&1; then',
            '    echo "Falta SDL2 (la biblioteca de los juegos). En Ubuntu/Debian: sudo apt install libsdl2-dev"',
            '    esperar; exit 1',
            'fi',
        );
    }
    lines.push('echo "Armando con fasm2…"');
    for (const s of steps) {
        const target = s.link ? s.obj : s.out;
        lines.push(`echo "  ${s.file} → ${s.out}"`);
        lines.push(`"$FASM" -e100 "-iInclude 'fasm2.inc'" "${s.file}" "${target}" || { echo; echo "No armó ${s.file}: arriba dice en qué línea está el error."; esperar; exit 1; }`);
        if (s.link) lines.push(`${s.link} || { echo; echo "No enlazó ${s.file}."; esperar; exit 1; }`);
    }
    if (bare) {
        lines.push(
            'if ! command -v qemu-system-x86_64 >/dev/null 2>&1; then',
            '    echo "El disco está listo, pero falta QEMU (la PC de prueba adentro de una ventana). En Ubuntu/Debian: sudo apt install qemu-system-x86"',
            '    esperar; exit 1',
            'fi',
        );
    }
    lines.push(
        ...(bare
            ? [`echo; echo "Listo. Arrancando una PC con ${mainOut} (cerrá su ventana para apagarla):"; echo`, `qemu-system-x86_64 ${QEMU_ARGS(mainOut)} "$@"`]
            : [`chmod +x "${mainOut}" 2>/dev/null`, `echo; echo "Listo. Ejecutando ${mainOut}:"; echo`, `./"${mainOut}" "$@"`]),
        'codigo=$?',
        'echo',
        'if [ "$codigo" -ne 0 ]; then echo "El programa terminó con el código $codigo."; fi',
        '[ -n "$NOVA_EN_TERMINAL" ] && esperar',
        'exit "$codigo"',
        '',
    );
    return lines.join('\n');
}

/** El lanzador de Windows (Armar.bat): lo mismo con fasmg.exe; el .exe queda en la carpeta. */
function armarBat({ steps, mainOut, bare }) {
    const needsGcc = steps.some((s) => s.link);
    const tool = steps.find((s) => s.link)?.link.split(/\s+/)[0] ?? 'gcc';
    const lines = [
        '@echo off',
        'rem Arma tu programa con fasm2 (fasmg + el paquete fasm2.inc) y lo ejecuta (Windows).',
        'rem Doble clic en Armar.bat.',
        'cd /d "%~dp0"',
        'set INCLUDE=fasm2\\include',
    ];
    if (needsGcc) {
        lines.push(
            `where ${tool} >nul 2>nul`,
            'if errorlevel 1 (',
            `    echo Falta ${tool} ^(el compilador de C^). En el curso de C esta como instalarlo ^(MSYS2 UCRT64^).`,
            '    pause & exit /b 1',
            ')',
        );
    }
    lines.push('echo Armando con fasm2...');
    for (const s of steps) {
        const target = s.link ? s.obj : s.out;
        lines.push(`echo   ${s.file} -^> ${s.out}`);
        lines.push(`${FASMG_WIN} -e100 -iInclude('fasm2.inc') "${s.file}" "${target}"`);
        lines.push(`if errorlevel 1 ( echo. & echo No armo ${s.file}: arriba dice en que linea esta el error. & pause & exit /b 1 )`);
        if (s.link) {
            lines.push(s.link);
            lines.push(`if errorlevel 1 ( echo. & echo No enlazo ${s.file}. & pause & exit /b 1 )`);
        }
    }
    if (bare) {
        lines.push(
            'set "QEMU=qemu-system-x86_64.exe"',
            'where qemu-system-x86_64.exe >nul 2>nul',
            'if errorlevel 1 set "QEMU=%ProgramFiles%\\qemu\\qemu-system-x86_64.exe"',
            'if not "%QEMU%"=="qemu-system-x86_64.exe" if not exist "%QEMU%" (',
            '    echo El disco esta listo, pero falta QEMU, la PC de prueba adentro de una ventana. Bajalo de https://qemu.weilnetz.de/w64/',
            '    pause & exit /b 1',
            ')',
        );
    }
    lines.push(
        'echo.',
        ...(bare
            ? [`echo Listo. Arrancando una PC con ${mainOut}. Cerra su ventana para apagarla.`, 'echo.', `"%QEMU%" ${QEMU_ARGS(mainOut)} %*`]
            : [`echo Listo. Ejecutando ${mainOut}:`, 'echo.', `"${mainOut}" %*`]),
        'echo.',
        'pause',
        '',
    );
    return lines.join('\r\n');
}

/**
 * Arma el .zip para `os` ('windows' | 'linux'). `files`: { 'main.asm': código, 'libnova.asm': …, 'util.c': … }.
 * `main`: el archivo del editor (el programa principal). Devuelve { blob, fileName }.
 */
export async function buildX86Zip({ files, main = 'main.asm', title, os, kitUrl = '/toolchains/x86-kit' }) {
    const response = await fetch(`${kitUrl}/${os}.zip`);
    if (!response.ok) throw new Error('No se pudo bajar el kit de fasm2. Probá de nuevo en un rato.');
    const kit = readZip(await response.arrayBuffer());

    const windows = os === 'windows';
    const sdl2 = usesSdl2(files);
    if (sdl2 && windows) {
        const dll = await fetch(`${kitUrl}/sdl2-windows.zip`);
        if (!dll.ok) throw new Error('No se pudo bajar SDL2.dll. Probá de nuevo en un rato.');
        kit.push(...readZip(await dll.arrayBuffer()));
    }
    const folder = safeName(title || main);
    const build = plan(files, main, folder, windows);
    // La carpeta «muestras/» del tablero (los archivos que abre el Visor), solo si el programa la usa.
    const samples = Object.values(files).some((source) => /muestras[/\\]/.test(source)) ? Object.entries(sampleFiles()) : [];
    const leeme = buildLeeme({ files, main, folder, windows, build, samples: samples.length > 0, sdl2 });
    const text = (value) => (windows ? crlf(value) : value);

    const added = await Promise.all([
        ...Object.entries(files).map(([name, source]) => newEntry(`${folder}/${name}`, text(source))),
        ...samples.map(([name, bytes]) => newEntry(`${folder}/${name}`, bytes)),
        newEntry(`${folder}/LEEME.txt`, text(leeme)),
        windows
            ? newEntry(`${folder}/Armar.bat`, armarBat(build))
            : newEntry(`${folder}/armar.sh`, armarSh(build), { executable: true }),
    ]);
    const kitEntries = kit.map((entry) => ({ ...entry, name: `${folder}/${entry.name}` }));
    return { blob: writeZip([...added, ...kitEntries]), fileName: `${folder}-${os}.zip` };
}

function buildLeeme({ files, main, folder, windows, build, samples, sdl2 }) {
    const others = Object.keys(files).filter((n) => n !== main);
    const needsGcc = build.steps.some((s) => s.link);
    return [
        `${folder}`,
        '='.repeat(folder.length),
        '',
        'Tu programa de Nova, para armarlo en tu compu con fasm2 de verdad.',
        'Es el mismo código que corriste en la página (el tablero de Nova).',
        '',
        'Qué trae esta carpeta',
        `- ${main}: tu programa (podés cambiarlo con tu editor de siempre).`,
        ...(others.length ? [`- ${others.join(', ')}: los otros archivos del proyecto.`] : []),
        '- fasm2/: fasmg y el paquete de macros fasm2.inc, así no tenés que bajar nada (licencia en fasm2/license.txt).',
        '- grimorio/ y plataforma/: las rutinas y la capa del curso (lo que incluís con include \'grimorio/…\').',
        ...(samples ? ['- muestras/: los archivos que tu programa abre para leerlos (los mismos del tablero).'] : []),
        ...(sdl2 && windows ? ['- SDL2.dll: la biblioteca de los juegos (libsdl.org). Tiene que quedar siempre al lado del .exe; si le pasás el juego a alguien, van los dos juntos.'] : []),
        `- ${windows ? 'Armar.bat' : 'armar.sh'}: arma el programa y lo ejecuta.`,
        '',
        'Cómo se arma',
        '1. Descomprimí el .zip (botón derecho → Extraer todo). Desde adentro del .zip no anda.',
        windows
            ? '2. Doble clic en Armar.bat.'
            : '2. Abrí una terminal en esta carpeta y escribí  ./armar.sh\n   (o doble clic en armar.sh → «Ejecutar en una terminal»).',
        '3. Si cambiás el código, volvé a hacer el paso 2: arma de nuevo y lo ejecuta.',
        '',
        'A mano (lo que hace el lanzador)',
        ...build.steps.flatMap((s) => {
            const fasm = windows ? 'fasm2\\fasmg.exe -e100 -iInclude(\'fasm2.inc\')' : './fasm2/fasmg -e100 -iInclude \'fasm2.inc\'';
            const target = s.link ? s.obj : s.out;
            return s.link ? [`   ${fasm} ${s.file} ${target}`, `   ${s.link}`] : [`   ${fasm} ${s.file} ${s.out}`];
        }),
        `   ${build.bare ? `qemu-system-x86_64 ${QEMU_ARGS(build.mainOut)}` : windows ? build.mainOut : `./${build.mainOut}`}`,
        '',
        ...(needsGcc
            ? [
                  'Hace falta el compilador de C (gcc)',
                  windows
                      ? '- Windows: MSYS2 (UCRT64) o Code::Blocks (mingw-setup). En MSYS2 UCRT64: pacman -S mingw-w64-ucrt-x86_64-gcc'
                      : '- Linux: sudo apt install gcc',
                  '',
              ]
            : []),
        ...(sdl2 && !windows
            ? ['Hace falta SDL2 (la biblioteca de los juegos)', '- Ubuntu, Debian y Mint: sudo apt install libsdl2-dev', '- Fedora: sudo dnf install SDL2-devel', '- Para comprobar: sdl2-config --version', '']
            : []),
        ...(build.bare
            ? [
                  'Hace falta QEMU (una PC de prueba adentro de una ventana)',
                  windows
                      ? '- Bajá el instalador de 64 bits de https://qemu.weilnetz.de/w64/ (es el que recomienda qemu.org) y dejá la carpeta que propone.'
                      : '- Ubuntu, Debian y Mint: sudo apt install qemu-system-x86\n- Fedora: sudo dnf install qemu-system-x86',
                  '- Para comprobar: qemu-system-x86_64 --version',
                  '',
                  `Importante: ${build.mainOut} no es un programa de Linux ni de Windows: es un disco entero, que arranca una PC.`,
                  'Probalo siempre en QEMU. Grabarlo en un pendrive borra todo lo que tenga: no hace falta para el curso.',
              ]
            : [
                  'Importante: un programa «format ELF…» es de Linux y uno «format PE…» es de Windows.',
                  'Si bajaste el de la computadora equivocada, el programa se arma pero no abre: bajá el del otro sistema.',
              ]),
        '',
        'fasm2 (flat assembler g) es de Tomasz Grysztar, licencia BSD (fasm2/license.txt).',
    ].join('\n');
}

/** Arma el .zip y lo baja. */
export async function downloadX86Zip(options) {
    const { blob, fileName } = await buildX86Zip(options);
    saveBlob(blob, fileName);
    return fileName;
}
