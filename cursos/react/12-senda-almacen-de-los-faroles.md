# RAMA S05 · Senda del Almacén de los Faroles: la sesión con un pase (JWT)

```meta
tipo: senda
posicion: 12
```

## S05-N01 · El pase de tres láminas

```meta
tipo: tema
padre: R05-N04
precio: 3
moneda: curso
criatura: slime
temas: react.jwt
usa: react.acciones, react.datos, react.estado
```

### Crónica

En el barrio viejo de Prismalia, donde las calles todavía se alumbran a mano, hay un galpón alto de vidrio ámbar: el **Almacén de los Faroles**. Ahí se guardan todas las luces de repuesto de la ciudad. Lo dirige **Herminia**, con un manojo de sellos de bronce en el cinturón, y la ayuda **Fausto**, el aprendiz.

—Antes yo anotaba en un cuaderno quién estaba adentro —cuenta Herminia—. Pero el Almacén tiene doce puertas, y el cuaderno era uno solo. Así que ahora no anoto nada: a cada uno le doy **un pase**.

El pase es un vidrio de tres láminas: una roja, una violeta y una celeste. A trasluz se lee todo. Pero si alguien cambia una sola letra, el sello no coincide.

### Objetivos

- Saber qué es un **token** y qué es un **JWT**: sus tres partes y para qué sirve cada una.
- **Entrar** y recibir el pase del Puerto.
- **Leer** lo que dice el pase, y entender que leerlo no es lo mismo que confiar en él.
- Saber cuándo **vence** (`exp`).
- Saber qué **no** va nunca adentro de un pase, y cómo se guarda una clave en el servidor.

### Antes de empezar

- R05-N01 (pedir datos y `res.ok`) y R05-N04 (formularios con `action`).
- La Senda del Invernadero (S03) hace lo mismo con una **cookie** y con Zustand. No hace falta haberla hecho, pero comparar las dos enseña mucho.

### Explicación

#### Dos formas de recordar quién sos
Cada pedido al servidor llega suelto: el servidor no se acuerda del anterior. Hay dos maneras de decirle quién sos en cada uno:

| | Con cookie de sesión (S03) | Con un pase, o **token** (esta Senda) |
|---|---|---|
| Qué guarda el servidor | una lista de las sesiones abiertas | nada: alcanza con la clave del sello |
| Qué lleva el pedido | la cookie, que el navegador manda sola | el pase, que **tu código** manda en una cabecera |
| Al salir | el servidor borra la sesión | la app tira el pase; el pase sigue valiendo hasta que vence |
| Dónde se usa mucho | páginas con su propio servidor | API que usan una web, una app de celular y otros servidores |

Que el servidor no guarde nada se llama **sin estado** (en inglés, *stateless*). Por eso el Almacén puede tener doce puertas: cualquiera revisa el sello por su cuenta.

#### Autenticar y autorizar
Son dos preguntas distintas, y van en este orden:
1. **Autenticar:** ¿quién sos? Se contesta con usuario y clave, y después con el pase. Si falla, **401**.
2. **Autorizar:** ¿podés hacer esto? Depende de tu **rol** (administradora, aprendiz). Si falla, **403**.

#### Las tres láminas de un JWT
JWT se lee «yot» o «jota-doble-ve-te», y viene de *JSON Web Token*. Es un texto largo con **dos puntos** que lo cortan en tres:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOjIsInVzdWFyaW8iOi… . cJgTFzBSexUe6y0nowI…
        encabezado (header)                 contenido (payload)            firma (signature)
```

| Lámina | Qué dice | Ejemplo |
|---|---|---|
| **Encabezado** | con qué cuenta se firmó | `{ "alg": "HS256", "typ": "JWT" }` |
| **Contenido** | quién es y hasta cuándo sirve | `{ "sub": 2, "usuario": "fausto", "esAdmin": false, "iat": 1772496000, "exp": 1772496900 }` |
| **Firma** | el sello: una cuenta hecha con las otras dos **y una clave secreta** que solo tiene el servidor | |

- `sub` (*subject*) es de quién es el pase: su número.
- `iat` (*issued at*) es cuándo se hizo, y `exp` (*expires*), cuándo vence. Los dos están en **segundos**.

#### Se lee, pero no se puede cambiar
Las dos primeras láminas están en **Base64**: una forma de escribir cualquier dato solo con letras y números, para que viaje sin romperse. **No es un cifrado**: no hay ninguna clave, y cualquiera lo da vuelta. Lo que protege es la firma. Si cambiás el contenido, la firma deja de coincidir, y sin la clave secreta no podés hacer una nueva.

#### Del lado del servidor: cómo se guarda una clave
Cuando entrás, el servidor compara tu clave con la que tiene guardada. Pero **nunca la guarda tal cual**: si alguien roba la base, tendría las claves de todos. Guarda un **hash**: el resultado de una cuenta que va en un solo sentido.

| | Cifrar | Hacer un hash |
|---|---|---|
| ¿Se puede volver atrás? | sí, con la clave | **no** |
| Sirve para | mensajes que hay que volver a leer | claves que solo hay que **comparar** |

Para las claves se usa **bcrypt**, que suma dos cosas:
- la **sal**: un texto al azar distinto para cada persona, así dos claves iguales dan hashes distintos;
- el **costo**: cuántas vueltas da la cuenta. Es lenta a propósito, para que probar millones de claves lleve años.

```
$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
 │   │  └ la sal (22 caracteres) y después el hash
 │   └ el costo: 2¹⁰ = 1024 vueltas
 └ la versión de bcrypt
```

En PHP lo hace `password_hash` (el curso del Puerto de Elefa) y en Node, la biblioteca `bcrypt`.

En la caja hay dos usuarios: **herminia** (clave *farol*, administradora) y **fausto** (clave *mecha*, aprendiz).

### Código de ejemplo

```tsx
import { useState } from 'react';

// Entrar y mirar el pase a trasluz.
export default function Trasluz() {
  const [laminas, setLaminas] = useState<string[]>([]);

  async function entrar() {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: 'fausto', clave: 'mecha' }),
    });
    const { token } = await res.json();
    const [encabezado, contenido, firma] = token.split('.');
    setLaminas([atob(encabezado), atob(contenido), firma]);
  }

  return (
    <main>
      <button onClick={entrar}>Pedir el pase de Fausto</button>
      <ol>
        {laminas.map((l) => <li key={l}>{l}</li>)}
      </ol>
    </main>
  );
}
```

Ejecutalo y tocá el botón. Podés copiar el pase entero en [jwt.io](https://jwt.io), que lo separa en las tres láminas. (Con un pase de verdad, de una app tuya, no lo hagas: quien tiene el pase entra como vos.)

### ¿Para qué sirve?

Casi todas las API que usa más de un programa trabajan así: la misma API atiende la página web, la app del celular y el sistema de otra empresa, y todas mandan su pase. Es también lo que se pide en muchas materias de programación web con React y Node.

### Errores habituales

- **Creer que el pase es secreto por estar raro de leer.** Base64 no esconde nada.
- **Confiar en lo que dice el pase sin revisar el sello.** Eso lo hace el servidor, siempre.
- **Comparar `exp` con `Date.now()` sin convertir.** Uno está en segundos y el otro en milisegundos.
- **Guardar la clave, el documento o la dirección en el contenido.** Lo lee cualquiera.
- **Un `atob` que falla a veces.** Los JWT usan *base64url*: en lugar de `+` y `/` llevan `-` y `_`. Para leer cualquier pase: `atob(lamina.replaceAll('-', '+').replaceAll('_', '/'))`.

### Referencias

- [Introducción a JSON Web Tokens](https://jwt.io/introduction) (en inglés).
- [MDN: autenticación HTTP](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/Authentication) (en castellano).
- [MDN: atob](https://developer.mozilla.org/es/docs/Web/API/Window/atob) (en castellano).

### Micro-misión S05-N01-P1 · El primer pase

```meta
lugar: El Almacén de los Faroles, el mostrador
personajes: Vex, Gheco, Herminia, Fausto
criatura: slime
carta: El pase | el login contesta { token, usuario, esAdmin } · se guarda todo · token.split('.') da las 3 láminas
recompensa: xp 10, oro 10
```

#### Escena
Fausto llega al mostrador con las manos llenas de mechas. Dice su nombre y su clave, y Herminia desliza un vidrio brillante por la ranura. —No lo pierdas —le dice—. Yo no me anoto que viniste: el que sabe quién sos es el pase.

#### Gheco sugiere
Al entrar con usuario y clave, este Puerto contesta con tres datos:

```tsx
{ token: 'eyJhbGci…', usuario: 'fausto', esAdmin: false }
```

- **`token`** es el **pase**: un texto que demuestra quién sos. *Token* es «ficha» en inglés.
- **`esAdmin`** dice si administra el Almacén.

Este token es un **JWT** (*JSON Web Token*): un texto con dos puntos que lo cortan en tres partes, las **láminas**. `split('.')` corta un texto en cada punto y devuelve una lista con los pedazos.

Guardá la respuesta entera en el estado con `setSesion(respuesta)`: el pase hace falta para todo lo que sigue.

#### Desafío
Guardá la respuesta al entrar, y cortá el pase en sus láminas.

#### Pasos
1. Tocá **Ejecutar**: el pedido sale bien (200), pero la puerta no cambia.
2. En `entrar`, en lugar del comentario, escribí `setSesion(respuesta);`.
3. En `laminas`, cambiá `[sesion.token]` por `sesion.token.split('.')`.
4. Tocá **Ejecutar**: tiene que decir que el pase tiene 3 láminas.

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
```

#### Estado
```
h2
#laminas
li #
pedidos
```

#### Código inicial
```tsx
import { useState } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };

export default function Puerta() {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  async function entrar(datos: FormData) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return;
    // acá: guardá la respuesta entera
  }

  if (sesion) {
    const laminas = [sesion.token];
    return (
      <main>
        <h2>Hola, {sesion.usuario}</h2>
        <p id="laminas">Tu pase tiene {laminas.length} láminas</p>
        <ol>
          {laminas.map((lamina) => <li key={lamina}>{lamina}</li>)}
        </ol>
      </main>
    );
  }

  return (
    <form action={entrar}>
      <h2>El mostrador del Almacén</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
    </form>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: Hola, fausto
#laminas: Tu pase tiene 3 láminas
li #: 3
pedidos: POST /puerto/almacen/entrar → 200
```

#### Solución
```tsx
import { useState } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };

export default function Puerta() {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  async function entrar(datos: FormData) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: datos.get('usuario'), clave: datos.get('clave') }),
    });
    const respuesta = await res.json();
    if (!res.ok) return;
    setSesion(respuesta);
  }

  if (sesion) {
    const laminas = sesion.token.split('.');
    return (
      <main>
        <h2>Hola, {sesion.usuario}</h2>
        <p id="laminas">Tu pase tiene {laminas.length} láminas</p>
        <ol>
          {laminas.map((lamina) => <li key={lamina}>{lamina}</li>)}
        </ol>
      </main>
    );
  }

  return (
    <form action={entrar}>
      <h2>El mostrador del Almacén</h2>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
    </form>
  );
}
```

#### Al superarla
*Tu pase tiene 3 láminas*. Fausto lo levanta contra un farol, y en la pared aparecen tres manchas de color: roja, violeta y celeste.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); en la pared, tres manchas de luz: roja, violeta y celeste.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) levanta contra un farol un pase de vidrio de tres láminas encastradas (roja, violeta y celeste).
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) detrás del mostrador; Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco miran la pared.

### Micro-misión S05-N01-P2 · A trasluz

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia
carta: Leer el contenido | JSON.parse(atob(token.split('.')[1])) · Base64 no es un cifrado: cualquiera lo lee
recompensa: xp 10, oro 10
```

#### Escena
—¿Y qué dice? —pregunta Vex. Herminia se encoge de hombros: —Miralo. No es ningún secreto. Poné la lámina del medio delante del farol.

#### Gheco sugiere
La lámina del medio es el **contenido** (en inglés, *payload*): un objeto de JavaScript escrito en **Base64**, una forma de escribir datos usando solo letras y números. No es un cifrado: no hay clave, y cualquiera lo da vuelta. Se lee en tres pasos:

```tsx
const lamina = pase.split('.')[1];   // 1. la del medio (la 0 es la primera)
const texto = atob(lamina);          // 2. de Base64 a texto: '{"sub":2,…}'
const datos = JSON.parse(texto);     // 3. de texto a objeto
```

`atob` viene con el navegador: convierte de Base64 a texto.

#### Desafío
Leé el contenido del pase de Fausto.

#### Pasos
1. Tocá **Ejecutar**: los datos salen vacíos.
2. En `leer`, cambiá `return {} as Datos;` por los tres pasos. Podés escribirlos en una línea: `return JSON.parse(atob(pase.split('.')[1]));`.
3. Tocá **Ejecutar**.

#### Archivos
pases.ts
```ts
// El pase de Fausto
export const PASE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInVzdWFyaW8iOiJmYXVzdG8iLCJlc0FkbWluIjpmYWxzZSwiaWF0IjoxNzcyNDk2MDAwLCJleHAiOjE3NzI0OTY5MDB9.cJgTFzBSexUe6y0nowI-4kAL8fRjaQ0S-YHsfewkAe4';
```

#### Estado
```
dd
```

#### Código inicial
```tsx
import { PASE } from './pases';

