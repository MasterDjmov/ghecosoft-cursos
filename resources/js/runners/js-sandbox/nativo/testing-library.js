// '@testing-library/react-native' en la caja (D133, R04): las pruebas de una app de celular. En la caja, las piezas de
// React Native se dibujan con react-native-web (son elementos de la página), así que esto es la Testing Library de React
// con los nombres de la de React Native: render y screen buscan igual (por texto, testID, rol, accessibilityLabel,
// placeholder o lo escrito); fireEvent.press toca, fireEvent.changeText escribe y userEvent hace lo mismo con await.
// Corre con el vitest de la caja (también como '@jest/globals', jest-globals.js) y limpia después de cada prueba.
import { render as renderDom, screen as screenDom, fireEvent as fireDom, act, waitFor, within, cleanup } from '@testing-library/react';

export { act, waitFor, within, cleanup };

const QUERIES = ['Text', 'TestId', 'Role', 'LabelText', 'PlaceholderText', 'DisplayValue'];

// Las consultas con sus nombres de React Native (getByText, queryByTestId, findAllByRole…), sobre la página o una parte.
function queries(base) {
    const out = {};
    for (const kind of QUERIES) {
        for (const prefix of ['getBy', 'getAllBy', 'queryBy', 'queryAllBy', 'findBy', 'findAllBy']) {
            out[prefix + kind] = (...args) => base[prefix + kind](...args);
        }
    }
    return out;
}

// La app se dibuja adentro de la pantalla del celular (así se ve), y se busca solo ahí: no en los botones del costado.
const pantalla = () => document.querySelector('.celular-pantalla #root') ?? document.body;
const enPantalla = () => (pantalla() === document.body ? screenDom : within(pantalla()));

export const screen = {};
for (const name of Object.keys(queries(screenDom))) screen[name] = (...args) => enPantalla()[name](...args);

export function render(element, options) {
    // Lo que dejó la prueba anterior (cleanup desmonta la app, pero el lugar queda vacío).
    for (const old of pantalla().querySelectorAll(':scope > [data-prueba]')) if (!old.childElementCount) old.remove();
    const container = document.createElement('div');
    container.dataset.prueba = '';
    container.style.cssText = 'display: flex; flex-direction: column; flex: 1; min-height: 100%;';
    pantalla().append(container);
    const result = renderDom(element, { container, baseElement: pantalla(), ...options });
    const unmount = () => {
        result.unmount();
        container.remove();
    };
    return { ...screen, unmount, rerender: result.rerender, debug: result.debug, root: container };
}

const disabled = (el) => el.closest('[aria-disabled="true"], [disabled]') !== null;

// El campo de texto que tiene que recibir lo escrito: el mismo elemento o el que tiene adentro.
function field(el) {
    if (el.matches?.('input, textarea')) return el;
    const inner = el.querySelector?.('input, textarea');
    if (!inner) throw new Error('changeText necesita un TextInput (por ejemplo, screen.getByPlaceholderText(…)), y llegó otra cosa.');
    return inner;
}

// Tocar: como un dedo, el toque sube hasta la pieza que tiene onPress. Si está deshabilitada (disabled), no pasa nada.
function press(el) {
    if (!(el instanceof Element)) throw new Error('fireEvent.press necesita un elemento de la pantalla (por ejemplo, screen.getByText(…)).');
    if (disabled(el)) return;
    fireDom.click(el);
}

function changeText(el, text) {
    const input = field(el);
    if (input.readOnly || disabled(input)) return;
    fireDom.change(input, { target: { value: String(text) } });
}

export function fireEvent(el, name, ...data) {
    if (name === 'press') return press(el);
    if (name === 'changeText') return changeText(el, data[0]);
    if (name === 'longPress') return fireEvent.longPress(el);
    throw new Error(`fireEvent «${name}»: en la caja se usan press, changeText y longPress.`);
}
fireEvent.press = press;
fireEvent.changeText = changeText;
fireEvent.longPress = (el) => {
    if (disabled(el)) return;
    fireDom.contextMenu(el);
};
fireEvent.scroll = () => {};

// userEvent: lo mismo, pero se espera con await (como en la biblioteca de verdad).
export const userEvent = {
    setup: () => ({
        press: async (el) => act(async () => press(el)),
        type: async (el, text) => act(async () => changeText(el, (field(el).value ?? '') + text)),
        clear: async (el) => act(async () => changeText(el, '')),
    }),
};
