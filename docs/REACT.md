# D132 · El curso de React: Prismalia, la Ciudad de Neón — propuesta 2 (2026-12-07), a revisar

> **Cambio (2026-12-07):** el docente no quiso la Colmena ni el oso: pidió algo más fantástico y llamativo, entre el vitral de los Talleres y la tecnología, con neón. La trama nueva, aprobada en la charla, es **Prismalia** con **Vex**, la androide del Vidriero (§ 7 y [historias/react.md](historias/react.md)). Los jefes de FullCursos cambian de nombre; lo técnico no cambia.

Pedido del docente (2026-12-06 y 07): antes de React Native, **un curso de React solo**, que enseñe React, **explique React Native** y **Zustand**. Recién después viene el curso de React Native completo ([REACT-NATIVE.md](REACT-NATIVE.md), D133). El material está en FullCursos, cap. 30 (`30-React`). Como siempre: historia, personajes, escenas, moneda, logos, juego, enciclopedia, Mis Crónicas, su temporada de inglés y el editor mínimo.

Las preguntas, al final (§ 10).

---

## 1. Lo que trae FullCursos (cap. 30)

**React 19 con TypeScript desde la primera línea**, Vite, React Router y pruebas con Vitest + Testing Library. 26 prácticas, unas 270 líneas cada una, con el formato de siempre (Crónica, Objetivo, Antes de empezar, Explicación, Código, Salida esperada, Errores habituales, Misiones, Encargo del Gremio, Prueba del sello) y soluciones con sus pruebas. **El material es muy bueno y muy explicado**: se puede adaptar casi tal cual.

| Bloque | Prácticas | Jefe |
|---|---|---|
| 0 TypeScript para React | 01 TS esencial, 02 TS moderno | el Espectro del `any` |
| 1 Fundamentos | 03 Hola React (Vite, JSX), 04 componentes, 05 props, 06 `useState`, 07 eventos, 08 condiciones y listas, 09 formularios, 10 estilos (CSS y CSS Modules) | el Oso de la Miel Derramada (acá: el Ladrón de Vidrios) |
| 2 Hooks y arquitectura | 11 `useEffect`, 12 `useRef`, 13 hooks propios, 14 pensar en React, 15 `useReducer`, 16 Context, 17 rendimiento | la Polilla de los Re-renders (acá: la Bestia del Parpadeo) |
| 3 App real | 18 `fetch`, 19 React Router, 20 acciones de React 19, 21 Suspense y errores, 22 accesibilidad, 23 pruebas, 24 build y deploy | el Enjambre Desconectado (acá: los Drones Sin Señal) |
| Proyectos | 25 *Las Runas Gemelas* (juego de memoria), 26 *La Biblioteca del Gremio* (app de gestión) | el Dragón de la Colmena (acá: el Dragón de Neón) |

**Lo que no trae y pidió el docente:**
- **Zustand.** Solo se nombra en la 16 («las librerías suman selectores y persistencia para apps grandes»).
- **Explicar React Native.** Solo hay un desplegable al principio («el mismo React, cambian las piezas»).

Las dos se suman como ramas nuevas (§ 4).

## 2. Dónde corre: la caja de JS y el compilador de TS que ya existen

El código del alumno nunca corre en el servidor. Para React **no hace falta nada nuevo en seguridad**:
- **El TypeScript del navegador** (D115, fase 5) ya revisa tipos y traduce. Con `jsx: react-jsx` y los tipos de React (`@types/react`), un `.tsx` se revisa igual que en VS Code: si el tipo de una prop no encaja, el error sale en español con su línea y su criatura, y el programa no corre (como en el Mirador).
- **La caja de JavaScript** (D115) dibuja la app: React 19 y `react-dom` se suman a la caja como un paquete armado una vez (`public/toolchains/react/`, como el de TypeScript). Sin cambiar sus permisos ni su CSP.
- **Lo que ya simula la caja sirve tal cual:** el reloj (para `useEffect` y temporizadores), `localStorage` (hooks propios, Zustand con `persist`), el **Puerto de Elefa** para `fetch` (la 18 usa un `simularFetch`; acá es el Puerto, con nuevas direcciones para la Biblioteca), los eventos de prueba y el tablero.
- **Varios archivos** (`App.tsx`, `Pieza.tsx`, `datos.ts`, `estilos.css`, `App.module.css`): con las solapas del editor (D116) y `import` entre ellos. Los CSS Modules se traducen en la página antes de entrar a la caja.
- **React Router:** con la dirección simulada; el tablero muestra la barra de direcciones y se puede ir «atrás».
- **El tablero suma:** el árbol de componentes con sus props y su estado (lo que muestran las *React Developer Tools*), y cuántas veces se dibujó cada uno (para la Bestia del Parpadeo y la 17).

### Cómo se comprueban las micro-misiones

| Tipo | Qué se compara | Para qué |
|---|---|---|
| **Consola** | la salida, como en TS | el Bloque 0 y la lógica pura (motores de juego, reducers) |
| **Compilador** | que compile o el error que da, como en TS | props mal tipadas, eventos, `useState<string[]>([])` |
| **Página** | el estado de la página después de los eventos (`click Sumar`, `escribir #nombre Ana`, `esperar 1000`), como en JS, más `dibujos Pieza` (cuántas veces se dibujó) y `ruta` (la dirección) | casi todo el curso |
| **Pruebas** | las pruebas que escribe el alumno, al estilo Vitest + Testing Library (`render`, `screen.getByRole`, `user.click`, `expect(…).toHaveTextContent`), con una versión chica adentro de la caja | la 23 y los proyectos, que en FullCursos traen sus pruebas |

Las soluciones y sus pruebas de FullCursos sirven para escribir y comprobar cada micro-misión: `scripts/react-micro/probar.mjs cursos/react` las corre en Chrome antes de reimportar.

