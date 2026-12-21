// Las llamadas que atiende el sistema de mentira (D139, fase 6): las funciones de las bibliotecas (la libc, KERNEL32,
// MSVCRT…) están escritas en JavaScript, en páginas que no se pueden ejecutar. Cuando el programa salta a una, la CPU
// falla, y acá se leen los datos según la convención de cada sistema, se hace lo que pide y se vuelve.
//
// Una función que a su vez llama al programa (qsort con su comparación, Windows con el WndProc) es un generador:
// «yield { call, args }» corre la función del programa y sigue con lo que devolvió.

import { Fault } from './memory.js';

export class Exit {
    constructor(code) {
        this.code = code;
    }
}

/** El programa espera algo de afuera: 'input' (una línea), 'dialog' (un botón), 'window' (un mensaje)… */
export class Block {
    constructor(kind = 'input') {
        this.kind = kind;
    }
}

const M64 = 0xffffffffffffffffn;
const INVALID = 0xffffffff;

// Cómo viajan los datos en cada convención (D139, fase 5): los registros, la sombra y qué registros vuelven rotos.
const CONVENTIONS = {
    sysv: { regs: [7, 6, 2, 1, 8, 9], shadow: 0, trash: [[1, 0n], [2, 0n], [6, 0x7ffff7e1b723n], [7, 0x7ffff7e1c710n], [8, 0n], [9, 0x7ffff7fc9040n], [10, 0x7ffff7c0dee0n], [11, 0x246n]] },
    ms64: { regs: [1, 2, 8, 9], shadow: 32, trash: [[1, 0x7ffd5a3d0f84n], [2, 0n], [8, 0x14fe08n], [9, 0x7ffd58a1c3d0n], [10, 0n], [11, 0x246n]] },
};

/** De los 64 bits del registro al valor que mira la función. */
function convert(v, kind) {
    switch (kind) {
        case 'd': case 'u': return Number(v & 0xffffffffn); // DWORD, unsigned
        case 'i': return Number(BigInt.asIntN(32, v)); // int
        case 'l': return BigInt.asIntN(64, v); // int64_t
        case 'r': return v; // tal cual
        case 'h': return v === M64 ? INVALID : Number(v); // una manija: -1 es INVALID_HANDLE_VALUE
        default: return Number(v); // una dirección o un tamaño
    }
}

