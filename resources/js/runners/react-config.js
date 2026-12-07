// Las versiones del paquete de React de la caja (D132): tienen que coincidir con package.json. Lo arma
// scripts/build-react-toolchain.mjs en public/toolchains/react/ (lo corre deploy.sh).
export const REACT_VERSION = '19.3.1';
export const REACT_BASE = '/toolchains/react';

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
