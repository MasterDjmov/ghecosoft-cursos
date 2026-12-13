// Un «vitest» chiquito para la caja (R05-N07 de React): describe, it/test, expect, vi.fn, beforeEach y afterEach.
// Corre en la caja, junto con Testing Library (del mismo paquete); las pruebas se juntan al importar el archivo y
// corren solas, una por una, después. Cada una muestra ✓ o ✗ en la salida, y al final, el resumen. Los mensajes
// están en español y dicen qué se esperaba y qué llegó.
import { cleanup } from '@testing-library/react/dist/@testing-library/react.pure.esm.js';

const pruebas = [];
const grupos = [];
const antes = [];
const despues = [];
let programadas = false;

function programar() {
    if (programadas) return;
    programadas = true;
    // Después de que termine de cargar el archivo de pruebas (y lo que importa).
    setTimeout(correr, 0);
}

export function describe(nombre, fn) {
    grupos.push(nombre);
    try {
        fn();
    } finally {
        grupos.pop();
    }
}

export function it(nombre, fn) {
    pruebas.push({ nombre: [...grupos, nombre].join(' › '), fn });
    programar();
}
export const test = it;
it.skip = () => {};
describe.skip = () => {};
export function beforeEach(fn) {
    antes.push(fn);
}
export function afterEach(fn) {
    despues.push(fn);
}

async function correr() {
    let bien = 0;
    const mal = [];
    for (const prueba of pruebas) {
        try {
            for (const fn of antes) await fn();
            await prueba.fn();
            for (const fn of despues) await fn();
            console.log(`✓ ${prueba.nombre}`);
            bien++;
        } catch (error) {
            console.log(`✗ ${prueba.nombre}`);
            console.log(`    ${traducir(error).split('\n').join('\n    ')}`);
            mal.push(prueba.nombre);
        } finally {
            cleanup();
        }
    }
    const total = pruebas.length;
    console.log(`\n${total} ${total === 1 ? 'prueba' : 'pruebas'}: ${bien} bien${mal.length ? `, ${mal.length} mal` : ''}`);
}

