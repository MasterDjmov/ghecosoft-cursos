// node:http en la caja (D142): el mismo pedido y la misma respuesta que ve Express, sin red. `listen(3000)` no abre ningún
// puerto: anota el servidor en una lista, y `pedir()` le entrega un pedido y devuelve lo que contestó. Lo usan los pedidos
// de la consigna (.http), el panel de la pantalla y el fetch del programa.
import { Buffer } from 'buffer';
import { EventEmitter } from 'events';
import { Readable, Writable } from 'readable-stream';

export const STATUS_CODES = {
    100: 'Continue', 101: 'Switching Protocols', 200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information', 204: 'No Content', 205: 'Reset Content',
    206: 'Partial Content', 300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect',
    308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed',
    406: 'Not Acceptable', 407: 'Proxy Authentication Required', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 411: 'Length Required', 412: 'Precondition Failed',
    413: 'Payload Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 417: 'Expectation Failed', 418: "I'm a Teapot",
    422: 'Unprocessable Entity', 423: 'Locked', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests', 431: 'Request Header Fields Too Large',
    500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout', 505: 'HTTP Version Not Supported',
};
export const METHODS = [
    'ACL', 'BIND', 'CHECKOUT', 'CONNECT', 'COPY', 'DELETE', 'GET', 'HEAD', 'LINK', 'LOCK', 'M-SEARCH', 'MERGE', 'MKACTIVITY', 'MKCALENDAR', 'MKCOL', 'MOVE', 'NOTIFY',
    'OPTIONS', 'PATCH', 'POST', 'PROPFIND', 'PROPPATCH', 'PURGE', 'PUT', 'QUERY', 'REBIND', 'REPORT', 'SEARCH', 'SOURCE', 'SUBSCRIBE', 'TRACE', 'UNBIND', 'UNLINK',
    'UNLOCK', 'UNSUBSCRIBE',
];

const error = (code, message, extra = {}, Kind = Error) => Object.assign(new Kind(message), { code, ...extra });

class Socket extends EventEmitter {
    constructor() {
        super();
        Object.assign(this, { remoteAddress: '127.0.0.1', remotePort: 51000, localPort: 3000, encrypted: false, readable: true, writable: true, destroyed: false });
    }

    destroy() {
        if (this.destroyed) return this;
        this.destroyed = true;
        this.emit('close');
        return this;
    }

    setTimeout() {
        return this;
    }

    setKeepAlive() {
        return this;
    }

    ref() {
        return this;
    }

    unref() {
        return this;
    }

    cork() {}

    uncork() {}
}

// Funciones y no clases: Express arma `req` y `res` con Object.create(http.IncomingMessage.prototype).
export function IncomingMessage(socket) {
    Readable.call(this, { autoDestroy: false });
    this.socket = socket;
    this.connection = socket;
    this.headers = {};
    this.headersDistinct = {};
    this.rawHeaders = [];
    this.trailers = {};
    this.httpVersion = '1.1';
    this.httpVersionMajor = 1;
    this.httpVersionMinor = 1;
    this.complete = false;
    this.aborted = false;
    this.method = 'GET';
    this.url = '/';
}
Object.setPrototypeOf(IncomingMessage.prototype, Readable.prototype);
Object.setPrototypeOf(IncomingMessage, Readable);
IncomingMessage.prototype._read = function read() {};
IncomingMessage.prototype.setTimeout = function setTimeout() {
    return this;
};

