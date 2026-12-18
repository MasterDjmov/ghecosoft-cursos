# D133 · El curso de React Native con Expo — propuesta 2 (2026-12-10), a revisar

> **Va después del curso de React** ([REACT.md](REACT.md), D132). Reemplaza a la propuesta 1 (2026-12-06), que repetía JavaScript, componentes, estado y listas, y tenía un héroe nuevo (Mako). Las preguntas están al final (§ 10).

Pedido del docente (2026-12-06): el curso de **React Native con Expo**, armado desde FullCursos (cap. 24, `24-ReactNative-Expo`), con todo lo que tienen los demás: historia, personajes, escenas, moneda, logos, juego, enciclopedia, Mis Crónicas, su temporada de inglés y el editor mínimo de siempre. Tiene que ser **muy pedagógico** (sencillo y explicado, aunque sumen capítulos).

## 0. Qué cambió desde la propuesta 1

| | Propuesta 1 | Propuesta 2 |
|---|---|---|
| Requisito | JavaScript recomendado; R01 lo repasaba | **React** (por lo menos hasta R07, el Muelle de los Espejos), con los requisitos entre cursos de D126 |
| Lo que ya enseña React | se volvía a enseñar | se **muestra y se enlaza**: un resumen, un ejemplo en el celular y el enlace al nodo de React (como hizo React con TypeScript) |
| Tamaño | 26 nodos y unas 210 micro-misiones | unos **19 nodos y 150 micro-misiones**, con lo propio del celular |
| Protagonista | Mako, un chico de las islas | **Vex**, que sigue desde React y completa el hueco de su pecho |
| TypeScript | una Senda en `.tsx` | todo el curso en `.tsx`, como React |
| Sendas | cinco, dos repetían mundos (la Feria, el Mirador) | tres, en mundos nuevos (§ 6) |

## 1. Lo que trae FullCursos y lo que ya está en React

23 prácticas (Expo SDK 57, React Native 0.86, React 19.2, React Navigation, AsyncStorage, `expo-speech`, Jest). Cada una con su `README.md`, un `App.js`, pruebas y soluciones.

| Práctica de FullCursos | Ya está en React | En este curso |
|---|---|---|
| 01–02 JavaScript esencial y moderno | JS, TS y R01 de React | no se repite |
| 03 Hola Expo | R07-N05 | la Clase 0 lo retoma con el proyecto entero |
| 04–05 componentes, JSX y props | R02 de React | se muestra |
| 06–07 estilos y Flexbox | R07-N03 (en columna, `flex: 1`) | lo que falta: fila, `wrap`, `gap`, posición absoluta, medidas de la pantalla (R01) |
| 08–10 `useState`, `Pressable`, condicionales y listas | R03 de React y R07-N02 | se muestra; `Pressable` a fondo (presionado, toque largo) en R02 |
| 11 `TextInput` | R07-N02 | formularios de celular: teclados, foco, «siguiente», el teclado que tapa (R02) |
| 12 `FlatList` | R07-N04 (lo básico) | listas grandes: separadores, tirar para actualizar, cargar al llegar al final, `SectionList` (R02) |
| 13 `Image`, `ScrollView`, `Modal` | — | R01 |
| 14–16 `useEffect`, hooks propios, `useRef`, Context, `useReducer` | R04 de React | se muestran; acá se usan (la sesión, el foco) |
| 17 navegación | R05 (React Router) y R07-N04 (la pila) | pila, pestañas y modales con Expo Router o React Navigation (R03, § 10) |
| 18 AsyncStorage | `localStorage` y `persist` (R04) | AsyncStorage y Zustand con `persist` sobre AsyncStorage (R03) |
| 19 `fetch` | R05 y las Sendas de React | sin conexión y reintentar (R03) |
| 20 accesibilidad y voz | `aria-*` en todo React | `accessibilityRole`, lector de pantalla y `expo-speech` (R04) |
| 21 lógica y pruebas | R05-N07 (Testing Library, `vitest`) | las mismas pruebas, con la Testing Library de React Native (R04) |
| 22 *Junta las Gemas* | — | la Senda de las Gemas (§ 6) |
| 23 app accesible para aprender inglés | — | la Senda de la Libreta de Ada (§ 6) |

