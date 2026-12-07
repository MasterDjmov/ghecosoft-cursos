# D133 · El curso de React Native con Expo — propuesta 1 (2026-12-06), a revisar

> **Va después del curso de React** ([REACT.md](REACT.md), D132), pedido del docente (2026-12-07). Este curso se va a achicar: R01 (el repaso de JS) y casi todo lo de componentes, estado y listas ya vienen de React y acá **se muestran**, no se repiten; Zustand también viene de React. Queda lo propio del celular. Se rehace esta propuesta cuando React esté aprobado. **La protagonista ya no es Mako:** sigue Vex, la androide de React, que acá completa el hueco de su pecho con el espejo de bolsillo ([historias/LINEA-DE-TIEMPO.md](historias/LINEA-DE-TIEMPO.md)).

Pedido del docente (2026-12-06): el curso de **React Native con Expo**, armado desde FullCursos (cap. 24, `24-ReactNative-Expo`), con todo lo que tienen los demás: historia, personajes, escenas, moneda, logos, juego, enciclopedia, Mis Crónicas, su temporada de inglés y el editor mínimo de siempre. Tiene que ser **muy pedagógico** (pedagogía sencilla: sencillo y explicado, aunque sumen capítulos).

Esta propuesta ordena todo y deja las preguntas al final (§ 10).

---


> **Hecho (2026-12-07), para el R07 de React:** `react-native-web` 0.21.4 ya va en la caja de JavaScript, sin sumarle permisos. Es un paquete aparte (`public/toolchains/react/react-native-0.21.4.js.gz`, unos 90 KB), que se baja solo si el código importa `'react-native'` y usa el React del paquete principal. Los tipos son propios (`resources/react-caja/react-native.d.ts`), y la app se dibuja en un celular de mentira (la barra de estado y la pantalla; el tablero se agranda). `Platform.OS` da `'web'`. Todavía faltan el botón «atrás», girar, la zona segura y los módulos de Expo, que son de la fase 1 de este curso.

## 1. Lo que trae FullCursos

23 prácticas en cuatro bloques, cada una con su `README.md` (Crónica, Objetivo, Explicación, Errores habituales, Misiones, Encargo del Gremio, Prueba del sello), un `App.js`, pruebas con Jest y soluciones. Usa **Expo SDK 57** (React Native 0.86, React 19.2), React Navigation, AsyncStorage y `expo-speech`.

| Bloque | Prácticas | Jefe en FullCursos |
|---|---|---|
| 0 Repaso de JS | 01 JS esencial, 02 JS moderno (`map`/`filter`, módulos, `async`) | el Kraken del `undefined` |
| 1 Fundamentos | 03 Hola Expo, 04 componentes y JSX, 05 props, 06 estilos, 07 Flexbox, 08 `useState`, 09 `Pressable`, 10 condicionales y listas, 11 `TextInput` | el Gólem de Cristal |
| 2 Listas y hooks | 12 `FlatList`, 13 `Image`/`ScrollView`/`Modal`, 14 `useEffect`, 15 hooks propios y `useRef`, 16 Context y `useReducer` | la Hidra de los Re-renders |
| 3 App real | 17 navegación, 18 AsyncStorage, 19 `fetch`, 20 accesibilidad y voz | la Sirena Desconectada |
| Proyectos | 21 lógica + pruebas (Jest), 22 *Junta las Gemas* táctil, 23 app accesible para aprender inglés | el Dragón del Archipiélago |

FullCursos está resumido (unas 100 líneas por práctica). Como en los demás cursos (no saltear temas), suman los temas que faltan (§ 4).

## 2. Lo más importante: dónde corre (el Espejo)

El código del alumno **nunca** corre en el servidor. React Native no corre en un navegador tal cual, pero Expo trae **`react-native-web`**: los mismos `View`, `Text`, `Pressable` y `StyleSheet`, dibujados con HTML. Es lo que usa `npx expo start --web`. La propuesta es usar eso **adentro de la caja de JavaScript que ya existe** (D115), sin aflojar nada:

- **La caja de siempre:** el `<iframe sandbox="allow-scripts">` sin mismo origen, sin red y con el mundo virtual (`js-sandbox/world.js`: reloj, temporizadores, almacenamiento, el Puerto). No se agrega ningún `allow-*` ni se cambia la CSP: la caja ya acepta scripts en línea.
- **El JSX se traduce con el TypeScript que ya tenemos** (`typescript.worker.js`, fase 5 de D115): `transpileModule` con `jsx: react-jsx` pasa `<Text>Hola</Text>` a JavaScript, con la línea de cada error y los mensajes en español. No hace falta Babel ni otra herramienta. De yapa, un `.tsx` también anda (Senda con TypeScript, § 6).
- **Un paquete armado una vez** (`public/toolchains/react-native/`, como el de TypeScript): React 19, `react-native-web` y los módulos de Expo que usa el curso. La página lo baja la primera vez y lo pasa a la caja; la caja no sale a buscarlo.
- **Un celular de mentira:** la pantalla se dibuja en un marco de celular (390 × 844), con la barra de estado, el botón «atrás» y el de **girar**. `useWindowDimensions`, `Platform.OS` (`'android'`) y la zona segura dan siempre lo mismo.

