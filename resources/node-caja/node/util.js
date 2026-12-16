// node:util en la caja (D142): lo que usan Express y sus paquetes, y lo que usa el curso.
export function inspect(value) {
    return globalThis.__cajaInspect ? globalThis.__cajaInspect(value) : String(value);
}
inspect.custom = Symbol.for('nodejs.util.inspect.custom');

export function format(first, ...rest) {
    if (typeof first !== 'string') return [first, ...rest].map((v) => (typeof v === 'string' ? v : inspect(v))).join(' ');
    let i = 0;
    const text = first.replace(/%[sdifjoOc%]/g, (code) => {
        if (code === '%%') return '%';
        if (i >= rest.length) return code;
        const value = rest[i++];
        if (code === '%s') return typeof value === 'string' ? value : typeof value === 'object' ? inspect(value) : String(value);
        if (code === '%d' || code === '%f') return String(Number(value));
        if (code === '%i') return String(parseInt(value, 10));
        if (code === '%j') return JSON.stringify(value);
        if (code === '%c') return '';
        return inspect(value);
    });
    return [text, ...rest.slice(i).map((v) => (typeof v === 'string' ? v : inspect(v)))].join(' ');
}

export function inherits(child, parent) {
    Object.defineProperty(child, 'super_', { value: parent, writable: true, configurable: true });
    Object.setPrototypeOf(child.prototype, parent.prototype);
}

export function deprecate(fn) {
    return fn;
}

export function promisify(fn) {
    return (...args) => new Promise((resolve, reject) => {
        fn(...args, (error, value) => (error ? reject(error) : resolve(value)));
    });
}

export function callbackify(fn) {
    return (...args) => {
        const done = args.pop();
        fn(...args).then((value) => queueMicrotask(() => done(null, value)), (error) => queueMicrotask(() => done(error)));
    };
}

export const isDeepStrictEqual = (a, b) => same(a, b);

/** La igualdad de assert.deepStrictEqual (también la usa node:assert). */
export function same(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
    if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof RegExp) return String(a) === String(b);
    if (a instanceof Map || a instanceof Set) return a.size === b.size && same([...a], [...b]);
    if (a instanceof Error && (a.message !== b.message || a.name !== b.name)) return false;
    const keys = Reflect.ownKeys(a).filter((k) => Object.prototype.propertyIsEnumerable.call(a, k));
    const others = Reflect.ownKeys(b).filter((k) => Object.prototype.propertyIsEnumerable.call(b, k));
    if (Array.isArray(a) && a.length !== b.length) return false;
    return keys.length === others.length && keys.every((k) => others.includes(k) && same(a[k], b[k]));
}

export const types = {
    isDate: (v) => v instanceof Date,
    isRegExp: (v) => v instanceof RegExp,
    isPromise: (v) => v instanceof Promise,
    isNativeError: (v) => v instanceof Error,
    isUint8Array: (v) => v instanceof Uint8Array,
    isAnyArrayBuffer: (v) => v instanceof ArrayBuffer,
};
export const isArray = Array.isArray;
export const debuglog = () => () => {};
export const stripVTControlCharacters = (text) => String(text).replace(/\u001b\[[\d;]*m/g, '');
export const TextEncoder = globalThis.TextEncoder;
export const TextDecoder = globalThis.TextDecoder;

export default {
    inspect, format, inherits, deprecate, promisify, callbackify, isDeepStrictEqual, types, isArray, debuglog, stripVTControlCharacters, TextEncoder, TextDecoder,
};