// Los errores de Testing Library vienen en inglés y con el HTML entero de la página: se dicen en español, cortos,
// con el texto que sí hay en la página.
function traducir(error) {
    const message = String(error?.message ?? error);
    const first = message.split('\n')[0];
    const enPagina = () => {
        // En React Native (R04), lo de la pantalla del celular, sin la hora ni los botones del costado.
        const pagina = document.querySelector('.celular-pantalla #root') ?? document.body;
        const visible = (pagina.innerText ?? pagina.textContent ?? '').split(/\n+/).map((t) => t.trim()).filter(Boolean).join(' · ');
        return visible ? `\nEn la ${pagina === document.body ? 'página' : 'pantalla'} está: «${visible.length > 120 ? `${visible.slice(0, 120)}…` : visible}»` : `\nLa ${pagina === document.body ? 'página' : 'pantalla'} está vacía (¿faltó el render?).`;
    };
    let m;
    if ((m = first.match(/^Unable to find an accessible element with the role "([^"]+)"(?: and name `?"?([^"`]*)"?`?)?/))) {
        return `No hay ningún elemento con el rol "${m[1]}"${m[2] !== undefined ? ` y el nombre "${m[2]}"` : ''}.${enPagina()}`;
    }
    if ((m = first.match(/^Unable to find an element with the text: (.*?)\. This could be/)) || (m = first.match(/^Unable to find an element with the text: (.*)$/))) {
        return `No hay ningún elemento con el texto "${m[1]}" (tiene que ser el texto entero, con mayúsculas y todo).${enPagina()}`;
    }
    if ((m = first.match(/^Unable to find a label with the text of: (.*)$/))) return `No hay ninguna etiqueta con el texto "${m[1]}".${enPagina()}`;
    if ((m = first.match(/^Unable to find an element by: \[data-testid="([^"]+)"\]/))) return `No hay ningún elemento con data-testid "${m[1]}".${enPagina()}`;
    if ((m = first.match(/^Found multiple elements with the (role|text)[: ]+"?([^"]*)"?/))) {
        return `Hay más de un elemento con ${m[1] === 'role' ? 'el rol' : 'el texto'} "${m[2]}": getBy… busca uno solo (usá getAllBy…, o buscalo por su nombre).`;
    }
    return error?.name === 'TestingLibraryElementError' ? first : message;
}

// ── vi.fn: una función espía, que anota con qué la llamaron ──
export const vi = {
    fn(impl = () => undefined) {
        const espia = (...args) => {
            espia.mock.calls.push(args);
            return impl(...args);
        };
        espia.mock = { calls: [] };
        espia.__espia = true;
        return espia;
    },
};

// ── expect ──
const mostrar = (valor) => {
    if (valor instanceof Element) return `<${valor.tagName.toLowerCase()}>`;
    if (typeof valor === 'string') return JSON.stringify(valor);
    if (typeof valor === 'function') return 'una función';
    try {
        return JSON.stringify(valor);
    } catch {
        return String(valor);
    }
};

function igual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => igual(a[k], b[k]));
}

const esElemento = (valor, matcher) => {
    if (!(valor instanceof Element)) throw new Error(`${matcher} necesita un elemento de la página (por ejemplo, screen.getByRole(…)), y llegó ${mostrar(valor)}.`);
};
const texto = (el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

const MATCHERS = {
    toBe: (v, esperado) => [Object.is(v, esperado), `se esperaba ${mostrar(esperado)} y llegó ${mostrar(v)}`, `no se esperaba ${mostrar(esperado)}`],
    toEqual: (v, esperado) => [igual(v, esperado), `se esperaba ${mostrar(esperado)} y llegó ${mostrar(v)}`, `no se esperaba ${mostrar(esperado)}`],
    toBeTruthy: (v) => [Boolean(v), `se esperaba algo verdadero y llegó ${mostrar(v)}`, `se esperaba algo falso y llegó ${mostrar(v)}`],
    toBeFalsy: (v) => [!v, `se esperaba algo falso y llegó ${mostrar(v)}`, `se esperaba algo verdadero y llegó ${mostrar(v)}`],
    toBeNull: (v) => [v === null, `se esperaba null y llegó ${mostrar(v)}`, 'no se esperaba null'],
    toBeUndefined: (v) => [v === undefined, `se esperaba undefined y llegó ${mostrar(v)}`, 'no se esperaba undefined'],
    toBeDefined: (v) => [v !== undefined, 'se esperaba un valor y llegó undefined', `se esperaba undefined y llegó ${mostrar(v)}`],
    toContain: (v, parte) => [v != null && v.includes(parte), `${mostrar(v)} no tiene ${mostrar(parte)}`, `${mostrar(v)} tiene ${mostrar(parte)}`],
    toHaveLength: (v, n) => [v?.length === n, `se esperaba largo ${n} y tiene ${v?.length}`, `no se esperaba largo ${n}`],
    toBeGreaterThan: (v, n) => [v > n, `se esperaba más que ${n} y llegó ${mostrar(v)}`, `se esperaba ${n} o menos y llegó ${mostrar(v)}`],
    toBeLessThan: (v, n) => [v < n, `se esperaba menos que ${n} y llegó ${mostrar(v)}`, `se esperaba ${n} o más y llegó ${mostrar(v)}`],
    toThrow: (fn, mensaje) => {
        try {
            fn();
        } catch (error) {
            const ok = mensaje === undefined || String(error?.message).includes(mensaje);
            return [ok, `tiró «${error?.message}», y se esperaba un error con «${mensaje}»`, `no se esperaba un error, y tiró «${error?.message}»`];
        }
        return [false, 'se esperaba que tirara un error, y no tiró ninguno', ''];
    },
    toHaveBeenCalled: (f) => [f.mock.calls.length > 0, 'se esperaba que la llamaran, y nadie la llamó', `no se esperaba que la llamaran, y la llamaron ${f.mock.calls.length} veces`],
    toHaveBeenCalledTimes: (f, n) => [f.mock.calls.length === n, `se esperaba que la llamaran ${n} veces, y la llamaron ${f.mock.calls.length}`, `no se esperaba que la llamaran ${n} veces`],
    toHaveBeenCalledWith: (f, ...args) => [f.mock.calls.some((c) => igual(c, args)), `nadie la llamó con ${mostrar(args)} (la llamaron con ${f.mock.calls.map(mostrar).join(', ') || 'nada'})`, `la llamaron con ${mostrar(args)}`],
    // Los de la página (como los de jest-dom)
    toBeInTheDocument: (el) => [el instanceof Element && el.isConnected, 'el elemento no está en la página', 'el elemento está en la página'],
    toHaveTextContent: (el, esperado) => {
        esElemento(el, 'toHaveTextContent');
        const t = texto(el);
        const ok = esperado instanceof RegExp ? esperado.test(t) : t.includes(String(esperado));
        return [ok, `el texto es ${mostrar(t)} y se esperaba ${esperado instanceof RegExp ? esperado : mostrar(esperado)}`, `el texto es ${mostrar(t)}`];
    },
    toBeDisabled: (el) => (esElemento(el, 'toBeDisabled'), [el.disabled === true || el.getAttribute('aria-disabled') === 'true', 'el elemento no está deshabilitado', 'el elemento está deshabilitado']),
    toBeEnabled: (el) => (esElemento(el, 'toBeEnabled'), [!(el.disabled === true || el.getAttribute('aria-disabled') === 'true'), 'el elemento está deshabilitado', 'el elemento no está deshabilitado']),
    toHaveAttribute: (el, nombre, valor) => {
        esElemento(el, 'toHaveAttribute');
        const tiene = el.hasAttribute(nombre);
        const ok = tiene && (valor === undefined || el.getAttribute(nombre) === String(valor));
        return [ok, tiene ? `${nombre} vale ${mostrar(el.getAttribute(nombre))} y se esperaba ${mostrar(valor)}` : `el elemento no tiene ${nombre}`, `el elemento tiene ${nombre}`];
    },
    // Los de React Native (R04 de React Native, como los de la Testing Library de React Native).
    toBeOnTheScreen: (el) => [el instanceof Element && el.isConnected, 'el elemento no está en la pantalla', 'el elemento está en la pantalla'],
    toHaveDisplayValue: (el, valor) => {
        esElemento(el, 'toHaveDisplayValue');
        const v = el.matches('input, textarea') ? el.value : (el.querySelector('input, textarea')?.value ?? '');
        const ok = valor instanceof RegExp ? valor.test(v) : v === String(valor);
        return [ok, `lo escrito es ${mostrar(v)} y se esperaba ${valor instanceof RegExp ? valor : mostrar(valor)}`, `lo escrito es ${mostrar(v)}`];
    },
    toHaveValue: (el, valor) => (esElemento(el, 'toHaveValue'), [String(el.value) === String(valor), `el valor es ${mostrar(el.value)} y se esperaba ${mostrar(valor)}`, `el valor es ${mostrar(el.value)}`]),
    toBeChecked: (el) => (esElemento(el, 'toBeChecked'), [el.checked === true || el.getAttribute('aria-checked') === 'true', 'el elemento no está marcado', 'el elemento está marcado']),
    toHaveClass: (el, clase) => (esElemento(el, 'toHaveClass'), [el.classList.contains(clase), `el elemento no tiene la clase ${mostrar(clase)} (tiene ${mostrar(el.className)})`, `el elemento tiene la clase ${mostrar(clase)}`]),
    toHaveFocus: (el) => (esElemento(el, 'toHaveFocus'), [el.ownerDocument.activeElement === el, 'el elemento no tiene el foco', 'el elemento tiene el foco']),
    toBeVisible: (el) => {
        esElemento(el, 'toBeVisible');
        let visible = el.isConnected;
        for (let n = el; n && visible; n = n.parentElement) {
            const s = getComputedStyle(n);
            if (s.display === 'none' || s.visibility === 'hidden' || n.hidden) visible = false;
        }
        return [visible, 'el elemento no se ve', 'el elemento se ve'];
    },
};

export function expect(valor) {
    const armar = (negado) => {
        const out = {};
        for (const [nombre, matcher] of Object.entries(MATCHERS)) {
            out[nombre] = (...args) => {
                const [ok, siFalla, siNegadoFalla] = matcher(valor, ...args);
                if (ok === negado) throw new Error(`expect(…)${negado ? '.not' : ''}.${nombre}: ${negado ? siNegadoFalla : siFalla}`);
            };
        }
        return out;
    };
    return Object.assign(armar(false), { not: armar(true) });
}