**«Llevalo a tu compu»** (fase 4, hecha): el botón *Para la compu*, arriba de la página de cada micro-misión y del Taller de Vex, baja un `.zip` con la app armada como un proyecto de Vite de verdad (`resources/js/runners/react-zip.js`). Se arma en el navegador, como el de Videojuegos, y trae:
- `package.json` con el mismo React, `react-dom`, React Router y Zustand que la caja, y Vite 8;
- `index.html`, `vite.config.ts`, el `tsconfig.json` estricto de la caja y `src/` con lo del editor y los archivos de la consigna; el `main.tsx` lo arma solo, como la caja;
- **el Puerto de Elefa como servidor de `npm run dev`** (`puerto/`). Es el mismo `js-sandbox/puerto.js` de la caja, que pasó a su propio archivo para que haya uno solo; contesta los `fetch('/puerto/…')` con sus cookies y anota cada pedido en la terminal;
- según lo que use el código:
  - los `.env`;
  - Tailwind con `@tailwindcss/vite`;
  - las pruebas con vitest de verdad, jsdom y jest-dom (`npm test`);
  - React Native con `react-native-web` y el mismo celular de mentira;
  - `basename` con su `base` (como enseña R05-N08);
- `Abrir.bat` y `abrir.sh`, que revisan Node (22 o más nuevo), corren `npm install` la primera vez y abren el navegador en la ruta de la micro-misión;
- un `LEEME.txt` con todo eso para Windows y para Linux.

Pruebas:
- `scripts/react-micro/probar-zip.mjs` (con Node 22) hace lo del alumno en seis micro-misiones: instala, corre `tsc`, `build` y `vitest`, abre `abrir.sh`, le pide la sesión al Puerto y mira en Chrome que la app se dibuje. Con `--todas` revisa todo el curso con una sola instalación.
- `scripts/react-micro/probar-boton.mjs` toca el botón en la plataforma.

## 3. Las micro-misiones y el editor

- **Solo micro-misiones**, como JS, TS y Ensamblador: las que vienen de una misión pagan la moneda y abren el siguiente nodo. Sin entregas para el docente.
- Cada práctica de FullCursos da sus **Misiones** (3), su **Encargo del Gremio** y su **Prueba del sello**: eso se parte en 6 a 9 micro-misiones por nodo, con sus `#### Pasos` (D123) y explicando lo nuevo en la propia micro-misión.
- **El editor mínimo de siempre**, con solapas, sugerencias de React (`completions.js`), Bajar, Mis prácticas y Herramientas.
- **Herramientas → «El Taller de Vex»**: practicar React sin instalar nada, con ejemplos (un contador, una lista, un formulario, un `fetch`, Zustand).

## 4. Lo que se suma (pedido del docente)

### 4.1 Zustand: el Núcleo Prisma (rama nueva, después de Context)

Va justo después de Context y del rendimiento (16–17), cuando el alumno ya sufrió el problema que resuelve: pasar props por diez capas, o un Context que redibuja todo.

| Nodo | Qué |
|---|---|
| Por qué un Núcleo | el problema: Context que redibuja todo, props que bajan por diez piezas; qué es un store |
| `create` y el hook | crear el store con estado y acciones; usarlo en dos componentes lejanos sin proveedor |
| Selectores | tomar solo lo que se usa; ver en el tablero que la Bestia del Parpadeo ya no redibuja todo |
| Acciones con lógica | `set` con función, inmutabilidad, acciones `async` contra el Puerto |
| `persist` | guardar el store en `localStorage` («la segunda visita») |
| Tipar el store y cortarlo en partes | `create<Estado>()(…)` y *slices* |
| Cuándo sí y cuándo no | `useState`, Context, `useReducer` o Zustand: tabla para decidir; Redux, solo de nombre |

Zustand pesa unos 2 KB y va en el mismo paquete de la caja. **Es el mismo en React Native**: lo que se aprende acá sirve tal cual en el Archipiélago.

### 4.2 Hacia el Archipiélago: qué es React Native (rama nueva, al final)

Un puente corto (3 o 4 nodos), para que al pasar al curso de React Native no haya nada raro:
- **Lo que no cambia:** componentes, props, estado, hooks, Context, Zustand.
- **Lo que cambia:** `<div>` → `<View>`, `<p>` → `<Text>`, `<button>` → `<Pressable>`, `<input>` → `<TextInput>`; CSS → `StyleSheet` y Flexbox en columna; `map` → `FlatList`; React Router → navegación por pilas; `localStorage` → AsyncStorage; no hay HTML ni DOM.
- **Expo**: qué es, Expo Go, el QR, cómo se prueba en el celular.
- **Para probarlo:** una micro-misión en la que la misma pieza se escribe con `View` y `Text` y se ve en un **celular de mentira** (`react-native-web`, lo mismo que va a usar el curso de React Native). Ahí el curso le pasa la posta al Archipiélago.

### 4.3 Lo que ya está en otros cursos: se nombra y se muestra, no se repite

Regla del docente (2026-12-07): si un tema ya se enseña en otro curso, acá **se menciona y se muestra** (un resumen corto, un ejemplo y el enlace al nodo de ese curso), sin volver a enseñarlo entero. Si falta algo que es de **otro** curso, se crea la práctica **en ese curso** y desde acá se la nombra.

| Tema | Dónde se enseña | Qué hace este curso |
|---|---|---|
| TypeScript (tipos, `interface`, uniones, genéricos) | el Mirador (TypeScript), R01 a R03 | R01 queda **corta** (3 nodos): un repaso con ejemplos y enlaces. Quien no hizo el Mirador tiene lo justo; quien lo hizo, lo pasa rápido |
| `map`/`filter`/`reduce`, desestructuración, spread, módulos | la Feria (JavaScript), R01 y R03 | se muestran dentro del repaso de R01 |
| Promesas, `async`/`await`, `fetch` al Puerto | la Feria, R04 | en `fetch` (R05) se recuerda con un ejemplo y se pasa a lo propio de React: cargando, error, cancelar |
| Tailwind | los Talleres (HTML y CSS) | en estilos, un ejemplo de Tailwind en un componente; la Senda de los Carteles de Tesela lo usa |
| Accesibilidad en HTML (etiquetas, roles) | los Talleres | en accesibilidad (R05) se recuerda y se pasa a lo de React: foco, avisos en vivo, `<dialog>` |

Mientras se escribe el curso, se revisa práctica por práctica qué está en otro curso. Lo que falte allá y haga falta acá (por ejemplo `toSorted` o `satisfies` en TypeScript) se suma como práctica nueva en ese curso, y se anota en su .md.

### 4.4 Otros temas que FullCursos no tiene (más chicos)

| Tema | Dónde |
|---|---|
| Animaciones simples (transiciones de CSS) | ya las trae la 25; se suman a estilos |

