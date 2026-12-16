// node:test en la caja (D142): junta las pruebas del archivo y las corre, en orden, cuando el archivo termina de
// cargarse (la caja llama a correr()). Escribe como el «spec» de Node, sin los milisegundos.
const root = { name: null, children: [], before: [], after: [], beforeEach: [], afterEach: [], parent: null };
let current = root;

const read = (args) => ({ name: args.find((a) => typeof a === 'string') ?? '<anonymous>', fn: args.find((a) => typeof a === 'function'), options: args.find((a) => a && typeof a === 'object') ?? {} });

export function test(...args) {
    const { name, fn, options } = read(args);
    current.children.push({ type: 'test', name, fn, options, parent: current });
    return Promise.resolve();
}
export function describe(...args) {
    const { name, fn, options } = read(args);
    const suite = { type: 'suite', name, options, children: [], before: [], after: [], beforeEach: [], afterEach: [], parent: current };
    current.children.push(suite);
    const outside = current;
    current = suite;
    try {
        fn?.();
    } finally {
        current = outside;
    }
}
for (const fn of [test, describe]) {
    fn.skip = (...args) => {
        const { name } = read(args);
        current.children.push({ type: 'test', name, options: { skip: true }, parent: current });
    };
    fn.todo = fn.skip;
    fn.only = fn;
}
export const it = test;
export const suite = describe;
export const before = (fn) => current.before.push(fn);
export const after = (fn) => current.after.push(fn);
export const beforeEach = (fn) => current.beforeEach.push(fn);
export const afterEach = (fn) => current.afterEach.push(fn);

function fnMock(original = () => undefined) {
    const calls = [];
    let impl = original;
    const mocked = function mocked(...args) {
        const call = { arguments: args, this: this, result: undefined, error: undefined };
        calls.push(call);
        try {
            call.result = impl.apply(this, args);
            return call.result;
        } catch (error) {
            call.error = error;
            throw error;
        }
    };
    mocked.mock = { calls, callCount: () => calls.length, mockImplementation: (fn) => (impl = fn), resetCalls: () => (calls.length = 0) };
    return mocked;
}
export const mock = {
    fn: fnMock,
    method(object, name, impl) {
        const original = object[name];
        object[name] = fnMock(impl ?? original);
        object[name].mock.restore = () => (object[name] = original);
        return object[name];
    },
};

const count = { tests: 0, pass: 0, fail: 0, skipped: 0 };
const each = (node, hook) => (node ? (hook === 'beforeEach' ? [...each(node.parent, hook), ...node[hook]] : [...node[hook], ...each(node.parent, hook)]) : []);

async function runNode(node, depth) {
    const pad = '  '.repeat(depth);
    if (node.type === 'suite') {
        console.log(`${pad}▶ ${node.name}`);
        for (const fn of node.before) await fn();
        for (const child of node.children) await runNode(child, depth + 1);
        for (const fn of node.after) await fn();
        return;
    }
    count.tests++;
    if (node.options.skip || !node.fn) {
        count.skipped++;
        console.log(`${pad}﹣ ${node.name} # SKIP`);
        return;
    }
    const cleanup = [];
    const context = { name: node.name, after: (fn) => cleanup.push(fn), diagnostic: (text) => console.log(`${pad}ℹ ${text}`), mock };
    try {
        for (const fn of each(node.parent, 'beforeEach')) await fn(context);
        if (node.fn.length >= 2) await new Promise((resolve, reject) => node.fn(context, (error) => (error ? reject(error) : resolve())));
        else await node.fn(context);
        for (const fn of [...each(node.parent, 'afterEach'), ...cleanup]) await fn(context);
        count.pass++;
        console.log(`${pad}✔ ${node.name}`);
    } catch (error) {
        count.fail++;
        console.log(`${pad}✖ ${node.name}\n${pad}    ${error?.name ?? 'Error'}: ${String(error?.message ?? error).split('\n').join(`\n${pad}    `)}`);
    }
}

export const hay = () => root.children.length > 0;
/** Corre las pruebas juntadas y escribe el resumen. */
export async function correr() {
    for (const fn of root.before) await fn();
    for (const child of root.children) await runNode(child, 0);
    for (const fn of root.after) await fn();
    console.log(`\nℹ tests ${count.tests}\nℹ pass ${count.pass}\nℹ fail ${count.fail}${count.skipped ? `\nℹ skipped ${count.skipped}` : ''}`);
    return count;
}

export default test;