type Datos = { sub: number; usuario: string; esAdmin: boolean; iat: number; exp: number };

function leer(pase: string): Datos {
  // acá: cortá el pase, pasá la lámina del medio por atob y después por JSON.parse
  return {} as Datos;
}

export default function Trasluz() {
  const datos = leer(PASE);
  return (
    <dl>
      <dt>Número</dt>
      <dd>{datos.sub}</dd>
      <dt>Usuario</dt>
      <dd>{datos.usuario}</dd>
      <dt>¿Administra?</dt>
      <dd>{datos.esAdmin ? 'sí' : 'no'}</dd>
    </dl>
  );
}
```

#### Salida esperada
```
── Estado ──
dd: 2
dd: fausto
dd: no
```

#### Solución
```tsx
import { PASE } from './pases';

type Datos = { sub: number; usuario: string; esAdmin: boolean; iat: number; exp: number };

function leer(pase: string): Datos {
  return JSON.parse(atob(pase.split('.')[1]));
}

export default function Trasluz() {
  const datos = leer(PASE);
  return (
    <dl>
      <dt>Número</dt>
      <dd>{datos.sub}</dd>
      <dt>Usuario</dt>
      <dd>{datos.usuario}</dd>
      <dt>¿Administra?</dt>
      <dd>{datos.esAdmin ? 'sí' : 'no'}</dd>
    </dl>
  );
}
```

#### Al superarla
En la pared se lee, clarito: *fausto*, número 2, no administra. Vex mira la lámina sin entender. —¿Entonces para qué sirve, si lo lee cualquiera? —Para que lo lea cualquiera —dice Herminia—. Lo que no puede cualquiera es **cambiarlo**.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), en penumbra; un farol proyecta en la pared la luz violeta de una lámina de vidrio, con dibujos de una figura y un candado (sin letras).
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) sostiene un pase de vidrio de tres láminas encastradas (roja, violeta y celeste) delante del farol.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco leen la pared, intrigados.

### Micro-misión S05-N01-P3 · Hasta cuándo sirve

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: goblin
carta: El vencimiento | exp está en segundos, Date.now() en milisegundos · datos.exp * 1000 < Date.now() es que venció
recompensa: xp 10, oro 10
```

#### Escena
En un cajón del mostrador hay un pase viejo, opaco. Herminia lo pone al lado del de hoy. —Los pases se apagan solos —explica—. Si a alguien se lo roban, al rato ya no le sirve al ladrón.

#### Gheco sugiere
El contenido trae `exp` (de *expires*, «vence»): el momento en que el pase deja de servir. Es un número enorme: cuenta los **segundos** que pasaron desde el 1 de enero de 1970, la fecha de donde parten los relojes de casi todas las computadoras.

`Date.now()` dice qué hora es ahora contando desde el mismo día, pero en **milisegundos** (mil por cada segundo). Para comparar, los dos tienen que estar en lo mismo:

```tsx
const vencio = datos.exp * 1000 < Date.now();
```

Sin el `* 1000`, se compara un número con otro mil veces más grande, y todos los pases parecen vencidos.

#### Desafío
Arreglá la comparación: el pase de hoy sirve y el viejo, no.

#### Pasos
1. Tocá **Ejecutar**: los dos dicen *vencido*.
2. En `vencio`, pasá `exp` a milisegundos.
3. Tocá **Ejecutar**: el de hoy tiene que servir.

#### Archivos
pases.ts
```ts
// El de hoy y el que quedó en el cajón
export const PASE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInVzdWFyaW8iOiJmYXVzdG8iLCJlc0FkbWluIjpmYWxzZSwiaWF0IjoxNzcyNDk2MDAwLCJleHAiOjE3NzI0OTY5MDB9.cJgTFzBSexUe6y0nowI-4kAL8fRjaQ0S-YHsfewkAe4';

export const PASE_VIEJO =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInVzdWFyaW8iOiJmYXVzdG8iLCJlc0FkbWluIjpmYWxzZSwiaWF0IjoxNzcyMzEyNDAwLCJleHAiOjE3NzIzMTMzMDB9.2FM3XV-R3FcbV29qmPojgpjxW09HpZgEhwmcObnBVlk';
```

#### Estado
```
li
```

#### Código inicial
```tsx
import { PASE, PASE_VIEJO } from './pases';

type Datos = { usuario: string; exp: number };

function leer(pase: string): Datos {
  return JSON.parse(atob(pase.split('.')[1]));
}

function Pase({ nombre, pase }: { nombre: string; pase: string }) {
  const datos = leer(pase);
  const vencio = datos.exp < Date.now();
  return <li>{nombre}: {vencio ? 'vencido' : 'sirve'}</li>;
}

export default function Cajon() {
  return (
    <ul>
      <Pase nombre="El de hoy" pase={PASE} />
      <Pase nombre="El del cajón" pase={PASE_VIEJO} />
    </ul>
  );
}
```

#### Salida esperada
```
── Estado ──
li: El de hoy: sirve
li: El del cajón: vencido
```

#### Solución
```tsx
import { PASE, PASE_VIEJO } from './pases';

type Datos = { usuario: string; exp: number };

function leer(pase: string): Datos {
  return JSON.parse(atob(pase.split('.')[1]));
}

function Pase({ nombre, pase }: { nombre: string; pase: string }) {
  const datos = leer(pase);
  const vencio = datos.exp * 1000 < Date.now();
  return <li>{nombre}: {vencio ? 'vencido' : 'sirve'}</li>;
}

export default function Cajon() {
  return (
    <ul>
      <Pase nombre="El de hoy" pase={PASE} />
      <Pase nombre="El del cajón" pase={PASE_VIEJO} />
    </ul>
  );
}
```

#### Al superarla
El pase de hoy brilla; el del cajón, ni con el farol pegado. Fausto mira el suyo con desconfianza. —¿Y cuánto dura? —Quince minutos —dice Herminia—. Después, volvés a pasar por acá.

#### Imagen
- El mostrador de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); sobre el bronce, dos pases de vidrio de tres láminas: uno brilla y el otro está opaco y apagado.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) señala un reloj de arena; Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) aprieta su pase contra el pecho.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco comparan los dos pases.

### Micro-misión S05-N01-P4 · El sello no coincide

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: orc
carta: La firma | leer un pase no es confiar en él · el sello solo lo revisa el servidor, que tiene la clave secreta
recompensa: xp 15, monedas 5
```

#### Escena
Por debajo de la puerta alguien desliza un pase. Dice *fausto*, y dice que **administra** el Almacén. Fausto se pone colorado: —¡Yo no fui! El vidrio violeta tiene un borde apenas torcido, y los dedos de Vex quedan manchados de tinta azul.

#### Gheco sugiere
La tercera lámina es la **firma** (*signature*): el resultado de una cuenta hecha con las otras dos láminas **y una clave secreta** que solo conoce el servidor. Si alguien cambia el contenido, la firma ya no coincide. Y sin la clave no puede hacer una nueva.

Tu código, en el navegador, puede **leer** el pase, pero no puede revisar la firma: la clave no está ahí (y no tiene que estar nunca). Entonces, para decidir algo importante, se le pregunta al servidor:

```tsx
const res = await fetch('/puerto/almacen/revisar', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token: PASE_RARO }),
});
const respuesta = await res.json();
```

Si el sello no coincide, contesta **401** (*no autorizado*) y `{ error }` con el porqué.

#### Desafío
Dejá de confiar en lo que dice el pase: preguntale al Puerto.

#### Pasos
1. Tocá **Ejecutar**: la app le cree al pase y dice *Puede pasar*.
2. En `revisar`, borrá las dos líneas que leen el pase.
3. Pedí `/puerto/almacen/revisar` como en la sugerencia.
4. Terminá con `setResultado(res.ok ? 'Puede pasar' : respuesta.error);` y tocá **Ejecutar**.

#### Archivos
pases.ts
```ts
// El pase que apareció debajo de la puerta
export const PASE_RARO =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInVzdWFyaW8iOiJmYXVzdG8iLCJlc0FkbWluIjp0cnVlLCJpYXQiOjE3NzI0OTYwMDAsImV4cCI6MTc3MjQ5NjkwMH0.cJgTFzBSexUe6y0nowI-4kAL8fRjaQ0S-YHsfewkAe4';
```

#### Eventos
```
click button "Revisar el pase"
```

#### Estado
```
[role=status]
pedidos
```

#### Código inicial
```tsx
import { useState } from 'react';
import { PASE_RARO } from './pases';

export default function Revision() {
  const [resultado, setResultado] = useState('Sin revisar');

  async function revisar() {
    const datos = JSON.parse(atob(PASE_RARO.split('.')[1]));
    setResultado(datos.esAdmin ? 'Puede pasar' : 'No administra');
  }

  return (
    <main>
      <button onClick={revisar}>Revisar el pase</button>
      <p role="status">{resultado}</p>
    </main>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=status]: El sello no coincide: alguien tocó este pase.
pedidos: POST /puerto/almacen/revisar → 401
```

#### Solución
```tsx
import { useState } from 'react';
import { PASE_RARO } from './pases';

export default function Revision() {
  const [resultado, setResultado] = useState('Sin revisar');

  async function revisar() {
    const res = await fetch('/puerto/almacen/revisar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: PASE_RARO }),
    });
    const respuesta = await res.json();
    setResultado(res.ok ? 'Puede pasar' : respuesta.error);
  }

  return (
    <main>
      <button onClick={revisar}>Revisar el pase</button>
      <p role="status">{resultado}</p>
    </main>
  );
}
```

#### Al superarla
*El sello no coincide: alguien tocó este pase.* Herminia apoya su sello de bronce sobre el vidrio, y en vez de encajar, resbala. —Alguien los está copiando —murmura, y mira hacia el fondo del galpón, donde no llega la luz.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); sobre el mostrador, un pase de vidrio de tres láminas encastradas (roja, violeta y celeste) con la lámina violeta torcida y manchas de tinta azul.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) apoya un sello de bronce que no encaja; Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), colorado, niega con las manos.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) se mira los dedos manchados de tinta; Gheco; al fondo, en la sombra, una silueta alta de papel.

### Micro-misión S05-N01-P5 · Lo que no va en el vidrio

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia
criatura: ogre
carta: Datos sensibles | en el contenido, solo lo que hace falta: sub, usuario, esAdmin · nunca la clave, ni su hash
recompensa: xp 15, monedas 5
```

#### Escena
Herminia prepara el pase de un repartidor nuevo y, apurada, copia la ficha **entera**. Gheco da un salto y tapa el vidrio con el cuerpo: ahí, a trasluz, se leen su clave y la dirección de su casa.

#### Gheco sugiere
El contenido de un pase lo lee cualquiera. Entonces lleva **solo lo que hace falta** para saber quién es y qué puede hacer. La ficha de la base tiene mucho más:

- **`clave`**: en la base, la clave está guardada como un **hash**, el resultado de una cuenta que no se puede dar vuelta. El `$2b$10$…` es de **bcrypt**, la cuenta que se usa para claves: es lenta a propósito. Aun así, el hash **no sale nunca** del servidor.
- **`direccion`**: es un dato personal.

Lo seguro es **elegir lo que va**, uno por uno, en vez de sacar lo que no va:

```tsx
return { sub: ficha.id, usuario: ficha.usuario, esAdmin: ficha.esAdmin };
```

Así, si mañana la ficha suma un dato nuevo, no se escapa solo. Esto pasa en el servidor; acá lo probás con una función.

#### Desafío
Armá el contenido del pase solo con el número, el usuario y si administra.

#### Pasos
1. Tocá **Ejecutar**: se ve la ficha entera.
2. En `contenido`, cambiá `{ ...ficha }` por un objeto con `sub`, `usuario` y `esAdmin`.
3. Tocá **Ejecutar**.

#### Estado
```
pre
```

#### Código inicial
```tsx
type Ficha = { id: number; usuario: string; clave: string; direccion: string; esAdmin: boolean };

const FICHA: Ficha = {
  id: 3,
  usuario: 'lucero',
  clave: '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  direccion: 'Pasaje de las Mechas 12',
  esAdmin: false,
};

function contenido(ficha: Ficha) {
  return { ...ficha };
}

export default function Taller() {
  return <pre>{JSON.stringify(contenido(FICHA))}</pre>;
}
```

#### Salida esperada
```
── Estado ──
pre: {"sub":3,"usuario":"lucero","esAdmin":false}
```

#### Solución
```tsx
type Ficha = { id: number; usuario: string; clave: string; direccion: string; esAdmin: boolean };

const FICHA: Ficha = {
  id: 3,
  usuario: 'lucero',
  clave: '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  direccion: 'Pasaje de las Mechas 12',
  esAdmin: false,
};

function contenido(ficha: Ficha) {
  return { sub: ficha.id, usuario: ficha.usuario, esAdmin: ficha.esAdmin };
}

export default function Taller() {
  return <pre>{JSON.stringify(contenido(FICHA))}</pre>;
}
```

#### Al superarla
El vidrio nuevo dice tres cosas, y nada más. Herminia quema la copia en la llama de un farol. —Ya casi le regalo su casa a cualquiera —dice, y le acerca a Gheco una miga de azúcar.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) quema una hoja de papel en la llama de un farol.
- Gheco, sobre el mostrador, tapa con el cuerpo un pase de vidrio de tres láminas encastradas (roja, violeta y celeste).
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) sostiene un pase nuevo, limpio y brillante.