**Lo que suma este curso** (no está en FullCursos ni en React): `SafeAreaView`, `StatusBar` y la zona segura; girar el celular; `Animated`; tocar, arrastrar y vibrar; permisos, cámara y ubicación simuladas; avisos locales; publicar con EAS (solo teoría, como la Gran Antena de React).

## 2. Dónde corre: el Espejo

El código del alumno **nunca** corre en el servidor.

**Ya está hecho** (2026-12-07, para el R07 de React): `react-native-web` 0.21.4 va en la caja de JavaScript, **sin sumarle permisos**. Es un paquete aparte (`public/toolchains/react/react-native-0.21.4.js.gz`, unos 90 KB) que se baja solo si el código importa `'react-native'` y usa el React del paquete principal. Tiene tipos propios (`resources/react-caja/react-native.d.ts`) y la app se dibuja en un celular de mentira (barra de estado y pantalla). Todo el JSX y los tipos pasan por el TypeScript del navegador, como en React.

**Lo que falta para este curso** (fase 1):
- **El celular entero:** el botón «atrás» (el de Android), **girar** (`useWindowDimensions` cambia), la **zona segura** (`SafeAreaView`, `useSafeAreaInsets`, con una muesca dibujada) y `StatusBar`.
- **Lo nativo, simulado** (como el mundo virtual de la Feria):

| Qué | Cómo se simula |
|---|---|
| AsyncStorage | sobre el almacenamiento de la caja; la consigna puede traerlo cargado («la segunda vez que abrís la app») |
| `fetch` | el Puerto de Elefa, como en React; un botón «sin señal» corta la red para probar los errores |
| `Alert.alert` | se muestra en el celular; la respuesta sale de la Entrada, como las ventanitas de JS |
| `expo-speech` | lo que dice la app queda en «Voz» y, si el alumno quiere, se escucha con la voz del navegador |
| Navegación | la pila, las pestañas y los modales se ven en el tablero |
| Vibrar, abrir enlaces, compartir, portapapeles | quedan anotados en «Avisos» |
| Cámara, ubicación, sensores | fotos fijas del Archipiélago (el faro y el muelle), una ubicación fija (hecha: la Plaza 25 de Mayo de La Rioja, -29.41, -66.86, para que el mapa muestre un lugar real) y un acelerómetro con botones |
| Avisos locales | aparecen arriba en el celular, con el reloj de la caja |
| Tocar y arrastrar | eventos de prueba (`deslizar`, `arrastrar`); en vivo, con el mouse |

- **La pantalla roja:** un error muestra la *RedBox* de Expo, con la criatura del bestiario y qué quiere decir, en español (`Text strings must be rendered within a <Text> component` → goblin).
- **`Platform.OS`:** da `'android'` (decidido, § 10).

**Cómo se comprueba una micro-misión de pantalla.** Igual que en React (el estado `pantalla`, `componentes`, `ruta`…), más lo del celular:
- **Eventos:** `tocar #mas`, `tocar-largo #gema`, `escribir #nombre Ana`, `deslizar #lista abajo`, `arrastrar #ficha 2 0`, `atrás`, `girar`, `sin señal`, `esperar 1000`.
- **Estado esperado:** `pantallas` (la pila), `guardado record`, `voz`, `avisos`, `vibró`, `accesible #boton`, `orientación`.

