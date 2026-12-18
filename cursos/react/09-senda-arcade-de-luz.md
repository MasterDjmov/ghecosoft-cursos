# RAMA S02 · Senda del Arcade de Luz: un juego de reflejos

```meta
tipo: senda
posicion: 9
```

## S02-N01 · La máquina de las luces

```meta
tipo: tema
padre: R04-N05
precio: 3
moneda: curso
criatura: goblin
usa: react.efectos, react.estado, react.accesibilidad
```

### Crónica

En el Arcade de Luz, Tomi armó una máquina con nueve luces redondas. La idea es simple: las luces se prenden de a una, siguiendo una **cinta**, y hay que **apagarlas** antes de que salte a la siguiente. Pero la máquina no tiene reloj, no sabe qué luz vale y no deja pausar.

—Vos que sabés de relojes —le dice a Vex—, ¿me la hacés andar?

### Objetivos

- Poner el **reloj** de la máquina con `setInterval` en un efecto, con su limpieza.
- Que solo sume la luz prendida.
- Pausar el reloj con una dependencia.
- Calcular los fallos en vez de guardarlos.
- Que el lector diga qué luz está prendida.

### Antes de empezar

- R03-N01 y R03-N02 (efectos, temporizadores y limpieza) y el Núcleo hasta `persist` (R04-N05), que se usa en el récord.

### Explicación

#### La cinta y el paso
```tsx
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];   // qué luz se prende en cada paso
const [paso, setPaso] = useState(0);
const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en que se apagó a tiempo
```
Lo único que se guarda es **en qué paso va** y **qué pasos se acertaron**. Todo lo demás se calcula:
```tsx
const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
const puntos = acertadas.length;
```
`%` da el resto de dividir: con `paso % 10`, la cinta vuelve a empezar después de la última.

#### El reloj
```tsx
useEffect(() => {
  if (!jugando) return;
  const id = setInterval(() => setPaso((p) => p + 1), 1000);
  return () => clearInterval(id);
}, [jugando]);
```
- El reloj es algo de **afuera** de React: va en un efecto.
- `setPaso((p) => p + 1)`: con una función, React le pasa el paso de ese momento.
- Cuando cambia `jugando`, React limpia (apaga el reloj) y vuelve a correr el efecto.

### Código de ejemplo

```tsx
import { useEffect, useState } from 'react';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;
  const fallos = paso - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

### ¿Para qué sirve?

Todo juego con tiempo tiene un reloj así: los enemigos que avanzan, la comida que aparece, la cuenta regresiva. Y las mismas reglas valen para cualquier app: un carrusel que pasa solo, un aviso que se va a los cinco segundos.

### Errores habituales

**Goblin: el reloj que no está.** Sin `setInterval`, nada avanza.

**Sumar cualquier toque.** La regla va en el evento: solo la luz prendida.

**El reloj que no escucha la pausa.** Si el efecto usa `jugando`, `jugando` va en la lista.

**Guardar lo que se puede contar.** Los fallos salen de `paso` y `acertadas`.

### Referencias

- [Sincronizar con efectos](https://es.react.dev/learn/synchronizing-with-effects) (en castellano).

### Micro-misión S02-N01-P1 · La luz que se prende sola

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi
criatura: goblin
carta: El reloj de la máquina | setInterval en un efecto · cada 1000 ms, el paso siguiente · la limpieza lo apaga
recompensa: xp 10, oro 10
```

#### Escena
Tomi le muestra a Vex su máquina nueva: nueve luces y una cinta que dice cuál se prende en cada paso. Pero la máquina está quieta: la primera luz se prende y nunca pasa a la siguiente.

#### Gheco sugiere
La máquina necesita un **reloj**: cada 1000 milisegundos (un segundo), pasar al paso siguiente. Eso es hablar con el afuera (el tiempo), así que va en un **efecto** (R03-N02):

```tsx
useEffect(() => {
  const id = setInterval(() => setPaso((p) => p + 1), 1000);
  return () => clearInterval(id);
}, []);
```

- `setInterval` repite la función cada 1000 ms y devuelve un número para apagarlo.
- `setPaso((p) => p + 1)` usa el paso de **ese momento** (no el del primer dibujo).
- La limpieza (`return`) apaga el reloj cuando la pieza se va.

#### Desafío
Hacé que la máquina avance sola.

