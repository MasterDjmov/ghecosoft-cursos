// Compara con fasm2 las órdenes de 16 bits y las del anillo 0 en los tres modos (D139, fase 8), orden por orden, como
// probar-codificador.mjs: que los bytes sean los mismos y que los dos rechacen las mismas. Correrlo después de tocar encoder.js.
//
//   node scripts/asm3264/probar-codificador16.mjs [cantidad] [semilla]

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { assemble } from '../../resources/js/runners/x86/assembler.js';

const FASM2 = join(homedir(), 'Programas/Cursos/FullCursos/28-Ensamblador-32-64/herramientas/bin/fasm2');
const COUNT = Number(process.argv[2] ?? 3000);
let seed = Number(process.argv[3] ?? 5);
const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * n); };
const pick = (a) => a[rnd(a.length)];

const R32 = ['eax', 'ecx', 'edx', 'ebx', 'esp', 'ebp', 'esi', 'edi'];
const R16 = ['ax', 'cx', 'dx', 'bx', 'sp', 'bp', 'si', 'di'];
const R8 = ['al', 'cl', 'dl', 'bl', 'ah', 'ch', 'dh', 'bh'];
const REGS = { 4: R32, 2: R16, 1: R8 };
const NAME = { 4: 'dword', 2: 'word', 1: 'byte' };
const IMMS = ['0', '1', '-1', '7', '127', '128', '-128', '255', '256', '1000', '0xFFFF', '0x7FFFFFFF', '0xFFFFFFFF', 'dato'];
const SEG = ['ds', 'es', 'ss', 'fs', 'gs'];
const D = () => pick(['', '', ' + 8', ' - 8', ' + 127', ' + 128', ' - 128', ' - 129', ' + 0x1234', ' + dato']);
const mem = () => {
    const seg = pick(['', '', '', 'es:', 'fs:', 'cs:']);
    const at = pick([
        () => 'dato', () => 'dato + 4', () => '0xB8000', () => `${pick(['bx', 'si', 'di', 'bp'])}${D()}`, () => `${pick(['bx', 'bp'])} + ${pick(['si', 'di'])}${D()}`,
        () => `${pick(R32)}${D()}`, () => `${pick(R32)} + ${pick(R32)}*${pick([1, 2, 4, 8])}${D()}`, () => pick(['ax', 'cx + si', 'bx*2', 'si + di']),
    ])();
    return `[${seg}${at}]`;
};
const rm = (s) => (rnd(2) ? pick(REGS[s]) : `${NAME[s]} ${mem()}`);
const CC = ['b', 'ae', 'e', 'ne', 'be', 'a', 's', 'l', 'ge', 'g'];

const system = (bits) => pick([
    () => `mov ${pick(SEG)}, ${pick([rm(2), mem(), pick(R32), 'ax'])}`,
    () => `mov ${pick([rm(2), mem(), pick(R32), 'ax'])}, ${pick([...SEG, 'cs'])}`,
    () => pick([`mov cr${pick([0, 2, 3, 4])}, ${pick(bits === 64 ? ['rax', 'r9', 'rbx', 'eax'] : ['eax', 'edi', 'ax'])}`, `mov ${pick(bits === 64 ? ['rax', 'r9', 'rbx', 'eax'] : ['eax', 'edi', 'ax'])}, cr${pick([0, 2, 3, 4])}`]),
    () => `${pick(['lgdt', 'lidt', 'sgdt', 'sidt', 'invlpg'])} ${mem()}`,
    () => pick(['rdmsr', 'wrmsr', 'cli', 'sti', 'hlt', 'iret', 'iretd', 'iretw', 'iretq', 'retf', 'retfq', 'clts', 'wbinvd', 'ltr ax', 'str ax', 'str eax', 'str bx', `str ${mem()}`, `str word ${mem()}`, `ltr word ${mem()}`, 'mov ds, 5', 'mov ds, es', 'int 13h', 'int3']),
    () => `in ${pick(['al', 'ax', 'eax', 'bl'])}, ${pick(['dx', '60h', '92h', '255', '256'])}`,
    () => `out ${pick(['dx', '60h', '0E9h', '501h', 'cx'])}, ${pick(['al', 'ax', 'eax', 'bl'])}`,
    () => pick(['jmp 8:dato', 'jmp 18h:0x7C10', 'jmp dword 8:dato', 'jmp word 8:dato', 'jmp 0FFFFh:0', 'call 8:dato', 'jmp 8:0xB8000', 'jmp far [dato]', 'call far [bx]', 'jmp far dword [dato]', 'jmp far word [dato]', 'jmp fword [dato]', 'call pword [dato]']),
])();