**Fase 1, hecha y a probar (2026-12-11).** Con sus pruebas en Chrome (`probar-caja.mjs` de React, 64 casos; la caja de JS, 60; R07, 33; el curso de React entero):
- **El celular** (`js-sandbox/nativo.js`, adentro del mundo virtual): Android de 360 × 740 fijo, girar (740 × 360), zona segura, barra de arriba con la señal, los botones ◁ Atrás, ⟳ Girar y 📶 Señal, la pantalla roja con la criatura y los diálogos del sistema. Si la app usa el acelerómetro, aparecen abajo los botones para inclinarlo (⬅ ⬆ ● ⬇ ➡) y «〰 Sacudir».
- **Lo nativo** (`js-sandbox/nativo/*.js`, cada módulo va a la caja como texto): `react-native` (con `Platform`, `Dimensions`, `BackHandler`, `StatusBar`, `Alert`, `Vibration`, `Linking`, `Share` y el texto suelto que rompe; `PanResponder`, `Animated`, `RefreshControl` y las listas son los de react-native-web), `react-native-safe-area-context`, `expo-status-bar`, AsyncStorage, `expo-speech`, `expo-haptics`, `expo-clipboard`, NetInfo, `expo-location`, `expo-image-picker`, `expo-notifications`, `expo-sensors` (el acelerómetro, en g como Expo: plano es `z = -1`; a la derecha, `x = 0.7`; adelante, `y = 0.7`) y **`expo-router`**: las pantallas son los archivos de `app/` (`index`, `[id]`, `[...resto]`, grupos `(tabs)`, `+not-found`), con `_layout` de `Stack`, `Tabs` o `Slot`, `Link`, `Redirect`, `router` y sus hooks; las pantallas de atrás siguen montadas (no pierden su estado) y «atrás» vuelve una pantalla o a la primera pestaña.
- **`onLayout` con el reloj de la caja:** react-native-web mide con `ResizeObserver`, que Chrome no corre en una caja que no se ve (la de comprobar). En el celular, `ResizeObserver` es uno propio que mide después de cada vez que React dibuja: `onLayout`, `FlatList` y `onEndReached` andan igual al comprobar que en vivo.
- **Eventos:** `tocar` (también por texto o `testID`), `tocar-largo`, `deslizar [qué] abajo|arriba|izquierda|derecha|final|inicio [puntos]` («abajo» es ver lo de más abajo; con «final», el dedo sigue hasta que `FlatList` dibujó todo, y ahí salta `onEndReached`), `recargar [qué]` (tirar para recargar: `RefreshControl` u `onRefresh` de `FlatList`; en vivo, tirando la lista para abajo desde arriba de todo), `arrastrar <qué> <x> <y>` (el dedo en diez cuadros: `PanResponder`, `Animated.event`), `inclinar izquierda|derecha|adelante|atrás|plano`, `sacudir`, `girar`, `sin-señal`, `con-señal`, `atrás`, `ir /ruta`.
- **Estados:** `pantalla`, `pantallas`, `ruta`, `orientación`, `barra`, `guardado clave`, `alerta`, `voz`, `vibró`, `permisos`, `señal`, `portapapeles`, `notificaciones`, `acelerómetro` y **`accesible`**: lo que leería TalkBack, en orden (`título "Islas"`, `botón "Guardar"`, `campo "Tu nombre"`, `interruptor "Sonido": prendido`, `imagen "El faro"`), con lo que falta (`botón sin nombre`, `campo sin nombre`, `imagen sin descripción`) y los botones más chicos que 48 × 48 (`(chico: 320 × 16)`). `tocar` y los estados cuentan solo lo que se ve.

**Fase 2, hecha y a probar (2026-12-12).** La Clase 0, R01 (la Isla de los Telares) y R02 (el Mercado Flotante) en `cursos/react-native/`: 76 micro-misiones que pasan con `probar.mjs`, la importación sin avisos y el seeder local (`ReactNativeCourseSeeder`). Entra como **Próximamente** y sin publicar; está en `deploy.sh --cursos` (con el OK del docente, 2026-12-12: aparece la tarjeta «Próximamente» en la portada de producción). Al probar R02 se arreglaron dos cosas de la caja: `TextInput` es una clase, como en React Native, para que `useRef<TextInput>(null)` compile, y `FlatList`, `SectionList` y `VirtualizedList` llevan su nombre, para que «dibujos FlatList» las cuente.

