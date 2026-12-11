# RAMA R04 · El Núcleo Prisma: el estado de toda la ciudad con Zustand

```meta
tipo: tronco
posicion: 4
```

## R04-N01 · Por qué un Núcleo

```meta
tipo: tema
padre: R03-N09
precio: 10
criatura: ogre
temas: react.store
usa: react.estado, react.props, react.context
```

### Crónica

Con piernas nuevas, Vex camina por primera vez hasta el **centro de Prismalia**. Ahí, en una plaza redonda rodeada de torres, flota el **Núcleo Prisma**: un cristal enorme, del tamaño de un tranvía, que late con una luz de todos los colores. De él salen cables de luz hacia cada barrio de la ciudad.

Alrededor del cristal zumba un **dron** chiquito, redondo, de vidrio y latón oscuro, con una sola hélice arriba y un ojo ámbar. Anota todo en una libreta de luz y se pone nervioso cuando alguien se acerca demasiado.

—¡Zus! ¡Soy **Zus**! —dice, sin que nadie le pregunte—. Cuido el Núcleo. Acá se guarda la energía de **toda** la ciudad: un solo lugar, una sola verdad. Los carteles no se pasan la energía de mano en mano, ni cuelgan de los hilos de nadie: cada uno toma del Núcleo **justo lo que necesita**. ¿Entendido? ¿Sí? ¿Anotado?

### Objetivos

- Entender qué problema resuelve un **almacén de estado** (*store*): datos que usan piezas lejanas, sin pasarlos por props ni depender de un contexto que redibuja todo.
- Usar un almacén de **Zustand**: leer un dato con un **selector** y llamar a una **acción**.
- Crear un almacén con `create`: el estado y las acciones que lo cambian.
- Comparar con el contexto mirando los dibujos.

### Antes de empezar

- R03-N05 (levantar el estado) y R03-N07 (Context).
- R03-N08: los dibujos y cuándo se redibuja una pieza.

### Explicación

#### El problema
En una app grande, muchos datos los usan piezas **lejanas** entre sí: el carrito lo muestran el encabezado y la página de pagar; el usuario, el menú y el perfil. Con lo que viste hasta ahora:
- **Props:** el dato pasa de mano en mano por piezas que no lo usan.
- **Contexto:** llega directo, pero cuando cambia **cualquier** parte del valor, se redibujan **todas** las piezas que lo leen, aunque usen otra parte.

#### Un Núcleo: el almacén de Zustand
**Zustand** (en alemán, «estado») es una biblioteca chiquita que guarda el estado **afuera** de las piezas, en un **almacén**. Cualquier pieza, desde cualquier lugar, toma lo que necesita.

```tsx
import { create } from 'zustand';

type Nucleo = {
  energia: number;
  cargar: () => void;
};

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));
```
- `create<Nucleo>()(…)` crea el almacén. (Los dos pares de paréntesis son para que TypeScript entienda bien los tipos: se escribe siempre así.)
- Adentro va una función que recibe `set` y devuelve el **estado inicial** y las **acciones**.
- `set(…)` cambia el estado. Con una función, `set((s) => ({ … }))`, recibe el estado actual, como `setX((x) => …)`.
- `create` devuelve un **gancho**: por eso se llama `useNucleo`.

#### Leer y actuar desde cualquier pieza
```tsx
function Medidor() {
  const energia = useNucleo((s) => s.energia);   // un selector: solo energia
  return <p>{energia}</p>;
}

function Boton() {
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}
```
- No hay proveedor: el almacén ya existe, cualquier pieza lo usa.
- `(s) => s.energia` es un **selector**: dice qué parte del almacén usa la pieza. La pieza se redibuja **solo** cuando cambia **eso**.

#### Lo que cambia y lo que no
| | Contexto | Zustand |
|---|---|---|
| Proveedor | hace falta | no |
| Se redibuja… | toda pieza que lo lee, ante cualquier cambio | solo si cambia lo que eligió su selector |
| Las acciones viven… | donde las escribas | en el almacén, junto al estado |
| Afuera de React | no se puede leer | `useNucleo.getState()` |

Zustand es igual en **React Native**: todo lo que aprendas acá sirve tal cual en el celular.

### Código de ejemplo

```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void; vaciar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
  vaciar: () => set({ energia: 0 }),
}));

function Medidor() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía del Núcleo: {energia}</p>;
}

function Palancas() {
  const cargar = useNucleo((s) => s.cargar);
  const vaciar = useNucleo((s) => s.vaciar);
  return (
    <div>
      <button onClick={cargar}>Cargar</button>
      <button onClick={vaciar}>Vaciar</button>
    </div>
  );
}

export default function App() {
  return (
    <main>
      <Medidor />
      <Palancas />
    </main>
  );
}
```

Tocá **Ejecutar** y las palancas. Mirá los dibujos: `Palancas` se dibuja una sola vez, porque sus acciones no cambian nunca.

### ¿Para qué sirve?

El carrito de una tienda, la sesión del usuario, las preferencias, el estado de un juego (vidas, puntos, nivel), las notificaciones. Todo lo que es de la app entera y lo usan muchas piezas. Zustand es de las bibliotecas más usadas para esto por lo chica y simple que es.

### Errores habituales

**Ogro: copiar el dato del almacén en un estado.** `const [e, setE] = useState(useNucleo((s) => s.energia))` se queda con la primera versión. Leelo directo del almacén.

**Esqueleto: olvidar el `import`.** `import { create } from 'zustand';`.

**Crear el almacén adentro de una pieza.** `create` va **afuera**, arriba del archivo: si no, cada dibujo crea un almacén nuevo y vacío.

### Referencias

- [Zustand: introducción](https://zustand.docs.pmnd.rs/getting-started/introduction) (en inglés).
- [Comparación con otras herramientas](https://zustand.docs.pmnd.rs/getting-started/comparison) (en inglés).

### Micro-misión R04-N01-P1 · El medidor de la plaza

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus
carta: Leer del Núcleo | const energia = useNucleo((s) => s.energia) · el selector elige qué parte · sin proveedor
recompensa: xp 10, oro 10
```

#### Escena
En la plaza hay un medidor viejo que tendría que mostrar la energía del Núcleo. Zus ya preparó el almacén, pero el medidor no lo lee.

#### Gheco sugiere
**Zustand** es una **biblioteca** (código ya hecho que se suma al proyecto) para guardar el estado de toda la app en un solo lugar: el **almacén** (en inglés, *store*), que acá es el Núcleo.
- `create` («crear») arma el almacén con su estado. Los dos pares de paréntesis de `create<Nucleo>()(…)` los pide TypeScript: se escribe siempre así.
- Lo que devuelve, `useNucleo`, es un gancho.

El almacén se usa como un gancho, con un **selector**: una función que recibe todo el almacén y elige qué parte querés:

```tsx
const energia = useNucleo((s) => s.energia);
```

`s` es todo el almacén; el selector devuelve solo `s.energia`.

#### Desafío
Hacé que el medidor lea la energía del Núcleo.

#### Pasos
1. En `Medidor`, cambiá el `___` por `useNucleo((s) => s.energia)`.
2. Tocá **Ejecutar**. Tiene que decir `Energía: 50`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number };

const useNucleo = create<Nucleo>()(() => ({
  energia: 50,
}));

function Medidor() {
  const energia = ___;
  return <p>Energía: {energia}</p>;
}

export default function App() {
  return <Medidor />;
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 50
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number };

const useNucleo = create<Nucleo>()(() => ({
  energia: 50,
}));

function Medidor() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía: {energia}</p>;
}

export default function App() {
  return <Medidor />;
}
```

#### Al superarla
La aguja del medidor salta hasta el cincuenta. Zus lo anota en su libreta, dos veces, por las dudas.

#### Imagen
- Una plaza redonda con un cristal gigante de todos los colores flotando en el centro, y un medidor de latón con la aguja en *50*.
- Zus (dron redondo del tamaño de una pelota, de vidrio y latón oscuro, una hélice arriba, un ojo ámbar) anota en una libreta de luz.
- Vex (androide de vitral celeste y violeta, ya con piernas, chaqueta técnica corta obsidiana con ribetes cian, pelo de fibras de luz violeta, ojos cian) de pie frente al medidor; Gheco sobre el medidor.

### Micro-misión R04-N01-P2 · La palanca de carga

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus
carta: Acciones | cargar: () => set((s) => ({ energia: s.energia + 10 })) · la pieza la toma con un selector · onClick={cargar}
recompensa: xp 10, oro 10
```

#### Escena
Zus le muestra a Vex la **palanca de carga**: cada vez que se baja, el Núcleo suma diez de energía. La palanca está en otra punta de la plaza, lejos del medidor, y no está conectada.

#### Gheco sugiere
Las **acciones** viven en el almacén, junto al estado. Una pieza las toma igual que un dato, con un selector:

```tsx
const cargar = useNucleo((s) => s.cargar);
<button onClick={cargar}>Cargar</button>
```

En el almacén, `set` cambia el estado: `set((s) => ({ energia: s.energia + 10 }))` recibe el estado actual (`s`) y devuelve solo las partes que cambian.

`Palanca` y `Medidor` no se conocen ni comparten madre: los dos hablan con el Núcleo.

#### Desafío
Conectá la palanca con la acción `cargar`.

#### Pasos
1. En `Palanca`, cambiá el `___` por `useNucleo((s) => s.cargar)`.
2. Tocá **Ejecutar**. Después de tres cargas, el medidor tiene que decir `30`.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function Medidor() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía: {energia}</p>;
}

function Palanca() {
  const cargar = ___;
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  return (
    <main>
      <section><Medidor /></section>
      <footer><Palanca /></footer>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 30
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function Medidor() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía: {energia}</p>;
}

function Palanca() {
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  return (
    <main>
      <section><Medidor /></section>
      <footer><Palanca /></footer>
    </main>
  );
}
```

#### Al superarla
Tres veces baja la palanca, y del otro lado de la plaza, el medidor sube solo: diez, veinte, treinta. Ningún cable los une; solo el Núcleo.

#### Imagen
- Una palanca de latón en un extremo de la plaza y el medidor en el otro, con el cristal del Núcleo en el medio latiendo más fuerte.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) baja la palanca.
- Zus (dron redondo de vidrio y latón, una hélice, un ojo ámbar) vuela entre los dos, nervioso; Gheco sobre el medidor.

### Micro-misión R04-N01-P3 · Sin pasar de mano en mano

```meta
lugar: La torre de los Mensajes
personajes: Vex, Gheco, Zus, Flux
carta: Adiós a las props de paso | Torre y Piso no usan la energía · que no la carguen · la pieza que la usa, la toma del Núcleo
recompensa: xp 15, monedas 3
```

#### Escena
Flux armó el cartel de una torre: la energía baja de la torre al piso, del piso al cartel. La torre y el piso no la usan, solo la pasan. Zus mira la escena y se lleva las manos (bueno, las hélices) a la cabeza.

#### Gheco sugiere
Si el `Cartel` toma la energía del Núcleo, `Torre` y `Piso` no tienen que cargarla:

```tsx
function Cartel() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía: {energia}</p>;
}
```

En el tablero, mirá las piezas: `Torre` y `Piso` van a quedar sin props.

#### Desafío
Sacá la prop `energia` de `Torre`, `Piso` y `Cartel`, y hacé que `Cartel` la lea del Núcleo.

#### Pasos
1. En `Cartel`: sacá la prop y leé la energía con `useNucleo((s) => s.energia)`.
2. En `Piso` y `Torre`: sacá la prop `energia` de la firma y del JSX (`<Cartel />`, `<Piso />`).
3. En `App`: borrá la línea que lee la energía y dejá `<Torre />`.
4. Tocá **Ejecutar**. En las piezas, ninguna tiene que tener props.

#### Estado
```
p
componentes
```

#### Código inicial
```tsx
import { create } from 'zustand';

const useNucleo = create<{ energia: number }>()(() => ({ energia: 70 }));

function Cartel({ energia }: { energia: number }) {
  return <p>Energía: {energia}</p>;
}

function Piso({ energia }: { energia: number }) {
  return <div><Cartel energia={energia} /></div>;
}

function Torre({ energia }: { energia: number }) {
  return <section><Piso energia={energia} /></section>;
}

export default function App() {
  const energia = useNucleo((s) => s.energia);
  return <Torre energia={energia} />;
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 70
componentes: App
componentes:   Torre
componentes:     Piso
componentes:       Cartel
```

#### Solución
```tsx
import { create } from 'zustand';

const useNucleo = create<{ energia: number }>()(() => ({ energia: 70 }));

function Cartel() {
  const energia = useNucleo((s) => s.energia);
  return <p>Energía: {energia}</p>;
}

function Piso() {
  return <div><Cartel /></div>;
}

function Torre() {
  return <section><Piso /></section>;
}

export default function App() {
  return <Torre />;
}
```

#### Al superarla
La torre y el piso sueltan el cable de energía que cargaban sin necesidad. El cartel, arriba de todo, se conecta solito al Núcleo. Flux se ríe. —Le saqué un peso de encima a la torre.

#### Imagen
- Una torre de vitral con un cable de luz que antes subía piso por piso, ahora suelto en el piso; arriba, un cartel conectado directo al cristal del Núcleo por un rayo de luz.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) se ríe.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) enrolla el cable; Zus (dron de vidrio y latón, un ojo ámbar) anota; Gheco.

### Micro-misión R04-N01-P4 · Un Núcleo nuevo

```meta
lugar: El taller de Zus
personajes: Vex, Gheco, Zus
carta: create | const useAlgo = create<Tipo>()((set) => ({ dato: 0, accion: () => set(…) })) · afuera de las piezas · devuelve un gancho
recompensa: xp 15, monedas 3
```

#### Escena
Zus tiene un taller debajo de la plaza donde arma núcleos chiquitos para cada barrio. Le pide a Vex que arme uno para el **Arcade de Luz**: con las **fichas** que hay, y una acción para **usar** una.

#### Gheco sugiere
Un almacén se crea con `create`, afuera de las piezas:

```tsx
type Arcade = { fichas: number; usar: () => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 5,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
}));
```

La función recibe `set` y devuelve el estado inicial y las acciones.

#### Desafío
Creá el almacén `useArcade`.

#### Pasos
1. Cambiá el `___` por `create<Arcade>()((set) => ({ … }))` con `fichas: 5` y la acción `usar`, como arriba.
2. Tocá **Ejecutar**. Después de dos usos, tienen que quedar `3` fichas.

#### Eventos
```
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void };

const useArcade = ___;

export default function Maquina() {
  const fichas = useArcade((s) => s.fichas);
  const usar = useArcade((s) => s.usar);
  return (
    <main>
      <p>Fichas: {fichas}</p>
      <button onClick={usar}>Jugar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Fichas: 3
```

#### Solución
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 5,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
}));

export default function Maquina() {
  const fichas = useArcade((s) => s.fichas);
  const usar = useArcade((s) => s.usar);
  return (
    <main>
      <p>Fichas: {fichas}</p>
      <button onClick={usar}>Jugar</button>
    </main>
  );
}
```

#### Al superarla
El núcleo chiquito del Arcade se enciende con cinco puntitos de luz. Al jugar, se apagan dos. Zus lo envuelve en un paño para llevarlo al Arcade. —Frágil. Muy frágil. Anotado.

#### Imagen
- Un taller subterráneo lleno de cristales chicos de colores sobre una mesa de trabajo; uno, recién armado, con cinco puntitos de luz.
- Zus (dron redondo de vidrio y latón, una hélice, un ojo ámbar) envuelve el cristal en un paño.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) con herramientas de luz; Gheco sobre la mesa.

### Micro-misión R04-N01-P5 · El hilo que despertaba a todos

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus, Jexa
carta: Contexto o Núcleo | con contexto, cambia algo y se redibuja todo el que lo lee · con Zustand, solo el que eligió eso
recompensa: xp 15, monedas 4
```

#### Escena
Jexa baja un tentáculo, curiosa. —Yo también llevo la luz a todos. ¿En qué se diferencia tu Núcleo de mis hilos? Zus, ofendido, arma una prueba: dos carteles, uno con el **nombre** de la plaza y otro con la **energía**. Al cargar energía, ¿quién se enciende?

#### Gheco sugiere
Con **contexto**, cualquier cambio del valor redibuja **todas** las piezas que lo leen: el cartel del nombre se redibuja aunque el nombre no cambió.

Con **Zustand**, cada pieza elige su parte con el selector, y solo se redibuja si cambia **esa** parte:

```tsx
const nombre = usePlaza((s) => s.nombre);   // la energía no le importa
```

#### Desafío
Cambiá el contexto por un almacén de Zustand.

#### Pasos
1. Tocá **Ejecutar**: `Nombre` se dibujó 3 veces.
2. Borrá `PlazaContext`, el `useState` y el proveedor.
3. Creá el almacén: `const usePlaza = create<Plaza>()((set) => ({ nombre: 'Plaza del Núcleo', energia: 0, cargar: () => set((s) => ({ energia: s.energia + 10 })) }));`.
4. En cada pieza, cambiá `useContext(PlazaContext)!.algo` por `usePlaza((s) => s.algo)`.
5. En `App`, devolvé las piezas sin proveedor (en un `<main>`), y sacá lo que ya no se usa del `import`.
6. Tocá **Ejecutar**. `Nombre` se tiene que dibujar `1` vez.

#### Eventos
```
click button
click button
```

#### Estado
```
.energia
dibujos Nombre
```

#### Código inicial
```tsx
import { createContext, useContext, useState } from 'react';
import { create } from 'zustand';

type Plaza = { nombre: string; energia: number; cargar: () => void };
const PlazaContext = createContext<Plaza | null>(null);

function Nombre() {
  const nombre = useContext(PlazaContext)!.nombre;
  return <h1>{nombre}</h1>;
}

function Energia() {
  const energia = useContext(PlazaContext)!.energia;
  return <p className="energia">{energia}</p>;
}

function Palanca() {
  const cargar = useContext(PlazaContext)!.cargar;
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  const [energia, setEnergia] = useState(0);
  const cargar = () => setEnergia((e) => e + 10);
  return (
    <PlazaContext value={{ nombre: 'Plaza del Núcleo', energia, cargar }}>
      <Nombre />
      <Energia />
      <Palanca />
    </PlazaContext>
  );
}
```

#### Salida esperada
```
── Estado ──
.energia: 20
dibujos Nombre: 1
```

#### Solución
```tsx
import { create } from 'zustand';

type Plaza = { nombre: string; energia: number; cargar: () => void };

const usePlaza = create<Plaza>()((set) => ({
  nombre: 'Plaza del Núcleo',
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function Nombre() {
  const nombre = usePlaza((s) => s.nombre);
  return <h1>{nombre}</h1>;
}

function Energia() {
  const energia = usePlaza((s) => s.energia);
  return <p className="energia">{energia}</p>;
}

function Palanca() {
  const cargar = usePlaza((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  return (
    <main>
      <Nombre />
      <Energia />
      <Palanca />
    </main>
  );
}
```

#### Al superarla
Al cargar, solo el cartel de la energía se enciende; el del nombre ni parpadea. Jexa mira un rato largo. —Mis hilos llevan la luz a todos. Tu Núcleo se la da a cada uno según lo que pide. Las dos cosas sirven. —Zus anota eso con letra muy grande.

#### Imagen
- La plaza del Núcleo con dos carteles: uno con el nombre de la plaza, quieto, y otro con un número que se enciende.
- Jexa (medusa gigante de luz violeta con borde cian) baja un tentáculo con una lucecita en la punta, pensativa.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) anota con letras enormes; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco miran.

### Micro-misión R04-N01-P6 · El tablero del Arcade

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Lía, Tomi
carta: Un Núcleo para el Arcade | estado + acciones en el almacén · cada pieza toma lo suyo · ninguna prop de paso
recompensa: xp 20, oro 15
```

#### Escena
Zus lleva el núcleo chiquito al Arcade. Lía y Tomi quieren tres cosas: una máquina que **usa** fichas, un mostrador que **compra** más, y un cartel arriba de todo que diga cuántas quedan. Las tres piezas están en lugares distintos del Arcade.

#### Gheco sugiere
Todo lo de las fichas va en el almacén: el dato y las dos acciones.

```tsx
const useArcade = create<Arcade>()((set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
  comprar: (cuantas) => set((s) => ({ fichas: s.fichas + cuantas })),
}));
```

`comprar` recibe cuántas fichas: las acciones pueden tener parámetros. Cada pieza toma solo lo que usa. (En la pantalla, `<header>` es la cabecera y `<aside>`, una columna al costado.)

#### Desafío
Completá el almacén y conectá las tres piezas.

#### Pasos
1. En el almacén, agregá la acción `comprar`, como arriba.
2. En `Cartel`, leé `fichas`.
3. En `Maquina`, tomá `usar`; en `Mostrador`, tomá `comprar`.
4. Tocá **Ejecutar**. Juegan dos veces y compran 5: tienen que quedar `6`.

#### Eventos
```
click button "Jugar"
click button "Jugar"
click button "Comprar 5"
```

#### Estado
```
h1
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = {
  fichas: number;
  usar: () => void;
  comprar: (cuantas: number) => void;
};

const useArcade = create<Arcade>()((set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
}));

function Cartel() {
  const fichas = ___;
  return <h1>Quedan {fichas} fichas</h1>;
}

function Maquina() {
  const usar = ___;
  return <button onClick={usar}>Jugar</button>;
}

function Mostrador() {
  const comprar = ___;
  return <button onClick={() => comprar(5)}>Comprar 5</button>;
}

