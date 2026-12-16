// node:assert/strict en la caja (D142), con lo que usa el curso y los mensajes en español.
import { inspect, same } from './util.js';

export class AssertionError extends Error {
    constructor({ message, actual, expected, operator }) {
        super(message);
        Object.assign(this, { name: 'AssertionError', code: 'ERR_ASSERTION', actual, expected, operator });
    }
}
const check = (passed, message, text, actual, expected, operator) => {
    if (passed) return;
    if (message instanceof Error) throw message;
    throw new AssertionError({ message: message ? `${message} (${text()})` : text(), actual, expected, operator });
};

function assert(value, message) {
    check(value, message, () => `se esperaba algo verdadero y llegó ${inspect(value)}`, value, true, '==');
}
assert.ok = (value, message) => assert(value, message);
assert.equal = (actual, expected, message) => check(Object.is(actual, expected), message, () => `se esperaba ${inspect(expected)} y llegó ${inspect(actual)}`, actual, expected, 'strictEqual');
assert.notEqual = (actual, expected, message) => check(!Object.is(actual, expected), message, () => `no tenía que ser ${inspect(expected)}`, actual, expected, 'notStrictEqual');
assert.deepEqual = (actual, expected, message) => check(same(actual, expected), message, () => `se esperaba ${inspect(expected)} y llegó ${inspect(actual)}`, actual, expected, 'deepStrictEqual');
assert.notDeepEqual = (actual, expected, message) => check(!same(actual, expected), message, () => `no tenía que ser igual a ${inspect(expected)}`, actual, expected, 'notDeepStrictEqual');
assert.strictEqual = assert.equal;
assert.notStrictEqual = assert.notEqual;
assert.deepStrictEqual = assert.deepEqual;
assert.notDeepStrictEqual = assert.notDeepEqual;
assert.match = (text, pattern, message) => check(pattern.test(text), message, () => `${inspect(text)} no cumple ${pattern}`, text, pattern, 'match');
assert.doesNotMatch = (text, pattern, message) => check(!pattern.test(text), message, () => `${inspect(text)} no tenía que cumplir ${pattern}`, text, pattern, 'doesNotMatch');
assert.fail = (message = 'Failed') => check(false, null, () => message);
const fits = (error, expected) => {
    if (!expected || typeof expected === 'string') return true;
    if (expected instanceof RegExp) return expected.test(String(error));
    if (typeof expected === 'function') return expected.prototype instanceof Error || expected === Error ? error instanceof expected : expected(error) === true;
    return Object.entries(expected).every(([key, value]) => (value instanceof RegExp ? value.test(error?.[key]) : same(error?.[key], value)));
};
const thrown = (error, expected, message) => check(fits(error, expected), message, () => `el error no es el esperado: ${error?.name ?? 'Error'}: ${error?.message ?? error}`, error, expected, 'throws');
assert.throws = (fn, expected, message) => {
    try {
        fn();
    } catch (error) {
        thrown(error, expected, message);
        return;
    }
    check(false, message, () => 'tenía que lanzar un error y no lo lanzó');
};
assert.doesNotThrow = (fn) => fn();
assert.rejects = async (promise, expected, message) => {
    try {
        await (typeof promise === 'function' ? promise() : promise);
    } catch (error) {
        thrown(error, expected, message);
        return;
    }
    check(false, message, () => 'tenía que fallar y no falló');
};
assert.doesNotReject = async (promise) => {
    await (typeof promise === 'function' ? promise() : promise);
};
assert.AssertionError = AssertionError;
assert.strict = assert;

export const {
    ok, equal, notEqual, deepEqual, notDeepEqual, strictEqual, notStrictEqual, deepStrictEqual, notDeepStrictEqual, match, doesNotMatch, fail, throws,
    doesNotThrow, rejects, doesNotReject, strict,
} = assert;
export default assert;