function common() {
    const s = pick([4, 2, 2, 1]);
    const r = () => pick(REGS[s]);
    return pick([
        () => `${pick(['add', 'or', 'adc', 'sbb', 'and', 'sub', 'xor', 'cmp', 'mov', 'test', 'xchg'])} ${pick([`${r()}, ${rm(s)}`, `${rm(s)}, ${r()}`])}`,
        () => `${pick(['add', 'or', 'and', 'sub', 'cmp', 'mov', 'mov', 'test'])} ${rm(s)}, ${pick(IMMS)}`,
        () => `${pick(['inc', 'dec', 'not', 'neg', 'mul', 'imul', 'div', 'idiv'])} ${rm(s)}`,
        () => `${pick(['push', 'pop'])} ${pick([rm(pick([2, 4])), pick(SEG)])}`,
        () => `push ${pick([pick(IMMS), `word ${pick(IMMS)}`, `dword ${pick(IMMS)}`])}`,
        () => `imul ${r()}, ${rm(s)}`, () => `imul ${r()}, ${rm(s)}, ${pick(IMMS)}`,
        () => `${pick(['shl', 'shr', 'sar', 'rol', 'ror', 'rcl'])} ${rm(s)}, ${pick(['1', '4', 'cl'])}`,
        () => `lea ${r()}, ${mem()}`, () => `${pick(['movzx', 'movsx'])} ${r()}, ${rm(pick([1, 2]))}`,
        () => `set${pick(CC)} ${rm(1)}`, () => `cmov${pick(CC)} ${r()}, ${rm(s)}`,
        () => `${pick(['bt', 'bts'])} ${rm(pick([4, 2]))}, ${pick(['3', r()])}`,
        () => `${pick(['call', 'jmp'])} ${rm(pick([2, 4]))}`,
        () => `${pick(['call', 'jmp', 'je', 'ja'])} ${pick(['0x7C10', '0x7C40', '0x7BF0', '0x7D00', '0x9000'])}`,
        () => `${pick(['loop', 'loopne', 'jcxz', 'jecxz'])} $ ${pick(['+ 16', '- 40', '+ 300'])}`,
        () => pick(['cdq', 'cwde', 'cbw', 'cwd', 'leave', 'pushf', 'popf', 'pushfd', 'popfd', 'rep stosb', 'rep movsw', 'rep stosd', 'repne scasb', 'lodsb', 'lodsw', 'stosw', 'cmpsb', 'ret', 'ret 4', 'cpuid', 'rdtsc', 'pusha', 'popa', 'pushad', 'popad', 'pushaw', 'xlatb', 'bswap ecx', 'bswap edi', 'enter 8, 0', 'lahf', 'cld', 'nop']),
    ])();
}

let bad = 0;
for (const bits of [16, 32, 64]) {
    const head = `format binary\nuse${bits}\norg 0x7C00\ndato = 0x7D20\n`;
    const lines = [...new Set(Array.from({ length: bits === 64 ? 400 : COUNT }, (_, k) => (bits === 64 || k % 4 === 0 ? system(bits) : common())))]
        .filter((l) => !(bits === 64 && /\[/.test(l) && (/\b(e[a-ds]|[a-d]x|[sb]p|[sd]i)/.test(l) || /cs:|es:/.test(l)))); // 64: solo direcciones simples
    const ours = new Map();
    for (const l of lines) {
        try { ours.set(l, Buffer.from(assemble(`${head}${l}\n`).image).toString('hex')); } catch (e) { ours.set(l, null); }
    }
    const dir = mkdtempSync(join(tmpdir(), 'cod16-'));
    writeFileSync(join(dir, 'a.asm'), head + lines.join('\n') + '\n');
    const r = spawnSync(FASM2, ['-e', '100000', 'a.asm', 'a.bin'], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 });
    const rejected = new Set([...(r.stdout + r.stderr).matchAll(/^a\.asm \[(\d+)\]/gm)].map((m) => lines[Number(m[1]) - 5]));
    const good = lines.filter((l) => !rejected.has(l));
    writeFileSync(join(dir, 'b.asm'), `format binary\nuse${bits}\ndato = 0x7D20\n${good.map((l, k) => `virtual at 0x7C00\nA${k}::\n${l}\nend virtual\ndb sizeof A${k}\nload V${k}: sizeof A${k} from A${k}:0x7C00\ndb V${k}`).join('\n')}\n`);
    execFileSync(FASM2, ['b.asm', 'b.bin'], { cwd: dir, stdio: 'pipe' });
    const bin = readFileSync(join(dir, 'b.bin'));
    rmSync(dir, { recursive: true });
    let at = 0;
    let here = 0;
    const say = (t) => { here++; if (here <= 40) console.log(`  ✘ ${bits}: ${t}`); };
    for (const l of good) {
        const n = bin[at];
        const real = bin.subarray(at + 1, at + 1 + n).toString('hex');
        at += 1 + n;
        if (ours.get(l) === null) say(`${l}: fasm2 la acepta (${real}) y el nuestro no`);
        else if (ours.get(l) !== real) say(`${l}: ${ours.get(l)} / fasm2: ${real}`);
    }
    for (const l of rejected) if (ours.get(l) !== null) say(`${l}: fasm2 la rechaza y el nuestro da ${ours.get(l)}`);
    console.log(`${bits} bits: ${lines.length} órdenes (${rejected.size} rechazadas por los dos), ${here} distintas`);
    bad += here;
}
process.exit(bad ? 1 : 0);
