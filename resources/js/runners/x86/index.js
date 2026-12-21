// Ensamblador x86 de 32/64 bits en el navegador (D139): ensamblar con nuestro fasm, correr en el Linux o en el
// Windows de mentira y armar el informe de una micro-misión. Nada sale del navegador: es un intérprete propio.

import { assemble, AsmError } from './assembler.js';
import { LinuxProcess, Folder } from './linux.js';
import { WindowsProcess } from './windows.js';
import { REG32, REG16, REG8, FLAG_BITS } from './cpu.js';
import { REG64 } from './cpu64.js';
import { INCLUDES } from './includes.js';
import { sampleFiles } from './muestras.js';
import { buildProject } from './project.js';
import { LinkError } from './linker.js';
import { objectFor } from './c-objetos.js';
import { desktopOf } from './desktop.js';
import { BarePC } from './pc.js';
import { UefiPC } from './uefi.js';
import { deadlockReason } from './processes.js';

export { assemble, AsmError, LinuxProcess, WindowsProcess, Folder };

export const LIMIT = 20_000_000;
/** Un bucle que escribe sin parar (el contador en RCX, por ejemplo) se corta antes de llenar la memoria. */
export const MAX_OUTPUT = 400_000;
export const STATE_HEADER = '── Estado ──';

// La criatura del bestiario que nace de cada error (docs/historias/ensamblador-32-64.md).
const CREATURES = {
    illegal: 'slime', syntax: 'slime', expr: 'slime', 'invalid-operand': 'slime', 'invalid-arg': 'slime', 'missing-end': 'slime', include: 'slime',
    sizes: 'goblin', 'no-size': 'goblin', 'invalid-size': 'goblin', value: 'goblin', 'invalid-address': 'goblin',
    undefined: 'skeleton', redefined: 'skeleton', 'invalid-name': 'skeleton',
    range: 'orc', value64: 'goblin', only32: 'slime', push32: 'goblin', jump64: 'goblin', movsxd: 'goblin', 'high-rex': 'slime', reg64: 'goblin', passes: 'ogre', 'not-comparable': 'ogre', format: 'slime',
    'struct-args': 'goblin', 'struct-long': 'goblin', pe: 'slime',
};

const SPANISH = {
    illegal: 'fasm no reconoce esa orden (¿está bien escrita? ¿es de otro procesador?)',
    syntax: 'Hay algo mal escrito en el renglón (una coma, comillas o corchetes que faltan)',
    expr: 'La cuenta no se entiende: revisá los operadores y los paréntesis',
    'invalid-operand': 'Esa combinación de operandos no existe (por ejemplo, de memoria a memoria)',
    'invalid-arg': 'El valor no sirve ahí (¿falta un número o sobra un registro?)',
    'not-comparable': 'Ese if lo resuelve fasm al ensamblar, y ahí un registro todavía no vale nada: para preguntar por un registro cuando el programa corre van cmp y un salto',
    'missing-end': 'Un bloque quedó abierto: falta su «end macro», «end if», «end repeat» o «endp»',
    include: 'No se encontró el archivo del include',
    sizes: 'Los dos operandos tienen que ser del mismo tamaño (no se puede mezclar AL con EBX, ni un dato dd con RAX)',
    'no-size': 'No se sabe el tamaño: agregá byte, word, dword (o qword, en 64 bits) antes del corchete',
    'invalid-size': 'Esa orden no acepta ese tamaño',
    value: 'El número no entra en ese lugar (un byte llega a 255, un word a 65535)',
    value64: 'Un número escrito adentro de una orden es de 32 bits como mucho, y la CPU lo estira con signo: este no entra. Cargalo antes en un registro (mov rdx, número es la única que acepta los 64 bits) y hacé la cuenta con ese registro',
    only32: 'Esa orden ya no existe en 64 bits (pushad, popad, pushfd, jcxz, daa…): los registros se guardan uno por uno, y las banderas, con pushfq',
    push32: 'En 64 bits la pila va de a 8 bytes: se apila el registro entero (push rax, no push eax)',
    jump64: 'En 64 bits se salta y se llama a direcciones de 8 bytes: usá el registro entero (call rax) o un qword',
    movsxd: 'Un dword ya entra solo: sin signo, mov eax, [x] (deja en cero la mitad de arriba de RAX); con signo, movsxd rax, dword [x]',
    'high-rex': 'AH, BH, CH y DH no se pueden juntar en una orden con los registros nuevos (SIL, DIL, R8 a R15…) ni con los de 64 bits: pasá ese byte por AL',
    reg64: 'Ese registro es de 64 bits y este programa es de 32: los de 64 piden format ELF64 o format PE64',
    'invalid-address': 'Esa dirección no se puede armar: entre corchetes va base + índice*1, 2, 4 u 8 + desplazamiento',
    undefined: 'Ese nombre no está definido (¿error de tipeo? ¿falta declararlo?)',
    redefined: 'Ese nombre ya está usado: dos etiquetas no pueden llamarse igual',
    'invalid-name': 'Ese nombre no se puede usar (¿es un registro o empieza con un número?)',
    range: 'El salto queda demasiado lejos para un salto corto (llega a 127 bytes)',
    passes: 'fasm no logra acomodar el programa (dos etiquetas que dependen una de otra)',
    format: 'Ese formato todavía no corre en el tablero',
    'struct-args': 'Esa estructura tiene menos campos que los datos que le diste',
    'struct-long': 'Ese texto no entra en el campo de la estructura',
};

