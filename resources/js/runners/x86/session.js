// El tablero de Nova (D139): una ejecución de x86 que se puede mirar por dentro. Tiene la misma forma que la
// sesión del Gólem (runners/asm8086/session.js), así el código del tablero en app.js sirve para los dos: corre
// por tandas sin trabar la página, avanza de a una orden, salta una rutina entera, espera el teclado y arma lo
// que se ve: registros, banderas, consola, memoria, pila y la bitácora de llamadas al sistema.

import { build, deadlockMessage, describeError, frozenMessage, loopMessage, missionOf, faultMessage, stateReport, hex, readQword, LIMIT, MAX_OUTPUT, createProcess, loadMessage } from './index.js';
import { REG32 } from './cpu.js';
import { desktopOf } from './desktop.js';
import { REG64 } from './cpu64.js';

export const REGISTER_ORDER = ['eax', 'ebx', 'ecx', 'edx', 'esi', 'edi', 'ebp', 'esp'];
// En 64 bits (D139, fase 5), los dieciséis del anillo orbital de Supernova.
export const REGISTER_ORDER_64 = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15'];
export const FLAG_ORDER = ['zf', 'sf', 'cf', 'of', 'pf', 'af', 'df'];

export const FLAG_INFO = {
    zf: 'Cero: se prende si el resultado dio 0. Después de cmp, si los dos eran iguales.',
    sf: 'Signo: copia el bit más alto del resultado. Mirado con signo, 1 es negativo.',
    cf: 'Acarreo: se prende si la cuenta sin signo se pasó («me llevo uno») o tuvo que pedir prestado. Ahí cae también el bit que sale al correr.',
    of: 'Desborde: se prende si la cuenta con signo se pasó de rango (dos positivos que dan negativo, o al revés).',
    pf: 'Paridad: 1 si el byte bajo del resultado tiene una cantidad par de unos.',
    af: 'Acarreo auxiliar: del bit 3 al 4 (lo usan las cuentas en BCD).',
    if: 'Interrupciones: 1, la CPU atiende al reloj y al teclado; 0 (después de cli), hace oídos sordos.',
    df: 'Dirección: 0, las órdenes de cadena (movsb, stosb…) avanzan; 1, retroceden.',
};

// Qué banderas mira cada condición (para decir por qué saltó o no).
const CONDITIONS = [
    ['OF = 1', ['of']], ['OF = 0', ['of']], ['CF = 1', ['cf']], ['CF = 0', ['cf']], ['ZF = 1', ['zf']], ['ZF = 0', ['zf']],
    ['CF = 1 o ZF = 1', ['cf', 'zf']], ['CF = 0 y ZF = 0', ['cf', 'zf']], ['SF = 1', ['sf']], ['SF = 0', ['sf']],
    ['PF = 1', ['pf']], ['PF = 0', ['pf']], ['SF ≠ OF', ['sf', 'of']], ['SF = OF', ['sf', 'of']],
    ['ZF = 1 o SF ≠ OF', ['zf', 'sf', 'of']], ['ZF = 0 y SF = OF', ['zf', 'sf', 'of']],
];

const SEGMENTS = ['ES', 'CS', 'SS', 'DS', 'FS', 'GS'];
const ANSI = { 30: '#64748b', 31: '#f87171', 32: '#4ade80', 33: '#fde047', 34: '#60a5fa', 35: '#e879f9', 36: '#22d3ee', 37: '#ffffff' };
const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nibbles = (v, bits) => v.toString(2).padStart(bits, '0').replace(/(.{4})(?=.)/g, '$1 ');

export class X86Session {
    constructor(code, { stdin = '', checks = '' } = {}) {
        this.code = code;
        this.stdin = stdin;
        const mission = missionOf(checks);
        this.checks = mission.state;
        this.files = mission.files; // los otros archivos del proyecto (D139, fase 6)
        this.main = mission.main; // y cómo se llama el que se escribe en el editor
        this.proc = null;
        this.error = null;
        this.stopped = false;
        this.explain = null;
        this.pulse = {};
        this.trail = [];
        this.changed = { regs: new Set(), flags: new Set(), mem: new Set(), x: new Set(), st: false };
        this.logSeen = 0;
        this.memoryBase = null;
        this.memoryManual = false;
    }

    /** Ensambla y carga. Devuelve null si anduvo, o el error explicado. */
    start() {
        try {
            this.program = build(this.code, this);
        } catch (e) {
            this.error = describeError(e, this.main, this.code);
            return this.error;
        }
        try {
            this.proc = createProcess(this.program, { stdin: this.stdin, eof: false, terminal: true, paced: true });
        } catch (e) {
            this.error = { line: null, message: loadMessage(e, this.program), raw: '', real: '', creature: 'ogre' };
            return this.error;
        }
        this.windows = this.proc.os === 'windows';
        this.uefi = this.proc.os === 'uefi'; // el firmware de una PC moderna (bloque 2)
        this.pc = this.proc.os === 'pc' ? this.proc : null; // sin sistema (D139, fase 8): el ancho cambia mientras corre
        this.loaded = -1;
        this.locate();
        this.toMain();
        return null;
    }

    get long() {
        return this.proc.bits === 64;
    }

    get names() {
        return this.long ? REG64 : REG32;
    }

    /** Los bytes de un registro y de una dirección. */
    get width() {
        return this.long ? 8 : 4;
    }

    get flagNames() {
        return this.pc ? [...FLAG_ORDER, 'if'] : FLAG_ORDER;
    }

    /** Lo que está cargado: el programa y las bibliotecas armadas acá, cada una en su dirección. */
    modules() {
        if (this.pc) return [{ name: 'disco', base: this.pc.base, program: this.program }];
        const own = this.windows ? this.proc.modules : (this.proc.loader?.modules.filter((m) => !m.system) ?? [{ name: this.proc.name, base: 0 }]);
        return own.map((m, k) => ({ ...m, program: k === 0 ? this.program : this.program.built?.get([...(this.program.built?.keys() ?? [])].find((n) => n.toLowerCase() === m.name.toLowerCase())) }));
    }

