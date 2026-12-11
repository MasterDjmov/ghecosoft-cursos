// 'expo-clipboard' en la caja (D133): un portapapeles propio del celular, que se ve en «portapapeles».
const C = window.__celular;

export function setStringAsync(text) {
    C.clipboard = String(text ?? '');
    C.note('portapapeles', `copió «${C.clipboard}»`);
    return Promise.resolve(true);
}
export const getStringAsync = () => Promise.resolve(C.clipboard);
export const hasStringAsync = () => Promise.resolve(C.clipboard !== '');