## S05-N02 · La sesión de todos

```meta
tipo: tema
padre: S05-N01
precio: 10
moneda: curso
criatura: goblin
temas: react.jwt
usa: react.context, react.hooks-propios, react.formularios
```

### Crónica

Fausto tiene su pase en el bolsillo, y ese es el problema: está en **su** bolsillo. El cartel de la entrada no sabe quién llegó, el depósito vuelve a preguntarle el nombre y la escalera con ruedas no se mueve.

—El pase es de Fausto —dice Herminia—, pero lo necesita todo el Almacén.

Vex mira los hilos de Jexa, que bajan por el techo de vidrio. Ya sabe cómo se hace llegar una luz a todos lados sin pasarla de mano en mano.

### Objetivos

- Poner la sesión en un **contexto**, con su proveedor `AuthProvider` y su gancho `useAuth`.
- Hacer que **entrar** viva en el proveedor, y que la puerta solo lo llame.
- Mostrar el **error** en la puerta, sin guardarlo en la sesión.
- **Salir**, y saber qué pasa con el pase.
- Elegir **dónde vive el pase**: en memoria, en `localStorage` o en una cookie.

### Antes de empezar

- R03-N07 (Context): `createContext`, el proveedor y el gancho que avisa.
- R03-N01 (guardar y leer de `localStorage`).

### Explicación

#### Por qué un contexto
Quién entró lo necesitan el encabezado, el menú, las páginas protegidas y cada pedido al servidor. Es el caso exacto para un contexto (R03-N07): un dato de toda la app, que cambia poco.

En el Invernadero (S03) se hizo lo mismo con **Zustand**. Las dos formas están bien. Con Context no se instala nada, y es lo que vas a encontrar en muchos proyectos y materias.

#### `Auth.tsx`, entero
```tsx
type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  // … entrar y salir
  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}
```
*Auth* viene de *authentication*, «autenticación»: comprobar quién sos. El nombre se usa en todos lados.

- **Una sola verdad:** `sesion` es `null` o la sesión entera. No hace falta otro estado `estaAdentro`: se calcula con `sesion !== null`.
- **`entrar` devuelve** `null` si salió bien, o el texto del error. El error es de la puerta, así que la puerta lo guarda.

#### El mismo archivo, en JavaScript
En muchas materias se escribe en `.jsx`, sin tipos. Es igual, sin lo que va después de los `:` ni lo que va entre `<` y `>`:

```jsx
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  // …
  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```
`<AuthContext.Provider>` es la forma de antes de React 19; las dos andan.

#### ¿Dónde vive el pase?
| Dónde | Al apretar F5 | Lo puede leer el JavaScript de la página | |
|---|---|---|---|
| **En memoria** (`useState`) | se pierde | solo tu código | lo más simple |
| **`localStorage`** | queda, hasta que se borra | sí, **todo**: también un código malo que se cuele | cómodo, con más riesgo |
| **Cookie `HttpOnly`** | queda | no | la pone el servidor; hay que cuidarse de otras cosas (CSRF) |

Que se cuele código ajeno en tu página se llama **XSS**. React ayuda mucho, porque muestra los textos como textos, pero no es imposible. Por eso los pases duran poco.

### Código de ejemplo

```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

Entrá con *fausto* y *mecha*. El encabezado se entera solo, sin que nadie le pase nada por props.

### ¿Para qué sirve?

Este archivo, `Auth.tsx`, se copia de un proyecto a otro casi sin cambios. Es de lo primero que se arma en una app con usuarios.

### Errores habituales

- **Usar `useAuth` afuera del proveedor:** el gancho lo avisa con su nombre.
- **Guardar `esAdmin`, `usuario` y `token` en tres estados separados:** al salir, es fácil olvidarse de uno.
- **Guardar el error adentro de la sesión:** lo ve toda la app y queda pegado.
- **Creer que salir anula el pase:** el servidor no guarda nada, así que no se entera.

### Referencias

- [Pasar datos en profundidad con contexto](https://es.react.dev/learn/passing-data-deeply-with-context) (en castellano).
- [MDN: localStorage](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage) (en castellano).
- [OWASP: cómo guardar un JWT del lado del navegador](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html#token-storage-on-client-side) (en inglés).

### Micro-misión S05-N02-P1 · El hilo del Almacén

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: orc
carta: AuthProvider | la sesión va en un contexto · el proveedor envuelve la app entera · useAuth() la lee desde cualquier pieza
recompensa: xp 10, oro 10
```

#### Escena
Vex pide un hilo a Jexa, y uno violeta baja por el techo del Almacén. Trae la sesión adentro. Pero la punta quedó suelta, colgando al lado del cartel, y en vez del cartel aparece un error.

#### Gheco sugiere
La sesión va en un **contexto** (R03-N07): un valor que el **proveedor** deja arriba y que cualquier pieza de adentro lee, sin props. Acá ya está armado:

- **`AuthProvider`** es el proveedor: guarda la sesión con `useState` y la reparte. *Auth* es por *authentication*, comprobar quién sos.
- **`useAuth`** es el gancho que la lee. Si lo usás afuera del proveedor, avisa con un error.

El proveedor tiene que **envolver** a todas las piezas que lo usan:

```tsx
<AuthProvider>
  <Encabezado />
  <Puerta />
</AuthProvider>
```

Reemplaza a `<>…</>`, la etiqueta vacía que solo agrupa.

#### Desafío
Envolvé la app con el proveedor.

#### Pasos
1. Tocá **Ejecutar** y leé el error: *useAuth va adentro de `<AuthProvider>`*.
2. Al final, en `App`, cambiá `<>` por `<AuthProvider>` y `</>` por `</AuthProvider>`.
3. Tocá **Ejecutar**.

#### Archivos
Auth.tsx
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
```

#### Estado
```
header
```

#### Código inicial
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <>
      <Encabezado />
      <Puerta />
    </>
  );
}
```

#### Salida esperada
```
── Estado ──
header: Adentro: fausto
```

#### Solución
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Al superarla
El hilo se tensa y el cartel se enciende: *Adentro: fausto*. La escalera con ruedas, que no se movía para nadie, se acerca sola. Fausto da un salto: —¡Me conoce!

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); un hilo de neón violeta baja por el techo de vidrio y se ata al cartel de la entrada, al mostrador y a una escalera con ruedas.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), contento, se sube a la escalera.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) sostiene la punta del hilo; Gheco; Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) sonríe.

### Micro-misión S05-N02-P2 · Entrar, en un solo lugar

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia
carta: entrar en el proveedor | el pedido vive en AuthProvider · guarda la respuesta con setSesion · las piezas solo llaman entrar(usuario, clave)
recompensa: xp 10, oro 10
```

#### Escena
Ahora el hilo está atado, pero el pase de Herminia no llega. La puerta dice que entró, el Puerto dice que entró, y el cartel sigue en *Nadie adentro*.

#### Gheco sugiere
El pedido para entrar lo hace **el proveedor**, no la puerta. Así, si mañana hay dos puertas, el pedido está escrito una sola vez. La puerta solo llama:

```tsx
await entrar('herminia', 'farol');
```

`entrar` es una función `async`: hace el pedido y espera. Si salió bien, tiene que guardar la respuesta (el pase, el usuario y si administra) en el estado del proveedor:

```tsx
setSesion(respuesta);
```

Al cambiar ese estado, todas las piezas que usan `useAuth()` se vuelven a dibujar.

#### Desafío
Hacé que `entrar` guarde la sesión.

#### Pasos
1. Tocá **Ejecutar**: el pedido da 200, pero el encabezado no se entera.
2. En `AuthProvider`, buscá el comentario adentro de `entrar`.
3. En su lugar, escribí `setSesion(respuesta);` y tocá **Ejecutar**.

#### Eventos
```
escribir #usuario herminia
escribir #clave farol
click button "Entrar"
esperar 600
```

#### Estado
```
header
pedidos
```

#### Código inicial
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    // acá: guardá la sesión
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
header: Adentro: herminia
pedidos: POST /puerto/almacen/entrar → 200
```

#### Solución
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Al superarla
*Adentro: herminia*. El cartel, el mostrador y los estantes se encienden a la vez. Herminia se alisa el overol: —Treinta años trabajando acá, y es la primera vez que el edificio me saluda.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), con todos los faroles encendiéndose a la vez.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) mira hacia arriba, emocionada.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco junto al cartel encendido.

### Micro-misión S05-N02-P3 · El error es de la puerta

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: goblin
carta: Devolver el error | entrar devuelve null si salió bien, o el texto del error · la puerta lo guarda en su propio estado
recompensa: xp 10, oro 10
```

#### Escena
Fausto vuelve de almorzar y escribe la clave con los dedos engrasados. Sale mal. La puerta no dice nada. Escribe de nuevo. Nada. A la quinta vez, patea el mostrador.

#### Gheco sugiere
Con la clave mal, el Puerto contesta **401** y `{ error }`. ¿Dónde se guarda ese texto? Solo le sirve a la puerta: no hace falta que lo sepa toda la app. Entonces `entrar` lo **devuelve**, y la puerta lo guarda en su propio estado:

```tsx
// en el proveedor: null si salió bien, o el error
if (!res.ok) return respuesta.error;

// en la puerta
setAviso(await entrar(usuario, clave));
```

El tipo `Promise<string | null>` dice eso mismo: cuando termine, va a dar un texto o `null`.

El mensaje dice *usuario o clave*, sin aclarar cuál: si dijera *la clave está mal*, le confirmaría a un curioso que ese usuario existe.

#### Desafío
Mostrá el error en la puerta.

#### Pasos
1. Tocá **Ejecutar**: con la clave *mecah*, no pasa nada.
2. En `enviar`, guardá lo que devuelve `entrar`: `setAviso(await entrar(…));`, con los dos `String(…)` adentro.
3. Tocá **Ejecutar**: aparece el aviso.

#### Archivos
Auth.tsx
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecah
click button "Entrar"
esperar 600
```

#### Estado
```
[role=alert]
header
```

#### Código inicial
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    await entrar(String(datos.get('usuario')), String(datos.get('clave')));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=alert]: Usuario o clave incorrectos.
header: Nadie adentro
```

#### Solución
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Al superarla
*Usuario o clave incorrectos.* Fausto se mira los dedos, se los limpia en el mameluco y prueba otra vez. —Perdón —le dice al mostrador.

#### Imagen
- El mostrador de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), con una luz roja de aviso.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), con los dedos engrasados, le pide perdón al mostrador.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) se aguanta la risa; Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S05-N02-P4 · Salir

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
carta: salir | setSesion(null) tira el pase de la app · el servidor no guarda nada, así que no hay a quién avisarle · el pase sigue valiendo hasta que vence
recompensa: xp 15, monedas 5
```

#### Escena
Termina el turno. Fausto toca *Salir* y se va silbando… y el cartel sigue diciendo *Adentro: fausto*. El botón no hace nada.

#### Gheco sugiere
Para salir, la app **tira el pase**: pone la sesión en `null`.

```tsx
setSesion(null);
```

En el Invernadero (S03), al salir había que avisarle al Puerto, porque tenía anotada la sesión. Acá el Puerto **no anota nada** (es *stateless*, «sin estado»): no hay a quién avisarle.

Eso tiene un costo: el pase **sigue siendo válido hasta que vence**. Si alguien lo copió antes, le sirve hasta ese momento. Por eso los pases duran poco: los del Almacén, quince minutos.

#### Desafío
Hacé que salir borre la sesión.

#### Pasos
1. Tocá **Ejecutar**: después de *Salir*, el encabezado sigue igual.
2. En `AuthProvider`, en la función `salir`, reemplazá el comentario por `setSesion(null);`.
3. Tocá **Ejecutar**.

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
click button "Salir"
```

#### Estado
```
header
button
```

#### Código inicial
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    // acá: tirá el pase
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
header: Nadie adentro
button: Entrar
```

#### Solución
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Encabezado />
      <Puerta />
    </AuthProvider>
  );
}
```

#### Al superarla
El cartel se apaga: *Nadie adentro*. En la vereda, el pase de Fausto todavía brilla un rato en su bolsillo, cada vez menos, hasta que se pone opaco.

#### Imagen
- La vereda del barrio viejo de Prismalia, de noche, frente a el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce).
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) se aleja silbando; en su bolsillo se apaga de a poco un pase de vidrio.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) baja la persiana; Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco saludan desde la puerta.

### Micro-misión S05-N02-P5 · Que aguante un F5

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: troll
carta: Guardar el pase | localStorage.setItem al entrar, getItem al empezar, removeItem al salir · cómodo, pero lo lee todo el código de la página
recompensa: xp 15, monedas 5
```

#### Escena
Una ráfaga apaga los faroles un segundo. Cuando vuelven, el Almacén no se acuerda de nadie: Fausto tiene que pasar por el mostrador otra vez. Es la cuarta en la mañana.

#### Gheco sugiere
Un estado vive en la memoria: al recargar la página (F5), se pierde. Para que el pase aguante, se guarda en `localStorage`, el cajoncito del navegador (R03-N01), que solo guarda textos:

```tsx
localStorage.setItem('sesion', JSON.stringify(respuesta));   // al entrar
localStorage.removeItem('sesion');                           // al salir
```

Y al arrancar, el estado empieza con lo guardado. `useState` acepta una **función**, que corre una sola vez, al principio:

```tsx
const [sesion, setSesion] = useState<Sesion | null>(() => {
  const guardada = localStorage.getItem('sesion');
  return guardada ? JSON.parse(guardada) : null;
});
```

Tené en cuenta el riesgo: `localStorage` lo lee **cualquier** código que corra en la página. Si la app maneja algo delicado, mejor en memoria, o en una cookie `HttpOnly` que pone el servidor y que el JavaScript no puede leer.

El botón *Recargar* imita un F5.

#### Desafío
Hacé que el estado arranque con lo guardado.

#### Pasos
1. Tocá **Ejecutar**: después de *Recargar*, dice *Nadie adentro*, aunque el pase está guardado.
2. En `AuthProvider`, cambiá `useState<Sesion | null>(null)` por la función de la sugerencia.
3. Tocá **Ejecutar**.

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
click button "Recargar"
```

#### Estado
```
header
```

#### Código inicial
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    return null;
  }

  function salir() {
    localStorage.removeItem('sesion');
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5: React tira todo y lo arma de cero.
  return (
    <AuthProvider key={vuelta}>
      <Encabezado />
      <Puerta />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
header: Adentro: fausto
```

#### Solución
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    return null;
  }

  function salir() {
    localStorage.removeItem('sesion');
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}

function Encabezado() {
  const { sesion } = useAuth();
  return <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>;
}

function Puerta() {
  const { sesion, entrar, salir } = useAuth();
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    setAviso(await entrar(String(datos.get('usuario')), String(datos.get('clave'))));
  }

  if (sesion) return <button onClick={() => salir()}>Salir</button>;

  return (
    <form action={enviar}>
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {aviso && <p role="alert">{aviso}</p>}
    </form>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5: React tira todo y lo arma de cero.
  return (
    <AuthProvider key={vuelta}>
      <Encabezado />
      <Puerta />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Al superarla
Otra ráfaga. Los faroles parpadean, y el cartel vuelve solo: *Adentro: fausto*. Herminia cierra el cajón con dos vueltas de llave. —Cómodo, sí —dice—. Pero el cajón no es una caja fuerte. Acordate.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce) en el momento en que vuelven a encenderse los faroles, tras una ráfaga de viento.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) cierra con llave un cajón de bronce del que sale luz de vidrio.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco, con el pelo revuelto por el viento.

## S05-N03 · El pase en cada pedido

```meta
tipo: tema
padre: S05-N02
precio: 10
moneda: curso
criatura: goblin
temas: react.jwt
usa: react.datos, react.efectos, react.rendimiento, react.formularios
```

### Crónica

Los estantes del Almacén llegan hasta el techo. Fausto pide la lista de faroles, y el depósito le contesta con una luz roja. La vuelve a pedir. Roja.

—¿Se lo mostraste? —pregunta Herminia.

—¿Otra vez? ¡Si ya entré!

—El depósito no sabe que entraste. Nadie anota nada, ¿te acordás? El pase se muestra **en cada pedido**.

### Objetivos

- Mandar el pase en la **cabecera** `Authorization: Bearer …`.
- Escribir **`fetchAuth`**, un `fetch` que pone el pase solo.
- **Filtrar** en el servidor con `URLSearchParams`.
- Reaccionar al **401** (el pase venció) sin confundirlo con el **403**.
- **Crear** con `POST` y con el pase.
- Entender **CORS**: por qué el navegador bloquea un pedido que el servidor contestó.

### Antes de empezar

- R05-N01 (pedir datos), R03-N01 y N02 (efectos) y R03-N08 (`useCallback`).
- S05-N02 (`AuthProvider` y `useAuth`).

### Explicación

#### Las cabeceras de un pedido
Un pedido tiene una dirección, un método (`GET`, `POST`…), a veces un **cuerpo**, y siempre **cabeceras** (en inglés, *headers*): renglones con un nombre y un valor que cuentan cosas sobre el pedido. Ya usaste una, `Content-Type`, que dice en qué formato va el cuerpo. El pase va en otra:

```
GET /puerto/almacen/faroles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs…
```

*Bearer* quiere decir «portador»: quien lo trae, entra. Va con mayúscula, **un espacio** y el pase.

#### Qué hace el servidor
En el servidor, una función revisa el pase **antes** de llegar a la que busca los datos. A esas funciones que se pasan el pedido una a otra se las llama *middleware*, «lo que va en el medio». El orden importa:

1. ¿Trae el pase? ¿El sello coincide? ¿No venció? Si no → **401**.
2. ¿Su rol alcanza? Si no → **403**.
3. ¿Los datos que mandó sirven? Si no → **400** o **422**.
4. Recién ahí, busca o guarda.

| Código | Qué quiere decir | Qué hace la app |
|---|---|---|
| **400 / 422** | los datos no sirven | muestra el error en el formulario |
| **401** | no sé quién sos (sin pase, o vencido) | lleva a entrar de nuevo |
| **403** | sé quién sos, y no podés | avisa, **sin** sacarte |
| **404** | eso no existe | avisa |
| **500** | se rompió algo en el servidor | «probá más tarde» |

Algunas API contestan 400 cuando la clave está mal, en vez de 401. Mirá siempre qué dice la tuya.

#### `fetchAuth`
```tsx
const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
  const res = await fetch(url, {
    ...opciones,
    headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
  return res;
}, [token, salir]);
```
- Va en el proveedor, que es quien tiene el pase.
- **El orden de los `...` importa:** primero lo que mandó quien llama, y después lo nuestro.
- **`useCallback`** (R03-N08) hace que la función sea la misma entre dibujo y dibujo. Sin él, un efecto que depende de `fetchAuth` correría sin parar.

#### CORS: permiso para leer de otro lado
Un **origen** es el comienzo de una dirección: protocolo, dominio y puerto. `http://localhost:5173` (tu React) y `http://localhost:3000` (tu API) son **dos orígenes distintos**.

El navegador no deja que una página lea respuestas de otro origen, salvo que **ese servidor lo autorice** con una cabecera:

```
Access-Control-Allow-Origin: http://localhost:5173
```

Eso es **CORS** (*Cross-Origin Resource Sharing*, compartir entre orígenes). Tres cosas para no marearse:
- **Se arregla en el servidor**, no en React. En Express: `app.use(cors({ origin: 'http://localhost:5173' }))`.
- **Lo hace cumplir el navegador.** Desde Postman, `curl` u otro servidor el mismo pedido anda, porque no hay navegador que lo bloquee. No es un candado para tus datos: para eso está el pase.
- Con `Authorization`, el navegador manda antes un pedido `OPTIONS` para preguntar si puede. Se llama *preflight*, y el paquete `cors` lo contesta solo.

**La otra salida, mientras programás:** que Vite haga de intermediario (un *proxy*). La página le pide a su propio origen, y Vite le pasa el pedido a la API:

```ts
// vite.config.ts
server: { proxy: { '/api': 'http://localhost:3000' } }
```

### Código de ejemplo

```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    return fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
  }, [token]);

  return <AuthContext value={{ sesion, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles')
      .then((res) => (res.ok ? res.json() : []))
      .then(setFaroles);
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

### ¿Para qué sirve?

Es el corazón de cualquier app contra una API propia: un solo lugar que sabe mandar el pase y qué hacer cuando vence. El resto del código llama a `fetchAuth` y se olvida.

### Errores habituales

- **Olvidarse de `Bearer` o del espacio:** el servidor no encuentra el pase y contesta 401.
- **Poner `...opciones` al final:** si quien llama manda sus `headers`, pisa los tuyos y el pase desaparece.
- **Sacar a la persona con un 403:** está adentro; solo que no puede hacer *eso*.
- **Mandar el pase en la dirección** (`?token=…`): queda en el historial y en los registros del servidor.
- **Querer arreglar CORS con `mode: 'no-cors'`:** el pedido sale, pero la respuesta viene vacía y no la podés leer.

### Referencias

- [MDN: la cabecera Authorization](https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Headers/Authorization) (en castellano).
- [MDN: CORS](https://developer.mozilla.org/es/docs/Web/HTTP/Guides/CORS) (en castellano).
- [MDN: URLSearchParams](https://developer.mozilla.org/es/docs/Web/API/URLSearchParams) (en castellano).
- [Vite: el proxy del servidor](https://vite.dev/config/server-options.html#server-proxy) (en inglés).

### Micro-misión S05-N03-P1 · Mostrá el pase

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Fausto
criatura: slime
carta: Authorization | headers: { Authorization: `Bearer ${token}` } · el pase va en cada pedido
recompensa: xp 10, oro 10
```

#### Escena
El depósito tiene una ranura a la altura de los ojos, con una luz roja encima. Fausto grita su nombre. Nada. Grita más fuerte. Gheco se tapa los oídos y le señala el bolsillo.

#### Gheco sugiere
Un pedido lleva **cabeceras** (*headers*): renglones con un nombre y un valor, que cuentan algo del pedido. El pase va en la cabecera **`Authorization`**, con la palabra `Bearer` («portador»), **un espacio** y el pase:

```tsx
const res = await fetch('/puerto/almacen/faroles', {
  headers: { Authorization: `Bearer ${token}` },
});
```

Las comillas invertidas permiten meter una variable en el texto, con `${ }`.

`token` sale de la sesión: `sesion?.token`. El `?.` evita el error si todavía no hay sesión.

#### Desafío
Mandá el pase al pedir los faroles.

#### Pasos
1. Tocá **Ejecutar**: el Puerto contesta 401, *Falta el pase*.
2. Al `fetch`, agregale un segundo dato: un objeto con `headers`, como en la sugerencia.
3. Tocá **Ejecutar**: aparecen los cuatro faroles.

#### Archivos
Auth.tsx
```tsx
import { createContext, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  return <AuthContext value={{ sesion, entrar, salir }}>{children}</AuthContext>;
}
```

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
```

#### Estado
```
li
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { sesion } = useAuth();
  const token = sesion?.token;
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function traer() {
      const res = await fetch('/puerto/almacen/faroles');
      const respuesta = await res.json();
      if (!res.ok) return setError(respuesta.error);
      setFaroles(respuesta);
    }
    traer();
  }, [token]);

  return (
    <section>
      <h2>Los faroles</h2>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Farol de esquina: 12
li: Farol de proa: 3
li: Linterna de bolsillo: 40
li: Lámpara de escritorio: 7
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { sesion } = useAuth();
  const token = sesion?.token;
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function traer() {
      const res = await fetch('/puerto/almacen/faroles', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const respuesta = await res.json();
      if (!res.ok) return setError(respuesta.error);
      setFaroles(respuesta);
    }
    traer();
  }, [token]);

  return (
    <section>
      <h2>Los faroles</h2>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
La luz pasa a verde y los estantes se encienden de punta a punta. Cuatro clases de faroles, contadas al detalle. —Así cualquiera —dice Fausto.

#### Imagen
- El depósito de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce): una ranura de bronce con una luz verde encendida, y los estantes que se prenden.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) muestra un pase de vidrio de tres láminas encastradas (roja, violeta y celeste) frente a la ranura.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) mira los estantes; Gheco se destapa los oídos.

### Micro-misión S05-N03-P2 · Un fetch con bolsillo

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: goblin
carta: fetchAuth | ...opciones primero, el pase después · headers: { ...opciones.headers, Authorization } · con useCallback
recompensa: xp 10, oro 10
```

#### Escena
El depósito, la balanza, la escalera, el montacargas: en cada ranura hay que sacar el pase, mostrarlo, guardarlo. Fausto se lo olvida en una de cada tres. —¿No hay un guante que lo muestre solo? —pregunta.

#### Gheco sugiere
Escribir la cabecera en cada pedido es la receta para olvidarse. Mejor una función propia, **`fetchAuth`**: se usa igual que `fetch`, y pone el pase sola. Va en el proveedor, que es quien lo tiene.

```tsx
return fetch(url, {
  ...opciones,
  headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
});
```

- **`opciones`** es lo que manda quien la llama (`method`, `body`…). Su tipo, `RequestInit`, viene con TypeScript.
- **`...opciones`** copia todo eso en el objeto nuevo.
- En `headers` se copian las que ya venían y **después** se suma el pase.

Está envuelta en `useCallback` (R03-N08), que guarda la función para que sea la misma en cada dibujo. Por eso el efecto de `Faroles` puede depender de ella sin repetirse.

#### Desafío
Completá `fetchAuth` para que mande el pase.

#### Pasos
1. Tocá **Ejecutar**: la lista sale vacía, porque el pedido da 401.
2. En `fetchAuth`, cambiá `return fetch(url, opciones);` por el de la sugerencia.
3. Tocá **Ejecutar**.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
```

#### Estado
```
li
pedidos
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    return fetch(url, opciones);
  }, [token]);

  return <AuthContext value={{ sesion, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles')
      .then((res) => (res.ok ? res.json() : []))
      .then(setFaroles);
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Farol de esquina: 12
li: Farol de proa: 3
li: Linterna de bolsillo: 40
li: Lámpara de escritorio: 7
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    return fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
  }, [token]);

  return <AuthContext value={{ sesion, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles')
      .then((res) => (res.ok ? res.json() : []))
      .then(setFaroles);
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
Herminia le pone a Fausto un guante con el pase cosido en la palma. Ahora alcanza con apoyar la mano: la ranura, verde; la balanza, verde. Se pasea por el Almacén saludando paredes.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) apoya en una ranura de bronce la mano con un guante que tiene el pase de vidrio cosido en la palma; luz verde.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) guarda la aguja y el hilo de luz.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco aplauden.

### Micro-misión S05-N03-P3 · Buscar en el depósito

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Fausto
carta: URLSearchParams | append(nombre, valor) por cada filtro · se pega a la dirección después del ? · escribe bien los espacios y las tildes
recompensa: xp 10, oro 10
```