export default function Arcade() {
  return (
    <main>
      <header><Cartel /></header>
      <section><Maquina /></section>
      <aside><Mostrador /></aside>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: Quedan 6 fichas
```

#### Solución
```tsx
import { create } from 'zustand';

type Arcade = {
  fichas: number;
  usar: () => void;
  comprar: (cuantas: number) => void;
};

const useArcade = create<Arcade>()((set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
  comprar: (cuantas) => set((s) => ({ fichas: s.fichas + cuantas })),
}));

function Cartel() {
  const fichas = useArcade((s) => s.fichas);
  return <h1>Quedan {fichas} fichas</h1>;
}

function Maquina() {
  const usar = useArcade((s) => s.usar);
  return <button onClick={usar}>Jugar</button>;
}

function Mostrador() {
  const comprar = useArcade((s) => s.comprar);
  return <button onClick={() => comprar(5)}>Comprar 5</button>;
}

export default function Arcade() {
  return (
    <main>
      <header><Cartel /></header>
      <section><Maquina /></section>
      <aside><Mostrador /></aside>
    </main>
  );
}
```

#### Al superarla
El cartel de arriba del Arcade baja de tres a uno, y sube de golpe a seis cuando Tomi compra. Lía corre a la máquina más grande. Zus revolotea entre las piezas, satisfecho: una sola verdad.

#### Imagen
- El Arcade de Luz con pantallas de colores; arriba, un cartel grande que dice *Quedan 6 fichas*; en el centro, el núcleo chiquito latiendo sobre un pedestal.
- Lía (12 años, campera cerrada violeta, trenza) corre a una máquina; Tomi (11, buzo celeste con capucha, auriculares) en el mostrador con fichas en la mano.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) revolotea; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco miran.

## R04-N02 · set y get: cómo se cambia el Núcleo

```meta
tipo: tema
padre: R04-N01
precio: 10
criatura: ogre
temas: react.store
usa: react.estado, cal.tipos
```

### Crónica

Zus lleva a Vex a la **sala de control** del Núcleo: una cúpula de vidrio con un tablero lleno de perillas. Cada perilla es una **acción**, y cada una cambia algo del Núcleo. —Reglas —dice Zus, contando con la hélice—. Uno: se cambia solo lo que se pide, lo demás queda. Dos: nunca, **nunca**, se raya el cristal; se hace uno nuevo. Tres: antes de cambiar, se **mira** lo que hay.

### Objetivos

- Saber que `set({ … })` **mezcla**: cambia solo las claves que le pasás y deja las demás.
- Usar `set((s) => …)` cuando el valor nuevo depende del anterior.
- Leer el estado actual adentro de una acción con `get()`.
- Escribir acciones con parámetros y con reglas.
- Reconocer al **ogro** que cambia el estado del almacén en vez de hacer una copia.

### Antes de empezar

- R04-N01.
- R02-N11 (los trucos del Ladrón: copiar, no cambiar) y R03-N06 (las reglas en el reductor).

### Explicación

#### `set` mezcla
```tsx
const useNucleo = create<Nucleo>()((set) => ({
  nombre: 'Núcleo Prisma',
  energia: 0,
  vaciar: () => set({ energia: 0 }),   // nombre queda igual
}));
```
A diferencia de `useState` con un objeto, `set` no reemplaza todo: **mezcla** lo que le pasás con lo que había (solo en el primer nivel).

#### `set` con una función
```tsx
cargar: () => set((s) => ({ energia: s.energia + 10 })),
```
Si el valor nuevo depende del anterior, pasale una función: recibe el estado actual y devuelve lo que cambia.

#### `get`: mirar antes de cambiar
```tsx
const useNucleo = create<Nucleo>()((set, get) => ({
  energia: 30,
  gastar: (cuanto) => {
    if (get().energia < cuanto) return;          // la regla
    set({ energia: get().energia - cuanto });
  },
}));
```
La función de `create` también recibe `get`, que devuelve el estado **actual**. Sirve para las reglas y para acciones que usan otras partes del almacén.

#### Nunca cambiar, siempre copiar
```tsx
agregar: (c) => set((s) => { s.carteles.push(c); return s; }),        // ✗ el mismo arreglo
agregar: (c) => set((s) => ({ carteles: [...s.carteles, c] })),       // ✓ uno nuevo
```
Zustand compara el valor viejo con el nuevo, como React: si es **el mismo** arreglo, no avisa a nadie.

### Código de ejemplo

```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = {
  carteles: Cartel[];
  energia: number;
  agregar: (texto: string) => void;
  encender: (id: number) => void;
};

const useBarrio = create<Barrio>()((set, get) => ({
  carteles: [],
  energia: 20,
  agregar: (texto) =>
    set((s) => ({ carteles: [...s.carteles, { id: s.carteles.length + 1, texto, encendido: false }] })),
  encender: (id) => {
    if (get().energia < 10) return;
    set((s) => ({
      energia: s.energia - 10,
      carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)),
    }));
  },
}));

export default function App() {
  const { carteles, energia, agregar, encender } = useBarrio();
  return (
    <main>
      <p>Energía: {energia}</p>
      <button onClick={() => agregar('Nuevo cartel')}>Agregar</button>
      <ul>
        {carteles.map((c) => (
          <li key={c.id}>{c.texto} {c.encendido ? '(encendido)' : <button onClick={() => encender(c.id)}>Encender</button>}</li>
        ))}
      </ul>
    </main>
  );
}
```

`useBarrio()` sin selector toma **todo** el almacén: anda, pero la pieza se redibuja ante cualquier cambio. En el próximo nodo vas a ver cuándo conviene y cuándo no.

### ¿Para qué sirve?

Las reglas de una app (no gastar lo que no tenés, no agregar dos veces lo mismo, no pasar del máximo) quedan en las acciones del almacén, en un solo lugar, igual que en un reductor. Las piezas solo piden.

### Errores habituales

**Ogro: cambiar el estado del almacén.** `s.lista.push(x)` o `s.cartel.texto = 'x'`: nadie se entera. Copiá con `...`.

**Esperar que `set` mezcle en profundidad.** `set({ config: { color: 'rojo' } })` reemplaza **todo** `config`. Para cambiar una parte de adentro: `set((s) => ({ config: { ...s.config, color: 'rojo' } }))`.

**Olvidar `get` en la firma.** `(set) => …` y después `get()`: `get` no existe. Es `(set, get) => …`.

### Referencias

- [Actualizar el estado](https://zustand.docs.pmnd.rs/guides/updating-state) (en inglés).
- [Inmutabilidad y mezcla](https://zustand.docs.pmnd.rs/guides/immutable-state-and-merging) (en inglés).

### Micro-misión R04-N02-P1 · La perilla de vaciar

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus
carta: set mezcla | set({ energia: 0 }) cambia solo energia · lo demás queda como estaba
recompensa: xp 10, oro 10
```

#### Escena
La perilla de **vaciar** está desconectada. Zus tiene miedo de que, al vaciar la energía, se borre también el **nombre** del Núcleo.

#### Gheco sugiere
`set` **mezcla**: cambia solo las claves que le pasás.

```tsx
vaciar: () => set({ energia: 0 }),
```

`nombre` queda igual.

#### Desafío
Escribí la acción `vaciar`.

#### Pasos
1. En el almacén, cambiá el `___` por `() => set({ energia: 0 })`.
2. Tocá **Ejecutar**. Después de cargar y vaciar, tiene que decir `Núcleo Prisma: 0`.

#### Eventos
```
click button "Cargar"
click button "Vaciar"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { nombre: string; energia: number; cargar: () => void; vaciar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  nombre: 'Núcleo Prisma',
  energia: 40,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
  vaciar: ___,
}));

export default function Sala() {
  const nombre = useNucleo((s) => s.nombre);
  const energia = useNucleo((s) => s.energia);
  const cargar = useNucleo((s) => s.cargar);
  const vaciar = useNucleo((s) => s.vaciar);
  return (
    <main>
      <p>{nombre}: {energia}</p>
      <button onClick={cargar}>Cargar</button>
      <button onClick={vaciar}>Vaciar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Núcleo Prisma: 0
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { nombre: string; energia: number; cargar: () => void; vaciar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  nombre: 'Núcleo Prisma',
  energia: 40,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
  vaciar: () => set({ energia: 0 }),
}));

export default function Sala() {
  const nombre = useNucleo((s) => s.nombre);
  const energia = useNucleo((s) => s.energia);
  const cargar = useNucleo((s) => s.cargar);
  const vaciar = useNucleo((s) => s.vaciar);
  return (
    <main>
      <p>{nombre}: {energia}</p>
      <button onClick={cargar}>Cargar</button>
      <button onClick={vaciar}>Vaciar</button>
    </main>
  );
}
```

#### Al superarla
La energía baja a cero; el nombre, grabado en el cristal, sigue ahí. Zus respira aliviado (o lo que sea que hace un dron cuando respira).

#### Imagen
- Una cúpula de vidrio con un tablero de perillas de luz; una perilla grande marcada *Vaciar* recién conectada.
- Zus (dron redondo de vidrio y latón, una hélice, un ojo ámbar) suspira con la hélice más lenta.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) gira la perilla; Gheco sobre el tablero.

### Micro-misión R04-N02-P2 · Mirar antes de gastar

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus
carta: get | create((set, get) => …) · get() devuelve el estado actual · if (get().energia < cuanto) return
recompensa: xp 10, oro 10
```

#### Escena
Regla número tres de Zus: antes de gastar energía, **mirar** si alcanza. La perilla de gastar no mira nada, y el Núcleo ya quedó en números negativos dos veces esta semana.

#### Gheco sugiere
La función de `create` recibe también `get` («obtener»), que devuelve el estado **actual**:

```tsx
create<Nucleo>()((set, get) => ({
  gastar: (cuanto) => {
    if (get().energia < cuanto) return;
    set({ energia: get().energia - cuanto });
  },
}))
```

#### Desafío
Agregale a `gastar` la regla: si no alcanza, no gasta.

#### Pasos
1. Cambiá `(set) =>` por `(set, get) =>`.
2. En `gastar`, agregá primero `if (get().energia < cuanto) return;`.
3. Tocá **Ejecutar**. Hay 30 y se intenta gastar 20 dos veces: la segunda no alcanza. Tienen que quedar `10`.

#### Eventos
```
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; gastar: (cuanto: number) => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 30,
  gastar: (cuanto) => {
    set((s) => ({ energia: s.energia - cuanto }));
  },
}));

export default function Sala() {
  const energia = useNucleo((s) => s.energia);
  const gastar = useNucleo((s) => s.gastar);
  return (
    <main>
      <p>Energía: {energia}</p>
      <button onClick={() => gastar(20)}>Encender la torre (20)</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 10
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; gastar: (cuanto: number) => void };

const useNucleo = create<Nucleo>()((set, get) => ({
  energia: 30,
  gastar: (cuanto) => {
    if (get().energia < cuanto) return;
    set((s) => ({ energia: s.energia - cuanto }));
  },
}));

export default function Sala() {
  const energia = useNucleo((s) => s.energia);
  const gastar = useNucleo((s) => s.gastar);
  return (
    <main>
      <p>Energía: {energia}</p>
      <button onClick={() => gastar(20)}>Encender la torre (20)</button>
    </main>
  );
}
```

#### Al superarla
La primera vez, la torre se enciende. La segunda, la perilla hace *tic* y no pasa nada: no alcanza. El Núcleo queda en diez, positivo. Zus anota la regla en mayúsculas.

#### Imagen
- Una torre encendida a lo lejos por la ventana de la cúpula; en el tablero, un medidor en *10* y una perilla que se resiste.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) escribe en mayúsculas en su libreta de luz.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) con la mano en la perilla; Gheco.

### Micro-misión R04-N02-P3 · El ogro del cristal rayado

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus
criatura: ogre
carta: Copiar, no rayar | s.lista.push(x) devuelve el mismo arreglo · nadie se entera · set((s) => ({ lista: [...s.lista, x] }))
recompensa: xp 15, monedas 3
```

#### Escena
Un **ogro** se metió en la sala de control y raya el cristal: en vez de hacer una lista nueva de carteles, escribe arriba de la vieja. El tablero no se entera y la lista nueva no aparece.

#### Gheco sugiere
`s.carteles.push(c)` cambia el arreglo **viejo**. Zustand compara, ve el mismo arreglo, y no avisa a ninguna pieza.

```tsx
agregar: (texto) => set((s) => ({ carteles: [...s.carteles, texto] })),   // ✓ uno nuevo
```

#### Desafío
Hacé que `agregar` devuelva una lista nueva.

#### Pasos
1. Tocá **Ejecutar**: el cartel nuevo no aparece.
2. Cambiá la acción `agregar` por la de arriba.
3. Tocá **Ejecutar**. Tienen que verse *Torre* y *Puente*.

#### Eventos
```
click button
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Barrio = { carteles: string[]; agregar: (texto: string) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: ['Torre'],
  agregar: (texto) =>
    set((s) => {
      s.carteles.push(texto);
      return s;
    }),
}));

export default function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const agregar = useBarrio((s) => s.agregar);
  return (
    <main>
      <button onClick={() => agregar('Puente')}>Agregar Puente</button>
      <ul>{carteles.map((c) => <li key={c}>{c}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Torre
li: Puente
```

#### Solución
```tsx
import { create } from 'zustand';

type Barrio = { carteles: string[]; agregar: (texto: string) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: ['Torre'],
  agregar: (texto) => set((s) => ({ carteles: [...s.carteles, texto] })),
}));

export default function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const agregar = useBarrio((s) => s.agregar);
  return (
    <main>
      <button onClick={() => agregar('Puente')}>Agregar Puente</button>
      <ul>{carteles.map((c) => <li key={c}>{c}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
Un cristal nuevo, limpio, reemplaza al rayado, y el *Puente* aparece en la lista. El ogro se queda con su punzón en la mano, sin nada que rayar.

#### Imagen
- Un cristal rayado tirado a un costado y uno nuevo, limpio, brillando en el tablero con dos nombres: *Torre* y *Puente*.
- Un ogro de vidrio rajado con un punzón en la mano, frustrado.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) coloca el cristal nuevo; Zus y Gheco miran.

### Micro-misión R04-N02-P4 · Encender un cartel de la lista

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus, Flux
carta: Cambiar uno de la lista | set((s) => ({ carteles: s.carteles.map((c) => c.id === id ? { ...c, encendido: true } : c) }))
recompensa: xp 15, monedas 3
```

#### Escena
Flux llega con su lista de carteles apagados del barrio. Quiere una perilla para **encender** uno por su número, sin tocar los demás.

#### Gheco sugiere
Para cambiar **uno** de una lista: `map` que copia ese y deja los otros como están (lo mismo que en el Ladrón de Vidrios):

```tsx
encender: (id) =>
  set((s) => ({
    carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)),
  })),
```

#### Desafío
Escribí la acción `encender`.

#### Pasos
1. Cambiá el `___` del almacén por la acción de arriba.
2. Tocá **Ejecutar**. Al encender el cartel 2, tiene que quedar *Puente* encendido y los otros apagados.

#### Eventos
```
click li:nth-child(2) button
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: ___,
}));

export default function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <ul>
      {carteles.map((c) => (
        <li key={c.id}>
          {c.texto}: {c.encendido ? 'encendido' : 'apagado'} <button onClick={() => encender(c.id)}>Encender</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Torre: apagado Encender
li: Puente: encendido Encender
li: Plaza: apagado Encender
```

#### Solución
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: (id) =>
    set((s) => ({
      carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)),
    })),
}));

export default function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <ul>
      {carteles.map((c) => (
        <li key={c.id}>
          {c.texto}: {c.encendido ? 'encendido' : 'apagado'} <button onClick={() => encender(c.id)}>Encender</button>
        </li>
      ))}
    </ul>
  );
}
```

#### Al superarla
Por la ventana de la cúpula se ve el puente encenderse en el barrio, solito, mientras la torre y la plaza siguen a oscuras. Flux tacha el *2* de su lista.

#### Imagen
- Por la ventana de la cúpula, un puente de vitral encendido entre una torre y una plaza apagadas.
- Flux (muchacho flaco, mono oscuro cerrado con ribetes de neón naranja, visor en la frente) tacha un número en su lista.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) gira la perilla *2*; Zus y Gheco.

### Micro-misión R04-N02-P5 · La configuración del Núcleo

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus
carta: Mezcla de un nivel | set({ config: { color } }) borra el resto de config · set((s) => ({ config: { ...s.config, color } }))
recompensa: xp 15, monedas 4
```

#### Escena
El Núcleo tiene una **configuración**: color y brillo. Zus cambia el color a violeta… y el brillo **desaparece**. Se le eriza la hélice.

#### Gheco sugiere
`set` mezcla solo en el **primer nivel**. `set({ config: { color } })` reemplaza **todo** `config`, y el brillo se pierde.

Para cambiar una parte de adentro, copiá el resto:

```tsx
pintar: (color) => set((s) => ({ config: { ...s.config, color } })),
```

#### Desafío
Arreglá `pintar` para que no borre el brillo.

#### Pasos
1. Tocá **Ejecutar**: el brillo desaparece.
2. Cambiá la acción `pintar` por la de arriba.
3. Tocá **Ejecutar**. Tiene que decir `violeta, brillo 8`.

#### Eventos
```
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Config = { color: string; brillo?: number };
type Nucleo = { config: Config; pintar: (color: string) => void };

const useNucleo = create<Nucleo>()((set) => ({
  config: { color: 'cian', brillo: 8 },
  pintar: (color) => set({ config: { color } }),
}));

export default function Sala() {
  const config = useNucleo((s) => s.config);
  const pintar = useNucleo((s) => s.pintar);
  return (
    <main>
      <p>{config.color}, brillo {config.brillo ?? 'perdido'}</p>
      <button onClick={() => pintar('violeta')}>Violeta</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: violeta, brillo 8
```

#### Solución
```tsx
import { create } from 'zustand';

type Config = { color: string; brillo?: number };
type Nucleo = { config: Config; pintar: (color: string) => void };

const useNucleo = create<Nucleo>()((set) => ({
  config: { color: 'cian', brillo: 8 },
  pintar: (color) => set((s) => ({ config: { ...s.config, color } })),
}));

export default function Sala() {
  const config = useNucleo((s) => s.config);
  const pintar = useNucleo((s) => s.pintar);
  return (
    <main>
      <p>{config.color}, brillo {config.brillo ?? 'perdido'}</p>
      <button onClick={() => pintar('violeta')}>Violeta</button>
    </main>
  );
}
```

#### Al superarla
El Núcleo se tiñe de violeta y sigue brillando a ocho. La hélice de Zus vuelve a su lugar. —Mezcla de un nivel. Anotado. Subrayado. Dos veces.

#### Imagen
- El cristal del Núcleo teñido de violeta, brillando fuerte en el centro de la plaza.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con la hélice todavía un poco despeinada, subrayando en su libreta.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) en el tablero; Gheco con antiparras violetas.

### Micro-misión R04-N02-P6 · El tablero del barrio

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus, Flux
carta: Acciones con reglas | get() para mirar · set con copia · cada regla en su acción · la pieza solo pide
recompensa: xp 20, oro 15
```

#### Escena
Para terminar la sala de control, Zus le pide a Vex el **tablero del barrio** completo: encender un cartel **gasta** 10 de energía, y si no alcanza, no se enciende.

#### Gheco sugiere
La acción `encender` tiene que hacer dos cosas a la vez: gastar la energía y marcar el cartel. Con su regla:

```tsx
encender: (id) => {
  if (get().energia < 10) return;
  set((s) => ({
    energia: s.energia - 10,
    carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)),
  }));
},
```

Un solo `set` puede cambiar varias claves.

#### Desafío
Escribí la acción `encender` con su regla.

#### Pasos
1. Cambiá `(set) =>` por `(set, get) =>`.
2. Escribí la acción `encender` de arriba en el lugar del `___`.
3. Tocá **Ejecutar**. Hay 20 de energía y se intentan encender los tres carteles: se encienden dos, y queda `0`.

#### Eventos
```
click li:nth-child(1) button
click li:nth-child(2) button
click li:nth-child(3) button
```

#### Estado
```
p
li
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { energia: number; carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set) => ({
  energia: 20,
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: ___,
}));

