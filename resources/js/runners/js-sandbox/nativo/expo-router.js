// 'expo-router' en la caja (D133): las pantallas son los archivos de app/ (como en Expo). react.js arma la entrada con
// todos esos archivos y monta <ExpoRoot routes={[{ file, module }]}>. Lo que se arma acá:
// - las rutas: app/index.tsx → /, app/detalle/[id].tsx → /detalle/3, app/(tabs)/ajustes.tsx → /ajustes (el grupo
//   entre paréntesis no va en la dirección), app/[...resto].tsx atrapa todo y app/+not-found.tsx es «no existe»;
// - los _layout.tsx, con <Stack>, <Tabs> o <Slot> (sin _layout en app/, una Stack);
// - un solo historial para toda la app: cada navegación suma, cambia o saca la última entrada; cada navegador dibuja
//   sus pantallas con las entradas que le tocan, y las de atrás quedan montadas pero ocultas (no pierden su estado);
// - Link, Redirect, router y los hooks (useRouter, useLocalSearchParams, usePathname, useSegments, useNavigation,
//   useFocusEffect…);
// - el celular: «atrás» (el botón, el evento «atrás» o BackHandler) vuelve una pantalla, el estado «ruta» dice la
//   dirección y «pantallas», las que están abiertas.
import {
    Children, cloneElement, createContext, createElement, isValidElement, useContext, useEffect,
    useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
} from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

const C = window.__celular;
const CODE = /\.(tsx|ts|jsx|js)$/;
const isGroup = (segment) => /^\(.+\)$/.test(segment);

// ─────────────────────────────── Las rutas, a partir de los archivos ───────────────────────────────

/** Una carpeta de app/: su _layout (si tiene), sus archivos y sus carpetas. */
function folder(name, parent) {
    return { name, path: parent ? [...parent.path, name] : [], layout: null, files: new Map(), folders: new Map() };
}

function buildTree(routes) {
    const root = folder('app', null);
    for (const { file, module } of routes) {
        const parts = file.replace(/^app\//, '').replace(CODE, '').split('/');
        const leaf = parts.pop();
        let dir = root;
        for (const part of parts) {
            if (!dir.folders.has(part)) dir.folders.set(part, folder(part, dir));
            dir = dir.folders.get(part);
        }
        if (leaf === '_layout') dir.layout = { file, module };
        else dir.files.set(leaf, { file, module });
    }
    return root;
}

/**
 * Lo que dibuja cada navegador (un _layout): sus archivos y sus carpetas. Una carpeta con su propio _layout es una
 * sola pantalla (su navegador); una sin _layout suma sus archivos con el nombre de la carpeta adelante.
 */
function screensOf(dir, prefix = '') {
    const out = [];
    for (const [name, leaf] of dir.files) out.push({ name: prefix + name, leaf, segments: [...dir.path, name] });
    for (const [name, sub] of dir.folders) {
        if (sub.layout) out.push({ name: prefix + name, navigator: sub });
        else out.push(...screensOf(sub, `${prefix}${name}/`));
    }
    return out;
}

/** Todas las pantallas que se pueden abrir, con la cadena de navegadores que hay que atravesar. */
function flatten(dir, chain = [], keys = []) {
    dir.screens ??= screensOf(dir);
    const out = [];
    for (const screen of dir.screens) {
        if (screen.navigator) out.push(...flatten(screen.navigator, [...chain, dir], [...keys, screen.name]));
        else out.push(route(screen, [...chain, dir], [...keys, screen.name]));
    }
    return out;
}

function route(screen, chain, keys) {
    const segments = screen.segments;
    const url = segments.filter((s) => !isGroup(s));
    if (url.at(-1) === 'index') url.pop();
    const notFound = url.at(-1) === '+not-found';
    return { file: screen.leaf.file, module: screen.leaf.module, segments, url, chain, keys, notFound, score: notFound ? -1 : score(url) };
}

// Las rutas fijas ganan a las de [id], y esas a las de [...resto] (como en Expo).
function score(url) {
    return url.reduce((total, s) => total * 3 + (s.startsWith('[...') ? 0 : s.startsWith('[') ? 1 : 2), 1);
}

function match(routes, pathname) {
    const parts = pathname.split('/').filter(Boolean).map((p) => decodeURIComponent(p));
    let best = null;
    for (const r of routes) {
        if (r.notFound) continue;
        const params = {};
        let ok = true;
        let i = 0;
        for (const s of r.url) {
            if (s.startsWith('[...')) {
                if (i >= parts.length) { ok = false; break; }
                params[s.slice(4, -1)] = parts.slice(i);
                i = parts.length;
            } else if (s.startsWith('[')) {
                if (i >= parts.length) { ok = false; break; }
                params[s.slice(1, -1)] = parts[i++];
            } else if (parts[i++] !== s) {
                ok = false;
                break;
            }
        }
        if (ok && i === parts.length && (!best || r.score > best.route.score)) best = { route: r, params };
    }
    if (best) return best;
    const missing = routes.find((r) => r.notFound);
    return { route: missing ?? null, params: {} };
}

// ─────────────────────────────── Las direcciones ───────────────────────────────

/** '/detalle/[id]' con { id: 3 } → '/detalle/3'; lo que sobra de params va de consulta (?orden=nombre). */
function hrefToString(href, from) {
    if (href && typeof href === 'object') {
        const params = { ...(href.params ?? {}) };
        let path = String(href.pathname ?? '/').replace(/\[(\.\.\.)?([\w-]+)\]/g, (all, rest, name) => {
            const value = params[name];
            delete params[name];
            if (value === undefined) return all;
            return rest && Array.isArray(value) ? value.map(encodeURIComponent).join('/') : encodeURIComponent(String(value));
        });
        path = resolve(path, from);
        const query = new URLSearchParams(Object.entries(params).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, String(x)]) : v === undefined ? [] : [[k, String(v)]]))).toString();
        return query ? `${path}?${query}` : path;
    }
    const text = String(href ?? '/');
    const [path, query] = text.split('?');
    const full = resolve(path, from);
    return query ? `${full}?${query}` : full;
}

