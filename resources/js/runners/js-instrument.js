// Prepara el código del alumno para la caja de JavaScript (D115): lo lee con acorn (sin ejecutarlo), avisa los
// errores de sintaxis en español con su línea, y le pone el tope de vueltas: __tick__() al principio de cada bucle y
// de cada función, para que un while (true) no congele la pestaña (como el tope de órdenes del 8086). Las líneas
// no cambian (nada agrega saltos de línea), así los errores de la caja apuntan a la línea que escribió el alumno.
// Lo usan el ejecutor del navegador (javascript.js) y las pruebas del curso con Node (scripts/js-micro/).
import { parse } from 'acorn';

const LOOPS = new Set(['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']);
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

/** Los mensajes de acorn más comunes, en criollo. */
const SYNTAX = [
    [/^Unterminated string constant/, 'Una comilla abre un texto y no lo cierra.'],
    [/^Unterminated template/, 'Un texto con comillas invertidas (`) no se cierra.'],
    [/^Unterminated regular expression/, 'Una expresión regular (/…/) no se cierra.'],
    [/^Unterminated comment/, 'Un comentario /* no se cierra con */.'],
    [/^Identifier '(.+)' has already been declared/, 'Ya declaraste «$1» antes: no se puede declarar dos veces con let, const o class.'],
    [/^Unexpected keyword '(.+)'/, 'La palabra «$1» no puede ir acá.'],
    [/^The keyword '(.+)' is reserved/, '«$1» es una palabra reservada de JavaScript: no se puede usar como nombre.'],
    [/^Cannot use keyword 'await' outside an async function/, 'await solo se puede usar adentro de una función async (o afuera de toda función).'],
    [/^'return' outside of function/, 'return solo puede ir adentro de una función.'],
    [/^Assigning to rvalue/, 'A la izquierda del = tiene que haber una variable o una propiedad.'],
    [/^Invalid left-hand side in/, 'A la izquierda tiene que haber una variable o una propiedad.'],
    [/^Unexpected character '(.+)'/, 'Hay un carácter que JavaScript no entiende: «$1».'],
    [/^Unsyntactic break/, 'break solo puede ir adentro de un bucle o de un switch.'],
    [/^Unsyntactic continue/, 'continue solo puede ir adentro de un bucle.'],
    [/^Missing initializer in const declaration/, 'Una const necesita su valor en el mismo renglón: const x = 1;'],
    [/^Complex binding patterns require an initialization value/, 'La desestructuración necesita un valor: const { a } = objeto;'],
    [/^Deleting local variable in strict mode/, 'delete sirve para propiedades (delete objeto.x), no para variables.'],
    [/^Octal literal in strict mode/, 'Un número no puede empezar con 0 (salvo 0x, 0b, 0o o el 0 solo).'],
    [/^Unexpected token/, 'Hay algo que sobra o que falta acá (un símbolo que no va en ese lugar).'],
];

function spanishSyntax(message, atEnd) {
    const clean = message.replace(/\s*\(\d+:\d+\)$/, '');
    if (atEnd && /^Unexpected token/.test(clean)) {
        return 'El código termina antes de tiempo: ¿falta cerrar una llave }, un paréntesis ) o un corchete ]?';
    }
    for (const [pattern, text] of SYNTAX) {
        const found = clean.match(pattern);
        if (found) return text.replace(/\$(\d)/g, (all, n) => found[Number(n)]);
    }
    return clean;
}

function walk(node, visit) {
    if (!node || typeof node.type !== 'string') return;
    visit(node);
    for (const key of Object.keys(node)) {
        if (key === 'loc') continue;
        const value = node[key];
        if (Array.isArray(value)) {
            for (const child of value) walk(child, visit);
        } else if (value && typeof value.type === 'string') {
            walk(value, visit);
        }
    }
}

/** Lo del navegador que en Node no existe (D142): cada uso que el programa no declaró, y si está adentro de un typeof. */
const BROWSER_ONLY = new Set(['window', 'document', 'alert', 'confirm', 'prompt', 'localStorage', 'sessionStorage', 'location', 'history', 'screen', 'requestAnimationFrame', 'XMLHttpRequest']);
function browserOnly(ast) {
    const declared = new Set();
    const uses = [];
    const names = (pattern) => walk(pattern, (n) => n.type === 'Identifier' && declared.add(n.name));
    const visit = (node, parent) => {
        if (!node || typeof node.type !== 'string') return;
        if (node.type === 'VariableDeclarator') names(node.id);
        if (FUNCTIONS.has(node.type)) node.params.forEach(names);
        if (['FunctionDeclaration', 'ClassDeclaration', 'ImportSpecifier', 'ImportDefaultSpecifier', 'ImportNamespaceSpecifier'].includes(node.type)) names(node.local ?? node.id);
        if (node.type === 'CatchClause' && node.param) names(node.param);
        if (node.type === 'Identifier' && BROWSER_ONLY.has(node.name)) {
            const label = (parent.type === 'MemberExpression' && parent.property === node && !parent.computed)
                || (['Property', 'MethodDefinition', 'PropertyDefinition'].includes(parent.type) && parent.key === node && !parent.computed) || /Specifier$/.test(parent.type);
            if (!label) uses.push([node, parent.type === 'UnaryExpression' && parent.operator === 'typeof']);
        }
        for (const key of Object.keys(node)) {
            const value = node[key];
            if (key === 'loc') continue;
            if (Array.isArray(value)) value.forEach((child) => visit(child, node));
            else if (value && typeof value.type === 'string') visit(value, node);
        }
    };
    visit(ast, ast);

    return uses.filter(([node]) => !declared.has(node.name));
}