export default function Tablero() {
  const energia = useBarrio((s) => s.energia);
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <main>
      <p>Energía: {energia}</p>
      <ul>
        {carteles.map((c) => (
          <li key={c.id}>{c.texto}: {c.encendido ? 'sí' : 'no'} <button onClick={() => encender(c.id)}>Encender</button></li>
        ))}
      </ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Energía: 0
li: Torre: sí Encender
li: Puente: sí Encender
li: Plaza: no Encender
```

#### Solución
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { energia: number; carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set, get) => ({
  energia: 20,
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: (id) => {
    if (get().energia < 10) return;
    set((s) => ({
      energia: s.energia - 10,
      carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)),
    }));
  },
}));

export default function Tablero() {
  const energia = useBarrio((s) => s.energia);
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <main>
      <p>Energía: {energia}</p>
      <ul>
        {carteles.map((c) => (
          <li key={c.id}>{c.texto}: {c.encendido ? 'sí' : 'no'} <button onClick={() => encender(c.id)}>Encender</button></li>
        ))}
      </ul>
    </main>
  );
}
```

#### Al superarla
La torre y el puente se encienden; la plaza espera, porque la energía se terminó. Flux anota: *mañana, la plaza*. Zus mira el tablero terminado y, por primera vez desde que la conoce, no anota nada: no hace falta.

#### Imagen
- El tablero de la sala de control con tres perillas: dos encendidas, una apagada, y un medidor de energía en cero.
- Por la ventana, una torre y un puente iluminados y una plaza a oscuras.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con la libreta cerrada; Flux anota; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

## R04-N03 · Selectores: tomar solo lo que se usa

```meta
tipo: tema
padre: R04-N02
precio: 10
criatura: troll
temas: react.store, react.rendimiento
usa: react.estado
```

### Crónica

Desde la cúpula de control se ve toda la ciudad. Y Vex nota algo raro: cada vez que el Núcleo cambia **cualquier** cosa, algunos carteles se encienden aunque no tengan nada que ver. Un cartel que muestra el nombre del barrio se enciende cuando cambia la energía; uno que muestra la energía, cuando cambia el color.

—Son los **glotones** —gruñe Zus—. Carteles que en vez de pedir lo suyo, se llevan **todo** el Núcleo. Y después, claro, cualquier cosa los despierta.

### Objetivos

- Entender que una pieza se redibuja cuando cambia **lo que devuelve su selector**.
- Evitar `useAlmacen()` sin selector cuando la pieza usa solo una parte.
- Calcular un dato **en el selector** (cuántos hay encendidos).
- Tomar varios datos a la vez con `useShallow`, y reconocer al **troll** del selector que devuelve un objeto nuevo.

### Antes de empezar

- R04-N01 y R04-N02.
- R03-N08: los dibujos y `memo`.

### Explicación

#### Cuándo se redibuja una pieza con Zustand
Cada vez que el almacén cambia, Zustand corre el **selector** de cada pieza y compara el resultado con el anterior. Si es **igual** (`===`), la pieza no se redibuja.

```tsx
const nombre = useBarrio((s) => s.nombre);   // solo si cambia el nombre
const todo = useBarrio();                     // ante CUALQUIER cambio
```

#### Calcular en el selector
```tsx
const encendidos = useBarrio((s) => s.carteles.filter((c) => c.encendido).length);
```
El selector devuelve un **número**. Si apagás y prendés otro cartel y la cuenta da lo mismo, la pieza ni se entera.

#### Varios datos: uno por selector, o `useShallow`
```tsx
const nombre = useBarrio((s) => s.nombre);
const energia = useBarrio((s) => s.energia);
```
Con un selector por dato, está siempre bien. Si querés tomar varios juntos en un objeto:

```tsx
const { nombre, energia } = useBarrio((s) => ({ nombre: s.nombre, energia: s.energia }));   // ✗
```
el selector devuelve un **objeto nuevo** cada vez: para `===`, siempre distinto. La pieza se redibuja sin fin (el **troll** del selector). Con `useShallow`, Zustand compara **lo de adentro**:

```tsx
import { useShallow } from 'zustand/react/shallow';

const { nombre, energia } = useBarrio(useShallow((s) => ({ nombre: s.nombre, energia: s.energia })));   // ✓
```

### Código de ejemplo

```tsx
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

type Barrio = { nombre: string; energia: number; color: string; cargar: () => void; pintar: () => void };

const useBarrio = create<Barrio>()((set) => ({
  nombre: 'Avenidas',
  energia: 0,
  color: 'cian',
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
  pintar: () => set((s) => ({ color: s.color === 'cian' ? 'violeta' : 'cian' })),
}));

function Nombre() {
  const nombre = useBarrio((s) => s.nombre);
  return <h1>{nombre}</h1>;
}

function Estado() {
  const { energia, color } = useBarrio(useShallow((s) => ({ energia: s.energia, color: s.color })));
  return <p>{energia} de energía, color {color}</p>;
}

function Perillas() {
  const cargar = useBarrio((s) => s.cargar);
  const pintar = useBarrio((s) => s.pintar);
  return (
    <div>
      <button onClick={cargar}>Cargar</button>
      <button onClick={pintar}>Pintar</button>
    </div>
  );
}

export default function App() {
  return <main><Nombre /><Estado /><Perillas /></main>;
}
```

Tocá las perillas y mirá los dibujos: `Nombre` y `Perillas` se dibujan una vez sola.

### ¿Para qué sirve?

En una app con un almacén grande (el carrito, el usuario, las preferencias, el juego entero), los selectores hacen que cada pieza se redibuje solo cuando cambia lo suyo. Es la ventaja principal de Zustand sobre el contexto, y no cuesta nada: es elegir bien qué se toma.

### Errores habituales

**Troll: un selector que devuelve un objeto o una lista nuevos.** `(s) => ({ a: s.a })` o `(s) => s.lista.filter(…)` dan algo nuevo cada vez: la pieza se redibuja sin fin. Tomá un dato por selector, usá `useShallow`, o devolvé un número o un texto.

**El glotón: `useAlmacen()` sin selector.** Anda, pero la pieza se redibuja ante cualquier cambio. Está bien en piezas chicas que usan casi todo.

### Referencias

- [Prevenir dibujos de más con useShallow](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow) (en inglés).

### Micro-misión R04-N03-P1 · El cartel glotón

```meta
lugar: La cúpula de control
personajes: Vex, Gheco, Zus
carta: El glotón | useBarrio() toma todo · se redibuja ante cualquier cambio · useBarrio((s) => s.nombre) toma solo lo suyo
recompensa: xp 10, oro 10
```

#### Escena
El cartel del nombre del barrio es un glotón: se lleva **todo** el Núcleo y se enciende cada vez que cambia la energía, aunque solo muestra el nombre.

#### Gheco sugiere
`useBarrio()` sin selector devuelve todo el almacén, y la pieza se redibuja ante **cualquier** cambio. Con un selector, solo si cambia lo que devuelve:

```tsx
const nombre = useBarrio((s) => s.nombre);
```

#### Desafío
Hacé que el cartel tome solo el nombre.

#### Pasos
1. Tocá **Ejecutar**: `Nombre` se dibujó 3 veces.
2. En `Nombre`, cambiá `const { nombre } = useBarrio();` por `const nombre = useBarrio((s) => s.nombre);`.
3. Tocá **Ejecutar**. `Nombre` se tiene que dibujar `1` vez.

#### Eventos
```
click button
click button
```

#### Estado
```
dibujos Nombre
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Barrio = { nombre: string; energia: number; cargar: () => void };

const useBarrio = create<Barrio>()((set) => ({
  nombre: 'Avenidas',
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function Nombre() {
  const { nombre } = useBarrio();
  return <h1>{nombre}</h1>;
}

function Palanca() {
  const cargar = useBarrio((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  return <main><Nombre /><Palanca /></main>;
}
```

#### Salida esperada
```
── Estado ──
dibujos Nombre: 1
```

#### Solución
```tsx
import { create } from 'zustand';

type Barrio = { nombre: string; energia: number; cargar: () => void };

const useBarrio = create<Barrio>()((set) => ({
  nombre: 'Avenidas',
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function Nombre() {
  const nombre = useBarrio((s) => s.nombre);
  return <h1>{nombre}</h1>;
}

function Palanca() {
  const cargar = useBarrio((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}

export default function App() {
  return <main><Nombre /><Palanca /></main>;
}
```

#### Al superarla
El cartel del nombre se queda quieto aunque el Núcleo cargue y cargue. Zus le saca la etiqueta de *glotón* y le pone una nueva: *educado*.

#### Imagen
- Un cartel de neón con el nombre *Avenidas* quieto, con una etiqueta nueva colgando que dice *educado*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) pegando la etiqueta con su hélice.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) en la palanca; Gheco.

### Micro-misión R04-N03-P2 · Contar en el selector

```meta
lugar: La cúpula de control
personajes: Vex, Gheco, Zus
carta: Calcular en el selector | useBarrio((s) => s.carteles.filter((c) => c.on).length) · devuelve un número · se redibuja solo si cambia la cuenta
recompensa: xp 10, oro 10
```

#### Escena
Zus quiere un contador en la cúpula: **cuántos carteles hay encendidos**. No hace falta guardarlo en el Núcleo: se puede contar.

#### Gheco sugiere
El selector puede **calcular**, siempre que devuelva un valor simple (un número, un texto):

```tsx
const encendidos = useBarrio((s) => s.carteles.filter((c) => c.encendido).length);
```

#### Desafío
Calculá la cantidad de encendidos en el selector.

#### Pasos
1. En `Contador`, cambiá el `___` por el selector de arriba.
2. Tocá **Ejecutar**. Después de encender dos, tiene que decir `2 encendidos`.

#### Eventos
```
click li:nth-child(1) button
click li:nth-child(3) button
```

#### Estado
```
.contador
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: (id) =>
    set((s) => ({ carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)) })),
}));

function Contador() {
  const encendidos = ___;
  return <p className="contador">{encendidos} encendidos</p>;
}

function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <ul>
      {carteles.map((c) => <li key={c.id}>{c.texto} <button onClick={() => encender(c.id)}>Encender</button></li>)}
    </ul>
  );
}

export default function App() {
  return <main><Contador /><Lista /></main>;
}
```

#### Salida esperada
```
── Estado ──
.contador: 2 encendidos
```

#### Solución
```tsx
import { create } from 'zustand';

type Cartel = { id: number; texto: string; encendido: boolean };
type Barrio = { carteles: Cartel[]; encender: (id: number) => void };

const useBarrio = create<Barrio>()((set) => ({
  carteles: [
    { id: 1, texto: 'Torre', encendido: false },
    { id: 2, texto: 'Puente', encendido: false },
    { id: 3, texto: 'Plaza', encendido: false },
  ],
  encender: (id) =>
    set((s) => ({ carteles: s.carteles.map((c) => (c.id === id ? { ...c, encendido: true } : c)) })),
}));

function Contador() {
  const encendidos = useBarrio((s) => s.carteles.filter((c) => c.encendido).length);
  return <p className="contador">{encendidos} encendidos</p>;
}

function Lista() {
  const carteles = useBarrio((s) => s.carteles);
  const encender = useBarrio((s) => s.encender);
  return (
    <ul>
      {carteles.map((c) => <li key={c.id}>{c.texto} <button onClick={() => encender(c.id)}>Encender</button></li>)}
    </ul>
  );
}

export default function App() {
  return <main><Contador /><Lista /></main>;
}
```

#### Al superarla
El contador marca dos, justo cuando la torre y la plaza se encienden. Zus no tuvo que anotar nada en el Núcleo: el número se cuenta solo.

#### Imagen
- Un contador de neón con el número *2* en la cúpula; por la ventana, una torre y una plaza encendidas y un puente apagado.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) con la libreta cerrada, sorprendido.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) señala el contador; Gheco.

### Micro-misión R04-N03-P3 · El troll del objeto nuevo

```meta
lugar: La cúpula de control
personajes: Vex, Gheco, Zus
criatura: troll
carta: Un dato por selector | (s) => ({ a: s.a, b: s.b }) es un objeto nuevo cada vez · se redibuja sin fin · un selector para cada uno
recompensa: xp 15, monedas 3
```

#### Escena
Un **troll** reescribió el cartel de estado para que tome dos datos juntos, en un objeto. Apenas se enciende, empieza a redibujarse sin parar, hasta que React lo corta.

#### Gheco sugiere
`(s) => ({ energia: s.energia, color: s.color })` crea un **objeto nuevo** en cada llamada. Zustand compara con `===`, siempre da distinto, y la pieza se redibuja sin fin.

La forma más simple: **un selector para cada dato**.

```tsx
const energia = useBarrio((s) => s.energia);
const color = useBarrio((s) => s.color);
```

#### Desafío
Separá el selector en dos.

#### Pasos
1. Tocá **Ejecutar**: React corta, y el aviso habla del selector.
2. Cambiá la línea del objeto por los dos selectores de arriba.
3. Tocá **Ejecutar**. Tiene que decir `30 de energía, color cian`.

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Barrio = { energia: number; color: string };

const useBarrio = create<Barrio>()(() => ({ energia: 30, color: 'cian' }));

export default function Estado() {
  const { energia, color } = useBarrio((s) => ({ energia: s.energia, color: s.color }));
  return <p>{energia} de energía, color {color}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: 30 de energía, color cian
```

#### Solución
```tsx
import { create } from 'zustand';

type Barrio = { energia: number; color: string };

const useBarrio = create<Barrio>()(() => ({ energia: 30, color: 'cian' }));

export default function Estado() {
  const energia = useBarrio((s) => s.energia);
  const color = useBarrio((s) => s.color);
  return <p>{energia} de energía, color {color}</p>;
}
```

#### Al superarla
El cartel de estado se enciende una vez y se queda tranquilo. El troll, que esperaba un parpadeo eterno, bosteza y se va.

#### Imagen
- Un cartel de estado que antes giraba enloquecido, ahora quieto y encendido; un troll de estática bostezando.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) aplaude con la hélice.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N03-P4 · Juntos, pero con cuidado

```meta
lugar: La cúpula de control
personajes: Vex, Gheco, Zus
carta: useShallow | useBarrio(useShallow((s) => ({ a: s.a, b: s.b }))) · compara lo de adentro · import de 'zustand/react/shallow'
recompensa: xp 15, monedas 3
```

#### Escena
Vex quiere tomar varios datos juntos, en una sola línea, sin despertar al troll. Zus saca de un cajón un lente especial: compara **lo de adentro** del objeto, no el objeto.

#### Gheco sugiere
`useShallow` envuelve al selector y compara cada clave del objeto (comparación **superficial**, *shallow*). Si `energia` y `color` son iguales que antes, no redibuja:

```tsx
import { useShallow } from 'zustand/react/shallow';

const { energia, color } = useBarrio(useShallow((s) => ({ energia: s.energia, color: s.color })));
```

#### Desafío
Envolvé el selector con `useShallow`.

#### Pasos
1. Agregá `import { useShallow } from 'zustand/react/shallow';`.
2. En `Estado`, envolvé el selector: `useBarrio(useShallow((s) => ({ … })))`.
3. Tocá **Ejecutar**. Al cambiar el nombre (que `Estado` no usa), `Estado` se tiene que dibujar `1` sola vez.

#### Eventos
```
click button
```

#### Estado
```
p
dibujos Estado
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Barrio = { nombre: string; energia: number; color: string; renombrar: () => void };

const useBarrio = create<Barrio>()((set) => ({
  nombre: 'Avenidas',
  energia: 30,
  color: 'cian',
  renombrar: () => set({ nombre: 'Grandes Avenidas' }),
}));

function Estado() {
  const { energia, color } = useBarrio((s) => ({ energia: s.energia, color: s.color }));
  return <p>{energia} de energía, color {color}</p>;
}

export default function App() {
  const renombrar = useBarrio((s) => s.renombrar);
  return <main><Estado /><button onClick={renombrar}>Renombrar</button></main>;
}
```

#### Salida esperada
```
── Estado ──
p: 30 de energía, color cian
dibujos Estado: 1
```

#### Solución
```tsx
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

type Barrio = { nombre: string; energia: number; color: string; renombrar: () => void };

const useBarrio = create<Barrio>()((set) => ({
  nombre: 'Avenidas',
  energia: 30,
  color: 'cian',
  renombrar: () => set({ nombre: 'Grandes Avenidas' }),
}));

function Estado() {
  const { energia, color } = useBarrio(useShallow((s) => ({ energia: s.energia, color: s.color })));
  return <p>{energia} de energía, color {color}</p>;
}

export default function App() {
  const renombrar = useBarrio((s) => s.renombrar);
  return <main><Estado /><button onClick={renombrar}>Renombrar</button></main>;
}
```

#### Al superarla
Con el lente de Zus, el cartel toma sus dos datos juntos y sigue tranquilo cuando cambia el nombre del barrio, que no le importa.

#### Imagen
- Un lente de latón con un cristal que muestra el interior de un objeto de luz, sobre el tablero de la cúpula.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) sostiene el lente con orgullo.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) mira por el lente; Gheco.

### Micro-misión R04-N03-P5 · Las acciones no cambian nunca

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Tomi
carta: Las acciones, quietas | las funciones del almacén son siempre las mismas · la pieza que solo toma acciones se dibuja una vez
recompensa: xp 15, monedas 4
```

#### Escena
En el Arcade, Tomi tiene un panel de botones (**Jugar**, **Comprar**) que se redibuja cada vez que cambian las fichas, aunque los botones nunca cambian. Toma todo el Núcleo de una vez.

#### Gheco sugiere
Las **acciones** del almacén son siempre **las mismas** funciones: se crean una vez, con `create`. Una pieza que toma solo acciones, con selectores, no se redibuja nunca por cambios del estado:

```tsx
const usar = useArcade((s) => s.usar);
const comprar = useArcade((s) => s.comprar);
```

No hace falta `useCallback`: ya son estables.

#### Desafío
Hacé que `Botones` tome solo las dos acciones, con un selector cada una.

#### Pasos
1. Tocá **Ejecutar**: `Botones` se dibujó 4 veces.
2. En `Botones`, cambiá `const { usar, comprar } = useArcade();` por los dos selectores de arriba.
3. Tocá **Ejecutar**. `Botones` se tiene que dibujar `1` vez, y quedar `4` fichas.

#### Eventos
```
click button "Jugar"
click button "Jugar"
click button "Comprar 3"
```

#### Estado
```
.fichas
dibujos Botones
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void; comprar: (n: number) => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
  comprar: (n) => set((s) => ({ fichas: s.fichas + n })),
}));

function Fichas() {
  const fichas = useArcade((s) => s.fichas);
  return <p className="fichas">{fichas}</p>;
}

function Botones() {
  const { usar, comprar } = useArcade();
  return (
    <div>
      <button onClick={usar}>Jugar</button>
      <button onClick={() => comprar(3)}>Comprar 3</button>
    </div>
  );
}

export default function App() {
  return <main><Fichas /><Botones /></main>;
}
```

#### Salida esperada
```
── Estado ──
.fichas: 4
dibujos Botones: 1
```

#### Solución
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void; comprar: (n: number) => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
  comprar: (n) => set((s) => ({ fichas: s.fichas + n })),
}));

function Fichas() {
  const fichas = useArcade((s) => s.fichas);
  return <p className="fichas">{fichas}</p>;
}

function Botones() {
  const usar = useArcade((s) => s.usar);
  const comprar = useArcade((s) => s.comprar);
  return (
    <div>
      <button onClick={usar}>Jugar</button>
      <button onClick={() => comprar(3)}>Comprar 3</button>
    </div>
  );
}

export default function App() {
  return <main><Fichas /><Botones /></main>;
}
```

#### Al superarla
El panel de botones de Tomi se enciende una sola vez y queda quieto, mientras el contador de fichas baja y sube. Tomi no nota la diferencia, pero el Arcade gasta menos luz.

#### Imagen
- Un panel de botones de arcade quieto y un contador de fichas que cambia, en el Arcade de Luz.
- Tomi (11 años, buzo celeste con capucha, auriculares) aprieta *Jugar*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) controla el consumo de luz; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N03-P6 · La cúpula sin glotones

```meta
lugar: La cúpula de control
personajes: Vex, Gheco, Zus, Jexa
carta: Cada pieza, su parte | un dato por selector · cálculos que devuelven números · useShallow para varios · acciones quietas
recompensa: xp 20, oro 15
```

#### Escena
Última ronda en la cúpula: tres carteles, los tres glotones. Zus quiere que cada uno se encienda **solo** cuando cambia lo suyo. Jexa mira desde arriba, interesada.

#### Gheco sugiere
- `Titulo` usa solo `nombre`.
- `Energia` usa `energia` y la cantidad de carteles encendidos (un cálculo que da un número).
- `Perillas` usa solo acciones.

Elegí bien el selector de cada uno.

#### Desafío
Cambiá los tres `useCiudad()` por selectores.

#### Pasos
1. En `Titulo`: `const nombre = useCiudad((s) => s.nombre);`.
2. En `Energia`: `const energia = useCiudad((s) => s.energia);` y `const encendidos = useCiudad((s) => s.carteles.filter((c) => c).length);`.
3. En `Perillas`: un selector para `cargar` y otro para `encenderTodo`.
4. Tocá **Ejecutar**. `Titulo` y `Perillas` se tienen que dibujar `1` vez; `Energia`, `3`.

#### Eventos
```
click button "Cargar"
click button "Encender todo"
```

#### Estado
```
.energia
dibujos Titulo
dibujos Energia
dibujos Perillas
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Ciudad = {
  nombre: string;
  energia: number;
  carteles: boolean[];
  cargar: () => void;
  encenderTodo: () => void;
};

const useCiudad = create<Ciudad>()((set) => ({
  nombre: 'Prismalia',
  energia: 0,
  carteles: [false, false, false],
  cargar: () => set((s) => ({ energia: s.energia + 30 })),
  encenderTodo: () => set((s) => ({ carteles: s.carteles.map(() => true) })),
}));

function Titulo() {
  const { nombre } = useCiudad();
  return <h1>{nombre}</h1>;
}

function Energia() {
  const { energia, carteles } = useCiudad();
  const encendidos = carteles.filter((c) => c).length;
  return <p className="energia">{energia} de energía, {encendidos} carteles</p>;
}

function Perillas() {
  const { cargar, encenderTodo } = useCiudad();
  return (
    <div>
      <button onClick={cargar}>Cargar</button>
      <button onClick={encenderTodo}>Encender todo</button>
    </div>
  );
}

export default function App() {
  return <main><Titulo /><Energia /><Perillas /></main>;
}
```

#### Salida esperada
```
── Estado ──
.energia: 30 de energía, 3 carteles
dibujos Titulo: 1
dibujos Energia: 3
dibujos Perillas: 1
```

#### Solución
```tsx
import { create } from 'zustand';

type Ciudad = {
  nombre: string;
  energia: number;
  carteles: boolean[];
  cargar: () => void;
  encenderTodo: () => void;
};

const useCiudad = create<Ciudad>()((set) => ({
  nombre: 'Prismalia',
  energia: 0,
  carteles: [false, false, false],
  cargar: () => set((s) => ({ energia: s.energia + 30 })),
  encenderTodo: () => set((s) => ({ carteles: s.carteles.map(() => true) })),
}));

function Titulo() {
  const nombre = useCiudad((s) => s.nombre);
  return <h1>{nombre}</h1>;
}

function Energia() {
  const energia = useCiudad((s) => s.energia);
  const encendidos = useCiudad((s) => s.carteles.filter((c) => c).length);
  return <p className="energia">{energia} de energía, {encendidos} carteles</p>;
}

function Perillas() {
  const cargar = useCiudad((s) => s.cargar);
  const encenderTodo = useCiudad((s) => s.encenderTodo);
  return (
    <div>
      <button onClick={cargar}>Cargar</button>
      <button onClick={encenderTodo}>Encender todo</button>
    </div>
  );
}