### 2 bis. Todo lo que se pueda, simulado (como en la Feria y el Gólem)

| Qué | Cómo se simula |
|---|---|
| `AsyncStorage` | sobre el almacenamiento de la caja; la consigna puede traerlo cargado («la segunda vez que abrís la app») |
| `fetch` | el **Puerto de Elefa** de la Feria, con sus direcciones y su demora; a internet no sale |
| `Alert.alert` y `Alert.prompt` | se muestran en el celular y la respuesta sale de la Entrada, como las ventanitas de JS |
| `expo-speech` | lo que dice la app queda anotado en «Voz» y, si el alumno quiere, se escucha con la voz del navegador |
| Navegación | React Navigation (pila de pantallas, parámetros, «atrás»); se ve la pila en el tablero |
| Vibrar, abrir enlaces, compartir, portapapeles | quedan anotados en «Avisos» |
| Cámara, ubicación, sensores | (si se suman, § 4) fotos fijas, La Rioja y un acelerómetro con botones |
| El reloj y el azar | el de la caja: diez segundos de un juego se comprueban en un instante y dan siempre lo mismo |

**La pantalla roja.** En Expo, un error muestra la *RedBox*: la pantalla roja con el mensaje y la línea. Acá también, pero con la criatura del bestiario y qué quiere decir, en español (`Text strings must be rendered within a <Text> component` → goblin).

**El tablero** (debajo del editor, como en JS): el árbol de componentes, lo guardado, los pedidos al Puerto, la pila de pantallas, la voz y los avisos.

### 2 ter. Cómo se comprueba una micro-misión de pantalla

Como las de página de JS, pero con lo que usa React Native (`testID`, el texto del botón y la accesibilidad):
- **Eventos**, uno por renglón: `tocar Sumar` (por el texto), `tocar #mas` (por `testID`), `tocar-largo #gema`, `escribir #nombre Ana`, `deslizar #lista abajo`, `atrás`, `girar`, `esperar 1000`, `cuadros 30`.
- **Estado esperado**: `#contador` (su texto), `pantalla` (todos los textos que se ven, en orden), `estilo #caja { backgroundColor }`, `cuántos #fila`, `guardado record`, `pantallas` (la pila de navegación), `voz`, `accesible #boton` (rol y nombre), `pedidos`.
- Las de **consola** (el repaso de JS y la lógica del juego) son las de JS, sin cambios.
- Las de **pruebas** (práctica 21): `test` y `expect` en la caja, al estilo Jest, para que el alumno escriba sus pruebas y se comprueben.

Primero corre la comprobación y enseguida la app queda **en vivo** en el celular, para tocarla.

### 2 quater. Para el celular de verdad

Lo más lindo de Expo es ver la app en el propio celular. Un botón **«Llevala a tu celular»** baja un `.zip` con el proyecto armado (`package.json`, `app.json`, `App.js` y los archivos del alumno) y las instrucciones para Windows y Linux: `npm install`, `npx expo start` y escanear el QR con **Expo Go**. Como el `.zip` de Videojuegos (D126, fase 6).

## 3. Las micro-misiones y los proyectos

- **Solo micro-misiones**, como JS, TS y Ensamblador (micro-misiones alcanzan): las que vienen de una misión pagan la moneda del curso y abren el siguiente nodo (`micromisiones_completan: si`). No hay entregas que corrija el docente.
- **La regla de siempre:** lo nuevo que usa el código se explica en esa micro-misión (explicar en la micro-misión), con su `#### Pasos` para «Necesito ayuda» (D123).
- **El editor mínimo:** el de siempre (CodeMirror con sugerencias, Bajar, Mis prácticas, Herramientas), con solapas cuando hay varios archivos (`App.js`, `juego.js`, `Tablero.js`).
- **Herramientas:** «El Espejo del Archipiélago», para practicar React Native sin instalar nada, con ejemplos (un contador, una lista, una pantalla que navega, la voz).
- **Comprobación del curso:** `scripts/rn-micro/probar.mjs cursos/react-native` corre cada solución en Chrome y escribe su estado esperado, antes de reimportar.

## 4. Los temas que faltan en FullCursos (propuesta)