const TOKEN = /^[\^_`a-zA-Z\-0-9!#$%&'*+.|~]+$/;

export function ServerResponse(req) {
    Writable.call(this, { decodeStrings: true, autoDestroy: false });
    this.req = req;
    this.socket = req?.socket ?? null;
    this.connection = this.socket;
    this.statusCode = 200;
    this.statusMessage = undefined;
    this.headersSent = false;
    this.finished = false;
    this.sendDate = true;
    this._names = new Map();
    this._chunks = [];
}
Object.setPrototypeOf(ServerResponse.prototype, Writable.prototype);
Object.setPrototypeOf(ServerResponse, Writable);
Object.assign(ServerResponse.prototype, {
    setHeader(name, value) {
        if (this.headersSent) throw error('ERR_HTTP_HEADERS_SENT', 'Cannot set headers after they are sent to the client');
        if (!TOKEN.test(String(name))) throw error('ERR_INVALID_HTTP_TOKEN', `Header name must be a valid HTTP token ["${name}"]`, {}, TypeError);
        if (value === undefined) throw error('ERR_HTTP_INVALID_HEADER_VALUE', `Invalid value "undefined" for header "${name}"`, {}, TypeError);
        // eslint-disable-next-line no-control-regex
        if (/[^\t\x20-\x7e\x80-\xff]/.test(String(value))) throw error('ERR_INVALID_CHAR', `Invalid character in header content ["${name}"]`, {}, TypeError);
        this._names.set(String(name).toLowerCase(), [String(name), typeof value === 'number' ? value : Array.isArray(value) ? value.map(String) : String(value)]);
        return this;
    },
    appendHeader(name, value) {
        const before = this.getHeader(name);
        return this.setHeader(name, before === undefined ? value : [].concat(before, value));
    },
    setHeaders(headers) {
        for (const [name, value] of headers) this.setHeader(name, value);
        return this;
    },
    getHeader(name) {
        return this._names.get(String(name).toLowerCase())?.[1];
    },
    getHeaders() {
        return Object.fromEntries([...this._names].map(([key, [, value]]) => [key, value]));
    },
    getHeaderNames() {
        return [...this._names.keys()];
    },
    hasHeader(name) {
        return this._names.has(String(name).toLowerCase());
    },
    removeHeader(name) {
        if (this.headersSent) throw error('ERR_HTTP_HEADERS_SENT', 'Cannot remove headers after they are sent to the client');
        this._names.delete(String(name).toLowerCase());
    },
    writeHead(status, message, headers) {
        if (this.headersSent) throw error('ERR_HTTP_HEADERS_SENT', 'Cannot write headers after they are sent to the client');
        if (typeof message !== 'string') [message, headers] = [undefined, message];
        if (!(status >= 100 && status <= 999)) throw error('ERR_HTTP_INVALID_STATUS_CODE', `Invalid status code: ${status}`, {}, RangeError);
        this.statusCode = status;
        if (message) this.statusMessage = message;
        const pairs = Array.isArray(headers) ? headers.reduce((all, v, i) => (i % 2 ? all : [...all, [v, headers[i + 1]]]), []) : Object.entries(headers ?? {});
        for (const [name, value] of pairs) this.setHeader(name, value);
        this._sendHead();
        return this;
    },
    flushHeaders() {
        if (!this.headersSent) this._sendHead();
    },
    _implicitHeader() {
        this.writeHead(this.statusCode);
    },
    _sendHead() {
        if (!(this.statusCode >= 100 && this.statusCode <= 999)) throw error('ERR_HTTP_INVALID_STATUS_CODE', `Invalid status code: ${this.statusCode}`, {}, RangeError);
        if (this.sendDate && !this.hasHeader('date')) this.setHeader('Date', new Date().toUTCString());
        if (!this.hasHeader('connection')) this.setHeader('Connection', 'keep-alive');
        this.statusMessage ??= STATUS_CODES[this.statusCode] ?? 'unknown';
        this.headersSent = true;
    },
    _write(chunk, encoding, done) {
        if (!this.headersSent) this._sendHead();
        this._chunks.push(Buffer.from(chunk));
        done();
    },
    write(chunk, ...rest) {
        if (this.finished) {
            const late = error('ERR_STREAM_WRITE_AFTER_END', 'write after end');
            this.emit('error', late);
            return false;
        }
        return Writable.prototype.write.call(this, chunk, ...rest);
    },
    end(chunk, ...rest) {
        if (this.finished) return this;
        if (!this.headersSent) {
            if (!this.hasHeader('content-length') && !this.hasHeader('transfer-encoding') && this.statusCode !== 204 && this.statusCode !== 304) {
                const size = typeof chunk === 'string' ? Buffer.byteLength(chunk) : (chunk?.length ?? 0);
                this.setHeader('Content-Length', size);
            }
            this._sendHead();
        }
        this.finished = true;
        Writable.prototype.end.call(this, typeof chunk === 'function' ? undefined : chunk, ...rest);
        return this;
    },
    setTimeout() {
        return this;
    },
    writeContinue() {},
    assignSocket() {},
    detachSocket() {},
});

const servers = new Map();
let nextFree = 41000;
/** Le avisa al tablero cuando se prende o se apaga un servidor. */
export const onServers = { changed: () => {} };

export class Server extends EventEmitter {
    constructor(options, handler = options) {
        super();
        this.listening = false;
        this.port = null;
        if (typeof handler === 'function') this.on('request', handler);
    }

    listen(...args) {
        const done = args.find((a) => typeof a === 'function');
        let port = typeof args[0] === 'object' && args[0] ? args[0].port : args[0];
        if (typeof port === 'function' || port === undefined || port === null) port = 0;
        if (typeof port === 'string' && /^\d+$/.test(port)) port = Number(port);
        if (!(Number.isInteger(port) && port >= 0 && port < 65536)) {
            throw error('ERR_SOCKET_BAD_PORT', `options.port should be >= 0 and < 65536. Received ${typeof port === 'number' ? `type number (${port})` : `type ${typeof port} ('${port}')`}.`, {}, RangeError);
        }
        if (done) this.once('listening', done);
        const wanted = port || nextFree++;
        setTimeout(() => {
            if (servers.has(wanted)) {
                const busy = error('EADDRINUSE', `listen EADDRINUSE: address already in use :::${wanted}`, { errno: -98, syscall: 'listen', address: '::', port: wanted });
                this.emit('error', busy);
                return;
            }
            this.port = wanted;
            this.listening = true;
            servers.set(wanted, this);
            onServers.changed([...servers.keys()]);
            this.emit('listening');
        }, 0);
        return this;
    }

    address() {
        return this.listening ? { address: '::', family: 'IPv6', port: this.port } : null;
    }

    close(done) {
        if (!this.listening) {
            if (done) queueMicrotask(() => done(error('ERR_SERVER_NOT_RUNNING', 'Server is not running.')));
            return this;
        }
        this.listening = false;
        servers.delete(this.port);
        onServers.changed([...servers.keys()]);
        setTimeout(() => {
            this.emit('close');
            done?.();
        }, 0);
        return this;
    }

    closeAllConnections() {}

    closeIdleConnections() {}

    setTimeout() {
        return this;
    }

    ref() {
        return this;
    }

    unref() {
        return this;
    }
}

export const createServer = (options, handler) => new Server(options, handler);
export const ports = () => [...servers.keys()];
export const closeAll = () => servers.clear();

/**
 * Un pedido a un servidor de la caja.
 *
 * @param {{port: number, method: string, path: string, headers?: [string, string][], body?: Uint8Array|string|null}} request
 * @returns {Promise<{status: number, statusText: string, headers: [string, string][], body: Buffer}>}
 */
export function pedir({ port, method, path, headers = [], body = null }) {
    const server = servers.get(Number(port));
    if (!server) return Promise.reject(error('ECONNREFUSED', `connect ECONNREFUSED 127.0.0.1:${port}`, { errno: -111, syscall: 'connect', address: '127.0.0.1', port: Number(port) }));

    return new Promise((resolve, reject) => {
        const socket = new Socket();
        socket.localPort = Number(port);
        const req = new IncomingMessage(socket);
        req.method = method;
        req.url = path;
        const data = body === null || body === undefined || body.length === 0 ? null : Buffer.from(body);
        const all = [...headers];
        const has = (name) => all.some(([n]) => n.toLowerCase() === name);
        if (!has('host')) all.unshift(['Host', `localhost:${port}`]);
        if (data && !has('content-length')) all.push(['Content-Length', String(data.length)]);
        if (!data && ['POST', 'PUT', 'PATCH'].includes(method) && !has('content-length')) all.push(['Content-Length', '0']);
        for (const [name, value] of all) {
            const key = name.toLowerCase();
            req.rawHeaders.push(name, String(value));
            (req.headersDistinct[key] ??= []).push(String(value));
            req.headers[key] = req.headers[key] === undefined ? String(value) : key === 'cookie' ? `${req.headers[key]}; ${value}` : `${req.headers[key]}, ${value}`;
        }
        const res = new ServerResponse(req);
        res.on('finish', () => {
            const empty = method === 'HEAD' || res.statusCode === 204 || res.statusCode === 304;
            resolve({
                status: res.statusCode,
                statusText: res.statusMessage,
                headers: [...res._names.values()].flatMap(([name, value]) => [].concat(value).map((v) => [name, String(v)])),
                body: empty ? Buffer.alloc(0) : Buffer.concat(res._chunks),
            });
            res.emit('close');
            socket.destroy();
        });
        socket.once('close', () => {
            if (!res.finished) reject(error('ECONNRESET', 'socket hang up'));
        });
        // El cuerpo llega después de las cabeceras, como por la red.
        server.emit('request', req, res);
        if (data) req.push(data);
        req.complete = true;
        req.push(null);
    });
}

export class Agent {}
export const globalAgent = new Agent();
const noClient = () => {
    throw new Error('En la caja no hay http.request: para pedirle algo a tu servidor usá fetch("http://localhost:3000/…").');
};
export const request = noClient;
export const get = noClient;

export default { STATUS_CODES, METHODS, IncomingMessage, ServerResponse, Server, createServer, Agent, globalAgent, request, get };