#### Pasos
1. Donde dice `// acá`, escribí el efecto de arriba.
2. Tocá **Ejecutar**: pasan dos segundos y medio.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 2500
```

#### Estado
```
.encendida
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo

  // acá: un efecto que pase al paso siguiente cada 1000 ms

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida: 9
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo

  useEffect(() => {
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
Las luces empiezan a saltar: la del medio, la de la esquina, la de abajo… Tomi aplaude: —¡Ahora hay que apagarlas antes de que se vayan!

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas en el Arcade de Luz (un salón de juegos de Prismalia lleno de máquinas de neón); una luz amarilla se enciende en una esquina.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) aplaude; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N01-P2 · Solo la que está prendida

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Bru
carta: Apagar a tiempo | if (i !== encendida) return · la luz apagada se anota con su paso · los puntos se cuentan
recompensa: xp 10, oro 10
```

#### Escena
Bru descubrió que si toca cualquier luz, **suma** igual. Toca todas a la vez y gana siempre.

#### Gheco sugiere
Los aciertos se anotan como el **paso** en el que se apagó la luz (`acertadas`), y los puntos se **cuentan**: `acertadas.length`. Falta la regla: solo vale tocar la luz **prendida**. Si `i` no es la encendida, `return` corta ahí:

```tsx
if (i !== encendida) return;
```

`!==` quiere decir «es distinto de».

#### Desafío
Hacé que solo sume la luz prendida.

#### Pasos
1. Agregá el `if` al principio de `apagar`.
2. Tocá **Ejecutar**: en el paso 1 (la luz 1) se toca la luz 5 y después la 1.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1500
click .luces button:nth-child(5)
click .luces button:nth-child(1)
```

#### Estado
```
.puntos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo

  useEffect(() => {
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.puntos: Puntos: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo

  useEffect(() => {
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
La trampa de Bru deja de andar. —Bueno —dice—, voy a tener que ser rápido de verdad.

#### Imagen
- Bru (chico de 8, campera amarilla y una linterna de juguete) toca varias luces a la vez, y solo una suma; un contador de puntos con un 1.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N01-P3 · Pausa

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi
carta: Un reloj que obedece | if (!jugando) return; · jugando en la lista · cambia jugando: se limpia el reloj viejo y, si toca, se pone uno nuevo
recompensa: xp 10, oro 10
```

#### Escena
Tomi agregó un botón **Pausa**. Lo aprieta… y las luces siguen saltando.

#### Gheco sugiere
El reloj no sabe nada de `jugando`. Hacé que el efecto **dependa** de `jugando`: cuando cambia, React corre la limpieza (apaga el reloj) y vuelve a correr el efecto. Si no se está jugando, no pone otro:

```tsx
useEffect(() => {
  if (!jugando) return;
  const id = setInterval(() => setPaso((p) => p + 1), 1000);
  return () => clearInterval(id);
}, [jugando]);
```

#### Desafío
Hacé que la pausa detenga el reloj.

#### Pasos
1. Agregá el `if` al principio del efecto.
2. Poné `jugando` en la lista del final.
3. Tocá **Ejecutar**: en el paso 1 se aprieta **Pausa** y pasan tres segundos.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1500
click button "Pausa"
esperar 3000
```

#### Estado
```
.encendida
section > button
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida: 1
section > button: Seguir
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
Las luces se quedan quietas. Tomi se va a tomar agua y, al volver, aprieta **Seguir**: la máquina sigue donde estaba.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas, quieta, con un cartel de *Pausa*.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) con un vaso de agua.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N01-P4 · Las que se escaparon

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Lía
criatura: ogre
carta: Los fallos | los pasos que ya pasaron, menos los acertados · se calcula, no se guarda · filter(a => a < paso)
recompensa: xp 15, monedas 5
```

#### Escena
Lía quiere saber cuántas luces se le **escaparon**. Tomi propone un estado nuevo, `fallos`, y sumarle uno en cada paso… Lía lo frena: —Eso ya se puede contar.

#### Gheco sugiere
Los pasos que **ya pasaron** son `paso` (0, 1, 2… hasta el anterior al actual). Los que se acertaron de esos son los de `acertadas` menores que `paso`. La diferencia, las que se escaparon:

```tsx
const fallos = paso - acertadas.filter((a) => a < paso).length;
```

Y mostralo al lado: `Puntos: {puntos} · Fallos: {fallos}`.

#### Desafío
Mostrá cuántas luces se escaparon.

#### Pasos
1. Agregá `fallos` debajo de `puntos`.
2. Sumalo al párrafo de los puntos.
3. Tocá **Ejecutar**: se acierta la luz del paso 3.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 3500
click .luces button:nth-child(3)
```

#### Estado
```
.puntos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.puntos: Puntos: 1 · Fallos: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;
  const fallos = paso - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos} · Fallos: {fallos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
*Puntos: 1 · Fallos: 3*. Lía hace una mueca: —Hay que entrenar.

#### Imagen
- El contador de la máquina con *Puntos: 1 · Fallos: 3*; tres luces apagadas que se alejan como chispas.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) con una mueca; un ogro de estática con un cuaderno de cuentas.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N01-P5 · Una máquina que se oye

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio
carta: Luces que se nombran | aria-label con «encendida» · role="status" en los puntos · el que no ve también juega
recompensa: xp 15, monedas 5
```

#### Escena
Amancio también quiere jugar. Su lector dice *1, 2, 3…*: no sabe cuál está prendida.

#### Gheco sugiere
Cada luz dice su número y, si está prendida, que lo está, con `aria-label` y un ternario:

```tsx
aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`}
```

Y `role="status"` en el párrafo de los puntos, para que se lean al cambiar (R05-N06).

#### Desafío
Hacé que el lector diga qué luz está prendida y lea los puntos.

#### Pasos
1. Agregá el `aria-label` a los botones de las luces.
2. Agregá `role="status"` al párrafo de los puntos.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 2500
```

#### Estado
```
.encendida @aria-label
.puntos @role
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;
  const fallos = paso - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos">Puntos: {puntos} · Fallos: {fallos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida @aria-label: Luz 9: encendida
.puntos @role: status
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;
  const fallos = paso - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
Amancio recorre las luces con el teclado y escucha *Luz 9: encendida*. La apaga a tiempo. —Es lento para mí —dice—, pero me gusta.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con la mano en una máquina de reflejos con nueve luces redondas en tres filas; su perro guía de cristal mira la luz encendida.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S02-N02 · La ronda

```meta
tipo: tema
padre: S02-N01
precio: 10
moneda: curso
criatura: goblin
usa: react.efectos, react.refs, react.arquitectura, react.accesibilidad
```

### Crónica

La máquina anda, pero no termina nunca, va siempre al mismo ritmo y no se puede volver a empezar. Lía quiere el nivel difícil; Bru, otra ronda; Amancio, jugar con el teclado.

### Objetivos

- Terminar la ronda a los diez pasos, calculándolo.
- Elegir el nivel y que el reloj cambie de ritmo.
- Empezar de cero con `key`.
- Apagar las luces con el teclado.
- Llevar el foco a **Otra ronda** al terminar.

### Antes de empezar

- S02-N01, `useRef` (R03-N03) y `key` para empezar de cero (R04-N08).

### Explicación

#### Todo lo que usa el efecto, en la lista
```tsx
const ritmo = RITMOS[nivel];
useEffect(() => {
  if (!jugando || terminada) return;
  const id = setInterval(() => setPaso((p) => p + 1), ritmo);
  return () => clearInterval(id);
}, [jugando, terminada, ritmo]);
```
Si algo de la lista cambia, React apaga el reloj viejo y pone uno nuevo, con lo nuevo.

#### Empezar de cero
```tsx
<Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
```
Una `key` distinta es, para React, **otra pieza**: tira la vieja con todo su estado y arma una nueva.

#### Escuchar el teclado
```tsx
useEffect(() => {
  function alApretar(e: KeyboardEvent) { … }
  window.addEventListener('keydown', alApretar);
  return () => window.removeEventListener('keydown', alApretar);
});
```
Sin lista: se vuelve a poner en cada dibujo, con lo de ese dibujo. La limpieza saca el anterior, para que no queden dos.

### Código de ejemplo

```tsx
import { useEffect, useRef, useState } from 'react';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