export default function App() {
  return <main><Titulo /><Energia /><Perillas /></main>;
}
```

#### Al superarla
Los tres carteles de la cúpula se portan como deben: el título quieto, las perillas quietas, y solo el de la energía se enciende con cada cambio. Jexa asiente desde arriba. —Cada uno toma lo suyo. Así la luz alcanza para todos.

#### Imagen
- La cúpula de control vista desde afuera, de noche: tres carteles adentro, uno brillando más fuerte que los otros dos.
- Jexa (medusa gigante de luz violeta con borde cian) asiente desde el cielo.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) da una vuelta de festejo; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco en la cúpula.

## R04-N04 · Acciones que esperan: el Núcleo y el Puerto

```meta
tipo: tema
padre: R04-N03
precio: 10
criatura: orc
temas: react.store, react.datos
usa: react.efectos, js.fetch
```

### Crónica

Un día, Zus recibe un mensaje por las antenas del borde de la ciudad: es **Elefa**, la mensajera del Puerto, desde muy lejos. El Puerto tiene una lista de **héroes** de todo el mundo, y Prismalia quiere mostrarla en sus carteles.

—Pero el Puerto tarda —dice Zus, nervioso—. No es como el Núcleo, que contesta enseguida. Hay que **pedir**, **esperar**, y mientras tanto avisar que estamos esperando. Y si el pedido se pierde… —La hélice le zumba de miedo.

### Objetivos

- Escribir una acción `async` en el almacén que pide datos con `fetch`.
- Guardar en el almacén el **estado del pedido**: `cargando` y `error`, además de los datos.
- Llamar a la acción desde un botón o desde un efecto, al aparecer la pieza.
- Mandar datos al Puerto (`POST`) y sumar la respuesta a la lista.

### Antes de empezar

- R04-N02 (set y get).
- R03-N01 (efectos).
- `fetch`, promesas, `async` y `await` se explican en la Feria (JavaScript), R04: cómo se pide, qué es `res.ok`, `res.json()` y `try`/`catch`. Acá solo se ve dónde va cada cosa con React y Zustand. En la caja, `fetch('/puerto/…')` le habla al **Puerto de Elefa** simulado, con sus demoras.

### Explicación

#### Una acción que espera
```tsx
type Heroes = {
  heroes: Heroe[];
  cargando: boolean;
  error: string;
  cargar: () => Promise<void>;
};

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  error: '',
  cargar: async () => {
    set({ cargando: true, error: '' });
    try {
      const res = await fetch('/puerto/heroes');
      if (!res.ok) throw new Error('El Puerto contestó ' + res.status);
      const datos: Heroe[] = await res.json();
      set({ heroes: datos, cargando: false });
    } catch (e) {
      set({ error: (e as Error).message, cargando: false });
    }
  },
}));
```
- La acción es `async`: puede esperar con `await`.
- **Antes** de pedir, `cargando: true`; **después**, con los datos o con el error, `cargando: false`.
- `res.ok` es `false` si el Puerto contesta con un error (404, 500): `fetch` no lo considera un error solo, hay que mirarlo.
- `(e as Error).message`: en TypeScript, lo que atrapa un `catch` es de tipo desconocido; con `as Error` le decís que es un error.

#### Pedir al aparecer
```tsx
function Lista() {
  const cargar = useHeroes((s) => s.cargar);
  useEffect(() => {
    cargar();
  }, [cargar]);
  …
}
```
`cargar` es una acción del almacén: no cambia nunca, así que el efecto corre una vez.

#### Mostrar cada momento
```tsx
if (cargando) return <p>Cargando…</p>;
if (error) return <p>{error}</p>;
return <ul>{heroes.map(…)}</ul>;
```

#### Mandar datos
```tsx
enviar: async (texto) => {
  const res = await fetch('/puerto/mensajes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ de: 'Vex', texto }),
  });
  const nuevo: Mensaje = await res.json();
  set((s) => ({ mensajes: [...s.mensajes, nuevo] }));
},
```

### Código de ejemplo

```tsx
import { useEffect } from 'react';
import { create } from 'zustand';

type Heroe = { nombre: string; region: string };
type Heroes = { heroes: Heroe[]; cargando: boolean; error: string; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  error: '',
  cargar: async () => {
    set({ cargando: true, error: '' });
    try {
      const res = await fetch('/puerto/heroes');
      if (!res.ok) throw new Error('El Puerto contestó ' + res.status);
      set({ heroes: await res.json(), cargando: false });
    } catch (e) {
      set({ error: (e as Error).message, cargando: false });
    }
  },
}));

export default function App() {
  const { heroes, cargando, error, cargar } = useHeroes();
  useEffect(() => {
    cargar();
  }, [cargar]);

  if (cargando) return <p>Cargando…</p>;
  if (error) return <p>{error}</p>;
  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}, de {h.region}</li>)}</ul>;
}
```

### ¿Para qué sirve?

Casi toda app real le pide datos a un servidor: productos, mensajes, usuarios, partidas. Con la acción en el almacén, el pedido, el «cargando» y el error quedan en un solo lugar, y cualquier pieza los muestra. En las Antenas (R05) vas a ver más formas de pedir datos con React.

### Errores habituales

**Orco: no mirar `res.ok`.** Si el Puerto contesta 500, `fetch` no lanza error: `res.json()` trae el mensaje de error como si fueran datos, y el `map` falla.

**Olvidar `cargando: false` en el error.** El cartel se queda en «Cargando…» para siempre.

**Pedir en el cuerpo de la pieza.** `cargar()` suelto, sin efecto, pide en cada dibujo: el troll de los pedidos sin fin.

### Referencias

- [Acciones asincrónicas](https://zustand.docs.pmnd.rs/guides/updating-state#async-actions) (en inglés).
- [Pedir datos con efectos](https://es.react.dev/learn/synchronizing-with-effects#fetching-data) (en castellano).

### Micro-misión R04-N04-P1 · La primera carta del Puerto

```meta
lugar: Las antenas del borde
personajes: Vex, Gheco, Zus, Elefa
carta: Una acción async | cargar: async () => { const res = await fetch(…); set({ datos: await res.json() }); }
recompensa: xp 10, oro 10
```

#### Escena
Zus apunta la antena más grande hacia el Puerto. Hay un botón de **Pedir héroes**, pero la acción está vacía: no pide nada.

#### Gheco sugiere
- `fetch` («ir a buscar») le pide datos a una dirección. Acá contesta el **Puerto**, el **servidor** de mentira de la caja (un servidor es la compu que contesta los pedidos).
- La respuesta tarda, así que la acción es `async` (**asincrónica**: espera sin trabar la página), y `await` («esperar») espera cada respuesta.
- `res.json()` convierte la respuesta, que viene en **JSON** (el formato de texto con el que viajan los datos), en objetos de verdad.
- Una función `async` devuelve una **promesa** (`Promise<void>` en el tipo): un valor que llega más tarde.

```tsx
cargar: async () => {
  const res = await fetch('/puerto/heroes');
  set({ heroes: await res.json() });
},
```

La prueba toca el botón y espera 1 segundo a que conteste el Puerto.

#### Desafío
Completá la acción `cargar`.

#### Pasos
1. Cambiá el `___` por la acción `async` de arriba.
2. Tocá **Ejecutar**. Tienen que llegar `4` héroes.

#### Eventos
```
click button
esperar 1000
```

#### Estado
```
li #
li:first-child
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string; region: string };
type Heroes = { heroes: Heroe[]; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargar: ___,
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const cargar = useHeroes((s) => s.cargar);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
li:first-child: Mia
```

#### Solución
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string; region: string };
type Heroes = { heroes: Heroe[]; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargar: async () => {
    const res = await fetch('/puerto/heroes');
    set({ heroes: await res.json() });
  },
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const cargar = useHeroes((s) => s.cargar);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
La antena zumba, espera… y llegan cuatro nombres desde muy lejos: Mia, Kira, Nilo, Nima. Vex los lee en voz alta. No los conoce, pero algo en esos nombres le suena.

#### Imagen
- Una antena de vitral enorme en el borde de la ciudad flotante, apuntando hacia el horizonte; en un cartel, cuatro nombres de luz.
- Una proyección chiquita de Elefa (mensajera del Puerto) en el cartel, saludando.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) lee los nombres; Zus (dron de vidrio y latón, un ojo ámbar) ajusta la antena; Gheco.

### Micro-misión R04-N04-P2 · Mientras tanto, esperando

```meta
lugar: Las antenas del borde
personajes: Vex, Gheco, Zus
carta: cargando | set({ cargando: true }) antes · set({ …, cargando: false }) después · {cargando && <p>Cargando…</p>}
recompensa: xp 10, oro 10
```

#### Escena
Mientras el Puerto contesta, el cartel se queda vacío y la gente cree que se rompió. Zus quiere un aviso: *Cargando…*

#### Gheco sugiere
El estado del pedido también va en el almacén:

```tsx
cargar: async () => {
  set({ cargando: true });
  const res = await fetch('/puerto/heroes');
  set({ heroes: await res.json(), cargando: false });
},
```

El cartel anota en la consola lo que muestra cada vez que se dibuja: así se ve todo lo que pasó, en orden.

#### Desafío
Marcá `cargando` antes y después del pedido.

#### Pasos
1. En `cargar`, agregá primero `set({ cargando: true });`.
2. En el último `set`, agregá `cargando: false`.
3. Tocá **Ejecutar**. La consola tiene que mostrar los tres momentos: `0 héroes`, `Cargando…` y `4 héroes`.

#### Eventos
```
click button
esperar 1000
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string };
type Heroes = { heroes: Heroe[]; cargando: boolean; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  cargar: async () => {
    const res = await fetch('/puerto/heroes');
    set({ heroes: await res.json() });
  },
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const cargando = useHeroes((s) => s.cargando);
  const cargar = useHeroes((s) => s.cargar);
  const cartel = cargando ? 'Cargando…' : `${heroes.length} héroes`;
  console.log('Cartel:', cartel);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      <p>{cartel}</p>
    </main>
  );
}
```

#### Salida esperada
```
Cartel: 0 héroes
Cartel: Cargando…
Cartel: 4 héroes
── Estado ──
p: 4 héroes
```

#### Solución
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string };
type Heroes = { heroes: Heroe[]; cargando: boolean; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  cargar: async () => {
    set({ cargando: true });
    const res = await fetch('/puerto/heroes');
    set({ heroes: await res.json(), cargando: false });
  },
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const cargando = useHeroes((s) => s.cargando);
  const cargar = useHeroes((s) => s.cargar);
  const cartel = cargando ? 'Cargando…' : `${heroes.length} héroes`;
  console.log('Cartel:', cartel);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      <p>{cartel}</p>
    </main>
  );
}
```

#### Al superarla
Ahora, mientras la antena espera, el cartel dice *Cargando…* con puntitos que titilan. La gente del borde se queda mirando, paciente.

#### Imagen
- Un cartel con la palabra *Cargando…* y tres puntitos titilando, al pie de la antena.
- Zus (dron de vidrio y latón, un ojo ámbar) con la hélice girando despacio, esperando.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco sentados al pie de la antena.

### Micro-misión R04-N04-P3 · La grúa caída

```meta
lugar: Las antenas del borde
personajes: Vex, Gheco, Zus
criatura: orc
carta: res.ok | fetch no falla con un 500 · if (!res.ok) throw new Error(…) · catch → set({ error, cargando: false })
recompensa: xp 15, monedas 3
```

#### Escena
Un día, el Puerto contesta mal: *se cayó una grúa en el muelle*. El cartel, en vez de avisar, intenta mostrar el mensaje de error como si fuera una lista de héroes, y un **orco** lo rompe todo.

#### Gheco sugiere
`fetch` **no** lanza un error si el Puerto contesta 500: hay que mirar `res.ok`. Con `try`/`catch`, el error va al almacén:
- `try` («intentar») corre el código, y si algo **lanza** un error (`throw`), salta al `catch` («atrapar»);
- `res.status` es el número de la respuesta: `200` es que salió bien y `500`, que falló el servidor; `res.ok` es `true` si salió bien;
- `(e as Error).message` es el mensaje del error.

```tsx
cargar: async () => {
  set({ cargando: true, error: '' });
  try {
    const res = await fetch('/puerto/error');
    if (!res.ok) throw new Error('El Puerto contestó ' + res.status);
    set({ heroes: await res.json(), cargando: false });
  } catch (e) {
    set({ error: (e as Error).message, cargando: false });
  }
},
```

#### Desafío
Agregale a `cargar` el `try`/`catch` y la revisión de `res.ok`.

#### Pasos
1. Tocá **Ejecutar**: se rompe al querer recorrer el error.
2. Envolvé el pedido en `try { … } catch (e) { … }` como arriba.
3. Agregá `if (!res.ok) throw new Error('El Puerto contestó ' + res.status);` después del `fetch`.
4. Tocá **Ejecutar**. Tiene que decir `El Puerto contestó 500`.

#### Eventos
```
click button
esperar 1000
```

#### Estado
```
.error
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string };
type Heroes = { heroes: Heroe[]; cargando: boolean; error: string; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  error: '',
  cargar: async () => {
    set({ cargando: true, error: '' });
    const res = await fetch('/puerto/error');
    set({ heroes: await res.json(), cargando: false });
  },
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const error = useHeroes((s) => s.error);
  const cargar = useHeroes((s) => s.cargar);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      {error && <p className="error">{error}</p>}
      <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.error: El Puerto contestó 500
```

#### Solución
```tsx
import { create } from 'zustand';

type Heroe = { nombre: string };
type Heroes = { heroes: Heroe[]; cargando: boolean; error: string; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargando: false,
  error: '',
  cargar: async () => {
    set({ cargando: true, error: '' });
    try {
      const res = await fetch('/puerto/error');
      if (!res.ok) throw new Error('El Puerto contestó ' + res.status);
      set({ heroes: await res.json(), cargando: false });
    } catch (e) {
      set({ error: (e as Error).message, cargando: false });
    }
  },
}));

export default function Antena() {
  const heroes = useHeroes((s) => s.heroes);
  const error = useHeroes((s) => s.error);
  const cargar = useHeroes((s) => s.cargar);
  return (
    <main>
      <button onClick={cargar}>Pedir héroes</button>
      {error && <p className="error">{error}</p>}
      <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
El cartel muestra el aviso, claro y tranquilo: *El Puerto contestó 500*. Nadie se asusta. Zus anota: *probar más tarde*. El orco no encontró nada que romper.

#### Imagen
- Un cartel con un aviso de error amable en naranja al pie de la antena; a lo lejos, en el horizonte, una grúa caída en un muelle.
- Un orco de vidrio rajado que se va con las manos vacías.
- Zus (dron de vidrio y latón, un ojo ámbar) anota; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N04-P4 · Pedir al aparecer

```meta
lugar: El tablero de héroes de la plaza
personajes: Vex, Gheco, Zus
carta: Pedir en un efecto | useEffect(() => { cargar(); }, [cargar]) · la acción no cambia nunca: corre una vez
recompensa: xp 15, monedas 3
```

#### Escena
En la plaza del Núcleo, Zus pone un tablero de héroes. No quiere un botón: quiere que el tablero **pida solo** al encenderse.

#### Gheco sugiere
Pedir al aparecer es hablar con lo de afuera: un efecto. Como `cargar` es una acción del almacén (siempre la misma), con `[cargar]` corre una sola vez:

```tsx
useEffect(() => {
  cargar();
}, [cargar]);
```

#### Desafío
Hacé que el tablero pida los héroes al aparecer.

#### Pasos
1. En `Tablero`, debajo de los selectores, agregá el efecto de arriba.
2. Tocá **Ejecutar**. Sin tocar nada, después de 1 segundo tienen que estar los `4` héroes.

#### Eventos
```
esperar 1000
```

#### Estado
```
li #
```

#### Código inicial
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';

type Heroe = { nombre: string; region: string };
type Heroes = { heroes: Heroe[]; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargar: async () => {
    const res = await fetch('/puerto/heroes');
    set({ heroes: await res.json() });
  },
}));

export default function Tablero() {
  const heroes = useHeroes((s) => s.heroes);
  const cargar = useHeroes((s) => s.cargar);

  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}, de {h.region}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li #: 4
```

#### Solución
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';

type Heroe = { nombre: string; region: string };
type Heroes = { heroes: Heroe[]; cargar: () => Promise<void> };

const useHeroes = create<Heroes>()((set) => ({
  heroes: [],
  cargar: async () => {
    const res = await fetch('/puerto/heroes');
    set({ heroes: await res.json() });
  },
}));

export default function Tablero() {
  const heroes = useHeroes((s) => s.heroes);
  const cargar = useHeroes((s) => s.cargar);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return <ul>{heroes.map((h) => <li key={h.nombre}>{h.nombre}, de {h.region}</li>)}</ul>;
}
```

#### Al superarla
El tablero de la plaza se enciende y, al segundo, se llena solo con los héroes del mundo. Los chicos del Arcade se juntan a leerlos.

#### Imagen
- Un tablero grande en la plaza del Núcleo con cuatro nombres de héroes y sus regiones, encendidos.
- Lía, Tomi y Bru (campera violeta, buzo celeste, campera amarilla; ropa cerrada) leen el tablero.
- Zus (dron de vidrio y latón, un ojo ámbar) orgulloso; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N04-P5 · Una carta para Elefa

```meta
lugar: Las antenas del borde
personajes: Vex, Gheco, Zus, Elefa
carta: Mandar al Puerto | fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) }) · sumar la respuesta
recompensa: xp 15, monedas 4
```

#### Escena
Vex quiere **contestarle** a Elefa. El Puerto tiene un buzón de mensajes: se le manda un mensaje y devuelve el mensaje guardado, con su número.

#### Gheco sugiere
Para mandar datos, `fetch` lleva un segundo parámetro con el método, el tipo y el cuerpo (está en la Feria, R04):

```tsx
const res = await fetch('/puerto/mensajes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ de: 'Vex', texto }),
});
const nuevo: Mensaje = await res.json();
set((s) => ({ mensajes: [...s.mensajes, nuevo] }));
```

- `method: 'POST'` es el **método**: `POST` manda datos, y `GET`, el de siempre, solo pide;
- `headers` son los **encabezados**, datos sobre el pedido (`Content-Type` avisa que va JSON);
- `body` es el **cuerpo**, lo que se manda, y `JSON.stringify` convierte el objeto en texto JSON.

El Puerto ya tiene dos mensajes guardados; el botón **Ver el buzón** los trae.

#### Desafío
Completá la acción `enviar`.

#### Pasos
1. En `enviar`, cambiá el `// tu pedido` por el `fetch` con `POST` y el `set` que suma el mensaje nuevo.
2. Tocá **Ejecutar**. La prueba trae el buzón, escribe *Hola desde Prismalia* y lo envía: tiene que quedar como tercer mensaje.

#### Eventos
```
click button "Ver el buzón"
esperar 1000
escribir #texto Hola desde Prismalia
click button "Enviar"
esperar 1000
```

#### Estado
```
li #
li:last-child
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Mensaje = { id: number; de: string; texto: string };
type Buzon = {
  mensajes: Mensaje[];
  traer: () => Promise<void>;
  enviar: (texto: string) => Promise<void>;
};

const useBuzon = create<Buzon>()((set) => ({
  mensajes: [],
  traer: async () => {
    const res = await fetch('/puerto/mensajes');
    set({ mensajes: await res.json() });
  },
  enviar: async (texto) => {
    // tu pedido
  },
}));

export default function Antena() {
  const mensajes = useBuzon((s) => s.mensajes);
  const traer = useBuzon((s) => s.traer);
  const enviar = useBuzon((s) => s.enviar);
  const [texto, setTexto] = useState('');

  return (
    <main>
      <button onClick={traer}>Ver el buzón</button>
      <ul>{mensajes.map((m) => <li key={m.id}>{m.de}: {m.texto}</li>)}</ul>
      <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button onClick={() => enviar(texto)}>Enviar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 3
li:last-child: Vex: Hola desde Prismalia
```

#### Solución
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Mensaje = { id: number; de: string; texto: string };
type Buzon = {
  mensajes: Mensaje[];
  traer: () => Promise<void>;
  enviar: (texto: string) => Promise<void>;
};

const useBuzon = create<Buzon>()((set) => ({
  mensajes: [],
  traer: async () => {
    const res = await fetch('/puerto/mensajes');
    set({ mensajes: await res.json() });
  },
  enviar: async (texto) => {
    const res = await fetch('/puerto/mensajes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ de: 'Vex', texto }),
    });
    const nuevo: Mensaje = await res.json();
    set((s) => ({ mensajes: [...s.mensajes, nuevo] }));
  },
}));

export default function Antena() {
  const mensajes = useBuzon((s) => s.mensajes);
  const traer = useBuzon((s) => s.traer);
  const enviar = useBuzon((s) => s.enviar);
  const [texto, setTexto] = useState('');

  return (
    <main>
      <button onClick={traer}>Ver el buzón</button>
      <ul>{mensajes.map((m) => <li key={m.id}>{m.de}: {m.texto}</li>)}</ul>
      <input id="texto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button onClick={() => enviar(texto)}>Enviar</button>
    </main>
  );
}
```

#### Al superarla
La antena lanza el mensaje como un rayo de luz hacia el horizonte. Al rato, el Puerto contesta: *mensaje número 3, guardado*. Vex sonríe: es la primera vez que le escribe a alguien de afuera.

#### Imagen
- Un rayo de luz saliendo de la antena hacia el horizonte; en el cartel, tres mensajes, el último de Vex.
- Una proyección chiquita de Elefa en el cartel, leyendo el mensaje y sonriendo.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) con la mano todavía en el botón; Zus y Gheco.

### Micro-misión R04-N04-P6 · El tablero del Puerto

```meta
lugar: Las antenas del borde
personajes: Vex, Gheco, Zus, Elefa
carta: El pedido entero | cargando antes · try/catch · res.ok · datos o error · cargando: false siempre · pedir en un efecto
recompensa: xp 20, oro 15
```

#### Escena
Zus quiere el tablero definitivo de los **puestos** del Puerto: que pida solo al aparecer, que diga *Cargando…* mientras espera, que muestre el error si algo falla y, si todo anda, la lista.

#### Gheco sugiere
Juntá todo lo del nodo:
- en el almacén: `puestos`, `cargando`, `error` y la acción `cargar`, con `try`/`catch` y `res.ok`;
- en la pieza: el efecto que pide al aparecer y los tres casos (`cargando`, `error`, la lista).

La dirección es `/puerto/puestos`.

#### Desafío
Completá la acción `cargar` y los tres casos de la pieza.

#### Pasos
1. Escribí `cargar` con `cargando`, el `try`/`catch`, `res.ok` y los dos `set` finales.
2. En `Puestos`, agregá el efecto que llama a `cargar`.
3. Antes del `return` de la lista: `if (cargando) return <p>Cargando…</p>;` y `if (error) return <p>{error}</p>;`.
4. Tocá **Ejecutar**. Después de 1 segundo, tienen que estar los `4` puestos.

#### Eventos
```
esperar 1000
```

#### Estado
```
li
p #
```

#### Código inicial
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';

type Puesto = { id: number; nombre: string; precio: number };
type Puerto = { puestos: Puesto[]; cargando: boolean; error: string; cargar: () => Promise<void> };

const usePuerto = create<Puerto>()((set) => ({
  puestos: [],
  cargando: false,
  error: '',
  cargar: async () => {
    // tu pedido
  },
}));

export default function Puestos() {
  const puestos = usePuerto((s) => s.puestos);
  const cargando = usePuerto((s) => s.cargando);
  const error = usePuerto((s) => s.error);
  const cargar = usePuerto((s) => s.cargar);

  return <ul>{puestos.map((p) => <li key={p.id}>{p.nombre}: {p.precio}</li>)}</ul>;
}
```

