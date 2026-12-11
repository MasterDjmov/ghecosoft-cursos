# RAMA R01 · La Aduana de los Contratos: el TypeScript que hace falta

```meta
tipo: tronco
posicion: 1
```

## R01-N01 · Tipos e inferencia

```meta
tipo: tema
padre: R00-N01
precio: 10
criatura: goblin
temas: cal.tipos, js.typescript
usa: react.componentes
```

### Crónica

Para llegar a los Talleres de Piezas hay que pasar por la **Aduana de los Contratos**: un galpón de vidrio lleno de cintas que llevan cajas de luz de un lado al otro. Cada caja lleva pegada una etiqueta: *texto*, *número*, *encendido o apagado*. Si una caja no coincide con su etiqueta, una compuerta se cierra y la caja vuelve.

Vex llega en un carrito, porque todavía es solo una cabeza. La empuja **Ohm**, un robot viejo de mantenimiento, bajito, de latón gastado, que barre chispas con una escoba de cerdas de luz. —En la Aduana nadie pasa sin contrato —le dice, con una voz que cruje—. Ni las cajas, ni las piezas, ni vos.

{mentor} asoma un tentáculo por el techo. —Acá se habla **TypeScript**: la lengua de los contratos. Cada dato dice qué es antes de entrar a una pieza. Si no coincide, la compuerta se cierra antes de que el cartel se rompa.

### Objetivos

- Anotar el tipo de una variable: `string`, `number` y `boolean`.
- Aprovechar la **inferencia**: si el valor ya lo dice, no hace falta anotar.
- Anotar una lista: `string[]`, `number[]`.
- Leer el error de tipos que más vas a ver: `TS2322`.

### Antes de empezar

- La Clase 0: un componente, las llaves y el `export default`.
- **Si hiciste el Mirador** (el curso de TypeScript), esto ya lo sabés: es un repaso rápido. Está explicado a fondo en sus nodos R00-N01 (*Hola, TypeScript*) y R01-N01 (*Tipos básicos y arreglos*).
- **Si no lo hiciste**, no pasa nada: acá está lo justo para React.

### Explicación

#### Los contratos: el tipo de cada dato
En TypeScript, después del nombre de una variable van **dos puntos** y su **tipo**:

```tsx
const nombre: string = 'Vex';     // un texto
const piezas: number = 1;         // un número
const despierta: boolean = true;  // true o false
```

Antes de dibujar nada, el **compilador** revisa que cada valor coincida con su tipo. Si no coincide, **no se dibuja nada** y te dice la línea:

```
Línea 2: El tipo 'string' no se puede asignar al tipo 'number'. (TS2322)
```

`'7'` (con comillas) es un texto; `7` (sin comillas) es un número.

#### La inferencia: no hace falta anotar todo
Si la variable empieza con un valor, TypeScript **deduce** el tipo solo:

```tsx
const volumen = 7;     // TypeScript ya sabe que es number
```

Anotá cuando el tipo no se ve a simple vista. Cuando el valor ya lo dice, dejá que TypeScript lo deduzca. En React vas a ver muchísimo de las dos formas.

#### Las listas
Una lista (un **arreglo**) se anota con el tipo de lo que lleva y `[]`:

```tsx
const palabras: string[] = ['hola', 'luz'];
const niveles: number[] = [1, 2, 3];
```

Para mostrar una lista en un cartel, por ahora, se juntan sus elementos en un texto con `join`: `{palabras.join(' ')}` da `hola luz`. Y `palabras.length` dice cuántos tiene. (En R02 vas a ver la forma de React de mostrar listas.)

### Código de ejemplo

```tsx
export default function App() {
  const nombre: string = 'Vex';
  const volumen = 7;                       // inferencia: number
  const palabras: string[] = ['hola', 'luz', 'Prismalia'];

  return (
    <main>
      <h1>{nombre} habla</h1>
      <p>Volumen {volumen}</p>
      <p>Sabe {palabras.length} palabras: {palabras.join(', ')}</p>
    </main>
  );
}
```

Tocá **Ejecutar**: se ve *Vex habla*, *Volumen 7* y *Sabe 3 palabras: hola, luz, Prismalia*. Cambiá `volumen` por `'siete'` en la línea del `const` anotándolo como `number` y mirá qué dice el compilador.

### ¿Para qué sirve?

En React, los datos pasan de pieza en pieza. Si una pieza espera un número y le llega un texto, el error aparece lejos de donde nació. Con los tipos, el compilador lo frena **en la línea donde se equivocó**, antes de que alguien vea el cartel roto.

### Errores habituales

**Goblin: el tipo no encaja (TS2322).** `const volumen: number = '7'`. Revisá qué tipo le diste y qué le guardás.

**Slime: el tipo mal escrito.** Los tipos van en minúscula: `string`, `number`, `boolean`. `Numero` o `numero` no existen (`TS2304` o `TS2552`).

**Goblin: un elemento de otro tipo en la lista.** `const niveles: number[] = [1, 2, '3']` da `TS2322` en el `'3'`.

### Referencias