### ¿Para qué sirve?

Niveles, rondas y teclas son lo de cualquier juego. Y el «todo lo que usa el efecto va en la lista» es la regla que más errores evita en React.

### Errores habituales

**Goblin: la ronda eterna.** Calculá cuándo termina y no pongas el reloj.

**El ritmo que no cambia.** Falta `ritmo` en la lista.

**Vaciar el estado de a uno.** Una `key` nueva lo vacía todo.

**Escuchar el teclado sin limpiar.** Cada dibujo suma un oyente más.

### Referencias

- [Reiniciar el estado con una key](https://es.react.dev/learn/preserving-and-resetting-state#resetting-state-at-the-same-position) (en castellano).

### Micro-misión S02-N02-P1 · Fin de la ronda

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Tomi
criatura: goblin
carta: La ronda termina | terminada = paso >= LARGO · se calcula · el reloj no se pone si terminó
recompensa: xp 10, oro 10
```

#### Escena
Las luces saltan y saltan, y la ronda nunca termina. Tomi lleva media hora jugando.

#### Gheco sugiere
La cinta tiene `LARGO` pasos (diez). Cuando `paso` llega ahí, la ronda **terminó**: se calcula, no se guarda:

```tsx
const terminada = paso >= LARGO;
```

Con eso, tres cambios: el reloj no se pone (`if (!jugando || terminada) return;`, y `terminada` en la lista), no queda ninguna luz encendida (`terminada || acertadas.includes(paso) ? null : CINTA[paso]`) y se avisa:

```tsx
{terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
```

#### Desafío
Hacé que la ronda termine a los diez pasos.

#### Pasos
1. Agregá `LARGO` y `terminada`.
2. Sumá `terminada` al `if` del efecto y a su lista.
3. Cambiá `encendida` y agregá el aviso.
4. Tocá **Ejecutar**: pasan diez segundos y medio.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 10500
```

#### Estado
```
.fin
.encendida #
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);

  useEffect(() => {
    if (!jugando) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando]);

  const encendida = acertadas.includes(paso) ? null : CINTA[paso % CINTA.length];
  const puntos = acertadas.length;
  const fallos = paso - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fin: Fin de la ronda: 0 de 10
.encendida #: 0
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda

function Ronda() {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), 1000);
    return () => clearInterval(id);
  }, [jugando, terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
    </section>
  );
}

export default function Arcade() {

  return (
    <main>
      <Ronda  />
    </main>
  );
}
```

#### Al superarla
La máquina se apaga entera y muestra el resultado. Tomi se estira. —Por fin. Otra.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas con todas las luces apagadas y un cartel de *Fin de la ronda*.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) se estira; un goblin de estática que se va.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N02-P2 · Fácil o difícil

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Lía
carta: El ritmo en la lista | ritmo sale del nivel · en la lista del efecto · cambia el nivel: reloj nuevo, con el ritmo nuevo
recompensa: xp 10, oro 10
```

#### Escena
Lía quiere el nivel **difícil**: una luz cada medio segundo. Lo elige… y la máquina sigue al mismo ritmo.

#### Gheco sugiere
El ritmo sale del nivel: `const ritmo = RITMOS[nivel];` (1000 o 500). El efecto lo usa, pero **no lo tiene en la lista**: React no sabe que tiene que poner un reloj nuevo cuando cambia. Agregalo:

```tsx
}, [jugando, terminada, ritmo]);
```

(En el código, `keyof typeof RITMOS` quiere decir «una de las claves de `RITMOS`»: `'facil'` o `'dificil'`.)

Regla de oro de los efectos: todo lo de afuera que usa el efecto (y que puede cambiar) va en la lista.

#### Desafío
Hacé que el cambio de nivel cambie el ritmo.

#### Pasos
1. Agregá `ritmo` a la lista del efecto.
2. Tocá **Ejecutar**: después de un segundo se elige **Difícil**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1000
elegir #nivel dificil
esperar 1000
```

#### Estado
```
.encendida
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel }: { nivel: Nivel }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda nivel={nivel} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida: 3
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel }: { nivel: Nivel }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda nivel={nivel} />
    </main>
  );
}
```

#### Al superarla
Las luces se aceleran. Lía se ríe nerviosa. —¡Así sí!

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas con las luces saltando rápido, con estelas.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) con los ojos muy abiertos.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N02-P3 · Otra ronda

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Bru
criatura: ogre
carta: Empezar de cero con key | <Ronda key={ronda} /> · cambia la key: React tira la pieza y arma otra · todo su estado, nuevo
recompensa: xp 10, oro 10
```

#### Escena
Bru aprieta **Otra ronda**… y la máquina sigue diciendo *Fin de la ronda*. El número de ronda cambió, pero la ronda es la misma.

#### Gheco sugiere
Para empezar de cero hay que vaciar **todo** el estado de `Ronda`: el paso, las acertadas, la pausa. En vez de vaciarlos de a uno, dale a la pieza una `key` (R04-N08): si la `key` cambia, React **tira** la pieza vieja y arma una nueva, con todo su estado desde el principio:

```tsx
<Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
```

#### Desafío
Hacé que **Otra ronda** empiece de cero.

#### Pasos
1. Agregá `key={ronda}` a `<Ronda … />`.
2. Tocá **Ejecutar**: termina la ronda, se aprieta **Otra ronda** y pasa un segundo y medio.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 10500
click button "Otra ronda"
esperar 1500
```