#### Salida esperada
```
── Estado ──
li: Tiro al blanco: 2
li: Pan con miel: 1
li: La calesita: 3
li: Títeres de luz: 2
p #: 0
```

#### Solución
```tsx
import { useEffect } from 'react';
import { create } from 'zustand';

type Puesto = { id: number; nombre: string; precio: number };
type Puerto = { puestos: Puesto[]; cargando: boolean; error: string; cargar: () => Promise<void> };

const usePuerto = create<Puerto>()((set) => ({
  puestos: [],
  cargando: false,
  error: '',
  cargar: async () => {
    set({ cargando: true, error: '' });
    try {
      const res = await fetch('/puerto/puestos');
      if (!res.ok) throw new Error('El Puerto contestó ' + res.status);
      set({ puestos: await res.json(), cargando: false });
    } catch (e) {
      set({ error: (e as Error).message, cargando: false });
    }
  },
}));

export default function Puestos() {
  const puestos = usePuerto((s) => s.puestos);
  const cargando = usePuerto((s) => s.cargando);
  const error = usePuerto((s) => s.error);
  const cargar = usePuerto((s) => s.cargar);

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (cargando) return <p>Cargando…</p>;
  if (error) return <p>{error}</p>;
  return <ul>{puestos.map((p) => <li key={p.id}>{p.nombre}: {p.precio}</li>)}</ul>;
}
```

#### Al superarla
El tablero dice *Cargando…*, espera, y se llena con los puestos de una feria lejana: tiro al blanco, pan con miel, una calesita. —Una feria —dice Vex—. Algún día quiero ir. —Zus, por primera vez, no dice nada nervioso: solo mira el horizonte con ella.

#### Imagen
- Al atardecer, Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Zus (dron de vidrio y latón, un ojo ámbar) sentados al borde de la ciudad flotante, mirando el horizonte.
- Detrás, un tablero con cuatro puestos de feria encendidos.
- Gheco dormido en el hombro de Vex.

## R04-N05 · persist: el Núcleo que recuerda

```meta
tipo: tema
padre: R04-N04
precio: 10
criatura: ogre
temas: react.store
usa: js.almacenamiento
```

### Crónica

Una noche hay una tormenta eléctrica sobre Prismalia y el Núcleo se **apaga** un instante. Cuando vuelve, todo arrancó de cero: las fichas del Arcade, los récords, las preferencias de cada barrio. Los chicos del Arcade lloran: Bru tenía el récord de la máquina grande.

Zus, temblando, abre una compuerta en la base del cristal. Adentro hay una cajita de memoria, vacía. —El Vidriero la dejó para esto —dice—. Para que el Núcleo **recuerde** aunque se apague. Nunca supe cómo conectarla.

### Objetivos

- Guardar un almacén en `localStorage` con el agregado `persist`, y que arranque con lo guardado.
- Elegir **qué** se guarda con `partialize`.
- Tener varios almacenes guardados con nombres distintos.
- Borrar lo guardado (`persist.clearStorage`) y volver al estado inicial.

### Antes de empezar

- R04-N02.
- R03-N01: `localStorage` y leer al empezar. Se explica en la Feria (JavaScript), R05.

### Explicación

#### El agregado `persist`
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useRecord = create<Record>()(
  persist(
    (set) => ({
      record: 0,
      subir: () => set((s) => ({ record: s.record + 1 })),
    }),
    { name: 'record-arcade' },
  ),
);
```
- `persist(función, opciones)` envuelve la función de siempre. Es un **agregado** (*middleware*): le suma algo al almacén sin cambiar cómo se usa.
- `name` es la **clave** de `localStorage` donde se guarda.
- Cada vez que cambia el estado, se guarda solo. Al arrancar, lee lo guardado y lo mezcla con el estado inicial.

En `localStorage` queda un texto JSON así: `{"state":{"record":3},"version":0}`. Las acciones no se guardan (son funciones); se vuelven a crear al arrancar.

#### Elegir qué se guarda: `partialize`
```tsx
{ name: 'arcade', partialize: (s) => ({ record: s.record }) }
```
Devuelve solo lo que querés guardar. Lo que es de **esta** partida (los puntos actuales, si un menú está abierto) no tiene que sobrevivir a la tormenta.

#### Borrar lo guardado
```tsx
useRecord.setState({ record: 0 });         // vuelve al estado inicial (y lo guardaría)
useRecord.persist.clearStorage();          // después, borra la clave de localStorage
```
`setState` cambia el almacén desde afuera de las acciones (igual que `set`). El orden importa: cada cambio se guarda, así que primero se vuelve al inicio y **después** se borra lo guardado.

### Código de ejemplo

```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = { puntos: number; record: number; jugar: () => void; nueva: () => void };

const useArcade = create<Arcade>()(
  persist(
    (set) => ({
      puntos: 0,
      record: 0,
      jugar: () => set((s) => ({ puntos: s.puntos + 10, record: Math.max(s.record, s.puntos + 10) })),
      nueva: () => set({ puntos: 0 }),
    }),
    { name: 'arcade', partialize: (s) => ({ record: s.record }) },
  ),
);

export default function Maquina() {
  const { puntos, record, jugar, nueva } = useArcade();
  return (
    <main>
      <p>Puntos: {puntos} · Récord: {record}</p>
      <button onClick={jugar}>Jugar</button>
      <button onClick={nueva}>Partida nueva</button>
    </main>
  );
}
```

Jugá un poco y volvé a ejecutar: los puntos arrancan de cero, pero el récord sigue ahí.

### ¿Para qué sirve?

Récords de juegos, el carrito que no se pierde al cerrar la pestaña, el modo oscuro elegido, el último filtro usado, un borrador a medio escribir. En React Native, el mismo `persist` guarda en el celular (con otro almacenamiento, AsyncStorage): lo vas a ver en el Archipiélago.

### Errores habituales

**Ogro: guardar de más.** Sin `partialize`, se guarda todo: también lo que tendría que empezar de cero.

**Dos almacenes con el mismo `name`.** Se pisan uno al otro. Cada uno, su clave.

**Guardar algo que no es JSON.** `localStorage` guarda texto: fechas, `Map` o `Set` no vuelven iguales. Guardá números, textos, listas y objetos simples.

### Referencias

- [persist](https://zustand.docs.pmnd.rs/middlewares/persist) (en inglés).

### Micro-misión R04-N05-P1 · La cajita de memoria

```meta
lugar: La base del Núcleo
personajes: Vex, Gheco, Zus
carta: persist | create<T>()(persist((set) => ({ … }), { name: 'clave' })) · se guarda solo en cada cambio · import de 'zustand/middleware'
recompensa: xp 10, oro 10
```

#### Escena
Zus abre la cajita de memoria de la base del Núcleo. Vex la conecta con un cable de luz al cristal.

#### Gheco sugiere
`persist` («que dure») es un **middleware** de Zustand: una envoltura que le suma algo al almacén. Se trae de `'zustand/middleware'`. Envuelve la función de siempre y guarda el estado en `localStorage`, con la clave que dice `name`:

```tsx
const useNucleo = create<Nucleo>()(
  persist(
    (set) => ({ … }),
    { name: 'nucleo' },
  ),
);
```

En el tablero, **Lo guardado** muestra la clave `nucleo`.

#### Desafío
Envolvé el almacén con `persist`.

#### Pasos
1. Agregá `import { persist } from 'zustand/middleware';`.
2. Cambiá `create<Nucleo>()((set) => ({ … }))` por `create<Nucleo>()(persist((set) => ({ … }), { name: 'nucleo' }))`.
3. Tocá **Ejecutar**. Después de cargar, lo guardado tiene que tener la energía `10`.

#### Eventos
```
click button
```

#### Estado
```
local nucleo
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

export default function Base() {
  const energia = useNucleo((s) => s.energia);
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Energía: {energia}</button>;
}
```

#### Salida esperada
```
── Estado ──
local nucleo: {"state":{"energia":10},"version":0}
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()(
  persist(
    (set) => ({
      energia: 0,
      cargar: () => set((s) => ({ energia: s.energia + 10 })),
    }),
    { name: 'nucleo' },
  ),
);

export default function Base() {
  const energia = useNucleo((s) => s.energia);
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Energía: {energia}</button>;
}
```

#### Al superarla
La cajita de memoria se enciende con un brillo suave. Adentro, en letras diminutas, se lee: *energía, 10*. Zus la acaricia con la punta de la hélice.

#### Imagen
- Una compuerta abierta en la base del cristal del Núcleo, con una cajita de memoria encendida conectada por un cable de luz.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) acaricia la cajita con la hélice.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) arrodillada con el cable en la mano; Gheco.

### Micro-misión R04-N05-P2 · Después de la tormenta

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Bru
carta: Arrancar con lo guardado | persist lee la clave al empezar · mezcla lo guardado con el estado inicial · las acciones se crean de nuevo
recompensa: xp 10, oro 10
```

#### Escena
Bru jura que tenía **7** de récord antes de la tormenta, y en la cajita de la máquina grande todavía dice eso. Pero la máquina no tiene `persist`, y arranca en cero.

#### Gheco sugiere
Con `persist`, al arrancar, el almacén **lee** lo guardado con su clave y lo mezcla con el estado inicial. Esta prueba arranca con `{"state":{"record":7},"version":0}` ya guardado en `maquina-grande`.

#### Desafío
Agregale `persist` con la clave `maquina-grande`.

#### Pasos
1. Importá `persist` y envolvé la función, con `{ name: 'maquina-grande' }`.
2. Tocá **Ejecutar**. Tiene que decir `Récord: 7`.

#### Almacenamiento
```
local maquina-grande = {"state":{"record":7},"version":0}
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Maquina = { record: number; superar: () => void };

const useMaquina = create<Maquina>()((set) => ({
  record: 0,
  superar: () => set((s) => ({ record: s.record + 1 })),
}));

export default function Grande() {
  const record = useMaquina((s) => s.record);
  return <p>Récord: {record}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Récord: 7
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Maquina = { record: number; superar: () => void };

const useMaquina = create<Maquina>()(
  persist(
    (set) => ({
      record: 0,
      superar: () => set((s) => ({ record: s.record + 1 })),
    }),
    { name: 'maquina-grande' },
  ),
);

export default function Grande() {
  const record = useMaquina((s) => s.record);
  return <p>Récord: {record}</p>;
}
```

#### Al superarla
La máquina grande parpadea y muestra *Récord: 7*. Bru salta de alegría, se le cae la linterna, la levanta y salta otra vez.

#### Imagen
- Una máquina de arcade grande con la pantalla que dice *Récord: 7*.
- Bru (8 años, campera amarilla cerrada, linterna de juguete) saltando de alegría.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian), Zus (dron de vidrio y latón, un ojo ámbar) y Gheco festejan.

### Micro-misión R04-N05-P3 · Lo que no tiene que sobrevivir

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Tomi
criatura: ogre
carta: partialize | { name, partialize: (s) => ({ record: s.record }) } · se guarda solo lo que devuelve · lo de la partida empieza de cero
recompensa: xp 15, monedas 3
```

#### Escena
Un **ogro** hizo que la máquina guarde **todo**: también los puntos de la partida. Tomi deja una partida a medias, vuelve al otro día, y arranca con los puntos de ayer. —¡Así no vale!

#### Gheco sugiere
`partialize` («guardar una parte») elige qué se guarda. El récord, sí; los puntos de la partida, no. (En el código, `Math.max(a, b)` da el mayor de los dos.)

```tsx
{ name: 'arcade', partialize: (s) => ({ record: s.record }) }
```

#### Desafío
Guardá solo el récord.

#### Pasos
1. En las opciones de `persist`, agregá `partialize: (s) => ({ record: s.record })`.
2. Tocá **Ejecutar**. Después de jugar dos veces, lo guardado tiene que tener solo el récord, `20`.

#### Eventos
```
click button
click button
```

#### Estado
```
local arcade
```

#### Código inicial
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = { puntos: number; record: number; jugar: () => void };

const useArcade = create<Arcade>()(
  persist(
    (set) => ({
      puntos: 0,
      record: 0,
      jugar: () => set((s) => ({ puntos: s.puntos + 10, record: Math.max(s.record, s.puntos + 10) })),
    }),
    { name: 'arcade' },
  ),
);

export default function Maquina() {
  const jugar = useArcade((s) => s.jugar);
  return <button onClick={jugar}>Jugar</button>;
}
```

#### Salida esperada
```
── Estado ──
local arcade: {"state":{"record":20},"version":0}
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = { puntos: number; record: number; jugar: () => void };

const useArcade = create<Arcade>()(
  persist(
    (set) => ({
      puntos: 0,
      record: 0,
      jugar: () => set((s) => ({ puntos: s.puntos + 10, record: Math.max(s.record, s.puntos + 10) })),
    }),
    { name: 'arcade', partialize: (s) => ({ record: s.record }) },
  ),
);

export default function Maquina() {
  const jugar = useArcade((s) => s.jugar);
  return <button onClick={jugar}>Jugar</button>;
}
```

#### Al superarla
La cajita de memoria de la máquina se achica: ahora guarda una sola cosa, el récord. Tomi empieza una partida nueva, desde cero, como debe ser.

#### Imagen
- Una máquina de arcade con una cajita de memoria chiquita que guarda solo un número; en la pantalla, una partida que empieza en cero.
- Tomi (11 años, buzo celeste con capucha, auriculares) sonríe, conforme.
- Un ogro de vidrio rajado se va con una bolsa de puntos viejos; Vex (androide de vitral con piernas) y Gheco.

### Micro-misión R04-N05-P4 · Cada máquina, su cajita

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Lía
carta: Un name por almacén | dos almacenes con el mismo name se pisan · cada uno, su clave
recompensa: xp 15, monedas 3
```

#### Escena
Lía nota algo raro: el récord de la máquina de **carreras** aparece en la de **puzles**. Las dos máquinas guardan en la **misma** cajita.

#### Gheco sugiere
Dos almacenes con el mismo `name` escriben en la misma clave de `localStorage`: se pisan. Cada uno tiene que tener la suya:

```tsx
{ name: 'carreras' }
{ name: 'puzles' }
```

#### Desafío
Dale a cada máquina su propia clave.

#### Pasos
1. En `useCarreras`, cambiá `name: 'maquina'` por `name: 'carreras'`.
2. En `usePuzles`, por `name: 'puzles'`.
3. Tocá **Ejecutar**. Se juega una carrera y dos puzles: lo guardado tiene que ser `1` y `2`.

#### Eventos
```
click button "Carrera"
click button "Puzle"
click button "Puzle"
```

#### Estado
```
local carreras
local puzles
```

#### Código inicial
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Maquina = { partidas: number; jugar: () => void };

const useCarreras = create<Maquina>()(
  persist((set) => ({ partidas: 0, jugar: () => set((s) => ({ partidas: s.partidas + 1 })) }), { name: 'maquina' }),
);

const usePuzles = create<Maquina>()(
  persist((set) => ({ partidas: 0, jugar: () => set((s) => ({ partidas: s.partidas + 1 })) }), { name: 'maquina' }),
);

export default function Arcade() {
  const carrera = useCarreras((s) => s.jugar);
  const puzle = usePuzles((s) => s.jugar);
  return (
    <main>
      <button onClick={carrera}>Carrera</button>
      <button onClick={puzle}>Puzle</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
local carreras: {"state":{"partidas":1},"version":0}
local puzles: {"state":{"partidas":2},"version":0}
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Maquina = { partidas: number; jugar: () => void };

const useCarreras = create<Maquina>()(
  persist((set) => ({ partidas: 0, jugar: () => set((s) => ({ partidas: s.partidas + 1 })) }), { name: 'carreras' }),
);

const usePuzles = create<Maquina>()(
  persist((set) => ({ partidas: 0, jugar: () => set((s) => ({ partidas: s.partidas + 1 })) }), { name: 'puzles' }),
);

export default function Arcade() {
  const carrera = useCarreras((s) => s.jugar);
  const puzle = usePuzles((s) => s.jugar);
  return (
    <main>
      <button onClick={carrera}>Carrera</button>
      <button onClick={puzle}>Puzle</button>
    </main>
  );
}
```

#### Al superarla
Zus pega una etiqueta en cada cajita: *carreras*, *puzles*. Desde ese día, cada máquina recuerda lo suyo. Lía le gana a Tomi en los puzles, y queda guardado para siempre.

#### Imagen
- Dos máquinas de arcade, una de carreras y una de puzles, cada una con su cajita de memoria etiquetada.
- Lía (12 años, campera cerrada violeta, trenza) festeja frente a la de puzles.
- Zus (dron de vidrio y latón, un ojo ámbar) pega etiquetas; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N05-P5 · Borrar la memoria

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Bru
carta: Empezar de nuevo | primero useX.setState({ … }) vuelve al inicio · después useX.persist.clearStorage() borra la clave
recompensa: xp 15, monedas 4
```

#### Escena
Fin de temporada en el Arcade: los chicos quieren **borrar** los récords y empezar una competencia nueva. Bru no está muy convencido, pero acepta.

#### Gheco sugiere
`persist` le suma al almacén un objeto `persist` con herramientas. `setState` vuelve el almacén al principio, y `clearStorage()` borra la clave de `localStorage`:

```tsx
function borrar() {
  useArcade.setState({ record: 0 });
  useArcade.persist.clearStorage();
}
```

`setState` cambia el almacén desde afuera de las acciones, como `set`. Va **primero**: cada cambio se guarda solo, así que si borrás antes, `setState` lo vuelve a guardar.

#### Desafío
Completá la función `borrar`.

#### Pasos
1. Cambiá el `// tu borrado` por las dos líneas de arriba.
2. Tocá **Ejecutar**. Arranca con 9 guardado y se borra: tiene que decir `Récord: 0` y no quedar nada guardado.

#### Almacenamiento
```
local arcade = {"state":{"record":9},"version":0}
```

#### Eventos
```
click button
```

#### Estado
```
p
local arcade
```

#### Código inicial
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = { record: number };

const useArcade = create<Arcade>()(persist(() => ({ record: 0 }), { name: 'arcade' }));

function borrar() {
  // tu borrado
}