// Sin barra adelante, la dirección es relativa a la pantalla de ahora (como un enlace de la web).
function resolve(path, from = '/') {
    if (path.startsWith('/')) return normalize(path);
    const base = from.split('/').filter(Boolean);
    base.pop();
    return normalize(`/${[...base, path].join('/')}`);
}

function normalize(path) {
    const out = [];
    for (const part of path.split('/')) {
        if (!part || part === '.') continue;
        if (part === '..') out.pop();
        else out.push(part);
    }
    return `/${out.join('/')}`;
}

// ─────────────────────────────── El historial ───────────────────────────────

let routes = [];
let history = [];
let counter = 0;
const listeners = new Set();
const kinds = new Map(); // carpeta del _layout → 'stack' | 'tabs' | 'slot' (lo anota cada navegador al dibujarse)

function entry(text) {
    const [pathname, query = ''] = text.split('?');
    const found = match(routes, pathname);
    const params = { ...found.params };
    for (const [k, v] of new URLSearchParams(query)) params[k] = v;
    return { key: `pantalla-${++counter}`, href: text, pathname, route: found.route, params };
}

function commit(next) {
    history = next;
    for (const fn of [...listeners]) fn();
    window.__cajaRuta?.(history.at(-1).href);
}

const top = () => history.at(-1);

/** Hasta dónde comparten navegadores dos entradas: el primer navegador donde se separan. */
function divergence(a, b) {
    let d = 0;
    const ka = a.route?.keys ?? [];
    const kb = b.route?.keys ?? [];
    while (d < ka.length - 1 && d < kb.length - 1 && ka[d] === kb[d]) d++;
    return d;
}

function go(href, { replace = false, push = false } = {}) {
    const text = hrefToString(href, top()?.pathname);
    const current = top();
    if (!push && current && text === current.href) return;
    const next = entry(text);
    if (replace || !current) {
        commit([...history.slice(0, -1), next]);
        return;
    }
    // Dónde se separan: si ese navegador es una Stack, la pantalla nueva se apila; si son pestañas (o un Slot), cambia
    // la que se ve y lo de esas pestañas sale del historial (las visitadas siguen montadas en el Tabs).
    const d = divergence(current, next);
    const navigator = next.route?.chain[d] ?? current.route?.chain[d];
    const kind = (navigator && kinds.get(navigator)) ?? 'stack';
    if (kind === 'stack' || push) {
        commit([...history, next]);
        return;
    }
    const shared = (current.route?.keys ?? []).slice(0, d).join('\u0000');
    let start = history.length - 1;
    while (start > 0 && (history[start - 1].route?.keys ?? []).slice(0, d).join('\u0000') === shared) start--;
    commit([...history.slice(0, start), next]);
}