**Fase 3, hecha y a probar (2026-12-13).** R03, los Puentes de Niebla, hecho: 6 nodos y 35 micro-misiones que pasan con `probar.mjs` (pantallas que se apilan con Expo Router; parámetros, modales y «no existe»; pestañas, `Redirect` y React Navigation; AsyncStorage y `persist`; sin señal con NetInfo, reintentar y pendientes; el jefe, la Sirena Desconectada). Para eso, la caja y el importador suman: archivos con carpeta en `#### Archivos` (`app/isla/[nombre].tsx`) y `#### Pantalla` (qué archivo de `app/` es el código del editor); los modales (`presentation: 'modal'`, con una ✕ para cerrar); y **React Navigation** (`@react-navigation/native` y `native-stack`, `js-sandbox/nativo/react-navigation*.js`) para la micro-misión que lo muestra. R04, la Isla del Dragón, hecho: 8 nodos y 44 micro-misiones (`Animated`; arrastrar con `PanResponder`; vibrar, toquecitos y el acelerómetro; la voz con `expo-speech` y TalkBack; permisos, cámara y ubicación; avisos locales; pruebas con la Testing Library de React Native y publicar con EAS, explicado; el jefe, el Dragón del Archipiélago, que le da a Vex el espejo: aspecto 5, el latido, al final de R04-N03, y aspecto 6, Vex completa, al vencerlo). Para las pruebas, la caja suma **`@testing-library/react-native`** (`js-sandbox/nativo/testing-library.js`: la Testing Library de React con los nombres de la de React Native, `fireEvent.press`, `changeText`, `userEvent`, `toBeOnTheScreen`, `toHaveDisplayValue`; dibuja la app adentro del celular y los mensajes muestran solo lo de su pantalla) y **`@jest/globals`** (`jest-globals.js`: `describe`, `it`, `expect` y `jest.fn` del vitest de la caja), porque una app de Expo se prueba con Jest. `Animated` con `useNativeDriver: true` ya no muestra el aviso de react-native-web (en un celular no sale). Las dos Sendas, hechas (20 micro-misiones cada una, se abren desde R04 con las monedas del curso): **S01, Gemas en el bolsillo** (desde R04-N04; con Kira, que cruza el espejo desde Arcadia: un juego de juntar gemas de 3 × 3 que se toca, se desliza con `PanResponder`, vibra, habla y guarda el récord; el jefe, el Pulpo de las Gemas Locas, insignia «Joyera del Bolsillo») y **S02, la Bitácora de las Mareas** (desde R04-N06; la app del farero Anselmo: una `FlatList` que se anota, se guarda con JSON y se borra con `Alert.alert`; fotos de la cámara y de la galería, el lugar con su nombre y sin trabar si no dan permiso; avisos de marea con `data`, uno por faro, cancelar todos; el jefe, la Gran Marea: pendientes sin señal, NetInfo, aviso con vibración, TalkBack y la noche entera; insignia «Guardiana de los Faros»). La simulación (`app:simulate-course react-native`, con el curso publicado solo en local para correrla) pasa sus 9 controles: 33 nodos, los 5 alumnos terminan.

