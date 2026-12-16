// Lo que los paquetes de Node esperan encontrar como global (lo inyecta scripts/build-node-toolchain.mjs).
import { Buffer } from 'buffer';
import process from './process.js';

const setImmediate = (fn, ...args) => globalThis.setTimeout(fn, 0, ...args);

export { Buffer, process, setImmediate };
export const global = globalThis;
