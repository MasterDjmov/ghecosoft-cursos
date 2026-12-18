// Ensamblador x86 de 32/64 bits en el navegador (D139): ensamblar con nuestro fasm, correr en el Linux o en el
// Windows de mentira y armar el informe de una micro-misión. Nada sale del navegador: es un intérprete propio.

import { assemble, AsmError } from './assembler.js';
import { LinuxProcess, Folder } from './linux.js';
import { WindowsProcess } from './windows.js';
import { REG32, REG16, REG8, FLAG_BITS } from './cpu.js';
import { INCLUDES } from './includes.js';
import { sampleFiles } from './muestras.js';

export { assemble, AsmError, LinuxProcess, WindowsProcess, Folder };

export const LIMIT = 20_000_000;
export const STATE_HEADER = '── Estado ──';

// La criatura del bestiario que nace de cada error (docs/historias/ensamblador-32-64.md).
const CREATURES = {
    illegal: 'slime', syntax: 'slime', expr: 'slime', 'invalid-operand': 'slime', 'invalid-arg': 'slime', 'missing-end': 'slime', include: 'slime',
    sizes: 'goblin', 'no-size': 'goblin', 'invalid-size': 'goblin', value: 'goblin', 'invalid-address': 'goblin',
    undefined: 'skeleton', redefined: 'skeleton', 'invalid-name': 'skeleton',
    range: 'orc', passes: 'ogre', 'not-comparable': 'ogre', format: 'slime',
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
    sizes: 'Los dos operandos tienen que ser del mismo tamaño (no se puede mezclar AL con EBX)',
    'no-size': 'No se sabe el tamaño: agregá byte, word o dword antes del corchete',
    'invalid-size': 'Esa orden no acepta ese tamaño',
    value: 'El número no entra en ese lugar (un byte llega a 255, un word a 65535)',
    'invalid-address': 'Esa dirección no se puede armar: entre corchetes va base + índice*1, 2, 4 u 8 + desplazamiento',
    undefined: 'Ese nombre no está definido (¿error de tipeo? ¿falta declararlo?)',
    redefined: 'Ese nombre ya está usado: dos etiquetas no pueden llamarse igual',
    'invalid-name': 'Ese nombre no se puede usar (¿es un registro o empieza con un número?)',
    range: 'El salto queda demasiado lejos para un salto corto (llega a 127 bytes)',
    passes: 'fasm no logra acomodar el programa (dos etiquetas que dependen una de otra)',
    format: 'Ese formato todavía no corre en el tablero',
};

/** El error del ensamblador explicado, con la criatura y el mensaje real de fasm. */
export function describeError(e) {
    if (!(e instanceof AsmError)) return { line: null, message: String(e.message ?? e), raw: '', real: '', creature: 'ogre' };
    const loc = e.loc ?? {};
    const inMain = !loc.file || loc.file === 'main.asm';
    const line = inMain ? loc.line : null;
    const raw = loc.text ?? '';
    if (raw.includes('___')) return { line, message: 'Todavía hay un ___ para completar en esta línea.', raw, real: '', creature: 'slime', code: e.code };
    let message = SPANISH[e.code] ?? e.message;
    if (e.code === 'undefined' && e.detail?.symbol) message = `«${e.detail.symbol}» no está definido (¿error de tipeo? ¿falta declararlo?)`;
    if (e.code === 'format' && e.detail?.why === '64') message = 'Los 64 bits llegan en la región Supernova: por ahora, el tablero corre programas de 32 bits';
    if (e.code === 'format' && e.detail?.why === 'dll') message = 'Las DLL propias llegan en la región de las Bibliotecas: por ahora, el tablero arma programas (.exe)';
    if (e.code === 'format' && e.detail?.why === 'object') message = 'Los archivos objeto (para enlazar con otro programa) se arman en la compu: el tablero corre ejecutables';
    if (e.code === 'pe' && e.detail?.why === 'pe-later') message = 'Esa sección (recursos o reubicaciones) llega en la región de las Bibliotecas';
    if (e.code === 'illegal' && e.detail?.why === 'use16') message = 'El tablero corre código de 32 bits: poné use32 (o format ELF executable) antes de las órdenes';
    return { line, message, raw, real: `Error: ${e.message}`, creature: CREATURES[e.code] ?? 'slime', code: e.code, file: inMain ? null : loc.file };
}