## 5. El curso: Prismalia, la Ciudad de Neón

Unos **38 nodos en el tronco** (como JavaScript, 38, y TypeScript, 39) **y 16 en las Sendas**, con unas 280 micro-misiones. La moneda: **prismas** (no la usa ningún curso). Cada rama es un barrio de la ciudad, y en cada una Vex completa una parte de su cuerpo.

| Rama | Barrio de Prismalia (y lo que se completa Vex) | Prácticas de FullCursos | Jefe |
|---|---|---|---|
| R00 Clase 0 | El Taller del Vidriero (Vex despierta: solo la cabeza encendida) | qué es React, la primera pieza en pantalla (03, una parte) | — |
| R01 | La Aduana de los Contratos (la voz y los ojos) | el TypeScript que hace falta (01–02), corto: se muestra y se enlaza al Mirador (§ 4.3) | el **Espectro del `any`** |
| R02 | Los Talleres de Piezas (el torso y los brazos) | JSX, componentes, props, estado, eventos, condiciones, listas, formularios, estilos (03–10) | el **Ladrón de Vidrios** (cambia los vidrios a escondidas y la ciudad no se entera: modificar el estado en vez de copiarlo) |
| R03 | Las Avenidas de Carteles (las piernas) | `useEffect`, `useRef`, hooks propios, pensar en React, `useReducer`, Context, rendimiento (11–17) | la **Bestia del Parpadeo** (un cartel vivo que titila sin parar: renderizados de más, efectos sin limpiar) |
| R04 | **El Núcleo Prisma** (nueva; el corazón de energía de Vex) | Zustand (§ 4.1) | el **Gemelo de Espejo** (dos copias del mismo dato que se contradicen: estado duplicado entre el store y el componente) |
| R05 | Las Antenas del Borde (el traje encendido) | `fetch`, React Router, acciones de React 19, Suspense y errores, accesibilidad, pruebas, build y deploy (18–24) | los **Drones Sin Señal** |
| R06 | La Torre del Vidriero (Vex completa, salvo el hueco del pecho) | *Las Runas Gemelas* y *La Biblioteca del Gremio* (25–26), con Zustand donde convenga | el **Dragón de Neón** |
| R07 | **El Muelle de los Espejos** (nueva; Vex baja hacia las islas) | hacia React Native (§ 4.2) | — (el paso al Archipiélago) |

**El bestiario** de React (del guion de FullCursos):

| Criatura | En React con TypeScript |
|---|---|
| Slime | sintaxis de JSX (`Expected corresponding JSX closing tag`) |
| Goblin | errores de tipo (`Type 'string' is not assignable to type 'number'`) |
| Esqueleto | nombres o componentes que no existen (`Cannot find name`) |
| Orco | listas sin `key`, leer adentro de `undefined` |
| Ogro | el estado se modificó en vez de copiarse y la pantalla no cambia; valores viejos atrapados |
| Troll | renderizados sin fin y efectos sin limpiar (`Too many re-renders`) |

**Requisitos:** se **recomienda** JavaScript (y TypeScript); no se pide, porque R01 enseña lo necesario. El curso de React Native, en cambio, **pediría** React hasta R03 o R04 (§ 10).

## 6. Las Sendas (juegos y apps de gestión, § 10)

| Senda | Tipo | Se cruza con | Qué se hace |
|---|---|---|---|
| **El Tablero de Arcadia** | juego | Videojuegos | un juego por turnos en React (el tres en línea de los carteles, con historial y «volver atrás») |
| **El Arcade de Luz** | juego | — (los chicos del Arcade) | un juego de reflejos: los carteles se prenden con el reloj y hay que apagarlos a tiempo (`useEffect`, temporizadores, récord con `persist`) |
| **El Invernadero de Cristal** (antes «el Correo de Prismalia») | gestión | — (un mundo propio de Prismalia) | la app de Brizna contra el Puerto: entrar con sesión, la puerta cerrada, listar, plantar, regar y sacar, los errores y `useOptimistic` |
| **La Estación de los Tranvías de Luz** (antes «las Fichas de Sila») | gestión | — (un mundo propio de Prismalia) | el tablero de salidas de Carmela: tabla accesible, filtros, búsqueda, orden y páginas, y después la dirección y el Puerto |
| **El Almacén de los Faroles** (S05, D141) | gestión | Node y Express (D142, cuando exista) | la sesión con un pase (JWT), como se pide en Programación IV: Context, `fetchAuth`, rutas por rol, CORS |

## 7. La historia (aprobada en la charla, 2026-12-07; el detalle en [historias/react.md](historias/react.md))

- **La región: Prismalia, la Ciudad de Neón.** Flota sobre las nubes, arriba de los Talleres de Tesela: torres de **vidrio de vitral atravesado por tubos de neón** y carteles holográficos que se arman solos, pieza por pieza. Ninguna pantalla se pinta a mano: se arma con **piezas de vidrio** (los componentes), y cuando cambia la energía que las alimenta (el estado), el cartel se vuelve a encender solo.
- **La heroína: Vex, la androide del Vidriero** (un robot; la IA del universo es Nova). El Vidriero la dejó sin terminar antes de desaparecer. Despierta con la cabeza sola encendida y **se completa rama por rama**: cada parte de su cuerpo es una pieza que se compone con las otras, como React. Le queda **un hueco en el pecho**, un rectángulo con las esquinas redondeadas: el mismo que falta en el plano del portal.
- **La líder: Jexa, la Medusa de Neón.** Una medusa gigante de luz que flota sobre la ciudad; sus tentáculos son hilos de neón que llegan a cada cartel: la energía **baja** de ella a las piezas, como las props. Lema: *«La luz baja; los avisos suben.»*
- **Zustand: el Núcleo Prisma**, el cristal-reactor del centro de la ciudad que alimenta todos los carteles a la vez. Lo cuida **Zus**, un dron chiquito y nervioso.
- **La montura: Vatio**, un lince de cristal con vetas de neón (5 etapas).
- **Los cruces:** **Nova** (la IA de las Forjas) le habla desde abajo cuando se le apaga una pieza; **Tesela** reconoce sus vidrios; **Elefa** (el Correo); **Nima** ve la ciudad desde la Feria; **Reacta**, la Tejedora del Archipiélago, la espera en el Muelle de los Espejos.
- **La pieza del portal:** el hueco del pecho de Vex no se fabrica en Prismalia. Jexa la manda **a las islas**: ahí sigue React Native, donde el hueco resulta ser **un espejo de bolsillo** (un celular).