function missingModule(node, path, files, self) {
    const near = files.find((file) => file.startsWith(`${path}.`) || file.startsWith(`${path}/index.`) || file.toLowerCase() === path.toLowerCase());
    return {
        name: 'Error', line: node.loc.start.line, column: node.loc.start.column + 1, missing: true,
        message: `No existe el archivo «${node.value}».${near ? ` ¿Querías «${near}»? En Node el nombre va completo, con su extensión.` : ' Revisá el nombre y la carpeta.'}`,
        original: `Cannot find module '/proyecto/${path}' imported from /proyecto/${self}`,
    };
}
function missingPackage(node, self) {
    const spec = node.value;
    return {
        name: 'Error', line: node.loc.start.line, column: node.loc.start.column + 1, missing: true,
        message: spec.startsWith('node:')
            ? `La caja no trae el módulo «${spec}» de Node.`
            : `No está el paquete «${spec}»: si es un archivo tuyo, empieza con ./ (por ejemplo './${spec.replace(/\.js$/, '')}.js'); si es un paquete, en tu compu se instala con npm install ${spec}, y la caja trae solo los del curso.`,
        original: `Cannot find package '${spec}' imported from /proyecto/${self}`,
    };
}

/**
 * @returns {{code: string, error: null} | {code: null, error: {name: string, message: string, original: string, line: number, column: number}}}
 */
/**
 * @param {boolean} [looseImports] React (D132): los import sin extensión o con la del original ('./Pieza', './Pieza.tsx'),
 *   también desde una carpeta ('../componentes/Boton') y con el alias '@/' de Expo ('@/componentes/Boton', D133).
 * @param {string|null} [self] el archivo que se está preparando (para resolver '../' desde su carpeta)
 * @param {{modules: string[]}|null} [node] Node (D142): los imports como en Node (la ruta exacta, con su extensión), lo que
 *   no existe se avisa con su mensaje, import.meta es el del archivo y las cosas del navegador (document…) no existen
 */