#### Estado
```
.fin
.encendida
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fin: (no hay)
.encendida: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
La máquina arranca de nuevo, con los puntos en cero. Bru se frota las manos.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas que se reinicia, con un destello; un ogro de estática con un trapo.
- Bru (chico de 8, campera amarilla y una linterna de juguete) se frota las manos.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N02-P4 · Con el teclado

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio, Tomi
carta: Teclas que apagan | addEventListener('keydown') en un efecto · la limpieza lo saca · las teclas 1 a 9
recompensa: xp 15, monedas 5
```

#### Escena
Con el mouse, Amancio no llega a tiempo. Tomi propone: —¡Que las teclas del 1 al 9 apaguen las luces, como los botones de la máquina!

#### Gheco sugiere
Escuchar el teclado de toda la página es hablar con el afuera: va en un **efecto**, con su limpieza (R03-N01). `e.key` es la tecla apretada, como texto (`'1'`); `Number` la pasa a número:

```tsx
useEffect(() => {
  function alApretar(e: KeyboardEvent) {
    const n = Number(e.key);
    if (n >= 1 && n <= 9) apagar(n - 1);
  }
  window.addEventListener('keydown', alApretar);
  return () => window.removeEventListener('keydown', alApretar);
});
```

Sin lista al final: el efecto se vuelve a poner en **cada dibujo**, así usa el `apagar` de ese dibujo (con la luz que está prendida ahora). La limpieza saca el anterior.

#### Desafío
Hacé que las teclas del 1 al 9 apaguen las luces.

#### Pasos
1. Agregá el efecto de arriba debajo de `apagar`.
2. Tocá **Ejecutar**: en el paso 1 se aprieta la tecla 1.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1500
tecla 1
```

#### Estado
```
.puntos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.puntos: Puntos: 1 · Fallos: 1
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
Amancio apoya los dedos en el teclado como en un piano. Ahora llega.

#### Imagen
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) con los dedos en un teclado numérico de luz, junto a una máquina de reflejos con nueve luces redondas en tres filas.
- Tomi (chico de 11, buzo celeste con capucha y auriculares) mira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N02-P5 · El foco, a la ronda nueva

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Amancio
carta: Mover el foco | al terminar, el foco va a «Otra ronda» · useRef y un efecto con [terminada]
recompensa: xp 15, monedas 5
```

#### Escena
Cuando termina la ronda, Amancio tiene que buscar el botón **Otra ronda** por toda la página.

#### Gheco sugiere
Llevá el foco al botón cuando termina la ronda, como en la Biblioteca (R06-N07): una referencia al botón (`ref={otra}`) y un efecto que corre cuando cambia `terminada`:

```tsx
const otra = useRef<HTMLButtonElement>(null);

useEffect(() => {
  if (terminada) otra.current?.focus();
}, [terminada]);
```

#### Desafío
Llevá el foco a **Otra ronda** cuando termina.

#### Pasos
1. Agregá la referencia `otra` (importá `useRef`).
2. Agregá el efecto.
3. Poné `ref={otra}` en el botón **Otra ronda**.
4. Tocá **Ejecutar**: termina la ronda.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 10500
```

#### Estado
```
foco
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
foco: button "Otra ronda"
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
Al terminar, el lector de Amancio dice *Otra ronda, botón*. Aprieta Enter y vuelve a empezar, sin buscar nada.

#### Imagen
- El botón *Otra ronda* con un aro de foco cian, junto a una máquina de reflejos con nueve luces redondas en tres filas.
- Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) sonríe; su perro guía de cristal mueve la cola.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S02-N03 · El récord

```meta
tipo: tema
padre: S02-N02
precio: 10
moneda: curso
criatura: goblin
usa: react.store, react.efectos, react.estado
```

### Crónica

Zus baja del Núcleo con una idea: —Los récords no son de una ronda. Son de la máquina. Que vivan en un Núcleo, y que se acuerden aunque se apague todo.

### Objetivos

- Guardar los récords en un Núcleo de Zustand con `persist`.
- Que el récord solo cambie si es mejor.
- Anotarlo cuando la ronda termina sola.
- Festejar el récord comparando con el de antes.
- Borrar los récords desde un botón.

### Antes de empezar

- R04 (el Núcleo): `create`, `set`, selectores, `persist` y `getState()`.

### Explicación

#### El Núcleo de los récords
```tsx
const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);
```
- `[nivel]: puntos` usa el **valor** de `nivel` como nombre de la propiedad.
- Si se devuelve `s` tal cual, el Núcleo no cambia.

#### Cuándo anotar
La ronda termina **sola**, con el reloj: no hay un clic. Por eso se anota en un efecto que corre cuando `terminada` pasa a `true`. Si terminara con un botón, se anotaría en el evento del botón (S01-N04).

#### El récord de antes
```tsx
const [anterior] = useState(() => useRecords.getState().records[nivel]);
```
La función de `useState` corre **una vez**, al armar la ronda: guarda el récord de ese momento, aunque después cambie.

### Código de ejemplo

```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

### ¿Para qué sirve?

Puntajes, configuraciones y progreso de un juego viven afuera de las rondas: en un Núcleo que se guarda. Y «comparar con lo de antes» aparece cada vez que algo se festeja o se avisa por un cambio.

### Errores habituales

**Goblin: el Núcleo que se olvida.** Sin `persist`, todo se pierde al recargar.

**El récord que baja.** Compará antes de guardar.

**Festejar comparando con lo de ahora.** Ya se anotó: compará con lo de antes.

### Referencias

