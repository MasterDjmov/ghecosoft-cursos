// Las versiones del paquete de React de la caja (D132): tienen que coincidir con package.json. Lo arma
// scripts/build-react-toolchain.mjs en public/toolchains/react/ (lo corre deploy.sh).
export const REACT_VERSION = '19.3.1';
export const REACT_BASE = '/toolchains/react';
// React Native en la caja (R07 y el curso de React Native, D133): react-native-web, que se importa como 'react-native'.
// Va en un paquete aparte (se baja solo si el código lo importa) y usa el React del paquete principal.
export const REACT_NATIVE_WEB_VERSION = '0.21.4';
/** El celular de mentira donde se dibuja una app de React Native (la caja y el index.html del .zip, react-zip.js). */
export const PHONE_PAGE = `<style>
html, body { height: 100%; margin: 0; }
body { display: flex; align-items: flex-start; justify-content: center; background: #0b1020; padding: 12px 0; box-sizing: border-box; }
.celular { height: calc(100vh - 24px); max-height: 720px; aspect-ratio: 1 / 2; border: 10px solid #1f2937; border-radius: 36px; background: #000; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 0 0 2px #334155, 0 12px 32px rgba(0, 0, 0, 0.5); }
.celular-barra { height: 28px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 0 18px; color: #e2e8f0; background: #000; font: 600 12px system-ui, sans-serif; }
#root { flex: 1; display: flex; flex-direction: column; background: #fff; overflow: hidden; position: relative; }
</style>
<div class="celular"><div class="celular-barra" aria-hidden="true"><span>9:41</span><span>▂▄▆ 100%</span></div><div id="root"></div></div>`;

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

// Qué usa el código (la caja y el .zip de «Para la compu» deciden igual): pruebas (vitest o Testing Library), React
// Native y Tailwind (el .css que dice @import "tailwindcss").
export const USES_TESTS = /\bfrom\s+['"](vitest|@testing-library\/[a-z-]+)['"]/;
export const USES_NATIVE = /\bfrom\s+['"]react-native['"]|\bimport\s+['"]react-native['"]/;
export const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;
