// La memoria plana de la Constelación (D139): páginas de 4 KB con permisos, como las arma Linux o Windows.
// Leer o escribir donde no hay página (o escribir en una de solo lectura, o ejecutar datos) es la falla de
// segmento de verdad: el Orco del bestiario.

export const PAGE = 4096;
export const PERM = { X: 1, W: 2, R: 4 };

/** Una falla de la CPU que termina el programa con una señal (como la que manda el sistema). */
export class Fault extends Error {
    constructor(signal, kind, addr = null, detail = '') {
        super(kind);
        this.signal = signal; // 'SIGSEGV', 'SIGFPE', 'SIGILL', 'SIGTRAP'
        this.kind = kind; // 'read', 'write', 'exec', 'divide', 'overflow', 'illegal', 'privileged', 'trap'
        this.addr = addr;
        this.detail = detail;
    }
}

export class Memory {
    constructor() {
        this.pages = new Map(); // número de página → Uint8Array
        this.perms = new Map(); // número de página → PERM
        this.lastN = -1;
        this.lastP = null;
        this.watch = null; // (addr, size) al escribir: para iluminar lo que cambió en el tablero
    }

    /** Reserva las páginas que cubren [addr, addr + size) con estos permisos (suma permisos si ya había). */
    map(addr, size, perm) {
        const first = Math.floor(addr / PAGE);
        const last = Math.floor((addr + Math.max(size, 1) - 1) / PAGE);
        for (let n = first; n <= last; n++) {
            if (!this.pages.has(n)) this.pages.set(n, new Uint8Array(PAGE));
            this.perms.set(n, (this.perms.get(n) ?? 0) | perm);
        }
    }

    /** Reemplaza los permisos de las páginas que cubren [addr, addr + size) (mprotect / VirtualProtect);
     *  devuelve los permisos que tenía la primera página, para poder volver a ponerlos. */
    protect(addr, size, perm) {
        const first = Math.floor(addr / PAGE);
        const last = Math.floor((addr + Math.max(size, 1) - 1) / PAGE);
        const before = this.perms.get(first) ?? 0;
        for (let n = first; n <= last; n++) {
            if (!this.pages.has(n)) this.pages.set(n, new Uint8Array(PAGE));
            this.perms.set(n, perm);
        }
        return before;
    }

    isMapped(addr) {
        return this.pages.has(Math.floor(addr / PAGE));
    }

    /** La zona contigua de páginas con el mismo permiso (o el hueco libre) donde cae `addr`. Para VirtualQueryEx.
     *  Devuelve null si `addr` está en un hueco y ya no hay nada mapeado más arriba (el fin de la memoria). */
    regionAt(addr) {
        const first = Math.floor(addr / PAGE);
        if (this.pages.has(first)) {
            const perm = this.perms.get(first) ?? 0;
            let n = first;
            while (this.pages.has(n) && (this.perms.get(n) ?? 0) === perm) n++;
            return { base: first * PAGE, size: (n - first) * PAGE, mapped: true, perm };
        }
        let next;
        for (const n of this.pages.keys()) if (n > first && (next === undefined || n < next)) next = n;
        if (next === undefined) return null; // nada más arriba: el fin del espacio de direcciones
        return { base: first * PAGE, size: (next - first) * PAGE, mapped: false, perm: 0 };
    }

    permAt(addr) {
        return this.perms.get(Math.floor(addr / PAGE)) ?? 0;
    }

    page(addr, need) {
        const n = Math.floor(addr / PAGE);
        const p = this.pages.get(n);
        if (!p) throw new Fault('SIGSEGV', need === PERM.W ? 'write' : need === PERM.X ? 'exec' : 'read', addr);
        if (!(this.perms.get(n) & need)) {
            throw new Fault('SIGSEGV', need === PERM.W ? 'write-ro' : need === PERM.X ? 'exec-nx' : 'read', addr);
        }
        return p;
    }

    read8(addr, need = PERM.R) {
        return this.page(addr, need)[addr % PAGE];
    }

    write8(addr, v) {
        this.page(addr, PERM.W)[addr % PAGE] = v & 0xff;
    }

    read(addr, size, need = PERM.R) {
        addr >>>= 0;
        const off = addr % PAGE;
        if (off + size <= PAGE) {
            const p = this.page(addr, need);
            if (size === 1) return p[off];
            if (size === 2) return p[off] | (p[off + 1] << 8);
            return (p[off] | (p[off + 1] << 8) | (p[off + 2] << 16) | (p[off + 3] << 24)) >>> 0;
        }
        let v = 0;
        for (let i = size - 1; i >= 0; i--) v = v * 256 + this.read8((addr + i) >>> 0, need);
        return v >>> 0;
    }

