// Los tipos del «vitest» de la caja (resources/react-caja/vitest.js): lo que se usa en R05-N07 de React.
declare module 'vitest' {
    type Fn = () => unknown | Promise<unknown>;

    export function describe(nombre: string, fn: () => void): void;
    export function it(nombre: string, fn: Fn): void;
    export function test(nombre: string, fn: Fn): void;
    export function beforeEach(fn: Fn): void;
    export function afterEach(fn: Fn): void;

    export interface Mock<A extends unknown[] = any[], R = any> {
        (...args: A): R;
        mock: { calls: A[] };
    }

    export const vi: {
        fn<A extends unknown[] = any[], R = any>(impl?: (...args: A) => R): Mock<A, R>;
    };

    interface Matchers {
        toBe(esperado: unknown): void;
        toEqual(esperado: unknown): void;
        toBeTruthy(): void;
        toBeFalsy(): void;
        toBeNull(): void;
        toBeUndefined(): void;
        toBeDefined(): void;
        toContain(parte: unknown): void;
        toHaveLength(n: number): void;
        toBeGreaterThan(n: number): void;
        toBeLessThan(n: number): void;
        toThrow(mensaje?: string): void;
        toHaveBeenCalled(): void;
        toHaveBeenCalledTimes(n: number): void;
        toHaveBeenCalledWith(...args: unknown[]): void;
        toBeInTheDocument(): void;
        toHaveTextContent(texto: string | RegExp): void;
        toBeDisabled(): void;
        toBeEnabled(): void;
        toHaveAttribute(nombre: string, valor?: unknown): void;
        toHaveValue(valor: unknown): void;
        toBeChecked(): void;
        toHaveClass(clase: string): void;
        toHaveFocus(): void;
        toBeVisible(): void;
        toBeOnTheScreen(): void;
        toHaveDisplayValue(valor: string | RegExp): void;
    }

    export function expect(valor: unknown): Matchers & { not: Matchers };
}