#### Escena
Se fundió la luz de un escritorio en la Torre del Vidriero y piden una lámpara, ya, con más de cinco en reserva. Fausto mira los estantes hasta el techo. —¿Los reviso todos?

#### Gheco sugiere
El que filtra es el Puerto: se le manda qué buscar en la dirección, después de un `?`. Así, si hay diez mil faroles, viajan solo los que sirven.

`URLSearchParams` arma ese pedazo de la dirección. Con `append` («agregar») se suma un nombre y su valor:

```tsx
const filtros = new URLSearchParams();
if (nombre) filtros.append('nombre', nombre);
if (min) filtros.append('min', min);

fetchAuth(`/puerto/almacen/faroles?${filtros}`);   // …/faroles?nombre=lampara&min=5
```

- El `if` evita mandar filtros vacíos.
- Conviene más que pegar los textos a mano: escribe bien los espacios, las tildes y los `&`.

También vas a ver `const url = new URL('http://localhost:3000/productos')` y después `url.searchParams.append(…)`: es lo mismo, para direcciones completas.

#### Desafío
Mandale al Puerto el nombre y la cantidad mínima.

#### Pasos
1. Tocá **Ejecutar**: busca *lampara*, pero vuelven los cuatro.
2. En `traer`, en lugar del comentario, sumá los dos filtros con su `if`.
3. Tocá **Ejecutar**: queda uno solo.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: () => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    return null;
  }

  function salir() {
    setSesion(null);
  }

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    return fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
  }, [token]);

  return <AuthContext value={{ sesion, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
escribir #nombre lampara
escribir #min 5
click button "Buscar"
```

#### Estado
```
li
pedidos
```

#### Código inicial
```tsx
import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  const traer = useCallback(async (nombre: string, min: string) => {
    const filtros = new URLSearchParams();
    // acá: sumá los filtros nombre y min
    const res = await fetchAuth(`/puerto/almacen/faroles?${filtros}`);
    if (res.ok) setFaroles(await res.json());
  }, [fetchAuth]);

  useEffect(() => {
    traer('', '');
  }, [traer]);

  return (
    <section>
      <form action={(datos) => traer(String(datos.get('nombre')), String(datos.get('min')))}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="min">Cantidad mínima</label>
        <input id="min" name="min" type="number" />
        <button>Buscar</button>
      </form>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Lámpara de escritorio: 7
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
pedidos: GET /puerto/almacen/faroles?nombre=lampara&min=5 → 200
```

#### Solución
```tsx
import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  const traer = useCallback(async (nombre: string, min: string) => {
    const filtros = new URLSearchParams();
    if (nombre) filtros.append('nombre', nombre);
    if (min) filtros.append('min', min);
    const res = await fetchAuth(`/puerto/almacen/faroles?${filtros}`);
    if (res.ok) setFaroles(await res.json());
  }, [fetchAuth]);

  useEffect(() => {
    traer('', '');
  }, [traer]);

  return (
    <section>
      <form action={(datos) => traer(String(datos.get('nombre')), String(datos.get('min')))}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="min">Cantidad mínima</label>
        <input id="min" name="min" type="number" />
        <button>Buscar</button>
      </form>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
Se enciende un solo estante, allá arriba, en la fila nueve. *Lámpara de escritorio: 7.* La escalera con ruedas ya está en camino.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), a oscuras salvo un solo estante encendido, muy alto, con una lámpara de escritorio.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) sube por la escalera con ruedas.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) le señala el estante desde abajo; Gheco.

### Micro-misión S05-N03-P4 · Quince minutos

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: skeleton
carta: 401 en fetchAuth | si res.status es 401, salir(aviso) · un solo lugar para toda la app · el 403 no saca a nadie
recompensa: xp 15, monedas 5
```

#### Escena
Fausto se queda dormido arriba de la escalera. Cuando despierta, apoya la mano en la ranura y no pasa nada: ni verde, ni un cartel. El pase se apagó hace rato y nadie se lo dijo.

#### Gheco sugiere
A los quince minutos el pase vence, y el Puerto contesta **401** (*no sé quién sos*) a todo. Si cada pantalla tuviera que fijarse, alguna se olvidaría. `fetchAuth` es el lugar justo: por ahí pasan **todos** los pedidos.

```tsx
if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
```

`res.status` es el número de la respuesta. `salir` ahora acepta un **motivo**, que la puerta muestra.

Ojo con no poner `!res.ok`: eso también agarra el **403** (*sé quién sos, pero no podés*), y ahí no hay que sacar a nadie.

Para probarlo, el robot entra y deja pasar quince minutos: 900 000 milisegundos.

#### Desafío
Cuando el Puerto conteste 401, sacá a la persona con un aviso.

#### Pasos
1. Tocá **Ejecutar**: pasan los quince minutos, *Actualizar* da 401 y en la pantalla no cambia nada.
2. En `fetchAuth`, en lugar del comentario, escribí la línea de la sugerencia.
3. Tocá **Ejecutar**: vuelve a la puerta, con el aviso.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
esperar 900000
click button "Actualizar"
```

#### Estado
```
[role=alert]
button
pedidos
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    // acá: si el estado es 401, salí con un aviso
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  async function traer() {
    const res = await fetchAuth('/puerto/almacen/faroles');
    if (res.ok) setFaroles(await res.json());
  }

  return (
    <section>
      <button onClick={traer}>Actualizar</button>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=alert]: Tu pase venció: volvé a entrar.
button: Entrar como Fausto
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 401
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  async function traer() {
    const res = await fetchAuth('/puerto/almacen/faroles');
    if (res.ok) setFaroles(await res.json());
  }

  return (
    <section>
      <button onClick={traer}>Actualizar</button>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
*Tu pase venció: volvé a entrar.* Fausto baja la escalera bostezando y va hasta el mostrador. —No dormía —aclara—. Estaba contando faroles con los ojos cerrados.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) bosteza arriba de la escalera con ruedas, con el pase opaco cosido al guante.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón), con una mano en la cintura, señala con la otra el reloj de arena vacío.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco se ríen.

### Micro-misión S05-N03-P5 · Un farol nuevo

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
criatura: goblin
carta: Crear con el pase | fetchAuth(url, { method, headers, body }) · 201 trae lo creado con su id · 422 trae el error
recompensa: xp 15, monedas 5
```

#### Escena
Llega un cajón de **faroles de neblina**, quince, envueltos en paja. Hay que darles un lugar en la lista. Fausto completa el formulario, toca *Agregar*… y el cajón sigue en el piso.

#### Gheco sugiere
`fetchAuth` se usa igual que `fetch`, así que crear es lo de siempre (R05-N04): un `POST` con el cuerpo en JSON. El pase se suma solo, al lado del `Content-Type` que mandás vos.

```tsx
const res = await fetchAuth('/puerto/almacen/faroles', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nombre: datos.get('nombre'), cantidad: Number(datos.get('cantidad')) }),
});
```

- Un formulario da **textos**: `Number(…)` convierte la cantidad.
- Si salió bien, contesta **201** (*creado*) con el farol entero, ya con su `id`.
- Si los datos no sirven, **422** y `{ error }`. Aunque el formulario ya revise, el servidor **siempre** vuelve a revisar: a la API se le puede pedir sin pasar por tu página.

#### Desafío
Mandá el farol nuevo con `fetchAuth`.

#### Pasos
1. Tocá **Ejecutar**: *Agregar* repite la consulta (un `GET`) y en la lista aparece un renglón vacío.
2. En `crear`, sumale a `fetchAuth` el segundo dato: `method`, `headers` y `body`.
3. Tocá **Ejecutar**: son cinco faroles.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
escribir #nombre Farol de neblina
escribir #cantidad 15
click button "Agregar"
```

#### Estado
```
li
pedidos
```

#### Código inicial
```tsx
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles')
      .then((res) => (res.ok ? res.json() : []))
      .then(setFaroles);
  }, [fetchAuth]);

  async function crear(datos: FormData) {
    const res = await fetchAuth('/puerto/almacen/faroles');
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setError('');
    setFaroles((fs) => [...fs, respuesta]);
  }

  return (
    <section>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
      <form action={crear}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="cantidad">Cantidad</label>
        <input id="cantidad" name="cantidad" type="number" />
        <button>Agregar</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Farol de esquina: 12
li: Farol de proa: 3
li: Linterna de bolsillo: 40
li: Lámpara de escritorio: 7
li: Farol de neblina: 15
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
pedidos: POST /puerto/almacen/faroles → 201
```

#### Solución
```tsx
import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles')
      .then((res) => (res.ok ? res.json() : []))
      .then(setFaroles);
  }, [fetchAuth]);

  async function crear(datos: FormData) {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: datos.get('nombre'), cantidad: Number(datos.get('cantidad')) }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setError('');
    setFaroles((fs) => [...fs, respuesta]);
  }

  return (
    <section>
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
      <form action={crear}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" />
        <label htmlFor="cantidad">Cantidad</label>
        <input id="cantidad" name="cantidad" type="number" />
        <button>Agregar</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
*Farol de neblina: 15.* El cajón se abre solo y los faroles flotan, uno detrás del otro, hasta su estante. Huelen a lluvia.

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); quince faroles de vidrio esmerilado flotan en fila desde un cajón con paja hasta un estante vacío.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) los cuenta con el dedo.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) y Gheco los miran pasar.

### Micro-misión S05-N03-P6 · La vereda de enfrente

```meta
lugar: La vereda del Almacén
personajes: Vex, Gheco, Fausto
criatura: ogre
carta: CORS | otro origen = otro protocolo, dominio o puerto · el permiso lo da el servidor · mientras programás, un proxy en tu propio origen
recompensa: xp 15, monedas 5
```

#### Escena
El Almacén abrió una sucursal en la vereda de enfrente: `http://almacen.prismalia`. Fausto pide la lista desde acá. Enfrente alguien se la contesta, se la ve venir por la ventana… y a mitad de la calle la respuesta choca contra un vidrio invisible.

#### Gheco sugiere
El **origen** de una página es el comienzo de su dirección: protocolo, dominio y puerto. El navegador no deja que una página **lea** respuestas de otro origen, salvo que ese servidor dé permiso. A esa regla se la llama **CORS** (*Cross-Origin Resource Sharing*, «compartir entre orígenes»). Desde tu código se ve así: `Failed to fetch`, y en el tablero, el motivo en rojo.

Pasa siempre que tu React está en `localhost:5173` y tu API en `localhost:3000`: puertos distintos, orígenes distintos. Hay dos arreglos, y ninguno está en tu `fetch`:

1. **En el servidor** (el de verdad): que conteste con `Access-Control-Allow-Origin`. En Express, `app.use(cors({ origin: 'http://localhost:5173' }))`.
2. **Mientras programás**: pedirle a **tu propio origen**, y que un intermediario (un **proxy**) lleve el pedido al otro lado. Vite trae uno.

El intermediario ya está puesto en `/puerto`. Falta usarlo.

#### Desafío
Pedí los faroles a través de tu propio origen.

#### Pasos
1. Tocá **Ejecutar** y mirá el aviso rojo del tablero: lo bloqueó el navegador, por CORS.
2. Cambiá el valor de `API` por `'/puerto'`: sin dominio, es tu propio origen.
3. Tocá **Ejecutar**.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
click button "Traer los faroles"
```

#### Estado
```
li
pedidos
[role=alert] #
```

#### Código inicial
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

const API = 'http://almacen.prismalia';

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  async function traer() {
    try {
      const res = await fetchAuth(`${API}/almacen/faroles`);
      if (res.ok) setFaroles(await res.json());
    } catch (e) {
      setError(`No se pudo leer la respuesta (${(e as Error).message})`);
    }
  }

  return (
    <section>
      <button onClick={traer}>Traer los faroles</button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li: Farol de esquina: 12
li: Farol de proa: 3
li: Linterna de bolsillo: 40
li: Lámpara de escritorio: 7
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
[role=alert] #: 0
```

#### Solución
```tsx
import { useState } from 'react';
import { AuthProvider, useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };

const API = '/puerto';

function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  async function traer() {
    try {
      const res = await fetchAuth(`${API}/almacen/faroles`);
      if (res.ok) setFaroles(await res.json());
    } catch (e) {
      setError(`No se pudo leer la respuesta (${(e as Error).message})`);
    }
  }

  return (
    <section>
      <button onClick={traer}>Traer los faroles</button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}
      </ul>
    </section>
  );
}

function Almacen() {
  const { sesion, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>;
}

export default function App() {
  return (
    <AuthProvider>
      <Almacen />
    </AuthProvider>
  );
}
```

#### Al superarla
Un chico en bicicleta cruza la calle con la lista en el canasto: el vidrio no detiene a la gente de la casa. Enfrente, el encargado de la sucursal cuelga por fin un cartel en la vidriera. Es el permiso.

#### Imagen
- Una calle angosta del barrio viejo de Prismalia, de noche, con dos galpones de vidrio ámbar enfrentados y una pared de vidrio casi invisible en el medio.
- Un chico en bicicleta, con casco y campera cerrada, cruza con papeles de luz en el canasto.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco lo esperan en la puerta.

