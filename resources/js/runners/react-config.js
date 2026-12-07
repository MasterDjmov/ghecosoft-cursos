// Las versiones del paquete de React de la caja (D132): tienen que coincidir con package.json. Lo arma
// scripts/build-react-toolchain.mjs en public/toolchains/react/ (lo corre deploy.sh).
export const REACT_VERSION = '19.3.1';
export const REACT_BASE = '/toolchains/react';
// React Native en la caja (R07 y el curso de React Native, D133): react-native-web, que se importa como 'react-native'.
// Va en un paquete aparte (se baja solo si el código lo importa) y usa el React del paquete principal.
export const REACT_NATIVE_WEB_VERSION = '0.21.4';

/** Lo que el código del alumno puede importar (además de sus propios archivos). */
export const REACT_MODULES = [
    'react',
    'react/jsx-runtime',
    'react/jsx-dev-runtime',
    'react-dom',
    'react-dom/client',
    'zustand',
    'zustand/middleware',
    'zustand/shallow',
    'zustand/react/shallow',
    'react-router',
];

// Las pruebas en la caja (R05-N07): Testing Library y un «vitest» propio (resources/react-caja/vitest.js), en otro
// paquete aparte que se baja solo si el código los importa. El número es la versión de @testing-library/react.
export const REACT_TESTS_VERSION = '16.3.3';
/** Lo que se puede importar del paquete de pruebas, en el orden del paquete (m0, m1…). */
export const REACT_TEST_MODULES = ['@testing-library/react', '@testing-library/user-event', 'vitest', '@testing-library/dom'];
