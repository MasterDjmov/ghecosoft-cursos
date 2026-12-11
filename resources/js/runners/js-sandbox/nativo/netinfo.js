// '@react-native-community/netinfo' en la caja (D133): si hay señal. Se corta y vuelve con «sin-señal» y «con-señal»
// (o el botón del celular); sin señal, fetch falla con «Network request failed», como en un celular.
import { useSyncExternalStore } from 'react';

const C = window.__celular;
let last = C.netState();
const current = () => {
    const next = C.netState();
    if (next.isConnected !== last.isConnected) last = next;
    return last;
};
const subscribe = (change) => {
    C.netListeners.add(change);
    return () => C.netListeners.delete(change);
};

const NetInfo = {
    fetch: () => Promise.resolve(current()),
    addEventListener(listener) {
        const handler = (state) => listener(state);
        C.netListeners.add(handler);
        Promise.resolve().then(() => listener(current()));
        return () => C.netListeners.delete(handler);
    },
};

export default NetInfo;
export const fetch = NetInfo.fetch;
export const addEventListener = NetInfo.addEventListener;
export function useNetInfo() {
    return useSyncExternalStore(subscribe, current);
}
