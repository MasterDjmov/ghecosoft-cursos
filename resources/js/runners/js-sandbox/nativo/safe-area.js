// 'react-native-safe-area-context' en la caja (D133): lo que usa Expo para no dibujar debajo de la barra de arriba ni
// de la rayita de los gestos. Los bordes salen del celular de mentira (js-sandbox/nativo.js) y cambian al girarlo.
import { createContext, createElement, forwardRef, useContext, useSyncExternalStore } from 'react';
import { View } from 'react-native';

const C = window.__celular;
const subscribe = (change) => C.onSize(change);
let last = null;
const current = () => {
    const next = C.insets();
    if (!last || ['top', 'right', 'bottom', 'left'].some((side) => last[side] !== next[side])) last = next;
    return last;
};

const Insets = createContext(null);
const Frame = createContext(null);

export function SafeAreaProvider({ children, style }) {
    const insets = useSyncExternalStore(subscribe, current);
    const frame = useSyncExternalStore(subscribe, () => C.window());
    return createElement(Insets.Provider, { value: insets },
        createElement(Frame.Provider, { value: { x: 0, y: 0, width: frame.width, height: frame.height } },
            createElement(View, { style: [{ flex: 1 }, style] }, children)));
}

export function useSafeAreaInsets() {
    const own = useContext(Insets);
    const insets = useSyncExternalStore(subscribe, current);
    return own ?? insets;
}

export function useSafeAreaFrame() {
    const own = useContext(Frame);
    const size = useSyncExternalStore(subscribe, () => C.window());
    return own ?? { x: 0, y: 0, width: size.width, height: size.height };
}

/** `edges` dice qué bordes cuida (por defecto, los cuatro). */
export const SafeAreaView = forwardRef(function SafeAreaView({ edges, style, children, ...rest }, ref) {
    const insets = useSafeAreaInsets();
    const list = Array.isArray(edges) ? edges : edges && typeof edges === 'object' ? Object.keys(edges).filter((k) => edges[k] !== 'off') : ['top', 'right', 'bottom', 'left'];
    const padding = {};
    for (const side of list) padding[`padding${side[0].toUpperCase()}${side.slice(1)}`] = insets[side];
    return createElement(View, { ref, ...rest, style: [{ flex: 1 }, style, padding] }, children);
});

export const SafeAreaInsetsContext = Insets;
export const initialWindowMetrics = { insets: C.insets(), frame: { x: 0, y: 0, ...C.window() } };