- [TypeScript en 5 minutos](https://www.typescriptlang.org/es/docs/handbook/typescript-in-5-minutes.html) (en castellano): los tipos básicos y la inferencia, con ejemplos.

### Micro-misión R01-N01-P1 · La etiqueta de la caja

```meta
lugar: La Aduana de los Contratos
personajes: Vex, Gheco, Ohm
carta: Anotar un tipo | const voz: string = 'hola' · lo de después de : es el tipo · string, number, boolean
recompensa: xp 10, oro 10
```

#### Escena
En la primera compuerta de la Aduana, una caja de luz espera con la etiqueta en blanco. Ohm la señala con la escoba. —Sin etiqueta no pasa.

#### Gheco sugiere
**TypeScript** es JavaScript con **tipos**: a cada dato le decís qué clase de valor es (texto, número…), y el compilador revisa que todo encaje antes de ejecutar. Después del nombre de la variable van **dos puntos** y el tipo:

```tsx
const ciudad: string = 'Prismalia';
```

`string` es el tipo de los **textos**. Los otros dos básicos son `number` (números) y `boolean`, que solo puede ser `true` (verdadero) o `false` (falso). Van en minúscula.

#### Desafío
Completá el tipo de `voz` para que la caja pase la compuerta.

#### Pasos
1. Buscá el `___` después de `voz:`.
2. Cambialo por `string`: `'Encendida'` es un texto.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Voz: Encendida`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const voz: ___ = 'Encendida';
  return <p>Voz: {voz}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Voz: Encendida
```

#### Solución
```tsx
export default function App() {
  const voz: string = 'Encendida';
  return <p>Voz: {voz}</p>;
}
```

#### Al superarla
La compuerta se abre con un zumbido y la caja sigue su camino. Ohm asiente, haciendo crujir el cuello.

#### Imagen
- Un galpón de vidrio con cintas transportadoras de luz que llevan cajas de luz con etiquetas (sin letras legibles), y una compuerta de neón abriéndose.
- La cabeza de Vex (androide de vitral celeste y violeta, líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian) va en un carrito de vidrio empujado por Ohm (robot viejo y bajito de latón gastado, un solo ojo ámbar, ruedas en vez de piernas, una escoba de cerdas de luz).
- Gheco (gecko de luz cian, flaco, con antiparras) parado sobre la caja.

### Micro-misión R01-N01-P2 · El volumen de la voz

```meta
lugar: La Aduana de los Contratos
personajes: Vex, Gheco
criatura: goblin
carta: TS2322 | '7' es un texto, 7 es un número · el valor tiene que coincidir con el tipo · no se dibuja nada hasta arreglarlo
recompensa: xp 10, oro 10
```

#### Escena
Vex quiere probar su voz más fuerte. Pero un **goblin** de dedos de vidrio le cambió el número del volumen por un texto, y la compuerta no deja pasar la caja.

#### Gheco sugiere
Si un valor no coincide con el tipo de la variable, el compilador frena y no se dibuja nada:

```
Línea 2: El tipo 'string' no se puede asignar al tipo 'number'. (TS2322)
```

`'7'` (con comillas) es un **texto**; `7` (sin comillas) es un **número**. La variable `volumen` es `number`: solo acepta números.

#### Desafío
Ejecutá, leé el error y arreglá el valor del volumen.

#### Pasos
1. Tocá **Ejecutar** y leé el error: está en la línea 2.
2. En esa línea, sacale las comillas al `'7'`.
3. Tocá **Ejecutar**. El párrafo tiene que decir `Volumen 7`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const volumen: number = '7';
  return <p>Volumen {volumen}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Volumen 7
```

#### Solución
```tsx
export default function App() {
  const volumen: number = 7;
  return <p>Volumen {volumen}</p>;
}
```

#### Al superarla
—¡VOLUMEN SIETE! —grita Vex, y todas las cajas de la Aduana vibran. El goblin se tapa los oídos y sale corriendo.

#### Imagen
- La Aduana de vidrio con cintas de luz; las cajas vibran con ondas de sonido dibujadas como anillos de neón.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, gritando contenta; ondas de neón salen de su boca.
- Un goblin chiquito de dedos de vidrio se tapa los oídos y escapa; Gheco se agarra las antiparras.

### Micro-misión R01-N01-P3 · La compuerta que se cierra

```meta
lugar: La compuerta de los números
personajes: Vex, Gheco, Ohm
criatura: goblin
carta: Ver el error a propósito | la micro-misión no dibuja: compara los errores · TS2322 en la línea 3 · así se lee lo que avisa el compilador
recompensa: xp 15, monedas 3
```

#### Escena
Ohm quiere que Vex vea con sus propios ojos cómo trabaja la compuerta. —Meté una caja con la etiqueta equivocada. Mirá qué pasa.

#### Gheco sugiere
Esta micro-misión es distinta: **no dibuja nada**. Solo revisa los tipos, y lo que se compara son los **errores** del compilador. Para superarla, el código tiene que dar exactamente este error:

```
TS2322 en la línea 3
```

Si el código está bien, sale `Compila sin errores`. Así aprendés a leer qué avisa el compilador y dónde.

En el código aparece **`let`**: crea una variable igual que `const`, pero **se puede cambiar** después (`canal = …`). Con `const`, el valor queda fijo.

#### Desafío
Hacé que el compilador frene en la línea 3: guardá en `canal` el **texto** `'cuatro'` en lugar del número `4`.

#### Pasos
1. Buscá la línea 3: `canal = 4;`.
2. Cambiá el `4` por `'cuatro'`, con comillas.
3. Tocá **Ejecutar**. Tiene que salir `TS2322 en la línea 3`.

#### Compilador
sí

#### Código inicial
```tsx
export default function App() {
  let canal: number = 1;
  canal = 4;
  return <p>Canal {canal}</p>;
}
```

#### Salida esperada
```
TS2322 en la línea 3
```

#### Solución
```tsx
export default function App() {
  let canal: number = 1;
  canal = 'cuatro';
  return <p>Canal {canal}</p>;
}
```

#### Al superarla
La compuerta se cierra de golpe y la caja vuelve por la cinta, intacta. —¿Ves? —dice Ohm—. Se frenó **antes** de romper nada.

#### Imagen
- Una compuerta de neón cerrándose sobre una cinta transportadora de luz; una caja de luz rebota hacia atrás, entera.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira desde su carrito, sorprendida.
- Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas, escoba de luz) señala la compuerta; Gheco en el borde del carrito.

### Micro-misión R01-N01-P4 · Las palabras de Vex

```meta
lugar: La cinta de las listas
personajes: Vex, Gheco
criatura: goblin
carta: Listas con tipo | string[] es una lista de textos · un elemento de otro tipo da TS2322 · join las junta en un texto
recompensa: xp 15, monedas 3
```

#### Escena
Vex está juntando las palabras que ya aprendió en una caja larga, la de las listas. Pero entre las palabras se coló un número.

#### Gheco sugiere
Una **lista** va entre corchetes, con los **elementos** (cada cosa que guarda) separados por comas: `['cian', 'violeta']`. Se anota con el tipo de lo que lleva y `[]`: `string[]` es una lista de textos. Si se cuela algo de otro tipo, el compilador marca ese elemento (`TS2322`).

Para mostrarla en el cartel, `join` junta los elementos en un solo texto, con lo que le digas en el medio:

```tsx
const colores: string[] = ['cian', 'violeta'];
<p>{colores.join(' y ')}</p>   // cian y violeta
```

#### Desafío
Arreglá la lista para que solo tenga textos: el número `3` tiene que ser la palabra `'tres'`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En la lista, cambiá `3` por `'tres'`.
3. Tocá **Ejecutar**. Tiene que salir `hola, luz, tres`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const palabras: string[] = ['hola', 'luz', 3];
  return <p>{palabras.join(', ')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: hola, luz, tres
```

#### Solución
```tsx
export default function App() {
  const palabras: string[] = ['hola', 'luz', 'tres'];
  return <p>{palabras.join(', ')}</p>;
}
```

#### Al superarla
La caja de las listas se cierra con las tres palabras adentro, ordenadas. Vex las repite en voz baja, para no olvidarlas.

#### Imagen
- Una caja larga de vidrio con tres palabras de luz flotando adentro (sin letras legibles) sobre una cinta transportadora; un numerito de luz es expulsado por un costado.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira la caja desde su carrito.
- Gheco empuja el numerito fuera de la caja con la cola.

### Micro-misión R01-N01-P5 · Cuántas palabras

```meta
lugar: La cinta de las listas
personajes: Vex, Gheco, Ohm
carta: Inferencia y length | const lista = ['a', 'b'] ya es string[] · lista.length dice cuántos hay · no hace falta anotar lo que se ve
recompensa: xp 15, monedas 4
```

#### Escena
Ohm quiere anotar cuántas palabras sabe Vex en su planilla. —Y no me hagas escribir el tipo, que estoy viejo.

#### Gheco sugiere
Si la variable empieza con un valor, TypeScript **deduce** el tipo: `const palabras = ['hola', 'luz']` ya es `string[]`, sin anotarlo. Eso se llama **inferencia**.

`length` («largo») dice cuántos elementos tiene la lista: `palabras.length` da `2`. El punto se lee «de»: el largo de `palabras`.

#### Desafío
Completá el párrafo para que diga cuántas palabras hay en la lista.

#### Pasos
1. Buscá el `___` adentro del `<p>`.
2. Cambialo por `{palabras.length}`.
3. Tocá **Ejecutar**. Tiene que salir `Vex sabe 4 palabras`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const palabras = ['hola', 'luz', 'tres', 'Prismalia'];
  return <p>Vex sabe ___ palabras</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Vex sabe 4 palabras
```

#### Solución
```tsx
export default function App() {
  const palabras = ['hola', 'luz', 'tres', 'Prismalia'];
  return <p>Vex sabe {palabras.length} palabras</p>;
}
```

#### Al superarla
Ohm anota un 4 en su planilla de vidrio y le da a Vex un **prisma**, con un rayo de neón adentro. —Por la buena letra.

#### Imagen
- Una planilla de vidrio luminosa en la mano de Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas, escoba de luz), con un número escrito (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) en su carrito, mirando un prisma chiquito con un rayo de neón adentro.
- Gheco sentado sobre el carrito.

### Micro-misión R01-N01-P6 · La primera caja de Vex

```meta
lugar: La Aduana de los Contratos
personajes: Vex, Gheco, Ohm, Jexa
carta: Todo junto | string, number y string[] · anotar o dejar que se deduzca · join y length en el cartel
recompensa: xp 20, oro 15
```

#### Escena
—Ahora armá tu propia caja —dice {mentor} desde el techo—. Con tu nombre, tu volumen y tus palabras. Si pasa la compuerta, la Aduana te deja seguir.

#### Gheco sugiere
Juntá todo:
- `nombre` es un texto: `string`;
- `volumen` es un número: `number`;
- `palabras` es una lista de textos: `string[]`.

En el cartel, `join(', ')` junta las palabras y `length` las cuenta.

#### Desafío
Completá los tres tipos y el párrafo de las palabras.

#### Pasos
1. Cambiá los tres `___` de los tipos por `string`, `number` y `string[]`, en ese orden.
2. En el último `<p>`, cambiá el `___` por `{palabras.length}`.
3. Tocá **Ejecutar**. Tienen que verse `Vex`, `Volumen 7` y `2 palabras: hola, luz`.

#### Estado
```
h1
p
```

#### Código inicial
```tsx
export default function App() {
  const nombre: ___ = 'Vex';
  const volumen: ___ = 7;
  const palabras: ___ = ['hola', 'luz'];
  return (
    <main>
      <h1>{nombre}</h1>
      <p>Volumen {volumen}</p>
      <p>___ palabras: {palabras.join(', ')}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
h1: Vex
p: Volumen 7
p: 2 palabras: hola, luz
```

#### Solución
```tsx
export default function App() {
  const nombre: string = 'Vex';
  const volumen: number = 7;
  const palabras: string[] = ['hola', 'luz'];
  return (
    <main>
      <h1>{nombre}</h1>
      <p>Volumen {volumen}</p>
      <p>{palabras.length} palabras: {palabras.join(', ')}</p>
    </main>
  );
}
```

#### Al superarla
La caja de Vex pasa la compuerta sin un zumbido. Del otro lado, la cinta la lleva hacia una sala más grande, donde las cajas no tienen un solo dato: tienen fichas enteras.

#### Imagen
- Una caja de luz con la etiqueta encendida pasando por una compuerta de neón abierta, hacia una sala más grande de la Aduana.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, ojos cian) en su carrito, contenta.
- Ohm (robot viejo de latón, un ojo ámbar, ruedas, escoba de luz) empuja el carrito; un tentáculo de neón violeta de Jexa baja del techo; Gheco en la caja.

## R01-N02 · La forma de un objeto

```meta
tipo: tema
padre: R01-N01
precio: 10
criatura: skeleton
temas: cal.tipos, poo.interfaces
usa: react.componentes, js.fundamentos
```

### Crónica

En la sala grande de la Aduana, las cajas llevan **fichas**: no un dato suelto, sino varios juntos, cada uno con su nombre. Una ficha de pieza dice su nombre, su nivel y su color. Al lado de cada cinta hay un **molde de vidrio** con la forma exacta que tiene que tener la ficha. Si a la ficha le falta algo, o le sobra, el molde no cierra.

—Las piezas de Prismalia se pasan fichas todo el tiempo —dice Ohm—. Si cada una sabe qué forma tiene la ficha que le llega, nunca se equivocan.

### Objetivos

- Describir la forma de un objeto con `type`.
- Usar propiedades **opcionales** (`?`) y mostrar un valor por defecto con `??`.
- Limitar un texto a unas pocas opciones con una **unión**: `'cian' | 'violeta'`.
- Anotar una lista de objetos: `Ficha[]`.

### Antes de empezar

- R01-N01: tipos básicos, inferencia y listas.
- De JavaScript: qué es un objeto (`{ nombre: 'Vex', nivel: 1 }`) y cómo se lee una parte (`ficha.nombre`). Está en la Feria, R01-N06 (*Objetos, desestructuración y spread*).
- **Si hiciste el Mirador**, esto lo viste a fondo en R01-N05 (*interface*) y R01-N06 (*type: uniones*). En React se usa mucho `type` para las props; acá vamos con `type`.

### Explicación

#### `type`: el molde de una ficha
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

const cabeza: Ficha = { nombre: 'cabeza', nivel: 1 };
```
- `type Ficha = { … }` le pone **nombre** a una forma. Los nombres de los tipos van con mayúscula.
- Adentro, cada propiedad con su tipo, separadas por `;`.
- `const cabeza: Ficha` dice que `cabeza` tiene que tener **esa** forma: ni le puede faltar nada, ni puede tener algo que el tipo no dice.

Si falta una propiedad, el compilador lo dice con su nombre:
```
La propiedad "nivel" falta en el tipo "{ nombre: string; }", pero es obligatoria en el tipo "Ficha". (TS2741)
```

#### Opcionales: el `?`
Una propiedad que **puede no estar** lleva `?`:
```tsx
type Ficha = { nombre: string; apodo?: string };
```
Si no está, vale `undefined`. Para mostrar otra cosa en ese caso se usa `??` («si no hay, usá esto»): `{ficha.apodo ?? 'sin apodo'}`.

#### Uniones: solo estas opciones
```tsx
type Color = 'cian' | 'violeta' | 'dorado';
const luz: Color = 'cian';     // bien
const otra: Color = 'rojo';    // ✗ TS2322: 'rojo' no es una de las opciones
```
La barra `|` se lee «o». Es ideal para los datos que tienen unas pocas opciones fijas: un color, un estado (`'encendida' | 'apagada'`), un tamaño.

#### Listas de fichas
```tsx
const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
];
```
`piezas[0]` es la primera ficha y `piezas[0].nombre` su nombre.

### Código de ejemplo

```tsx
type Color = 'cian' | 'violeta' | 'dorado';

type Ficha = {
  nombre: string;
  nivel: number;
  color: Color;
  apodo?: string;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1, color: 'cian', apodo: 'la que piensa' },
  { nombre: 'torso', nivel: 0, color: 'violeta' },
];

export default function App() {
  const primera = piezas[0];
  const segunda = piezas[1];
  return (
    <main>
      <h1>{piezas.length} fichas</h1>
      <p>{primera.nombre} ({primera.color}): {primera.apodo ?? 'sin apodo'}</p>
      <p>{segunda.nombre} ({segunda.color}): {segunda.apodo ?? 'sin apodo'}</p>
    </main>
  );
}
```

Los tipos y la lista pueden ir **afuera** del componente: son de todo el archivo. Tocá **Ejecutar**: la cabeza muestra su apodo y el torso, *sin apodo*.

### ¿Para qué sirve?

Cada pieza de React recibe una ficha con sus datos (sus **props**, en R02). Con `type`, el compilador sabe qué trae esa ficha: si te olvidás de pasar algo, o escribís mal un nombre, te avisa en la línea donde pasó.

### Errores habituales

**Esqueleto: falta una propiedad (TS2741).** La ficha no tiene algo que el tipo pide. Agregala, o marcala como opcional con `?` si de verdad puede faltar.

**Esqueleto: la propiedad no existe (TS2339 o TS2353).** Escribiste `ficha.nivell` o le pusiste a la ficha algo que el tipo no tiene. Revisá el nombre.

**Goblin: una opción que no está en la unión (TS2322).** `'rojo'` no es `'cian' | 'violeta' | 'dorado'`.

### Referencias

- [Tipos de objeto](https://www.typescriptlang.org/docs/handbook/2/objects.html) (en inglés): la forma de un objeto, las propiedades opcionales y `readonly`.

### Micro-misión R01-N02-P1 · El molde de la ficha

```meta
lugar: La sala de las fichas
personajes: Vex, Gheco, Ohm
carta: type | type Ficha = { nombre: string; nivel: number } · el nombre del tipo va con mayúscula · const x: Ficha = { … }
recompensa: xp 10, oro 10
```

#### Escena
Ohm le muestra a Vex un molde de vidrio con dos huecos: uno para el nombre y otro para el nivel. Al del nivel le falta la etiqueta.

#### Gheco sugiere
`type` le pone nombre a la **forma** de un objeto:

```tsx
type Caja = {
  peso: number;
  destino: string;
};
```

Cada **propiedad** (cada dato del objeto, con su nombre: `peso`, `destino`) lleva su tipo, y se separan con `;`. Después, `const c: Caja = { peso: 3, destino: 'Torre' }` dice que `c` tiene esa forma.

#### Desafío
Completá el tipo de `nivel` en el molde.

#### Pasos
1. Buscá el `___` en el `type Ficha`.
2. Cambialo por `number`: el nivel es un número.
3. Tocá **Ejecutar**. Tiene que salir `cabeza, nivel 1`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = {
  nombre: string;
  nivel: ___;
};

export default function App() {
  const cabeza: Ficha = { nombre: 'cabeza', nivel: 1 };
  return <p>{cabeza.nombre}, nivel {cabeza.nivel}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: cabeza, nivel 1
```

#### Solución
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

export default function App() {
  const cabeza: Ficha = { nombre: 'cabeza', nivel: 1 };
  return <p>{cabeza.nombre}, nivel {cabeza.nivel}</p>;
}
```

#### Al superarla
La ficha de la cabeza entra en el molde y encaja con un *clic* de vidrio.

#### Imagen
- Un molde de vidrio con dos huecos rectangulares iluminados y una ficha de luz encajando en él (sin letras legibles), sobre una mesa de la Aduana.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, mirando el molde.
- Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas) sostiene el molde; Gheco encima.

### Micro-misión R01-N02-P2 · La ficha incompleta

```meta
lugar: La sala de las fichas
personajes: Vex, Gheco
criatura: skeleton
carta: Falta una propiedad | TS2741 dice cuál falta · el tipo manda: la ficha tiene que estar completa · agregala
recompensa: xp 10, oro 10
```

#### Escena
Un **esqueleto** de alambre apagado dejó una ficha a medio llenar en la cinta: tiene el nombre del torso, pero no su nivel. El molde no cierra.

#### Gheco sugiere
Si a un objeto le falta una propiedad que el tipo pide, el compilador te dice **cuál**:

```
La propiedad "nivel" falta en el tipo "{ nombre: string; }", pero es obligatoria en el tipo "Ficha". (TS2741)
```

Se arregla agregándola, con su valor: `{ nombre: 'torso', nivel: 0 }`.

#### Desafío
Completá la ficha del torso: su nivel es `0`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. En la ficha del torso, después de `nombre: 'torso'`, agregá `, nivel: 0`.
3. Tocá **Ejecutar**. Tiene que salir `torso, nivel 0`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

export default function App() {
  const torso: Ficha = { nombre: 'torso' };
  return <p>{torso.nombre}, nivel {torso.nivel}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: torso, nivel 0
```

#### Solución
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

export default function App() {
  const torso: Ficha = { nombre: 'torso', nivel: 0 };
  return <p>{torso.nombre}, nivel {torso.nivel}</p>;
}
```

#### Al superarla
El molde se cierra y el esqueleto se desarma en un montón de alambre. —Nivel cero —dice Vex—. Por ahora.

#### Imagen
- Una ficha de luz incompleta que se completa al entrar en un molde de vidrio; un esqueleto de alambre de neón apagado se desarma al costado.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) en su carrito.
- Gheco señala el hueco que faltaba.

### Micro-misión R01-N02-P3 · El apodo que puede faltar

```meta
lugar: La sala de las fichas
personajes: Vex, Gheco, Ohm
carta: Opcional | apodo?: string · si no está, vale undefined · ficha.apodo ?? 'otra cosa'
recompensa: xp 15, monedas 3
```

#### Escena
Ohm tiene un apodo grabado en su ficha: *el Barrendero*. Vex no tiene ninguno todavía. —¿Y entonces mi ficha no entra?

#### Gheco sugiere
Una propiedad que puede no estar lleva **`?`** después del nombre:

```tsx
type Ficha = { nombre: string; apodo?: string };
```

Si la ficha no la tiene, vale `undefined`. Para mostrar otra cosa en ese caso, se usa **`??`**: «si no hay, usá esto».

```tsx
{ficha.apodo ?? 'sin apodo'}
```

#### Desafío
Hacé que el apodo sea opcional y que, si no está, el cartel diga `sin apodo`.

#### Pasos
1. En el `type`, cambiá `apodo: string;` por `apodo?: string;`.
2. En el segundo `<p>`, cambiá `{vex.apodo}` por `{vex.apodo ?? 'sin apodo'}`.
3. Tocá **Ejecutar**. Tienen que verse `Ohm: el Barrendero` y `Vex: sin apodo`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = {
  nombre: string;
  apodo: string;
};

export default function App() {
  const ohm: Ficha = { nombre: 'Ohm', apodo: 'el Barrendero' };
  const vex: Ficha = { nombre: 'Vex' };
  return (
    <main>
      <p>{ohm.nombre}: {ohm.apodo}</p>
      <p>{vex.nombre}: {vex.apodo}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Ohm: el Barrendero
p: Vex: sin apodo
```

#### Solución
```tsx
type Ficha = {
  nombre: string;
  apodo?: string;
};

export default function App() {
  const ohm: Ficha = { nombre: 'Ohm', apodo: 'el Barrendero' };
  const vex: Ficha = { nombre: 'Vex' };
  return (
    <main>
      <p>{ohm.nombre}: {ohm.apodo}</p>
      <p>{vex.nombre}: {vex.apodo ?? 'sin apodo'}</p>
    </main>
  );
}
```

#### Al superarla
Las dos fichas entran en el molde. —Ya te vas a ganar uno —dice Ohm, y le guiña su único ojo.

#### Imagen
- Dos fichas de luz lado a lado en una mesa de la Aduana (sin letras legibles), una con una línea más que la otra.
- Ohm (robot viejo de latón gastado, un ojo ámbar guiñando, ruedas, escoba de luz) y la cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito.
- Gheco sentado entre las dos fichas.

### Micro-misión R01-N02-P4 · El color que no existe

```meta
lugar: La cinta de los colores
personajes: Vex, Gheco
criatura: goblin
carta: Unión | type Color = 'cian' | 'violeta' · solo esas opciones · otra da TS2322
recompensa: xp 15, monedas 3
```

#### Escena
Cada pieza de Vex se enciende de un color de Prismalia: cian, violeta o dorado. Un **goblin** etiquetó una pieza como *rojo*, un color que en la ciudad no existe.

#### Gheco sugiere
Una **unión** dice que un valor solo puede ser **una de estas opciones**:

```tsx
type Color = 'cian' | 'violeta' | 'dorado';
```

La barra `|` se lee «o». Si ponés otra cosa, el compilador frena con `TS2322`: *El tipo '"rojo"' no se puede asignar al tipo 'Color'*. Las opciones están en el `type`.

#### Desafío
Cambiá el color de la pieza por uno que exista: `'dorado'`.

#### Pasos
1. Tocá **Ejecutar** y leé el error.
2. Cambiá `'rojo'` por `'dorado'`.
3. Tocá **Ejecutar**. Tiene que salir `Ojos: dorado`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Color = 'cian' | 'violeta' | 'dorado';

export default function App() {
  const ojos: Color = 'rojo';
  return <p>Ojos: {ojos}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Ojos: dorado
```

#### Solución
```tsx
type Color = 'cian' | 'violeta' | 'dorado';

export default function App() {
  const ojos: Color = 'dorado';
  return <p>Ojos: {ojos}</p>;
}
```

#### Al superarla
Los ojos de Vex titilan dorados por un segundo, y vuelven a su cian de siempre. —Lindo —dice—, pero me quedo con el mío.

#### Imagen
- Una cinta con tres frascos de luz, cian, violeta y dorado; un frasco rojo cae de la cinta.
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta) con los ojos brillando dorados por un instante.
- Un goblin de dedos de vidrio se va con el frasco rojo; Gheco lo mira irse.

### Micro-misión R01-N02-P5 · La lista de fichas

```meta
lugar: El depósito de la Aduana
personajes: Vex, Gheco, Ohm
carta: Lista de objetos | Ficha[] es una lista de fichas · piezas[0] es la primera · piezas[0].nombre, su nombre
recompensa: xp 15, monedas 4
```

#### Escena
En el depósito, Ohm guarda las fichas de todas las piezas de Vex en un estante largo. —Seis fichas, una por pieza. Solo una está encendida, la tuya.

#### Gheco sugiere
`Ficha[]` es una **lista de fichas**: cada elemento tiene la forma de `Ficha`.

```tsx
const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
];
```

Las posiciones arrancan en **0**: `piezas[0]` es la primera ficha y `piezas[1]`, la segunda. `piezas[0].nombre` es el nombre de la primera.

#### Desafío
Completá el párrafo para que muestre el nombre de la **primera** ficha de la lista.

#### Pasos
1. Buscá el `___` en el segundo `<p>`.
2. Cambialo por `{piezas[0].nombre}`.
3. Tocá **Ejecutar**. Tienen que verse `3 fichas` y `La primera: cabeza`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
  { nombre: 'brazos', nivel: 0 },
];

export default function App() {
  return (
    <main>
      <p>{piezas.length} fichas</p>
      <p>La primera: ___</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: 3 fichas
p: La primera: cabeza
```

#### Solución
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
  { nombre: 'brazos', nivel: 0 },
];

export default function App() {
  return (
    <main>
      <p>{piezas.length} fichas</p>
      <p>La primera: {piezas[0].nombre}</p>
    </main>
  );
}
```

#### Al superarla
Ohm saca la primera ficha del estante y se la da a Vex, junto con un **prisma**. —Las demás las vas a ir llenando vos.

#### Imagen
- Un estante largo de vidrio con fichas de luz en fila, la primera encendida y las demás apagadas, en un depósito de la Aduana.
- Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas) saca la primera ficha; la cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, mirando un prisma chiquito con un rayo de neón.
- Gheco recorre el estante.

### Micro-misión R01-N02-P6 · La ficha completa de Vex

```meta
lugar: La sala de las fichas
personajes: Vex, Gheco, Ohm
carta: Todo junto | type con una unión y un opcional · const x: Ficha · ?? para lo que falta
recompensa: xp 20, oro 15
```

#### Escena
Ohm le pide a Vex que llene su propia ficha para la Aduana: nombre, nivel, color y apodo (si tiene).

#### Gheco sugiere
Juntá todo:
- el `type Color` con sus tres opciones;
- en `Ficha`, `color` es de tipo `Color` y `apodo` es opcional (`?`);
- en el cartel, `??` para el apodo que falta.

#### Desafío
Completá la ficha: el tipo de `color` y el `?` del apodo, y el `??` en el cartel.

#### Pasos
1. En el `type Ficha`, cambiá el `___` de `color` por `Color`.
2. En `apodo: string;`, agregale el `?`: `apodo?: string;`.
3. En el último `<p>`, cambiá `{vex.apodo}` por `{vex.apodo ?? 'todavía no'}`.
4. Tocá **Ejecutar**. Tienen que verse `Vex, nivel 1`, `Color: cian` y `Apodo: todavía no`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Color = 'cian' | 'violeta' | 'dorado';

type Ficha = {
  nombre: string;
  nivel: number;
  color: ___;
  apodo: string;
};

export default function App() {
  const vex: Ficha = { nombre: 'Vex', nivel: 1, color: 'cian' };
  return (
    <main>
      <p>{vex.nombre}, nivel {vex.nivel}</p>
      <p>Color: {vex.color}</p>
      <p>Apodo: {vex.apodo}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Vex, nivel 1
p: Color: cian
p: Apodo: todavía no
```

#### Solución
```tsx
type Color = 'cian' | 'violeta' | 'dorado';

type Ficha = {
  nombre: string;
  nivel: number;
  color: Color;
  apodo?: string;
};

export default function App() {
  const vex: Ficha = { nombre: 'Vex', nivel: 1, color: 'cian' };
  return (
    <main>
      <p>{vex.nombre}, nivel {vex.nivel}</p>
      <p>Color: {vex.color}</p>
      <p>Apodo: {vex.apodo ?? 'todavía no'}</p>
    </main>
  );
}
```

#### Al superarla
La ficha de Vex entra en el molde más grande de la Aduana y queda guardada en el estante, al lado de la de Ohm. —Ahora existís para la Aduana —dice él—. Falta que aprendas a **hacer** cosas.

#### Imagen
- El molde más grande de la Aduana, de vidrio, con una ficha de luz completa encajando (sin letras legibles), y un estante al lado con dos fichas guardadas.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, pelo de fibras de luz violeta, ojos cian) en su carrito, orgullosa.
- Ohm (robot viejo de latón, un ojo ámbar, ruedas, escoba de luz) guarda la ficha; Gheco aplaude con la cola.

## R01-N03 · Funciones, map, filter y spread

```meta
tipo: tema
padre: R01-N02
precio: 10
criatura: ogre
temas: prog.funciones, func.orden-superior, js.fundamentos
usa: react.componentes, cal.tipos
```

### Crónica

Al fondo de la Aduana hay una máquina que no guarda cajas: las **transforma**. Entra una lista de fichas por un lado y sale otra por el otro: todas con el nivel subido, o solo las encendidas, o una copia con un cambio. —Esta máquina es la que más vas a usar en tu vida —dice Ohm, palmeándola—. En Prismalia, nadie cambia una ficha: hace **una copia nueva** con el cambio.

Vex no entiende por qué. {mentor} le contesta desde el techo: —Porque cuando una pieza ve una ficha **nueva**, sabe que tiene que volver a encenderse. Si le cambiás la vieja a escondidas, no se entera. Ya lo vas a ver.

### Objetivos

- Escribir funciones con sus parámetros tipados y lo que devuelven.
- Escribir funciones flecha: `(n: number) => n * 2`.
- Transformar una lista con `map` y elegir elementos con `filter`.
- Sacar partes de un objeto con la **desestructuración**: `const { nombre } = ficha`.
- Hacer una **copia con un cambio** con `...` (spread), en objetos y en listas.

### Antes de empezar

- R01-N02: `type`, opcionales, uniones y listas de fichas.
- Todo esto es JavaScript con tipos. **En la Feria** está explicado a fondo: R01-N05 (*Arreglos: map, filter y reduce*), R01-N06 (*Objetos, desestructuración y spread*) y R01-N07 (*Funciones*). **En el Mirador**, R01-N04 (*Funciones tipadas*). Si ya los hiciste, es un repaso.

### Explicación

#### Funciones con tipos
```tsx
function sumar(a: number, b: number): number {
  return a + b;
}
```
Cada **parámetro** lleva su tipo, y después de los paréntesis va el tipo de lo que **devuelve**. Lo que devuelve muchas veces se deduce solo y se puede omitir; los parámetros, en cambio, **siempre** llevan tipo (si no, el compilador avisa con `TS7006`).

#### Funciones flecha
La misma función, más corta:
```tsx
const doble = (n: number) => n * 2;
```
Si es una sola cuenta, no hacen falta llaves ni `return`. En React se usan todo el tiempo.

#### `map`: transformar cada elemento
```tsx
const niveles = [1, 2, 3];
const dobles = niveles.map((n) => n * 2);   // [2, 4, 6]
```
`map` recibe una función, la aplica a **cada** elemento y devuelve una **lista nueva**. La lista vieja no cambia. (En R02 vas a usar `map` para dibujar listas en la pantalla.)

#### `filter`: elegir algunos
```tsx
const altos = niveles.filter((n) => n >= 2);   // [2, 3]
```
Se queda con los elementos para los que la función da `true`. También devuelve una lista nueva.

#### Desestructurar: sacar partes de un objeto
```tsx
const ficha = { nombre: 'torso', nivel: 0 };
const { nombre, nivel } = ficha;   // nombre = 'torso', nivel = 0
```
Crea variables con el mismo nombre que las propiedades. En React, así se reciben las **props**.

#### Spread: una copia con un cambio
```tsx
const nueva = { ...ficha, nivel: 1 };       // copia todo y cambia el nivel
const mas = [...palabras, 'React'];         // copia la lista y agrega una al final
```
Los tres puntos `...` **copian** todo lo de adentro. Lo que va después pisa lo copiado. **El original no cambia**: `ficha.nivel` sigue en `0`. En React, el estado se cambia siempre así, con copias (R02).

### Código de ejemplo

```tsx
type Ficha = { nombre: string; nivel: number };

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
  { nombre: 'brazos', nivel: 0 },
];

function encendida(f: Ficha): boolean {
  return f.nivel > 0;
}

export default function App() {
  const nombres = piezas.map((f) => f.nombre);
  const encendidas = piezas.filter(encendida);
  const { nombre, nivel } = piezas[1];
  const torsoNuevo = { ...piezas[1], nivel: 1 };

  return (
    <main>
      <p>Piezas: {nombres.join(', ')}</p>
      <p>Encendidas: {encendidas.length}</p>
      <p>{nombre} estaba en {nivel}; la copia está en {torsoNuevo.nivel}</p>
    </main>
  );
}
```

Tocá **Ejecutar**: *Piezas: cabeza, torso, brazos*, *Encendidas: 1* y *torso estaba en 0; la copia está en 1*.

### ¿Para qué sirve?

Un componente de React es una **función**, sus props llegan **desestructuradas**, las listas se dibujan con **`map`**, se filtran con **`filter`** y el estado se cambia con **copias** (`...`). Este nodo es el puente directo a R02.

### Errores habituales

**Ogro: el parámetro sin tipo (TS7006).** `function doble(n) { … }`: el parámetro quedó sin contrato. Escribí `n: number`.

**Goblin: le pasaste otro tipo (TS2345).** `doble('3')` cuando la función pide un `number`.

**Ogro: `map` sin devolver nada.** Con llaves, `(n) => { n * 2 }` no devuelve nada: la lista nueva queda llena de `undefined`. Sin llaves (`(n) => n * 2`) o con `return`.

**Ogro: cambiar el original creyendo que es una copia.** `const copia = ficha; copia.nivel = 1;` también cambia `ficha`: es la misma ficha con dos nombres. Para copiar, `{ ...ficha }`.

### Referencias

- [Funciones en TypeScript](https://www.typescriptlang.org/docs/handbook/2/functions.html) (en inglés): parámetros, retorno y funciones flecha con tipos.
- [Sintaxis extendida (spread)](https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Operators/Spread_syntax) en MDN (en castellano).

### Micro-misión R01-N03-P1 · La máquina que suma

```meta
lugar: La máquina de transformar
personajes: Vex, Gheco, Ohm
criatura: ogre
carta: Parámetros con tipo | function f(a: number, b: number): number · sin tipo da TS7006 · lo de después del ) es lo que devuelve
recompensa: xp 10, oro 10
```

#### Escena
La máquina de transformar tiene una palanca para sumar niveles. Pero un **ogro** le arrancó las etiquetas a las dos entradas, y la máquina no sabe qué le van a meter.

#### Gheco sugiere
Cada **parámetro** de una función lleva su tipo:

```tsx
function restar(a: number, b: number): number {
  return a - b;
}
```

Lo que va después de los paréntesis (`: number`) es el tipo de lo que **devuelve**. Si un parámetro queda sin tipo, el compilador frena:

```
El parámetro 'a' tiene un tipo 'any' implícitamente. (TS7006)
```
Un **parámetro** es el dato que la función recibe entre los paréntesis (`a` y `b`). `any` quiere decir «cualquier cosa»: con `any`, el compilador no puede revisar nada, y por eso no lo deja pasar.

#### Desafío
Ponele tipo a los dos parámetros de `sumar`.

#### Pasos
1. Tocá **Ejecutar** y leé los errores.
2. Cambiá `(a, b)` por `(a: number, b: number)`.
3. Tocá **Ejecutar**. Tiene que salir `Nivel total: 3`.

#### Estado
```
p
```

#### Código inicial
```tsx
function sumar(a, b): number {
  return a + b;
}

export default function App() {
  return <p>Nivel total: {sumar(1, 2)}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Nivel total: 3
```

#### Solución
```tsx
function sumar(a: number, b: number): number {
  return a + b;
}

export default function App() {
  return <p>Nivel total: {sumar(1, 2)}</p>;
}
```

#### Al superarla
La palanca baja sola y la máquina escupe un 3 de luz. El ogro, sin nada que arrancar, se va refunfuñando.

#### Imagen
- Una máquina grande de vidrio y latón con dos embudos de entrada iluminados y una palanca, en el fondo de la Aduana; sale un número de luz por abajo (sin legible).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, al lado de Ohm (robot viejo de latón, un ojo ámbar, ruedas, escoba de luz).
- Un ogro de vidrio rajado se va refunfuñando; Gheco sobre la palanca.

### Micro-misión R01-N03-P2 · Todo al doble

```meta
lugar: La máquina de transformar
personajes: Vex, Gheco
carta: map | lista.map((n) => n * 2) · aplica la función a cada uno · devuelve una lista nueva
recompensa: xp 10, oro 10
```

#### Escena
Vex quiere saber cómo quedarían sus niveles si cada pieza brillara el doble. Ohm le señala la entrada de la máquina que dice *map*.

#### Gheco sugiere
`map` aplica una función a **cada elemento** y devuelve una **lista nueva** con los resultados:

```tsx
const precios = [10, 20];
const conIva = precios.map((p) => p * 1.21);
```

`(p) => p * 1.21` es una **función flecha**: recibe `p` y devuelve la cuenta. Como `precios` es una lista de números, TypeScript ya sabe que `p` es un `number`.

#### Desafío
Completá el `map` para que cada nivel salga multiplicado por 2.

#### Pasos
1. Buscá el `___` adentro del `map`.
2. Cambialo por `(n) => n * 2`.
3. Tocá **Ejecutar**. Tiene que salir `2, 4, 6`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const niveles = [1, 2, 3];
  const dobles = niveles.map(___);
  return <p>{dobles.join(', ')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: 2, 4, 6
```

#### Solución
```tsx
export default function App() {
  const niveles = [1, 2, 3];
  const dobles = niveles.map((n) => n * 2);
  return <p>{dobles.join(', ')}</p>;
}
```

#### Al superarla
Por la salida de la máquina pasan tres números de luz, cada uno el doble de brillante. —Y la lista de antes sigue igual —se sorprende Vex.

#### Imagen
- La máquina de transformar de vidrio con tres números de luz entrando por un lado y saliendo el doble de brillantes por el otro (sin legibles).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) mira asombrada desde su carrito.
- Gheco corre al lado de los números por la cinta.

### Micro-misión R01-N03-P3 · Solo las encendidas

```meta
lugar: La máquina de transformar
personajes: Vex, Gheco, Ohm
carta: filter | lista.filter((f) => f.nivel > 0) · se queda con las que dan true · devuelve una lista nueva
recompensa: xp 15, monedas 3
```

#### Escena
Ohm necesita una planilla con las piezas de Vex que ya están encendidas, sin las apagadas. —Que la máquina las separe; yo no tengo paciencia.

#### Gheco sugiere
`filter` se queda con los elementos para los que la función da **`true`**:

```tsx
const pares = [1, 2, 3, 4].filter((n) => n % 2 === 0);   // [2, 4]
```
`%` da el **resto** de dividir (`4 % 2` da `0`) y `===` pregunta si dos valores son **iguales**: `n % 2 === 0` se lee «el resto de dividir por 2 es cero», o sea, es par. `>` es «mayor que».

Con una lista de fichas, la función recibe cada ficha: `(f) => f.nivel > 0` da `true` para las que tienen nivel.

#### Desafío
Completá el `filter` para que deje solo las piezas con nivel mayor que 0.

#### Pasos
1. Buscá el `___` adentro del `filter`.
2. Cambialo por `(f) => f.nivel > 0`.
3. Tocá **Ejecutar**. Tiene que salir `Encendidas: cabeza, voz`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = { nombre: string; nivel: number };

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
  { nombre: 'voz', nivel: 2 },
];

export default function App() {
  const encendidas = piezas.filter(___);
  return <p>Encendidas: {encendidas.map((f) => f.nombre).join(', ')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Encendidas: cabeza, voz
```

#### Solución
```tsx
type Ficha = { nombre: string; nivel: number };

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'torso', nivel: 0 },
  { nombre: 'voz', nivel: 2 },
];

export default function App() {
  const encendidas = piezas.filter((f) => f.nivel > 0);
  return <p>Encendidas: {encendidas.map((f) => f.nombre).join(', ')}</p>;
}
```

#### Al superarla
La máquina separa las fichas en dos montones. Ohm toma el de las encendidas y lo pega en su planilla. —Cabeza y voz. Vas bien.

#### Imagen
- La máquina de transformar separando fichas de luz en dos montones: uno brillante y otro apagado.
- Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas) toma el montón brillante; la cabeza de Vex (vitral celeste y violeta, ojos cian) mira desde su carrito.
- Gheco encima del montón apagado.

### Micro-misión R01-N03-P4 · Abrir la ficha

```meta
lugar: La sala de las fichas
personajes: Vex, Gheco
carta: Desestructurar | const { nombre, nivel } = ficha · crea variables con esos nombres · así llegan las props en React
recompensa: xp 15, monedas 3
```

#### Escena
Vex está cansada de escribir `ficha.nombre`, `ficha.nivel`, `ficha.color`. —¿No hay una forma de sacar todo de una vez?

#### Gheco sugiere
La **desestructuración** saca partes de un objeto y crea variables con el **mismo nombre** que las propiedades:

```tsx
const caja = { peso: 3, destino: 'Torre' };
const { peso, destino } = caja;   // peso = 3, destino = 'Torre'
```

En React, las **props** (los datos que cada pieza recibe de afuera, como los parámetros de una función; están en R02) se reciben así. Lo vas a usar en todas las piezas.

#### Desafío
Desestructurá `nombre` y `color` de la ficha, para que el párrafo funcione.

#### Pasos
1. Buscá la línea `const ___ = vex;`.
2. Cambiá el `___` por `{ nombre, color }`.
3. Tocá **Ejecutar**. Tiene que salir `Vex brilla en cian`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = { nombre: string; color: string };

export default function App() {
  const vex: Ficha = { nombre: 'Vex', color: 'cian' };
  const ___ = vex;
  return <p>{nombre} brilla en {color}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Vex brilla en cian
```

#### Solución
```tsx
type Ficha = { nombre: string; color: string };

export default function App() {
  const vex: Ficha = { nombre: 'Vex', color: 'cian' };
  const { nombre, color } = vex;
  return <p>{nombre} brilla en {color}</p>;
}
```

#### Al superarla
La ficha se abre como un abanico y las partes quedan sueltas sobre la mesa, cada una con su nombre. —Así es más fácil —dice Vex.

#### Imagen
- Una ficha de luz que se abre como un abanico en varias tiras luminosas sobre una mesa de vidrio (sin letras legibles).
- La cabeza de Vex (vitral celeste y violeta, pelo de fibras de luz violeta, ojos cian) mira desde su carrito.
- Gheco ordena las tiras con las patas.

### Micro-misión R01-N03-P5 · La copia con el cambio

```meta
lugar: La máquina de transformar
personajes: Vex, Gheco, Ohm, Jexa
criatura: ogre
carta: Spread | const nueva = { ...ficha, nivel: 1 } · copia todo y pisa lo que va después · el original no cambia
recompensa: xp 15, monedas 4
```

#### Escena
Vex quiere subir el nivel del torso. Ohm la frena con la escoba. —En Prismalia no se toca la ficha vieja. Se hace una **copia** con el cambio, y la vieja queda como estaba. —{mentor} asiente desde el techo.

#### Gheco sugiere
Los tres puntos `...` (**spread**) copian todo lo de un objeto adentro de uno nuevo. Lo que va después **pisa** lo copiado:

```tsx
const caja = { peso: 3, destino: 'Torre' };
const otra = { ...caja, peso: 5 };   // { peso: 5, destino: 'Torre' }
```

`caja` sigue igual: `caja.peso` es `3`. En React, el **estado** (los datos que cambian mientras la página está abierta, como un contador; está en R02) se cambia **siempre** así.

#### Desafío
Hacé la copia del torso con el nivel en `1`, sin tocar la ficha original.

#### Pasos
1. Buscá `const nuevo = ___;`.
2. Cambiá el `___` por `{ ...torso, nivel: 1 }`.
3. Tocá **Ejecutar**. Tiene que salir `Antes 0, ahora 1`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = { nombre: string; nivel: number };

export default function App() {
  const torso: Ficha = { nombre: 'torso', nivel: 0 };
  const nuevo = ___;
  return <p>Antes {torso.nivel}, ahora {nuevo.nivel}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Antes 0, ahora 1
```

#### Solución
```tsx
type Ficha = { nombre: string; nivel: number };

export default function App() {
  const torso: Ficha = { nombre: 'torso', nivel: 0 };
  const nuevo = { ...torso, nivel: 1 };
  return <p>Antes {torso.nivel}, ahora {nuevo.nivel}</p>;
}
```

#### Al superarla
La máquina devuelve dos fichas: la vieja, intacta, y la nueva, encendida. —Cuando una pieza ve una ficha **nueva**, sabe que tiene que volver a encenderse —dice {mentor}—. Acordate de esto en los Talleres. —Y le deja caer un **prisma** en el carrito.

#### Imagen
- La máquina de transformar devolviendo dos fichas de luz iguales: una apagada (la vieja) y una encendida (la copia).
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, con un prisma chiquito al lado; Ohm (robot viejo de latón, un ojo ámbar) sostiene la ficha vieja.
- Un tentáculo de neón violeta de Jexa baja del techo; Gheco compara las dos fichas.

### Micro-misión R01-N03-P6 · Una palabra más

```meta
lugar: La Aduana de los Contratos
personajes: Vex, Gheco, Ohm
carta: Spread en listas | [...lista, 'nueva'] · copia la lista y agrega al final · la vieja no cambia
recompensa: xp 20, oro 15
```

#### Escena
Vex aprendió una palabra nueva en la Aduana: *React*. Quiere sumarla a su lista, pero sin perder la lista de antes, para acordarse de cómo era.

#### Gheco sugiere
El spread también copia **listas**:

```tsx
const colores = ['cian', 'violeta'];
const mas = [...colores, 'dorado'];   // ['cian', 'violeta', 'dorado']
```

`colores` sigue con dos. Es la forma de **agregar** a una lista sin cambiarla: en React, así se agrega un elemento a una lista del estado.

#### Desafío
Armá `nuevas` con todas las palabras de antes y `'React'` al final.

#### Pasos
1. Buscá `const nuevas = ___;`.
2. Cambiá el `___` por `[...palabras, 'React']`.
3. Tocá **Ejecutar**. Tienen que verse `Antes: hola, luz` y `Ahora: hola, luz, React`.

#### Estado
```
p
```

#### Código inicial
```tsx
export default function App() {
  const palabras: string[] = ['hola', 'luz'];
  const nuevas = ___;
  return (
    <main>
      <p>Antes: {palabras.join(', ')}</p>
      <p>Ahora: {nuevas.join(', ')}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
p: Antes: hola, luz
p: Ahora: hola, luz, React
```

#### Solución
```tsx
export default function App() {
  const palabras: string[] = ['hola', 'luz'];
  const nuevas = [...palabras, 'React'];
  return (
    <main>
      <p>Antes: {palabras.join(', ')}</p>
      <p>Ahora: {nuevas.join(', ')}</p>
    </main>
  );
}
```

#### Al superarla
—React —dice Vex, y la palabra se queda brillando en el aire un momento. Ohm sonríe con su ojo ámbar. —Ya hablás bien. Pero antes de seguir, hay algo que ronda la Aduana de noche…

#### Imagen
- Una palabra de luz flotando en el aire de la Aduana de vidrio, de noche (sin letras legibles), sumándose a una fila de otras palabras de luz.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, ojos cian) en su carrito, diciendo la palabra.
- Ohm (robot viejo de latón, un ojo ámbar, ruedas, escoba de luz) mira hacia la oscuridad del fondo; Gheco con las antiparras puestas.

## R01-N04 · Jefe: el Espectro del any

```meta
tipo: jefe
padre: R01-N03
precio: 10
criatura: dragon
insignia: Velo del Espectro
insignia_descripcion: Venciste al Espectro del any: cada dato pasa la Aduana con su contrato.
usa: cal.tipos, prog.funciones, func.orden-superior
```

### Crónica

Esa noche, la Aduana se vuelve loca. Las etiquetas de las cajas dicen **`any`**, y las compuertas dejan pasar cualquier cosa. Una caja con un texto entra donde va un número, y un cartel de la ciudad muestra *Nivel 112* en vez de *Nivel 3*.

Entre las cintas flota una sombra de vidrio sin forma: cambia de figura según la caja que toca. Es el **Espectro del `any`**. Donde pasa, borra los contratos, y sin contratos el compilador no puede ver nada.

—`any` quiere decir «cualquier cosa» —dice Ohm, con la escoba en alto—. Es la única etiqueta que la Aduana no revisa. Vas a tener que devolverle su contrato a cada caja, una por una. Cuando no quede ningún `any`, el Espectro no va a tener dónde esconderse.

### Objetivos

- Integrar todo lo de la rama: tipos, `type`, uniones, funciones tipadas, `map`, `filter` y spread.
- Reemplazar `any` por el tipo de verdad y arreglar los errores que aparecen.

### Antes de empezar

- Todos los nodos de la Aduana (R01-N01 a R01-N03).

### Explicación

#### Cómo encarar un jefe
1. **Leé la consigna entera** y mirá qué tiene que mostrar el cartel.
2. **Buscá los `any`**: cada uno es un lugar donde el Espectro esconde un error.
3. **Cambialos de a uno** por el tipo de verdad y ejecutá: el compilador te muestra lo que estaba escondido.
4. **Arreglá lo que aparezca**, leyendo cada error con su línea.

#### Las trampas del Espectro (y la verdad)
| El Espectro dice… | La verdad |
|---|---|
| «con `any` compila todo» | compila, pero el error aparece en la pantalla, delante de todos |
| «`'12'` y `12` son lo mismo» | uno es texto y el otro número: `1 + '12'` da `'112'` |
| «un estado puede decir cualquier palabra» | con una unión, solo las que están escritas: un error de tipeo se ve enseguida |
| «da igual qué recibe la función» | con el parámetro tipado, el compilador revisa cada llamada |

### Micro-misión R01-N04-P1 · El nivel 112

```meta
lugar: La Aduana, de noche
personajes: Vex, Gheco, el Espectro del any
criatura: goblin
carta: Trampa 1 | cambiá any por el tipo de verdad · el compilador muestra el dato mal cargado · '12' no es 12
recompensa: xp 15, monedas 3
```

#### Escena
El cartel dice *Nivel 112*. El Espectro cambió la ficha de las piezas: ahora todo es `any`, y una de las cajas trae el nivel como texto.

#### Gheco sugiere
Con `any`, el compilador no revisa nada. Una de las piezas quedó con `nivel: '12'` (un texto), y `0 + 1 + '12'` **pega** en vez de sumar.

Si la ficha dice su tipo de verdad (`nivel: number`), el compilador encuentra enseguida el dato mal cargado. `reduce` (de la Feria, R01-N05) recorre la lista y va sumando: acá ya está escrito, no hace falta tocarlo.

#### Desafío
Cambiá el `any` de `nivel` por su tipo de verdad, y arreglá el dato que aparece mal.

#### Pasos
1. Tocá **Ejecutar**: da `Nivel 112`, que está mal.
2. En el `type`, cambiá `nivel: any;` por `nivel: number;`.
3. Ejecutá: el compilador marca la voz (`TS2322`). Cambiá `nivel: '12'` por `nivel: 2`.
4. Tocá **Ejecutar**. Tiene que salir `Nivel 3`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Ficha = {
  nombre: string;
  nivel: any;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'voz', nivel: '12' },
];

export default function App() {
  const total = piezas.reduce((suma, f) => suma + f.nivel, 0);
  return <p>Nivel {total}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Nivel 3
```

#### Solución
```tsx
type Ficha = {
  nombre: string;
  nivel: number;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', nivel: 1 },
  { nombre: 'voz', nivel: 2 },
];

export default function App() {
  const total = piezas.reduce((suma, f) => suma + f.nivel, 0);
  return <p>Nivel {total}</p>;
}
```

#### Al superarla
El cartel se corrige solo: *Nivel 3*. Una parte del Espectro se apaga, como un vidrio que se empaña.

#### Imagen
- La Aduana de vidrio de noche, con un cartel de neón corrigiéndose; un espectro de vidrio sin forma pierde un pedazo que se empaña.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, concentrada.
- Gheco señala el cartel.

### Micro-misión R01-N04-P2 · La función que recibe cualquier cosa

```meta
lugar: La máquina de transformar
personajes: Vex, Gheco, Ohm, el Espectro del any
criatura: goblin
carta: Trampa 2 | un parámetro any no revisa las llamadas · con su tipo, el compilador marca la llamada mala · TS2345
recompensa: xp 15, monedas 3
```

#### Escena
El Espectro se metió en la máquina de transformar: la función `encender` recibe `any`, y alguien la llamó con un texto. El cartel muestra *NaN*, que en Prismalia quiere decir «esto no es un número».

#### Gheco sugiere
Si el parámetro es `any`, el compilador no revisa **cómo** se llama a la función. Con su tipo de verdad, marca la llamada equivocada:

```
No se puede asignar un argumento de tipo "string" al parámetro de tipo "number". (TS2345)
```
El **argumento** es el valor que le pasás a la función cuando la llamás: en `encender('dos')`, el argumento es `'dos'`.

#### Desafío
Tipá el parámetro de `encender` y arreglá la llamada.

#### Pasos
1. Cambiá `(nivel: any)` por `(nivel: number)`.
2. Ejecutá: el compilador marca `encender('dos')`. Cambialo por `encender(2)`.
3. Tocá **Ejecutar**. Tiene que salir `Brillo 20`.

#### Estado
```
p
```

#### Código inicial
```tsx
function encender(nivel: any): number {
  return nivel * 10;
}

export default function App() {
  return <p>Brillo {encender('dos')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Brillo 20
```

#### Solución
```tsx
function encender(nivel: number): number {
  return nivel * 10;
}

export default function App() {
  return <p>Brillo {encender(2)}</p>;
}
```

#### Al superarla
La máquina vuelve a andar y el *NaN* del cartel se convierte en un 20 brillante. El Espectro retrocede hacia el fondo del galpón.

#### Imagen
- La máquina de transformar de vidrio y latón funcionando de nuevo, con un número de luz brillante saliendo (sin legible); el espectro de vidrio sin forma se aleja.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito; Ohm (robot viejo de latón, un ojo ámbar, ruedas) con la escoba en alto.
- Gheco sobre la palanca.

### Micro-misión R01-N04-P3 · El estado mal escrito

```meta
lugar: El tablero de las compuertas
personajes: Vex, Gheco, el Espectro del any
criatura: goblin
carta: Trampa 3 | un string acepta cualquier palabra · una unión solo las escritas · el error de tipeo aparece solo
recompensa: xp 15, monedas 4
```

#### Escena
El tablero de las compuertas muestra el estado de cada una: abierta o cerrada. El Espectro escribió *abirta* en una, y el tablero no la reconoce: la deja apagada.

#### Gheco sugiere
Si el estado es un `string`, acepta **cualquier** palabra, también las mal escritas. Con una **unión**, solo acepta las opciones escritas, y el error de tipeo aparece en cuanto ejecutás:

```tsx
type Estado = 'abierta' | 'cerrada';
```

#### Desafío
Cambiá el tipo de `estado` por la unión `Estado`, y arreglá la palabra mal escrita.

#### Pasos
1. En el `type Compuerta`, cambiá `estado: string;` por `estado: Estado;`.
2. Ejecutá: el compilador marca `'abirta'`. Cambiala por `'abierta'`.
3. Tocá **Ejecutar**. Tiene que salir `Abiertas: 2`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Estado = 'abierta' | 'cerrada';

type Compuerta = {
  numero: number;
  estado: string;
};

const compuertas: Compuerta[] = [
  { numero: 1, estado: 'abierta' },
  { numero: 2, estado: 'abirta' },
  { numero: 3, estado: 'cerrada' },
];

export default function App() {
  const abiertas = compuertas.filter((c) => c.estado === 'abierta');
  return <p>Abiertas: {abiertas.length}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Abiertas: 2
```

#### Solución
```tsx
type Estado = 'abierta' | 'cerrada';

type Compuerta = {
  numero: number;
  estado: Estado;
};

const compuertas: Compuerta[] = [
  { numero: 1, estado: 'abierta' },
  { numero: 2, estado: 'abierta' },
  { numero: 3, estado: 'cerrada' },
];

export default function App() {
  const abiertas = compuertas.filter((c) => c.estado === 'abierta');
  return <p>Abiertas: {abiertas.length}</p>;
}
```

#### Al superarla
La segunda compuerta se enciende en el tablero. El Espectro, ya casi transparente, se arrincona contra la última cinta.

#### Imagen
- Un tablero de vidrio con tres luces de compuerta, dos encendidas y una apagada (sin letras legibles); el espectro de vidrio sin forma, casi transparente, en un rincón.
- La cabeza de Vex (vitral celeste y violeta, ojos cian) en su carrito, mirando el tablero.
- Gheco tocando la luz que se acaba de encender.

### Micro-misión R01-N04-P4 · El último contrato

```meta
lugar: La Aduana, al amanecer
personajes: Vex, Gheco, Ohm, Jexa, el Espectro del any
criatura: dragon
carta: Todo junto | ni un any · type, unión y funciones tipadas · filter, map y spread
recompensa: xp 30, oro 20
item: Velo del Espectro
```

#### Escena
Queda una sola caja con `any`: la del cartel principal de la Aduana, el que dice qué piezas de Vex están encendidas. El Espectro se mete adentro, entero. —Es tu última caja —dice {mentor}—. Sin `any`, no tiene dónde quedarse.

#### Gheco sugiere
Revisá cada `any` y cambialo por su tipo de verdad:
- `piezas` es una lista de fichas: `Ficha[]`;
- `encender` recibe una ficha y devuelve otra: `(f: Ficha): Ficha`;
- el estado de cada ficha es `Estado`.

En el `map` hay una forma corta de elegir: `condición ? a : b`. Si la condición se cumple, da `a`; si no, da `b`. `f.nombre === 'voz' ? encender(f) : f` enciende solo la voz y deja las demás como están.

Cuando no quede ninguno, el compilador te va a marcar el dato que el Espectro escondió.

#### Desafío
Sacá los tres `any` y arreglá lo que aparezca. El cartel tiene que mostrar las piezas encendidas después de encender la voz.

#### Pasos
1. Cambiá `estado: any;` por `estado: Estado;`.
2. Cambiá `const piezas: any = [` por `const piezas: Ficha[] = [`.
3. Cambiá `function encender(f: any): any` por `function encender(f: Ficha): Ficha`.
4. Ejecutá: el compilador marca `'encendido'` (con o). Cambialo por `'encendida'`.
5. Tocá **Ejecutar**. Tiene que salir `Encendidas: cabeza, voz`.

#### Estado
```
p
```

#### Código inicial
```tsx
type Estado = 'encendida' | 'apagada';

type Ficha = {
  nombre: string;
  estado: any;
};

const piezas: any = [
  { nombre: 'cabeza', estado: 'encendida' },
  { nombre: 'voz', estado: 'apagada' },
  { nombre: 'torso', estado: 'apagada' },
];

function encender(f: any): any {
  return { ...f, estado: 'encendido' };
}

export default function App() {
  const despues = piezas.map((f: Ficha) => (f.nombre === 'voz' ? encender(f) : f));
  const encendidas = despues.filter((f: Ficha) => f.estado === 'encendida');
  return <p>Encendidas: {encendidas.map((f: Ficha) => f.nombre).join(', ')}</p>;
}
```

#### Salida esperada
```
── Estado ──
p: Encendidas: cabeza, voz
```

#### Solución
```tsx
type Estado = 'encendida' | 'apagada';

type Ficha = {
  nombre: string;
  estado: Estado;
};

const piezas: Ficha[] = [
  { nombre: 'cabeza', estado: 'encendida' },
  { nombre: 'voz', estado: 'apagada' },
  { nombre: 'torso', estado: 'apagada' },
];

function encender(f: Ficha): Ficha {
  return { ...f, estado: 'encendida' };
}

export default function App() {
  const despues = piezas.map((f: Ficha) => (f.nombre === 'voz' ? encender(f) : f));
  const encendidas = despues.filter((f: Ficha) => f.estado === 'encendida');
  return <p>Encendidas: {encendidas.map((f: Ficha) => f.nombre).join(', ')}</p>;
}
```

#### Al superarla
La última caja recibe su contrato y el Espectro del `any` se queda sin forma: se empaña entero y se deshace en polvo de vidrio. Amanece sobre la Aduana. Vex abre la boca y, por primera vez, su voz sale **clara**, sin ruido de estática. —Gracias, Ohm. Gracias, {mentor}.

{mentor} baja un tentáculo y lo apoya, suave, sobre la cabeza de Vex. —Tu voz ya está encendida. Ahora vamos a los **Talleres de Piezas**: ahí te espera tu cuerpo.

#### Imagen
- La Aduana de vidrio al amanecer, con luz dorada entrando por los techos; un espectro de vidrio sin forma deshaciéndose en polvo brillante sobre la última cinta.
- La cabeza de Vex (vitral celeste y violeta, líneas de neón cian, pelo corto de fibras de luz violeta, ojos cian) en su carrito, hablando con la boca encendida de luz.
- Ohm (robot viejo de latón gastado, un ojo ámbar, ruedas, escoba de luz) al lado; un tentáculo de neón violeta de Jexa se apoya sobre la cabeza de Vex; Gheco en el carrito.