export default function Temporada() {
  const record = useArcade((s) => s.record);
  return (
    <main>
      <p>Récord: {record}</p>
      <button onClick={borrar}>Temporada nueva</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Récord: 0
local arcade: (no hay)
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = { record: number };

const useArcade = create<Arcade>()(persist(() => ({ record: 0 }), { name: 'arcade' }));

function borrar() {
  useArcade.setState({ record: 0 });
  useArcade.persist.clearStorage();
}

export default function Temporada() {
  const record = useArcade((s) => s.record);
  return (
    <main>
      <p>Récord: {record}</p>
      <button onClick={borrar}>Temporada nueva</button>
    </main>
  );
}
```

#### Al superarla
Los récords se borran con un suspiro de luz. Bru mira el cero un rato largo y después, decidido, va a la máquina. —Este año también lo gano yo.

#### Imagen
- Una máquina de arcade con el récord en *0* y una cajita de memoria vacía, limpia.
- Bru (8 años, campera amarilla cerrada) decidido, con la linterna de juguete en alto.
- Zus (dron de vidrio y latón, un ojo ámbar) con un paño; Vex (androide de vitral con piernas) y Gheco.

### Micro-misión R04-N05-P6 · El Arcade que no olvida

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Lía, Tomi, Bru
carta: Todo junto | persist con su name · partialize (el récord sí, la partida no) · se arranca con lo guardado
recompensa: xp 20, oro 15
```

#### Escena
Para que la tormenta no vuelva a borrar nada, Zus le pide a Vex el Núcleo del Arcade definitivo: **fichas** y **récord** se guardan; los **puntos** de la partida, no.

#### Gheco sugiere
Juntá lo del nodo:
- `persist` con `name: 'arcade'`;
- `partialize` que devuelve `fichas` y `record`.

La prueba arranca con 4 fichas y récord 30 guardados.

#### Desafío
Agregale `persist` al Núcleo del Arcade, guardando fichas y récord.

#### Pasos
1. Importá `persist` y envolvé la función.
2. Opciones: `{ name: 'arcade', partialize: (s) => ({ fichas: s.fichas, record: s.record }) }`.
3. Tocá **Ejecutar**. Se juega una partida de 40 puntos: tiene que quedar guardado `3` fichas y récord `40`.

#### Almacenamiento
```
local arcade = {"state":{"fichas":4,"record":30},"version":0}
```

#### Eventos
```
click button "Jugar"
click button "+10"
click button "+10"
click button "+10"
click button "+10"
```

#### Estado
```
p
local arcade
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = {
  fichas: number;
  record: number;
  puntos: number;
  jugar: () => void;
  sumar: () => void;
};

const useArcade = create<Arcade>()((set) => ({
  fichas: 5,
  record: 0,
  puntos: 0,
  jugar: () => set((s) => ({ fichas: s.fichas - 1, puntos: 0 })),
  sumar: () => set((s) => ({ puntos: s.puntos + 10, record: Math.max(s.record, s.puntos + 10) })),
}));

export default function Arcade() {
  const { fichas, record, puntos, jugar, sumar } = useArcade();
  return (
    <main>
      <p>Fichas {fichas} · Puntos {puntos} · Récord {record}</p>
      <button onClick={jugar}>Jugar</button>
      <button onClick={sumar}>+10</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Fichas 3 · Puntos 40 · Récord 40
local arcade: {"state":{"fichas":3,"record":40},"version":0}
```

#### Solución
```tsx
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Arcade = {
  fichas: number;
  record: number;
  puntos: number;
  jugar: () => void;
  sumar: () => void;
};

const useArcade = create<Arcade>()(
  persist(
    (set) => ({
      fichas: 5,
      record: 0,
      puntos: 0,
      jugar: () => set((s) => ({ fichas: s.fichas - 1, puntos: 0 })),
      sumar: () => set((s) => ({ puntos: s.puntos + 10, record: Math.max(s.record, s.puntos + 10) })),
    }),
    { name: 'arcade', partialize: (s) => ({ fichas: s.fichas, record: s.record }) },
  ),
);

export default function Arcade() {
  const { fichas, record, puntos, jugar, sumar } = useArcade();
  return (
    <main>
      <p>Fichas {fichas} · Puntos {puntos} · Récord {record}</p>
      <button onClick={jugar}>Jugar</button>
      <button onClick={sumar}>+10</button>
    </main>
  );
}
```

#### Al superarla
Esa noche vuelve la tormenta. El Núcleo se apaga un instante, y cuando vuelve, las fichas y los récords del Arcade siguen ahí, intactos. Los chicos, que se habían quedado a esperar, gritan de alegría. Zus da tres vueltas en el aire, cosa que nunca hace.

#### Imagen
- El Arcade de Luz de noche, con relámpagos afuera y las pantallas encendidas mostrando récords.
- Lía, Tomi y Bru (campera violeta, buzo celeste, campera amarilla; ropa cerrada) gritan de alegría.
- Zus (dron de vidrio y latón, un ojo ámbar) dando vueltas en el aire; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

## R04-N06 · Tipos, partes y el Núcleo afuera de React

```meta
tipo: tema
padre: R04-N05
precio: 10
criatura: goblin
temas: react.store
usa: cal.tipos, js.modulos
```

### Crónica

El Núcleo crece. Cada barrio pide su parte: la energía, las fichas del Arcade, los carteles, el tranvía. Zus ya no da abasto, y el almacén es un único bloque enorme que nadie se anima a tocar.

—El Vidriero lo pensó en **partes** —dice Zus, mostrándole a Vex unos planos viejos—. Cada parte, su cuaderno. Y todas juntas, un solo Núcleo. Además… —baja la voz— el Núcleo no es solo para los carteles. Las máquinas de afuera también le pueden **preguntar** y **escuchar**.

### Objetivos

- Tipar el almacén: el tipo con sus datos y sus acciones, y que TypeScript avise si algo no encaja.
- Partir un almacén grande en **partes** (*slices*) con `StateCreator`, y juntarlas en uno solo.
- Leer y cambiar el almacén **afuera** de las piezas: `getState()` y `setState()`.
- **Escuchar** los cambios con `subscribe`.

### Antes de empezar

- R04-N01 a R04-N05.
- R01: tipos, `type` y funciones tipadas. Los tipos que se combinan con `&` (intersección) están en el Mirador (TypeScript), R02.

### Explicación

#### El tipo del almacén
```tsx
type Arcade = {
  fichas: number;
  usar: () => void;
  comprar: (cuantas: number) => void;
};

const useArcade = create<Arcade>()((set) => ({ … }));
```
Con `create<Arcade>()`, TypeScript revisa que el almacén tenga **todo** lo del tipo, y que cada acción se llame con lo que corresponde: `comprar('cinco')` no compila.

#### Partes que se juntan
```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number; cargar: () => void };
type Fichas = { fichas: number; usar: () => void };
type Ciudad = Energia & Fichas;            // las dos partes juntas

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = (set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
});

const crearFichas: StateCreator<Ciudad, [], [], Fichas> = (set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
});

const useCiudad = create<Ciudad>()((...a) => ({
  ...crearEnergia(...a),
  ...crearFichas(...a),
}));
```
- Cada **parte** es una función como la de siempre, con su tipo: `StateCreator<TodoElAlmacén, [], [], LoQueDaEstaParte>`. (Los dos `[]` del medio son para los agregados como `persist`; acá van vacíos.)
- `Energia & Fichas` es un tipo que tiene **las dos** cosas.
- `(...a) =>` junta los tres datos que recibe la función (`set`, `get` y el almacén) y se los pasa a cada parte.
- Cada parte puede leer las **otras** con `get()`, porque su `get` es el de todo el almacén.

Cada parte puede ir en su propio archivo, y el almacén las junta.

#### Afuera de las piezas
```tsx
useArcade.getState().fichas;          // leer, sin gancho
useArcade.getState().usar();          // llamar a una acción
useArcade.setState({ fichas: 10 });   // cambiar, desde afuera
```
Sirve en funciones comunes, temporizadores o código que no es una pieza.

#### Escuchar
```tsx
const dejar = useArcade.subscribe((estado, anterior) => {
  console.log('fichas:', anterior.fichas, '→', estado.fichas);
});
```
`subscribe` llama a la función en **cada** cambio, con el estado nuevo y el anterior. Devuelve una función para dejar de escuchar (si lo usás adentro de un efecto, va en la limpieza).

### Código de ejemplo

```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number; cargar: () => void };
type Carteles = { encendidos: number; encender: () => void };
type Ciudad = Energia & Carteles;

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = (set) => ({
  energia: 20,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
});

const crearCarteles: StateCreator<Ciudad, [], [], Carteles> = (set, get) => ({
  encendidos: 0,
  encender: () => {
    if (get().energia < 10) return;
    set((s) => ({ encendidos: s.encendidos + 1, energia: s.energia - 10 }));
  },
});

const useCiudad = create<Ciudad>()((...a) => ({ ...crearEnergia(...a), ...crearCarteles(...a) }));

useCiudad.subscribe((s) => console.log('Zus anota: energía', s.energia, 'carteles', s.encendidos));

export default function App() {
  const { energia, encendidos, cargar, encender } = useCiudad();
  return (
    <main>
      <p>{energia} de energía, {encendidos} carteles</p>
      <button onClick={cargar}>Cargar</button>
      <button onClick={encender}>Encender un cartel</button>
    </main>
  );
}
```

### ¿Para qué sirve?

En una app grande, el almacén se parte por temas (el usuario, el carrito, las preferencias, la partida), cada parte en su archivo, y los tipos avisan si algo no encaja. `getState` y `subscribe` sirven para lo que no es una pieza: guardar un registro, mandar estadísticas, avisarle algo a otra biblioteca.

### Errores habituales

**Goblin: al almacén le falta algo de su tipo.** TypeScript lo marca en el `create`. (Si sobra algo que el tipo no tiene, no siempre avisa: agregá al tipo todo lo nuevo.)

**Usar `getState` adentro de una pieza para mostrar algo.** No se redibuja cuando cambia: en una pieza, siempre el gancho con selector.

**Olvidarse de dejar de escuchar.** Un `subscribe` adentro de un efecto sin limpieza deja oyentes fantasma (como los relojes de las Avenidas).

### Referencias

- [Guía de TypeScript](https://zustand.docs.pmnd.rs/guides/typescript) (en inglés).
- [Partir el almacén en partes](https://zustand.docs.pmnd.rs/guides/slices-pattern) (en inglés).

### Micro-misión R04-N06-P1 · La perilla del plano

```meta
lugar: La sala de planos del Núcleo
personajes: Vex, Gheco, Zus
criatura: goblin
carta: El tipo manda | create<Tipo>() revisa que el almacén tenga todo lo del tipo · si el plano la tiene, el Núcleo también
recompensa: xp 10, oro 10
```

#### Escena
Zus anotó una perilla nueva en el plano del Núcleo (el tipo), **vaciar**, pero se olvidó de construirla. Un **goblin** se ofrece a fabricarla él, «barata, barata».

#### Gheco sugiere
Con `create<Nucleo>()`, TypeScript compara el almacén con el tipo. Si el tipo dice que hay una acción `vaciar` y el almacén no la tiene, **no compila**: falta una perilla.

```tsx
vaciar: () => set({ energia: 0 }),
```

Esta micro-misión solo revisa los tipos: tiene que quedar `Compila sin errores`.

#### Desafío
Construí la acción `vaciar` en el almacén.

#### Pasos
1. Tocá **Ejecutar**: sale un error en la línea del `create`, porque falta `vaciar`.
2. Debajo de `cargar`, agregá `vaciar: () => set({ energia: 0 }),`.
3. Tocá **Ejecutar**. Tiene que decir `Compila sin errores`.

#### Compilador
```
sí
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = {
  energia: number;
  cargar: () => void;
  vaciar: () => void;
};

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

export default function Sala() {
  const energia = useNucleo((s) => s.energia);
  return <p>{energia}</p>;
}
```

#### Salida esperada
```
Compila sin errores
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = {
  energia: number;
  cargar: () => void;
  vaciar: () => void;
};

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
  vaciar: () => set({ energia: 0 }),
}));

export default function Sala() {
  const energia = useNucleo((s) => s.energia);
  return <p>{energia}</p>;
}
```

#### Al superarla
La perilla *vaciar* aparece en el tablero, igualita a la del plano. El goblin guarda su perilla trucha y se va: no hacía falta.

#### Imagen
- Una mesa con planos de luz del Núcleo y, al lado, el tablero con una perilla nueva igual a la del plano.
- Un goblin de vidrio que se va con una perilla trucha bajo el brazo.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) avergonzado; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) atornilla la perilla; Gheco.

### Micro-misión R04-N06-P2 · Cinco no es «cinco»

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Tomi
criatura: goblin
carta: Acciones tipadas | comprar: (cuantas: number) => void · comprar('cinco') no compila · TypeScript revisa cada llamada
recompensa: xp 10, oro 10
```

#### Escena
Tomi programó el botón de comprar fichas y escribió la cantidad **con letras**. Un **goblin** se frota las manos: con eso, la máquina sumaría cualquier cosa.

#### Gheco sugiere
Como el tipo dice `comprar: (cuantas: number) => void`, TypeScript revisa cada llamada: `comprar('cinco')` no compila. Va el número: `comprar(5)`.

#### Desafío
Arreglá la llamada a `comprar`.

#### Pasos
1. Tocá **Ejecutar**: sale un error en la línea del botón.
2. Cambiá `comprar('cinco')` por `comprar(5)`.
3. Tocá **Ejecutar**. Tiene que decir `Compila sin errores`.

#### Compilador
```
sí
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; comprar: (cuantas: number) => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 0,
  comprar: (cuantas) => set((s) => ({ fichas: s.fichas + cuantas })),
}));

export default function Mostrador() {
  const comprar = useArcade((s) => s.comprar);
  return <button onClick={() => comprar('cinco')}>Comprar 5</button>;
}
```

#### Salida esperada
```
Compila sin errores
```

#### Solución
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; comprar: (cuantas: number) => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 0,
  comprar: (cuantas) => set((s) => ({ fichas: s.fichas + cuantas })),
}));

export default function Mostrador() {
  const comprar = useArcade((s) => s.comprar);
  return <button onClick={() => comprar(5)}>Comprar 5</button>;
}
```

#### Al superarla
El botón de comprar ahora dice *5* con un número de verdad. El goblin, que esperaba sumar *cinco* letras a las fichas, se queda con las manos vacías.

#### Imagen
- Un mostrador de fichas del Arcade con un botón que dice *Comprar 5*.
- Tomi (11 años, buzo celeste con capucha, auriculares) se ríe de su error.
- Un goblin de vidrio con un cartelito que dice *cinco*, decepcionado; Vex (androide de vitral con piernas) y Gheco.

### Micro-misión R04-N06-P3 · Dos cuadernos, un Núcleo

```meta
lugar: La sala de planos del Núcleo
personajes: Vex, Gheco, Zus
carta: Partes | const crearX: StateCreator<Todo, [], [], X> = (set) => ({ … }) · create<Todo>()((...a) => ({ ...crearX(...a), ...crearY(...a) }))
recompensa: xp 15, monedas 3
```

#### Escena
En los planos del Vidriero, el Núcleo está dibujado en **cuadernos**: uno para la energía, otro para las fichas. Zus ya pasó a limpio el de la energía; falta el de las fichas, y juntarlos.

#### Gheco sugiere
Cada parte tiene su tipo y su función, con `StateCreator`:

```tsx
const crearFichas: StateCreator<Ciudad, [], [], Fichas> = (set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
});
```

`StateCreator<Ciudad, [], [], Fichas>` es el tipo de una función que arma **una parte**: el almacén entero es `Ciudad` y esta parte, `Fichas` (los dos `[]` del medio quedan vacíos). `Energia & Fichas` junta los dos tipos en uno.

Y el almacén las junta: `create<Ciudad>()((...a) => ({ ...crearEnergia(...a), ...crearFichas(...a) }))`. `(...a)` recibe todos los parámetros (`set`, `get`…) y se los pasa iguales a cada parte.

#### Desafío
Escribí la parte de las fichas y juntá las dos.

#### Pasos
1. Cambiá el `___` de `crearFichas` por la función de arriba (sin la primera parte, que ya está).
2. En el `create`, agregá `...crearFichas(...a),` debajo de `...crearEnergia(...a),`.
3. Tocá **Ejecutar**. Carga una vez y usa una ficha: `10 de energía, 2 fichas`.

#### Eventos
```
click button "Cargar"
click button "Usar ficha"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number; cargar: () => void };
type Fichas = { fichas: number; usar: () => void };
type Ciudad = Energia & Fichas;

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = (set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
});

const crearFichas: StateCreator<Ciudad, [], [], Fichas> = ___;

const useCiudad = create<Ciudad>()((...a) => ({
  ...crearEnergia(...a),
}));

export default function App() {
  const { energia, fichas, cargar, usar } = useCiudad();
  return (
    <main>
      <p>{energia} de energía, {fichas} fichas</p>
      <button onClick={cargar}>Cargar</button>
      <button onClick={usar}>Usar ficha</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 10 de energía, 2 fichas
```

#### Solución
```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number; cargar: () => void };
type Fichas = { fichas: number; usar: () => void };
type Ciudad = Energia & Fichas;

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = (set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
});

const crearFichas: StateCreator<Ciudad, [], [], Fichas> = (set) => ({
  fichas: 3,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
});

const useCiudad = create<Ciudad>()((...a) => ({
  ...crearEnergia(...a),
  ...crearFichas(...a),
}));

export default function App() {
  const { energia, fichas, cargar, usar } = useCiudad();
  return (
    <main>
      <p>{energia} de energía, {fichas} fichas</p>
      <button onClick={cargar}>Cargar</button>
      <button onClick={usar}>Usar ficha</button>
    </main>
  );
}
```

#### Al superarla
Los dos cuadernos se encastran en el cristal del Núcleo como dos piezas de un rompecabezas. Por fuera, sigue siendo un solo Núcleo; por dentro, cada cosa está en su lugar.

#### Imagen
- Dos cuadernos de vidrio encastrándose en el cristal del Núcleo como piezas de rompecabezas, uno con un rayo dibujado y otro con fichas.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) los guía con la hélice.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) encastra el segundo; Gheco.

### Micro-misión R04-N06-P4 · El cobrador automático

```meta
lugar: La entrada del Arcade
personajes: Vex, Gheco, Zus, Ohm
carta: Afuera de las piezas | useX.getState().dato · useX.getState().accion() · para funciones comunes, no para mostrar
recompensa: xp 15, monedas 3
```

#### Escena
Ohm instaló en la entrada del Arcade un **cobrador automático**: una máquina que no es una pieza, sino una función común. Cada vez que alguien entra, cobra una ficha… si quedan. Pero no sabe cómo hablar con el Núcleo.

#### Gheco sugiere
Afuera de las piezas no se pueden usar ganchos. El almacén tiene `getState()`, que devuelve todo el estado actual, acciones incluidas:

```tsx
function cobrar() {
  if (useArcade.getState().fichas === 0) return 'Sin fichas';
  useArcade.getState().usar();
  return 'Adelante';
}
```

#### Desafío
Completá la función `cobrar`.

#### Pasos
1. En `cobrar`, cambiá el `// tu cobro` por las tres líneas de arriba.
2. Tocá **Ejecutar**. Quedan 2 fichas y entran tres: los avisos tienen que ser `Adelante`, `Adelante`, `Sin fichas`.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 2,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
}));

function cobrar(): string {
  // tu cobro
  return '';
}

