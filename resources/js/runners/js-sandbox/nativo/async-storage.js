// '@react-native-async-storage/async-storage' en la caja (D133): lo que guarda una app de React Native en el celular.
// Va sobre el almacenamiento de la caja (el mismo que localStorage), así se puede traer cargado desde la consigna y se
// ve en «guardado clave». Todo devuelve promesas, como el de verdad.
const store = window.localStorage;
const later = (fn) => new Promise((resolve, reject) => {
    try {
        resolve(fn());
    } catch (error) {
        reject(error);
    }
});
const text = (value, key) => {
    if (typeof value !== 'string') throw new Error(`[AsyncStorage] Solo se guardan textos: «${key}» recibió ${value === null ? 'null' : typeof value}. Pasalo con JSON.stringify.`);
    return value;
};

const AsyncStorage = {
    getItem: (key) => later(() => store.getItem(key)),
    setItem: (key, value) => later(() => store.setItem(key, text(value, key))),
    removeItem: (key) => later(() => store.removeItem(key)),
    mergeItem: (key, value) => later(() => {
        const before = JSON.parse(store.getItem(key) ?? '{}');
        store.setItem(key, JSON.stringify({ ...before, ...JSON.parse(text(value, key)) }));
    }),
    clear: () => later(() => store.clear()),
    getAllKeys: () => later(() => Object.keys(store)),
    multiGet: (keys) => later(() => keys.map((key) => [key, store.getItem(key)])),
    multiSet: (pairs) => later(() => pairs.forEach(([key, value]) => store.setItem(key, text(value, key)))),
    multiRemove: (keys) => later(() => keys.forEach((key) => store.removeItem(key))),
};

export default AsyncStorage;
export const useAsyncStorage = (key) => ({
    getItem: () => AsyncStorage.getItem(key),
    setItem: (value) => AsyncStorage.setItem(key, value),
    removeItem: () => AsyncStorage.removeItem(key),
});