**Fase 4, hecha y a probar (2026-12-13): «Al celular».** En el tablero de una app de React Native (el celular de mentira), al lado de «Para la compu», el botón **«Al celular»** baja un `.zip` con el proyecto de **Expo** armado en el navegador (`runners/expo-zip.js` y `resources/expo-zip/`; el código no pasa por el servidor):
- **Las versiones del SDK 58 de Expo** (el que corre Expo Go): `expo`, React 19.3, React Native 0.88 y cada módulo que la app importa, en la versión de `bundledNativeModules.json` de ese SDK (lo que instalaría `npx expo install`); Zustand, en la versión de la caja. Con Expo Router, lo mismo que trae el proyecto de ejemplo de `create-expo-app` y `index.ts` carga `expo-router/entry`; sin Router, `registerRootComponent(App)`. Al cambiar de SDK, actualizar las tablas de `expo-zip.js` y volver a correr la prueba.
- **El Puerto de Elefa adentro de la app** (`puerto/conectar.js`): no hay servidor; cambia el `fetch` de la app para que lo que va a `/puerto/…` lo conteste `js-sandbox/puerto.js` en el mismo celular (lo demás sale a internet). Si la app usa NetInfo, sin señal (modo avión) el Puerto tampoco contesta, como en la página. En las pruebas de Jest se conecta con `setupFiles`.
- **Los avisos con la app abierta:** `index.ts` pone `Notifications.setNotificationHandler` (en la página se veían siempre).
- **Las pruebas:** Jest con `jest-expo` y la Testing Library de React Native **13** (la 14 cambió `render` a asíncrono y el curso usa el de siempre), `npm test`.
- **Los lanzadores** `Abrir.bat` y `abrir.sh` (como los de React): la primera vez `npm install`, después `npx expo start`, que muestra el código QR para Expo Go; en un proyecto de pruebas, `jest --watchAll`. El LEEME explica Node 22, Expo Go, la misma wifi y `--tunnel` (la red de la escuela suele bloquearlo), y qué cambia con la página: la cámara, la ubicación y el reloj son de verdad, AsyncStorage empieza vacío y las imágenes `data:image/svg…` no se ven en un celular.
- **La prueba:** `nvm exec 22 node scripts/react-micro/probar-expo-zip.mjs [--todas] [--only=…] [--keep]` instala una vez lo que piden todas, y en cada `.zip` corre `tsc`; en los casos elegidos (Expo Router, pestañas, React Navigation, el Puerto con NetInfo, avisos, pruebas y los jefes), también `jest` y `npx expo export --platform android` (Metro arma la app como la recibe Expo Go). Además prueba el Puerto adentro de la app con Jest (con y sin señal).
- **Probado en Expo Go de verdad** (emulador de Android con Expo Go 58, 2026-12-13): el jefe de las Gemas (tocar, puntos, récord guardado) y el jefe de R03 (el Puerto contesta `POST → 201`; en modo avión, NetInfo dice «sin conexión», el Puerto falla con `Network request failed`, el mensaje queda pendiente y sale solo al volver la señal). Ahí apareció algo que la caja no mostraba: **NetInfo avisa «hay señal» varias veces seguidas** y `mandarPendientes` mandaba el mismo mensaje tres veces. Se arregló en R03-N05 (teoría y P6), R03-N06-P5 y S02-N04-P2 con un aviso, `let mandando`, explicado en la micro-misión. (Al probar con `expo start`, el modo avión corta los registros que llegan a la terminal; se leen con `adb logcat`, como `ReactNativeJS`.)
- **Segunda vuelta (2026-12-14):** `probar-expo-zip --todas` encontró 4 de 185 que la caja aceptaba y el SDK 58 no. Se arreglaron en la caja (`expo.d.ts`, `react-native.d.ts`, `nativo/expo-status-bar.js`) y en el curso:
  - el `StatusBar` de Expo ya no tiene `backgroundColor`, porque la barra es transparente. R01-N01-P6 ahora elige con `style` el color de las letras;
  - las referencias a un campo se escriben `useRef<TextInputInstance>(null)` (R02-N02, explicado en la teoría, con su mensaje en `ts-errors.js`);
  - el `data` de un aviso puede faltar, así que se lee con `data?.faro` (S02).

  Después de los arreglos: 213/213 en la caja y los 7 casos de nuevo bien en `tsc`, Jest y Metro. En Expo Go 58 se volvieron a probar el jefe de las Gemas y R03-N06-P5 (sin señal no sale nada; al volver la señal sale una vez, `201`). Ojo al probar en el emulador: el tutorial del lápiz de Android se traga lo que se escribe con `adb shell input text`; se apaga con `settings put secure stylus_handwriting_enabled 0`.

**Fase 5, casi completa (2026-12-17; empezada el 2026-12-14): imágenes, juego, enciclopedia y portada.** Hecho:
- **Personajes:** fichas del Archipiélago en PERSONAJES.md (Reacta, Anselmo, Doña Nácar, Bruma, Mareo, Ola y los seis jefes) y la región en NOVELA-GRAFICA.md; React Native en los mundos de la Enciclopedia, con retrato y cuerpo de los 12 en `public/img/enciclopedia/` y el medallón de Reacta.
- **Stitch:** en el proyecto de Prismalia (`3341349858880405501`, ahí están Vex, Gheco, Vatio, Jexa y Elefa), los cuerpos enteros y las 13 hojas de 8 ángulos (los 12 y **Vex completa**, con el espejo encajado en el pecho y la capa corta), en `scripts/escenas/referencias/hojas.json`; `REFS['react-native']` en `pendientes.py` (en el camino principal Vex lleva la capa de React y el hueco vacío; en las Sendas, Vex completa; Kira sale solo en el espejo, descrita por el `#### Imagen`).
- **Marca:** logo y perla (`cursos/react-native/marca/`, `app:course-brand`), el retrato de Reacta y su figura para Mis Crónicas (`app:glossary-portraits … [--figuras]`).
- **Juego:** Vex jugable en el Archipiélago (`protagonists.react-native`, slug `vex-archipielago`, sus 6 aspectos con marcos de las islas: Marco Vacío, El Vidrio, El Tacto, La Memoria, El Latido y Vex Completa); el bote de Doña Nácar con 13 ítems, 3 de taller y 4 recetas (`GameItems`, `config/game.php`); los premios de los 6 jefes (`item:` en su última micro-misión); las expediciones por 12 lugares.