    /** Dónde quedó cada renglón y cada etiqueta (de nuevo, si se cargó otra biblioteca). */
    locate() {
        const list = this.modules();
        if (list.length === this.loaded) return;
        this.loaded = list.length;
        this.lines = [];
        this.labels = [];
        this.parts = [];
        for (const m of list) {
            if (!m.program) continue;
            // Un .exe o una DLL de fasm traen las direcciones de su lugar preferido; un .so o un PIE, desde cero.
            const delta = m.pe ? m.base - m.pe.base : m.base - (m.elf && m.elf.type === 2 ? m.base : 0);
            this.parts.push({ ...m, delta });
            for (const e of m.program.lineMap) this.lines.push({ ...e, addr: Number(e.addr) + delta });
            for (const x of m.program.symbols) this.labels.push({ ...x, addr: x.addr + delta, program: m.program });
        }
        this.lines.sort((a, b) => a.addr - b.addr);
        this.labels.sort((a, b) => a.addr - b.addr);
        this.dataNames = new Map(this.labels.filter((x) => x.size).map((x) => [x.addr, x]));
    }

    /** Lo que corre antes de main (el arranque de la libc, los DllMain) no es del alumno: el paso a paso empieza en main. */
    toMain() {
        if (!this.program.main) return;
        const main = this.program.main + this.parts[0].delta;
        for (let n = 0; n < 20_000 && this.proc.cpu.eip !== main && !this.inMain(this.entryAt(this.proc.cpu.eip)); n++) {
            this.status = this.proc.run(1);
            if (this.status !== 'running') return;
        }
    }

    /** El contador de órdenes (para «Listo en N órdenes»). */
    get machine() {
        return this.proc ? { steps: this.proc.cpu.ticks } : null;
    }

    get waiting() {
        if (this.status === 'dialog') return 'dialog';
        return this.status === 'input' ? 'line' : null;
    }

    // ── Las ventanas (D139, fase 6) ──────────────────────────────────────────────────────────────────────

    get desktop() {
        return this.proc ? desktopOf(this.proc) : null;
    }

    /** El reloj del escritorio va con el de la PC. */
    sync() {
        const now = performance.now();
        if (this.desktop && this.realAt !== undefined) this.desktop.advance(now - this.realAt);
        this.realAt = now;
    }

    /** El programa duerme en GetMessage (o XNextEvent): hasta que se cumpla el plazo, la persona haga algo o lo paren. */
    async sleep() {
        this.sync();
        const { until, clock } = this.desktop;
        const ms = until === null ? null : Math.max(0, until - clock);
        await new Promise((r) => {
            this.wake = r;
            if (ms !== null) setTimeout(r, ms);
        });
        this.wake = null;
        this.sync();
    }

    /** Lo que hace la persona en una ventana del tablero: un clic, una tecla, tocar la X. */
    act(event) {
        if (!this.desktop) return;
        this.desktop.act(event);
        this.wake?.();
    }

    /** Si la ventana es de un juego de SDL2 o la pantalla de la PC: se maneja con el teclado. */
    get gaming() {
        return !!this.proc?.sdl || this.bare;
    }

    /** Una PC sin sistema: la de la BIOS o la de UEFI. */
    get bare() {
        return !!this.pc || !!this.uefi;
    }

    /** Las ventanas que se ven, con su hoja. */
    openWindows() {
        return (this.desktop?.visible() ?? []).map((w) => ({ id: w.id, title: w.text ?? w.title ?? '', width: w.surface.width, height: w.surface.height, surface: w.surface, game: this.gaming, pc: this.bare }));
    }

    /** Se quedó esperando un mensaje que no puede llegar: no hay ninguna ventana a la vista ni nada pendiente. */
    frozen() {
        return this.status === 'window' && this.desktop.until === null && this.desktop.next === null && !this.desktop.visible().length;
    }

    /** Windows: tocaron un botón de la MessageBox que estaba esperando. */
    press(id) {
        this.proc.press(id);
        this.status = 'running';
    }

    /** Una función de una biblioteca del sistema (KERNEL32, USER32, la libc…): vive afuera del programa. */
    apiAt(addr) {
        return this.proc.thunks?.get(addr) ?? null;
    }