    write(addr, size, v) {
        addr >>>= 0;
        // Primero se comprueba todo: una escritura que falla a mitad no deja nada escrito.
        this.page(addr, PERM.W);
        if ((addr % PAGE) + size > PAGE) this.page((addr + size - 1) >>> 0, PERM.W);
        for (let i = 0; i < size; i++) {
            this.write8((addr + i) >>> 0, v & 0xff);
            v = Math.floor(v / 256);
        }
        this.watch?.(addr, size);
    }

    /** Copia bytes sin mirar permisos (lo usa el cargador). */
    load(addr, bytes) {
        for (let i = 0; i < bytes.length; i++) {
            const a = addr + i;
            this.pages.get(Math.floor(a / PAGE))[a % PAGE] = bytes[i];
        }
    }

    /** Lee bytes para el sistema (write, open…); falla como el sistema si no se puede leer. */
    bytes(addr, len) {
        const out = new Uint8Array(len);
        for (let i = 0; i < len; i++) out[i] = this.read8((addr + i) >>> 0);
        return out;
    }

    /** Lee un texto terminado en 0 (nombres de archivo). */
    cstring(addr, max = 4096) {
        const out = [];
        for (let i = 0; i < max; i++) {
            const b = this.read8((addr + i) >>> 0);
            if (b === 0) break;
            out.push(b);
        }
        return new TextDecoder().decode(new Uint8Array(out));
    }

    /** El largo de un texto terminado en 0. */
    cstringLength(addr, max = 4096) {
        for (let i = 0; i < max; i++) if (this.read8(addr + i) === 0) return i;
        return max;
    }

    /** Lee sin fallar (para el tablero): null si no hay página. */
    peek(addr) {
        const p = this.pages.get(Math.floor(addr / PAGE));
        return p ? p[addr % PAGE] : null;
    }
}

/** La memoria de un programa de 64 bits: igual, con direcciones de hasta 47 bits (arriba de eso no hay nada). */
export class Memory64 extends Memory {
    read(addr, size, need = PERM.R) {
        const off = addr % PAGE;
        if (off + size <= PAGE) {
            const p = this.page(addr, need);
            if (size === 1) return p[off];
            if (size === 2) return p[off] | (p[off + 1] << 8);
            const lo = (p[off] | (p[off + 1] << 8) | (p[off + 2] << 16) | (p[off + 3] << 24)) >>> 0;
            if (size === 4) return lo;
            const hi = (p[off + 4] | (p[off + 5] << 8) | (p[off + 6] << 16) | (p[off + 7] << 24)) >>> 0;
            return hi === 0 ? BigInt(lo) : (BigInt(hi) << 32n) | BigInt(lo);
        }
        let v = 0n;
        for (let i = size - 1; i >= 0; i--) v = (v << 8n) | BigInt(this.read8(addr + i, need));
        return size === 8 ? v : Number(v);
    }

    write(addr, size, v) {
        this.page(addr, PERM.W);
        if ((addr % PAGE) + size > PAGE) this.page(addr + size - 1, PERM.W);
        if (size === 8) {
            const lo = Number(v & 0xffffffffn);
            const hi = Number((v >> 32n) & 0xffffffffn);
            for (let i = 0; i < 4; i++) {
                this.write8(addr + i, lo >>> (8 * i));
                this.write8(addr + 4 + i, hi >>> (8 * i));
            }
        } else for (let i = 0; i < size; i++) this.write8(addr + i, v >>> (8 * i));
        this.watch?.(addr, size);
    }

    read64(addr, need = PERM.R) {
        return this.read(addr, 8, need);
    }

    write64(addr, v) {
        this.write(addr, 8, BigInt.asUintN(64, v));
    }

    bytes(addr, len) {
        const out = new Uint8Array(len);
        for (let i = 0; i < len; i++) out[i] = this.read8(addr + i);
        return out;
    }

    cstring(addr, max = 4096) {
        const out = [];
        for (let i = 0; i < max; i++) {
            const b = this.read8(addr + i);
            if (b === 0) break;
            out.push(b);
        }
        return new TextDecoder().decode(new Uint8Array(out));
    }
}
