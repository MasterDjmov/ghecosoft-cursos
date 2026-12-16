// El Buffer de npm, más «base64url» (el alfabeto de los JWT), que en Node está y en ese paquete no.
import { Buffer } from '../../../node_modules/buffer/index.js';

const URL64 = /^base64url$/i;
const { from, isEncoding, byteLength } = Buffer;
const { toString } = Buffer.prototype;
const plain = (text) => String(text).replace(/-/g, '+').replace(/_/g, '/');
Buffer.from = (value, encoding, length) => (URL64.test(encoding) && typeof value === 'string' ? from(plain(value), 'base64') : from(value, encoding, length));
Buffer.isEncoding = (encoding) => URL64.test(encoding) || isEncoding(encoding);
Buffer.byteLength = (value, encoding) => (URL64.test(encoding) ? byteLength(plain(value), 'base64') : byteLength(value, encoding));
Buffer.prototype.toString = function toText(encoding, ...range) {
    return URL64.test(encoding) ? toString.call(this, 'base64', ...range).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') : toString.call(this, encoding, ...range);
};

export * from '../../../node_modules/buffer/index.js';
export { Buffer };
export default { Buffer };