// Los errores de los registros anchos y de los números con coma (D139, fase 7).
const BYTES = { 4: ['dword', 'un float'], 8: ['qword', 'un double'], 16: ['dqword', 'los 16 de un XMM'], 32: ['yword', 'los 32 de un YMM'] };
const SIMD = {
    simd: (d) => `Esta orden mueve ${d.size} bytes${BYTES[d.size] ? ` (${BYTES[d.size][1]})` : ''} y tu etiqueta es de datos más chicos: escribí ${BYTES[d.size]?.[0] ?? 'el tamaño'} antes del corchete`,
    'xmm-ymm': () => 'Hay registros de anchos distintos: en una misma orden van todos XMM (16 bytes) o todos YMM (32)',
    movd: (d) => `${d.word} lleva ${d.word.endsWith('q') ? '64 bits: un registro como RAX (con EAX va movd)' : '32 bits: un registro como EAX (con RAX va movq)'}`,
    x87: () => 'El x87 guarda números de 4 bytes (dword, un float), de 8 (qword, un double) o de 10 (tword): poné uno de esos',
    simd32: (d) => `«${d.word}» está en la CPU, pero en este curso los registros XMM se usan en 64 bits: poné format ELF64 o format PE64`,
};

// Lo que dice gcc al enlazar (D139, fase 6), en criollo: casi siempre, el Liche de las Importaciones.
const LINK = {
    undefined: (i) => (i.lost
        ? `El Liche de las Importaciones: «${i.symbol}» está en ${i.lost}, pero gcc mira los archivos en orden y esa biblioteca pasó antes que el objeto que la necesita. Las -l van al final.`
        : `El Liche de las Importaciones: tu programa pide «${i.symbol}» y nadie lo ofrece. ¿Está bien escrito? Si es tuyo, ¿le falta su «public» en el otro archivo? Si es de una biblioteca, ¿falta enlazarla con -l?`),
    multiple: (i) => `Dos archivos ofrecen «${i.symbol}» (${i.other} y ${i.file}): el enlazador no sabe cuál usar.`,
    'no-main': (i) => `Falta «main»: ${i.windows ? 'el arranque de mingw' : 'el arranque de la libc'} la busca para empezar. ¿Está la etiqueta main: y su «public main»?`,
    'not-pic': (i) => (i.shared
        ? `Una biblioteca se carga en cualquier dirección, y ${i.symbol ? `el uso de «${i.symbol}»` : 'ese dato'} quedó clavado en una fija. Con lea registro, [dato] sale relativo a RIP${i.kind === 'pc32' ? '; y una función de afuera se llama por la PLT: call PLT nombre, o directo desde un programa' : ' (mov registro, dato no sirve acá)'}.`
        : `gcc arma por defecto un programa que se puede cargar en cualquier lado (PIE) y ${i.symbol ? `«${i.symbol}»` : 'un dato'} quedó con una dirección fija: agregá -no-pie al enlazar.`),
    truncated: () => 'La distancia no entra en 32 bits: los archivos quedaron demasiado lejos uno de otro.',
    'object-kind': (i) => `${i.file} es un objeto de ${i.kind === 'elf' ? 'Linux (ELF)' : 'Windows (COFF)'} y lo estás enlazando para el otro sistema: en Linux va format ELF64; en Windows, format MS64 COFF.`,
    'object-format': () => 'El enlazador no reconoce ese archivo como un objeto.',
    reloc: () => 'El enlazador no sabe resolver esa referencia.',
    tool: (i) => `«${i.tool}» no es un enlazador que esté en el tablero: en Linux, gcc; en Windows, x86_64-w64-mingw32-gcc.`,
    'no-file': (i) => `gcc no encuentra ${i.file}: ¿está bien escrito el nombre? Mirá los archivos del proyecto.`,
    'no-lib': (i) => `gcc no encuentra la biblioteca -l${i.lib}: busca lib${i.lib}.so. ¿Está escrito el -L. (buscá también en esta carpeta)?`,
    'not-object': () => 'El renglón «; enlazar:» pide un objeto, y este format arma un programa entero: sacá «executable» (format ELF64, o format MS64 COFF en Windows) o sacá el renglón.',
    'only-object': (i) => `Esto es un objeto: una pieza que todavía no se puede ejecutar. Arriba de todo va el renglón que lo enlaza: ${i.coff ? '; enlazar: x86_64-w64-mingw32-gcc' : '; enlazar: gcc -no-pie'}`,
    'only-library': () => 'Esto es una biblioteca: sola no arranca, hace falta un programa que la use.',
};
const LINK_CREATURE = { undefined: 'lich', multiple: 'skeleton', 'no-main': 'lich', 'not-pic': 'goblin', 'no-lib': 'lich', 'no-file': 'lich' };

/** «; enlazar: …» en otro renglón del archivo, para marcarlo cuando el error es del comando. */
const linkLine = (text) => 1 + (text ?? '').split('\n').findIndex((l) => /^;\s*enlazar:/.test(l)) || null;

function describeLink(e, main, text) {
    const loc = e.info?.loc ?? null;
    const here = !e.project || e.project === main;
    const line = here ? (loc ? (loc.file === main ? loc.line : null) : linkLine(text)) : null;
    const say = LINK[e.code];
    return { line, message: say ? say(e.info ?? {}) : e.message, raw: loc?.text ?? '', real: /^(not-object|only|tool)/.test(e.code) ? '' : e.message, tool: /^(no-|not-o|only|tool)/.test(e.code) && e.code !== 'no-main' ? 'gcc' : 'ld', creature: LINK_CREATURE[e.code] ?? 'slime', code: e.code, file: here ? null : e.project };
}

