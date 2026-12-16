// `process` en la caja de Node (D142). Los paquetes lo toman de acá (lo inyecta scripts/build-node-toolchain.mjs) y el
// programa del alumno lo ve como global. nextTick va con las promesas: en la caja no hay otra cola.
import { EventEmitter } from 'events';

const process = new EventEmitter();
Object.assign(process, {
    title: 'node', env: {}, argv: ['/usr/bin/node', '/proyecto/index.js'], execArgv: [], pid: 3000, platform: 'linux', arch: 'x64',
    version: 'v24.11.0', versions: { node: '24.11.0' }, release: { name: 'node' }, browser: true, exitCode: undefined,
    nextTick: (fn, ...args) => queueMicrotask(() => fn(...args)),
    cwd: () => '/proyecto',
    uptime: () => performance.now() / 1000,
    hrtime: Object.assign((since) => {
        const now = performance.now();
        const value = [Math.floor(now / 1000), Math.round((now % 1000) * 1e6)];
        return since ? [value[0] - since[0], value[1] - since[1]] : value;
    }, { bigint: () => BigInt(Math.round(performance.now() * 1e6)) }),
    memoryUsage: () => ({ rss: 48e6, heapTotal: 12e6, heapUsed: 8e6, external: 2e6, arrayBuffers: 1e5 }),
    emitWarning: (warning) => console.warn(`(node) ${typeof warning === 'string' ? warning : `${warning.name}: ${warning.message}`}`),
    // Los reemplaza instalar() con los de la caja.
    exit: () => {},
    stdout: { write: (text) => (console.log(String(text).replace(/\n$/, '')), true), isTTY: false },
    stderr: { write: (text) => (console.error(String(text).replace(/\n$/, '')), true), isTTY: false },
    loadEnvFile: () => {},
});

export default process;
export const { env, argv, nextTick, cwd, platform, version, versions, exit, hrtime, stdout, stderr } = process;
