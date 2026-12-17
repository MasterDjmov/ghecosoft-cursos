<?php

namespace App\Support;

/**
 * La consigna de una micro-misión de JavaScript (D115), como la arma el importador y la lee la caja
 * (resources/js/runners/js-sandbox/world.js): se guarda en `node_steps.checks` como JSON.
 *
 *   #### Página          el HTML donde corre el código (si no hay, la micro-misión es de consola)
 *   #### Eventos         uno por renglón: click #boton · escribir #nombre Ana · tecla ArrowUp · esperar 1000 · cuadros 30 …
 *   #### Estado          qué se revisa al final: #cartel · li # · .farol @class · cookie x · local x · lienzo · pedidos …
 *   #### Almacenamiento  lo que ya está guardado al empezar: local clave = valor · session clave = valor · cookie nombre = valor
 *   #### Archivos        otros archivos que el código importa (import … from './vec2.js'): el nombre en un renglón y,
 *                        debajo, su bloque ```javascript; el alumno los ve pero no los cambia. En TypeScript, `vec2.ts`
 *                        (se importa igual, con './vec2.js')
 *   #### Compilador      solo TypeScript (fase 5): la micro-misión no ejecuta; su «Salida esperada» son los errores de
 *                        tipos, uno por renglón (`TS2322 en la línea 3`), o `Compila sin errores`
 *   #### tsconfig        solo TypeScript: las «compilerOptions» de la micro-misión, en JSON, que se suman a las del Mirador
 *                        (por ejemplo {"noUncheckedIndexedAccess": true} o {"strict": false})
 *   En TypeScript, «Archivos» también acepta un `.js` sin tipos junto a su `.d.ts` (la declaración de sus tipos).
 *   React (D132): «Archivos» acepta `.tsx`, `.jsx` y `.css` (también `.module.css`); en «Eventos», `atrás` e `ir /ruta`
 *   (React Router); también `.env` y `.env.production` (R05-N08: las variables VITE_ que lee import.meta.env, como en la
 *   versión publicada); en «Estado», `dibujos Componente` (cuántas veces se dibujó), `componentes` (el árbol con sus props
 *   y su estado) y `ruta`; React Native (D133), los del celular: `tocar #x`, `tocar-largo`, `deslizar`, `recargar`, `arrastrar`,
 *   `inclinar`, `sacudir`, `girar`, `sin-señal` y `con-señal`;
 *   #### Ruta            solo React: la dirección donde empieza React Router (por ejemplo /libros/3)
 *   #### Pantalla        solo React Native con Expo Router: qué archivo de app/ es el código del editor (por ejemplo
 *                        app/(tabs)/index.tsx); sin esto, app/index.tsx. En «Archivos», las otras pantallas van con su
 *                        carpeta: app/_layout.tsx, app/gema/[id].tsx, app/(tabs)/_layout.tsx, app/+not-found.tsx
 *
 *   Node (D142): «Archivos» acepta también `.json`, `.sql`, `.txt`, `.xml`, `.env` y `.http`, con su carpeta (`rutas/productos.js`);
 *   #### Archivo         qué archivo del proyecto escribe el alumno (por ejemplo `pedidos.http` o `rutas/productos.js`); sin
 *                        esto, `index.js`. Si es otro, el que se enciende es el `index.js` de «Archivos»
 *   #### Pedidos         lo que se le pide al servidor, en orden, como un archivo .http (`GET /productos`…). Cada pedido sale
 *                        en la salida con lo que contestó; `# @cabeceras Location` suma esas cabeceras
 *
 * La «Salida esperada» es la consola y, si hay Estado, el bloque «── Estado ──» debajo (lo escribe
 * scripts/js-micro/probar.mjs --fill corriendo la solución, nunca a mano).
 */
class JsMission
{
    public const EVENTS = ['click', 'doble', 'pasar', 'salir', 'mover', 'escribir', 'elegir', 'marcar', 'foco', 'enviar', 'tecla', 'apretar', 'soltar', 'esperar', 'cuadros', 'atrás', 'atras', 'ir',
        // React Native (D133): el dedo y el celular del Espejo (js-sandbox/world.js).
        'tocar', 'tocar-largo', 'deslizar', 'recargar', 'arrastrar', 'inclinar', 'sacudir', 'girar', 'sin-señal', 'con-señal'];