/** El error del ensamblador explicado, con la criatura y el mensaje real de fasm. */
export function describeError(e, main = 'main.asm', text = '') {
    if (e instanceof LinkError) return describeLink(e, main, text);
    if (!(e instanceof AsmError)) return { line: null, message: String(e.message ?? e), raw: '', real: '', creature: 'ogre' };
    const loc = e.loc ?? {};
    const inMain = !loc.file || loc.file === main;
    const line = inMain ? loc.line : null;
    const raw = loc.text ?? '';
    if (raw.includes('___')) return { line, message: 'Todavía hay un ___ para completar en esta línea.', raw, real: '', creature: 'slime', code: e.code };
    let message = SPANISH[e.code] ?? e.message;
    if (e.code === 'undefined' && e.detail?.symbol) message = `«${e.detail.symbol}» no está definido (¿error de tipeo? ¿falta declararlo?)`;
    if (e.code === 'undefined' && e.detail?.symbol && /^\s*format\s+(ELF64|MS64\s+COFF)\s*(;.*)?$/im.test(text)) message = `«${e.detail.symbol}» no está definido. Si está en una biblioteca o en otro archivo, le falta su extrn (extrn ${e.detail.symbol}); si es tuyo, ¿hay un error de tipeo?`;
    if (e.code === 'undefined' && /^frame\?/.test(e.detail?.symbol ?? '')) {
        // fasm no sabe que falta cerrar: se queja del tamaño que la macro iba a calcular en el endf.
        return { line, message: 'Este «frame» quedó abierto: falta su «endf», donde fasm calcula cuánto lugar reservar', raw, real: "Error: symbol ':size' is undefined or out of scope.", creature: 'slime', code: 'missing-end', file: inMain ? null : loc.file };
    }
    if (e.code === 'format' && e.detail?.why === 'dll32') message = 'Las DLL del tablero son de 64 bits: format PE64 GUI 5.0 DLL';
    if (e.code === 'pe' && e.detail?.why === 'object-attr') message = `En un objeto, «${e.detail.word}» no va en la section: se puede leer siempre, y solo se dice executable, writeable o align`;
    if (e.code === 'pe' && e.detail?.why === 'pe-later') message = 'Esa sección (los recursos de un .exe) no se arma en el tablero: probala en la compu';
    if (e.detail?.why === 'not-object') message = `«${e.detail.word}» es de los archivos objeto: hace falta format ELF64 (sin executable) en Linux o format MS64 COFF en Windows`;
    if (e.detail?.why && Object.hasOwn(SIMD, e.detail.why)) message = SIMD[e.detail.why](e.detail);
    if (e.code === 'illegal' && e.detail?.why === 'use16') message = 'El tablero corre código de 32 y de 64 bits: poné use32 o use64 (o un format: ELF executable, ELF64 executable, PE o PE64) antes de las órdenes';
    return { line, message, raw, real: `Error: ${e.message}`, creature: CREATURES[e.code] ?? 'slime', code: e.code, file: inMain ? null : loc.file };
}

