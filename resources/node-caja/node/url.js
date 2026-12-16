// node:url en la caja (D142): URL es la del navegador; parse y format, lo justo para los paquetes viejos.
const URL_ = globalThis.URL;
const Params = globalThis.URLSearchParams;
export { URL_ as URL, Params as URLSearchParams };

export function Url() {
    Object.assign(this, { protocol: null, slashes: null, auth: null, host: null, port: null, hostname: null, hash: null, search: null, query: null, pathname: null, path: null, href: null });
}
export function parse(text, withQuery = false) {
    const url = new Url();
    const m = String(text).match(/^(?:([a-z][\w+.-]*:)?(\/\/)(?:([^/@?#]*)@)?([^/:?#]*)(?::(\d+))?)?([^?#]*)(\?[^#]*)?(#.*)?$/i) ?? [];
    Object.assign(url, { protocol: m[1] ?? null, slashes: m[2] ? true : null, auth: m[3] ?? null, hostname: m[4] ?? null, port: m[5] ?? null, host: m[4] ? m[4] + (m[5] ? `:${m[5]}` : '') : null, pathname: m[6] || null, search: m[7] ?? (withQuery ? '' : null), hash: m[8] ?? null, href: String(text) });
    url.query = withQuery ? Object.fromEntries(new Params(url.search ?? '')) : url.search?.slice(1) ?? null;
    url.path = (url.pathname ?? '') + (url.search ?? '') || null;
    return url;
}
export function format(url) {
    if (typeof url === 'string') return url;
    if (url instanceof URL_) return url.href;
    const search = url.search ?? (url.query && typeof url.query === 'object' ? `?${new Params(url.query)}` : '');
    const host = url.host ?? (url.hostname ? url.hostname + (url.port ? `:${url.port}` : '') : '');
    return `${url.protocol ? `${url.protocol.replace(/:?$/, ':')}//` : ''}${host}${url.pathname ?? ''}${search}${url.hash ?? ''}`;
}
export const resolve = (from, to) => {
    const base = new URL_(from, 'http://caja');
    const href = new URL_(to, base).href;
    return href.startsWith('http://caja') && !/^http:\/\/caja/.test(from) ? href.slice(11) : href;
};
export const fileURLToPath = (url) => decodeURIComponent(new URL_(url).pathname);
export const pathToFileURL = (path) => new URL_(`file://${path.startsWith('/') ? path : `/proyecto/${path}`}`);

export default { URL: URL_, URLSearchParams: Params, Url, parse, format, resolve, fileURLToPath, pathToFileURL };