    /** @param  array<string, string|null>  $fields  los campos de la micro-misión (page, events, state, storage) */
    public static function encode(array $fields): ?string
    {
        $mission = array_filter([
            'page' => self::text($fields['page'] ?? null),
            'events' => self::text($fields['events'] ?? null),
            'checks' => self::text($fields['state'] ?? null),
            ...self::storage((string) ($fields['storage'] ?? '')),
            'files' => self::files((string) ($fields['files'] ?? '')),
            'compiler' => filled($fields['compiler'] ?? null) ? true : null,
            'tsconfig' => filled($fields['tsconfig'] ?? null) ? json_decode((string) $fields['tsconfig'], true) : null,
            // React (D132): la ruta donde empieza React Router (`#### Ruta`, por ejemplo /libros/3).
            'route' => self::text($fields['route'] ?? null),
            // React Native con Expo Router (D133): el archivo de app/ que es el código del editor.
            // Node (D142): el archivo del proyecto que escribe el alumno.
            'main' => self::text($fields['main'] ?? null),
            // Node (D142): los pedidos que se le mandan al servidor.
            'requests' => self::text($fields['requests'] ?? null),
        ], fn ($value) => $value !== null && $value !== [] && $value !== '');

        return $mission ? json_encode($mission, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null;
    }

    /** @return array{storage?: array{local?: array<string, string>, session?: array<string, string>}, cookies?: string} */
    public static function storage(string $text): array
    {
        $storage = [];
        $cookies = [];
        foreach (preg_split('/\R/u', $text) as $line) {
            if (! preg_match('/^\s*(local|session|cookie)\s+([^=\s]+)\s*=\s*(.*?)\s*$/u', $line, $m)) {
                continue;
            }
            if ($m[1] === 'cookie') {
                $cookies[] = "{$m[2]}={$m[3]}";
            } else {
                $storage[$m[1]][$m[2]] = $m[3];
            }
        }

        return array_filter(['storage' => $storage, 'cookies' => implode('; ', $cookies) ?: null]);
    }

    /** «vec2.js» y su bloque de código, uno detrás del otro → ['vec2.js' => código]. */
    public static function files(string $text): array
    {
        preg_match_all('/^\s*((?:[\w.()\[\]+-]+\/)*[\w.()\[\]+-]+\.(?:[jt]sx?|css|json|sql|txt|xml|http|html)|\.env(?:\.[a-z]+)?)\s*\n(`{3,}|~{3,})[\w-]*\n(.*?)\n\s*\2\s*$/msu', $text, $found, PREG_SET_ORDER);

        return collect($found)->mapWithKeys(fn ($m) => [$m[1] => $m[3]])->all();
    }

    /** Los renglones de «Eventos» y de «Almacenamiento» que no se entienden (para el informe del importador). */
    public static function problems(array $fields): array
    {
        $problems = [];
        foreach (preg_split('/\R/u', (string) ($fields['events'] ?? '')) as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '//')) {
                continue;
            }
            $verb = mb_strtolower(strtok($line, ' '));
            if (! in_array($verb, self::EVENTS, true)) {
                $problems[] = "tiene un evento que no se entiende: «{$line}» (por ejemplo: click #boton, escribir #nombre Ana, tecla ArrowUp, esperar 1000)";
            }
        }
        if (filled($fields['tsconfig'] ?? null) && ! is_array(json_decode((string) $fields['tsconfig'], true))) {
            $problems[] = 'tiene un «tsconfig» que no es un JSON válido (por ejemplo: {"noUncheckedIndexedAccess": true})';
        }
        foreach (preg_split('/\R/u', (string) ($fields['storage'] ?? '')) as $line) {
            if (trim($line) !== '' && ! preg_match('/^\s*(local|session|cookie)\s+[^=\s]+\s*=/u', $line)) {
                $problems[] = 'tiene en «Almacenamiento» un renglón que no se entiende: «'.trim($line).'» (por ejemplo: local visitas = 1, cookie nombre = Nima)';
            }
        }

        return $problems;
    }

    private static function text(?string $value): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }
}
