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
El almacén se usa como un gancho, con un **selector** que dice qué parte querés:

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

`comprar` recibe cuántas fichas: las acciones pueden tener parámetros. Cada pieza toma solo lo que usa.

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
La función de `create` recibe también `get`, que devuelve el estado **actual**:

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