## S05-N04 · Cada puerta, su llave

```meta
tipo: tema
padre: S05-N03
precio: 10
moneda: curso
criatura: goblin
temas: react.jwt
usa: react.router, react.context, react.accesibilidad
```

### Crónica

Al fondo del Almacén hay una escalera angosta. Arriba, una puerta de bronce: la **Sala de los Sellos**, donde se anota quién trabaja y quién puede qué.

—Ahí entro yo sola —dice Herminia—. A los estantes, cualquiera con pase. Y al mostrador, todo el mundo.

Fausto mira la escalera con cara de no haber mirado nunca la escalera. En el último escalón hay una huella azul, de tinta.

### Objetivos

- Proteger **un grupo** de rutas con un `AuthLayout` y `<Outlet />`.
- Pedir un **rol** con `soloAdmin`.
- Mostrar en el **menú** solo lo que cada uno puede usar.
- Saber en qué página estás con **`useLocation`**.
- Después de entrar, **volver adonde ibas**.

### Antes de empezar

- R05-N02 y R05-N03 (rutas, `Link`, rutas anidadas y `<Outlet />`).
- S05-N03 (`fetchAuth`, 401 y 403).

### Explicación

#### El guardián de un grupo de rutas
En el Invernadero (S03), cada página iba envuelta en `<Protegida>`. Con muchas páginas, conviene un guardián para **todo un grupo**: una ruta sin camino propio, que decide si muestra a sus hijas.

```tsx
function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;                          // 401: ¿quién sos?
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado</p>; // 403: no podés
  return <Outlet />;                                                              // pasá
}
```

```tsx
<Route element={<AuthLayout />}>
  <Route path="faroles" element={<Faroles />} />
</Route>
<Route element={<AuthLayout soloAdmin />}>
  <Route path="usuarios" element={<Usuarios />} />
</Route>
```

Fijate que el orden es el mismo que en el servidor: primero **quién sos**, después **si podés**.

#### Esto cuida la pantalla, no los datos
Todo lo que corre en el navegador se puede tocar: cualquiera abre las herramientas y cambia un `false` por un `true`. Ocultar un enlace o una página es **comodidad**, para no mostrar botones que van a fallar. Los datos los cuida **el servidor**, que revisa el pase en cada pedido. Van siempre los dos.

#### `useLocation`: dónde estoy
```tsx
const { pathname, search, state } = useLocation();
```
- **`pathname`** es el camino, sin el dominio: `/faroles`.
- **`search`** es lo que va después del `?`.
- **`state`** es un dato que otra página mandó al navegar, y que no se ve en la dirección.

Para marcar el enlace de la página actual alcanza con `NavLink` (R05-N02), que lo hace solo. A mano, se escribe así:

```tsx
<Link to="/faroles" className={pathname === '/faroles' ? 'activo' : ''}>Faroles</Link>
```

#### `main.tsx` y `StrictMode`
En tu compu, `main.tsx` arma todo. El orden de afuera hacia adentro:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
```

**`StrictMode`** («modo estricto») es una ayuda para cuando programás: **dibuja cada pieza y corre cada efecto dos veces** para descubrir efectos sin limpiar. Por eso, en tu compu, vas a ver cada pedido repetido. No es un error, y en la versión publicada no pasa. Acá, en la caja, no está puesto.

### Código de ejemplo

```tsx
import { useState } from 'react';
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router';

// El guardián, sin el Almacén: un botón cambia el rol.
function Guardian({ rol, pide }: { rol: string; pide: string }) {
  const { pathname } = useLocation();
  if (rol !== pide) return <p role="alert">Para entrar a {pathname} hay que ser {pide}.</p>;
  return <Outlet />;
}

