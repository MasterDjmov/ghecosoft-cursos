// 'react-native' en la caja (D133): react-native-web ('caja-rnw') con lo que en un celular Android es distinto.
// Lo que no se nombra acá sale tal cual de react-native-web. Habla con el celular de mentira por window.__celular
// (js-sandbox/nativo.js). Se le pasa a la caja como texto (react.js), igual que el paquete de react-native-web.
import { Children, createElement, forwardRef, useEffect, useRef, useSyncExternalStore } from 'react';
import * as R from 'caja-rnw';

export * from 'caja-rnw';

const C = window.__celular;

// Animated con useNativeDriver: true (lo que se recomienda en un celular) en la web avisa que no hay módulo nativo y
// anima igual con JavaScript. En un celular ese aviso no sale: acá tampoco.
const warn = console.warn;
console.warn = (...args) => {
    if (/^Animated: `useNativeDriver` is not supported/.test(String(args[0]))) return;
    warn(...args);
};

// Los componentes que se envuelven no aparecen dos veces en «Las piezas» (world.js saltea los marcados).
const transparent = (component, name) => {
    component.displayName = name;
    Object.defineProperty(component, '__caja', { value: true });
    return component;
};

// Como React Native: un texto suelto adentro de un View (sin <Text>) rompe la app. react-native-web lo dejaría pasar.
function checkText(children, where) {
    Children.forEach(children, (child) => {
        if ((typeof child === 'string' && child !== '') || typeof child === 'number') {
            throw new Error(`Text strings must be rendered within a <Text> component. (en un <${where}>: «${String(child).slice(0, 40)}»)`);
        }
    });
}
const strict = (Base, name) => transparent(forwardRef((props, ref) => {
    if (typeof props.children !== 'function') checkText(props.children, name);
    return createElement(Base, { ...props, ref });
}), name);

// Las listas salen tal cual de react-native-web, pero con su nombre: en el paquete armado quedan achicadas, y así
// «dibujos FlatList» y «Las piezas» las reconocen.
for (const name of ['FlatList', 'SectionList', 'VirtualizedList']) if (R[name] && !R[name].displayName) R[name].displayName = name;

export const View = strict(R.View, 'View');
export const ScrollView = strict(R.ScrollView, 'ScrollView');
export const Pressable = strict(R.Pressable, 'Pressable');
export const TouchableOpacity = strict(R.TouchableOpacity, 'TouchableOpacity');
// En Android, el SafeAreaView de react-native no hace nada (es solo de iPhone): por eso Expo usa
// react-native-safe-area-context. Acá pasa lo mismo.
export const SafeAreaView = strict(R.View, 'SafeAreaView');

// El Espejo hace de celular Android (decidido el 2026-12-10).
export const Platform = {
    OS: 'android',
    Version: 35,
    isTV: false,
    isTesting: false,
    constants: { Release: '15', Model: 'Espejo de bolsillo', Brand: 'Archipiélago', reactNativeVersion: { major: 0, minor: 86, patch: 0 } },
    select(options) {
        if ('android' in options) return options.android;
        if ('native' in options) return options.native;
        return options.default;
    },
};

// El tamaño de la pantalla: el del celular de mentira, no el de la ventana del navegador.
export const Dimensions = {
    get() {
        return C.window();
    },
    addEventListener(type, handler) {
        const off = C.onSize((size) => handler({ window: size, screen: size }));
        return { remove: off };
    },
};
export function useWindowDimensions() {
    return useSyncExternalStore((change) => C.onSize(change), () => C.window());
}

// El botón «atrás» de Android.
export const BackHandler = {
    addEventListener(type, handler) {
        const off = C.addBack(handler);
        return { remove: off };
    },
    exitApp() {
        C.exit();
    },
};

// Como en Android: con un Modal abierto, «atrás» llama a su onRequestClose (y sin él no hace nada: la ventana queda
// abierta); no sigue a la navegación. react-native-web solo lo cierra con Escape.
export const Modal = transparent(forwardRef((props, ref) => {
    const close = useRef(props.onRequestClose);
    close.current = props.onRequestClose;
    const visible = props.visible !== false;
    useEffect(() => {
        if (!visible) return undefined;
        return C.addBack(() => {
            close.current?.();
            return true;
        });
    }, [visible]);
    return createElement(R.Modal, { ...props, ref });
}), 'Modal');

// La barra de arriba (la hora, la señal y la batería), como la de React Native.
const BAR_STYLE = { 'light-content': 'light', 'dark-content': 'dark', default: 'dark' };
function StatusBarRN({ barStyle, backgroundColor, hidden }) {
    C.setBar({
        ...(barStyle ? { style: BAR_STYLE[barStyle] ?? 'dark' } : {}),
        ...(backgroundColor !== undefined ? { background: backgroundColor } : {}),
        ...(hidden !== undefined ? { hidden: Boolean(hidden) } : {}),
    });
    return null;
}
StatusBarRN.setBarStyle = (style) => C.setBar({ style: BAR_STYLE[style] ?? 'dark' });
StatusBarRN.setBackgroundColor = (color) => C.setBar({ background: color });
StatusBarRN.setHidden = (hidden) => C.setBar({ hidden: Boolean(hidden) });
StatusBarRN.currentHeight = 32;
export const StatusBar = transparent(StatusBarRN, 'StatusBar');

// Las alertas del sistema: un diálogo en el celular; cada botón se toca («tocar "Borrar"»).
export const Alert = {
    alert(title, message, buttons) {
        C.dialog(title, message, buttons);
    },
};

// Vibrar: queda anotado (en una compu no hay motor).
export const Vibration = {
    vibrate(pattern = 400) {
        C.vibrate(Array.isArray(pattern) ? `patrón ${pattern.join('-')}` : `${pattern} ms`);
    },
    cancel() {},
};

// Abrir enlaces y compartir: la caja no sale a internet, así que quedan anotados.
export const Linking = {
    openURL(url) {
        notice('enlace', url);
        return Promise.resolve(true);
    },
    canOpenURL() {
        return Promise.resolve(true);
    },
    getInitialURL() {
        return Promise.resolve(null);
    },
    openSettings() {
        notice('enlace', 'abrió los ajustes del celular');
        return Promise.resolve();
    },
};
export const Share = {
    share(content) {
        notice('compartir', [content?.title, content?.message, content?.url].filter(Boolean).join(' · '));
        return Promise.resolve({ action: 'sharedAction' });
    },
    sharedAction: 'sharedAction',
    dismissedAction: 'dismissedAction',
};

function notice(kind, text) {
    C.note(kind, text);
}