## 8. Lo demás (ALTA-DE-CURSOS-Y-PERSONAJES.md, punto por punto)

| Punto | Qué |
|---|---|
| Lenguaje | `Language::React` (`react`, `.tsx`), corre para los alumnos; en `SubmissionCases::LANGUAGES` y `components/code-runner` |
| Contenido y temas | `cursos/react/`; los temas de React y Zustand en `cursos/temas.md` |
| Seeder y deploy | el seeder local; `deploy.sh --cursos`; el paquete de React en `deploy.sh` |
| Landing, universo, enciclopedia, monedas | logo y prisma hechos (2026-12-08, `cursos/react/marca/`: `logo.webp`, `moneda.webp`; cargados en local con `php artisan app:course-brand react cursos/react/marca`, **falta en producción**); el retrato de Jexa y el fondo de Prismalia (`jexa.webp`, `mundo_jexa.webp`; `php artisan app:glossary-portraits cursos/react/marca --apply`, **falta en producción**); el color celeste neón en `UniverseGraph` (hecho), Prismalia en `WORLDS` (hecho) y el prisma en la Enciclopedia (sale solo de la moneda del curso) |
| Juego | hecho (2026-12-08): Vex en `protagonists.react` con sus 6 aspectos (`public/img/protagonistas/vex/`: la cabeza, el torso, las piernas, el Núcleo, el traje y la capa, de cuerpo entero en el aro); el puesto de prismas de la señora Lumen (`img/personajes/lumen*.webp`); las expediciones por 13 lugares de Prismalia sobre `img/mundos/prismalia/mapa.webp`; Vatio en `mounts.species` (`public/img/monturas/vatio/n1…n5`); 16 ítems del puesto con imagen y 4 recetas en `GameItems` y `config/game.php`, y los 10 ítems de los jefes (`item:` en la última micro-misión de cada jefe), con sus imágenes en `cursos/react/items/` (**en producción:** `php artisan app:game-items` y `php artisan app:item-images cursos/react/items --apply` después de `deploy.sh --cursos`) |
| Personajes | fichas en PERSONAJES.md, § Prismalia (hechas, 2026-12-08: Vex, Jexa, Zus, Vatio, Chispa, la gente —con Onda, Lucio, Brizna y Carmela— y los jefes —con el Fundido, la Escarcha y el Tranvía Fantasma—; Reacta, cuando se decida su figura); React en los mundos de la Enciclopedia; la región en NOVELA-GRAFICA.md (sumada el 2026-12-11); los retratos y cuerpos de los 22 personajes en la Enciclopedia (`public/img/enciclopedia/`, recortados de los cuerpos enteros de Stitch, 2026-12-11; también ponen las caras en la portada); la figura de Jexa para Mis Crónicas (`cursos/react/marca/figuras/jexa.webp`, `app:glossary-portraits … --figuras`); la evolución de Vex en [historias/LINEA-DE-TIEMPO.md](historias/LINEA-DE-TIEMPO.md) |
| Imágenes (Stitch) | proyecto «Prismalia (React)» `3341349858880405501` (con los afiches); las 35 hojas de 8 ángulos aprobadas (2026-12-08: Vex y sus 6 aspectos, la compañía, la gente y los 9 jefes, en `scripts/escenas/referencias/hojas.json`); logo, prisma, retrato de Jexa, fondo, los 6 aspectos de Vex, Vatio, la señora Lumen, los 26 ítems y el mapa hechos; las 397 escenas, una por micro-misión, completas (2026-12-10: la Clase 0, R01 a R07 y las 4 Sendas; ver [ESCENAS.md](ESCENAS.md)) |
| Mis Crónicas | una crónica por nodo y la pieza del portal |
| Referencias | `### Referencias` en cada nodo (react.dev en español, la documentación de Zustand, Vite, React Router) |
| Herramientas | el Taller de Vex y sus sugerencias |
| Propaganda | su afiche con el molde de C#, y los fondos del elenco con Vex |
| Inglés | su temporada en Primaria y Secundaria: **pendiente** (fase 6), no frena la publicación |
| Simulación | `app:simulate-course react` antes de abrirlo |

## 9. Por fases (frenando en cada una)

| Fase | Qué | Para probar |
|---|---|---|
| 1 ✓ (2026-12-07, probada) | **React en la caja**: el paquete (React, `react-dom`, React Router, Zustand), los `.tsx` con el TypeScript del navegador, varios archivos y CSS Modules, el árbol de componentes y los dibujos en el tablero, las micro-misiones de página y de pruebas, el Taller de Vex, y sus pruebas en Chrome | escribir una app en *Herramientas → El Taller de Vex* |
| 2 ✓ (2026-12-07, probada) | La historia aprobada y el curso: Clase 0, R01 y R02, con `probar.mjs`; Próximamente en la portada | la Clase 0 y los Talleres de Piezas |
| 3 ✓ (2026-12-07, a probar) | R03 a R07 (con Zustand, las pruebas, publicar y React Native en la caja) y las cuatro Sendas (el Tablero de Arcadia, el Arcade de Luz, el Invernadero de Cristal y la Estación de los Tranvías de Luz); la simulación | todo el curso |
| 4 ✓ (2026-12-08, a probar) | «Llevalo a tu compu» (el `.zip` de Vite, con el Puerto adentro) | bajarlo de una micro-misión y abrirlo con `Abrir.bat` o `./abrir.sh` |
| 5 | Imágenes: proyecto de Stitch, logo, prisma, Vex y sus aspectos, Vatio, Jexa, Zus, la gente, los jefes, los ítems, el mapa y las escenas; juego, enciclopedia, landing y propaganda (los afiches de React y React Native ya están, 2026-12-08) | publicarlo |
| 6 | La temporada de inglés de Prismalia | — |

**Para publicarlo en producción** (2026-12-11). El curso ya dice `proximamente: no` (el import lo vuelve a aplicar en cada `deploy.sh --cursos`, así que tiene que estar en el .md), y `deploy.sh --cursos` ahora importa `cursos/react/`. Después del deploy, una sola vez en el servidor:

