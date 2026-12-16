// Lo chico de Node que piden los paquetes y casi nadie escribe: net, zlib, tty, async_hooks.
export const isIP = (text) => (/^(\d{1,3}\.){3}\d{1,3}$/.test(text) && text.split('.').every((n) => Number(n) < 256) ? 4 : /^[\da-f:.]*:[\da-f:.]*$/i.test(text) ? 6 : 0);
export const isIPv4 = (text) => isIP(text) === 4;
export const isIPv6 = (text) => isIP(text) === 6;
export class BlockList {
    constructor() {
        this.list = [];
    }

    addSubnet() {}

    addAddress() {}

    check() {
        return false;
    }
}
export const isatty = () => false;
export class AsyncResource {
    runInAsyncScope(fn, self, ...args) {
        return fn.apply(self, args);
    }
}
const noZip = () => {
    throw new Error('En la caja no se comprimen las respuestas.');
};
export const createGunzip = noZip;
export const createInflate = noZip;
export const createBrotliDecompress = noZip;
export const createGzip = noZip;

export default { isIP, isIPv4, isIPv6, BlockList, isatty, AsyncResource, createGunzip, createInflate, createBrotliDecompress, createGzip };