export default function App() {
  const [rol, setRol] = useState('aprendiz');
  return (
    <BrowserRouter>
      <button onClick={() => setRol(rol === 'aprendiz' ? 'administradora' : 'aprendiz')}>Sos {rol}</button>
      <Link to="/sellos">Ir a los sellos</Link>
      <Routes>
        <Route path="/" element={<p>El mostrador</p>} />
        <Route element={<Guardian rol={rol} pide="administradora" />}>
          <Route path="/sellos" element={<p>Los sellos de bronce</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

### ¿Para qué sirve?

Cualquier sistema con más de un tipo de usuario funciona así: alumnos y docentes, clientes y vendedores, pacientes y médicos. El guardián es el mismo; cambia qué pregunta.

### Errores habituales

- **Poner la regla solo en el menú:** el enlace no se ve, pero escribiendo la dirección se entra.
- **Preguntar por el rol antes que por la sesión:** con `sesion` en `null`, `sesion.esAdmin` rompe la app.
- **Olvidarse del `<Outlet />`:** el guardián deja pasar, y no se ve nada.
- **Usar `useLocation` afuera de `<BrowserRouter>`:** el gancho necesita un enrutador arriba.

### Referencias

- [React Router: Outlet](https://reactrouter.com/api/components/Outlet) (en inglés).
- [React Router: useLocation](https://reactrouter.com/api/hooks/useLocation) (en inglés).
- [React: StrictMode](https://es.react.dev/reference/react/StrictMode) (en castellano).

### Micro-misión S05-N04-P1 · El guardián de los estantes

```meta
lugar: El arco de los estantes
personajes: Vex, Gheco, Herminia, Fausto
criatura: slime
carta: AuthLayout | una ruta sin camino que envuelve a otras · sin sesión, <Navigate to="/entrar" replace /> · si no, <Outlet />
recompensa: xp 10, oro 10
```

#### Escena
Los estantes no tienen puerta: hay un arco, y cualquiera que conozca el camino pasa. Herminia quiere un guardián, uno solo, para todo lo que haya del otro lado del arco.

#### Gheco sugiere
Un **guardián** es una ruta **sin camino propio** (sin `path`) que envuelve a otras. Antes de mostrarlas, mira la sesión:

```tsx
function AuthLayout() {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  return <Outlet />;
}
```

- **`<Navigate>`** lleva a otra ruta, y `replace` hace que *atrás* no vuelva a la prohibida (R05-N03).
- **`<Outlet />`** es el hueco donde se dibuja la ruta hija (R05-N03). *Layout* quiere decir «disposición»: el marco de otras páginas.

Con un solo guardián se cuidan diez páginas: alcanza con ponerlas adentro.

#### Desafío
Hacé que, sin sesión, los faroles manden a entrar.

#### Pasos
1. Tocá **Ejecutar**: la app arranca en `/faroles` y se ve la página, aunque nadie entró.
2. En `AuthLayout`, en lugar del comentario, leé `sesion` de `useAuth()` y, si no hay, devolvé el `<Navigate>`.
3. Tocá **Ejecutar**: la ruta tiene que terminar en `/entrar`.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```
Puerta.tsx
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './Auth';

export function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

#### Ruta
```
/faroles
```

#### Estado
```
ruta
h2
```

#### Código inicial
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout() {
  // acá: sin sesión, a /entrar
  return <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/entrar" element={<Puerta />} />
          <Route element={<AuthLayout />}>
            <Route path="/faroles" element={<Faroles />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
h2: Entrar
```

#### Solución
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout() {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/entrar" element={<Puerta />} />
          <Route element={<AuthLayout />}>
            <Route path="/faroles" element={<Faroles />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
Debajo del arco aparece una cortina de luz ámbar. Fausto la cruza con el guante puesto y ni se entera. Vex, sin pase, termina otra vez frente al mostrador, parpadeando.

#### Imagen
- Un arco de piedra adentro de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), cerrado por una cortina de luz ámbar.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) la cruza con su guante del pase.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian), del otro lado, mira la cortina con sorpresa; Gheco.

### Micro-misión S05-N04-P2 · La Sala de los Sellos

```meta
lugar: La escalera de la Sala de los Sellos
personajes: Vex, Gheco, Herminia, Fausto
criatura: goblin
carta: soloAdmin | primero la sesión (401), después el rol (403) · <Route element={<AuthLayout soloAdmin />}>
recompensa: xp 10, oro 10
```

#### Escena
Fausto sube la escalera «a ver si hace falta barrer». La puerta de bronce lo reconoce, se abre… y adentro no hay nada: una sala vacía, porque el Puerto no le quiso dar la lista.

#### Gheco sugiere
`AuthLayout` recibe una prop, **`soloAdmin`**, que por defecto es `false`. Escrita sola, sin valor, vale `true`:

```tsx
<Route element={<AuthLayout soloAdmin />}>
```

Con la sesión ya revisada, falta mirar el **rol**: qué puede hacer cada uno.

```tsx
if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
```

`&&` es «y», y `!` es «no»: *si hace falta administrar **y** no administra*.

El Puerto ya se estaba cuidando solo: contestó **403** (*no podés*) y no mandó ningún dato. Lo que falta es que la pantalla lo diga, y ni siquiera lo pida.

#### Desafío
Que la Sala de los Sellos sea solo para quien administra.

#### Pasos
1. Tocá **Ejecutar**: Fausto llega a `/usuarios` y ve la página vacía. En los pedidos hay un 403.
2. En `AuthLayout`, después de revisar la sesión, sumá la línea de la sugerencia.
3. Tocá **Ejecutar**: se ve el aviso, y el pedido a `/usuarios` ya no sale.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```
Puerta.tsx
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './Auth';

export function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

#### Ruta
```
/entrar
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
ir /usuarios
```

#### Estado
```
ruta
[role=alert]
pedidos
```

#### Código inicial
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  // acá: si hace falta administrar y no administra, avisá
  return <Outlet />;
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /usuarios
[role=alert]: No estás autorizado para ver esta página.
pedidos: POST /puerto/almacen/entrar → 200
```

#### Solución
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
La puerta de bronce se queda cerrada y le habla, con buenos modales: *No estás autorizado*. Fausto baja barriendo los escalones, muy concentrado. Debajo de la escoba aparece otra huella azul.

#### Imagen
- Una escalera angosta de madera que sube a una puerta de bronce cerrada, con un aviso de luz roja encima.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) barre los escalones haciéndose el distraído; en uno hay una huella de tinta azul.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón), abajo, levanta una ceja; Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S05-N04-P3 · El menú de cada uno

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia, Fausto
carta: El menú según la sesión | {sesion && …} con pase · {sesion?.esAdmin && …} solo quien administra · ocultar no es cuidar
recompensa: xp 10, oro 10
```

#### Escena
El cartel del Almacén ofrece lo mismo a todos: *Inicio, Faroles, Usuarios*. Fausto toca *Usuarios* cada mañana, por las dudas, y cada mañana la puerta le dice que no.

#### Gheco sugiere
Un botón que siempre va a fallar no debería estar. El menú mira la sesión y muestra lo que corresponde, con `&&` (R02-N07: si lo de la izquierda es cierto, dibuja lo de la derecha):

```tsx
{sesion && <Link to="/faroles">Faroles</Link>}
{sesion?.esAdmin && <Link to="/usuarios">Usuarios</Link>}
```

`sesion?.esAdmin` da `undefined` si no hay sesión, y eso cuenta como «no».

Esto es **comodidad**, no seguridad: quien escriba `/usuarios` a mano llega igual. Por eso el guardián y el Puerto siguen en su lugar.

#### Desafío
Mostrá *Usuarios* solo a quien administra.

#### Pasos
1. Tocá **Ejecutar**: entra Fausto, y el menú le ofrece *Usuarios*.
2. En `Marco`, cambiá la condición del enlace a `/usuarios` por `sesion?.esAdmin`.
3. Tocá **Ejecutar**.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```
Puerta.tsx
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './Auth';

export function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

#### Ruta
```
/entrar
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
```

#### Estado
```
nav a
nav button
```

#### Código inicial
```tsx
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion, salir } = useAuth();
  const { pathname } = useLocation();
  return (
    <div>
      <nav>
        <Link to="/">Inicio</Link>
        {sesion && <Link to="/faroles">Faroles</Link>}
        {sesion && <Link to="/usuarios">Usuarios</Link>}
        {!sesion && pathname !== '/entrar' && <Link to="/entrar">Entrar</Link>}
        {sesion && <button onClick={() => salir()}>Salir</button>}
      </nav>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
nav a: Inicio
nav a: Faroles
nav button: Salir
```

#### Solución
```tsx
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion, salir } = useAuth();
  const { pathname } = useLocation();
  return (
    <div>
      <nav>
        <Link to="/">Inicio</Link>
        {sesion && <Link to="/faroles">Faroles</Link>}
        {sesion?.esAdmin && <Link to="/usuarios">Usuarios</Link>}
        {!sesion && pathname !== '/entrar' && <Link to="/entrar">Entrar</Link>}
        {sesion && <button onClick={() => salir()}>Salir</button>}
      </nav>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
El cartel se acomoda: *Inicio, Faroles*. Cuando pasa Herminia, se le suma un renglón de bronce. Fausto lo mira dos veces. —Juraría que ahí decía algo más.

#### Imagen
- La entrada de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), con un cartel de luz de varios renglones; uno, de bronce, se enciende solo cuando ella pasa.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) camina debajo del cartel; Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) lo mira, extrañado.
- Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco se miran, cómplices.

### Micro-misión S05-N04-P4 · Dónde estoy parado

```meta
lugar: El Almacén de los Faroles, el mostrador
personajes: Vex, Gheco, Herminia
criatura: orc
carta: useLocation | const { pathname } = useLocation() · el camino actual: /entrar, /faroles · va adentro de <BrowserRouter>
recompensa: xp 15, monedas 5
```

#### Escena
Delante del mostrador hay un cartel que dice, con una flecha, *Al mostrador*. Los que ya están en el mostrador la siguen, dan la vuelta al edificio y aparecen otra vez en el mismo lugar.

#### Gheco sugiere
En la página de entrar, un enlace que lleve a *Entrar* está de más. Para sacarlo, el menú tiene que saber **en qué página está**. Se lo dice un gancho de React Router:

```tsx
const { pathname } = useLocation();
```

*Location* es «lugar», y **`pathname`** es el camino de la dirección: `/entrar`, `/faroles`. Cada vez que cambia la ruta, la pieza se vuelve a dibujar con el valor nuevo.

Con eso, la condición tiene dos partes: que no haya sesión **y** que no estés ya en `/entrar`:

```tsx
{!sesion && pathname !== '/entrar' && <Link to="/entrar">Entrar</Link>}
```

`!==` es «distinto de».

#### Desafío
Escondé el enlace *Entrar* cuando ya estás en esa página.

#### Pasos
1. Tocá **Ejecutar**: en `/entrar`, el menú todavía ofrece *Entrar*.
2. Al principio de `Marco`, en lugar del comentario, sumá `const { pathname } = useLocation();`.
3. A la condición del enlace, agregale `pathname !== '/entrar'`.
4. Tocá **Ejecutar**.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```
Puerta.tsx
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './Auth';

export function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

#### Ruta
```
/entrar
```

#### Estado
```
ruta
nav a
```

#### Código inicial
```tsx
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion, salir } = useAuth();
  // acá: ¿en qué página estoy?
  return (
    <div>
      <nav>
        <Link to="/">Inicio</Link>
        {sesion && <Link to="/faroles">Faroles</Link>}
        {sesion?.esAdmin && <Link to="/usuarios">Usuarios</Link>}
        {!sesion && <Link to="/entrar">Entrar</Link>}
        {sesion && <button onClick={() => salir()}>Salir</button>}
      </nav>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /entrar
nav a: Inicio
```

#### Solución
```tsx
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion, salir } = useAuth();
  const { pathname } = useLocation();
  return (
    <div>
      <nav>
        <Link to="/">Inicio</Link>
        {sesion && <Link to="/faroles">Faroles</Link>}
        {sesion?.esAdmin && <Link to="/usuarios">Usuarios</Link>}
        {!sesion && pathname !== '/entrar' && <Link to="/entrar">Entrar</Link>}
        {sesion && <button onClick={() => salir()}>Salir</button>}
      </nav>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
La flecha se apaga para quien ya llegó. Un señor que venía dando vueltas desde el mediodía se sienta, por fin, en un banquito.

#### Imagen
- El mostrador de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); una flecha de neón que se apaga.
- Un señor mayor con sombrero y sobretodo cerrado se sienta aliviado en un banquito.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) le alcanza un vaso de agua; Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S05-N04-P5 · Seguí adonde ibas

```meta
lugar: El Almacén de los Faroles
personajes: Vex, Gheco, Herminia
criatura: skeleton
carta: Volver adonde ibas | <Navigate state={{ desde: pathname }} /> lo manda · useLocation().state lo recibe · navigate(state?.desde ?? '/')
recompensa: xp 15, monedas 5
```

#### Escena
Alguien llega corriendo con un papelito: *Faroles, urgente*. El guardián lo manda al mostrador, muestra su clave, entra… y aparece en la puerta de calle. Tiene que empezar de nuevo, y ya se olvidó a qué venía.

#### Gheco sugiere
Cuando el guardián manda a entrar, puede llevar un recado: **de dónde venía**. `<Navigate>` tiene la prop **`state`** («estado») para eso: un dato que viaja con la navegación y no se ve en la dirección.

```tsx
// el guardián lo manda
const { pathname } = useLocation();
<Navigate to="/entrar" state={{ desde: pathname }} replace />

// la puerta lo recibe
const { state } = useLocation();
navigate(state?.desde ?? '/', { replace: true });
```

- Las llaves dobles `{{ }}` son un objeto adentro de las llaves del JSX.
- **`??`** usa lo de la derecha si lo de la izquierda no está: quien entró derecho por la puerta va al inicio.
- Con `replace`, *atrás* no vuelve al formulario.

#### Desafío
Después de entrar, llevá a la persona adonde iba.

#### Pasos
1. Tocá **Ejecutar**: pide `/faroles`, entra, y termina en `/`.
2. En `AuthLayout`, sumale al `<Navigate>` la prop `state={{ desde: pathname }}`.
3. En `Puerta`, cambiá `navigate('/')` por `navigate(state?.desde ?? '/', { replace: true })`.
4. Tocá **Ejecutar**: termina en `/faroles`.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```

#### Ruta
```
/faroles
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
esperar 600
```

#### Estado
```
ruta
li #
```

#### Código inicial
```tsx
import { useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  const { pathname } = useLocation();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
ruta: /faroles
li #: 4
```

#### Solución
```tsx
import { useState } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  const { pathname } = useLocation();
  if (!sesion) return <Navigate to="/entrar" state={{ desde: pathname }} replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate(state?.desde ?? '/', { replace: true });
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
Desde el mostrador, una fila de farolitos se enciende en el piso y lleva derecho a los estantes. El del papelito corre atrás de las luces sin mirar el papel. —¡Faroles! —grita—. ¡Eran faroles!

#### Imagen
- el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); una fila de farolitos encendidos en el piso marca el camino desde el mostrador a los estantes.
- Un mensajero joven con uniforme azul cerrado y gorra corre siguiendo las luces, con un papel en la mano.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco lo ven pasar.

## S05-N05 · Jefe: el Falsario

```meta
tipo: jefe
padre: S05-N04
precio: 10
criatura: dragon
insignia: Sello de Bronce
insignia_descripcion: Desenmascaraste al Falsario: tu app manda el pase en cada pedido, no confunde un 401 con un 403, no le cree a lo que guarda el navegador y, al salir, no deja nada en el cajón.
usa: react.jwt, react.context, react.router, react.datos
```

### Crónica

Las huellas de tinta azul suben por la escalera, cruzan el techo y bajan por detrás de los estantes. Al final, en el rincón donde no llega la luz, hay alguien **doblado como una carta**.

Se despliega. Es altísimo, hecho de hojas de papel carbónico, con un sello torcido por sombrero y ninguna cara. Es **el Falsario**: copia todo lo que toca. Copió pases, copió sellos, y ahora copió **la app**, entera, igualita… salvo por cinco detalles.

—No puede hacer un sello —dice Herminia, muy tranquila, desenganchando el suyo del cinturón—. Nunca pudo. Y ni siquiera es el de verdad: es una copia que dibujó otro Falsario, uno de máscara blanca que anda por los cables de abajo. Solo puede esperar que nadie lo revise.

### Objetivos

- Integrar toda la Senda: el contexto, `fetchAuth`, los guardianes y el cierre de sesión.
- Encontrar y arreglar cada **copia mal hecha** del Falsario.

### Antes de empezar

- Los nodos de la Senda (S05-N01 a S05-N04).

### Explicación

#### Cómo encarar al Falsario
1. **Ejecutá el código como está** y mirá los **pedidos**: el número de cada respuesta ya cuenta la mitad de la historia.
2. **Preguntate quién se quejó:** ¿un 401 (quién sos), un 403 (no podés), o nadie?
3. **Arreglá una sola cosa**, y ejecutá otra vez.

#### Las copias del Falsario
| El Falsario… | La defensa |
|---|---|
| borra una palabra de la cabecera | `Bearer`, un espacio y el pase |
| da vuelta el orden de los `...` | primero `...opciones`, después lo tuyo |
| saca a la gente por cualquier error | salir **solo** con el 401 |
| escribe en `localStorage` que administra | el rol sale de la sesión, y los datos los cuida el servidor |
| deja una copia del pase al salir | `localStorage.removeItem('sesion')` |

### Código de ejemplo

```tsx
import { useState } from 'react';

// Qué quiere decir cada número, en un solo lugar.
function explicar(estado: number) {
  if (estado === 401) return 'No sé quién sos: hay que entrar de nuevo.';
  if (estado === 403) return 'Sé quién sos, y no podés hacer esto.';
  return `Otra cosa: ${estado}`;
}

export default function Numeros() {
  const [texto, setTexto] = useState('Elegí un pedido');

  async function sinPase() {
    const res = await fetch('/puerto/almacen/usuarios');
    setTexto(explicar(res.status));
  }

  return (
    <main>
      <button onClick={sinPase}>Pedir la lista sin pase</button>
      <p role="status">{texto}</p>
    </main>
  );
}
```

### ¿Para qué sirve?

Los cinco trucos son errores de verdad, de los que se cometen apurado antes de una entrega. Saber leerlos en la lista de pedidos te ahorra horas.

### Errores habituales

- **Tocar varias cosas a la vez:** si anda, no sabés cuál era.
- **Mirar solo la pantalla:** los pedidos y sus números dicen más.

### Referencias

- Las de los nodos S05-N01 a S05-N04.

### Micro-misión S05-N05-P1 · La palabra que falta

```meta
lugar: El rincón oscuro del Almacén
personajes: Vex, Gheco, Herminia, Fausto, el Falsario
criatura: goblin
carta: Copia 1 | sin Bearer y su espacio, el servidor no reconoce el pase
recompensa: xp 10, oro 10
```

#### Escena
El Falsario desliza su primera copia. El pase está bien, el sello está bien, y la ranura igual da rojo. Herminia no mira el vidrio: escucha. —Le falta una palabra —dice.

#### Gheco sugiere
Fausto entra (200) y enseguida el Almacén lo saca: el pedido de los faroles da **401**. El pase viaja, pero mal presentado.

La cabecera `Authorization` lleva tres cosas (S05-N03): la palabra **`Bearer`**, **un espacio** y el pase. El servidor busca esa palabra para saber qué clase de credencial es.

#### Desafío
Devolvele a la cabecera la palabra que le borraron.

#### Pasos
1. Tocá **Ejecutar** y mirá los pedidos: el segundo da 401.
2. En `fetchAuth`, cambiá `Authorization: String(token)` por ``Authorization: `Bearer ${token}` ``.
3. Tocá **Ejecutar**: se ven los cuatro faroles.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
```

#### Estado
```
li #
pedidos
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: String(token) },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 4
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Al superarla
—*Portador* —pronuncia Herminia, y la ranura se pone verde. Al Falsario se le desprende una hoja, que cae planeando al piso.

#### Imagen
- Un rincón oscuro de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce); una ranura de bronce pasa de rojo a verde.
- el Falsario (figura alta hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta); una hoja se le desprende y cae planeando.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón), Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco le hacen frente.

### Micro-misión S05-N05-P2 · El orden de las hojas

```meta
lugar: El rincón oscuro del Almacén
personajes: Vex, Gheco, Herminia, Fausto, el Falsario
criatura: orc
carta: Copia 2 | lo que se copia después pisa a lo anterior · { ...opciones, headers: { ...opciones.headers, Authorization } }
recompensa: xp 10, oro 10
```

#### Escena
Ahora la lista aparece. Pero al guardar un cajón de faroles de neblina, el Almacén saca a Fausto a la calle. Mirar, puede; guardar, no. El Falsario baraja sus hojas, divertido.

#### Gheco sugiere
El `GET` anda y el `POST` da 401. ¿Qué tiene el `POST` que no tiene el `GET`? Sus propias **`headers`**.

En un objeto, si un nombre se repite, **gana el último**. El Falsario puso `...opciones` al final, y las `headers` de quien llama pisan a las tuyas enteras, con pase y todo:

```tsx
{ headers: { Authorization: '…' }, ...opciones }                                  // ✗ se pierde el pase
{ ...opciones, headers: { ...opciones.headers, Authorization: '…' } }             // ✓ se juntan
```

#### Desafío
Acomodá `fetchAuth` para que el pase no se pierda al crear.

#### Pasos
1. Tocá **Ejecutar**: el `POST` da 401.
2. En `fetchAuth`, poné `...opciones` primero.
3. En `headers`, copiá `...opciones.headers` antes de `Authorization`.
4. Tocá **Ejecutar**: hay cinco faroles.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
click button "Agregar faroles de neblina"
```

#### Estado
```
li #
pedidos
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      ...opciones,
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
li #: 5
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
pedidos: POST /puerto/almacen/faroles → 201
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Al superarla
Los faroles de neblina suben a su estante. El Falsario ordena y desordena sus hojas, cada vez más nervioso: ya no se acuerda cuál iba primero.

#### Imagen
- el Falsario (figura alta hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta), que baraja nervioso sus propias hojas en el aire.
- Detrás, en el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), quince faroles de vidrio esmerilado suben flotando a su estante.
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco.

### Micro-misión S05-N05-P3 · No es lo mismo

```meta
lugar: El rincón oscuro del Almacén
personajes: Vex, Gheco, Herminia, Fausto, el Falsario
carta: Copia 3 | 401: no sé quién sos, a entrar de nuevo · 403: no podés, seguís adentro con un aviso
recompensa: xp 10, oro 10
```

#### Escena
Fausto, por probar, quiere sacar un farol de la lista. No le corresponde: eso es de Herminia. Está bien que no pueda. Lo que no está bien es despertar en la vereda, con un cartel que dice que su pase venció.

#### Gheco sugiere
El Puerto contestó **403**: *sé quién sos, y no podés*. El pase de Fausto está perfecto. Pero el Falsario cambió la condición de `fetchAuth`, y ahora echa a la gente **por cualquier error**: un 403, un 404, un 422…

Volver a entrar solo arregla el **401**. Los demás errores son de quien hizo el pedido, que ya sabe mostrarlos.

#### Desafío
Que solo el 401 saque a la persona.

#### Pasos
1. Tocá **Ejecutar**: después de *Sacar*, Fausto queda afuera.
2. En `fetchAuth`, cambiá `!res.ok` por `res.status === 401`.
3. Tocá **Ejecutar**: sigue adentro, con el aviso del Puerto.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
click button "Sacar Farol de proa"
```

#### Estado
```
[role=alert]
li #
pedidos
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=alert]: fausto, eso es solo para administradores.
li #: 4
pedidos: POST /puerto/almacen/entrar → 200
pedidos: GET /puerto/almacen/faroles → 200
pedidos: DELETE /puerto/almacen/faroles/2 → 403
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Al superarla
*fausto, eso es solo para administradores.* Fausto devuelve el farol a su lugar. —Con decirme alcanzaba —le dice al Falsario, que ya tiene la mitad de las hojas.

#### Imagen
- Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) devuelve un farol a su estante, con un aviso de luz roja al lado.
- el Falsario (figura alta hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta), ya más bajo y con muchas hojas en el piso.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón), Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) y Gheco, en el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce).

### Micro-misión S05-N05-P4 · El cartelito en el pecho

```meta
lugar: La escalera de la Sala de los Sellos
personajes: Vex, Gheco, Herminia, Fausto, el Falsario
criatura: ogre
carta: Copia 4 | lo que está en localStorage lo escribe cualquiera · el rol sale de la sesión, y los datos los cuida el servidor
recompensa: xp 15, monedas 5
```

#### Escena
El Falsario se pega en el pecho un cartelito: *ADMINISTRA: SÍ*, con su propia letra. Sube la escalera angosta, y la puerta de bronce lee el cartelito y lo deja pasar.

#### Gheco sugiere
El guardián ya no le pregunta a la sesión: lee `localStorage`, donde dice `esAdmin = si`. **Cualquiera** puede escribir ahí: con las herramientas del navegador lleva diez segundos.

El rol tiene que salir de la **sesión**, que armó la respuesta del servidor:

```tsx
if (soloAdmin && !sesion.esAdmin) …
```

Mirá los pedidos del código inicial: aunque el guardián falló, el Puerto contestó **403** y no entregó ni un nombre. Ese es el que de verdad cuida, porque revisa la firma del pase. El guardián de la pantalla tiene que decir la verdad, pero la cerradura es el servidor.

#### Desafío
Que el guardián le crea a la sesión, no al cartelito.

#### Pasos
1. Tocá **Ejecutar**: entra Fausto, va a `/usuarios` y el guardián lo deja pasar.
2. En `AuthLayout`, cambiá `localStorage.getItem('esAdmin') !== 'si'` por `!sesion.esAdmin`.
3. Tocá **Ejecutar**.

#### Archivos
Auth.tsx
```tsx
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}
```
Paginas.tsx
```tsx
import { useEffect, useState } from 'react';
import { useAuth } from './Auth';

type Farol = { id: number; nombre: string; cantidad: number };
type Usuario = { id: number; usuario: string; esAdmin: boolean };

export function Inicio() {
  return <h2>Inicio</h2>;
}

export function Faroles() {
  const { fetchAuth } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>Los faroles</h2>
      <ul>{faroles.map((f) => <li key={f.id}>{f.nombre}: {f.cantidad}</li>)}</ul>
    </section>
  );
}

// Solo para quien administra: el Puerto contesta 403 a los demás.
export function Usuarios() {
  const { fetchAuth } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    fetchAuth('/puerto/almacen/usuarios').then(async (res) => {
      if (res.ok) setUsuarios(await res.json());
    });
  }, [fetchAuth]);

  return (
    <section>
      <h2>La gente del Almacén</h2>
      <ul>{usuarios.map((u) => <li key={u.id}>{u.usuario}{u.esAdmin ? ' (administra)' : ''}</li>)}</ul>
    </section>
  );
}
```
Puerta.tsx
```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './Auth';