```bash
ssh ghecosoft-prod 'cd ~/gamificado.lariojaclick.ar && php artisan app:course-brand react cursos/react/marca && php artisan app:glossary-portraits cursos/react/marca --apply && php artisan app:glossary-portraits cursos/react/marca/figuras --figuras --apply && php artisan app:item-images cursos/react/items --apply'
```

Y en *Admin → Cursos*, prenderle «Publicado».

Después, el curso de React Native ([REACT-NATIVE.md](REACT-NATIVE.md)), ya más corto: el celular de mentira se apoya en lo de la fase 1.

**Fase 1, cómo quedó.** React 19.3.1, `react-dom`, Zustand 5.1.0 y React Router 8.5.3 van en un solo paquete (`public/toolchains/react/`, lo arma `node scripts/build-react-toolchain.mjs`, lo corre `deploy.sh`). `resources/js/runners/react.js` revisa los tipos y pasa el JSX con el compilador del Mirador y corre el resultado en la caja de la Feria, **sin sumarle ningún permiso**: el paquete se le pasa como texto y cada módulo (`react`, `zustand`, `react-router`…) se resuelve con un importmap adentro de la caja. El alumno escribe `App.tsx` con `export default` y la caja lo monta en `<div id="root">`; si escribe su propio `createRoot`, se respeta. Los `.css` se cargan como estilos y los `.module.css` dan sus clases (`boton__App`). Los enrutadores del navegador (`BrowserRouter`, `createBrowserRouter`…) pasan a ser de memoria y avisan la ruta al tablero. El tablero suma «Las piezas»: el árbol de componentes con sus props, sus estados y cuántas veces se dibujó cada uno. Los avisos de React (la `key` que falta…) van a las notas, no a la salida. Para las micro-misiones: `#### Ruta`, los eventos `atrás` e `ir /ruta` y el estado `ruta`, `componentes` y `dibujos Pieza`. Herramienta: *Herramientas → El Taller de Vex* (`ReactTool`, con el abono de un curso de React). Pruebas: `node scripts/react-micro/probar-caja.mjs` (26 casos en Chrome, con su propio Vite).

**Fase 2, cómo quedó.** En [cursos/react/](../cursos/react/): `00-curso.md` (el curso, el diccionario con los prismas, Jexa y las bestias, y la Clase 0 con 7 micro-misiones), `01-la-aduana-de-los-contratos.md` (R01: 3 nodos y el jefe, el Espectro del `any`) y `02-los-talleres-de-piezas.md` (R02: 10 nodos y el jefe, el Ladrón de Vidrios). En total 16 nodos y 93 micro-misiones; cada nodo paga sus 10 prismas con tres micro-misiones (3, 3 y 4) y cuesta 10. Todas las soluciones corren con `node scripts/js-micro/probar.mjs cursos/react` (que ahora sabe de React: `.tsx`, `#### Archivos` con `.tsx`/`.css` y el estado `ruta`), y ningún código inicial ya da la salida. El curso queda `proximamente: si` y `publicado: no` (sale en la portada como Próximamente); en local lo carga `ReactCourseSeeder`. Lo que se sumó a la caja para escribirlo:
- el evento `click button "Encender"` (por el texto, para piezas sin `id`);
- el pedido de estado `avisos` (la `key` que falta se ve en la salida);
- Tailwind en React: un `.css` con `@import "tailwindcss"` se compila afuera de la caja;
- explicaciones de errores de TypeScript para React: la pieza en minúscula (TS2339 con `JSX.IntrinsicElements`), `onClick={f()}` (pasaste lo que la función devuelve), un objeto entero dentro de `{}`, el comentario de HTML en JSX (TS1382) y las props sin tipo (TS7031).

**Fase 3, por dónde va (2026-12-07).** Hechas, con todas sus soluciones probadas con `probar.mjs` y ningún código inicial que ya dé la salida:
- `03-las-avenidas-de-carteles.md` (R03: 8 nodos y el jefe). `useEffect`, temporizadores y limpieza, `useRef`, ganchos propios, «Pensar en React» (la tienda de Lumen), `useReducer` (la Central del tranvía), Context (los hilos de Jexa, `<Ctx value>` de React 19) y rendimiento (`memo`, `useCallback`, `useMemo`, bajar el estado, `key` estable). El jefe es la **Bestia del Parpadeo**, con la insignia «Ojo de la Bestia». Vex recibe las piernas.
- `04-el-nucleo-prisma.md` (R04: 7 nodos y el jefe). Por qué un Núcleo, `set` y `get`, selectores y `useShallow`, acciones asíncronas contra el Puerto, `persist` (`partialize`, borrar lo guardado), tipos y partes con `StateCreator`, `getState` y `subscribe`, y cuándo sí y cuándo no (dónde vive cada dato). El jefe es el **Gemelo de Espejo** (las copias del almacén), con la insignia «Espejo Partido». Vex recibe el Núcleo: una luz propia en el centro del cuerpo.

Lo que se arregló en la caja mientras tanto:
- `Enter` en un campo ahora envía el formulario: el foco se sigue a mano, porque en la caja `focus()` no mueve `activeElement`.
- Los `import` sin extensión solo se resuelven en React (en JS y TS siguen pidiendo `.js`).
- El aviso «An error occurred in the <App>» de React 19 ya no se cuela en la salida.
- Los dibujos cuentan solo las piezas que React de verdad volvió a dibujar (antes, una pieza que solo leía un contexto contaba de más).
- Hay explicación en español para «cambió el orden de los ganchos» y para el selector que devuelve un objeto nuevo (`getSnapshot should be cached`).

- `05-las-antenas-del-borde.md` (R05: 8 nodos y el jefe; N07 y N08, más abajo). Pedir datos desde una pieza (cargando, error, `res.ok`, la carrera y `AbortController`), rutas (`Routes`, `Link`, `NavLink`, la 404, `useNavigate`), parámetros y rutas anidadas (`useParams`, `Outlet`, `useSearchParams`), las acciones de React 19 (`form action`, `useActionState`, `useFormStatus`), límites de error con `use` y `Suspense` (y el troll de la promesa creada al dibujar), y accesibilidad (`button`, `alt`, `htmlFor`, `aria-label`, `role="status"`, mover el foco). El jefe es el enjambre de los **Drones Sin Señal**, con la insignia «Antena del Enjambre». Vex enciende el traje entero (aspecto 5). Gente nueva: **Onda**, la antenista, y **Lucio**, el señor ciego con su perro guía de cristal.