function back() {
    if (history.length > 1) commit(history.slice(0, -1));
    else C.note('celular', 'atrás en la primera pantalla: la app se cerraría');
}

export const router = {
    push: (href, options) => go(href, { ...options, push: true }),
    navigate: (href, options) => go(href, options),
    replace: (href, options) => go(href, { ...options, replace: true }),
    back,
    canGoBack: () => history.length > 1,
    dismiss: (count = 1) => commit(history.slice(0, Math.max(1, history.length - count))),
    dismissAll: () => commit(history.slice(0, 1)),
    dismissTo: (href) => {
        const text = hrefToString(href, top()?.pathname);
        const i = history.findLastIndex((e) => e.href === text);
        if (i === -1) go(href, { replace: true });
        else commit(history.slice(0, i + 1));
    },
    canDismiss: () => history.length > 1,
    setParams: (params) => {
        const current = top();
        const merged = { ...current.params, ...params };
        const dynamic = new Set((current.route?.url ?? []).filter((s) => s.startsWith('[')).map((s) => s.replace(/^\[(\.\.\.)?|\]$/g, '')));
        const pathname = (current.route?.url ?? []).length
            ? hrefToString({ pathname: `/${current.route.url.join('/')}`, params: Object.fromEntries(Object.entries(merged).filter(([k]) => dynamic.has(k))) })
            : current.pathname;
        const query = new URLSearchParams(Object.entries(merged).filter(([k, v]) => !dynamic.has(k) && v !== undefined).map(([k, v]) => [k, String(v)])).toString();
        commit([...history.slice(0, -1), { ...current, params: merged, pathname, href: query ? `${pathname}?${query}` : pathname }]);
    },
};

const subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};
const useHistory = () => useSyncExternalStore(subscribe, () => history);

// ─────────────────────────────── Dibujar ───────────────────────────────

// Qué navegador se está dibujando y con qué entradas del historial.
const Level = createContext(null);
// La pantalla en la que está un componente: su entrada, si se ve y cómo cambiar sus opciones.
const Screen = createContext(null);

/** Las entradas de un navegador, de a una pantalla: las que siguen en el mismo navegador hijo van juntas. */
function runs(level) {
    const out = [];
    for (const e of level.entries) {
        const name = e.route?.keys[level.depth] ?? '+not-found';
        const child = level.dir.screens?.find((s) => s.name === name);
        const last = out.at(-1);
        if (child?.navigator && last && last.name === name) last.entries.push(e);
        // La clave de un navegador hijo no cambia aunque cambien sus entradas (las pestañas no se vuelven a montar).
        else out.push({ name, child, entries: [e], key: child?.navigator ? `${name}#${out.filter((r) => r.name === name).length}` : e.key });
    }
    return out;
}

function renderRun(level, run) {
    if (run.child?.navigator) {
        const dir = run.child.navigator;
        dir.screens ??= screensOf(dir);
        return createElement(Level.Provider, { value: { dir, entries: run.entries, depth: level.depth + 1 } }, layoutOf(dir));
    }
    return createElement(Page, { entry: run.entries.at(-1) });
}

function layoutOf(dir) {
    if (!dir.layout) return createElement(Stack);
    const Layout = dir.layout.module.default;
    if (typeof Layout !== 'function') throw new Error(`${dir.layout.file} no tiene export default: el _layout tiene que exportar su componente (por ejemplo, export default function Layout() { return <Stack />; }).`);
    return createElement(Layout);
}

function Page({ entry: e }) {
    if (!e.route) return createElement(Unmatched, { pathname: e.pathname });
    const Component = e.route.module.default;
    if (typeof Component !== 'function') throw new Error(`${e.route.file} no tiene export default: cada pantalla de app/ exporta su componente (export default function Pantalla() { … }).`);
    return createElement(Component);
}

function Unmatched({ pathname }) {
    return createElement(View, { style: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 } },
        createElement(Text, { style: { fontSize: 20, fontWeight: '700' } }, 'Unmatched Route'),
        createElement(Text, { style: { color: '#555' } }, `No hay ninguna pantalla para ${pathname}`),
        createElement(Link, { href: '/', style: { color: '#2563eb' } }, 'Volver al inicio'));
}