/** Los archivos que el alumno puede incluir (el grimorio y la plataforma del curso, armados por dentro). */
export function includeFile(path) {
    const p = path.replace(/\\/g, '/').replace(/^(\.\.\/)+/, '').replace(/^\.\//, '');
    return INCLUDES[p] ?? null;
}

/**
 * Lo que trae la micro-misión (D139, fase 6): el estado esperado solo o, si el proyecto tiene varios archivos, el JSON
 * de App\Support\X86Project: { state, files: { 'saludar.c': … }, main: 'funciones.asm' }.
 */
export function missionOf(checks) {
    const text = String(checks ?? '');
    if (!text.trimStart().startsWith('{')) return { state: text, files: {}, main: 'main.asm' };
    const m = JSON.parse(text);
    return { state: m.state ?? '', files: m.files ?? {}, main: m.main ?? 'main.asm' };
}

/** Arma el programa del alumno con los includes del curso y los otros archivos del proyecto (si hay). */
export function build(code, { files = {}, main = 'main.asm' } = {}) {
    const program = buildProject(code, { name: main, files, include: (f) => includeFile(f) ?? files[f] ?? null, cObject: (f, windows) => (f in files ? objectFor(files[f], windows) : null) });
    program.init = isInit(code); // «; arrancar: /init» (fase 8): lo primero que corre en un Linux
    return program;
}

/** «; arrancar: /init» en un renglón: el programa es el /init de un Linux sin nada más. fasm lo lee como un comentario. */
export const isInit = (text) => /^;\s*arrancar:\s*\/init\b/m.test(text ?? '');

const isWindows = (program) => /^pe/.test(program?.format ?? '');

/**
 * El proceso para un programa ya armado: Linux para un ELF, Windows para un .exe.
 * @throws {Error} con el motivo en español si el sistema no lo acepta (loadMessage)
 */
export function createProcess(program, opts = {}) {
    const windows = isWindows(program);
    const fin = program.symbols.find((s) => s.name === 'fin');
    if (program.format === 'binary' && program.bits === 16) { // sin sistema (fase 8): lo que se armó se graba en el disco de una PC recién encendida
        const pc = new BarePC(program, { ...opts, stdin: opts.stdin ?? '' });
        pc.base = 0x7c00 - (program.org ?? 0x7c00);
        if (fin) pc.snapAt = fin.addr + pc.base;
        return pc;
    }
    if (isWindows(program) && program.image[program.image[0x3c] + 0x5c] === 10) { // «format PE64 efi»: lo carga el firmware
        const pc = new UefiPC(program.image, opts);
        if (fin) pc.snapAt = fin.addr;
        return pc;
    }
    if (program.dll) throw new Error('only-dll');
    // La entrada es lo que se escribiría con el teclado: el último renglón también termina con su Enter.
    if (typeof opts.stdin === 'string' && opts.stdin !== '' && !opts.stdin.endsWith('\n')) opts = { ...opts, stdin: `${opts.stdin}\n` };
    opts = { keyboard: true, lines: true, ...opts };
    // La carpeta del programa: él mismo (como en la compu, se puede abrir y leer), lo que se armó al lado (bibliotecas y
    // programas auxiliares) y las muestras del Visor.
    const files = { [windows ? 'main.exe' : 'main']: program.image.slice(), ...sampleFiles() };
    for (const [name, b] of program.built ?? []) files[name] = b.image;
    const proc = windows
        ? new WindowsProcess(program.image, { name: 'main.exe', folder: new Folder(files, '/C/Users/Nova'), ...opts })
        : program.init ? new LinuxProcess(program.image, { name: '/init', init: true, folder: new Folder({ init: program.image.slice() }, '/'), ...opts })
            : new LinuxProcess(program.image, { name: './main', folder: new Folder(files), ...opts });
    if (fin) proc.snapAt = fin.addr + (proc.base ?? 0);
    return proc;
}

const LOAD_ERRORS = new Set(['exec-format', 'dll-missing', 'entry-missing', 'lib-missing', 'symbol-lookup', 'dll-format', 'dll-fixed', 'only-dll', 'no-boot', 'init-dynamic']);

/** Por qué el sistema no quiso cargar el programa. */
export function loadMessage(e, program) {
    const os = isWindows(program) ? 'Windows' : 'Linux';
    if (e.message === 'no-boot') return `La BIOS miró el disco y siguió de largo: «No bootable device». Para que arranque, el primer sector mide 512 bytes y sus dos últimos son 55h y AAh; ${e.detail}. ¿Falta el final «times 510-($-$$) db 0» y «dw 0AA55h»?`;
    if (e.message === 'init-dynamic') return 'El kernel no pudo ejecutar /init: el programa pide ld-linux y la libc, y en ese Linux no hay ninguna biblioteca, está él solo. Tiene que ser «format ELF64 executable», sin gcc. (En la compu: «Failed to execute /init (error -2)».)';
    if (e.message === 'exec-format') return `${os} no acepta el ejecutable: ${e.detail}.`;
    if (e.message === 'dll-missing') return `El Liche de las Importaciones: el programa necesita ${e.detail} y no está ni en su carpeta ni entre las de Windows. ¿Está bien escrito el nombre? (En la compu: «La ejecución de código no puede continuar porque no se encontró ${e.detail}».)`;
    if (e.message === 'lib-missing') return `El Liche de las Importaciones: ld-linux no encontró ${e.lib ?? 'una biblioteca'} antes de arrancar. ¿Falta el -Wl,-rpath,'$ORIGIN' (buscá al lado del programa)? (En la compu: «error while loading shared libraries: ${e.detail}».)`;
    if (e.message === 'symbol-lookup') return `El Liche de las Importaciones: la biblioteca está, pero no ofrece «${e.symbol}». (En la compu: «${e.detail}».)`;
    if (e.message === 'dll-format') return `${e.detail} no es una DLL de ${program?.bits ?? 64} bits que Windows acepte (error 193).`;
    if (e.message === 'dll-fixed') return `Windows no pudo poner ${e.detail} en su lugar preferido, y sin la sección .reloc no sabe qué direcciones corregir. Agregala: section '.reloc' fixups data readable discardable.`;
    if (e.message === 'only-dll') return 'Esto es una DLL: sola no arranca, hace falta un programa que la cargue.';
    if (e.message === 'entry-missing') return `Windows no encuentra la función ${e.detail}: ¿está bien escrito el nombre entre comillas en el import? (En la compu: «No se encontró el punto de entrada del procedimiento».)`;
    return String(e.message);
}

// ── Lo que dice el sistema cuando el programa se cae ────────────────────────────────────────────────────

export function faultMessage(fault) {
    const at = fault.addr !== null && fault.addr !== undefined ? ` (dirección ${hex(fault.addr)})` : '';
    const long = fault.bits === 64;
    if (fault.os === 'pc') return pcFault(fault);
    if (fault.os === 'uefi') return uefiFault(fault, at);
    if (fault.kind === 'panic') return panicFault(fault);
    if (fault.os === 'windows') return windowsFault(fault, at, long);
    switch (fault.kind) {
        case 'read': return `El Orco de la memoria: se leyó donde no hay nada${at}. Linux corta el programa: «Segmentation fault» (violación de segmento).`;
        case 'write': return `El Orco de la memoria: se escribió donde no hay nada${at}. Linux corta el programa: «Segmentation fault».`;
        case 'write-ro': return `El Orco de la memoria: se escribió en una zona de solo lectura${at} (¿en el segmento de código?). Linux corta el programa: «Segmentation fault».`;
        case 'exec': case 'exec-nx': return `El Orco de la memoria: el programa saltó a una dirección que no es código${at}. ¿Un ret con la pila desbalanceada? «Segmentation fault».`;
        case 'divide': return 'El Ogro de la división: dividiste por cero. Linux corta el programa: «Floating point exception».';
        case 'overflow': return `El Ogro de la división: el cociente no entra en el registro (${long ? '¿te faltó poner RDX en 0 o usar cqo (EDX y cdq, si dividís por un dato de 32 bits)?' : 'EDX:EAX dividido da más de 32 bits; ¿te faltó poner EDX en 0 o usar cdq?'}). «Floating point exception».`;
        case 'privileged': return 'Esa orden es del anillo 0 (el sistema): un programa común no la puede usar. ¿O el programa siguió de largo después de su última orden, sin un exit, y la CPU se puso a leer los datos como si fueran órdenes? «Segmentation fault».';
        case 'interrupt': return `Esa interrupción no existe en Linux (${fault.detail}): ${long ? 'en 64 bits se le habla al sistema con syscall' : 'en 32 bits se le habla al sistema con int 0x80'}. «Segmentation fault».`;
        case 'illegal': return `La CPU no entiende esos bytes como una orden${fault.detail ? ` (${fault.detail})` : ''}. ¿El programa siguió de largo después de su última orden, sin un exit? «Illegal instruction».`;
        case 'misaligned': return `El Ogro de la Pila Desalineada: llamaste a ${fault.detail} con RSP en ${hex(fault.addr + 8)}, que no es múltiplo de 16. Al entrar a una función, RSP está corrido 8 (la vuelta que apiló el call): un push rbp, o sub rsp, 8, la alinea. En la compu a veces anda igual y a veces, «Segmentation fault».`;
        case 'api': return `La función ${fault.detail} existe, pero no está en el Linux de mentira. Probala en la compu, o avisale al profe.`;
        case 'simd-align': return `El Goblin de los dieciséis: ${ALIGN(fault)} «Segmentation fault».`;
        case 'pipe': return 'El programa escribió en una tubería que ya nadie puede leer: Linux lo termina con la señal SIGPIPE (13).';
        case 'trap': return 'Punto de parada (int3): sin un depurador, Linux corta el programa con «Trace/breakpoint trap».';
    }
    return fault.message;
}

/** Acá no hay un sistema que corte el programa: la CPU se queda sin salida y la PC se reinicia. */
function pcFault(fault) {
    switch (fault.why) {
        case 'triple': return `Triple falta: ${fault.detail}. La CPU avisa con la excepción ${fault.vector}, y no encuentra a nadie que la atienda; una PC de verdad se reinicia sola, una y otra vez. El tablero la frena para que veas por qué.`;
        case 'real': return fault.vector === 13 ? `La CPU se plantó (excepción 13): ${fault.detail}.` : `La CPU se plantó (excepción ${fault.vector}): ${fault.detail}. ¿El programa siguió de largo después de su última orden y se puso a leer los datos como si fueran órdenes?`;
        case 'dos': return `Acá no hay DOS: int ${hex(fault.vector, 2)}h es un servicio de ese sistema, y la PC recién arranca. Solo está la BIOS: int 10h (pantalla), int 13h (disco) e int 16h (teclado).`;
        case 'linux': return 'Acá no hay Linux: int 80h le habla a su kernel, y todavía no hay ninguno. Solo está la BIOS.';
        case 'no-service': return `La interrupción ${hex(fault.vector, 2)}h no la atiende nadie: la BIOS tiene int 10h (pantalla), 13h (disco), 15h (sistema), 16h (teclado) y 1Ah (hora). ¿Es una tuya y falta poner su dirección en la tabla?`;
        case 'bios': return `La BIOS del tablero no tiene ${fault.detail}. Probala en QEMU o avisale al profe.`;
        case 'no-bios': return 'El programa saltó a la memoria de la BIOS en modo protegido: su código es de 16 bits y ahí ya no sirve.';
        case 'lost': return 'La CPU se perdió: siguió de largo después de la última orden, cruzó toda la memoria vacía y terminó adentro de la BIOS. ¿Falta el final «.colgar: hlt / jmp .colgar»?';
        case 'paging32': return 'Se prendió la paginación (CR0.PG) sin pedir antes el modo largo: falta prender EFER.LME (bit 8 del MSR C0000080h) con wrmsr. Sin eso, la CPU quiere las tablas de páginas de 32 bits.';
        case 'reboot': return 'La PC se reinicia una y otra vez: el programa vuelve a pedir el reinicio apenas arranca.';
    }
    return fault.message;
}

/** El firmware no corta los programas: en una PC, la pantalla queda como estaba y hay que apagarla con el botón. */
function uefiFault(fault, at) {
    const stuck = 'En una PC de verdad no hay sistema que te avise: la pantalla se queda congelada.';
    const zero = fault.addr !== null && fault.addr < 0x1000;
    switch (fault.kind) {
        case 'read': return `El Orco de la memoria: se leyó donde no hay nada${at}. ${zero ? '¿Se te perdió la dirección de una tabla? RAX, RCX, RDX y R8 a R11 no sobreviven a una llamada al firmware.' : '¿Está bien el offset de la tabla?'} ${stuck}`;
        case 'write': return fault.addr >= 0x80000000 && fault.addr < 0x90000000 ? `El Ogro del píxel perdido: pintaste afuera de la pantalla${at}. El último renglón es el 799 y la última columna, la 1279. ¿La cuenta es y × PixelsPerScanLine + x, y va por 4? ${stuck}` : `El Orco de la memoria: se escribió donde no hay nada${at}. ${stuck}`;
        case 'write-ro': return `El Orco de la memoria: se escribió en una zona de solo lectura${at} (¿la variable quedó en la sección .text?). ${stuck}`;
        case 'exec': case 'exec-nx': return zero ? `Llamaste a la dirección ${hex(fault.addr)}: ahí no hay ninguna función. ¿Usaste el puntero de un protocolo sin mirar si LocateProtocol anduvo, o te faltaron los corchetes en call qword [tabla + offset]? ${stuck}` : `El programa saltó a una dirección que no es código${at}. ¿El offset de la tabla es el correcto? ¿Un ret con la pila desbalanceada? ${stuck}`;
        case 'misaligned': return `El Ogro de la Pila Desalineada: llamaste a ${fault.detail} con RSP en ${hex(fault.addr + 8)}, que no es múltiplo de 16. UEFI usa la convención de Windows: 32 bytes de sombra y la pila alineada en cada call. A la entrada RSP está corrido 8, así que va sub rsp, 40. En una PC a veces anda igual y a veces se cuelga.`;
        case 'self': return `A ${fault.detail} le falta su primer dato: en RCX va la propia tabla (mov rcx, [la dirección de ${fault.detail}]). El firmware la necesita para saber con qué aparato hablar.`;
        case 'api': return `El firmware de una PC tiene ${fault.detail}, pero el del tablero no. Si no era la que querías, revisá el offset; si era, probala en QEMU.`;
        case 'divide': return `El Ogro de la división: dividiste por cero. ${stuck}`;
        case 'overflow': return `El Ogro de la división: el cociente no entra en el registro (¿te faltó poner RDX en 0?). ${stuck}`;
        case 'interrupt': return `Con UEFI no hay BIOS ni sistema a quien llamar con interrupciones (${fault.detail}): los servicios están en las tablas que llegan en RDX.`;
        case 'syscall': return 'Con UEFI no hay ningún sistema operativo, así que syscall no tiene a quién llamar: los servicios están en las tablas que llegan en RDX.';
        case 'reboot': return 'La PC se reinicia una y otra vez: el programa vuelve a llamar a ResetSystem apenas arranca.';
        case 'simd-align': return `El Goblin de los dieciséis: ${ALIGN(fault)}`;
        case 'cpu': return `La CPU se plantó: ${fault.detail}. ${stuck}`;
    }
    return `${fault.detail ? `La CPU no entiende esos bytes como una orden (${fault.detail})` : 'La CPU no entiende esos bytes como una orden'}. ¿El programa siguió de largo después de su última orden y se puso a leer los datos? ${stuck}`;
}

/** /init se murió: el kernel se queda sin nadie que gobierne y se planta. */
function panicFault(fault) {
    const kernel = `«Kernel panic - not syncing: Attempted to kill init! exitcode=${fault.detail}»`;
    if (!fault.cause) return `El Dragón del pánico: /init terminó (exit ${fault.code & 0xff}) y el kernel se quedó sin su primer proceso. ${kernel}. /init no puede terminar: apaga la máquina con reboot (169) o sigue vivo para siempre.`;
    return `El Dragón del pánico: /init se cayó, y con él todo el Linux. ${kernel}. Por qué se cayó: ${faultMessage(fault.cause).replace(/ ?(Linux corta el programa: )?«Segmentation fault»[^.]*\./, '')}`;
}

const ALIGN = (fault) => `esa orden toma 16 bytes de una y exige una dirección múltiplo de 16; ${hex(fault.addr)} no lo es (termina en ${hex(fault.addr % 16, 1)}, no en 0). Cargá el dato antes con movdqu (o movups), que acepta cualquier dirección, o poné «align 16» antes de la variable.`;

function windowsFault(fault, at, long) {
    const av = 'Windows corta el programa: «Access violation» (excepción C0000005h, y ese es el código de salida).';
    switch (fault.kind) {
        case 'read': return `El Orco de la memoria: se leyó donde no hay nada${at}. ${av}`;
        case 'write': return `El Orco de la memoria: se escribió donde no hay nada${at}. ${av}`;
        case 'write-ro': return `El Orco de la memoria: se escribió en una zona de solo lectura${at} (¿en la sección de código o en la .idata?). ${av}`;
        case 'exec': case 'exec-nx': return `El Orco de la memoria: el programa saltó a una dirección que no es código${at}. ${long ? '¿Un ret con la pila desbalanceada (lo que se resta a RSP, se suma antes de volver)?' : '¿Un ret con la pila desbalanceada (stdcall saca los argumentos solo)?'} ${av}`;
        case 'divide': return 'El Ogro de la división: dividiste por cero. Windows corta el programa: «Integer divide by zero» (C0000094h).';
        case 'overflow': return `El Ogro de la división: el cociente no entra en el registro (${long ? '¿te faltó poner RDX en 0 o usar cqo (EDX y cdq, si dividís por un dato de 32 bits)?' : '¿te faltó poner EDX en 0 o usar cdq?'}). Windows corta el programa: «Integer overflow» (C0000095h).`;
        case 'privileged': return 'Esa orden es del anillo 0 (el sistema): un programa común no la puede usar. «Privileged instruction» (C0000096h).';
        case 'interrupt': return `En Windows no se le habla al sistema con interrupciones (${fault.detail}): se llama a una función de KERNEL32 con invoke. ${av}`;
        case 'illegal': return `La CPU no entiende esos bytes como una orden${fault.detail ? ` (${fault.detail})` : ''}: «Illegal instruction» (C000001Dh).`;
        case 'trap': return 'Punto de parada (int3): sin un depurador, Windows corta el programa con «Breakpoint» (80000003h).';
        case 'misaligned': return `El Ogro de la Pila Desalineada: llamaste a ${fault.detail} con RSP en ${hex(fault.addr + 8)}, que no es múltiplo de 16, y en 64 bits Windows lo exige en cada call. A la entrada RSP está corrido 8 (la vuelta que apiló el call): restá 8 más (sub rsp, 40: 32 de sombra + 8). ${av}`;
        case 'simd-align': return `El Goblin de los dieciséis: ${ALIGN(fault)} ${av}`;
        case 'dll-init': return `La DllMain de ${fault.detail} devolvió 0 («no me pude preparar») y Windows cancela la carga. Si está todo bien, DllMain termina con mov eax, 1.`;
        case 'syscall': return 'En Windows no se usa syscall a mano: los números de servicio cambian de una versión a otra. Se llama a una función de KERNEL32 (que adentro hace el syscall que corresponde).';
        case 'api': return `La función ${fault.detail} existe en Windows, pero todavía no está en el Windows de mentira. Probala en la compu, o avisale al profe.`;
    }
    return fault.message;
}

export const hex = (v, digits = 8) => (typeof v === 'bigint' ? BigInt.asUintN(64, v) : v < 0 ? v >>> 0 : v).toString(16).toUpperCase().padStart(digits, '0');

// ── Cuando el programa se queda quieto (D139, fase 6): las ventanas y los procesos ──────────────────────

/** El Gólem Congelado de las Ventanas: el programa espera un mensaje que no va a llegar nunca. */
export function frozenMessage(proc) {
    const desktop = desktopOf(proc);
    const windows = proc.os === 'windows';
    const loop = windows ? 'GetMessageA' : 'XNextEvent';
    const open = desktop?.order ?? [];
    if (proc.sdl) {
        if (proc.sdl.deaf) return 'El Gólem Congelado de las Ventanas: el juego dibuja y dibuja, pero nunca llama a SDL_PollEvent, así que no se entera de las teclas ni de la X. ¿Falta vaciar la cola de eventos al empezar cada cuadro?';
        return 'El Gólem Congelado de las Ventanas: la persona tocó la X tres veces y el juego sigue. ¿El bucle compara el tipo del evento con SDL_QUIT (100h) y sale?';
    }
    if (!open.length && proc.ui?.refused) return 'El Gólem Congelado de las Ventanas: la ventana ni siquiera nació. La WndProc contestó 0 a WM_NCCREATE, uno de los primeros mensajes, y eso es «no la crees». ¿Los mensajes que no atendés van a DefWindowProcA?';
    if (!open.length) return `El Gólem Congelado de las Ventanas: ya no queda ninguna ventana y ${loop} sigue esperando, así que el programa no termina nunca. ${windows ? '¿Falta PostQuitMessage cuando llega WM_DESTROY?' : '¿Falta salir del bucle cuando se destruye la ventana?'}`;
    if (!open.some((w) => w.visible)) return `El Gólem Congelado de las Ventanas: la ventana existe, pero nunca se mostró, y ${loop} espera mensajes que nadie puede mandar. ${windows ? '¿Falta WS_VISIBLE en el estilo, o ShowWindow?' : '¿Falta XMapWindow?'}`;
    return `El Gólem Congelado de las Ventanas: la persona tocó la X tres veces y la ventana sigue ahí. ${windows ? '¿WM_CLOSE llega a DefWindowProcA o a DestroyWindow?' : '¿El bucle reconoce el ClientMessage con WM_DELETE_WINDOW y sale?'}`;
}

/** Todos los procesos esperan: a un hijo que no termina o a una tubería que nadie va a cerrar. */
export function deadlockMessage(proc) {
    const why = deadlockReason(proc);
    if (why?.kind === 'pipe' && why.own) return `Abrazo mortal: el programa lee de la tubería y espera que se cierre la punta de escritura, pero una copia de esa punta la tiene abierta él mismo. Cerrá tu copia (${proc.os === 'windows' ? 'CloseHandle' : 'close'}) antes de leer.`;
    if (why?.kind === 'child') return 'Abrazo mortal: el padre espera que el hijo termine, y el hijo está esperando algo que solo le puede dar el padre (¿lee de una tubería que el padre no cerró?).';
    return 'Abrazo mortal: todos los procesos se quedaron esperando y ninguno puede despertar a otro.';
}

/** Dio vueltas hasta el límite: con una ventana abierta, es que no vuelve a pedir mensajes. */
export function loopMessage(proc) {
    const open = desktopOf(proc)?.visible().length;
    if (proc.ui?.lost) return 'El Gólem Congelado de las Ventanas: la ventana ya no existe y GetMessageA contesta -1 (error) una y otra vez. El bucle solo reconoce el 0. Si el 2.º dato es esa ventana, poné 0: «los mensajes de todas».';
    if (open && proc.sdl) return 'El Gólem Congelado de las Ventanas: el juego trabaja sin mostrar ni esperar nada, y la ventana «no responde». ¿Hay un bucle sin salida? ¿Falta SDL_Delay al final de cada cuadro?';
    if (open) return `El Gólem Congelado de las Ventanas: el programa trabaja sin volver al bucle de mensajes y la ventana «no responde». ¿Hay un bucle largo, o sin salida, adentro de ${proc.os === 'windows' ? 'la WndProc' : 'la respuesta a un evento'}?`;
    return 'Nova se quedó dando vueltas: el programa no terminó (¿un bucle sin salida?)';
}

// ── Una corrida entera (para comprobar una micro-misión) ────────────────────────────────────────────────

/**
 * Ensambla y corre de una vez.
 * @returns {{ output, error, ms, line?, creature?, exitCode? }}
 */
export function runX86(code, { stdin = '', checks = '', limit = LIMIT, timeout = 5000 } = {}) {
    const t0 = Date.now();
    const mission = missionOf(checks);
    checks = mission.state;
    let program;
    try {
        program = build(code, mission);
    } catch (e) {
        const d = describeError(e, mission.main, code);
        return { output: '', error: `${d.file ? `En ${d.file}: ` : ''}${d.line ? `Línea ${d.line}: ` : ''}${d.message}${d.real ? `\n(${d.real})` : ''}`, ms: Date.now() - t0, line: d.line, creature: d.creature };
    }
    let proc;
    try {
        proc = createProcess(program, { stdin, eof: true });
    } catch (e) {
        if (!LOAD_ERRORS.has(e.message)) throw e;
        return { output: '', error: loadMessage(e, program), ms: Date.now() - t0 };
    }
    let status = 'running';
    let done = 0;
    while (status === 'running' && done < limit) {
        status = proc.run(200_000);
        done += 200_000;
        if (Date.now() - t0 > timeout || proc.output.length > MAX_OUTPUT) break;
    }
    // En Windows los renglones terminan con 13, 10: se compara como en la consola, sin el 13.
    const output = proc.os === 'windows' ? proc.text.replace(/\r\n/g, '\n') : proc.text;
    if (status === 'running') return { output, error: loopMessage(proc), timedOut: true, ms: Date.now() - t0 };
    if (status === 'window') return { output, error: frozenMessage(proc), ms: Date.now() - t0, creature: 'golem' };
    if (status === 'deadlock') return { output, error: deadlockMessage(proc), ms: Date.now() - t0 };
    const report = checks ? stateReport(proc, checks, program) : '';
    const full = report ? (output ? `${output.replace(/\n$/, '')}\n${report}` : report) : output;
    if (status === 'fault') return { output: full, error: faultMessage(proc.fault), ms: Date.now() - t0, exitCode: proc.exitCode };
    return { output: full, error: null, ms: Date.now() - t0, exitCode: proc.exitCode };
}

// ── El informe de estado («Estado esperado») ─────────────────────────────────────────────────────────────

// Cada nombre de registro: su número, su tamaño en bytes y si hace falta el prefijo REX para nombrarlo (SIL y no DH).
const NEW = [8, 9, 10, 11, 12, 13, 14, 15];
const REGS = Object.fromEntries([
    ...REG64.map((r, n) => [r, { n, size: 8 }]),
    ...REG32.map((r, n) => [r, { n, size: 4 }]), ...NEW.map((n) => [`r${n}d`, { n, size: 4 }]),
    ...REG16.map((r, n) => [r, { n, size: 2 }]), ...NEW.map((n) => [`r${n}w`, { n, size: 2 }]),
    ...REG8.map((r, n) => [r, { n, size: 1 }]), ...['spl', 'bpl', 'sil', 'dil'].map((r, i) => [r, { n: i + 4, size: 1, rex: true }]), ...NEW.map((n) => [`r${n}b`, { n, size: 1, rex: true }]),
    ['eip', { n: -1, size: 4 }], ['rip', { n: -1, size: 8 }],
]);
const WIDTHS = { qword: 64, dword: 32, word: 16, byte: 8 };
const WIDTH_NAMES = { 64: 'qword', 32: 'dword', 16: 'word', 8: 'byte' };

/** El valor de un registro por su nombre, o null si ese programa no lo tiene (RAX en uno de 32 bits). */
function readRegister(cpu, name) {
    const { n, size, rex } = REGS[name];
    if (cpu.bits !== 64 && (size === 8 || rex || n > 7)) return null;
    if (n < 0) return cpu.eip;
    if (cpu.bits === 64) cpu.rex = rex ? 0x40 : 0;
    return cpu.get(n, size);
}

/**
 * Lee un renglón del estado esperado: «EAX = 2Ah», «ZF = 1», «dword [vida] = 100», «byte [letra] = 'A'»,
 * «RAX = 2Ah» y «qword [total] = 5» en 64 bits, «código = 7» (el código de salida).
 */
export function parseStateLine(line) {
    const m = /^\s*(qword\s+|dword\s+|word\s+|byte\s+)?([^=]+?)\s*=\s*(.+?)\s*$/i.exec(line);
    if (!m) return null;
    const width = m[1] ? WIDTHS[m[1].trim().toLowerCase()] : null;
    const name = m[2].trim();
    const lower = name.toLowerCase();
    const value = parseValue(m[3].trim());
    if (value === null) return null;
    if (Object.hasOwn(REGS, lower)) return { name: name.toUpperCase(), kind: 'reg', size: REGS[lower].size * 8, target: lower, value };
    // «punto 120 64 = 1F6FEBh» (fase 6): el color de un punto de la ventana, como quedó al cerrarse.
    const dot = /^punto\s+(\d+)[\s,]+(\d+)$/.exec(lower);
    if (dot) return { name: `punto ${Number(dot[1])} ${Number(dot[2])}`, kind: 'dot', size: 24, target: [Number(dot[1]), Number(dot[2])], value };
    if (lower in FLAG_BITS) return { name: name.toUpperCase(), kind: 'flag', size: 1, target: lower, value: value ? 1 : 0 };
    if (CONTROL.test(lower)) return { name: lower === 'modo' ? 'modo' : name.toUpperCase(), kind: 'control', size: lower === 'modo' ? 0 : lower === 'a20' ? 1 : lower.endsWith('s') ? 16 : 32, target: lower, value };
    if (lower === 'código' || lower === 'codigo') return { name: 'código', kind: 'exit', size: 0, target: null, value };
    const mem = /^\[\s*(.+?)\s*\]$/.exec(name);
    if (mem) {
        const w = width ?? 32;
        return { name: `${WIDTH_NAMES[w]} [${mem[1]}]`, kind: 'mem', size: w, target: mem[1], value };
    }
    return null;
}

// La PC sin sistema (fase 8): «CR0 = 11h», «EFER = 500h», «CS = 8», «A20 = 1», «modo = 64».
const CONTROL = /^(cr[0234]|efer|[cdefgs]s|a20|modo)$/;

function parseValue(text) {
    const str = /^'(.)'$/.exec(text);
    if (str) return str[1].charCodeAt(0);
    const neg = text.startsWith('-');
    const t = neg ? text.slice(1) : text;
    let n = null;
    if (/^0x[0-9a-f]+$/i.test(t)) n = BigInt(t);
    else if (/^[0-9a-f]+h$/i.test(t)) n = BigInt(`0x${t.slice(0, -1)}`);
    else if (/^[01]+b$/i.test(t)) n = BigInt(`0b${t.slice(0, -1)}`);
    else if (/^[0-9]+$/.test(t)) n = BigInt(t);
    if (n === null) return null;
    return neg ? -n : n;
}

export function formatValue(value, size) {
    if (size === 1) return String(value ? 1 : 0);
    if (size === 0) return String(value);
    return `${hex(BigInt.asUintN(size, BigInt(value)), size / 4)}h`;
}

/** El renglón normalizado (igual al que arma el servidor al importar). */
export function normalizeStateLine(line) {
    const p = parseStateLine(line);
    return p ? `${p.name} = ${formatValue(p.value, p.size)}` : null;
}

/** Ocho bytes de la memoria (en un programa de 32 bits también hay dq). */
export const readQword = (mem, addr) => (BigInt(mem.read(addr + 4, 4)) << 32n) | BigInt(mem.read(addr, 4));

function snapshotCpu(proc) {
    const s = proc.snapshot;
    const from = s.cpu ?? proc.cpu; // en la PC, la CPU pudo cambiar de modo después
    const fake = Object.create(Object.getPrototypeOf(from));
    fake.bits = from.bits;
    if (s.q) {
        fake.q = s.q;
        fake.lo = new Uint32Array(s.q.buffer);
    } else fake.r = s.r;
    fake.eip = s.eip;
    fake.eflags = s.eflags;
    return fake;
}

/** El estado como quedó al terminar, en el orden de lo que pide la micro-misión. */
export function stateReport(proc, checks, program) {
    // Con «fin:», los registros y las banderas de ese momento (la memoria, como quedó al final).
    const cpu = proc.snapshot ? snapshotCpu(proc) : proc.cpu;
    const lines = [];
    const symbols = new Map((program?.symbols ?? []).map((s) => [s.name, s.addr + (proc.base ?? 0)]));
    for (const raw of checks.split('\n')) {
        const p = parseStateLine(raw);
        if (!p) continue;
        let v;
        if (p.kind === 'reg') {
            v = readRegister(cpu, p.target);
            if (v === null) { lines.push(`${p.name} = ?`); continue; }
        } else if (p.kind === 'flag') v = cpu[p.target];
        else if (p.kind === 'control') {
            if (proc.os !== 'pc' && proc.os !== 'uefi') { lines.push(`${p.name} = ?`); continue; }
            v = proc.snapshot?.control?.[p.target] ?? proc.control(p.target);
        }
        else if (p.kind === 'dot') {
            const desktop = desktopOf(proc);
            v = (desktop?.visible().at(-1) ?? desktop?.last)?.surface.get(...p.target) ?? null;
            if (v === null) { lines.push(`${p.name} = ?`); continue; }
        } else if (p.kind === 'exit') v = proc.exitCode ?? 0;
        else {
            const m = /^(\w+)\s*(?:\+\s*(\d+))?$/.exec(p.target);
            const base = m ? symbols.get(m[1]) : undefined;
            if (base === undefined) { lines.push(`${p.name} = ?`); continue; }
            const addr = base + (m[2] ? Number(m[2]) : 0);
            try {
                v = p.size === 64 ? readQword(proc.mem, addr) : proc.mem.read(addr, p.size / 8);
            } catch {
                v = 0;
            }
        }
        lines.push(`${p.name} = ${formatValue(v, p.size)}`);
    }
    return lines.length ? `${STATE_HEADER}\n${lines.join('\n')}` : '';
}