- [persist](https://zustand.docs.pmnd.rs/middlewares/persist) (Zustand, en inglés).

### Micro-misión S02-N03-P1 · Un récord que se recuerda

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Zus, Tomi
criatura: goblin
carta: persist | create<Nucleo>()(persist(…, { name })) · el Núcleo se guarda en el navegador · y se lee al volver
recompensa: xp 10, oro 10
```

#### Escena
Zus armó un Núcleo para los récords de la máquina. Tomi hizo 7 ayer, en fácil… pero hoy la máquina dice *Récord: 0*.

#### Gheco sugiere
El Núcleo vive en la memoria: al recargar, se pierde. Con `persist` (R04-N05) se guarda en el navegador con un nombre, y se lee solo al volver:

```tsx
import { persist } from 'zustand/middleware';

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({ … }),
    { name: 'arcade-records' },
  ),
);
```

#### Desafío
Hacé que el Núcleo de los récords se guarde.

#### Pasos
1. Importá `persist`.
2. Envolvé la función del Núcleo con `persist(…, { name: 'arcade-records' })`.
3. Tocá **Ejecutar**: ya hay un 7 guardado.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Almacenamiento
```
local arcade-records = {"state":{"records":{"facil":7,"dificil":0}},"version":0}
```

#### Eventos
```
esperar 500
```

#### Estado
```
.record
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  (set) => ({
    records: { facil: 0, dificil: 0 },
    registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
    borrar: () => set({ records: { facil: 0, dificil: 0 } }),
  }),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record: Récord: 7
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
El 7 de Tomi vuelve a la pantalla. Zus da una vuelta en el aire, satisfecho.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas con un cartel de *Récord: 7*.
- Zus (dron redondo de vidrio y latón, un ojo ámbar) da una vuelta; Tomi (chico de 11, buzo celeste con capucha y auriculares) señala el récord.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N03-P2 · El récord que se pisa

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Bru, Tomi
carta: Solo si es mejor | puntos > s.records[nivel] · si no, se devuelve s · el récord no baja
recompensa: xp 10, oro 10
```

#### Escena
Bru juega una ronda sin apagar ninguna luz, y el récord de Tomi pasa de 7 a 0. Tomi casi llora.

#### Gheco sugiere
`registrar` guarda los puntos **siempre**. Un récord solo cambia si los puntos nuevos son **mejores**. Con un ternario adentro de `set`: si son mejores, el récord nuevo; si no, `s`, el Núcleo como estaba (no cambia nada):

```tsx
registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
```

#### Desafío
Hacé que el récord solo cambie si es mejor.

#### Pasos
1. Cambiá `registrar` por la de arriba.
2. Tocá **Ejecutar**: se juega una ronda entera sin apagar nada.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Almacenamiento
```
local arcade-records = {"state":{"records":{"facil":7,"dificil":0}},"version":0}
```

#### Eventos
```
esperar 10500
```

#### Estado
```
.record
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => ({ records: { ...s.records, [nivel]: puntos } })),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record: Récord: 7
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
El 7 de Tomi aguanta. Bru se encoge de hombros: —Era para probar.

#### Imagen
- Un cartel de *Récord: 7* que resiste a un 0 que rebota.
- Bru (chico de 8, campera amarilla y una linterna de juguete) se encoge de hombros; Tomi (chico de 11, buzo celeste con capucha y auriculares) respira.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N03-P3 · Anotar al terminar

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Lía
criatura: ogre
carta: Al terminar la ronda | un efecto con [terminada] · registrar(nivel, puntos) · la ronda termina sola: no hay un evento
recompensa: xp 15, monedas 5
```

#### Escena
Lía hace 3 puntos, pero el récord sigue en 0: nadie se lo anota al Núcleo.

#### Gheco sugiere
La ronda termina **sola**, con el reloj: no hay un clic para anotar el récord. Por eso, acá sí, va un efecto que corre cuando cambia `terminada`:

```tsx
useEffect(() => {
  if (terminada) registrar(nivel, puntos);
}, [terminada]);
```

Corre una sola vez al terminar, porque `terminada` pasa de `false` a `true` una sola vez.

#### Desafío
Anotá el récord al terminar la ronda.

#### Pasos
1. Agregá el efecto de arriba.
2. Tocá **Ejecutar**: se apagan tres luces y termina la ronda.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 500
click .luces button:nth-child(5)
esperar 1000
click .luces button:nth-child(1)
esperar 1000
click .luces button:nth-child(9)
esperar 9000
```

#### Estado
```
.record
local arcade-records
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record: Récord: 3
local arcade-records: {"state":{"records":{"facil":3,"dificil":0}},"version":0}
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
*Récord: 3*. Lía saca una foto con el brazalete, por las dudas.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas con el cartel *Récord: 3*; un ogro de estática con una lapicera sin tinta.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) saca una foto con el brazalete.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N03-P4 · ¡Nuevo récord!

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, Lía, Zus
carta: El récord de antes | useState(() => useRecords.getState()…) · se guarda al empezar la ronda · y se compara con ese
recompensa: xp 15, monedas 5
```

#### Escena
Lía hace récord, pero el cartel de *¡Nuevo récord!* no aparece nunca. Zus investiga.

#### Gheco sugiere
El cartel compara `puntos > record`. Pero al terminar, el efecto **anota** el récord nuevo, y `record` pasa a ser igual a `puntos`: la comparación da `false`. Hay que comparar con el récord de **cuando empezó la ronda**. Guardalo al crear la ronda, con `getState()` (leer el Núcleo afuera de un selector, R04-N06) en una función de `useState`, que corre una sola vez:

```tsx
const [anterior] = useState(() => useRecords.getState().records[nivel]);
```

Y en el cartel: `puntos > anterior`.

#### Desafío
Hacé que aparezca *¡Nuevo récord!*.

#### Pasos
1. Agregá `anterior`.
2. En el cartel, cambiá `record` por `anterior`.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 500
click .luces button:nth-child(5)
esperar 1000
click .luces button:nth-child(1)
esperar 1000
click .luces button:nth-child(9)
esperar 9000
```

#### Estado
```
.nuevo
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > record && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.nuevo: ¡Nuevo récord!
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
*¡Nuevo récord!*, con letras que titilan. Lía salta. Zus anota en el aire: *comparar con lo de antes, no con lo de ahora*.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas con un cartel de *¡Nuevo récord!* que titila.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces) salta; Zus (dron redondo de vidrio y latón, un ojo ámbar) anota.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N03-P5 · Borrar los récords