/** Los archivos que el alumno puede incluir (el grimorio y la plataforma del curso, armados por dentro). */
export function includeFile(path) {
    const p = path.replace(/\\/g, '/').replace(/^(\.\.\/)+/, '').replace(/^\.\//, '');
    return INCLUDES[p] ?? null;
}

/** Ensambla el programa del alumno (main.asm) con los includes del curso. */
export function build(code) {
    return assemble(code, { name: 'main.asm', files: includeFile });
}

/**
 * El proceso para un programa ya armado: Linux para un ELF, Windows para un .exe.
 * @throws {Error} con el motivo en español si el sistema no lo acepta (loadMessage)
 */
export function createProcess(program, opts = {}) {
    const windows = program.format === 'pe32';
    // La entrada es lo que se escribiría con el teclado: el último renglón también termina con su Enter.
    if (typeof opts.stdin === 'string' && opts.stdin !== '' && !opts.stdin.endsWith('\n')) opts = { ...opts, stdin: `${opts.stdin}\n` };
    opts = { keyboard: true, ...opts };
    // La carpeta del programa: él mismo (como en la compu, se puede abrir y leer) y las muestras del Visor.
    const files = { [windows ? 'main.exe' : 'main']: program.image.slice(), ...sampleFiles() };
    const proc = windows
        ? new WindowsProcess(program.image, { name: 'main.exe', folder: new Folder(files, '/C/Users/Nova'), ...opts })
        : new LinuxProcess(program.image, { name: './main', folder: new Folder(files), ...opts });
    const fin = program.symbols.find((s) => s.name === 'fin');
    if (fin) proc.snapAt = fin.addr;
    return proc;
}

/** Por qué el sistema no quiso cargar el programa. */
export function loadMessage(e, program) {
    const os = program?.format === 'pe32' ? 'Windows' : 'Linux';
    if (e.message === 'exec-format') return `${os} no acepta el ejecutable: ${e.detail}.`;
    if (e.message === 'elf64' || e.message === 'pe64') return 'Los 64 bits llegan en la región Supernova.';
    if (e.message === 'dll-missing') return `El programa necesita ${e.detail}, que el Windows de mentira todavía no tiene (por ahora: KERNEL32.DLL y USER32.DLL). En la compu, Windows diría que no encuentra esa DLL.`;
    if (e.message === 'entry-missing') return `Windows no encuentra la función ${e.detail}: ¿está bien escrito el nombre entre comillas en el import? (En la compu: «No se encontró el punto de entrada del procedimiento».)`;
    return String(e.message);
}

// ── Lo que dice el sistema cuando el programa se cae ────────────────────────────────────────────────────

export function faultMessage(fault) {
    const at = fault.addr !== null && fault.addr !== undefined ? ` (dirección ${hex(fault.addr)})` : '';
    if (fault.os === 'windows') return windowsFault(fault, at);
    switch (fault.kind) {
        case 'read': return `El Orco de la memoria: se leyó donde no hay nada${at}. Linux corta el programa: «Segmentation fault» (violación de segmento).`;
        case 'write': return `El Orco de la memoria: se escribió donde no hay nada${at}. Linux corta el programa: «Segmentation fault».`;
        case 'write-ro': return `El Orco de la memoria: se escribió en una zona de solo lectura${at} (¿en el segmento de código?). Linux corta el programa: «Segmentation fault».`;
        case 'exec': case 'exec-nx': return `El Orco de la memoria: el programa saltó a una dirección que no es código${at}. ¿Un ret con la pila desbalanceada? «Segmentation fault».`;
        case 'divide': return 'El Ogro de la división: dividiste por cero. Linux corta el programa: «Floating point exception».';
        case 'overflow': return 'El Ogro de la división: el cociente no entra en el registro (EDX:EAX dividido da más de 32 bits; ¿te faltó poner EDX en 0 o usar cdq?). «Floating point exception».';
        case 'privileged': return 'Esa orden es del anillo 0 (el sistema): un programa común no la puede usar. «Segmentation fault».';
        case 'interrupt': return `Esa interrupción no existe en Linux (${fault.detail}): en 32 bits se le habla al sistema con int 0x80. «Segmentation fault».`;
        case 'illegal': return `La CPU no entiende esos bytes como una orden${fault.detail ? ` (${fault.detail})` : ''}: «Illegal instruction».`;
        case 'trap': return 'Punto de parada (int3): sin un depurador, Linux corta el programa con «Trace/breakpoint trap».';
    }
    return fault.message;
}

function windowsFault(fault, at) {
    const av = 'Windows corta el programa: «Access violation» (excepción C0000005h, y ese es el código de salida).';
    switch (fault.kind) {
        case 'read': return `El Orco de la memoria: se leyó donde no hay nada${at}. ${av}`;
        case 'write': return `El Orco de la memoria: se escribió donde no hay nada${at}. ${av}`;
        case 'write-ro': return `El Orco de la memoria: se escribió en una zona de solo lectura${at} (¿en la sección de código o en la .idata?). ${av}`;
        case 'exec': case 'exec-nx': return `El Orco de la memoria: el programa saltó a una dirección que no es código${at}. ¿Un ret con la pila desbalanceada (stdcall saca los argumentos solo)? ${av}`;
        case 'divide': return 'El Ogro de la división: dividiste por cero. Windows corta el programa: «Integer divide by zero» (C0000094h).';
        case 'overflow': return 'El Ogro de la división: el cociente no entra en el registro (¿te faltó poner EDX en 0 o usar cdq?). Windows corta el programa: «Integer overflow» (C0000095h).';
        case 'privileged': return 'Esa orden es del anillo 0 (el sistema): un programa común no la puede usar. «Privileged instruction» (C0000096h).';
        case 'interrupt': return `En Windows no se le habla al sistema con interrupciones (${fault.detail}): se llama a una función de KERNEL32 con invoke. ${av}`;
        case 'illegal': return `La CPU no entiende esos bytes como una orden${fault.detail ? ` (${fault.detail})` : ''}: «Illegal instruction» (C000001Dh).`;
        case 'trap': return 'Punto de parada (int3): sin un depurador, Windows corta el programa con «Breakpoint» (80000003h).';
        case 'api': return `La función ${fault.detail} existe en Windows, pero todavía no está en el Windows de mentira. Probala en la compu, o avisale al profe.`;
    }
    return fault.message;
}

export const hex = (v, digits = 8) => (v >>> 0).toString(16).toUpperCase().padStart(digits, '0');

// ── Una corrida entera (para comprobar una micro-misión) ────────────────────────────────────────────────

/**
 * Ensambla y corre de una vez.
 * @returns {{ output, error, ms, line?, creature?, exitCode? }}
 */
export function runX86(code, { stdin = '', checks = '', limit = LIMIT, timeout = 5000 } = {}) {
    const t0 = Date.now();
    let program;
    try {
        program = build(code);
    } catch (e) {
        const d = describeError(e);
        return { output: '', error: `${d.line ? `Línea ${d.line}: ` : ''}${d.message}${d.real ? `\n(${d.real})` : ''}`, ms: Date.now() - t0, line: d.line, creature: d.creature };
    }
    let proc;
    try {
        proc = createProcess(program, { stdin, eof: true });
    } catch (e) {
        return { output: '', error: loadMessage(e, program), ms: Date.now() - t0 };
    }
    let status = 'running';
    let done = 0;
    while (status === 'running' && done < limit) {
        status = proc.run(200_000);
        done += 200_000;
        if (Date.now() - t0 > timeout) break;
    }
    // En Windows los renglones terminan con 13, 10: se compara como en la consola, sin el 13.
    const output = proc.os === 'windows' ? proc.text.replace(/\r\n/g, '\n') : proc.text;
    if (status === 'running') return { output, error: 'Nova se quedó dando vueltas: el programa no terminó (¿un bucle sin salida?)', timedOut: true, ms: Date.now() - t0 };
    const report = checks ? stateReport(proc, checks, program) : '';
    const full = report ? (output ? `${output.replace(/\n$/, '')}\n${report}` : report) : output;
    if (status === 'fault') return { output: full, error: faultMessage(proc.fault), ms: Date.now() - t0, exitCode: proc.exitCode };
    return { output: full, error: null, ms: Date.now() - t0, exitCode: proc.exitCode };
}

// ── El informe de estado («Estado esperado») ─────────────────────────────────────────────────────────────

const REG_SIZE = Object.fromEntries([...REG32.map((r) => [r, 32]), ...REG16.map((r) => [r, 16]), ...REG8.map((r) => [r, 8]), ['eip', 32]]);

/**
 * Lee un renglón del estado esperado: «EAX = 2Ah», «ZF = 1», «dword [vida] = 100», «byte [letra] = 'A'»,
 * «código = 7» (el código de salida).
 */
export function parseStateLine(line) {
    const m = /^\s*(dword\s+|word\s+|byte\s+)?([^=]+?)\s*=\s*(.+?)\s*$/i.exec(line);
    if (!m) return null;
    const width = m[1] ? { dword: 32, word: 16, byte: 8 }[m[1].trim().toLowerCase()] : null;
    const name = m[2].trim();
    const lower = name.toLowerCase();
    const value = parseValue(m[3].trim());
    if (value === null) return null;
    if (REG_SIZE[lower]) return { name: name.toUpperCase(), kind: 'reg', size: REG_SIZE[lower], target: lower, value };
    if (lower in FLAG_BITS) return { name: name.toUpperCase(), kind: 'flag', size: 1, target: lower, value: value ? 1 : 0 };
    if (lower === 'código' || lower === 'codigo') return { name: 'código', kind: 'exit', size: 0, target: null, value };
    const mem = /^\[\s*(.+?)\s*\]$/.exec(name);
    if (mem) {
        const w = width ?? 32;
        return { name: `${{ 32: 'dword', 16: 'word', 8: 'byte' }[w]} [${mem[1]}]`, kind: 'mem', size: w, target: mem[1], value };
    }
    return null;
}

function parseValue(text) {
    const str = /^'(.)'$/.exec(text);
    if (str) return str[1].charCodeAt(0);
    const neg = text.startsWith('-');
    const t = neg ? text.slice(1) : text;
    let n = null;
    if (/^0x[0-9a-f]+$/i.test(t)) n = parseInt(t.slice(2), 16);
    else if (/^[0-9a-f]+h$/i.test(t)) n = parseInt(t.slice(0, -1), 16);
    else if (/^[01]+b$/i.test(t)) n = parseInt(t.slice(0, -1), 2);
    else if (/^[0-9]+$/.test(t)) n = parseInt(t, 10);
    if (n === null || Number.isNaN(n)) return null;
    return neg ? -n : n;
}

export function formatValue(value, size) {
    if (size === 1) return String(value ? 1 : 0);
    if (size === 0) return String(value);
    const masked = size === 32 ? value >>> 0 : value & (size === 16 ? 0xffff : 0xff);
    return `${hex(masked, size / 4)}h`;
}

/** El renglón normalizado (igual al que arma el servidor al importar). */
export function normalizeStateLine(line) {
    const p = parseStateLine(line);
    return p ? `${p.name} = ${formatValue(p.value, p.size)}` : null;
}

function snapshotCpu(proc) {
    const s = proc.snapshot;
    const fake = Object.create(Object.getPrototypeOf(proc.cpu));
    fake.r = s.r;
    fake.eip = s.eip;
    fake.eflags = s.eflags;
    return fake;
}

/** El estado como quedó al terminar, en el orden de lo que pide la micro-misión. */
export function stateReport(proc, checks, program) {
    // Con «fin:», los registros y las banderas de ese momento (la memoria, como quedó al final).
    const cpu = proc.snapshot ? snapshotCpu(proc) : proc.cpu;
    const lines = [];
    const symbols = new Map((program?.symbols ?? []).map((s) => [s.name, s.addr]));
    for (const raw of checks.split('\n')) {
        const p = parseStateLine(raw);
        if (!p) continue;
        let v;
        if (p.kind === 'reg') {
            const i32 = REG32.indexOf(p.target);
            const i16 = REG16.indexOf(p.target);
            const i8 = REG8.indexOf(p.target);
            if (p.target === 'eip') v = cpu.eip;
            else if (i32 >= 0) v = cpu.get(i32, 4);
            else if (i16 >= 0) v = cpu.get(i16, 2);
            else v = cpu.get(i8, 1);
        } else if (p.kind === 'flag') v = cpu[p.target];
        else if (p.kind === 'exit') v = proc.exitCode ?? 0;
        else {
            const m = /^(\w+)\s*(?:\+\s*(\d+))?$/.exec(p.target);
            const base = m ? symbols.get(m[1]) : undefined;
            if (base === undefined) { lines.push(`${p.name} = ?`); continue; }
            const addr = base + (m[2] ? Number(m[2]) : 0);
            try {
                v = proc.mem.read(addr, p.size / 8);
            } catch {
                v = 0;
            }
        }
        lines.push(`${p.name} = ${formatValue(v, p.size)}`);
    }
    return lines.length ? `${STATE_HEADER}\n${lines.join('\n')}` : '';
}