/** La raíz: la monta la entrada que arma react.js con todos los archivos de app/. */
export function ExpoRoot({ routes: files }) {
    const tree = useMemo(() => {
        const dir = buildTree(files);
        routes = flatten(dir);
        if (!history.length) history = [entry(hrefToString(window.__cajaRutaInicial ?? '/'))];
        return dir;
    }, [files]);
    const entries = useHistory();
    useEffect(() => {
        window.__cajaRuta?.(top().href);
        window.__cajaNavegar = (to) => (to === -1 ? back() : go(to));
        C.navigator = { canGoBack: router.canGoBack, goBack: back, screens: () => history.map((e) => e.href) };
    }, []);
    return createElement(SafeAreaProvider, null,
        createElement(Screen.Provider, { value: ROOT_SCREEN },
            createElement(Level.Provider, { value: { dir: tree, entries, depth: 0 } }, layoutOf(tree))));
}
const ROOT_SCREEN = { entry: null, focused: true, setOptions() {}, name: '' };

// Las opciones de cada pantalla: las del navegador (screenOptions), las de <Stack.Screen name> en el _layout y las
// que pone la pantalla misma (<Stack.Screen options> adentro, o navigation.setOptions).
function declared(children) {
    const out = {};
    Children.forEach(children, (child) => {
        if (isValidElement(child) && child.type === ScreenOptions && child.props.name) out[child.props.name] = child.props;
    });
    return out;
}
const pick = (options, run) => (typeof options === 'function' ? options({ route: { name: run.name, params: run.entries.at(-1).params } }) : options ?? {});

function useNavigator(kind, props) {
    const level = useContext(Level);
    if (!level) throw new Error(`<${kind === 'tabs' ? 'Tabs' : kind === 'slot' ? 'Slot' : 'Stack'}> va en un _layout de app/`);
    kinds.set(level.dir, kind);
    const [own, setOwn] = useState({});
    const parent = useContext(Screen);
    const list = runs(level);
    const named = declared(props.children);
    const screen = (run, i, focused) => {
        const options = { ...pick(props.screenOptions, run), ...pick(named[run.name]?.options, run), ...(own[run.key] ?? {}) };
        const value = {
            entry: run.entries.at(-1),
            name: run.name,
            focused: focused && parent.focused,
            options,
            index: i,
            setOptions: (more) => setOwn((all) => ({ ...all, [run.key]: { ...(all[run.key] ?? {}), ...more } })),
        };
        return { run, value, options };
    };
    return { level, list, named, screen, parent };
}

// Un modal (presentation: 'modal' o 'formSheet') sube desde abajo, con las puntas redondeadas y una ✕ para cerrar.
const modal = (options) => options.presentation === 'modal' || options.presentation === 'formSheet' || options.presentation === 'fullScreenModal';

function Header({ options, name, canGoBack }) {
    const insets = useSafeAreaInsets();
    if (options.headerShown === false) return null;
    const tint = options.headerTintColor ?? '#111827';
    const background = options.headerStyle?.backgroundColor ?? '#ffffff';
    const title = options.headerTitle ?? options.title ?? name;
    const right = options.headerRight?.({ tintColor: tint, canGoBack });
    const left = options.headerLeft?.({ tintColor: tint, canGoBack });
    return createElement(View, {
        role: 'banner',
        style: { paddingTop: insets.top, backgroundColor: background, borderBottomWidth: options.headerShadowVisible === false ? 0 : 1, borderBottomColor: '#e5e7eb' },
    }, createElement(View, { style: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8 } },
        left ?? (canGoBack && options.headerBackVisible !== false
            ? createElement(Pressable, { role: 'button', 'aria-label': modal(options) ? 'Cerrar' : 'Volver', onPress: back, style: { padding: 8 } },
                createElement(Text, { style: { fontSize: 22, color: tint } }, modal(options) ? '✕' : '←'))
            : null),
        createElement(View, { style: { flex: 1, alignItems: options.headerTitleAlign === 'center' ? 'center' : 'flex-start', paddingLeft: canGoBack || left ? 0 : 8 } },
            typeof title === 'function'
                ? title({ children: options.title ?? name, tintColor: tint })
                : createElement(Text, { role: 'heading', numberOfLines: 1, style: { fontSize: 20, fontWeight: '600', color: tint, ...(options.headerTitleStyle ?? {}) } }, String(title))),
        right ?? null));
}