```meta
lugar: El Arcade de Luz, en Prismalia
personajes: Vex, Gheco, la señora Lumen
carta: Una acción del Núcleo | useRecords.getState().borrar() · desde un evento, sin selector · persist guarda el cambio
recompensa: xp 15, monedas 5
```

#### Escena
La señora Lumen quiere llevar la máquina a su tienda y empezar los récords de cero.

#### Gheco sugiere
El Núcleo ya tiene la acción `borrar`. Desde un botón se la puede llamar con `getState()`, sin selector (el botón no necesita redibujarse cuando cambian los récords):

```tsx
<button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
```

`persist` guarda el cambio solo.

#### Desafío
Agregá el botón **Borrar récords**.

#### Pasos
1. Agregá el botón arriba de `<Ronda … />`.
2. Tocá **Ejecutar**: hay un 7 guardado y se aprieta el botón.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Almacenamiento
```
local arcade-records = {"state":{"records":{"facil":7,"dificil":0}},"version":0}
```

#### Eventos
```
click button "Borrar récords"
```

#### Estado
```
.record
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.record: Récord: 0
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
La señora Lumen se lleva la máquina en un carrito, contenta. Pero esa noche, en su tienda, las luces empiezan a fallar: una se queda prendida, otra se apaga sola, el reloj corre el doble. Algo se metió en la máquina.

#### Imagen
- la señora Lumen (señora mayor, chal de vitral, anteojos de cristal) se lleva la máquina en un carrito; de noche, en su tienda, una luz parpadea rara.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

## S02-N04 · Jefe: el Fundido

```meta
tipo: jefe
padre: S02-N03
precio: 10
criatura: dragon
insignia: Reflejos de Neón
insignia_descripcion: Hiciste andar la máquina del Arcade: un reloj que obedece, rondas que empiezan de cero, el teclado y un récord que se recuerda y se festeja.
usa: react.efectos, react.estado, react.store
```

### Crónica

En la tienda de la señora Lumen, de noche, la máquina de las luces se volvió loca. Adentro hay algo: un **foco quemado** gigante, con el vidrio negro y un filamento roto que chisporrotea. Es el **Fundido**. Todo lo que toca se apaga… o se enciende cuando no debe.

—Esta mañana andaba perfecta —dice la señora Lumen, con la linterna en la mano—. El Fundido cambió cosas chiquitas, una por una.

### Objetivos

- Integrar todo lo de la Senda: el reloj, la ronda, el teclado y el récord.
- Encontrar y arreglar cada **truco** del Fundido.

### Antes de empezar

- Los nodos de la Senda (S02-N01 a S02-N03).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar la máquina al final.
2. **Ejecutá el código como está** y buscá qué cambió el Fundido.
3. **Arreglá** ese truco (la tabla de abajo), y ejecutá.

#### Los trucos del Fundido
| El Fundido… | La defensa |
|---|---|
| usa el paso del primer dibujo | `setPaso((p) => p + 1)` |
| saca la limpieza del reloj | `return () => clearInterval(id)` |
| cambia el arreglo mismo | `[...acertadas, paso]` |
| le saca la `key` a la ronda | `<Ronda key={ronda} … />` |
| compara con el récord de ahora | el de antes, guardado al empezar |

### Código de ejemplo

```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

### ¿Para qué sirve?

Son los cinco errores más comunes con relojes y estado en React. Reconocerlos de memoria ahorra horas.

### Errores habituales

**Orco: el reloj trabado.** Una función que se creó una vez ve los valores de esa vez.

**Dos relojes.** Sin limpieza, cada vez que el efecto vuelve a correr suma uno.

### Referencias