export function Puerta() {
  const { entrar, aviso } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function enviar(datos: FormData) {
    const problema = await entrar(String(datos.get('usuario')), String(datos.get('clave')));
    if (problema) return setError(problema);
    navigate('/');
  }

  return (
    <form action={enviar}>
      <h2>Entrar</h2>
      {aviso && <p>{aviso}</p>}
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="usuario" />
      <label htmlFor="clave">Clave</label>
      <input id="clave" name="clave" type="password" />
      <button>Entrar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

#### Ruta
```
/entrar
```

#### Almacenamiento
```
local esAdmin = si
```

#### Eventos
```
escribir #usuario fausto
escribir #clave mecha
click button "Entrar"
esperar 600
ir /usuarios
```

#### Estado
```
[role=alert]
pedidos
```

#### Código inicial
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && localStorage.getItem('esAdmin') !== 'si') return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
[role=alert]: No estás autorizado para ver esta página.
pedidos: POST /puerto/almacen/entrar → 200
```

#### Solución
```tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './Auth';
import { Faroles, Inicio, Usuarios } from './Paginas';
import { Puerta } from './Puerta';

function AuthLayout({ soloAdmin = false }: { soloAdmin?: boolean }) {
  const { sesion } = useAuth();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (soloAdmin && !sesion.esAdmin) return <p role="alert">No estás autorizado para ver esta página.</p>;
  return <Outlet />;
}

function Marco() {
  const { sesion } = useAuth();
  return (
    <div>
      <header>{sesion ? `Adentro: ${sesion.usuario}` : 'Nadie adentro'}</header>
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Marco />}>
            <Route index element={<Inicio />} />
            <Route path="entrar" element={<Puerta />} />
            <Route element={<AuthLayout />}>
              <Route path="faroles" element={<Faroles />} />
            </Route>
            <Route element={<AuthLayout soloAdmin />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

#### Al superarla
La puerta de bronce lee el cartelito otra vez, y ahora se ríe: un ruido de bisagras. El cartel se despega solo. Abajo no hay nada escrito: el Falsario, sin copiar a nadie, es una hoja en blanco.

#### Imagen
- Una puerta de bronce al final de una escalera angosta, cerrada, con un aviso de luz roja.
- el Falsario (figura alta hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta), flaco, con pocas hojas; un cartelito se le despega del pecho.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) y Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian) suben la escalera; Gheco.

### Micro-misión S05-N05-P5 · La copia en el cajón

```meta
lugar: El rincón oscuro del Almacén
personajes: Vex, Gheco, Herminia, Fausto, el Falsario
criatura: dragon
carta: Copia 5 | salir limpia los dos lados: el estado y localStorage · si queda la copia, al recargar entra solo
recompensa: xp 50, oro 50, monedas 1
```

#### Escena
Es de noche. Fausto toca *Salir* y apaga las luces. El Falsario, ya finito como un sobre, espera junto al cajón. Sopla una ráfaga, los faroles parpadean, y el cartel dice, otra vez, *Adentro: fausto*. Pero Fausto está en la vereda.

#### Gheco sugiere
`salir` borra la sesión del estado, y por un rato parece que alcanza. Pero en `localStorage` quedó la copia, y al recargar, la app la lee y **vuelve a entrar sola** (S05-N02). En una compu compartida, el que se sienta después es Fausto.

Si se guarda en dos lados, se borra de los dos:

```tsx
localStorage.removeItem('sesion');
setSesion(null);
```

#### Desafío
Que al salir no quede nada en el cajón.

#### Pasos
1. Tocá **Ejecutar**: sale, recarga… y está adentro otra vez.
2. En `salir`, en lugar del comentario, borrá `sesion` de `localStorage`.
3. Tocá **Ejecutar**: después de recargar, sigue en el mostrador.

#### Eventos
```
click button "Entrar como Fausto"
esperar 1000
click button "Salir"
click button "Recargar"
```

#### Estado
```
h2
local sesion
```

#### Código inicial
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    // acá: que no quede la copia
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Salida esperada
```
── Estado ──
h2: El mostrador
local sesion: (no hay)
```

#### Solución
```tsx
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Sesion = { token: string; usuario: string; esAdmin: boolean };
type Auth = {
  sesion: Sesion | null;
  aviso: string;
  entrar: (usuario: string, clave: string) => Promise<string | null>;
  salir: (aviso?: string) => void;
  fetchAuth: (url: string, opciones?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const valor = useContext(AuthContext);
  if (valor === null) throw new Error('useAuth va adentro de <AuthProvider>');
  return valor;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const guardada = localStorage.getItem('sesion');
    return guardada ? JSON.parse(guardada) : null;
  });
  const [aviso, setAviso] = useState('');
  const token = sesion?.token;

  // Devuelve null si entró, o el error para mostrar.
  async function entrar(usuario: string, clave: string) {
    const res = await fetch('/puerto/almacen/entrar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, clave }),
    });
    const respuesta = await res.json();
    if (!res.ok) return respuesta.error;
    localStorage.setItem('sesion', JSON.stringify(respuesta));
    setSesion(respuesta);
    setAviso('');
    return null;
  }

  const salir = useCallback((motivo = '') => {
    localStorage.removeItem('sesion');
    setSesion(null);
    setAviso(motivo);
  }, []);

  const fetchAuth = useCallback(async (url: string, opciones: RequestInit = {}) => {
    const res = await fetch(url, {
      ...opciones,
      headers: { ...opciones.headers, Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) salir('Tu pase venció: volvé a entrar.');
    return res;
  }, [token, salir]);

  return <AuthContext value={{ sesion, aviso, entrar, salir, fetchAuth }}>{children}</AuthContext>;
}

type Farol = { id: number; nombre: string; cantidad: number };

function Faroles() {
  const { fetchAuth, salir } = useAuth();
  const [faroles, setFaroles] = useState<Farol[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuth('/puerto/almacen/faroles').then(async (res) => {
      if (res.ok) setFaroles(await res.json());
    });
  }, [fetchAuth]);

  async function agregar() {
    const res = await fetchAuth('/puerto/almacen/faroles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: 'Farol de neblina', cantidad: 15 }),
    });
    const respuesta = await res.json();
    if (!res.ok) return setError(respuesta.error);
    setFaroles((fs) => [...fs, respuesta]);
  }

  async function sacar(id: number) {
    const res = await fetchAuth(`/puerto/almacen/faroles/${id}`, { method: 'DELETE' });
    if (!res.ok) return setError((await res.json()).error);
    setFaroles((fs) => fs.filter((f) => f.id !== id));
  }

  return (
    <section>
      {error && <p role="alert">{error}</p>}
      <ul>
        {faroles.map((f) => (
          <li key={f.id}>
            {f.nombre}: {f.cantidad} <button onClick={() => sacar(f.id)}>Sacar {f.nombre}</button>
          </li>
        ))}
      </ul>
      <button onClick={agregar}>Agregar faroles de neblina</button>
      <button onClick={() => salir()}>Salir</button>
    </section>
  );
}

function Almacen() {
  const { sesion, aviso, entrar } = useAuth();
  if (sesion) return <Faroles />;
  return (
    <section>
      <h2>El mostrador</h2>
      {aviso && <p role="alert">{aviso}</p>}
      <button onClick={() => entrar('fausto', 'mecha')}>Entrar como Fausto</button>
    </section>
  );
}

export default function App() {
  const [vuelta, setVuelta] = useState(0);

  // Cambiar la key hace lo mismo que F5.
  return (
    <AuthProvider key={vuelta}>
      <Almacen />
      <button onClick={() => setVuelta((v) => v + 1)}>Recargar</button>
    </AuthProvider>
  );
}
```

#### Al superarla
El cajón está vacío. El Falsario lo da vuelta, lo sacude, mira adentro. Nada que copiar.

Se sienta en el piso, del tamaño de un cuaderno. Herminia se agacha. —Tenés buena mano —le dice, y le alcanza una lámina de vidrio en blanco—. ¿Nunca se te ocurrió hacer algo tuyo? El papel tiembla. Con un dedo manchado de azul, muy despacio, el Falsario dibuja un farol. Está torcido. No se parece a ninguno.

Herminia lo cuelga en la entrada, y a Vex le pone en la palma un **sello de bronce**. —Este no se copia —dice—. Se gana.

#### Imagen
- La entrada de el Almacén de los Faroles (un galpón alto de vidrio ámbar, con estantes hasta el techo llenos de faroles encendidos, escaleras con ruedas y un mostrador de bronce), de noche, con un farol torcido y hermoso recién colgado, encendido en azul.
- el Falsario (figura alta hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta), ahora chiquito como un cuaderno, sentado en el piso con una lámina de vidrio y un dedo manchado de azul.
- Herminia (mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó, un manojo de sellos de bronce en el cinturón) le pone un sello de bronce en la mano a Vex (androide de vitral con todas las líneas de neón encendidas, capa larga de neón y un hueco oscuro en el pecho, chaqueta obsidiana con ribetes cian); Fausto (aprendiz de unos 17 años, gorra verde, mameluco gris cerrado, un farolito prendido colgado del cinturón) y Gheco sonríen.