- **Alcance en PDF:** las capturas de las 26 muestras que dibujan algo (`cursos/react-native/salidas/`, con el celular de mentira); `salidas.mjs` ahora entiende los archivos en carpetas (`app/mapa.tsx`, Expo Router) y la `#### Pantalla`, y deja sin captura las micro-misiones de pruebas (Jest, Vitest): ahí el alcance muestra la lista de ✓.
- **Universo:** su propio color en el mapa 3D (`UniverseGraph::SLUG_COLORS`; con el de su lenguaje salía igual que React).

- **Mapa:** `img/mundos/archipielago/mapa.webp` (Stitch escribió los porcentajes encima: se borraron rellenando con el agua de alrededor), y los 12 lugares de `config/game.php` movidos a donde quedó cada uno en el dibujo.

- **Fondo e ítems:** el fondo del Archipiélago (`marca/mundo_reacta.webp`, con Reacta tejiendo en el cielo) y las imágenes de los 22 ítems (`cursos/react-native/items/`, de tres hojas de Stitch recortadas por casillero).

Las 184 escenas, hechas (2026-12-17). Falta el afiche (fuera de la plataforma). **Activado (2026-12-18, con el OK del docente):** `proximamente: no` en `00-curso.md`; en producción, publicarlo en *Admin → Cursos* y, después de `deploy.sh --cursos`, una sola vez en el servidor:

```bash
ssh ghecosoft-prod 'cd ~/gamificado.lariojaclick.ar && php artisan app:game-items && php artisan app:course-brand react-native cursos/react-native/marca && php artisan app:glossary-portraits cursos/react-native/marca --apply && php artisan app:glossary-portraits cursos/react-native/marca/figuras --figuras --apply && php artisan app:item-images cursos/react-native/items --apply'
```

Y en *Admin → Cursos*, prenderle «Publicado».

Para Stitch: «generar desde texto» responde «The caller does not have permission» aunque quede cuota; editar una pantalla que ya existe (el logo, con «IMAGEN NUEVA… solo como referencia de colores») sí anda. No poner coordenadas en el pedido: las escribe en la imagen.

## 3. Las micro-misiones

- **Solo micro-misiones**, como JS, TS y React (`micromisiones_completan: si`): pagan la moneda del curso y abren el siguiente nodo. No hay entregas que corrija el docente.
- **Las Sendas se pagan con la moneda del curso** (D134: sin prácticas optativas no hay comodines).
- Lo nuevo que usa el código **se explica en esa micro-misión**, con su `#### Pasos` para «Necesito ayuda» (D123).
- El editor de siempre (sugerencias, solapas, Bajar, Mis prácticas, Herramientas).
- **Herramientas:** el Taller de Vex ya acepta React Native; no hace falta otra.
- **Antes de reimportar:** `node scripts/js-micro/probar.mjs cursos/react-native`, como React.

## 4. El curso: el Archipiélago de los Espejos

Cada rama es una isla. Moneda: **perlas** (ningún curso la usa).

| Rama | Isla | Lo que se aprende | Jefe |
|---|---|---|---|
| R00 Clase 0 | El Faro del Muelle | qué cambia del navegador al celular; Expo y Expo Go; la primera app entera en `.tsx`, con lo que ya sabe de React (se muestra y se enlaza) | — |
| R01 | La Isla de los Telares | la pantalla del celular: `SafeAreaView`, `StatusBar`, `Platform`, `useWindowDimensions` y girar; Flexbox en fila, `wrap`, `gap` y posición absoluta; `Image`, `ScrollView`, `Modal`, `ActivityIndicator` | el **Gólem de Cristal** |
| R02 | El Mercado Flotante | tocar y escribir: `Pressable` a fondo, formularios de celular (teclados, foco con `useRef`, «siguiente», `KeyboardAvoidingView`), listas grandes (`FlatList` a fondo, `SectionList`, tirar para actualizar, cargar al final) y por qué se vuelven lentas (`memo`) | la **Hidra de los Re-renders** |
| R03 | Los Puentes de Niebla | una app de verdad: navegación (pila, pestañas, parámetros, modales, rutas protegidas), AsyncStorage y Zustand con `persist`, el Puerto sin señal (avisar, reintentar, lo guardado mientras tanto) | la **Sirena Desconectada** |
| R04 | La Isla del Dragón | lo que hace distinto a un celular: `Animated`, arrastrar, vibrar, accesibilidad y voz, permisos, cámara y ubicación simuladas, avisos locales; pruebas con la Testing Library de React Native; publicar con EAS | el **Dragón del Archipiélago** |