export default function Entrada() {
  const [avisos, setAvisos] = useState<string[]>([]);
  return (
    <main>
      <button onClick={() => setAvisos([...avisos, cobrar()])}>Entrar</button>
      <ul>{avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Adelante
li: Adelante
li: Sin fichas
```

#### Solución
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Arcade = { fichas: number; usar: () => void };

const useArcade = create<Arcade>()((set) => ({
  fichas: 2,
  usar: () => set((s) => ({ fichas: s.fichas - 1 })),
}));

function cobrar(): string {
  if (useArcade.getState().fichas === 0) return 'Sin fichas';
  useArcade.getState().usar();
  return 'Adelante';
}

export default function Entrada() {
  const [avisos, setAvisos] = useState<string[]>([]);
  return (
    <main>
      <button onClick={() => setAvisos([...avisos, cobrar()])}>Entrar</button>
      <ul>{avisos.map((a, i) => <li key={i}>{a}</li>)}</ul>
    </main>
  );
}
```

#### Al superarla
El cobrador automático deja pasar a dos y frena al tercero con una lucecita roja: *sin fichas*. Ohm le da una palmadita. —Bien, máquina. Bien.

#### Imagen
- Un torniquete de latón en la entrada del Arcade con una lucecita roja encendida.
- Ohm (robot bajito de latón, un ojo ámbar, ruedas) le da una palmadita al torniquete.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian), Zus y Gheco miran.

### Micro-misión R04-N06-P5 · La libreta de Zus

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus
carta: subscribe | useX.subscribe((estado, anterior) => …) · se llama en cada cambio · devuelve cómo dejar de escuchar
recompensa: xp 15, monedas 4
```

#### Escena
Zus anota **todo** lo que cambia en el Núcleo en su libreta. Hasta ahora lo hacía a mano, volando de perilla en perilla. Vex le propone que el Núcleo le **avise** solo.

#### Gheco sugiere
`subscribe` («suscribirse») llama a una función en **cada** cambio del almacén, con el estado nuevo y el anterior:

```tsx
useNucleo.subscribe((estado, anterior) => {
  console.log(`Zus anota: ${anterior.energia} → ${estado.energia}`);
});
```

Va afuera de las piezas, después del `create`.

#### Desafío
Hacé que Zus anote cada cambio de energía.

#### Pasos
1. Debajo del `create`, agregá el `subscribe` de arriba.
2. Tocá **Ejecutar**. Carga dos veces: tienen que salir `0 → 10` y `10 → 20`.

#### Eventos
```
click button
click button
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

export default function Palanca() {
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}
```

#### Salida esperada
```
Zus anota: 0 → 10
Zus anota: 10 → 20
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 0,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

useNucleo.subscribe((estado, anterior) => {
  console.log(`Zus anota: ${anterior.energia} → ${estado.energia}`);
});

export default function Palanca() {
  const cargar = useNucleo((s) => s.cargar);
  return <button onClick={cargar}>Cargar</button>;
}
```

#### Al superarla
La libreta de Zus se escribe sola, renglón por renglón, cada vez que el Núcleo cambia. Zus la mira escribirse, emocionado, y por primera vez en años **descansa** la hélice.

#### Imagen
- Una libreta de luz flotando junto al cristal del Núcleo, escribiéndose sola con renglones de neón.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) posado en el piso, con la hélice quieta, emocionado.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) sonríe; Gheco lee la libreta.

### Micro-misión R04-N06-P6 · El Núcleo en partes

```meta
lugar: La sala de planos del Núcleo
personajes: Vex, Gheco, Zus, Jexa
carta: Una parte lee a otra | StateCreator<Todo, [], [], Parte> = (set, get) => … · get() ve todo el almacén · el tipo Todo = A & B
recompensa: xp 20, oro 15
```

#### Escena
Último plano: el Núcleo de la ciudad, en dos partes. La de **carteles** necesita mirar la de **energía**: encender un cartel gasta 10, y si no alcanza, no se enciende.

#### Gheco sugiere
El `get` de cada parte ve **todo** el almacén, así que la parte de carteles puede mirar la energía:

```tsx
const crearCarteles: StateCreator<Ciudad, [], [], Carteles> = (set, get) => ({
  encendidos: 0,
  encender: () => {
    if (get().energia < 10) return;
    set((s) => ({ encendidos: s.encendidos + 1, energia: s.energia - 10 }));
  },
});
```

#### Desafío
Escribí la parte de los carteles y juntala con la de energía.

#### Pasos
1. Cambiá el `___` de `crearCarteles` por la función de arriba.
2. En el `create`, agregá `...crearCarteles(...a),`.
3. Tocá **Ejecutar**. Con 20 de energía se intentan encender 3 carteles: se encienden `2`, y queda `0`.

#### Eventos
```
click button
click button
click button
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number };
type Carteles = { encendidos: number; encender: () => void };
type Ciudad = Energia & Carteles;

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = () => ({
  energia: 20,
});

const crearCarteles: StateCreator<Ciudad, [], [], Carteles> = ___;

const useCiudad = create<Ciudad>()((...a) => ({
  ...crearEnergia(...a),
}));

export default function App() {
  const energia = useCiudad((s) => s.energia);
  const encendidos = useCiudad((s) => s.encendidos);
  const encender = useCiudad((s) => s.encender);
  return (
    <main>
      <p>{encendidos} carteles, {energia} de energía</p>
      <button onClick={encender}>Encender un cartel</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 2 carteles, 0 de energía
```

#### Solución
```tsx
import { create, type StateCreator } from 'zustand';

type Energia = { energia: number };
type Carteles = { encendidos: number; encender: () => void };
type Ciudad = Energia & Carteles;

const crearEnergia: StateCreator<Ciudad, [], [], Energia> = () => ({
  energia: 20,
});

const crearCarteles: StateCreator<Ciudad, [], [], Carteles> = (set, get) => ({
  encendidos: 0,
  encender: () => {
    if (get().energia < 10) return;
    set((s) => ({ encendidos: s.encendidos + 1, energia: s.energia - 10 }));
  },
});

const useCiudad = create<Ciudad>()((...a) => ({
  ...crearEnergia(...a),
  ...crearCarteles(...a),
}));

export default function App() {
  const energia = useCiudad((s) => s.energia);
  const encendidos = useCiudad((s) => s.encendidos);
  const encender = useCiudad((s) => s.encender);
  return (
    <main>
      <p>{encendidos} carteles, {energia} de energía</p>
      <button onClick={encender}>Encender un cartel</button>
    </main>
  );
}
```

#### Al superarla
Las dos partes del Núcleo hablan entre ellas: los carteles piden, la energía responde. Jexa, que miraba desde arriba, baja un tentáculo y toca el cristal con la punta. —Ordenado como lo dejó el Vidriero. Pero el Núcleo todavía tiene una grieta. ¿La ves?

En el reflejo del cristal, Vex ve a **otra Vex**, idéntica, que le sonríe.

#### Imagen
- El cristal del Núcleo en primer plano, con dos partes de luz encastradas; en su reflejo, una segunda Vex idéntica que sonríe de forma inquietante.
- Jexa (medusa gigante de luz violeta con borde cian) toca el cristal con la punta de un tentáculo.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) mira el reflejo, sorprendida; Zus se esconde detrás de ella; Gheco.

## R04-N07 · Cuándo sí y cuándo no

```meta
tipo: tema
padre: R04-N06
precio: 10
criatura: ogre
temas: react.store, react.arquitectura
usa: react.estado, react.context, react.hooks-propios
```

### Crónica

Entusiasmada, Vex quiere meter **todo** en el Núcleo: si un menú está abierto, lo que alguien escribe en un campo, el color de cada botón. Zus la frena en seco, con la hélice cruzada.

—¡No, no, no! El Núcleo es para lo que es **de toda la ciudad**. Lo que es de un cartel solo, se queda en el cartel. Si guardás todo acá, el Núcleo se llena de cosas que no le importan a nadie, y yo tengo que anotarlas **todas**.

### Objetivos

- Decidir dónde vive cada dato: en la pieza (`useState`), en la pieza con reglas (`useReducer`), en un contexto o en el almacén.
- Dejar en la pieza lo que es solo de ella (un menú abierto, lo que se escribe en un campo antes de enviarlo).
- No guardar en el almacén lo que se calcula: calcularlo en el selector.
- Volver el almacén al principio con un estado inicial.
- Escribir ganchos propios sobre el almacén (`usePrecio(id)`).

### Antes de empezar

- R03-N05 (pensar en React) y todo el Núcleo hasta acá.

### Explicación

#### ¿Dónde vive cada dato?
| El dato… | Va en… |
|---|---|
| lo usa **una** pieza (un menú abierto, un campo antes de enviar) | `useState` en esa pieza |
| lo usa una pieza, con muchas reglas | `useReducer` en esa pieza |
| lo usan **varias piezas cercanas** | `useState` en la madre común, y props |
| lo leen **muchas piezas** y cambia **poco** (el tema, el idioma) | un contexto |
| lo usan **muchas piezas lejanas** y cambia seguido (el carrito, la partida, la sesión) | el almacén |
| se **calcula** con otros datos | en ningún lado: se calcula (en la pieza o en un selector) |

Empezá siempre por lo más simple (`useState`) y subí solo cuando hace falta.

#### Volver al principio
```tsx
const inicial = { fichas: 5, puntos: 0 };

const useArcade = create<Arcade>()((set) => ({
  ...inicial,
  reiniciar: () => set(inicial),
}));
```
Con el estado inicial en una constante, `reiniciar` lo vuelve a poner. (Las acciones no se tocan: `set` mezcla.)

#### Ganchos propios sobre el almacén
```tsx
function usePrecio(id: number) {
  return useTienda((s) => s.prismas.find((p) => p.id === id)?.precio ?? 0);
}
```
Si varias piezas eligen lo mismo con el mismo selector, un gancho propio lo escribe una vez.

#### ¿Y Redux?
**Redux** es la biblioteca de estado más vieja y conocida de React. La idea es la misma que la de `useReducer` (acciones y un reductor) en un almacén global, como Zustand. Vas a encontrarla en muchos proyectos; si sabés `useReducer` y Zustand, la vas a entender enseguida.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Carrito = { items: string[]; agregar: (p: string) => void; vaciar: () => void };

const useCarrito = create<Carrito>()((set) => ({
  items: [],
  agregar: (p) => set((s) => ({ items: [...s.items, p] })),
  vaciar: () => set({ items: [] }),
}));

function Encabezado() {
  const cuantos = useCarrito((s) => s.items.length);   // se calcula
  return <header>Carrito: {cuantos}</header>;
}

function Formulario() {
  const [texto, setTexto] = useState('');                // solo de esta pieza
  const agregar = useCarrito((s) => s.agregar);
  return (
    <form onSubmit={(e) => { e.preventDefault(); agregar(texto); setTexto(''); }}>
      <input value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button>Agregar</button>
    </form>
  );
}

export default function App() {
  return <main><Encabezado /><Formulario /></main>;
}
```

### ¿Para qué sirve?

Saber dónde va cada dato es lo que separa una app fácil de cambiar de una que nadie quiere tocar. Un almacén lleno de cosas que no son de todos se vuelve tan desordenado como las props de mano en mano.

### Errores habituales

**Ogro: guardar en el almacén lo que se calcula.** Dos verdades que se separan. Calculalo.

**Todo al almacén.** Un menú abierto o un campo a medio escribir en el almacén redibujan y ensucian el Núcleo. Dejalos en la pieza.

**Copiar el almacén en un `useState`.** Te quedás con una foto vieja (el truco del Gemelo de Espejo, que viene ahora).

### Referencias

- [Elegir la estructura del estado](https://es.react.dev/learn/choosing-the-state-structure) (en castellano).
- [Reiniciar el estado](https://zustand.docs.pmnd.rs/guides/how-to-reset-state) (en inglés).

### Micro-misión R04-N07-P1 · El menú que no es de nadie más

```meta
lugar: La sala de control del Núcleo
personajes: Vex, Gheco, Zus
carta: Lo de una pieza, en la pieza | un menú abierto lo usa solo el menú · useState en esa pieza · el almacén, para lo de todos
recompensa: xp 10, oro 10
```

#### Escena
Vex había guardado en el Núcleo si el **menú** de la sala está abierto o cerrado. Zus protesta: eso no le importa a nadie más que al menú.

#### Gheco sugiere
`abierto` lo usa **solo** `Menu`: tiene que vivir ahí, con `useState`.

```tsx
function Menu() {
  const [abierto, setAbierto] = useState(false);
  …
}
```

En el tablero de piezas se va a ver el estado de `Menu`. (`<nav>` es la etiqueta de un menú de navegación.)

#### Desafío
Sacá `abierto` del almacén y ponelo en `Menu`.

#### Pasos
1. En el almacén y en su tipo, borrá `abierto` y `alternar`.
2. En `Menu`, cambiá las dos líneas de `useSala` por `const [abierto, setAbierto] = useState(false);`.
3. En el botón: `onClick={() => setAbierto(!abierto)}`.
4. Tocá **Ejecutar**. En las piezas, `Menu` tiene que mostrar su estado: `true`.

#### Eventos
```
click button
```

#### Estado
```
li #
componentes
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Sala = { energia: number; abierto: boolean; alternar: () => void };

const useSala = create<Sala>()((set) => ({
  energia: 40,
  abierto: false,
  alternar: () => set((s) => ({ abierto: !s.abierto })),
}));

function Menu() {
  const abierto = useSala((s) => s.abierto);
  const alternar = useSala((s) => s.alternar);
  return (
    <nav>
      <button onClick={alternar}>Menú</button>
      {abierto && <ul><li>Energía</li><li>Carteles</li></ul>}
    </nav>
  );
}

export default function App() {
  return <Menu />;
}
```

#### Salida esperada
```
── Estado ──
li #: 2
componentes: App
componentes:   Menu estado: true
```

#### Solución
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Sala = { energia: number };

const useSala = create<Sala>()(() => ({
  energia: 40,
}));

function Menu() {
  const [abierto, setAbierto] = useState(false);
  return (
    <nav>
      <button onClick={() => setAbierto(!abierto)}>Menú</button>
      {abierto && <ul><li>Energía</li><li>Carteles</li></ul>}
    </nav>
  );
}

export default function App() {
  return <Menu />;
}
```

#### Al superarla
El menú se abre y se cierra por su cuenta, sin molestar al Núcleo. Zus borra un renglón de su libreta con alivio: una cosa menos que anotar.

#### Imagen
- Un menú de luz desplegado en la sala de control, con dos opciones.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) borra un renglón de su libreta con alivio.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) toca el menú; Gheco.

### Micro-misión R04-N07-P2 · El ogro del total guardado

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, Zus, la señora Lumen
criatura: ogre
carta: Se calcula en el selector | useCarrito((s) => s.items.length) · no guardar el total · nunca se separa
recompensa: xp 10, oro 10
```

#### Escena
Lumen conectó su carrito al Núcleo, pero un **ogro** le guardó la **cantidad** aparte. Al sacar un prisma, la lista se achica y la cantidad no.

#### Gheco sugiere
La cantidad **se calcula**: es `items.length`. En el selector:

```tsx
const cuantos = useCarrito((s) => s.items.length);
```

#### Desafío
Sacá `cuantos` del almacén y calculalo en el selector.

#### Pasos
1. Tocá **Ejecutar**: después de agregar dos y sacar uno, dice `2`.
2. En el tipo y en el almacén, borrá `cuantos`, y en `agregar` borrá `cuantos: s.cuantos + 1`.
3. En `Encabezado`, cambiá el selector por `(s) => s.items.length`.
4. Tocá **Ejecutar**. Tiene que decir `Carrito: 1`.

#### Eventos
```
click button "Agregar"
click button "Agregar"
click button "Sacar"
```

#### Estado
```
header
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Carrito = { items: string[]; cuantos: number; agregar: (p: string) => void; sacar: () => void };

const useCarrito = create<Carrito>()((set) => ({
  items: [],
  cuantos: 0,
  agregar: (p) => set((s) => ({ items: [...s.items, p], cuantos: s.cuantos + 1 })),
  sacar: () => set((s) => ({ items: s.items.slice(0, -1) })),
}));

function Encabezado() {
  const cuantos = useCarrito((s) => s.cuantos);
  return <header>Carrito: {cuantos}</header>;
}

function Botones() {
  const agregar = useCarrito((s) => s.agregar);
  const sacar = useCarrito((s) => s.sacar);
  return (
    <div>
      <button onClick={() => agregar('cian')}>Agregar</button>
      <button onClick={sacar}>Sacar</button>
    </div>
  );
}

export default function App() {
  return <main><Encabezado /><Botones /></main>;
}
```

#### Salida esperada
```
── Estado ──
header: Carrito: 1
```

#### Solución
```tsx
import { create } from 'zustand';

type Carrito = { items: string[]; agregar: (p: string) => void; sacar: () => void };

const useCarrito = create<Carrito>()((set) => ({
  items: [],
  agregar: (p) => set((s) => ({ items: [...s.items, p] })),
  sacar: () => set((s) => ({ items: s.items.slice(0, -1) })),
}));

function Encabezado() {
  const cuantos = useCarrito((s) => s.items.length);
  return <header>Carrito: {cuantos}</header>;
}

function Botones() {
  const agregar = useCarrito((s) => s.agregar);
  const sacar = useCarrito((s) => s.sacar);
  return (
    <div>
      <button onClick={() => agregar('cian')}>Agregar</button>
      <button onClick={sacar}>Sacar</button>
    </div>
  );
}

export default function App() {
  return <main><Encabezado /><Botones /></main>;
}
```

#### Al superarla
El encabezado del puesto dice *Carrito: 1*, justo lo que hay. Lumen se acomoda los anteojos de prisma. —Esto ya lo habíamos arreglado en mi cartel viejo, ¿no? —Sí —dice Vex—. El ogro es el mismo; el Núcleo, no.

#### Imagen
- El puesto de Lumen con un encabezado de neón que dice *Carrito: 1* y un carrito de vidrio con un solo prisma.
- La señora Lumen (anteojos de prisma, chal violeta, delantal con prismas) se acomoda los anteojos.
- Un ogro de vidrio rajado se va; Vex (androide de vitral con piernas) y Gheco.

### Micro-misión R04-N07-P3 · Temporada nueva

```meta
lugar: El Arcade de Luz
personajes: Vex, Gheco, Zus, Lía
carta: Reiniciar | const inicial = { … } · create(() => ({ ...inicial, reiniciar: () => set(inicial) })) · las acciones no se tocan
recompensa: xp 15, monedas 3
```

#### Escena
Lía quiere un botón para **reiniciar** la máquina: fichas y puntos al principio. Vex escribe los valores de nuevo a mano en la acción… y Zus le marca que si algún día cambian los iniciales, va a tener que cambiarlos en dos lugares.

#### Gheco sugiere
Guardá el estado inicial en una constante y usala dos veces: al crear y al reiniciar.

```tsx
const inicial = { fichas: 5, puntos: 0 };

const useArcade = create<Arcade>()((set) => ({
  ...inicial,
  reiniciar: () => set(inicial),
}));
```

`set(inicial)` mezcla: las acciones quedan como estaban.

#### Desafío
Usá la constante `inicial` en el almacén y en `reiniciar`.

#### Pasos
1. En el almacén, cambiá `fichas: 5, puntos: 0,` por `...inicial,`.
2. Cambiá el `___` de `reiniciar` por `() => set(inicial)`.
3. Tocá **Ejecutar**. Juega dos veces y reinicia: `Fichas 5, puntos 0`.

#### Eventos
```
click button "Jugar"
click button "Jugar"
click button "Reiniciar"
```

#### Estado
```
p
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; puntos: number; jugar: () => void; reiniciar: () => void };

const inicial = { fichas: 5, puntos: 0 };

const useArcade = create<Arcade>()((set) => ({
  fichas: 5,
  puntos: 0,
  jugar: () => set((s) => ({ fichas: s.fichas - 1, puntos: s.puntos + 10 })),
  reiniciar: ___,
}));

export default function Maquina() {
  const { fichas, puntos, jugar, reiniciar } = useArcade();
  return (
    <main>
      <p>Fichas {fichas}, puntos {puntos}</p>
      <button onClick={jugar}>Jugar</button>
      <button onClick={reiniciar}>Reiniciar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Fichas 5, puntos 0
```

#### Solución
```tsx
import { create } from 'zustand';

type Arcade = { fichas: number; puntos: number; jugar: () => void; reiniciar: () => void };

const inicial = { fichas: 5, puntos: 0 };

const useArcade = create<Arcade>()((set) => ({
  ...inicial,
  jugar: () => set((s) => ({ fichas: s.fichas - 1, puntos: s.puntos + 10 })),
  reiniciar: () => set(inicial),
}));

export default function Maquina() {
  const { fichas, puntos, jugar, reiniciar } = useArcade();
  return (
    <main>
      <p>Fichas {fichas}, puntos {puntos}</p>
      <button onClick={jugar}>Jugar</button>
      <button onClick={reiniciar}>Reiniciar</button>
    </main>
  );
}
```

#### Al superarla
La máquina vuelve a *Fichas 5, puntos 0* con un sonido de campanita. Lía ya está lista para la próxima. Zus anota los valores iniciales una sola vez, en un solo lugar.

#### Imagen
- Una máquina de arcade con la pantalla en *Fichas 5, puntos 0* y una campanita de luz sonando.
- Lía (12 años, campera cerrada violeta, trenza) con las manos en los controles, lista.
- Zus (dron de vidrio y latón, un ojo ámbar) anota; Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N07-P4 · Escribir antes de enviar

```meta
lugar: El buzón de la plaza
personajes: Vex, Gheco, Zus
carta: El campo, en la pieza | lo que se escribe es de la pieza (useState) · al enviar, recién la acción del almacén · y se vacía el campo
recompensa: xp 15, monedas 3
```

#### Escena
En el buzón de la plaza, la gente deja pedidos para el Núcleo. Vex había guardado en el Núcleo **cada letra** que se escribía en el campo. Zus casi se desmaya: la libreta se llenó de letras sueltas.

#### Gheco sugiere
Lo que se escribe en el campo es de la pieza, hasta que se **envía**. Recién ahí va al almacén:

```tsx
const [texto, setTexto] = useState('');
const agregar = usePedidos((s) => s.agregar);

<form onSubmit={(e) => { e.preventDefault(); agregar(texto); setTexto(''); }}>
```

#### Desafío
Sacá el texto del almacén y ponelo en `Buzon`.

#### Pasos
1. En el tipo y el almacén, borrá `texto` y `escribir`, y en `agregar`, dejá solo la lista (que reciba `texto` como parámetro).
2. En `Buzon`: `const [texto, setTexto] = useState('');`, el `onChange` con `setTexto`, y al enviar, `agregar(texto)` y `setTexto('')`.
3. Tocá **Ejecutar**. Se envía *Más luz en la plaza*: tiene que quedar en la lista, el campo vacío, y en las piezas, el estado de `Buzon`.

#### Eventos
```
escribir #pedido Más luz en la plaza
enviar form
```

#### Estado
```
li
#pedido @value
componentes
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Pedidos = { lista: string[]; texto: string; escribir: (t: string) => void; agregar: () => void };

const usePedidos = create<Pedidos>()((set) => ({
  lista: [],
  texto: '',
  escribir: (t) => set({ texto: t }),
  agregar: () => set((s) => ({ lista: [...s.lista, s.texto], texto: '' })),
}));

function Buzon() {
  const texto = usePedidos((s) => s.texto);
  const escribir = usePedidos((s) => s.escribir);
  const agregar = usePedidos((s) => s.agregar);
  return (
    <form onSubmit={(e) => { e.preventDefault(); agregar(); }}>
      <input id="pedido" value={texto} onChange={(e) => escribir(e.target.value)} />
      <button>Enviar</button>
    </form>
  );
}

function Lista() {
  const lista = usePedidos((s) => s.lista);
  return <ul>{lista.map((p) => <li key={p}>{p}</li>)}</ul>;
}

export default function App() {
  return <main><Buzon /><Lista /></main>;
}
```

#### Salida esperada
```
── Estado ──
li: Más luz en la plaza
#pedido @value: (vacío)
componentes: App
componentes:   Buzon estado: ''
componentes:   Lista
```

#### Solución
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Pedidos = { lista: string[]; agregar: (texto: string) => void };

const usePedidos = create<Pedidos>()((set) => ({
  lista: [],
  agregar: (texto) => set((s) => ({ lista: [...s.lista, texto] })),
}));

function Buzon() {
  const [texto, setTexto] = useState('');
  const agregar = usePedidos((s) => s.agregar);
  return (
    <form onSubmit={(e) => { e.preventDefault(); agregar(texto); setTexto(''); }}>
      <input id="pedido" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <button>Enviar</button>
    </form>
  );
}

function Lista() {
  const lista = usePedidos((s) => s.lista);
  return <ul>{lista.map((p) => <li key={p}>{p}</li>)}</ul>;
}

export default function App() {
  return <main><Buzon /><Lista /></main>;
}
```

#### Al superarla
El pedido entra al Núcleo de una sola vez, entero: *Más luz en la plaza*. La libreta de Zus, por fin, deja de llenarse de letras sueltas.

#### Imagen
- Un buzón de vidrio en la plaza con un pedido de luz entrando como una carta brillante.
- Zus (dron de vidrio y latón, un ojo ámbar) tira a la basura un montón de letras sueltas.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) escribe en el buzón; Gheco.

### Micro-misión R04-N07-P5 · La receta del precio

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, la señora Lumen
carta: Ganchos sobre el almacén | function usePrecio(id) { return useTienda((s) => …) } · el selector, escrito una vez · cada pieza lo usa con su dato
recompensa: xp 15, monedas 4
```

#### Escena
En el puesto de Lumen, muchas piezas buscan el **precio** de un prisma por su número: la fila, el carrito, la vidriera. Cada una escribe el mismo selector largo.

#### Gheco sugiere
Un gancho propio (R03-N04) puede usar el almacén por dentro:

```tsx
function usePrecio(id: number) {
  return useTienda((s) => s.prismas.find((p) => p.id === id)?.precio ?? 0);
}
```

`?.precio ?? 0`: si no encuentra el prisma, `0`.

#### Desafío
Escribí `usePrecio` y usalo en `Etiqueta`.

#### Pasos
1. Completá `usePrecio` con el `return` de arriba.
2. En `Etiqueta`, cambiá el `___` por `usePrecio(id)`.
3. Tocá **Ejecutar**. Las etiquetas tienen que decir `3`, `9` y `0`.

#### Estado
```
li
```

#### Código inicial
```tsx
import { create } from 'zustand';

type Prisma = { id: number; nombre: string; precio: number };
type Tienda = { prismas: Prisma[] };

const useTienda = create<Tienda>()(() => ({
  prismas: [
    { id: 1, nombre: 'Cian', precio: 3 },
    { id: 2, nombre: 'Dorado', precio: 9 },
  ],
}));

function usePrecio(id: number) {
  // tu receta
}

function Etiqueta({ id }: { id: number }) {
  const precio = ___;
  return <li>Prisma {id}: {precio}</li>;
}

export default function Vidriera() {
  return (
    <ul>
      <Etiqueta id={1} />
      <Etiqueta id={2} />
      <Etiqueta id={7} />
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Prisma 1: 3
li: Prisma 2: 9
li: Prisma 7: 0
```

#### Solución
```tsx
import { create } from 'zustand';

type Prisma = { id: number; nombre: string; precio: number };
type Tienda = { prismas: Prisma[] };

const useTienda = create<Tienda>()(() => ({
  prismas: [
    { id: 1, nombre: 'Cian', precio: 3 },
    { id: 2, nombre: 'Dorado', precio: 9 },
  ],
}));

function usePrecio(id: number) {
  return useTienda((s) => s.prismas.find((p) => p.id === id)?.precio ?? 0);
}

function Etiqueta({ id }: { id: number }) {
  const precio = usePrecio(id);
  return <li>Prisma {id}: {precio}</li>;
}

export default function Vidriera() {
  return (
    <ul>
      <Etiqueta id={1} />
      <Etiqueta id={2} />
      <Etiqueta id={7} />
    </ul>
  );
}
```

#### Al superarla
Las etiquetas de la vidriera se encienden con sus precios; la del prisma 7, que no existe, dice *0* tranquila. Lumen pega la receta en la pared de su puesto, al lado de la del té.

#### Imagen
- Una vidriera de prismas con etiquetas de luz: *3*, *9* y *0*.
- La señora Lumen (anteojos de prisma, chal violeta, delantal con prismas) pega una tarjeta de receta en la pared.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión R04-N07-P6 · La tienda de Lumen con Núcleo

```meta
lugar: El puesto de la señora Lumen
personajes: Vex, Gheco, Zus, la señora Lumen
carta: Cada dato en su lugar | el carrito, en el almacén (lo usan piezas lejanas) · el buscador, en la pieza · el total, calculado
recompensa: xp 20, oro 15
```

#### Escena
Lumen quiere el cartel definitivo: un **encabezado** con cuántos prismas llevás y el total, una **lista** con buscador, y un botón **Llevar** en cada fila. Las piezas están lejos unas de otras. Vex decide dónde va cada dato antes de escribir.

#### Gheco sugiere
- **El carrito**: lo usan el encabezado y las filas, lejos: en el **almacén**.
- **El texto del buscador**: solo lo usa la lista: `useState` en la lista.
- **Cuántos y el total**: se **calculan** en el selector del encabezado.

Para el total con un selector que devuelve un número:
```tsx
const total = useCarrito((s) => s.items.reduce((suma, p) => suma + p.precio, 0));
```
`reduce` arranca en `0` (el último dato) y va sumando el precio de cada uno a `suma`.

#### Desafío
Completá el almacén del carrito y las dos piezas.

#### Pasos
1. En el almacén, escribí `agregar: (p) => set((s) => ({ items: [...s.items, p] })),`.
2. En `Encabezado`, calculá `cuantos` (con `items.length`) y `total` (con el `reduce` de arriba), cada uno con su selector.
3. En `Lista`, creá el estado `texto` y filtrá `prismas` con `includes(texto)`. Tomá `agregar` del almacén para el botón **Llevar**.
4. Tocá **Ejecutar**. Llevando el cian y el dorado: `2 prismas, 12 de total`.

#### Eventos
```
click li:nth-child(1) button
escribir #buscar Dor
click li:nth-child(1) button
```

#### Estado
```
header
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Prisma = { id: number; nombre: string; precio: number };
type Carrito = { items: Prisma[]; agregar: (p: Prisma) => void };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

const useCarrito = create<Carrito>()((set) => ({
  items: [],
  agregar: ___,
}));

function Encabezado() {
  // cuantos y total
  return <header>{cuantos} prismas, {total} de total</header>;
}

function Lista() {
  // texto, visibles y agregar
  return (
    <section>
      <input id="buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <ul>
        {visibles.map((p) => <li key={p.id}>{p.nombre} <button onClick={() => agregar(p)}>Llevar</button></li>)}
      </ul>
    </section>
  );
}

export default function Tienda() {
  return <main><Encabezado /><Lista /></main>;
}
```

#### Salida esperada
```
── Estado ──
header: 2 prismas, 12 de total
```

#### Solución
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Prisma = { id: number; nombre: string; precio: number };
type Carrito = { items: Prisma[]; agregar: (p: Prisma) => void };

const prismas: Prisma[] = [
  { id: 1, nombre: 'Cian', precio: 3 },
  { id: 2, nombre: 'Violeta', precio: 4 },
  { id: 3, nombre: 'Dorado', precio: 9 },
];

const useCarrito = create<Carrito>()((set) => ({
  items: [],
  agregar: (p) => set((s) => ({ items: [...s.items, p] })),
}));

function Encabezado() {
  const cuantos = useCarrito((s) => s.items.length);
  const total = useCarrito((s) => s.items.reduce((suma, p) => suma + p.precio, 0));
  return <header>{cuantos} prismas, {total} de total</header>;
}

function Lista() {
  const [texto, setTexto] = useState('');
  const visibles = prismas.filter((p) => p.nombre.includes(texto));
  const agregar = useCarrito((s) => s.agregar);
  return (
    <section>
      <input id="buscar" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <ul>
        {visibles.map((p) => <li key={p.id}>{p.nombre} <button onClick={() => agregar(p)}>Llevar</button></li>)}
      </ul>
    </section>
  );
}

export default function Tienda() {
  return <main><Encabezado /><Lista /></main>;
}
```

#### Al superarla
El cartel nuevo de Lumen funciona como un reloj: el encabezado cuenta y suma, la lista busca, y cada cosa vive donde tiene que vivir. Lumen le regala a Vex un prisma cian chiquito. —Para que te acuerdes de mí allá donde vayas.

Esa noche, cuando Vex vuelve a la plaza del Núcleo, la **otra Vex** la está esperando.

#### Imagen
- El puesto de Lumen con el cartel nuevo funcionando: encabezado con *2 prismas, 12 de total*, buscador y lista.
- La señora Lumen (anteojos de prisma, chal violeta, delantal con prismas) le da a Vex un prisma cian chiquito.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) lo recibe; al fondo, en la plaza, una silueta idéntica a Vex la espera; Gheco.

## R04-N08 · Jefe: el Gemelo de Espejo

```meta
tipo: jefe
padre: R04-N07
precio: 10
criatura: dragon
insignia: Espejo Partido
insignia_descripcion: Venciste al Gemelo de Espejo: cada dato tiene una sola verdad, y vive donde tiene que vivir.
usa: react.store, react.estado, react.efectos, react.arquitectura
```

### Crónica

En la plaza del Núcleo, frente al cristal, está **la otra Vex**. Igual en todo: el vitral, la chaqueta, los ojos cian. Pero cuando sonríe, la sonrisa le llega un instante tarde, como un reflejo que se atrasa.

—Soy tu **Gemelo de Espejo** —dice—. Yo también guardo la energía de la ciudad. Una **copia**, para estar segura. —Y en los carteles de la plaza empiezan a aparecer números distintos: el Núcleo dice cuarenta; el cartel del Gemelo, veinte. ¿Cuál es el verdadero?

Zus da vueltas, desesperado. —¡Dos verdades! ¡Dos verdades! ¡No puedo anotar dos verdades!

—Una sola verdad —dice Vex—. Y el resto, se lee de ahí.

### Objetivos

- Integrar todo lo del Núcleo: almacén, selectores, acciones, `persist` y dónde vive cada dato.
- Encontrar y arreglar cada **copia** del Gemelo: datos duplicados que se separan.

### Antes de empezar

- Todos los nodos del Núcleo Prisma (R04-N01 a R04-N07).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la pantalla al final.
2. **Ejecutá el código como está**, y compará lo que dice cada cartel con lo que tiene el almacén.
3. **Buscá las copias del Gemelo** (la tabla de abajo).
4. **Arreglalas de a una**, y ejecutá después de cada cambio.

#### Las copias del Gemelo (y la verdad)
| El Gemelo hace… | La verdad |
|---|---|
| `const [e, setE] = useState(useNucleo((s) => s.energia))` | leer del almacén: `const e = useNucleo((s) => s.energia)` |
| una lista copiada en un `useState` y cambiada ahí | llamar a la **acción** del almacén |
| un efecto que copia el almacén en un estado | leer directo; el efecto sobra |
| guardar en el almacén algo que se calcula | calcularlo en el selector |

### Micro-misión R04-N08-P1 · La foto vieja

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus, el Gemelo de Espejo
criatura: ogre
carta: Copia 1 | useState(useNucleo(...)) se queda con el primer valor · una foto vieja · leé del almacén directo
recompensa: xp 15, monedas 3
```

#### Escena
El primer cartel del Gemelo muestra la energía… de **cuando se encendió**. El Núcleo carga y carga, y el cartel sigue diciendo lo mismo: es una **foto vieja**.

#### Gheco sugiere
`useState(valorInicial)` usa el valor inicial **solo la primera vez**. Después, aunque el almacén cambie, el estado de la pieza se queda con la foto:

```tsx
const [energia] = useState(useNucleo((s) => s.energia));   // ✗ una foto
const energia = useNucleo((s) => s.energia);                 // ✓ siempre la verdad
```

#### Desafío
Hacé que el cartel lea la energía del almacén.

#### Pasos
1. Tocá **Ejecutar**: después de cargar dos veces, el cartel del Gemelo sigue en `20`.
2. En `CartelGemelo`, cambiá la línea del `useState` por `const energia = useNucleo((s) => s.energia);`.
3. Sacá `useState` del `import`.
4. Tocá **Ejecutar**. Los dos carteles tienen que decir `40`.

#### Eventos
```
click button
click button
```

#### Estado
```
.nucleo
.gemelo
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 20,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function CartelNucleo() {
  const energia = useNucleo((s) => s.energia);
  return <p className="nucleo">Núcleo: {energia}</p>;
}

function CartelGemelo() {
  const [energia] = useState(useNucleo((s) => s.energia));
  return <p className="gemelo">Gemelo: {energia}</p>;
}

export default function Plaza() {
  const cargar = useNucleo((s) => s.cargar);
  return (
    <main>
      <CartelNucleo />
      <CartelGemelo />
      <button onClick={cargar}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.nucleo: Núcleo: 40
.gemelo: Gemelo: 40
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 20,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function CartelNucleo() {
  const energia = useNucleo((s) => s.energia);
  return <p className="nucleo">Núcleo: {energia}</p>;
}

function CartelGemelo() {
  const energia = useNucleo((s) => s.energia);
  return <p className="gemelo">Gemelo: {energia}</p>;
}

export default function Plaza() {
  const cargar = useNucleo((s) => s.cargar);
  return (
    <main>
      <CartelNucleo />
      <CartelGemelo />
      <button onClick={cargar}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
Los dos carteles dicen lo mismo: *40*. El Gemelo parpadea, molesto. En su chaqueta aparece una **rajadura** fina, como la de un espejo.

#### Imagen
- Dos carteles en la plaza del Núcleo que dicen *40*, iguales.
- El Gemelo de Espejo (idéntico a Vex, pero con un brillo plateado de espejo y una rajadura fina en la chaqueta) frunce el ceño.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) firme frente a él; Zus y Gheco detrás.

### Micro-misión R04-N08-P2 · La lista de mentira

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus, el Gemelo de Espejo
criatura: ogre
carta: Copia 2 | una lista copiada en useState y cambiada ahí · el resto de la ciudad no se entera · la acción del almacén
recompensa: xp 15, monedas 3
```

#### Escena
Segunda copia: el Gemelo tiene su **propia lista** de carteles encendidos, copiada del Núcleo. Cuando alguien enciende uno desde su panel, se agrega a **su** lista, no a la del Núcleo. El contador de la plaza no se entera.

#### Gheco sugiere
El panel del Gemelo copia la lista en un `useState` y la cambia ahí. La verdadera lista es la del almacén: el panel tiene que **leerla** de ahí y llamar a la **acción** para agregar.

```tsx
const encendidos = useCiudad((s) => s.encendidos);
const encender = useCiudad((s) => s.encender);
```

#### Desafío
Hacé que el panel use la lista y la acción del almacén.

#### Pasos
1. Tocá **Ejecutar**: el panel dice 2, el contador dice 1.
2. En `Panel`, cambiá la línea del `useState` por los dos selectores de arriba.
3. En el botón, cambiá `setEncendidos([...encendidos, 'Plaza'])` por `encender('Plaza')`.
4. Sacá `useState` del `import`.
5. Tocá **Ejecutar**. El panel y el contador tienen que decir `2`.

#### Eventos
```
click button
```

#### Estado
```
li #
.contador
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Ciudad = { encendidos: string[]; encender: (c: string) => void };

const useCiudad = create<Ciudad>()((set) => ({
  encendidos: ['Torre'],
  encender: (c) => set((s) => ({ encendidos: [...s.encendidos, c] })),
}));

function Contador() {
  const cuantos = useCiudad((s) => s.encendidos.length);
  return <p className="contador">Encendidos: {cuantos}</p>;
}

function Panel() {
  const [encendidos, setEncendidos] = useState(useCiudad((s) => s.encendidos));
  return (
    <section>
      <ul>{encendidos.map((c) => <li key={c}>{c}</li>)}</ul>
      <button onClick={() => setEncendidos([...encendidos, 'Plaza'])}>Encender la Plaza</button>
    </section>
  );
}

export default function App() {
  return <main><Contador /><Panel /></main>;
}
```

#### Salida esperada
```
── Estado ──
li #: 2
.contador: Encendidos: 2
```

#### Solución
```tsx
import { create } from 'zustand';

type Ciudad = { encendidos: string[]; encender: (c: string) => void };

const useCiudad = create<Ciudad>()((set) => ({
  encendidos: ['Torre'],
  encender: (c) => set((s) => ({ encendidos: [...s.encendidos, c] })),
}));

function Contador() {
  const cuantos = useCiudad((s) => s.encendidos.length);
  return <p className="contador">Encendidos: {cuantos}</p>;
}

function Panel() {
  const encendidos = useCiudad((s) => s.encendidos);
  const encender = useCiudad((s) => s.encender);
  return (
    <section>
      <ul>{encendidos.map((c) => <li key={c}>{c}</li>)}</ul>
      <button onClick={() => encender('Plaza')}>Encender la Plaza</button>
    </section>
  );
}

export default function App() {
  return <main><Contador /><Panel /></main>;
}
```

#### Al superarla
El panel y el contador coinciden: dos carteles encendidos. La lista de mentira del Gemelo se deshace como vaho en un vidrio. La rajadura de su chaqueta crece.

#### Imagen
- Un panel y un contador en la plaza, los dos con el número *2*; una lista de luz deshaciéndose como vaho en un vidrio.
- El Gemelo de Espejo (idéntico a Vex, brillo plateado, rajaduras en la chaqueta) retrocede un paso.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) con la mano en el panel; Zus y Gheco.

### Micro-misión R04-N08-P3 · El eco que llega tarde

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus, el Gemelo de Espejo
criatura: troll
carta: Copia 3 | un efecto que copia el almacén en un estado · llega tarde y dibuja dos veces · leé directo y borrá el efecto
recompensa: xp 15, monedas 4
```

#### Escena
Tercera copia, la más astuta: el cartel del Gemelo **sí** se actualiza… pero un instante tarde, como su sonrisa. Un efecto copia la energía del Núcleo en su propio estado, después de cada cambio. Cada carga lo enciende **dos veces**: primero con el número viejo, después con el nuevo.

#### Gheco sugiere
Copiar el almacén en un estado con un efecto es un **eco**: llega tarde y dibuja de más (como el cartel que se dibujaba dos veces en las Avenidas). Lo que está en el almacén se lee directo:

```tsx
const energia = useNucleo((s) => s.energia);
```

Sin estado propio y sin efecto.

#### Desafío
Borrá el eco del cartel.

#### Pasos
1. Tocá **Ejecutar**: `CartelGemelo` se dibujó 5 veces en dos cargas.
2. Borrá el `useState` y el `useEffect` de `CartelGemelo`, y la línea `const verdad = …`.
3. Escribí `const energia = useNucleo((s) => s.energia);`.
4. Sacá lo que ya no se usa del `import`.
5. Tocá **Ejecutar**. `CartelGemelo` se tiene que dibujar `3` veces, y decir `40`.

#### Eventos
```
click button
click button
```

#### Estado
```
.gemelo
dibujos CartelGemelo
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 20,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function CartelGemelo() {
  const verdad = useNucleo((s) => s.energia);
  const [energia, setEnergia] = useState(verdad);

  useEffect(() => {
    setEnergia(verdad);
  }, [verdad]);

  return <p className="gemelo">Gemelo: {energia}</p>;
}

export default function Plaza() {
  const cargar = useNucleo((s) => s.cargar);
  return (
    <main>
      <CartelGemelo />
      <button onClick={cargar}>Cargar</button>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.gemelo: Gemelo: 40
dibujos CartelGemelo: 3
```

#### Solución
```tsx
import { create } from 'zustand';

type Nucleo = { energia: number; cargar: () => void };

const useNucleo = create<Nucleo>()((set) => ({
  energia: 20,
  cargar: () => set((s) => ({ energia: s.energia + 10 })),
}));

function CartelGemelo() {
  const energia = useNucleo((s) => s.energia);
  return <p className="gemelo">Gemelo: {energia}</p>;
}

export default function Plaza() {
  const cargar = useNucleo((s) => s.cargar);
  return (
    <main>
      <CartelGemelo />
      <button onClick={cargar}>Cargar</button>
    </main>
  );
}
```

#### Al superarla
El cartel deja de llegar tarde: cada carga, un solo encendido, con el número justo. La sonrisa del Gemelo, por primera vez, llega a tiempo… y se le quiebra.

#### Imagen
- Un cartel que se enciende una sola vez con el número *40*; un eco de luz más débil detrás que se apaga.
- El Gemelo de Espejo (idéntico a Vex, brillo plateado, muchas rajaduras) con la sonrisa quebrándose.
- Vex (androide de vitral con piernas, chaqueta obsidiana con ribetes cian) firme; Zus y Gheco.

### Micro-misión R04-N08-P4 · Una sola verdad

```meta
lugar: La plaza del Núcleo
personajes: Vex, Gheco, Zus, Jexa, Vatio, el Gemelo de Espejo
carta: El Gemelo, vencido | un dato, un lugar · se lee del almacén · se cambia con sus acciones · lo que se calcula no se guarda
recompensa: xp 30, oro 20
item: Espejo Partido
```

#### Escena
El Gemelo junta todo lo que le queda en un último cartel: el **tablero de la plaza**, con la energía, los carteles encendidos y cuánto se gastó. Y en él escondió **tres** copias a la vez.

#### Gheco sugiere
Buscá las tres copias:
1. **`gastado`** está guardado en el almacén y se actualiza a mano: se **calcula** (`encendidos.length * 10`) en un selector.
2. **`Medidor`** copia la energía en un `useState`: que la lea del almacén.
3. **`Lista`** tiene su propia copia de los encendidos y agrega ahí: que lea del almacén y llame a `encender`.

Arreglalas de a una y ejecutá después de cada cambio.

#### Desafío
Desarmá las tres copias del tablero.

#### Pasos
1. En el tipo y el almacén, borrá `gastado` (también en `encender`). En `Gastado`, calculalo: `useCiudad((s) => s.encendidos.length * 10)`.
2. En `Medidor`, leé la energía del almacén, sin `useState`.
3. En `Lista`, leé `encendidos` y `encender` del almacén, y en el botón llamá a `encender(c)`.
4. Tocá **Ejecutar**. Se encienden la Torre y el Puente: `20` de energía, `2` encendidos y `20` gastados, en todos los carteles.

#### Eventos
```
click button "Torre"
click button "Puente"
```

#### Estado
```
.energia
li #
.gastado
```

#### Código inicial
```tsx
import { useState } from 'react';
import { create } from 'zustand';

type Ciudad = { energia: number; encendidos: string[]; gastado: number; encender: (c: string) => void };

const useCiudad = create<Ciudad>()((set) => ({
  energia: 40,
  encendidos: [],
  gastado: 0,
  encender: (c) => set((s) => ({ energia: s.energia - 10, encendidos: [...s.encendidos, c] })),
}));

function Medidor() {
  const [energia] = useState(useCiudad((s) => s.energia));
  return <p className="energia">Energía: {energia}</p>;
}

function Gastado() {
  const gastado = useCiudad((s) => s.gastado);
  return <p className="gastado">Gastado: {gastado}</p>;
}

function Lista() {
  const [encendidos, setEncendidos] = useState(useCiudad((s) => s.encendidos));
  return (
    <section>
      {['Torre', 'Puente', 'Plaza'].map((c) => (
        <button key={c} onClick={() => setEncendidos([...encendidos, c])}>{c}</button>
      ))}
      <ul>{encendidos.map((c) => <li key={c}>{c}</li>)}</ul>
    </section>
  );
}

export default function Tablero() {
  return <main><Medidor /><Gastado /><Lista /></main>;
}
```

#### Salida esperada
```
── Estado ──
.energia: Energía: 20
li #: 2
.gastado: Gastado: 20
```

#### Solución
```tsx
import { create } from 'zustand';

type Ciudad = { energia: number; encendidos: string[]; encender: (c: string) => void };

const useCiudad = create<Ciudad>()((set) => ({
  energia: 40,
  encendidos: [],
  encender: (c) => set((s) => ({ energia: s.energia - 10, encendidos: [...s.encendidos, c] })),
}));

function Medidor() {
  const energia = useCiudad((s) => s.energia);
  return <p className="energia">Energía: {energia}</p>;
}

function Gastado() {
  const gastado = useCiudad((s) => s.encendidos.length * 10);
  return <p className="gastado">Gastado: {gastado}</p>;
}

function Lista() {
  const encendidos = useCiudad((s) => s.encendidos);
  const encender = useCiudad((s) => s.encender);
  return (
    <section>
      {['Torre', 'Puente', 'Plaza'].map((c) => (
        <button key={c} onClick={() => encender(c)}>{c}</button>
      ))}
      <ul>{encendidos.map((c) => <li key={c}>{c}</li>)}</ul>
    </section>
  );
}

export default function Tablero() {
  return <main><Medidor /><Gastado /><Lista /></main>;
}
```

#### Al superarla
Los tres carteles del tablero dicen lo mismo, la misma verdad: veinte de energía, dos encendidos, veinte gastados. El Gemelo de Espejo se mira las manos, que ya no tienen nada que copiar. Se le corre una rajadura por la cara, otra, otra… y se **parte** en mil pedacitos de espejo, que caen sobre la plaza como una lluvia de brillo.

Zus se queda quieto en el aire. Después, despacio, abre la libreta y escribe, con letra prolija: *una sola verdad*.

Jexa baja sobre la plaza. Con la punta de un tentáculo toma un hilo de luz del Núcleo, lo enrolla como un ovillo y se lo apoya a Vex en el centro del pecho, justo arriba del hueco vacío. El ovillo se hunde en el vitral y se enciende: **una luz propia**, que late al ritmo del Núcleo.

—Ahora llevás un poco del Núcleo adentro —dice Jexa—. Una sola verdad, que no se copia. No la pierdas.

Vatio se acerca y apoya la cabeza contra la luz nueva. Está tibia.

#### Imagen
- La plaza del Núcleo con una lluvia de pedacitos de espejo cayendo; en el centro, Vex (androide de vitral celeste y violeta con piernas, chaqueta técnica corta obsidiana con ribetes cian) con **una luz nueva en el centro del cuerpo** que late, arriba del hueco rectangular del pecho.
- Jexa (medusa gigante de luz violeta con borde cian) con un tentáculo apoyado en el pecho de Vex.
- Vatio (lince de cristal con vetas celestes) apoya la cabeza contra la luz; Zus (dron de vidrio y latón, un ojo ámbar) escribe *una sola verdad*; Gheco mira los pedacitos de espejo.
