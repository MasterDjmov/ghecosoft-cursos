// node:fs en la caja (D142): una carpeta de mentira, /proyecto, con los archivos de la consigna. Lo que se escribe vive
// mientras dura la ejecución.
import { Buffer } from 'buffer';
import { Readable } from 'readable-stream';

const ROOT = '/proyecto';
const files = new Map();

/** La caja carga acá los archivos del proyecto: { 'base/central.sql': '…' }. */
export function cargar(project) {
    files.clear();
    for (const [name, text] of Object.entries(project)) files.set(`${ROOT}/${name}`, Buffer.from(String(text)));
}

/** Los nombres de los archivos que hay ahora, para el tablero. */
export const archivos = () => [...files.keys()].map((name) => name.slice(ROOT.length + 1)).sort();

function full(path) {
    let text = path instanceof URL || (path && typeof path === 'object' && path.href) ? decodeURIComponent(path.pathname) : String(path);
    if (!text.startsWith('/')) text = `${ROOT}/${text}`;
    const out = [];
    for (const part of text.split('/')) {
        if (part === '..') out.pop();
        else if (part && part !== '.') out.push(part);
    }
    return `/${out.join('/')}`;
}
const fail = (code, text, syscall, path) => Object.assign(new Error(`${code}: ${text}, ${syscall} '${path}'`), { code, syscall, path, errno: { ENOENT: -2, EISDIR: -21, EEXIST: -17, ENOTDIR: -20 }[code] });
const isDir = (path) => path === ROOT || path === '/' || folders.has(path) || [...files.keys()].some((name) => name.startsWith(`${path}/`));
const folders = new Set();
const encode = (data, options) => {
    const encoding = typeof options === 'string' ? options : options?.encoding;
    return encoding ? data.toString(encoding) : Buffer.from(data);
};

export function readFileSync(path, options) {
    const name = full(path);
    if (isDir(name)) throw fail('EISDIR', 'illegal operation on a directory', 'read', name);
    if (!files.has(name)) throw fail('ENOENT', 'no such file or directory', 'open', typeof path === 'string' ? path : name);
    return encode(files.get(name), options);
}
export function writeFileSync(path, data) {
    files.set(full(path), Buffer.from(typeof data === 'string' ? data : data));
}
export function appendFileSync(path, data) {
    const name = full(path);
    files.set(name, Buffer.concat([files.get(name) ?? Buffer.alloc(0), Buffer.from(data)]));
}
export const existsSync = (path) => files.has(full(path)) || isDir(full(path));
export function statSync(path) {
    const name = full(path);
    const dir = isDir(name);
    if (!dir && !files.has(name)) throw fail('ENOENT', 'no such file or directory', 'stat', typeof path === 'string' ? path : name);
    const date = new Date(Date.UTC(2026, 2, 2));
    return { size: dir ? 4096 : files.get(name).length, mtime: date, ctime: date, birthtime: date, mtimeMs: date.getTime(), ino: 1, dev: 1, mode: dir ? 0o40755 : 0o100644, isFile: () => !dir, isDirectory: () => dir, isSymbolicLink: () => false };
}
export function readdirSync(path = '.') {
    const name = full(path);
    if (!isDir(name)) throw fail('ENOENT', 'no such file or directory', 'scandir', path);
    return [...new Set([...files.keys(), ...folders].filter((f) => f.startsWith(`${name}/`)).map((f) => f.slice(name.length + 1).split('/')[0]))].sort();
}
export function unlinkSync(path) {
    if (!files.delete(full(path))) throw fail('ENOENT', 'no such file or directory', 'unlink', path);
}
export function mkdirSync(path, options = {}) {
    const name = full(path);
    if (isDir(name) && !options.recursive) throw fail('EEXIST', 'file already exists', 'mkdir', path);
    folders.add(name);
}
export function createReadStream(path, { start = 0, end } = {}) {
    let data;
    const stream = new Readable({ read() {} });
    stream.path = path;
    queueMicrotask(() => {
        try {
            data = readFileSync(path);
        } catch (error) {
            stream.destroy(error);
            return;
        }
        stream.emit('open', 3);
        stream.push(data.subarray(start, end === undefined ? undefined : end + 1));
        stream.push(null);
    });
    return stream;
}
export class ReadStream extends Readable {}

const later = (sync) => (...args) => {
    const done = args.pop();
    let value;
    try {
        value = sync(...args);
    } catch (error) {
        queueMicrotask(() => done(error));
        return;
    }
    queueMicrotask(() => done(null, value));
};
export const readFile = later(readFileSync);
export const writeFile = later(writeFileSync);
export const stat = later(statSync);
export const lstat = stat;
export const readdir = later(readdirSync);
export const unlink = later(unlinkSync);
export const access = later(statSync);
export const close = (fd, done) => done?.(null);

const soon = (sync) => async (...args) => sync(...args);
export const promises = {
    readFile: soon(readFileSync), writeFile: soon(writeFileSync), appendFile: soon(appendFileSync), stat: soon(statSync), readdir: soon(readdirSync),
    unlink: soon(unlinkSync), mkdir: soon(mkdirSync), access: soon(statSync),
};

export default {
    readFileSync, writeFileSync, appendFileSync, existsSync, statSync, lstatSync: statSync, readdirSync, unlinkSync, mkdirSync, createReadStream, ReadStream,
    readFile, writeFile, stat, lstat, readdir, unlink, access, close, promises,
};