Lo que se sumó a la caja para R05:
- el pedido de estado `foco` (dónde quedó el foco);
- el error que atrapa un límite de error ya no se repite en la salida (lo muestra el límite).

**R05-N07 y R05-N08 (hechos, 2026-12-07, después de la decisión 2 de § 10).** El jefe (`R05-N09`) cuelga ahora de `R05-N08`.
- **N07, el Banco de Ensayos (pruebas):** el alumno escribe las pruebas **como en un proyecto de verdad** (`import { describe, it, expect, vi } from 'vitest'`, `render` y `screen` de `@testing-library/react`, `userEvent`). La función que mide mal (leer el ✗ y arreglar el código), la prueba del caso que faltaba, buscar por rol como el lector de Lucio, el `await` de `userEvent`, las espías con `vi.fn` y, al final, la cabina de R05-N06 cuidada por sus pruebas (`role="status"` y `aria-label` que se habían perdido). La pieza que se prueba va en `#### Archivos`, o en el mismo archivo.
- **N08, la Gran Antena (publicar):** `npm run build` y `dist`, `npm run preview`, `lazy` para una pieza y por página, `base` y `basename` para una carpeta, `.env` y `.env.production` con `VITE_`, `DEV`/`PROD`, nunca claves en el navegador, y el `.htaccess` (cPanel) o `_redirects` (Netlify) para que las rutas anden al recargar (lo del hosting, enlazado a PHP R05-N06).

Lo que se sumó a la caja para N07 y N08:
- **Pruebas:** un paquete aparte (`pruebas-<versión>.js.gz`, unos 60 KB) con Testing Library (la versión ESM, «pure»), `user-event` y un `vitest` propio (`resources/react-caja/vitest.js`): `describe`, `it`/`test`, `beforeEach`/`afterEach`, `vi.fn` y `expect` con los comparadores comunes y los de jest-dom, en español. Se baja solo si el código importa `vitest` o `@testing-library/…`; un archivo que importa `vitest` no se monta: corre las pruebas y escribe ✓/✗ y el resumen. Los errores de Testing Library salen en español y cortos, con lo que sí hay en la página. Con pruebas, la caja simula el foco entero (`document.activeElement` y los eventos de foco), porque corre sin el foco del navegador.
- **`import()`:** la caja espera lo que baja un `React.lazy` antes de tomar el Estado, y mueve el reloj un segundo (lo que tarda React en cambiar el «Cargando…»).
- **`basename`:** la app arranca en su carpeta, y la ruta y los enlaces se muestran completos (`/borde/antenas`).
- **`.env`:** «Archivos» acepta `.env` y `.env.production`; Ejecutar es como la versión publicada (`MODE` `production`, `DEV` `false`) y solo llegan las `VITE_`.


**Propuesta para R06, la Torre del Vidriero (a revisar).** Los dos proyectos de FullCursos (25 y 26) son grandes: cada uno se parte en nodos que **arman el proyecto por capas**, y cada nodo deja algo andando.
- *Las Runas Gemelas* (el juego de memoria que cierra la puerta de la torre):
  - N01, el motor sin pantalla: las cartas, mezclar con el azar como parámetro, sin tocar la original, voltear y comprobar.
  - N02, el reducer con todas las reglas (uniones discriminadas, el fallo a la vista).
  - N03, `useJuego`: el reducer y los dos relojes con su limpieza.
  - N04, la pantalla: cartas accesibles, el aviso derivado, el récord con `persist` de Zustand, `key` para cambiar de nivel y las animaciones con CSS.
- *La Biblioteca del Gremio* (la biblioteca del Vidriero, arriba de todo):
  - N05, el modelo y la API como contrato (en memoria y contra el Puerto: habría que sumarle `/puerto/libros` y `/puerto/prestamos` al Puerto simulado);
  - N06, las rutas y el contexto con `useConsulta`;
  - N07, los formularios de préstamo con acciones.
- **N08, jefe: el Dragón de Neón.**
- Las **pruebas** de cada capa (que FullCursos tiene en los dos proyectos) se suman según lo que se decida para R05-N07.

**Hechos de R06 (2026-12-07), siguiendo esa propuesta:** N01 a N04, *Las Runas Gemelas* completas: el motor sin pantalla (Fisher-Yates con el azar como parámetro, voltear y comprobar), todas las reglas en un reducer (la unión de acciones, la tercera runa, ganar y derivar), los dos relojes en `useJuego` (y el troll del mazo que se mezcla en cada dibujo) y la pantalla (cartas accesibles, el aviso derivado, el récord con `persist`, `key` para el nivel y el brillo con CSS y `prefers-reduced-motion`). Desde N02 el motor va en `runas.ts` y desde N04 el juego en `juego.ts`, en `#### Archivos`: el archivo principal queda solo con la pantalla. Al final, Vex encuentra en el taller **el plano de sí misma**, con una pieza en el pecho marcada *Biblioteca*. Siguen la Biblioteca del Gremio (N05 a N07) y el Dragón de Neón (N08).

Después, *La Biblioteca del Gremio* en tres nodos y el jefe:
- N05, el modelo sin React: tipos, fechas como texto `AAAA-MM-DD`, el «hoy» como parámetro, lo derivado (disponibles, atraso) y el motivo para no prestar.
- N06, la API como contrato (`interface Api`), la simulada (tarda, devuelve copias con `structuredClone`, falla con `ErrorApi` y su código), `ContextoApi`/`useApi`, `useConsulta` (cargando, error o listo, con una clave) y `Mostrar` (children como función).
- N07, buscar con la dirección (`?q=`, sin tildes ni mayúsculas), el 409 de la API, prestar con `useActionState` y `try`/`catch`, el campo accesible (`aria-invalid`, `aria-describedby`, el foco al error) y volver a pedir con una versión en la clave.
- N08, jefe **el Dragón de Neón** (insignia «Escama de Neón»): `crearApiHttp`, la misma API contra la red del Gremio (rutas nuevas del Puerto, `/puerto/biblioteca/…`); sus trucos: el error tomado como datos (`res.ok`), el método cambiado (405), la pantalla con la API de mentira (una línea) y quién tiene el libro. Al final, *Planos de piezas* lo tiene **Reacta, del Archipiélago**; Jexa le teje a Vex la capa larga de neón (aspecto 6) y le dice que lo del pecho está en las islas: lleva a R07.