export function instrument(source, index = 0, files = [], looseImports = false, self = null, node_ = null) {
    const code = String(source ?? '');
    let ast;
    try {
        ast = parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowHashBang: true });
    } catch (e) {
        const line = e.loc?.line ?? 1;
        const column = (e.loc?.column ?? 0) + 1;
        const atEnd = typeof e.pos === 'number' && code.slice(e.pos).trim() === '';
        return { code: null, error: { name: 'SyntaxError', message: spanishSyntax(e.message, atEnd), original: e.message.replace(/\s*\(\d+:\d+\)$/, ''), line, column } };
    }

    const edits = [];
    // Los otros archivos de la consigna: './vec2.js' pasa a 'caja/vec2.js' (el mapa de importación de la caja). En React
    // (D132) se importa como en Vite, sin extensión o con la del original ('./Pieza', './Pieza.tsx'): es Pieza.js.
    // En JavaScript y TypeScript no: ahí la ruta tiene que ser la exacta, como en el navegador (hay micro-misiones de eso).
    const folder = self && self.includes('/') ? self.slice(0, self.lastIndexOf('/') + 1) : '';
    // './x' y '../x' desde la carpeta del archivo; '@/x' desde la raíz del proyecto (como el tsconfig de Expo).
    const joined = (spec) => {
        if (spec.startsWith('@/')) return spec.slice(2);
        const parts = (folder + spec).split('/');
        const out = [];
        for (const part of parts) {
            if (part === '..') out.pop();
            else if (part !== '.' && part !== '') out.push(part);
        }
        return out.join('/');
    };
    const resolve = (spec) => {
        const bare = looseImports || node_ ? joined(spec) : spec.replace(/^\.\//, '');
        if (files.includes(bare)) return bare;
        if (!looseImports) return null;
        const stem = bare.replace(/\.(jsx?|tsx?|mjs)$/, '');
        return files.find((file) => file.endsWith('.js') && (file.slice(0, -3) === stem || file.slice(0, -3) === `${stem}/index`)) ?? null;
    };
    const local = node_ ? /^\.{1,2}\// : looseImports ? /^(\.{1,2}\/|@\/)/ : /^\.\//;
    const renamed = (node) => {
        if (node?.type !== 'Literal' || typeof node.value !== 'string' || !local.test(node.value)) return;
        const name = resolve(node.value);
        if (name) edits.push([node.start, node.end, JSON.stringify(`caja/${name}`)]);
        else if (node_) missing ??= missingModule(node, joined(node.value), files, self);
    };
    let missing = null;
    const free = node_ ? browserOnly(ast) : null;
    if (node_) {
        for (const [node, isTypeof] of free) edits.push([node.start, node.end, isTypeof ? 'undefined' : `__nohay__(${JSON.stringify(node.name)})`]);
    }
    walk(ast, (node) => {
        if (node_ && node.type === 'MemberExpression' && node.object.type === 'MetaProperty' && !node.computed) {
            const value = { url: `file:///proyecto/${self}`, filename: `/proyecto/${self}`, dirname: `/proyecto/${folder}`.replace(/\/$/, ''), main: index >= 0 }[node.property.name];
            if (value !== undefined) edits.push([node.start, node.end, JSON.stringify(value)]);
        }
        if (node_ && node.source?.type === 'Literal' && /^(Import|Export)/.test(node.type) && typeof node.source.value === 'string' && !local.test(node.source.value) && !node_.modules.includes(node.source.value)) {
            missing ??= missingPackage(node.source, self);
        }
        // import datos from './datos.json' with { type: 'json' }: la caja ya lo pasó a módulo.
        if (node_ && node.attributes?.length) edits.push([node.source.end, node.attributes.at(-1).end, code.slice(node.source.end, node.attributes.at(-1).end).replace(/[^\n]/g, ' ')]);
        if (node_ && node.attributes?.length) edits.push([code.indexOf('}', node.attributes.at(-1).end), code.indexOf('}', node.attributes.at(-1).end) + 1, ' ']);
        if (['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration', 'ImportExpression'].includes(node.type)) renamed(node.source);
        // Un import() (React.lazy) carga de verdad, fuera del reloj de la caja: __load__ lo anota para esperarlo al final.
        if (node.type === 'ImportExpression') {
            edits.push([node.start, '__load__(']);
            edits.push([node.end, ')']);
        }
        if (LOOPS.has(node.type)) {
            const body = node.body;
            if (body.type === 'BlockStatement') {
                edits.push([body.start + 1, '__tick__();']);
            } else {
                edits.push([body.start, '{__tick__();']);
                edits.push([body.end, '}']);
            }
        } else if (FUNCTIONS.has(node.type) && node.body.type === 'BlockStatement') {
            edits.push([node.body.start + 1, '__tick__();']);
        }
    });

    if (missing) return { code: null, error: missing };

    // De atrás para adelante, así las posiciones siguen valiendo; a igual posición, el cierre «}» va primero.
    // Cada cambio es [desde, texto] (insertar) o [desde, hasta, texto] (reemplazar).
    const replaces = (e) => e.length === 3;
    edits.sort((a, b) => b[0] - a[0] || ((replaces(a) ? '' : a[1]) === '}' ? -1 : 1));
    let out = code;
    for (const edit of edits) {
        out = replaces(edit) ? out.slice(0, edit[0]) + edit[2] + out.slice(edit[1]) : out.slice(0, edit[0]) + edit[1] + out.slice(edit[0]);
    }
    // Un #! en la primera línea tiene que quedar primero.
    const bang = out.match(/^#![^\n]*/);
    out = bang ? `${bang[0]}\n__begin__(${index});${out.slice(bang[0].length + 1)}` : `__begin__(${index});${out}`;

    return { code: out, error: null };
}

/**
 * Si el alumno escribió una página entera (HTML con sus <script>), separa la página de los scripts: los scripts
 * van a la caja por separado (con su línea dentro de la página) y los de afuera (src=) no se cargan.
 *
 * @returns {{page: string|null, scripts: {code: string, offset: number}[], skipped: string[]}}
 */
export function splitPage(source) {
    const code = String(source ?? '');
    if (!/^\s*</.test(code)) return { page: null, scripts: [{ code, offset: 0 }], skipped: [] };
    const scripts = [];
    const skipped = [];
    const page = code.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (all, attributes, body, at) => {
        const src = attributes.match(/\bsrc\s*=\s*["']?([^"'\s>]+)/i);
        if (src) {
            skipped.push(src[1]);
            return '';
        }
        if (/\btype\s*=\s*["']?(?!module|text\/javascript|application\/javascript)[^"'\s>]+/i.test(attributes)) return all;
        const start = at + all.indexOf('>') + 1;
        scripts.push({ code: body, offset: code.slice(0, start).split('\n').length - 1 });
        return '';
    });

    return { page, scripts, skipped };
}
