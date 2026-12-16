// node:readline/promises en la caja (D142): pregunta por la consola y contesta con la Entrada de la consigna.
const next = () => (globalThis.__cajaLeer ? globalThis.__cajaLeer() : null);

class Interface {
    async question(text = '') {
        const answer = next();
        console.log(`${text}${answer ?? ''}`);
        if (answer === null) throw new Error('No hay más Entrada para leer.');
        return answer;
    }

    on(name, fn) {
        if (name === 'line') {
            queueMicrotask(() => {
                for (let line = next(); line !== null; line = next()) fn(line);
                this.closing?.();
            });
        }
        if (name === 'close') this.closing = fn;
        return this;
    }

    close() {}

    async* [Symbol.asyncIterator]() {
        for (let line = next(); line !== null; line = next()) yield line;
    }
}
export const createInterface = () => new Interface();
export default { createInterface };