/** Lo que comparten LinuxProcess y WindowsProcess. */
export const Native = (Base) => class extends Base {
    initCalls() {
        this.thunks = new Map(); // dirección → { dll, name, fn }
        this.callbacks = []; // las funciones de JavaScript que esperan que vuelva una del programa
        this.callbackReturn = null; // a dónde vuelve esa función (cada sistema pone la suya)
    }

    /** Ejecuta hasta `limit` órdenes; si el programa lanzó otros procesos, también a ellos (processes.js). */
    run(limit = 100_000) {
        const status = this.runSelf(limit);
        return this.family ? this.family.turn(this, status) : status;
    }

    get convention() {
        return this.os === 'linux' ? CONVENTIONS.sysv : CONVENTIONS.ms64; // UEFI habla como Windows
    }

    /** Corre la función que está en esa dirección. */
    callNative(thunk) {
        if (thunk.name === '(callback)') return this.returned();
        if (thunk.name === '(remote-return)') { this.remoteResult = this.cpu.q[0]; this.remoteDone = true; throw new Block('remote-done'); }
        if (thunk.name === '_dl_runtime_resolve') return this.loader.resolve();
        const { fn, name, dll } = thunk;
        if (!fn) {
            this.note(name, ['…'], this.os === 'uefi' ? 'no está en el firmware de mentira' : this.os === 'windows' ? 'no está en el Windows de mentira' : 'no está en la libc de mentira');
            throw new Fault('SIGILL', 'api', this.cpu.start, this.os === 'uefi' ? name : `${name} (${this.os === 'windows' ? dll.toUpperCase() : dll})`);
        }
        const long = this.bits === 64;
        const cpu = this.cpu;
        const sp = long ? Number(cpu.q[4]) : cpu.r[4];
        const { regs, shadow } = this.convention;
        const kinds = fn.s ?? '';
        const count = fn.n ?? kinds.length;
        // El call dejó la vuelta en la pila: al entrar, RSP tiene que terminar en 8.
        if (long && sp % 16 !== 8 && !fn.leaf) throw new Fault('SIGSEGV', 'misaligned', sp, name);
        const ret = long ? Number(this.mem.read(sp, 8)) : this.mem.read(sp, 4);
        const raw = (k) => {
            if (!long) return BigInt(this.mem.read(sp + 4 + 4 * k, 4));
            return k < regs.length ? cpu.q[regs[k]] : this.mem.read(sp + 8 + shadow + 8 * (k - regs.length), 8);
        };
        const arg = (k, kind = kinds[k]) => convert(raw(k), kind);
        const args = Array.from({ length: count }, (_, k) => arg(k));
        const frame = { fn, name, sp, ret, count };
        const result = fn.f.call(this, args, arg);
        if (result && typeof result.next === 'function') return this.advance(result, frame);
        this.finish(frame, result);
    }

    advance(gen, frame, value) {
        const r = gen.next(value);
        if (r.done) return this.finish(frame, r.value);
        this.callbacks.push({ gen, frame });
        this.enter(r.value.call, r.value.args, frame.sp);
    }

    /** Llama a una función del programa desde afuera: los datos en su lugar, la pila alineada y la vuelta apilada. */
    enter(addr, args, from) {
        const cpu = this.cpu;
        if (this.bits !== 64) {
            let sp = (from - 32) >>> 0;
            for (const a of [...args].reverse()) { sp -= 4; this.mem.write(sp, 4, Number(BigInt.asUintN(32, BigInt(a)))); }
            sp -= 4;
            this.mem.write(sp, 4, this.callbackReturn);
            cpu.r[4] = sp >>> 0;
        } else {
            const { regs, shadow } = this.convention;
            const extra = Math.max(0, args.length - regs.length);
            let sp = from - 128 - shadow - 8 * extra;
            sp -= sp % 16;
            args.forEach((a, k) => {
                const v = BigInt.asUintN(64, BigInt(a));
                if (k < regs.length) cpu.q[regs[k]] = v;
                else this.mem.write(sp + shadow + 8 * (k - regs.length), 8, v);
            });
            sp -= 8;
            this.mem.write(sp, 8, BigInt(this.callbackReturn));
            cpu.q[4] = BigInt(sp);
        }
        cpu.eip = addr;
    }

    /** La dirección a la que «vuelve» un hilo remoto: una página que no se puede ejecutar, con su marca. */
    remoteReturn() {
        if (this._remoteReturn == null) {
            this._remoteReturn = (this.callbackReturn ?? 0) + 8;
            this.thunks.set(this._remoteReturn, { dll: '(sistema)', name: '(remote-return)' });
        }
        return this._remoteReturn;
    }

    /**
     * Corre startAddr(arg) EN ESTE proceso hasta que vuelve, y devuelve RAX (64 bits). Lo usan
     * CreateRemoteThread (el hilo nuevo de la aldea) y el ptrace que teledirige: el hilo principal está
     * quieto (bloqueado esperando el Enter), así que se guarda su estado, se corre la llamada en su misma
     * memoria (el gancho queda puesto) y se le devuelve todo como estaba.
     */
    runRemoteCall(startAddr, arg) {
        const cpu = this.cpu;
        const saved = cpu.saved();
        const savedCb = this.callbacks;
        const savedDone = this.remoteDone;
        const savedRes = this.remoteResult;
        this.callbacks = [];
        const SENT = this.remoteReturn();
        const reg0 = this.convention.regs[0]; // RCX en Windows, RDI en Linux
        let sp = Number(cpu.q[4]) - 512; // lejos de lo que el hilo principal tenía en su pila
        sp -= sp % 16;
        sp -= 8; // al entrar a la función, RSP tiene que terminar en 8 (la vuelta que apilaría el call)
        this.mem.write(sp, 8, BigInt(SENT));
        cpu.q[4] = BigInt(sp);
        cpu.q[reg0] = BigInt.asUintN(64, BigInt(arg));
        cpu.eip = startAddr;
        this.remoteDone = false;
        this.remoteResult = 0n;
        for (let guard = 0; !this.remoteDone && guard < 200; guard++) {
            const s = this.runSelf(500_000);
            if (this.remoteDone || s === 'exit' || s === 'fault') break;
            if (s !== 'running') break; // input/window/… no debería pasar al cargar una biblioteca
        }
        const result = this.remoteResult;
        cpu.q.set(saved.q);
        cpu.x.u8.set(saved.x);
        cpu.st = saved.st;
        cpu.eflags = saved.eflags;
        cpu.eip = saved.eip;
        this.callbacks = savedCb;
        this.remoteDone = savedDone;
        this.remoteResult = savedRes;
        return result;
    }

    /** Volvió la función del programa: sigue la de JavaScript que la había llamado. */
    returned() {
        const { gen, frame } = this.callbacks.pop();
        const value = this.bits === 64 ? this.cpu.q[0] : BigInt(this.cpu.r[0]);
        this.advance(gen, frame, value);
    }

    finish({ fn, sp, ret, count }, result) {
        const cpu = this.cpu;
        if (this.bits !== 64) {
            cpu.r[0] = Number(BigInt.asUintN(32, BigInt(result ?? 0)));
            cpu.eip = ret >>> 0;
            cpu.r[4] = (sp + 4 + (fn.cdecl ? 0 : 4 * count)) >>> 0;
            return;
        }
        const { shadow, trash } = this.convention;
        if (!fn.leaf) {
            // La sombra es de la función: guarda ahí lo que quiere. Y los registros volátiles vuelven con cualquier cosa.
            if (shadow) [cpu.q[3], cpu.q[6], cpu.q[7], cpu.q[1]].forEach((v, k) => this.mem.write(sp + 8 + 8 * k, 8, v));
            for (const [n, v] of trash) cpu.q[n] = v;
            // Los XMM que no hay que conservar (todos en Linux; en Windows, XMM0 a XMM5) y lo de arriba de cada YMM.
            for (let n = 0; n < 16; n++) cpu.x.q.fill(0x5555555555555555n, 4 * n + (shadow && n > 5 ? 2 : 0), 4 * n + 4);
            for (const n of Object.keys(cpu.xSeen)) if (n !== 'st' && !(shadow && n > 5)) delete cpu.xSeen[n]; // lo que había se perdió
        }
        const v = result ?? 0;
        if (fn.r === 'p' || fn.r === 'l') cpu.q[0] = BigInt.asUintN(64, BigInt(v));
        else if (fn.r === 'h') cpu.q[0] = v === INVALID ? M64 : BigInt(v);
        else cpu.set(0, 4, Number(v) >>> 0);
        cpu.eip = ret;
        cpu.q[4] = BigInt(sp + 8);
    }
};
