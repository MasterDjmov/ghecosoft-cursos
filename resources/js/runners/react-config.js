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
body { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; background: #0b1020; padding: 12px 0; box-sizing: border-box; overflow: hidden; }
.celular-lugar { height: var(--alto, auto); display: flex; justify-content: center; }
.celular { box-sizing: border-box; width: 380px; height: 760px; flex: none; border: 10px solid #1f2937; border-radius: 36px; background: #000; overflow: hidden; box-shadow: 0 0 0 2px #334155, 0 12px 32px rgba(0, 0, 0, 0.5); transform-origin: top center; }
.celular-pantalla { position: relative; width: 100%; height: 100%; overflow: hidden; background: #fff; }
#root { position: absolute; inset: 0; display: flex; flex-direction: column; background: #fff; overflow: hidden; }
.celular-barra { position: absolute; top: 0; left: 0; right: 0; height: 32px; z-index: 10; display: flex; align-items: center; justify-content: space-between; padding: 0 18px; color: #0f172a; font: 600 12px system-ui, sans-serif; pointer-events: none; }
.celular-barra[hidden] { display: none; }
.celular-camara { position: absolute; z-index: 11; top: 11px; left: 50%; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: #000; box-shadow: 0 0 0 2px #111827; pointer-events: none; }
.celular[data-orientacion="horizontal"] .celular-camara { top: 50%; left: 11px; margin: -5px 0 0; }
.celular-gestos { position: absolute; bottom: 5px; left: 50%; width: 110px; height: 4px; margin-left: -55px; border-radius: 2px; background: rgba(15, 23, 42, 0.45); z-index: 10; pointer-events: none; }
.celular-error { position: absolute; inset: 0; z-index: 20; background: #b91c1c; color: #fff; padding: 48px 18px 18px; font: 14px/1.4 system-ui, sans-serif; overflow: auto; }
.celular-error strong { display: block; font-size: 18px; margin-bottom: 8px; }
.celular-error p { font-family: ui-monospace, monospace; white-space: pre-wrap; }
.celular-dialogo { position: absolute; inset: 0; z-index: 15; display: flex; align-items: center; justify-content: center; background: rgba(15, 23, 42, 0.45); padding: 24px; }
.celular-dialogo-caja { width: 100%; max-width: 300px; background: #fff; color: #0f172a; border-radius: 20px; padding: 20px; font: 14px/1.4 system-ui, sans-serif; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); }
.celular-dialogo-caja strong { display: block; font-size: 17px; margin-bottom: 6px; }
.celular-dialogo-caja img { display: block; width: 100%; max-height: 220px; object-fit: cover; border-radius: 12px; margin: 8px 0; }
.celular-dialogo-botones { display: flex; justify-content: flex-end; gap: 4px; margin-top: 12px; }
.celular-dialogo-botones button { font: 600 14px system-ui, sans-serif; color: #0e7490; background: none; border: 0; border-radius: 999px; padding: 8px 12px; cursor: pointer; }
.celular-dialogo-botones button[data-estilo="peligro"] { color: #b91c1c; }
.celular-aviso { position: absolute; top: 36px; left: 8px; right: 8px; z-index: 16; background: #f1f5f9; color: #0f172a; border-radius: 16px; padding: 10px 14px; font: 13px/1.35 system-ui, sans-serif; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25); }
.celular-aviso strong { display: block; }
.celular-botones { display: none; gap: 8px; margin-top: 10px; }
.celular-activo .celular-botones { display: flex; }
.celular-botones button { font: 600 12px system-ui, sans-serif; color: #e2e8f0; background: #1f2937; border: 1px solid #334155; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
.celular-botones button:hover { background: #334155; }
.celular-sensores-botones { display: none; gap: 6px; margin-top: 8px; }
.celular-activo.celular-sensores .celular-sensores-botones { display: flex; }
.celular-sensores-botones button { font: 600 12px system-ui, sans-serif; color: #e2e8f0; background: #1f2937; border: 1px solid #334155; border-radius: 999px; padding: 6px 10px; cursor: pointer; }
.celular-sensores-botones button:hover { background: #334155; }
.celular-recarga { position: absolute; left: 50%; z-index: 14; width: 32px; height: 32px; margin-left: -16px; border-radius: 50%; background: #fff; color: #0e7490; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3); display: flex; align-items: center; justify-content: center; font: 700 18px system-ui, sans-serif; pointer-events: none; }
</style>
<div class="celular-lugar"><div class="celular" data-orientacion="vertical"><div class="celular-pantalla"><div id="root"></div><div class="celular-barra" aria-hidden="true"><span>9:41</span><span class="celular-senal">▂▄▆ 100%</span></div><div class="celular-camara" aria-hidden="true"></div><div class="celular-gestos" aria-hidden="true"></div></div></div></div>
<div class="celular-botones" aria-label="Botones del celular"><button type="button" data-celular="atras" title="El botón «atrás» de Android">◁ Atrás</button><button type="button" data-celular="girar" title="Girar el celular">⟳ Girar</button><button type="button" data-celular="senal" title="Cortar o devolver la señal">📶 Señal</button></div>
<div class="celular-sensores-botones" aria-label="Inclinar el celular (acelerómetro)"><button type="button" data-inclinar="izquierda" title="Inclinarlo a la izquierda">⬅</button><button type="button" data-inclinar="adelante" title="Inclinarlo hacia adelante">⬆</button><button type="button" data-inclinar="plano" title="Dejarlo plano">●</button><button type="button" data-inclinar="atrás" title="Inclinarlo hacia atrás">⬇</button><button type="button" data-inclinar="derecha" title="Inclinarlo a la derecha">➡</button><button type="button" data-celular="sacudir" title="Sacudirlo">〰 Sacudir</button></div>`;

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
export const USES_TESTS = /\bfrom\s+['"](vitest|@jest\/globals|@testing-library\/[a-z-]+)['"]/;
// React Native: 'react-native', 'react-native-safe-area-context', los módulos de Expo ('expo-router', 'expo-status-bar'…)
// AsyncStorage y React Navigation.
export const USES_NATIVE = /\b(?:from|import)\s+['"](?:react-native(?:-[\w-]+)?|expo(?:-[\w-]+)?|@react-native-async-storage\/[\w-]+|@react-native-community\/[\w-]+|@react-navigation\/[\w-]+|@testing-library\/react-native|@jest\/globals)['"]/;
export const TAILWIND_IMPORT = /@import\s+["']tailwindcss["']/;