| Tema | Por qué | Dónde |
|---|---|---|
| `SafeAreaView`, `StatusBar`, `Platform` | toda app real los usa; el notch y la barra de arriba | R02 |
| `Switch`, `ActivityIndicator`, `KeyboardAvoidingView` | controles comunes que FullCursos no muestra | R02 y R03 |
| `Animated` (o `LayoutAnimation`) | sin animación, una app no se siente de celular | R03 o Senda |
| **Expo Router** | hoy Expo arranca los proyectos nuevos con rutas por archivos; FullCursos usa React Navigation | un nodo al final de R04, comparando los dos |
| Permisos (cámara, ubicación) | lo que hace distinto a un celular | Senda, simulado |
| Publicar (EAS Build, la tienda) | qué pasa después; solo teoría | último nodo de R05 |

## 5. El curso: el Archipiélago de los Espejos

Unas **26 nodos y 210 micro-misiones**, como JS. La moneda: **perlas** (no la usa ningún curso). Cada rama es una isla.

| Rama | Isla | Lo que se aprende (prácticas de FullCursos) | Jefe |
|---|---|---|---|
| R00 Clase 0 | El muelle del farero | qué es una app, React, React Native y Expo; el primer `<Text>` en el espejo (03) | — |
| R01 | La Isla de las Runas | el JavaScript que hace falta: `const`/`let`, flechas, objetos, arreglos, desestructuración, spread, `?.`/`??`, `map`/`filter`/`reduce`, módulos, `async`/`await` (01–02) | el **Kraken del `undefined`** |
| R02 | El Taller de los Espejos | componentes y JSX, props y `children`, `StyleSheet`, Flexbox, `SafeAreaView` y `Platform` (04–07) | el **Gólem de Cristal** |
| R03 | El Mercado Flotante | `useState`, `Pressable`, listas con `key`, `TextInput`, `FlatList` y `SectionList`, `Image`, `ScrollView`, `Modal` (08–13) | la **Hidra de los Re-renders** |
| R04 | Los Puentes de Niebla | `useEffect` y temporizadores, hooks propios, `useRef`, Context y `useReducer`, navegación, AsyncStorage, `fetch` al Puerto, accesibilidad y voz, Expo Router (14–20) | la **Sirena Desconectada** |
| R05 | La Isla del Dragón | lógica aparte y pruebas, *Junta las Gemas* táctil, el Oráculo de las Voces (la app accesible para aprender inglés) y publicar (21–23) | el **Dragón del Archipiélago** |

Los cinco jefes vienen del guion de FullCursos. El bestiario de React Native, también:

| Criatura | En React Native |
|---|---|
| Slime | sintaxis de JSX (`Adjacent JSX elements must be wrapped in an enclosing tag`) |
| Goblin | texto o datos en el lugar equivocado (`Text strings must be rendered within a <Text> component`, `Objects are not valid as a React child`) |
| Esqueleto | componentes o nombres que no existen (`Element type is invalid … got: undefined`) |
| Orco | listas sin `key`, leer adentro de `undefined` |
| Ogro | el estado se cambió en vez de copiarse y la pantalla no cambia |
| Troll | renderizados sin fin y efectos sin limpiar (`Too many re-renders`) |

**Requisito:** JavaScript **se recomienda** pero no se pide (como TS después de JS): R01 repasa lo que hace falta.

## 6. Las Sendas (propuesta, gamificadas y cruzadas con otros cursos)

| Senda | Se cruza con | Qué se hace |
|---|---|---|
| **El Correo de Elefa** | PHP (el Puerto) | una app que habla con el Puerto: iniciar sesión, listar, mandar y borrar mensajes, los errores de red |
| **Las Gemas en el bolsillo** | Videojuegos (Arcadia) | *Junta las Gemas* entero: niveles, el pad táctil, sonido, récord y la animación |
| **La Libreta de Ada** | Inglés | la app accesible de la práctica 23, más grande: tarjetas, voz, dictado simulado, puntajes |
| **Los Faroles de bolsillo** | JavaScript (la Feria) | lo que Nima hacía en la página, ahora en el celular: la misma Feria, otra lengua |
| **El Espejo con forma** | TypeScript (el Mirador) | la misma app en `.tsx`: props y estado con tipos |

Cada una, 4 nodos y 5 micro-misiones por nodo, como en JS.

## 7. La historia (resumen)