**Senda S01, el Tablero de Arcadia (hecha, 2026-12-07; `cursos/react/08-senda-tablero-de-arcadia.md`):** sale de «Pensar en React» (R03-N05), porque el jefe usa efectos y `localStorage`. Arcadia (la maquinista de Videojuegos) sube a Prismalia y pide un tres en línea para la entrada de su ciudad, con «volver atrás». N01 el tablero (`map`, la copia, los turnos, la casilla ocupada, `aria-label`); N02 quién gana (las ocho líneas, cortar al ganar, el empate, el turno calculado, la línea que brilla); N03 el historial (guardar cada jugada, volver, jugar desde el pasado, qué cambió en cada jugada, `aria-current`); N04 jefe **el Glitch** (la criatura de Videojuegos; insignia «Campeona del Tablero»): la copia que no es copia, el ganador guardado en un estado, la partida que se pisa al cargar, las casillas `div` y el marcador que cuenta en un efecto. Al final, Arcadia le da a Vex una ficha que abre cualquier máquina de Ciudad Arcadia (un gancho para un cruce futuro).

**Senda S02, el Arcade de Luz (hecha, 2026-12-07; `cursos/react/09-senda-arcade-de-luz.md`):** sale de `persist` (R04-N05). La máquina de reflejos de Tomi: nueve luces que se prenden siguiendo una cinta fija (así la salida es siempre la misma). N01 el reloj (`setInterval` en un efecto, solo vale la luz prendida, la pausa como dependencia, los fallos calculados, `aria-label`); N02 la ronda (el fin calculado, el nivel y el ritmo en la lista, `key` para otra ronda, el teclado con su limpieza, el foco a «Otra ronda»); N03 el récord (un Núcleo con `persist`, solo si es mejor, anotar cuando la ronda termina sola, festejar comparando con el récord de antes, borrar); N04 jefe **el Fundido** (un foco quemado gigante; insignia «Reflejos de Neón»): el reloj trabado, los dos relojes, `push`, la ronda sin `key` y el récord que no se festeja. La máquina termina en la vidriera de la señora Lumen.

**R07, el Muelle de los Espejos (hecho, 2026-12-07; `cursos/react/07-el-muelle-de-los-espejos.md`):** React Native de verdad en la caja (`react-native-web`, con un celular de mentira). Tiene 5 nodos, sin jefe:
- N01, `View` y `Text`: el texto suelto, `Text` adentro de `Text`, `Platform` (el espejo hace de Android: dice `'android'`, D133) y `accessibilityRole`;
- N02, `Pressable` (`onPress`, `disabled`, `accessibilityLabel`) y `TextInput` (`onChangeText`, `keyboardType`, `onSubmitEditing`);
- N03, `StyleSheet` y Flexbox en columna: sin unidades, `flex: 1`, sin herencia, arreglos de estilos y centrar;
- N04, `FlatList` (con `ListEmptyComponent`), la pila de pantallas (abrir y volver) y las favoritas en un Núcleo de Zustand;
- N05, Expo: pasar una pieza de la web, el `Switch`, `App.tsx` con `export default`, Expo Go y el QR, y la carta para las islas.

Al final, una figura celeste de espaldas (Reacta, todavía sin forma decidida) contesta que tiene los planos, y Vex descubre que el hueco de su pecho tiene la forma del espejo.

**Senda S03, el Invernadero de Cristal (hecha, 2026-12-07; `cursos/react/10-senda-invernadero-de-cristal.md`):** en lugar del Correo de Prismalia (para no repetir el Palomar de JavaScript), un mundo propio: el domo de vidrio de **Brizna**, la jardinera de las plantas de vidrio. Sale de las acciones de React 19 (R05-N04). Una app de gestión con sesión contra rutas nuevas del Puerto (`/puerto/invernadero/…`: entrar, salir, yo, plantas, regar y sacar, con 401, 404, 409 y 422 con su campo; usuario *brizna*, clave *semilla*). N01 la puerta (`POST` en JSON, el 401, la sesión en un Núcleo, la ruta protegida con `Navigate`, salir de verdad); N02 las plantas (`<meter>`, la sesión vencida con `salir(aviso)` y `persist`, crear con 201, el 422 en su campo con `aria-invalid`, un solo envío); N03 regar y sacar (`map` con la respuesta, el 409, `DELETE` y `filter`, `useOptimistic` con `startTransition`, actualizar con función); N04 jefe **la Escarcha** (insignia «Jardinera de Cristal»): la puerta entornada, la sesión congelada, la siembra doble, la regada pisada y la orquídea que se esfuma.

**Senda S04, la Estación de los Tranvías de Luz (hecha, 2026-12-07; `cursos/react/11-senda-estacion-de-tranvias.md`):** en lugar de las Fichas de Sila (para no repetir el Archivo de JS y Python), el tablero de salidas de **Carmela**, la jefa de la Estación. Sale de los parámetros de las rutas (R05-N03). Las 18 salidas de la mañana están en `horarios.ts` y en el Puerto (`/puerto/tranvias?linea=&q=&orden=&pagina=`, de a 5; buscar con menos letras tarda más, para que se vea la carrera). N01 el tablero (la tabla de verdad con `caption`, `thead` y `scope`; filtrar y buscar calculando, sin tildes; ordenar sobre una copia con `localeCompare` y `aria-sort`; el `sort` sin copia que desordena el cartel de próxima salida); N02 las páginas (`slice` y `Math.ceil`, los bordes apagados, volver a la 1 en el evento, `aria-current`, el «hasta» de la última); N03 la dirección manda (`useSearchParams`, `setParams` con función, la consulta al Puerto como dependencia, `AbortController` contra la carrera de las letras, la página que dice el Puerto); N04 jefe **el Tranvía Fantasma** (insignia «Boleto de Luz»): el efecto dormido, la dirección que se borra, la página fantasma, los números mudos y la carrera de las letras.