Unos 4 nodos por isla más el jefe, con 7 u 8 micro-misiones por nodo. Si un tema necesita más, se suma un nodo (pedagogía sencilla).

**El bestiario en React Native:**

| Criatura | Error |
|---|---|
| Slime | JSX mal cerrado (`Adjacent JSX elements must be wrapped…`) |
| Goblin | texto o datos en el lugar equivocado (`Text strings must be rendered within a <Text> component`) |
| Esqueleto | componentes que no existen (`Element type is invalid… got: undefined`) |
| Orco | listas sin `key` o sin `keyExtractor`, leer adentro de `undefined` |
| Ogro | el estado se cambió en vez de copiarse y la pantalla no cambia |
| Troll | renderizados sin fin y efectos sin limpiar (`Too many re-renders`) |

## 5. La historia

- **La región:** el Archipiélago de los Espejos, islas con puentes de cuerda y faros. Cada habitante lleva un **espejo de bolsillo**. Lo que se ve en el espejo no se pinta: se **teje** con hilos de luz, y cuando algo cambia, se vuelve a tejer solo.
- **La protagonista: Vex**, completa desde el final de React, con la capa de neón de Jexa y el hueco en el pecho. Llega en barca siguiendo el hilo celeste que volvió al Muelle. Su montura sigue siendo **Vatio**, el lince de cristal (el juego ya lo tiene).
- **Cómo crece Vex:** ya no se arma (eso fue React). En cada isla Reacta le teje un hilo del espejo; el espejo se va armando en el bolsillo de Vex y sus 6 aspectos muestran el hueco cada vez más encendido. Al vencer al Dragón, el espejo entra en el hueco y Vex queda **completa**: la pantalla en el pecho y la capa moderna (LINEA-DE-TIEMPO, etapa 2).
- **La líder: Reacta, la Tejedora de Espejos.** Su figura está sin decidir desde React (§ 10). Lema: *«No se pinta: se teje.»*
- **La pieza del portal:** el espejo de bolsillo es la figura que faltaba en el plano. Al final, el portal, por primera vez, **refleja**: del otro lado se ve una mano que sostiene un espejo igual, sin decir de quién es.
- **Los cruces:** Nova le habla desde las Forjas cuando se le apaga el espejo; Elefa (el Puerto, en R03); Ada (la Libreta); Arcadia (las Gemas); Jexa la despide en el Muelle.
- **La gente de las islas** (a definir con la historia): el farero del muelle, una vendedora del Mercado Flotante, una chica que cruza los puentes con niebla. En el puerto del Archipiélago se siembran héroes futuros (tabernas y rivales).

## 6. Las Sendas

Dos (decidido el 2026-12-11: la Libreta de Ada queda para más adelante), cada una en un mundo distinto de las Sendas de React (el Tablero de Arcadia, el Arcade de Luz, el Invernadero, los Tranvías):

| Senda | Se cruza con | Qué se hace |
|---|---|---|
| **Las Gemas en el bolsillo** | Videojuegos (Arcadia) | *Junta las Gemas* (práctica 22) para tocar: el tablero, deslizar para cambiar gemas, `Animated`, vibrar, el récord guardado |
| **La Libreta de Ada** | Inglés | la app accesible de la práctica 23, más grande: tarjetas, voz, lector de pantalla, puntajes |
| **La Bitácora de las Mareas** | — (propia de las islas) | la app del farero: fotos con la cámara simulada, la ubicación de cada faro, avisos de marea y funcionar sin señal hasta volver a puerto |

Cada una, 4 nodos con jefe al final, 5 micro-misiones por nodo, y se paga con perlas.

## 7. Lo demás (ALTA-DE-CURSOS-Y-PERSONAJES.md, punto por punto)

