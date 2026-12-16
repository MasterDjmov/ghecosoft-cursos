// node:crypto en la caja (D142): hashes, HMAC y azar, con las cuentas de verdad (@noble/hashes). Alcanza para JWT con
// HS256, el ETag de Express y bcryptjs. Las firmas con par de llaves (RS256) no están.
import { Buffer } from 'buffer';
import { hmac } from '@noble/hashes/hmac';
import { md5, sha1 } from '@noble/hashes/legacy';
import { sha256, sha384, sha512 } from '@noble/hashes/sha2';
import { scrypt as scryptHash } from '@noble/hashes/scrypt';
import { pbkdf2 as pbkdf2Hash } from '@noble/hashes/pbkdf2';

const ALGORITHMS = { md5, sha1, sha256, sha384, sha512 };
const pick = (name) => {
    const found = ALGORITHMS[String(name).toLowerCase().replace('-', '').replace(/^rsa/, '')];
    if (!found) throw Object.assign(new Error('Digest method not supported'), { code: 'ERR_CRYPTO_INVALID_DIGEST' });
    return found;
};
const bytes = (data, encoding) => {
    if (data instanceof KeyObject) return data.bytes;
    if (typeof data === 'string') return Buffer.from(data, encoding ?? 'utf8');
    if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    throw Object.assign(new TypeError(`The "key" argument must be of type string or an instance of Buffer. Received ${data === null ? 'null' : typeof data}`), { code: 'ERR_INVALID_ARG_TYPE' });
};
const out = (value, encoding) => (encoding ? Buffer.from(value).toString(encoding) : Buffer.from(value));

class Digest {
    constructor(state) {
        this.state = state;
    }

    update(data, encoding) {
        this.state.update(bytes(data, encoding));
        return this;
    }

    digest(encoding) {
        return out(this.state.digest(), encoding);
    }
}

export class KeyObject {
    constructor(type, key) {
        this.type = type;
        Object.defineProperty(this, 'bytes', { value: key });
        if (type === 'secret') this.symmetricKeySize = key.length;
    }

    export() {
        return Buffer.from(this.bytes);
    }
}

export const createHash = (name) => new Digest(pick(name).create());
export const createHmac = (name, key) => new Digest(hmac.create(pick(name), bytes(key)));
export const createSecretKey = (key, encoding) => new KeyObject('secret', bytes(key, encoding));
const noPairs = () => {
    throw new Error('En la caja solo hay firmas con un secreto (HS256), no con un par de llaves.');
};
export const createPrivateKey = noPairs;
export const createPublicKey = noPairs;
export const createSign = noPairs;
export const createVerify = noPairs;
export const getHashes = () => Object.keys(ALGORITHMS);

export function randomBytes(size, done) {
    const value = Buffer.alloc(size);
    globalThis.crypto.getRandomValues(value);
    if (!done) return value;
    queueMicrotask(() => done(null, value));
}
export function randomInt(min, max, done) {
    if (max === undefined || typeof max === 'function') [min, max, done] = [0, min, max];
    const value = min + (randomBytes(4).readUInt32LE(0) % (max - min));
    if (!done) return value;
    queueMicrotask(() => done(null, value));
}
export const randomUUID = () => globalThis.crypto.randomUUID();
export function timingSafeEqual(a, b) {
    if (a.length !== b.length) throw Object.assign(new RangeError('Input buffers must have the same byte length'), { code: 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH' });
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
}
export const scryptSync = (password, salt, size, { N = 16384, r = 8, p = 1 } = {}) => Buffer.from(scryptHash(bytes(password), bytes(salt), { N, r, p, dkLen: size }));
export const scrypt = (password, salt, size, options, done = options) => queueMicrotask(() => done(null, scryptSync(password, salt, size, typeof options === 'object' ? options : {})));
export const pbkdf2Sync = (password, salt, rounds, size, name) => Buffer.from(pbkdf2Hash(pick(name), bytes(password), bytes(salt), { c: rounds, dkLen: size }));
export const webcrypto = globalThis.crypto;

export default {
    KeyObject, createHash, createHmac, createSecretKey, createPrivateKey, createPublicKey, createSign, createVerify, getHashes, randomBytes, randomInt, randomUUID,
    timingSafeEqual, scryptSync, scrypt, pbkdf2Sync, webcrypto,
};