**Senda S05, el Almacén de los Faroles (hecha y a probar, 2026-12-16, D141; `cursos/react/12-senda-almacen-de-los-faroles.md`):** la pidió el docente para cubrir el React del segundo parcial de Programación IV (UTN). Sale de las acciones de React 19 (R05-N04) y son 5 nodos y 26 micro-misiones. **Se diferencia de S03 a propósito:** allá la sesión es una cookie y vive en Zustand; acá es un **JWT** que manda el código y vive en **Context**, sin instalar nada. N01 el pase (las tres láminas, `atob`, `exp` en segundos, la firma que solo revisa el servidor, qué no va adentro; en la explicación, autenticar y autorizar, hash y cifrado, bcrypt); N02 la sesión (`AuthProvider` y `useAuth`, entrar, el error en la puerta, salir sin estado, dónde vive el pase); N03 el pase en cada pedido (`Authorization: Bearer`, `fetchAuth` con `useCallback`, `URLSearchParams`, el 401 que vence, crear con `POST`, CORS con un origen bloqueado); N04 cada puerta, su llave (`AuthLayout` con `<Outlet />`, `soloAdmin`, el menú por rol, `useLocation`, volver adonde ibas, `StrictMode` en la explicación); N05 jefe **el Falsario** (insignia «Sello de Bronce»): la cabecera sin `Bearer`, el orden de los `...`, el 403 que echa, el rol en `localStorage` y la copia que queda al salir. El curso sigue en TypeScript; N02 muestra el mismo `Auth` en `.jsx`, como en la cátedra.

En el Puerto, `/puerto/almacen/…` (entrar, revisar, faroles con filtros, usuarios) con un JWT firmado con HMAC-SHA256 de verdad, que coincide con el de Node, y pases de 15 minutos; los manejadores del Puerto ahora reciben las **cabeceras** (en la caja, en el `.zip` de React y en el de React Native). `http://almacen.prismalia` es el origen que el navegador bloquea por CORS. Usuarios: *herminia*/*farol* (administra) y *fausto*/*mecha*.

Faltan de S05: las 26 escenas (con las hojas de Herminia, Fausto y el Falsario), y el ítem del jefe.

Falta la simulación.

La gente nueva de la historia (Ohm, Flux, Lía, Tomi y Bru, la señora Lumen, Tesela, Chispa, el Espectro del `any` y el Ladrón de Vidrios) está descrita en [historias/react.md](historias/react.md), para las escenas.

## 10. Decisiones (2026-12-07)

La trama de § 7 se decidió en la charla (Prismalia, Vex robot, Jexa, Zus y el Núcleo, Vatio, los prismas y los jefes de § 5), y también la evolución de los personajes de [historias/LINEA-DE-TIEMPO.md](historias/LINEA-DE-TIEMPO.md). Después, el docente respondió las preguntas («lo más pedagógico, escalar y lineal; después de probarlo lo vamos puliendo»):

1. **TypeScript desde el primer `.tsx`, pero de a poco.** La Clase 0 escribe JSX sin anotar ningún tipo: una pieza sin props no necesita tipos. R01 enseña el TypeScript justo **antes** de que las props lo pidan. Cada tipo nuevo aparece recién cuando el código lo usa (`type Props` con las props, `useState<string[]>` con las listas, los eventos con los formularios). Nunca hay dos cosas nuevas en la misma micro-misión.
2. **Zustand en su propia rama (R04)**, pero pegada a donde se usa: va justo después de Context y del rendimiento, y vuelve en R05 (`fetch` con acciones del store) y en los proyectos de R06. No queda como un tema aparte que se olvida.
3. **El puente a React Native tiene los nodos que hagan falta.** Empieza con 4, y si falta un concepto (Flexbox en columna, qué es una pila de pantallas, qué es Expo), se suma su nodo o sus micro-misiones. Nada se da por sabido, aunque se estiren los nodos.
4. **Las Sendas se ordenan en juegos y en apps de gestión:**
   - **juegos:** *El Tablero de Arcadia* (por turnos, con historial y «volver atrás», cruce con Videojuegos) y *El Arcade de Luz* (de reflejos, con el reloj y `useEffect`);
   - **gestión:** *El Correo de Prismalia* (contra el Puerto de Elefa, cruce con PHP) y *Las Fichas de Sila* (tabla con filtros, orden y páginas, cruce con Python).
   - Tailwind, que antes era la Senda de Tesela, queda como una micro-misión en «Estilos». Tesela aparece ahí.
5. **React Native pide el tronco de React entero (R00 a R07).** El puente (R07) es justamente la preparación. Las Sendas no se piden. Se pule después de probarlo.
6. **La gente de Prismalia** (Flux, la señora Lumen, los chicos del Arcade de Luz, Ohm): sí.
7. **El plano del portal grabado en la espalda de Vex:** sí.
8. **La tienda** la atiende la señora Lumen.

### Decisiones de la fase 3 (2026-12-07, a la tarde)

1. **R07 con React Native de verdad:** `react-native-web` adentro de la caja de JavaScript, sin sumarle permisos, con un celular de mentira. Lo pidió el docente: «mis alumnos van a querer verlo en práctica, mejor lo hacés de una». Es la misma pieza que va a usar el curso de React Native (D133, pregunta 1 de REACT-NATIVE.md).
2. **R05-N07, las pruebas:** Testing Library y un `vitest` de mentira (`describe`, `it`, `expect`) en el paquete de la caja. **R05-N08, publicar:** sí.
3. **Las Sendas que faltan no repiten otros cursos:** el Correo de Prismalia y las Fichas de Sila tienen que ser mundos distintos del Palomar (JS) y del Archivo de Sila (JS y Python).

### Cómo queda el camino (lineal)

| Rama | Nodos | Qué se suma en cada paso |
|---|---|---|
| R00 Clase 0 | 1 | una pieza (una función que devuelve JSX), mostrar una variable con `{}`, el `export default` |
| R01 La Aduana | 3 + jefe | tipos básicos e inferencia; `type` para la forma de un objeto, opcionales y uniones de textos; funciones tipadas, `map`/`filter`, desestructurar y `...` (se muestran y se enlazan al Mirador y a la Feria) |
| R02 Los Talleres de Piezas | 10 + jefe | JSX (las reglas); varias piezas y archivos; props con `type Props`; `children`; estado con `useState`; eventos; condiciones; listas con `key`; formularios controlados; estilos (CSS, CSS Modules y Tailwind) |
| R03 a R07 | fase 3 | como en § 5 |