| Punto | Qué |
|---|---|
| Lenguaje | `Language::React` alcanza (`.tsx` con `react-native`); el curso se distingue por su slug, `react-native` |
| Contenido y temas | `cursos/react-native/`; los temas de React Native en `cursos/temas.md` (`react.native` ya existe) |
| Requisito | React en `course_prerequisites` (D126) |
| Seeder y deploy | el seeder local; `deploy.sh --cursos`; el paquete de React Native ya lo arma `build-react-toolchain.mjs` |
| Landing, universo, enciclopedia, monedas | hecho (fase 5): logo y perla; el Archipiélago en `WORLDS`; su color en `UniverseGraph::SLUG_COLORS` |
| Juego | Vex en `protagonists` para `react-native` (sus 6 aspectos con el espejo), Vatio sigue, ítems de las islas con imagen, tienda, expediciones y mapa |
| Personajes | fichas en PERSONAJES.md (Reacta, la gente de las islas, los jefes); la región en NOVELA-GRAFICA.md |
| Imágenes (Stitch) | proyecto nuevo del Archipiélago, con las hojas de Vex, Vatio, Gheco (el oficial), Elefa, Ada y Arcadia; hojas de Reacta, la gente y los jefes; logo, perla, aspectos, ítems, mapa y una escena por micro-misión (unas 210, con las Sendas) |
| Mis Crónicas | una crónica por nodo y la pieza del portal |
| Referencias | `### Referencias` en cada nodo (React Native y Expo, en español cuando haya) |
| Propaganda | su afiche con el molde de C# |
| Inglés | pendiente (fase 6): su temporada en Primaria y Secundaria, con Ada |
| Simulación | `app:simulate-course react-native` |

## 8. Por fases (frenando en cada una)

| Fase | Qué | Para probar |
|---|---|---|
| 1 | **El Espejo completo:** «atrás», girar, zona segura, `StatusBar`, lo nativo simulado, la pantalla roja y los eventos y estados nuevos, con sus pruebas en Chrome | escribir una app en el Taller de Vex y tocarla |
| 2 | La historia aprobada y el curso: Clase 0, R01 y R02, con `probar.mjs`; Próximamente en la portada | la Clase 0 y la Isla de los Telares |
| 3 | R03, R04 y las Sendas; la simulación | todo el curso |
| 4 | «Llevala a tu celular» (el `.zip` para Expo Go) | abrirla en un celular con Expo Go |
| 5 | Imágenes, juego, enciclopedia, landing y propaganda | publicarlo |
| 6 | La temporada de inglés del Archipiélago | — |

## 9. Lo que no cambia

- La caja no gana permisos: todo lo nativo es simulado (CLAUDE.md, «Reglas que no se rompen»).
- Lo que no se ve igual que en un celular (algunas sombras, fuentes, el teclado de verdad) se prueba con «Llevala a tu celular».

## 10. Para decidir

**Decidido (2026-12-10):** navegación con **Expo Router** (y una micro-misión con React Navigation); `Platform.OS` da **`'android'`**; Reacta es una **araña tejedora** de cristal, amable, que teje telas de luz entre las islas. **Decidido (2026-12-11):** moneda **perlas**; se abre al **llegar al Muelle de los Espejos (R07)** de React; **dos Sendas** (las Gemas en el bolsillo y la Bitácora de las Mareas; la Libreta de Ada queda para más adelante); la pieza del portal, como en § 5. La historia, en [historias/react-native.md](historias/react-native.md) (borrador 1, a revisar).

1. **Reacta:** ¿un pulpo celeste que teje con sus ocho brazos (la propuesta 1), una araña tejedora, una sirena, u otra figura? También cierra su silueta al final de React.
2. **Navegación:** ¿el curso entero con **Expo Router** (rutas por archivos, lo que trae hoy un proyecto nuevo de Expo) o con **React Navigation** (lo que usa FullCursos)? La propuesta: Expo Router, y una micro-misión que muestra cómo se ve lo mismo en React Navigation.
3. **`Platform.OS`:** ¿que el Espejo diga `'android'` (como en la mayoría de los celulares de los alumnos) o `'web'` (lo que de verdad corre)? La propuesta: `'android'`, y explicarlo en una micro-misión.
4. **La moneda:** ¿perlas?
5. **Las Sendas (§ 6):** ¿estas tres, o cambiás alguna?
6. **El requisito:** ¿se pide React terminado, o alcanza con llegar al Muelle de los Espejos (R07)?
7. **La pieza del portal:** ¿el espejo de bolsillo, y la mano del otro lado sin decir de quién es?