- **La región:** **el Archipiélago de los Espejos** (el nombre de FullCursos): islas con puentes de cuerda y faros, donde cada habitante lleva un **espejo de bolsillo**. Lo que se ve en el espejo no se pinta: se **teje** con piezas, y cuando algo cambia, el espejo se vuelve a tejer solo.
- **La líder: Reacta, la Tejedora de Espejos.** Propuesta: un **pulpo** celeste (el color de React) que teje con sus ocho brazos hilos de luz, como las órbitas del logo. Nunca toca el espejo: cambia los hilos y deja que el tejido se rehaga. Lema: *«No se pinta: se teje.»*
- **El héroe nuevo: Mako**, un chico de 13 años de las islas que arregla espejos rotos en el muelle. Su montura: **Brisa**, una manta raya que planea sobre el agua (5 etapas).
- **La pieza del portal:** en el Atlas (JS y TS) falta una figura del plano. Es un rectángulo con las esquinas redondeadas: **un espejo de bolsillo**. Al final, Mako pone su espejo en el hueco y el portal, por primera vez, **refleja**: del otro lado se ve una mano que sostiene un espejo igual. No se dice de quién es (en Arcadia el portal esperaba que alguien «del otro lado» apretara EMPEZAR).
- **Los cruces:** Elefa (el Correo), Ada (el Oráculo de las Voces y la Libreta), Nima (los Faroles) y Arcadia (las gemas).

## 8. Lo demás (ALTA-DE-CURSOS-Y-PERSONAJES.md, punto por punto)

| Punto | Qué |
|---|---|
| Lenguaje | `Language::ReactNative` (`react-native`, `.js`/`.jsx`), corre para los alumnos; en `SubmissionCases::LANGUAGES` y `components/code-runner` |
| Contenido y temas | `cursos/react-native/`; los temas de React Native en `cursos/temas.md` |
| Seeder y deploy | el seeder local; `deploy.sh --cursos`; armar el paquete en `deploy.sh` |
| Landing, universo, enciclopedia, monedas | logo y perla, color celeste en `UniverseGraph`, la región en `WORLDS`, la perla en `EncyclopediaItems` |
| Juego | Mako en `protagonists` (6 aspectos, tienda, expediciones, mapa), Brisa en `mounts.species`, ítems con imagen, recetas |
| Personajes | fichas en PERSONAJES.md (Mako, Reacta, la gente de las islas, los jefes), la región en NOVELA-GRAFICA.md |
| Imágenes (Stitch) | proyecto nuevo del Archipiélago, con las hojas de Gheco (el oficial), Elefa, Ada y Nima; cuerpos, hojas de 8 ángulos, retratos, jefes, ítems, mapa, fondo y **una escena por micro-misión y por nodo** (unas 240) |
| Mis Crónicas | una crónica por nodo y la pieza del portal |
| Referencias | `### Referencias` en cada nodo (documentación de React Native y de Expo) |
| Herramientas | el Espejo del Archipiélago y sus sugerencias (`completions.js`) |
| Propaganda | su afiche con el molde de C#, y los fondos del elenco con Mako |
| Inglés | su temporada en Primaria y Secundaria, con Ada (que ya se cruza en la historia) |
| Simulación | `app:simulate-course react-native` antes de abrirlo |

## 9. Por fases (frenando en cada una)

| Fase | Qué | Para probar |
|---|---|---|
| 1 | **El Espejo**: el paquete de React Native, el JSX con el TypeScript del navegador, el celular de mentira, lo simulado, la pantalla roja, el tablero, las micro-misiones de pantalla, la herramienta y sus pruebas en Chrome | escribir una app en *Herramientas → El Espejo del Archipiélago* y tocarla |
| 2 | La historia aprobada y el curso: Clase 0, R01 y R02, con `probar.mjs`; Próximamente en la portada | la Clase 0 y el Taller de los Espejos |
| 3 | R03 a R05 y las Sendas; la simulación | todo el curso |
| 4 | «Llevala a tu celular» (el `.zip` para Expo Go) | abrirla en un celular con Expo Go |
| 5 | Imágenes: proyecto de Stitch, logo, perla, Mako y sus aspectos, Brisa, Reacta, la gente, los jefes, los ítems, el mapa y las escenas; juego, enciclopedia, landing y propaganda | publicarlo |
| 6 | La temporada de inglés del Archipiélago | — |

## 10. Para decidir

1. **El Espejo (§ 2):** ¿va con `react-native-web` adentro de la caja de JS, sin cambiar sus permisos, y lo nativo simulado? Lo que no se ve igual que en un celular (algunas sombras, fuentes, el teclado) se prueba con «Llevala a tu celular».
2. **El héroe:** ¿Mako (chico isleño que arregla espejos) o una heroína? ¿Brisa, la manta raya, como montura?
3. **Reacta como pulpo tejedor**, ¿o preferís otra figura (una araña tejedora, una sirena)?
4. **La moneda:** ¿perlas?
5. **Los temas que suman (§ 4)**, en especial **Expo Router**: ¿un nodo comparando con React Navigation, o el curso entero con Expo Router (lo que trae hoy un proyecto nuevo de Expo)?
6. **Las Sendas (§ 6):** ¿las cinco, o alguna otra?
7. **¿JavaScript se pide o se recomienda?** La propuesta: se recomienda, y R01 repasa.
8. **La pieza del portal (§ 7):** ¿el espejo de bolsillo, y la mano del otro lado sin revelar de quién es?