- [El ciclo de vida de los efectos](https://es.react.dev/learn/lifecycle-of-reactive-effects) (en castellano).

### Micro-misión S02-N04-P1 · El reloj que se traba

```meta
lugar: La tienda de la señora Lumen, de noche
personajes: Vex, Gheco, la señora Lumen, el Fundido
criatura: orc
carta: Truco 1 | setPaso(paso + 1) usa el paso del primer dibujo · se queda en 1 · setPaso((p) => p + 1)
recompensa: xp 10, oro 10
```

#### Escena
El primer truco del Fundido: la máquina avanza una luz y se **traba** ahí, para siempre.

#### Gheco sugiere
El reloj se crea una vez y usa el `paso` de **ese** dibujo: `setPaso(paso + 1)` hace `0 + 1` una y otra vez. Pedile a React el paso de ese momento, con una función:

```tsx
setInterval(() => setPaso((p) => p + 1), ritmo)
```

#### Desafío
Destrabá el reloj.

#### Pasos
1. Tocá **Ejecutar**: la luz se queda en el paso 1.
2. Cambiá `setPaso(paso + 1)` por `setPaso((p) => p + 1)`.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 3500
```

#### Estado
```
.encendida
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso(paso + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida: 3
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
Las luces vuelven a saltar. Al Fundido se le cae un pedazo de vidrio negro.

#### Imagen
- el Fundido (un foco quemado gigante, con el vidrio negro y un filamento roto que chisporrotea, que apaga lo que toca), agarrado de una máquina de reflejos con nueve luces redondas en tres filas en una tienda de vitrales de noche.
- la señora Lumen (señora mayor, chal de vitral, anteojos de cristal) con una linterna; un orco de estática.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N04-P2 · El reloj doble

```meta
lugar: La tienda de la señora Lumen, de noche
personajes: Vex, Gheco, la señora Lumen, el Fundido
carta: Truco 2 | sin limpieza, el reloj viejo sigue · pausa y seguir: dos relojes · return () => clearInterval(id)
recompensa: xp 10, oro 10
```

#### Escena
El segundo truco: la señora Lumen aprieta **Pausa** y **Seguir**… y la máquina pasa a ir al **doble** de rápido.

#### Gheco sugiere
El Fundido sacó la **limpieza** del efecto. Al cambiar `jugando`, React no tiene cómo apagar el reloj viejo, y el efecto pone uno nuevo: quedan **dos**. Devolvé la limpieza:

```tsx
return () => clearInterval(id);
```

#### Desafío
Devolvé la limpieza al reloj.

#### Pasos
1. Tocá **Ejecutar**: después de **Pausa** y **Seguir**, salta dos luces por segundo.
2. Agregá la limpieza al final del efecto.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1500
click button "Pausa"
click button "Seguir"
esperar 1000
```

#### Estado
```
.encendida
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.encendida: 9
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
Un solo reloj otra vez. El Fundido chisporrotea, furioso.

#### Imagen
- Dos relojes de luz superpuestos sobre una máquina de reflejos con nueve luces redondas en tres filas, uno se apaga.
- el Fundido (un foco quemado gigante, con el vidrio negro y un filamento roto que chisporrotea, que apaga lo que toca) chisporrotea; la señora Lumen (señora mayor, chal de vitral, anteojos de cristal).
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N04-P3 · La luz que no se apaga

```meta
lugar: La tienda de la señora Lumen, de noche
personajes: Vex, Gheco, Lía, el Fundido
criatura: ogre
carta: Truco 3 | push cambia el arreglo mismo · React no se entera · [...acertadas, paso]
recompensa: xp 10, oro 10
```

#### Escena
El tercer truco: Lía apaga la luz a tiempo… y la luz **sigue prendida**. Los puntos no suben.

#### Gheco sugiere
El Fundido cambió la copia por `push`, que cambia el arreglo **mismo**: para React es el mismo arreglo y no redibuja. Volvé a la copia:

```tsx
setAcertadas([...acertadas, paso]);
```

#### Desafío
Hacé que la luz se apague al tocarla.

#### Pasos
1. Tocá **Ejecutar**: se toca la luz del paso 1 y no se apaga.
2. Cambiá las dos líneas de `push` por la de arriba.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 1500
click .luces button:nth-child(1)
```

#### Estado
```
.puntos
.encendida #
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    acertadas.push(paso);
    setAcertadas(acertadas);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.puntos: Puntos: 1 · Fallos: 1
.encendida #: 0
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
La luz se apaga en el momento. Lía suma su punto.

#### Imagen
- Una luz de una máquina de reflejos con nueve luces redondas en tres filas que se apaga al tocarla; un ogro de estática con un arreglo en la mano.
- Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces); el Fundido (un foco quemado gigante, con el vidrio negro y un filamento roto que chisporrotea, que apaga lo que toca), más chico.
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N04-P4 · La ronda que no vuelve

```meta
lugar: La tienda de la señora Lumen, de noche
personajes: Vex, Gheco, Bru, el Fundido
carta: Truco 4 | sin key, Otra ronda no cambia nada · la key tira la pieza y arma otra
recompensa: xp 15, monedas 5
```

#### Escena
El cuarto truco: Bru aprieta **Otra ronda** y la máquina se queda en *Fin de la ronda*.

#### Gheco sugiere
El Fundido le sacó la `key` a la ronda. Sin ella, `Ronda` es la misma pieza, con su estado viejo. Devolvésela (S02-N02):

```tsx
<Ronda key={ronda} … />
```

#### Desafío
Hacé que **Otra ronda** vuelva a empezar.

#### Pasos
1. Agregá `key={ronda}` a `<Ronda … />`.
2. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 10500
click button "Otra ronda"
esperar 1500
```

#### Estado
```
.fin
.encendida
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.fin: (no hay)
.encendida: 1
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
La máquina arranca de nuevo. Al Fundido le queda un solo hilo del filamento.

#### Imagen
- una máquina de reflejos con nueve luces redondas en tres filas que se reinicia con un destello; el Fundido (un foco quemado gigante, con el vidrio negro y un filamento roto que chisporrotea, que apaga lo que toca) casi apagado.
- Bru (chico de 8, campera amarilla y una linterna de juguete).
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S02-N04-P5 · El récord que no se festeja

```meta
lugar: La tienda de la señora Lumen, de noche
personajes: Vex, Gheco, la señora Lumen, Tomi, Bru, Lía, el Fundido
criatura: dragon
carta: El Fundido | compara con el récord de ahora, que ya se anotó · el de antes se guarda al empezar · useState(() => getState())
recompensa: xp 50, oro 50, monedas 1
item: Filamento del Fundido
```

#### Escena
El último truco, el más escondido: Tomi hace récord y la máquina **no lo festeja**. El Fundido se ríe con un zumbido eléctrico.

#### Gheco sugiere
Mirá el cartel de *¡Nuevo récord!*: compara con `record`, que es el récord **de ahora**, y al terminar ya se anotó el nuevo (S02-N03). Compará con el de **antes**, guardado al empezar la ronda:

```tsx
const [anterior] = useState(() => useRecords.getState().records[nivel]);
```

Y en el cartel, `puntos > anterior`.

#### Desafío
Hacé que la máquina festeje el récord.

#### Pasos
1. Agregá `anterior` debajo de los estados de la ronda.
2. En el cartel, cambiá `record` por `anterior`.
3. Tocá **Ejecutar**.

#### Archivos
arcade.css
```css
.luces { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; margin: 8px 0; }
.luz { width: 56px; height: 56px; border-radius: 50%; border: 2px solid #334155; background: #111827; color: #64748b; font: 600 16px system-ui; }
.luz.encendida { background: #fde047; color: #1f2937; box-shadow: 0 0 18px #fde047; }
.puntos, .record { font: 600 16px system-ui; }
@media (prefers-reduced-motion: no-preference) { .luz { transition: background 0.1s; } }
```

#### Eventos
```
esperar 500
click .luces button:nth-child(5)
esperar 1000
click .luces button:nth-child(1)
esperar 1000
click .luces button:nth-child(9)
esperar 9000
```

#### Estado
```
.nuevo
.record
```

#### Código inicial
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > record && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
.nuevo: ¡Nuevo récord!
.record: Récord: 3
```

#### Solución
```tsx
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import './arcade.css';

// Qué luz se prende en cada paso: la cinta de la máquina (siempre la misma, como en un arcade viejo)
const CINTA = [4, 0, 8, 2, 6, 1, 7, 3, 5, 4];
const LUCES = [0, 1, 2, 3, 4, 5, 6, 7, 8];   // las nueve luces, por su posición
const LARGO = CINTA.length;   // pasos por ronda
const RITMOS = { facil: 1000, dificil: 500 } as const;   // cada cuántos milisegundos se pasa a la luz siguiente
type Nivel = keyof typeof RITMOS;   // 'facil' | 'dificil'

type Records = Record<Nivel, number>;
type Nucleo = {
  records: Records;
  registrar: (nivel: Nivel, puntos: number) => void;
  borrar: () => void;
};

const useRecords = create<Nucleo>()(
  persist(
    (set) => ({
      records: { facil: 0, dificil: 0 },
      registrar: (nivel, puntos) => set((s) => (puntos > s.records[nivel] ? { records: { ...s.records, [nivel]: puntos } } : s)),
      borrar: () => set({ records: { facil: 0, dificil: 0 } }),
    }),
    { name: 'arcade-records' },
  ),
);

function Ronda({ nivel, alReiniciar }: { nivel: Nivel; alReiniciar: () => void }) {
  const [paso, setPaso] = useState(0);
  const [acertadas, setAcertadas] = useState<number[]>([]);   // los pasos en los que se apagó la luz a tiempo
  const [jugando, setJugando] = useState(true);
  const terminada = paso >= LARGO;
  const ritmo = RITMOS[nivel];
  const [anterior] = useState(() => useRecords.getState().records[nivel]);   // el récord de cuando empezó la ronda
  const record = useRecords((s) => s.records[nivel]);
  const registrar = useRecords((s) => s.registrar);
  const otra = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!jugando || terminada) return;
    const id = setInterval(() => setPaso((p) => p + 1), ritmo);
    return () => clearInterval(id);
  }, [jugando, terminada, ritmo]);

  useEffect(() => {
    if (terminada) registrar(nivel, puntos);   // la ronda termina sola: no hay un evento de la persona
  }, [terminada]);

  useEffect(() => {
    if (terminada) otra.current?.focus();
  }, [terminada]);

  const encendida = terminada || acertadas.includes(paso) ? null : CINTA[paso];
  const puntos = acertadas.length;
  const fallos = Math.min(paso, LARGO) - acertadas.filter((a) => a < paso).length;   // las luces que se fueron sin apagar

  function apagar(i: number) {
    if (i !== encendida) return;   // solo vale la que está prendida
    setAcertadas([...acertadas, paso]);
  }

  // Las teclas 1 a 9 apagan las luces, como los botones de la máquina
  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) apagar(n - 1);
    }
    window.addEventListener('keydown', alApretar);
    return () => window.removeEventListener('keydown', alApretar);
  });   // sin lista: se vuelve a poner en cada dibujo, con el apagar de ese dibujo

  return (
    <section>
      <p className="puntos" role="status">Puntos: {puntos} · Fallos: {fallos}</p>
      <p className="record">Récord: {record}</p>
      {terminada && <p className="fin">Fin de la ronda: {puntos} de {LARGO}</p>}
      {terminada && puntos > anterior && <p className="nuevo">¡Nuevo récord!</p>}
      <div className="luces">
        {LUCES.map((i) => (
          <button key={i} className={i === encendida ? 'luz encendida' : 'luz'} aria-label={`Luz ${i + 1}${i === encendida ? ': encendida' : ''}`} onClick={() => apagar(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      {!terminada && <button onClick={() => setJugando(!jugando)}>{jugando ? 'Pausa' : 'Seguir'}</button>}
      {terminada && <button ref={otra} onClick={alReiniciar}>Otra ronda</button>}
    </section>
  );
}

export default function Arcade() {
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [ronda, setRonda] = useState(1);

  return (
    <main>
      <label htmlFor="nivel">Nivel</label>
      <select id="nivel" value={nivel} onChange={(e) => setNivel(e.target.value as Nivel)}>
        <option value="facil">Fácil</option>
        <option value="dificil">Difícil</option>
      </select>
      <button onClick={() => useRecords.getState().borrar()}>Borrar récords</button>
      <Ronda key={ronda} nivel={nivel} alReiniciar={() => setRonda(ronda + 1)} />
    </main>
  );
}
```

#### Al superarla
*¡Nuevo récord!* El cartel titila tan fuerte que el Fundido no lo aguanta: se le corta el último hilo del filamento y cae, apagado, como un foco viejo.

La señora Lumen pone la máquina en la vidriera de la tienda. Esa misma noche, los chicos del Arcade hacen fila en la vereda para jugar, y Amancio, con el teclado, les gana a todos en fácil.

#### Imagen
- La vidriera de la tienda de la señora Lumen con una máquina de reflejos con nueve luces redondas en tres filas encendida y un cartel de *¡Nuevo récord!*; afuera, una fila de chicos.
- el Fundido (un foco quemado gigante, con el vidrio negro y un filamento roto que chisporrotea, que apaga lo que toca), apagado en el piso.
- Tomi (chico de 11, buzo celeste con capucha y auriculares), Bru (chico de 8, campera amarilla y una linterna de juguete) y Lía (chica de 12, pelo castaño atado, campera de calle cerrada, zapatillas con luces); Amancio (señor mayor, anteojos oscuros, bastón blanco, saco cerrado gris) en el teclado; la señora Lumen (señora mayor, chal de vitral, anteojos de cristal).
- Vex (androide de vitral con todas las líneas de neón encendidas y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.