    /** El renglón del programa (o del grimorio) donde está una dirección. */
    entryAt(addr) {
        let lo = 0;
        let hi = this.lines.length - 1;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            const e = this.lines[mid];
            if (addr < e.addr) hi = mid - 1;
            else if (addr >= e.addr + e.size) lo = mid + 1;
            else return e;
        }
        return null;
    }

    /** La etiqueta más cercana antes de una dirección: «imprimir_cadena», «inicio+12». */
    placeName(addr) {
        const api = this.apiAt(addr);
        if (api) return apiName(api);
        let best = null;
        for (const s of this.labels) {
            if (s.addr <= addr && !s.size) best = s;
            if (s.addr > addr) break;
        }
        if (!best) return hex(addr);
        return addr === best.addr ? best.name : `${best.name}+${addr - best.addr}`;
    }

    inMain(e) {
        return e && e.file === this.main;
    }

    currentLine() {
        const e = this.entryAt(this.proc?.cpu.eip);
        return this.inMain(e) ? (e.inner && e.innerFile === this.main ? e.inner : e.line) : null;
    }

    /** Si la próxima orden es un call, su dirección de vuelta (para «Saltar la rutina»). */
    nextCall() {
        const cpu = this.proc.cpu;
        if (this.pc) {
            const e = this.entryAt(cpu.eip);
            return e && /^\s*(?:[\w.?@]+:\s*)?(?:call|int)\b/i.test(e.text) ? cpu.eip + e.size : null;
        }
        try {
            let at = cpu.eip;
            if (this.long && (this.proc.mem.read8(at) & 0xf0) === 0x40) at++; // el prefijo REX de call r12
            const b = this.proc.mem.read8(at);
            if (b === 0xe8) return at + 5;
            // call [algo] (FF /2): también el de invoke, que llama a Windows
            if (b === 0xff && ((this.proc.mem.read8(at + 1) >> 3) & 7) === 2) {
                const e = this.entryAt(cpu.eip);
                if (e) return cpu.eip + e.size;
            }
        } catch {
            return null;
        }
        return null;
    }

    snapshot() {
        const cpu = this.proc.cpu;
        return { regs: this.names.map((_, n) => cpu.get(n, this.width)), sp: cpu.sp, flags: Object.fromEntries(this.flagNames.map((f) => [f, cpu[f]])), bits: this.proc.bits, eip: cpu.eip, out: this.proc.output.length, log: this.proc.log.length, x: cpu.x?.u8.slice(), seen: { ...cpu.xSeen }, st: cpu.st ? [...cpu.st] : null };
    }

    /** Una orden. Devuelve 'ok', 'halt' o 'input'. */
    step() {
        if (this.over) return 'halt';
        this.sync();
        const before = this.snapshot();
        const entry = this.entryAt(before.eip);
        const writes = new Map();
        this.proc.mem.watch = (addr, size) => {
            for (let i = 0; i < size; i++) if (!writes.has(addr + i)) writes.set(addr + i, null);
        };
        // Lo de antes de cada byte que se va a escribir (se mira antes, con el permiso de lectura).
        const mem = this.proc.mem;
        const origWrite = mem.write.bind(mem);
        mem.write = (addr, size, v) => {
            for (let i = 0; i < size; i++) {
                const a = this.long ? addr + i : (addr + i) >>> 0;
                if (!writes.has(a)) writes.set(a, mem.peek(a));
            }
            origWrite(addr, size, v);
        };
        // Si estaba esperando en una MessageBox, este paso es la vuelta de Windows.
        let api = this.apiAt(before.eip);
        try {
            this.status = this.proc.run(1);
            // Windows: no se entra a KERNEL32 de a una orden. El call y lo que hace Windows van en el mismo paso.
            const next = this.status === 'running' ? this.apiAt(this.proc.cpu.eip) : null;
            if (next) {
                api = next;
                this.status = this.proc.run(1);
            }
        } finally {
            delete mem.write;
            mem.watch = null;
        }
        if (this.status === 'input' || this.status === 'dialog') {
            this.explain = null;
            return 'input';
        }
        if (this.status === 'window' && !this.frozen()) {
            this.explain = null;
            return 'sleep';
        }
        this.locate();
        this.describe(entry, before, writes, false, api);
        return this.status === 'running' ? 'ok' : 'halt';
    }

    /** Ejecuta la rutina entera del call que sigue y frena al volver. */
    async stepOver(onTick = () => {}) {
        const back = this.nextCall();
        if (back === null) return this.step();
        const before = this.snapshot();
        const entry = this.entryAt(before.eip);
        const sp = this.proc.cpu.sp;
        let n = 0;
        while (!this.stopped) {
            this.status = this.proc.run(1);
            if (this.status !== 'running') break;
            if (this.proc.cpu.eip === back && this.proc.cpu.sp >= sp) break;
            if (++n % 50_000 === 0) {
                onTick();
                await new Promise((r) => setTimeout(r, 0));
            }
            if (n > LIMIT) return 'loop';
        }
        if (this.status === 'input' || this.status === 'dialog') return 'input';
        if (this.status === 'window' && !this.frozen()) return 'sleep';
        this.locate();
        this.describe(entry, before, new Map(), true);
        return this.status === 'running' ? 'ok' : 'halt';
    }

    describe(entry, before, writes, over = false, api = null) {
        const cpu = this.proc.cpu;
        const regs = [];
        this.changed = { regs: new Set(), flags: new Set(), mem: new Set(writes.keys()), x: new Set(), st: false };
        const digits = this.width * 2;
        this.names.forEach((name, n) => {
            const now = cpu.get(n, this.width);
            const was = before.regs[n] ?? 0;
            if (typeof now === typeof was ? now !== was : BigInt(now) !== BigInt(was)) {
                this.changed.regs.add(name);
                regs.push({ name: name.toUpperCase(), from: hex(was, digits), to: hex(now, digits) });
            }
        });
        const vectors = this.describeVectors(before);
        const flags = [];
        for (const f of this.flagNames) {
            if (cpu[f] !== before.flags[f]) {
                this.changed.flags.add(f);
                flags.push(`${f.toUpperCase()} ${before.flags[f]} → ${cpu[f]}`);
            }
        }
        const writeList = [];
        const seen = new Set();
        for (const [a, old] of writes) {
            if (a >= cpu.sp - 64 && a < cpu.sp + 256) continue; // la pila se ve en su pestaña
            const s = this.nameOf(a);
            const key = s ? s.name : a;
            if (seen.has(key)) continue;
            seen.add(key);
            writeList.push({ address: hex(a), name: s?.label ?? null, from: old === null ? '··' : hex(old, 2), value: hex(this.proc.mem.peek(a) ?? 0, 2) });
            if (writeList.length >= 6) break;
        }
        const calls = this.proc.log.slice(before.log).map((l) => logText(l));
        const printed = this.proc.output.length > before.out;
        let flow = null;
        // Una interrupción de afuera (el reloj, una tecla) se mete entre dos órdenes.
        const arrived = this.pc?.arrived;
        if (this.pc) this.pc.arrived = null;
        const text = arrived ? `(${arrived})` : entry?.text ?? (api ? `(${this.windows ? 'Windows' : libName(api.dll)}: ${api.name})` : this.stubText(before.eip));
        const mnem = (/^\s*(?:[\w.?@]+:\s*)?([a-z]+)/i.exec(text)?.[1] ?? '').toLowerCase();
        const fell = before.eip + (entry?.size ?? 0);
        if (this.pc) flow = this.machineFlow(mnem, before, fell, arrived, over);
        if (flow) {
            // ya está dicho
        } else if (this.long && mnem === 'syscall' && !over) {
            flow = { jumped: false, text: 'cruzó al sistema con syscall: la CPU guarda la vuelta en RCX y las banderas en R11, así que lo que había ahí se perdió' };
        } else if ((/^j|^loop|^call|^ret|^fastcall|^invoke/.test(mnem) || api) && !over) {
            const jumped = cpu.eip !== fell;
            const cc = /^j(n?[a-z]+)$/.exec(mnem);
            let why = '';
            const ccIndex = condIndex(mnem);
            if (ccIndex !== null) {
                const [cond, fl] = CONDITIONS[ccIndex];
                why = ` (mira ${cond}: ${fl.map((f) => `${f.toUpperCase()} = ${before.flags[f]}`).join(', ')})`;
            }
            const lost = this.lostVectors(before);
            if (api && this.uefi) flow = api.name === '(vuelta al firmware)' ? null : { jumped: false, text: `le pidió al firmware ${api.name}: los datos en RCX, RDX, R8 y R9, la respuesta en RAX (0 = anduvo); lo que había en RCX, RDX y R8 a R11 se perdió` };
            else if (api && !this.windows) flow = this.libraryFlow(api, before);
            else if (api?.name === '(callback)') flow = this.libraryFlow(api, before);
            else if (api && this.long) flow = { jumped: false, text: `le pidió a Windows ${api.name} (${api.dll.toUpperCase()}) con la convención de 64 bits: los datos en RCX, RDX, R8 y R9, la respuesta en RAX; lo que había en RCX, RDX y R8 a R11${lost ? ' (y en XMM0 a XMM5)' : ''} se perdió` };
            else if (api) flow = { jumped: false, text: `le pidió a Windows ${api.name} (${api.dll.toUpperCase()}): Windows sacó los argumentos de la pila (stdcall), dejó la respuesta en EAX y volvió acá abajo` };
            else if (mnem === 'invoke' || mnem === 'stdcall' || mnem === 'ccall' || mnem === 'cinvoke' || mnem === 'fastcall') {
                const target = this.proc.mem.peek(cpu.eip) === null ? null : cpu.eip;
                flow = cpu.eip !== fell && target ? { jumped: true, text: `pasó a ${this.placeName(cpu.eip)}` } : null;
            } else if (mnem.startsWith('call')) flow = { jumped: true, text: `llamó a ${this.placeName(cpu.eip)}: guardó en la pila la vuelta (${hex(fell)})` };
            else if (mnem.startsWith('ret')) flow = { jumped: true, text: `volvió a ${this.placeName(cpu.eip)} (sacó la dirección de la pila)` };
            else if (cc || mnem === 'jmp' || mnem.startsWith('loop')) flow = { jumped, text: jumped ? `saltó a ${this.placeName(cpu.eip)}${why}` : `no saltó: sigue abajo${why}` };
        }
        if (!flow && !entry && !over) flow = { jumped: true, text: `pasó a ${this.placeName(cpu.eip)}` };
        let bytes = '';
        try {
            if (entry) bytes = [...this.proc.mem.bytes(entry.addr, entry.size)].map((b) => hex(b, 2)).join(' ');
        } catch {
            bytes = '';
        }
        const library = entry && !this.inMain(entry) ? entry.file.replace(/^(\.\.\/)+/, '') : !entry && !api ? 'lo que agregó el enlazador' : null;
        this.explain = {
            text: over ? `${text}  (la rutina entera)` : text,
            library,
            regs,
            vectors,
            writes: writeList,
            flags,
            flow,
            calls,
            printed,
            bytes,
            address: entry ? hex(entry.addr) : null,
        };
        this.pulse = { console: printed, memory: writeList.length > 0, stack: cpu.sp !== before.sp, system: calls.length > 0, libraries: api?.name === '_dl_runtime_resolve' };
        if (entry) {
            this.trail.push({ n: (this.trail.at(-1)?.n ?? 0) + 1, line: this.inMain(entry) ? entry.line : null, text, where: library ? `${library}: ${this.placeName(entry.addr)}` : null, jump: flow?.jumped ? this.placeName(cpu.eip) : null });
            if (this.trail.length > 40) this.trail.shift();
        }
    }

    /** Lo propio de una PC sin sistema: interrupciones, cambios de modo y la CPU que duerme (D139, fase 8). */
    machineFlow(mnem, before, fell, arrived, over) {
        const { eip } = this.proc.cpu;
        const at = this.placeName(eip);
        if (arrived) return { jumped: true, text: `llegó ${arrived} entre dos órdenes: la CPU guardó por dónde iba (banderas, CS e IP) y fue a ${at}` };
        if (this.proc.bits !== before.bits) return { jumped: true, text: `el salto lejano cambió el ancho: la CPU pasa de ${before.bits} a ${this.proc.bits} bits y sigue en ${at}` };
        if (mnem === 'int' && !over) return eip === fell ? { jumped: false, text: 'le pidió un servicio a la BIOS, que hizo lo suyo y volvió acá abajo' } : { jumped: true, text: `la interrupción la atiende ${at}: guardó en la pila banderas, CS e IP` };
        if (/^iret/.test(mnem) && !over) return { jumped: true, text: `terminó de atender la interrupción y volvió a ${at}` };
        if (mnem === 'hlt') return { jumped: false, text: 'la CPU se durmió hasta que la despierte una interrupción (el reloj o una tecla)' };
        return null;
    }

    /** ¿La función a la que se llamó se llevó puesto algún XMM que el programa estaba usando? */
    lostVectors(before) {
        return Object.keys(before.seen).some((n) => !this.proc.cpu.xSeen[n]);
    }

    /** Los XMM (o YMM) y la pila del x87 que cambiaron con la última orden (D139, fase 7). */
    describeVectors(before) {
        const cpu = this.proc.cpu;
        const out = [];
        if (!before.x || !cpu.x) return out;
        for (let n = 0; n < 16; n++) {
            const was = before.x.subarray(n * 32, n * 32 + 32);
            const now = cpu.x.u8.subarray(n * 32, n * 32 + 32);
            if (!cpu.xSeen[n] || was.every((b, k) => b === now[k])) continue;
            this.changed.x.add(n);
            const { name, cells } = this.vector(n);
            out.push({ name, text: cells.map((c) => c.v).join(' ') });
        }
        if (cpu.st.length !== before.st.length || cpu.st.some((v, k) => !Object.is(v, before.st[k]))) {
            this.changed.st = true;
            out.push({ name: 'la pila del x87', text: cpu.st.length ? cpu.st.map((v, k) => `ST${k} = ${realText(v)}`).join(' · ') : 'vacía' });
        }
        return out;
    }

    /** Un XMM con sus casilleros, vistos como los usó el programa: 16 bytes, 4 float, 2 double… (o el doble, si es un YMM). */
    vector(n) {
        const { x, xSeen } = this.proc.cpu;
        const { lane, scalar, wide } = xSeen[n];
        const all = x.u8.subarray(n * 32, n * 32 + 32);
        const width = wide ? 32 : 16;
        const [size, label] = LANES[lane] ?? LANES.u8;
        const view = x[lane] ?? x.u8;
        const count = scalar ? 1 : width / size;
        const cells = Array.from({ length: count }, (_, k) => {
            const v = view[(n * 32) / size + k];
            return { v: lane === 'f32' ? realText(v, 7) : lane === 'f64' ? realText(v) : String(v), changed: this.changed.x.has(n) };
        });
        return { n, name: `${wide ? 'YMM' : 'XMM'}${n}`, cells, label: count === 1 ? label[0] : `${count} ${label[1]}`, columns: size === 1 ? 16 : width / size > 8 ? 8 : count, hex: Array.from(all.subarray(0, width), (b) => hex(b, 2)).join(' '), changed: this.changed.x.has(n) };
    }

    vectors() {
        const { xSeen } = this.proc.cpu;
        if (!xSeen) return [];
        return Object.keys(xSeen).filter((k) => k !== 'st').map(Number).sort((a, b) => a - b).map((n) => this.vector(n));
    }

    /** La pila del x87, desde el tope; null si el programa no la usó. */
    x87() {
        const { st, xSeen } = this.proc.cpu;
        return xSeen?.st ? { changed: this.changed.st, items: st.map((v, k) => ({ name: `ST${k}`, value: realText(v) })) } : null;
    }

    /** Qué hizo una función de la libc (o ld-linux), en criollo. */
    libraryFlow(api, before) {
        const at = this.placeName(this.proc.cpu.eip);
        const lost = this.lostVectors(before);
        if (api.name === '(callback)') return { jumped: true, text: `tu función terminó y la respuesta en RAX le llegó a la biblioteca; sigue en ${at}` };
        if (api.name === '_dl_runtime_resolve') return { jumped: true, text: `ld-linux buscó la función por su nombre y anotó su dirección en la GOT: la próxima vez, la PLT salta derecho a ${at}` };
        if (this.proc.callbacks.length && this.entryAt(this.proc.cpu.eip) && this.proc.cpu.sp < before.sp) return { jumped: true, text: `${api.name} llamó a una función tuya: ${at}` };
        return { jumped: false, text: `corrió ${api.name}, de ${libName(api.dll)}, con la convención System V: los datos en RDI, RSI, RDX, RCX, R8 y R9, la respuesta en RAX; lo que había en RCX, RDX, RSI, RDI y R8 a R11${lost ? ' (y en los XMM)' : ''} se perdió` };
    }

    /** Las órdenes que no escribió nadie del proyecto: los saltos de la PLT y el arranque. */
    stubText(addr) {
        const place = this.placeName(addr);
        const plt = /^(.+)@plt(\+\d+)?$/.exec(place);
        if (plt) return plt[2] === '+6' || plt[2] === '+11' ? `(la PLT de ${plt[1]}: todavía no se buscó, va a pedirla)` : `(la PLT: jmp al casillero de ${plt[1]} en la GOT)`;
        return place.startsWith('_start') ? '(el arranque que agregó gcc)' : '(la PLT: a buscar el nombre con ld-linux)';
    }

    nameOf(addr) {
        let best = null;
        for (const s of this.labels) {
            if (s.addr > addr) break;
            if (s.size) best = s;
        }
        if (!best) return null;
        return { name: best.name, label: addr === best.addr ? best.name : `${best.name}+${addr - best.addr}` };
    }

    async runToEnd(onTick = () => {}) {
        if (this.over) return 'halt';
        let from = this.proc.cpu.ticks; // desde la última vez que se durmió: un juego puede correr horas
        let frames = 0; // y uno sin SDL_Delay no se duerme nunca, pero muestra cuadros
        while (!this.stopped) {
            const start = this.proc.cpu.ticks;
            this.sync();
            this.status = this.proc.run(100_000);
            if (this.status === 'window' && !this.frozen()) {
                onTick(true);
                await this.sleep();
                from = this.proc.cpu.ticks;
                continue;
            }
            if (this.status !== 'running') break;
            if ((this.proc.sdl?.frames ?? 0) !== frames) {
                frames = this.proc.sdl.frames;
                from = this.proc.cpu.ticks;
            }
            if ((!this.bare && this.proc.cpu.ticks - from > LIMIT) || (!this.bare && this.proc.output.length > MAX_OUTPUT)) return 'loop'; // una PC prendida puede dar vueltas todo lo que quiera
            onTick();
            await new Promise((r) => setTimeout(r, 0));
            if (this.proc.cpu.ticks === start && !this.proc.family) break;
        }
        if (this.stopped) {
            this.stopped = false;
            return 'stopped';
        }
        this.explain = null;
        this.pulse = { console: this.proc.output.length > 0, system: true };
        return this.status === 'input' || this.status === 'dialog' ? 'input' : 'halt';
    }

    stop() {
        this.stopped = true;
        this.wake?.();
    }

    feed(text) {
        this.proc.feed(text);
        this.status = 'running';
    }

    /** Se terminó la entrada (Ctrl+D en Linux, Ctrl+Z en Windows): de acá en más, leer da 0 bytes. */
    endInput() {
        this.proc.eof = true;
        this.status = 'running';
    }

    /** Lo que mostró el programa y, si la micro-misión lo pide, el estado. */
    result() {
        // Se compara como texto: sin los colores de la consola ni el 13 de los renglones de Windows.
        const out = this.proc.text.replace(/\x1b\[[0-9;]*m/g, '').replace(/\r\n/g, '\n');
        const report = this.checks ? stateReport(this.proc, this.checks, this.program) : '';
        return report ? (out ? `${out.replace(/\n$/, '')}\n${report}` : report) : out;
    }

    /** ¿Terminó? También si quedó trabado para siempre: una ventana sin mensajes o un abrazo mortal. */
    get over() {
        return ['exit', 'fault', 'deadlock'].includes(this.status) || (this.status === 'window' && this.frozen());
    }

    loopMessage() {
        return loopMessage(this.proc);
    }

    endMessage() {
        if (this.status === 'window') return frozenMessage(this.proc);
        if (this.status === 'deadlock') return deadlockMessage(this.proc);
        if (this.status === 'fault') return faultMessage(this.proc.fault);
        return null;
    }

    // ── Lo que dibuja el tablero ─────────────────────────────────────────────────────────────────────────

    view() {
        const cpu = this.proc.cpu;
        const { long, width } = this;
        const registers = (long ? REGISTER_ORDER_64 : REGISTER_ORDER).map((name) => {
            const n = this.names.indexOf(name);
            const full = cpu.get(n, width);
            const v = cpu.get(n, 4);
            const r = { name: name.toUpperCase(), value: hex(full, width * 2), dec: String(full), signed: signedText(full), bin: nibbles(full, width * 8), changed: this.changed.regs.has(name) };
            if (long) {
                const half = n < 8 ? REG32[n].toUpperCase() : `R${n}D`;
                r.parts = `${half} ${hex(v)}`;
                r.more = n < 8
                    ? `${half} ${hex(v)} · ${half.slice(1)} ${hex(v & 0xffff, 4)} · ${n < 4 ? `${half[1]}H ${hex((v >>> 8) & 0xff, 2)} · ${half[1]}L` : `${half.slice(1)}L`} ${hex(v & 0xff, 2)}`
                    : `R${n}D ${hex(v)} · R${n}W ${hex(v & 0xffff, 4)} · R${n}B ${hex(v & 0xff, 2)}`;
            } else if (n < 4) {
                const x = name[1].toUpperCase();
                r.parts = `${x}X ${hex(v & 0xffff, 4)} · ${x}H ${hex((v >>> 8) & 0xff, 2)} · ${x}L ${hex(v & 0xff, 2)}`;
            } else r.parts = `${name.slice(1).toUpperCase()} ${hex(v & 0xffff, 4)}`;
            return r;
        });
        const entry = this.entryAt(cpu.eip);
        const api = this.apiAt(cpu.eip);
        registers.push({ name: long ? 'RIP' : 'EIP', value: hex(cpu.eip, width * 2), dec: String(cpu.eip), signed: null, bin: nibbles(cpu.eip, width * 8), changed: false, parts: this.placeName(cpu.eip) });
        const flags = this.flagNames.map((f) => ({ name: f.toUpperCase(), key: f, value: cpu[f], changed: this.changed.flags.has(f), info: FLAG_INFO[f] }));
        return {
            registers,
            vectors: this.vectors(),
            x87: this.x87(),
            flags,
            bits: this.proc.bits,
            eflags: hex(cpu.eflags),
            aligned: cpu.sp % 16 === 0,
            line: this.currentLine(),
            where: api ? `${this.windows ? api.dll.toUpperCase() : libName(api.dll)} · ${api.name}` : !entry && this.status !== 'exit' ? this.placeName(cpu.eip) : entry && !this.inMain(entry) ? `${entry.file.replace(/^(\.\.\/)+/, '')} · ${this.placeName(cpu.eip)}` : null,
            next: entry?.text ?? null,
            canStepOver: !this.over && this.nextCall() !== null,
            consoleHtml: this.consoleHtml(),
            memory: this.memory(),
            stack: this.stack(),
            log: this.proc.log.slice(-40).map((l, i, all) => ({ text: logText(l), fresh: this.proc.log.length - all.length + i >= this.logSeen })),
            logTotal: this.proc.log.length,
            explain: this.explain,
            pulse: this.pulse,
            trail: [...this.trail].reverse(),
            exitCode: this.status === 'exit' || this.status === 'fault' ? this.proc.exitCode : null,
            exitHex: this.windows && this.proc.exitCode > 0xffff ? `${hex(this.proc.exitCode)}h` : null,
            ended: this.over,
            os: this.proc.os,
            pc: this.pc ? this.machineView() : null,
            libraries: this.libraries(),
            dialog: this.proc.dialog ?? null,
            dialogs: this.proc.dialogs ?? [],
        };
    }

    /** El anillo 0: en qué modo está la CPU, sus registros de control, los segmentos, la GDT y la IDT (D139, fase 8). */
    machineView() {
        const pc = this.pc;
        const bit = (v, n) => (Math.floor(v / 2 ** n) % 2 ? 1 : 0);
        const rows = [];
        const guard = (f) => { try { return f(); } catch { return null; } };
        if (pc.gdtr.base) {
            for (let k = 0; k * 8 + 7 <= pc.gdtr.limit && k < 8; k++) {
                const [lo, hi] = [0, 4].map((d) => guard(() => pc.mem.read(pc.gdtr.base + k * 8 + d, 4)) ?? 0);
                const s = k ? guard(() => pc.descriptor(k * 8)) : null;
                rows.push({
                    sel: `${hex(k * 8, 2)}h`,
                    raw: `${hex(hi)}${hex(lo)}`,
                    text: !k ? 'la fila nula' : !s ? 'no es de código ni de datos, o no está presente' : `${s.code ? 'código' : `datos${s.writable ? ', se puede escribir' : ''}`}, ${s.long ? '64 bits' : s.big ? '32 bits' : '16 bits'}, desde ${hex(s.base)}h, ${s.limit >= 0xfffff ? `${(s.limit + 1) / 2 ** 20} MB` : `${s.limit + 1} bytes`}`,
                    used: pc.cr0 & 1 ? SEGMENTS.filter((_, n) => pc.seg[n].sel >> 3 === k && k).join(', ') : '',
                });
            }
        }
        return {
            mode: pc.mode,
            bits: pc.bits,
            halted: pc.halted,
            segments: SEGMENTS.map((name, n) => ({ name, sel: `${hex(pc.seg[n].sel, 4)}h`, base: `${hex(pc.seg[n].base)}h` })),
            controls: [
                { name: 'CR0', value: hex(pc.cr0), text: `modo protegido (PE, bit 0): ${bit(pc.cr0, 0)} · páginas (PG, bit 31): ${bit(pc.cr0, 31)}` },
                { name: 'CR3', value: hex(pc.cr3), text: pc.cr3 ? 'dónde empieza el mapa de páginas (la PML4)' : 'sin mapa de páginas' },
                { name: 'CR4', value: hex(pc.cr4), text: `direcciones largas (PAE, bit 5): ${bit(pc.cr4, 5)}` },
                { name: 'EFER', value: hex(pc.efer), text: `modo largo pedido (LME, bit 8): ${bit(pc.efer, 8)} · activo (LMA, bit 10): ${bit(pc.efer, 10)}` },
            ],
            a20: pc.ram.a20,
            pic: `IRQ 0 a 7 → interrupciones ${hex(pc.pic.base[0], 2)}h a ${hex(pc.pic.base[0] + 7, 2)}h · tapadas: ${[0, 1, 2, 3, 4, 5, 6, 7].filter((n) => pc.pic.mask[0] & (1 << n)).join(', ') || 'ninguna'}`,
            gdt: rows.length ? { at: `${hex(pc.gdtr.base)}h`, rows } : null,
            idt: pc.idt ? `IDT en ${hex(pc.idtr.base)}h, ${pc.idtr.limit + 1} bytes` : pc.cr0 & 1 ? 'todavía sin IDT: ninguna interrupción tiene quien la atienda' : 'modo real: las interrupciones salen de la tabla que está en la dirección 0',
        };
    }

    markLogSeen() {
        this.logSeen = this.proc.log.length;
    }

    consoleHtml() {
        const text = this.proc.text.replace(/\r/g, '');
        let html = '';
        let color = null;
        const parts = text.split(/\x1b\[([0-9;]*)m/);
        parts.forEach((p, i) => {
            if (i % 2 === 1) {
                const codes = p.split(';').map(Number);
                color = null;
                // 90 a 97: los mismos colores, en brillante (los que usa SetConsoleTextAttribute con el 8).
                for (const c of codes) color = ANSI[c] ?? ANSI[c - 60] ?? color;
                return;
            }
            if (!p) return;
            html += color ? `<span style="color:${color}">${escapeHtml(p)}</span>` : escapeHtml(p);
        });
        return html;
    }

    /** Las variables del programa: cada segmento de datos, renglones de 16 bytes con los nombres. */
    memory(rows = 8) {
        const mem = this.proc.mem;
        const segs = this.parts.flatMap((m, k) => m.program.segments.filter((s) => s.flags & 2).map((s) => ({ ...s, vaddr: s.vaddr + m.delta, of: k ? m.name : null })));
        const out = [];
        for (const s of segs) {
            const vars = this.labels.filter((l) => l.size && l.addr >= s.vaddr && l.addr < s.vaddr + s.size);
            const start = s.vaddr - (s.vaddr % 16);
            const lines = [];
            for (let a = start; a < s.vaddr + s.size && lines.length < rows * 4; a += 16) {
                const cells = [];
                let ascii = '';
                for (let k = 0; k < 16; k++) {
                    const addr = a + k;
                    const inside = addr >= s.vaddr && addr < s.vaddr + s.size;
                    const v = inside ? mem.peek(addr) : null;
                    cells.push({ v: v === null ? '  ' : hex(v, 2), changed: this.changed.mem.has(addr), start: this.dataNames.has(addr) ? this.dataNames.get(addr).name : null });
                    ascii += v !== null && v >= 32 && v < 127 ? String.fromCharCode(v) : '·';
                }
                lines.push({ addr: hex(a), cells, ascii });
            }
            out.push({ name: `${this.pc ? 'lo que vino del disco,' : s.name ? `sección ${s.name}` : 'segmento de datos'}${s.of ? ` de ${s.of}` : ''} en ${hex(s.vaddr)}`, lines, vars: vars.map((v) => ({ name: v.name, addr: hex(v.addr), size: v.size, value: this.varValue(v) })) });
        }
        return out;
    }

    varValue(v) {
        const real = v.real || this.proc.cpu.reals?.has(v.addr); // nació con coma (dd 9.8) o la guardó movss
        try {
            if (v.size === 8) {
                const q = readQword(this.proc.mem, v.addr);
                if (real) return `${hex(q, 16)}h = ${realText(doubleOf(q))}`;
                return `${hex(q, 16)}h = ${q}${signedText(q) ? ` (con signo: ${signedText(q)})` : ''}`;
            }
            const size = v.size === 1 || v.size === 2 || v.size === 4 ? v.size : 1;
            const raw = this.proc.mem.read(v.addr, size);
            if (real && size === 4) return `${hex(raw, 8)}h = ${realText(floatOf(raw), 7)}`;
            const extra = size === 1 && raw >= 32 && raw < 127 ? ` '${String.fromCharCode(raw)}'` : '';
            return `${hex(raw, size * 2)}h = ${raw}${extra}`;
        } catch {
            return '?';
        }
    }

    /** Las bibliotecas cargadas y los casilleros (la GOT o la IAT) por donde el programa llega a cada función. */
    libraries() {
        const system = this.windows ? [...this.proc.systemDlls.values()] : (this.proc.loader?.modules.filter((m) => m.system) ?? []);
        if (!system.length) return null;
        const w = this.width;
        const slots = this.parts.flatMap((m, k) => {
            const list = this.windows ? this.proc.modules[k]?.imports ?? [] : (m.program.got ?? []).map((g) => ({ ...g, addr: g.addr + m.delta }));
            return list.map((g) => {
                const v = Number(this.proc.mem.read(g.addr, w));
                // El casillero de la GOT, mientras nadie llamó, apunta de vuelta a la PLT del propio programa.
                const pending = !this.windows && v >= m.base && v < m.end;
                return { name: g.name, of: k ? m.name : null, addr: hex(g.addr), value: hex(v), pending, to: pending ? null : this.placeName(v), changed: this.changed.mem.has(g.addr) };
            });
        });
        return {
            table: this.windows ? 'IAT' : 'GOT',
            modules: [...this.parts.map((m, k) => ({ name: m.name, at: hex(m.base || Math.min(...m.program.segments.map((x) => x.vaddr)) & ~0xffff), kind: k ? 'tuya' : 'el programa' })), ...system.map((m) => ({ name: m.name, at: hex(m.base), kind: this.windows ? 'de Windows' : 'del sistema' }))],
            slots,
        };
    }

    /** La pila: desde ESP hacia arriba, de a 4 bytes (8 en 64 bits), con lo que parece una dirección de vuelta. */
    stack(max = 12) {
        const cpu = this.proc.cpu;
        const out = [];
        for (let k = 0; k < max; k++) {
            const step = this.pc ? this.pc.bits / 8 : this.width; // en modo real la pila va de a 2 bytes
            const a = this.long ? cpu.sp + k * 8 : (cpu.sp + k * step) >>> 0;
            let v;
            try {
                v = this.proc.mem.read(a, step);
            } catch {
                break;
            }
            const target = Number(v) + (this.pc ? this.pc.seg[1].base : 0);
            const code = this.entryAt(target);
            out.push({
                addr: hex(a),
                value: hex(v, step * 2),
                esp: k === 0,
                ebp: a === (this.pc && !this.long ? this.pc.seg[2].base + cpu.get(5, this.pc.seg[2].big ? 4 : 2) : Number(cpu.get(5, this.width))),
                note: code ? `vuelta a ${this.placeName(target)}` : null,
            });
        }
        return out;
    }
}

const libName = (dll) => (dll === 'el firmware' ? 'UEFI' : /^libc\.so/.test(dll) ? 'la libc' : /^ld-linux/.test(dll) ? 'ld-linux' : dll);
const apiName = (api) => (api.dll === 'el firmware' ? api.name : /\.dll$/i.test(api.dll) ? `${api.dll.replace(/\.dll$/i, '').toUpperCase()}.${api.name}` : `${api.name} (${libName(api.dll)})`);

// Los casilleros de un XMM: cuántos bytes ocupa cada uno y cómo se llaman (D139, fase 7).
const LANES = {
    u8: [1, ['un byte', 'bytes']], u16: [2, ['un word', 'words']], u32: [4, ['un dword', 'dwords']], i32: [4, ['un dword con signo', 'dwords con signo']],
    q: [8, ['un qword', 'qwords']], f32: [4, ['un float (lo de arriba no se usa)', 'floats']], f64: [8, ['un double (lo de arriba no se usa)', 'doubles']],
};

const pad = new DataView(new ArrayBuffer(8));
const floatOf = (v) => { pad.setUint32(0, v >>> 0); return pad.getFloat32(0); };
const doubleOf = (v) => { pad.setBigUint64(0, BigInt.asUintN(64, BigInt(v))); return pad.getFloat64(0); };

/** Un número con coma corto y claro; un float se muestra con 7 cifras, que son las que tiene de verdad. */
export function realText(v, digits = 17) {
    if (Number.isNaN(v)) return 'NaN';
    if (!Number.isFinite(v)) return v > 0 ? 'infinito' : '-infinito';
    return Object.is(v, -0) ? '-0' : String(digits < 17 ? Number(v.toPrecision(digits)) : v);
}

/** El valor leído con signo, solo si es negativo. */
function signedText(v) {
    const n = typeof v === 'bigint' ? BigInt.asIntN(64, v) : v | 0;
    return n < 0 ? String(n) : null;
}

function condIndex(mnem) {
    const map = { o: 0, no: 1, b: 2, c: 2, nae: 2, ae: 3, nb: 3, nc: 3, e: 4, z: 4, ne: 5, nz: 5, be: 6, na: 6, a: 7, nbe: 7, s: 8, ns: 9, p: 10, pe: 10, np: 11, po: 11, l: 12, nge: 12, ge: 13, nl: 13, le: 14, ng: 14, g: 15, nle: 15 };
    const m = /^j(.+)$/.exec(mnem);
    if (m && m[1] in map) return map[m[1]];
    return null;
}

/** Un renglón de la bitácora, como lo muestra strace: write(1, "Hola\n", 5) = 5 */
export function logText(l) {
    if (l.text) return l.text; // la PC sin sistema ya lo anota en criollo
    const ret = l.ret === null ? '?' : l.ret < 0 ? `${l.ret} (${ERRNO[-l.ret] ?? 'error'})` : String(l.ret);
    return `${l.pid ? `[hijo ${l.pid}] ` : ''}${l.name}(${l.args.join(', ')}) = ${ret}`;
}

const ERRNO = { 1: 'EPERM: no tenés permiso', 16: 'EBUSY: ya está ocupado', 19: 'ENODEV: no existe ese sistema de archivos', 2: 'ENOENT: no existe', 9: 'EBADF: número de archivo malo', 14: 'EFAULT: dirección mala', 17: 'EEXIST: ya existe', 22: 'EINVAL: valor inválido', 25: 'ENOTTY: no es una terminal', 29: 'ESPIPE', 38: 'ENOSYS: no existe esa llamada' };