/** <Stack>: las pantallas una encima de la otra; se ve la última, con su encabezado y la flecha para volver. */
export function Stack(props) {
    const { level, list, screen } = useNavigator('stack', props);
    return createElement(View, { style: { flex: 1 } }, list.map((run, i) => {
        const last = i === list.length - 1;
        const { value, options } = screen(run, i, last);
        const sheet = modal(options) && i > 0 ? { marginTop: 24, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden', backgroundColor: '#ffffff' } : null;
        return createElement(View, { key: run.key, style: [{ flex: 1, display: last ? 'flex' : 'none' }, sheet, options.contentStyle] },
            createElement(Screen.Provider, { value },
                createElement(Header, { options, name: run.name, canGoBack: i > 0 }),
                createElement(View, { style: { flex: 1 } }, renderRun(level, run))));
    }));
}

/** <Tabs>: la barra de pestañas de abajo; las que ya se abrieron siguen montadas. */
export function Tabs(props) {
    const { level, list, named, screen, parent } = useNavigator('tabs', props);
    const insets = useSafeAreaInsets();
    const visited = useRef(new Map());
    const active = list.at(-1);
    visited.current.set(active.name, active);
    // Las pestañas: primero las que nombra el _layout (en ese orden), después las demás; href: null las esconde.
    const order = [...Object.keys(named), ...level.dir.screens.map((s) => s.name).filter((n) => !(n in named))]
        .filter((n) => level.dir.screens.some((s) => s.name === n) && n !== '+not-found')
        .filter((n) => named[n]?.options?.href !== null && !(typeof named[n]?.options === 'object' && named[n]?.options?.href === null));
    const first = order[0];
    // «Atrás» en una pestaña que no es la primera vuelve a la primera (como en Android).
    const focusedHere = parent.focused;
    useEffect(() => C.addBack(() => {
        if (!focusedHere || active.name === first || !first) return false;
        go(tabHref(level, first), {});
        return true;
    }), [focusedHere, active.name, first]);
    const tint = props.screenOptions?.tabBarActiveTintColor ?? '#2563eb';
    const idle = props.screenOptions?.tabBarInactiveTintColor ?? '#6b7280';
    const shown = screen(active, 0, true).options;
    return createElement(View, { style: { flex: 1 } },
        createElement(View, { style: { flex: 1 } }, [...visited.current.values()].map((run) => {
            const on = run.name === active.name;
            const current = on ? active : run;
            const { value, options } = screen(current, 0, on);
            return createElement(View, { key: run.name, style: { flex: 1, display: on ? 'flex' : 'none' } },
                createElement(Screen.Provider, { value },
                    createElement(Header, { options, name: run.name, canGoBack: false }),
                    createElement(View, { style: { flex: 1 } }, renderRun(level, current))));
        })),
        shown.tabBarStyle?.display === 'none' ? null : createElement(View, {
            role: 'tablist',
            style: [{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: '#ffffff', paddingBottom: insets.bottom }, shown.tabBarStyle],
        }, order.map((name) => {
            const on = name === active.name;
            const fake = { name, entries: [active.entries.at(-1)] };
            const options = { ...pick(props.screenOptions, fake), ...pick(named[name]?.options, fake) };
            const color = on ? (options.tabBarActiveTintColor ?? tint) : (options.tabBarInactiveTintColor ?? idle);
            const label = options.tabBarLabel ?? options.title ?? name;
            return createElement(Pressable, {
                key: name, role: 'tab', 'aria-selected': on, 'aria-label': typeof label === 'string' ? label : name,
                onPress: () => go(tabHref(level, name), {}),
                style: { flex: 1, alignItems: 'center', paddingVertical: 6, gap: 2 },
            },
            options.tabBarIcon ? options.tabBarIcon({ focused: on, color, size: 24 }) : null,
            createElement(Text, { style: { fontSize: 12, color } }, typeof label === 'string' ? label : name),
            options.tabBarBadge !== undefined ? createElement(Text, { style: { position: 'absolute', top: 2, right: '30%', backgroundColor: '#ef4444', color: '#fff', borderRadius: 8, paddingHorizontal: 5, fontSize: 11 } }, String(options.tabBarBadge)) : null);
        })));
}

// La dirección de una pestaña: su archivo, o el index de su carpeta.
function tabHref(level, name) {
    const found = routes.filter((r) => r.chain[level.depth] === level.dir && r.keys[level.depth] === name && !r.notFound);
    const best = found.find((r) => r.segments.at(-1) === 'index') ?? found[0];
    return best ? `/${best.url.join('/')}` : '/';
}

/** <Slot>: solo la pantalla de ahora, sin encabezado ni barra (el _layout dibuja lo que quiera alrededor). */
export function Slot(props = {}) {
    const { level, list, screen } = useNavigator('slot', props);
    const run = list.at(-1);
    const { value } = screen(run, 0, true);
    return createElement(Screen.Provider, { key: run.name, value }, renderRun(level, run));
}

/** <Stack.Screen name="…" options={…}> en el _layout, o <Stack.Screen options={…}> adentro de una pantalla. */
function ScreenOptions({ options }) {
    const screen = useContext(Screen);
    const value = typeof options === 'function' ? null : options;
    useLayoutEffect(() => {
        if (value && screen?.setOptions) screen.setOptions(value);
    }, [JSON.stringify(value ?? {}, (k, v) => (typeof v === 'function' ? String(v) : v))]);
    return null;
}
Stack.Screen = ScreenOptions;
Tabs.Screen = ScreenOptions;
Stack.Protected = ({ guard, children }) => (guard ? children : null);

// ─────────────────────────────── Enlaces y hooks ───────────────────────────────

export function Link({ href, replace, push, asChild, children, onPress, style, ...rest }) {
    const press = (event) => {
        event?.preventDefault?.();
        onPress?.(event);
        go(href, { replace, push });
    };
    if (asChild && isValidElement(children)) return cloneElement(children, { onPress: press });
    return createElement(Text, { ...rest, role: 'link', onPress: press, style: [{ color: '#2563eb' }, style] }, children);
}
Link.resolveHref = (href) => hrefToString(href, top()?.pathname);

export function Redirect({ href }) {
    useLayoutEffect(() => {
        go(href, { replace: true });
    }, []);
    return null;
}

export function useRouter() {
    return router;
}

function useScreen() {
    useHistory();
    return useContext(Screen) ?? ROOT_SCREEN;
}

/** Los parámetros de esta pantalla (los [id] de la dirección y los de la consulta), siempre como texto. */
export function useLocalSearchParams() {
    const screen = useScreen();
    return (screen.entry ?? top())?.params ?? {};
}

export function useGlobalSearchParams() {
    useHistory();
    return top()?.params ?? {};
}

export const useSearchParams = useLocalSearchParams;

export function usePathname() {
    useHistory();
    return top()?.pathname ?? '/';
}

/** Las partes de la ruta de la pantalla que se ve, con los grupos: ['(tabs)', 'ajustes']. */
export function useSegments() {
    useHistory();
    const segments = top()?.route?.segments ?? [];
    return segments.at(-1) === 'index' ? segments.slice(0, -1) : segments;
}

export function useNavigation() {
    const screen = useScreen();
    return useMemo(() => ({
        setOptions: (options) => screen.setOptions?.(options),
        goBack: back,
        canGoBack: router.canGoBack,
        navigate: (name, params) => go(name.startsWith('/') ? { pathname: name, params } : { pathname: `/${name}`, params }),
        isFocused: () => screen.focused,
    }), [screen]);
}

export function useIsFocused() {
    return useScreen().focused;
}

/** Corre cuando la pantalla pasa a verse (y limpia cuando deja de verse). Va con useCallback, como en Expo. */
export function useFocusEffect(effect) {
    const focused = useIsFocused();
    useEffect(() => (focused ? effect() : undefined), [focused, effect]);
}

export function useRootNavigationState() {
    const entries = useHistory();
    return { key: 'raiz', index: entries.length - 1, routes: entries.map((e) => ({ key: e.key, name: e.route?.keys.join('/') ?? '+not-found', params: e.params })) };
}

export const SplashScreen = { preventAutoHideAsync: async () => true, hideAsync: async () => {} };
