# RAMA R10 · Pong para dos compus: la red

```meta
tipo: tronco
posicion: 10
```

## R10-N01 · La puerta y el timbre: servidor y cliente

```meta
tipo: tema
criatura: bucle_eterno
padre: R09-N06
precio: 10
temas: juegos.red
usa: conc.hilos, prog.cadenas, juegos.bucle
```

### Crónica

{mentor} lleva el cajón «la red» hasta la Cancha de las Paletas, donde empezó todo. En el fondo, detrás de la máquina
del Campeón Invicto, hay otras dos que Kira nunca había visto: gemelas, una en cada punta del salón, unidas por un
cable que corre por debajo del piso. —El Vidriero las armó para jugar de a dos —dice—, cada uno en su máquina. Y el
candado del cajón tiene dos cerraduras: hay que girarlas a la vez, una de cada lado.

Kira prende la máquina de la izquierda. La pantalla dice «esperando…» y no pasa nada, mientras el aro del **Bucle
Eterno** asoma por el cable, a ver si alguien se queda esperando para siempre.

### Objetivos

Abrir un **servidor** que escucha en un **puerto**, conectarse a él como **cliente**, mandar un mensaje y leerlo del
otro lado, y contestar.

### Antes de empezar

De R09: los hilos (N05), que acá hacen de la otra compu. De R01: escribir textos con `SDL_RenderDebugText` (N07).

### Explicación

#### Dos programas que se hablan
Un juego en red son **dos programas**, cada uno en su compu, que se mandan mensajes. Uno **abre la puerta** y espera:
es el **servidor** (en el juego le decimos **anfitrión**). El otro **toca el timbre**: es el **cliente** (el
**visitante**, o el **invitado**). Cuando el anfitrión abre, quedan **conectados**, como en una llamada de teléfono:
lo que uno manda, el otro lo recibe, en orden y sin que se pierda nada. Esa forma de conectarse se llama **TCP**.

#### La dirección y el puerto
Para tocar el timbre hacen falta dos cosas: **la dirección** de la otra compu (su número en la red, como
`192.168.1.5`) y **el puerto**, un número de puerta dentro de esa compu (el nuestro es el `9010`). Una compu tiene
muchas puertas: el anfitrión abre una y el visitante golpea en esa misma. `127.0.0.1` es una dirección especial: quiere
decir «esta misma compu».

#### El anfitrión
- `NET_Init()` prende la red (y `NET_Quit()` la apaga al final).
- `NET_CreateServer(NULL, PUERTO, 0)` abre la puerta: un servidor que escucha en ese puerto.
- `NET_AcceptClient(servidor, &cliente)` se fija si alguien tocó el timbre. **No espera**: si no hay nadie, deja
  `cliente` en `NULL` y el juego sigue. Por eso se llama en cada vuelta del bucle, hasta que entra alguien.

#### El visitante
- `NET_ResolveHostname("127.0.0.1")` arma la dirección y `NET_WaitUntilResolved` espera a que esté lista.
- `NET_CreateClient(direccion, PUERTO, 0)` toca el timbre y `NET_WaitUntilConnected` espera a que le abran (con un
  máximo de 3000 milisegundos).
- `NET_UnrefAddress` suelta la dirección cuando ya no hace falta.

#### Mandar y leer
Por la conexión viajan **bytes**: las letras de un texto, una por una.
- `NET_WriteToStreamSocket(conexion, texto, largo)` manda `largo` letras.
- `NET_ReadFromStreamSocket(conexion, lugar, espacio)` copia en `lugar` lo que llegó, hasta `espacio` letras, y
  devuelve cuántas copió: **0** si todavía no llegó nada (no espera), y **-1** si el otro se fue. Lo que llega se
  pega al final de lo que ya había (`recibido + largo`), y después se pone el `'\0'` que cierra el texto.

#### ¿Y la otra compu?
En la página, «la otra compu» es un **hilo** (R09-N05) que corre al lado del juego y se conecta a `127.0.0.1`, como
si fuera otro programa. Con el botón **Otra ventana** se abre una segunda copia del juego, y las dos se conectan de
verdad entre ellas (lo hacemos en R10-N04). En la página, la red es **de mentira**: los mensajes no salen a internet,
pasan de un programa a otro dentro de la página. Al bajarlo, es red de verdad.

#### En tu compu
- **Windows:** en **UCRT64**, `pacman -S mingw-w64-ucrt-x86_64-sdl3-net`, y sumá `sdl3-net` al `pkg-config`.
- **Linux:** Ubuntu todavía no la trae como paquete: se baja de `github.com/libsdl-org/SDL_net` y se compila con
  `cmake -S . -B build && cmake --build build && sudo cmake --install build`. Si bajás el juego desde la plataforma,
  el paquete ya la trae.
- La primera vez que abrís un servidor, **Windows** pregunta por el **firewall**: aceptá en «redes privadas». En
  **Linux** no pregunta nada.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */
    bool contesto = false;              /* ¿ya le contestamos? */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        if (cliente != NULL) {
            int largo = (int)SDL_strlen(recibido);
            int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
            if (n > 0) {
                recibido[largo + n] = '\0';
            }
        }
        if (cliente != NULL && recibido[0] != '\0' && !contesto) {
            const char *hola = "BIENVENIDO A LA CANCHA";
            NET_WriteToStreamSocket(cliente, hola, (int)SDL_strlen(hola));
            contesto = true;
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Todo lo que se juega con otro desde lejos (un partido en línea, un chat, un juego por turnos con un amigo) arranca
igual: uno abre una puerta en un puerto y el otro toca el timbre. Con eso, el Pong de R02 se juega en dos compus.

### Errores habituales

**Bucle Eterno: esperar al visitante con un `while` que no lee los eventos.** La ventana no responde mientras
espera. `NET_AcceptClient` no espera: se llama en cada vuelta del bucle, y el juego sigue dibujando.

**Puertos distintos.** Si el anfitrión abre el 9010 y el visitante golpea en el 9009, nadie atiende. Por eso el
número va en un `#define`, el mismo para los dos.

**Creer que 0 es «se fue».** `NET_ReadFromStreamSocket` devuelve 0 cuando todavía no llegó nada; recién -1 es que la
conexión se cortó.

**Olvidarse del `'\0'`.** Lo que llega son letras sueltas, sin el cierre del texto. Si no se agrega, al mostrarlo
aparece basura al final.

### Micro-misión R10-N01-P1 · Abrir la puerta

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Servidor | NET_CreateServer(NULL, PUERTO, 0) abre la puerta · NET_AcceptClient(servidor, &cliente) en cada vuelta: si nadie tocó, cliente sigue en NULL
recompensa: xp 10, oro 10
```

#### Escena
La máquina de la izquierda dice «la puerta está cerrada». —Antes de esperar a alguien —dice {mentor}—, hay que
abrir la puerta. Y después, mirar de vez en cuando si tocaron el timbre, sin quedarse parado.

#### Gheco sugiere
Son dos partes. Arriba del bucle, abrir la puerta:
```c
NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
```
Reemplaza a `NET_Server *servidor = NULL;`. El `NULL` del principio quiere decir «en todas las direcciones de
esta compu». Y adentro del bucle, en cada vuelta, fijarse si alguien tocó:
```c
if (servidor != NULL && cliente == NULL) {
    NET_AcceptClient(servidor, &cliente);
}
```
Lleva `&cliente` porque la función escribe en esa variable: si entró alguien, ahí queda su conexión. El robot
va a mirar la pantalla a los 30 cuadros.

La red viene de **SDL3_net** (`NET_` adelante): `NET_Init` la prende y `NET_Quit` la apaga. Cada conexión es un `NET_StreamSocket`; `NET_ReadFromStreamSocket` lee lo que llegó y `NET_DestroyStreamSocket` corta.

#### Desafío
Abrí un servidor en el PUERTO y, en cada vuelta del bucle, fijate si alguien tocó el timbre.

#### Pasos
1. Buscá `/* acá: abrir la puerta: un servidor que escucha en el PUERTO */` y reemplazá el renglón de abajo por el `NET_CreateServer`.
2. Buscá `/* acá: si todavía no entró nadie, fijarse si alguien tocó el timbre */` y escribí el `if` con el `NET_AcceptClient`.
3. Tocá **Jugar**: la compu 1 tiene que decir «ESPERANDO EN EL PUERTO 9010». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_StreamSocket *conexion = NULL;
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* acá: abrir la puerta: un servidor que escucha en el PUERTO */
    NET_Server *servidor = NULL;
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        /* acá: si todavía no entró nadie, fijarse si alguien tocó el timbre */

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 1: EL ANFITRION | ESPERANDO EN EL PUERTO 9010 | COMPU 2: EL VISITANTE
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_StreamSocket *conexion = NULL;
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«ESPERANDO EN EL PUERTO 9010». La pantalla sigue viva mientras espera: el cartel no se congela. El Bucle Eterno
mira, decepcionado, y se enrosca en el cable a esperar otra oportunidad.

#### Imagen
- Una máquina de arcade gemela a la izquierda del salón, con la pantalla encendida y un cartelito de espera.
- Una puerta pequeña de vitral que se abre en el costado de la máquina, con luz que sale de adentro.
- Kira mira la pantalla; un aro de luz con ojitos se enrosca en un cable en el piso, decepcionado.

### Micro-misión R10-N01-P2 · Tocar el timbre

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Cliente | NET_ResolveHostname("127.0.0.1") + NET_WaitUntilResolved · NET_CreateClient(direccion, PUERTO, 0) + NET_WaitUntilConnected
recompensa: xp 10, monedas 4
```

#### Escena
Del otro lado del salón, Arcadia prende la máquina gemela. —Yo soy el visitante —dice—. ¿Cómo encuentro tu
puerta?
—Con la dirección de mi máquina y el número de la puerta —contesta Kira.

#### Gheco sugiere
Esto va en el hilo del visitante, en lugar de `NET_StreamSocket *conexion = NULL;`:
```c
NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
NET_WaitUntilResolved(direccion, 3000);
NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
NET_UnrefAddress(direccion);
NET_WaitUntilConnected(conexion, 3000);
```
Primero se arma la dirección (`127.0.0.1` es esta misma compu: acá, la otra máquina es un hilo) y se espera a
que esté lista. Después se toca el timbre en el `PUERTO` y se espera a que abran, hasta 3 segundos. El visitante
puede esperar sin problema: está en su hilo, el juego sigue. El robot va a mirar a los 30 cuadros.

`NET_Address` es la dirección de la otra compu; `NET_UnrefAddress` la suelta cuando ya no hace falta.

`NET_ResolveHostname` convierte un nombre o un número de compu en una dirección, y los `NET_WaitUntil…` esperan a que esté lista o a que la otra compu atienda.

#### Desafío
Hacé que el visitante busque la dirección y se conecte al PUERTO del anfitrión.

#### Pasos
1. Buscá `/* acá: buscar la dirección de la otra compu y tocarle el timbre en el PUERTO */`, en la función `visitante`.
2. Borrá el renglón de abajo y escribí los cinco renglones de la sugerencia.
3. Tocá **Jugar**: la compu 1 tiene que decir «ENTRO ALGUIEN». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    /* acá: buscar la dirección de la otra compu y tocarle el timbre en el PUERTO */
    NET_StreamSocket *conexion = NULL;
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 1: EL ANFITRION | ENTRO ALGUIEN | COMPU 2: EL VISITANTE
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«ENTRO ALGUIEN», en verde. Del otro lado del salón, la máquina de Arcadia hace un tilín. Gheco corre por el
cable de una punta a la otra, contento: ¡las dos máquinas se encontraron!

#### Imagen
- Dos máquinas de arcade gemelas en las dos puntas de un salón, unidas por un cable que brilla por el piso.
- Arcadia apoya la mano en la máquina de la derecha, con una sonrisa.
- Gheco corre por arriba del cable que brilla, de una máquina a la otra.

### Micro-misión R10-N01-P3 · Leer lo que llegó

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Leer | n = NET_ReadFromStreamSocket(cliente, recibido + largo, espacio) · n > 0: recibido[largo + n] = '\0' · 0: nada todavía · -1: se fue
recompensa: xp 10, monedas 4
```

#### Escena
Arcadia escribe un saludo y lo manda. En la máquina de Kira, nada. —Llegó —dice {mentor}—, pero nadie lo leyó.
Hay que mirar el buzón.

#### Gheco sugiere
En cada vuelta, si ya hay alguien, se lee lo que llegó y se pega al final de `recibido`:
```c
if (cliente != NULL) {
    int largo = (int)SDL_strlen(recibido);
    int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
    if (n > 0) {
        recibido[largo + n] = '\0';
    }
}
```
- `recibido + largo` es «a partir de donde termina lo que ya había».
- El espacio que queda es el tamaño menos lo usado, menos uno para el `'\0'`.
- `n` dice cuántas letras llegaron; si es 0, no llegó nada todavía (no espera).
El visitante habla al segundo. El robot va a mirar a los 120 cuadros.

#### Desafío
Leé lo que mandó el visitante y pegalo al final de «recibido», con su cierre.

#### Pasos
1. Buscá `/* acá: leer lo que mandó el visitante, al final de «recibido» */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: al segundo, la compu 1 tiene que mostrar el saludo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        /* acá: leer lo que mandó el visitante, al final de «recibido» */

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 120
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 1: EL ANFITRION | ENTRO ALGUIEN | LLEGO: | HOLA, SOY EL VISITANTE | COMPU 2: EL VISITANTE
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        if (cliente != NULL) {
            int largo = (int)SDL_strlen(recibido);
            int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
            if (n > 0) {
                recibido[largo + n] = '\0';
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«LLEGO: HOLA, SOY EL VISITANTE». Kira lo lee en voz alta y del otro lado del salón Arcadia levanta el pulgar.

#### Imagen
- La pantalla de la máquina de la izquierda con un mensaje en letras amarillas que acaba de llegar.
- Kira lee la pantalla en voz alta, sorprendida; al fondo, lejos, Arcadia levanta el pulgar.
- Gheco saca un sobrecito de luz de una ranura de la máquina, como de un buzón.

### Micro-misión R10-N01-P4 · Contestar

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Escribir | NET_WriteToStreamSocket(cliente, texto, (int)SDL_strlen(texto)) · una sola vez: contesto = true
recompensa: xp 10, monedas 4
```

#### Escena
—Si alguien te saluda —dice {mentor}—, se contesta. Una vez: no hace falta saludar sesenta veces por segundo.

#### Gheco sugiere
Cuando ya llegó el saludo y todavía no contestaste, se manda la respuesta y se anota que ya está:
```c
if (cliente != NULL && recibido[0] != '\0' && !contesto) {
    const char *hola = "BIENVENIDO A LA CANCHA";
    NET_WriteToStreamSocket(cliente, hola, (int)SDL_strlen(hola));
    contesto = true;
}
```
`SDL_strlen` cuenta las letras del texto. El visitante ya lee lo que le llega y lo muestra a la derecha. El robot
va a mirar a los 150 cuadros.

#### Desafío
Cuando llegó el saludo, contestale al visitante una sola vez.

#### Pasos
1. Buscá `/* acá: cuando llegó el saludo, contestarle (una sola vez) */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: la compu 2 tiene que mostrar lo que escuchó. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */
    bool contesto = false;              /* ¿ya le contestamos? */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        if (cliente != NULL) {
            int largo = (int)SDL_strlen(recibido);
            int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
            if (n > 0) {
                recibido[largo + n] = '\0';
            }
        }
        /* acá: cuando llegó el saludo, contestarle (una sola vez) */

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 150
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 1: EL ANFITRION | ENTRO ALGUIEN | LLEGO: | HOLA, SOY EL VISITANTE | COMPU 2: EL VISITANTE | ESCUCHO: | BIENVENIDO A LA CANCHA
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    if (conexion == NULL) {
        return 1;                /* sin conexión no hay nada que hacer */
    }
    SDL_Delay(1000);             /* espera un segundo antes de hablar */
    const char *saludo = "HOLA, SOY EL VISITANTE";
    NET_WriteToStreamSocket(conexion, saludo, (int)SDL_strlen(saludo));
    for (int vueltas = 0; vueltas < 300; vueltas++) {   /* escucha un rato, unos 5 segundos */
        int largo = (int)SDL_strlen(respuesta);
        int n = NET_ReadFromStreamSocket(conexion, respuesta + largo, (int)sizeof(respuesta) - 1 - largo);
        if (n > 0) {
            respuesta[largo + n] = '\0';
        }
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();                  /* prender la red */

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La puerta y el timbre", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */
    bool contesto = false;              /* ¿ya le contestamos? */

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        if (cliente != NULL) {
            int largo = (int)SDL_strlen(recibido);
            int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
            if (n > 0) {
                recibido[largo + n] = '\0';
            }
        }
        if (cliente != NULL && recibido[0] != '\0' && !contesto) {
            const char *hola = "BIENVENIDO A LA CANCHA";
            NET_WriteToStreamSocket(cliente, hola, (int)SDL_strlen(hola));
            contesto = true;
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 318, 0, 4, 480 };            /* el cable que une las dos compus */
        SDL_RenderFillRect(lapiz, &cable);

        /* La compu 1, a la izquierda: el anfitrión, que abre la puerta */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 20, "COMPU 1: EL ANFITRION");
        if (servidor == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "LA PUERTA ESTA CERRADA");
        } else if (cliente == NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugTextFormat(lapiz, 20, 60, "ESPERANDO EN EL PUERTO %d", PUERTO);
        } else {
            SDL_SetRenderDrawColor(lapiz, 120, 255, 140, 255);
            SDL_RenderDebugText(lapiz, 20, 60, "ENTRO ALGUIEN");
        }
        if (recibido[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 20, 100, "LLEGO:");
            SDL_RenderDebugText(lapiz, 20, 116, recibido);
        }

        /* La compu 2, a la derecha: el visitante, que toca el timbre */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 340, 20, "COMPU 2: EL VISITANTE");
        if (respuesta[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 340, 100, "ESCUCHO:");
            SDL_RenderDebugText(lapiz, 340, 116, respuesta);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);          /* nunca salir con un hilo andando */
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
    }
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«ESCUCHO: BIENVENIDO A LA CANCHA». Las dos máquinas hablaron, una con la otra, por el cable. Una de las dos
cerraduras del candado hace clic. —Falta la otra —dice {mentor}—. Pero ya se hablan.

#### Imagen
- Dos pantallas de arcade gemelas, cada una con un mensaje en letras amarillas, unidas por un cable que brilla.
- Un candado antiguo de dos cerraduras: una de las dos se abre con un clic y una chispa.
- Kira y Arcadia se saludan con la mano desde las dos puntas del salón; Gheco aplaude en el medio.

## R10-N02 · El buzón: los mensajes llegan en pedazos

```meta
tipo: tema
criatura: glitch
padre: R10-N01
precio: 10
temas: juegos.red
usa: prog.cadenas, mem.punteros, col.registros
```

### Crónica

Arcadia manda un mensaje largo desde su máquina y en la de Kira aparece cualquier cosa: medio saludo, después un
número suelto, después dos frases pegadas. Un **Glitch** salta de letra en letra, contento con el desorden. —Por el
cable no viajan mensajes —dice {mentor}—: viajan letras, una atrás de otra, como un río. A veces llegan de a poco y a
veces se amontonan. Hace falta un buzón, y una regla para saber dónde termina cada mensaje.

### Objetivos

Guardar lo que llega en un **buzón** que dura entre una vuelta y la otra, sacar de ahí **líneas enteras** (hasta el
`'\n'`), leer los números de una línea con `SDL_sscanf` y darse cuenta cuando el otro **se fue**.

### Antes de empezar

El nodo anterior. De C: los textos como arreglos de letras con su `'\0'`, y las estructuras con `typedef struct`.

### Explicación

#### Un río de letras
TCP garantiza que las letras llegan **todas y en orden**, pero no **de a cuántas**. Si el visitante manda
«HOLA, SOY EL VISITANTE» de una vez, puede llegar en dos lecturas («HOLA, SOY» y « EL VISITANTE»), y dos mensajes
seguidos pueden llegar pegados en una sola. Un `NET_ReadFromStreamSocket` **no es** un mensaje: es lo que había hasta
ese momento. En la pantalla, arriba, se ven los pedazos tal como salieron.

#### Una regla: cada mensaje termina en `'\n'`
Para saber dónde termina un mensaje, los dos programas se ponen de acuerdo: **cada mensaje es una línea**, y termina en
el salto de renglón `'\n'`. A ese acuerdo se le dice **protocolo**.

#### El buzón
Lo que llega se guarda en un **buzón**: un arreglo de letras y cuántas hay (`Buzon`). Cada lectura se pega al final
(`buzon.datos + buzon.largo`). Se declara **antes del bucle**: si se declarara adentro, se vaciaría en cada vuelta y el
pedazo que quedó esperando su final se perdería.

#### Sacar una línea
`sacarLinea` busca el primer `'\n'` en el buzón. Si no está, la línea todavía no llegó entera: no saca nada y espera.
Si está, copia todo lo de antes en `linea` (con `SDL_memcpy`), la cierra con `'\0'` y corre lo que sobra al principio
del buzón (con `SDL_memmove`, que copia aunque el origen y el destino se pisen). Se llama con un `while`: si llegaron
tres líneas juntas, salen las tres.

#### Leer números de una línea
`SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul)` es como `scanf`, pero lee de un texto: si la línea dice
`COLOR 255 60 160`, deja los tres números en las variables y devuelve **3** (cuántos leyó). Si la línea dice otra
cosa, devuelve menos, y no se usa.

#### Cuando el otro se va
Si el visitante cierra la conexión, `NET_ReadFromStreamSocket` devuelve **-1**. Ahí se cierra la conexión de este lado
con `NET_DestroyStreamSocket` y se deja `cliente` en `NULL`: en un juego, es «el otro se fue».

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
            if (n < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
                seFue = true;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            int rojo, verde, azul;
            if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                color[0] = rojo;
                color[1] = verde;
                color[2] = azul;
            }
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Todos los programas que hablan por la red tienen un buzón y un protocolo: los juegos en línea, los chats, las páginas
web (que mandan sus encabezados de a líneas, igual que acá). En el próximo nodo, el Pong se manda su partido de a líneas.

### Errores habituales

**Glitch: creer que una lectura es un mensaje.** A veces anda (en la misma compu, los mensajes chicos suelen llegar
enteros) y de golpe falla: una línea cortada a la mitad, un `sscanf` que no lee nada. Siempre buzón y `'\n'`.

**El buzón adentro del bucle.** Se vacía en cada vuelta y se pierde el pedazo que esperaba su final.

**Un `if` en vez de un `while` para sacar líneas.** Si llegan tres juntas, sale una por vuelta y el juego se va
atrasando.

**No mirar el -1.** El juego sigue esperando a alguien que ya se fue.

### Micro-misión R10-N02-P1 · Llenar el buzón

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Buzón | n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, sizeof(buzon.datos) - buzon.largo) · n > 0: buzon.largo += n
recompensa: xp 10, oro 10
```

#### Escena
Los pedazos del visitante llegan y se pierden: nadie los guarda. {mentor} pone una caja de madera debajo de la
punta del cable. —Primero, que no se pierda nada. Todo lo que llegue, a la caja.

#### Gheco sugiere
Si hay alguien conectado, se lee y se guarda **al final** de lo que ya hay en el buzón:
```c
int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
if (n > 0) {
    buzon.largo += n;
}
```
- `buzon.datos + buzon.largo`: a partir de la primera letra libre.
- El espacio libre es el tamaño del arreglo menos lo usado.
- `buzon.largo += n` anota cuántas letras hay ahora.
Abajo se ve cuántas letras hay en el buzón. El robot va a esperar a que el visitante mande todo.

`NET_SUCCESS` es la respuesta de «salió bien». `SDL_strlcpy(destino, origen, tamaño)` copia un texto sin pasarse del tamaño.

#### Desafío
Leé lo que llega y guardalo al final del buzón.

#### Pasos
1. Buscá `/* acá: leer lo que llegó y guardarlo al final del buzón */`.
2. Debajo, escribí la lectura y el `if` de la sugerencia.
3. Tocá **Jugar**: «EN EL BUZON» tiene que ir subiendo con cada pedazo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    (void)buzon;
    (void)linea;
    (void)espacio;
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            /* acá: leer lo que llegó y guardarlo al final del buzón */
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 200
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 2: EL VISITANTE MANDA | "HOLA, SOY" | " EL VISITANTE\nCOLOR 255 6" | "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n" | "CHAU\n" | COMPU 1: EL ANFITRION LEE | EN EL BUZON: 78 LETRAS
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    (void)buzon;
    (void)linea;
    (void)espacio;
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«EN EL BUZON: 78 LETRAS». No se perdió ni una. Pero adentro de la caja está todo mezclado, y el Glitch se
zambulle, feliz, en el montón de letras.

#### Imagen
- Una caja de madera debajo de la punta de un cable que brilla, llenándose de letras de luz que caen.
- Un bicho pixelado y chispeante se zambulle en el montón de letras, feliz.
- Kira mira la caja con los brazos cruzados; Arcadia sonríe al lado.

### Micro-misión R10-N02-P2 · Sacar líneas enteras

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Línea | buscar el '\n' · memcpy la línea y '\0' · memmove lo que sobra al principio · largo -= i + 1 · si no hay '\n', esperar
recompensa: xp 10, monedas 4
```

#### Escena
—La regla es sencilla —dice {mentor}—: un mensaje termina donde termina el renglón. Lo que no tiene su final
todavía, se queda en la caja esperando.

#### Gheco sugiere
En `sacarLinea`, se busca el primer `'\n'`. Si aparece en la posición `i`:
```c
for (int i = 0; i < buzon->largo; i++) {
    if (buzon->datos[i] == '\n') {
        int largo = SDL_min(i, espacio - 1);
        SDL_memcpy(linea, buzon->datos, largo);
        linea[largo] = '\0';
        SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
        buzon->largo -= i + 1;
        return true;
    }
}
```
- Las `i` letras de antes del `'\n'` son la línea; `SDL_min` cuida que entre en `linea`.
- `SDL_memmove` corre lo que viene después del `'\n'` al principio del buzón.
- Se descuentan las letras que salieron, contando el `'\n'`.
Va en lugar de los tres `(void)`. Como `buzon` es un puntero, se usa `->`. El robot va a esperar a que llegue
todo.

`SDL_memcpy(destino, origen, n)` copia `n` bytes de un lugar de la memoria a otro.

#### Desafío
Completá sacarLinea: si hay un salto de renglón, sacá la línea entera y dejá lo que sobra para después.

#### Pasos
1. Buscá `/* acá: buscar el '\n'; si está, copiar la línea, cerrarla y correr lo que sobra al principio */`.
2. Borrá los tres renglones con `(void)` y escribí el `for` de la sugerencia.
3. Tocá **Jugar**: abajo tienen que aparecer las cinco líneas, enteras. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    /* acá: buscar el '\n'; si está, copiar la línea, cerrarla y correr lo que sobra al principio */
    (void)buzon;
    (void)linea;
    (void)espacio;
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 200
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 2: EL VISITANTE MANDA | "HOLA, SOY" | " EL VISITANTE\nCOLOR 255 6" | "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n" | "CHAU\n" | COMPU 1: EL ANFITRION LEE | EN EL BUZON: 0 LETRAS | LINEA 1: HOLA, SOY EL VISITANTE | LINEA 2: COLOR 255 60 160 | LINEA 3: QUE LINDA CANCHA | LINEA 4: COLOR 0 229 255 | LINEA 5: CHAU
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«LINEA 1: HOLA, SOY EL VISITANTE». Y abajo, en orden, cada mensaje entero, aunque haya llegado partido o pegado
a otro. El Glitch sale de la caja sin nada que desordenar.

#### Imagen
- Letras de luz que salen de una caja de madera ordenadas en renglones prolijos, como tarjetas.
- Gheco acomoda las tarjetas de a una, con cuidado.
- El bicho pixelado sale de la caja, desilusionado, sin nada que desordenar.

### Micro-misión R10-N02-P3 · El color del visitante

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Leer números | SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3: leyó los tres
recompensa: xp 10, monedas 4
```

#### Escena
Entre los mensajes de Arcadia hay órdenes: «COLOR 255 60 160». —Un mensaje puede pedir algo —dice {mentor}—.
Si dice COLOR, que el cuadrado se pinte de ese color.

#### Gheco sugiere
Para cada línea que sale del buzón, se intenta leer un color:
```c
int rojo, verde, azul;
if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
    color[0] = rojo;
    color[1] = verde;
    color[2] = azul;
}
```
`SDL_sscanf` lee de un texto como `scanf` lee del teclado, y devuelve cuántos números leyó: si son 3, la línea
era un color. Si la línea era otra cosa (como «CHAU»), no se toca nada. El robot va a mirar el cuadrado.

#### Desafío
Si una línea dice COLOR con tres números, pintá el cuadrado con ese color.

#### Pasos
1. Buscá `/* acá: si la línea dice COLOR, leer los tres números y pintar el cuadrado */`.
2. Debajo, escribí el `SDL_sscanf` y el `if` de la sugerencia.
3. Tocá **Jugar**: el cuadrado tiene que ponerse rosa y después celeste. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            /* acá: si la línea dice COLOR, leer los tres números y pintar el cuadrado */
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 200
```

#### Estado
```
pixel 560 340
```

#### Salida esperada
```
── Estado ──
pixel 560 340: #00e5ff
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            int rojo, verde, azul;
            if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                color[0] = rojo;
                color[1] = verde;
                color[2] = azul;
            }
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El cuadrado se pone rosa, y después celeste: Arcadia lo pinta desde la otra punta del salón. Kira le contesta
con un baile delante de su máquina.

#### Imagen
- Un cuadrado de luz en una pantalla de arcade que cambia de rosa a celeste.
- Arcadia, lejos, aprieta botones en su máquina con picardía.
- Kira baila contenta delante de su máquina; Gheco se ríe.

### Micro-misión R10-N02-P4 · Se fue

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Se fue | n < 0: NET_DestroyStreamSocket(cliente), cliente = NULL, seFue = true
recompensa: xp 10, monedas 4
```

#### Escena
Arcadia apaga su máquina. La de Kira sigue igual, como si el visitante siguiera ahí. —Cuando alguien se va
—dice {mentor}—, hay que darse cuenta. Si no, te quedás esperando a nadie.

#### Gheco sugiere
Cuando el otro cierra, leer devuelve **-1** (0 era «nada todavía»):
```c
if (n < 0) {
    NET_DestroyStreamSocket(cliente);
    cliente = NULL;
    seFue = true;
}
```
Va justo después de la lectura, porque usa su `n`. Se cierra la conexión de este lado y se anota que se fue,
para mostrarlo. El robot va a esperar a que el visitante se vaya.

#### Desafío
Si leer devuelve -1, cerrá la conexión y anotá que el visitante se fue.

#### Pasos
1. Buscá `/* acá: si leer dio -1, el visitante se fue: cerrar su conexión */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y esperá: tiene que aparecer «EL VISITANTE SE FUE». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
            /* acá: si leer dio -1, el visitante se fue: cerrar su conexión */
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            int rojo, verde, azul;
            if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                color[0] = rojo;
                color[1] = verde;
                color[2] = azul;
            }
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 260
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: COMPU 2: EL VISITANTE MANDA | "HOLA, SOY" | " EL VISITANTE\nCOLOR 255 6" | "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n" | "CHAU\n" | COMPU 1: EL ANFITRION LEE | EN EL BUZON: 0 LETRAS | LINEA 1: HOLA, SOY EL VISITANTE | LINEA 2: COLOR 255 60 160 | LINEA 3: QUE LINDA CANCHA | LINEA 4: COLOR 0 229 255 | LINEA 5: CHAU | EL VISITANTE SE FUE
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
            if (n < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
                seFue = true;
            }
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            int rojo, verde, azul;
            if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                color[0] = rojo;
                color[1] = verde;
                color[2] = azul;
            }
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«EL VISITANTE SE FUE», en rojo. Arcadia vuelve caminando desde la otra punta. —Ya saben hablar, entenderse y
despedirse —dice—. Ahora, el partido.

#### Imagen
- Una máquina de arcade apagada al fondo del salón y otra encendida adelante con un cartel rojo.
- Arcadia vuelve caminando por el salón, con las manos en los bolsillos del chaleco.
- Kira y Gheco esperan al lado de la máquina encendida.

## R10-N03 · El mismo partido en dos pantallas

```meta
tipo: tema
criatura: fantasma_fotograma
padre: R10-N02
precio: 10
temas: juegos.red
usa: juegos.colisiones, juegos.bucle, prog.cadenas
```

### Crónica

Kira y Arcadia prueban jugar: cada máquina mueve su pelota por su cuenta. Al principio van parecidas, pero a los pocos
segundos en la pantalla de Kira la pelota sube y en la de Arcadia baja. Kira grita «¡punto!» y Arcadia, «¡no, la
devolví!». Entre las dos máquinas flota el **Fantasma del Fotograma**, con sus copias desfasadas, encantado. —Así no
—dice {mentor}—. Si cada uno juega su partido, son dos partidos. Que **uno solo** decida, y que le cuente al otro.

### Objetivos

Armar el Pong en red como lo hacen los juegos de verdad: el **anfitrión** simula todo y **manda el estado** en cada
cuadro; el **invitado** lo **copia**, decide hacia dónde moverse y **manda solo eso**; y el anfitrión no acepta
trampas.

### Antes de empezar

El nodo anterior (el buzón y las líneas). De R02: el Pong (la paleta que devuelve con ángulo, los puntos).

### Explicación

#### ¿Quién manda?
Si las dos compus simulan la pelota, un milésimo de diferencia alcanza para que rebote distinto, y en un rato cada una
ve otro partido. La solución de casi todos los juegos en línea: **una sola compu decide**. Es el **anfitrión** (el
servidor): mueve las dos paletas, la pelota y cuenta los puntos. El **invitado** no simula nada: **dibuja lo que le
cuentan** y **pide** hacia dónde mover su paleta.

#### Dos mensajes
El protocolo tiene dos tipos de línea, y la primera letra dice cuál es:

| Quién → quién | Mensaje | Qué quiere decir |
|---|---|---|
| anfitrión → invitado | `S 200.0 236.5 314.0 240.2 1 0` | **S**, el estado: paleta izquierda, paleta derecha, pelota x, pelota y, puntos de cada uno |
| invitado → anfitrión | `I -1` | **I**, lo que pide: `-1` subir, `0` quieto, `1` bajar |

#### Armar una línea: `SDL_snprintf`
`SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f …\n", izq.y, …)` es como `printf`, pero escribe en un texto. `%.1f`
escribe un número con coma con un decimal. Termina en `\n`: es el final del mensaje.

#### Leerla: `SDL_sscanf`
Del otro lado, `SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, …)` lee los seis números de vuelta. Si la línea no
empieza con `S`, no lee nada y no toca la copia.

#### El bucle de cada compu
| El anfitrión, en cada cuadro | El invitado, en cada vuelta |
|---|---|
| 1. **Recibir** lo que pide el invitado | 1. **Recibir** el estado y copiarlo |
| 2. **Simular** todo | 2. **Decidir** hacia dónde ir (mirando su copia) |
| 3. **Enviar** el estado | 3. **Enviar** lo que pide |
| 4. Dibujar | 4. Dibujar (acá, en el rincón) |

#### Nadie hace trampa
Como el invitado solo **pide**, el anfitrión decide si le hace caso. Si llega `I 3` («quiero ir tres veces más
rápido»), el anfitrión lo recorta a `1` con `SDL_clamp(d, -1, 1)`. Por eso los juegos en línea simulan en el servidor:
lo que corre en la compu de cada jugador se puede tocar.

#### En la página
El invitado es un hilo que juega solo (la máquina de Arcadia) y en el rincón se dibuja **su copia**, para ver que es
el mismo partido. En R10-N04 cada una es un programa entero, con su ventana.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        int dir = 0;
        float centro = copiaDer + 40;
        if (copiaY + 6 < centro - 10) {
            dir = -1;
        }
        if (copiaY + 6 > centro + 10) {
            dir = 1;
        }
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = SDL_clamp(d, -1, 1);
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Es como funcionan los juegos en línea: un servidor que decide y los jugadores que mandan lo que tocan y dibujan lo que
les cuenta. Así nadie hace trampa y todos ven lo mismo.

### Errores habituales

**Fantasma del Fotograma: las dos compus simulan la pelota.** A los pocos segundos cada una ve un partido distinto.
Uno solo simula; el otro copia.

**Mandar el estado sin `\n`.** Del otro lado, `sacarLinea` nunca encuentra el final y el buzón se llena.

**El formato de `sscanf` distinto del de `snprintf`.** Si uno manda seis números y el otro lee cinco, o en otro orden,
la copia sale mezclada. Los dos tienen que decir lo mismo.

**Creerle todo al invitado.** Si el anfitrión usa lo que llega sin revisarlo, el invitado puede hacer trampa.

### Micro-misión R10-N03-P1 · Contar cómo quedó todo

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
criatura: fantasma_fotograma
carta: Enviar | SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n", izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer) + NET_WriteToStreamSocket
recompensa: xp 10, oro 10
```

#### Escena
—A partir de ahora —dice {mentor}—, la pelota es de Kira. Su máquina la mueve, y en cada cuadro le cuenta a la
de Arcadia dónde quedó todo.

#### Gheco sugiere
Después de simular, si hay invitado, se arma la línea del estado y se manda:
```c
if (cliente != NULL) {
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
    NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
}
```
`%.1f` escribe un número con un decimal, y `%d` uno entero. El `\n` del final cierra el mensaje. Abajo, debajo
de la cancha, se ve la última línea que le llegó al invitado. El robot va a mirar al segundo.

#### Desafío
Después de simular, mandale al invitado una línea con el estado: las dos paletas, la pelota y los puntos.

#### Pasos
1. Buscá `/* acá: contarle al invitado cómo quedó todo, en una línea que empieza con S */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: abajo tiene que aparecer «AL INVITADO LE LLEGO» con los números cambiando. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
        }
        int dir = 0;
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        /* acá: contarle al invitado cómo quedó todo, en una línea que empieza con S */

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: 1 | 0 | LO QUE VE EL INVITADO: | 0  0 | AL INVITADO LE LLEGO: | S 200.0 200.0 314.0 234.0 1 0
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
        }
        int dir = 0;
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«AL INVITADO LE LLEGO: S 200.0 …». Los números cambian sesenta veces por segundo: la máquina de Arcadia sabe,
cuadro por cuadro, dónde está la pelota de Kira.

#### Imagen
- Una tira de números de luz que corre por un cable de una máquina de arcade a la otra.
- Kira juega en su máquina; al fondo, Arcadia mira los números que llegan a la suya.
- Un fantasma con copias desfasadas de sí mismo, entre las dos máquinas, confundido.

### Micro-misión R10-N03-P2 · Copiar, sin simular

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Copiar | SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY, &copiaPuntosIzq, &copiaPuntosDer)
recompensa: xp 10, monedas 4
```

#### Escena
En el rincón de la pantalla está lo que ve la máquina de Arcadia: todo quieto. —Le llegan los números —dice
{mentor}—, pero no los usa. Que los copie, y que dibuje eso.

#### Gheco sugiere
En el hilo del invitado, por cada línea que sale del buzón:
```c
SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
           &copiaPuntosIzq, &copiaPuntosDer);
```
Es el mismo formato que el de `snprintf`, en el mismo orden (con `%f` para leer los números con coma). Si la
línea no empieza con `S`, no lee nada. El invitado **no mueve la pelota**: la copia. El robot va a mirar la
pelota del rincón.

#### Desafío
En el invitado, copiá los seis números de la línea del estado en su copia del partido.

#### Pasos
1. Buscá `/* acá: si la línea es el estado (empieza con S), copiar sus seis números */`, en la función `invitado`.
2. Debajo, escribí el `SDL_sscanf` de la sugerencia.
3. Tocá **Jugar**: la pelotita del rincón tiene que moverse igual que la grande. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            /* acá: si la línea es el estado (empieza con S), copiar sus seis números */
        }
        int dir = 0;
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 90
```

#### Estado
```
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 69, y 283, ancho 424, alto 276
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        int dir = 0;
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La pelotita del rincón se mueve igual que la grande, rebote por rebote. Es el mismo partido en dos pantallas. El
Fantasma del Fotograma junta sus copias desfasadas en una sola y se va, sin nada que desacomodar.

#### Imagen
- Dos pantallas de arcade que muestran exactamente el mismo partido de paletas, la pelota en el mismo lugar.
- Un fantasma que junta sus copias desfasadas en una sola y se va flotando.
- Kira y Arcadia señalan sus pantallas a la vez, sorprendidas.

### Micro-misión R10-N03-P3 · Pedir, no mover

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Pedir | el invitado mira su copia: pelota arriba del centro de su paleta: dir = -1 · abajo: dir = 1 · y manda "I dir"
recompensa: xp 10, monedas 4
```

#### Escena
La paleta de Arcadia no se mueve. —El invitado no mueve nada —dice {mentor}—: pide. Que mire su copia y diga
«subo» o «bajo». El que mueve es el anfitrión.

#### Gheco sugiere
En el invitado, en lugar de `int dir = 0;`, se decide mirando la copia (el centro de la paleta está 40 más abajo
de su borde, y el de la pelota, 6):
```c
int dir = 0;
float centro = copiaDer + 40;
if (copiaY + 6 < centro - 10) {
    dir = -1;
}
if (copiaY + 6 > centro + 10) {
    dir = 1;
}
```
El ±10 es para que no tiemble cuando ya está cerca. Después, el programa ya manda `I dir`, y el anfitrión mueve
la paleta derecha con eso. El robot va a mirar la paleta derecha.

#### Desafío
En el invitado, decidí si la paleta derecha tiene que subir o bajar, mirando su copia de la pelota.

#### Pasos
1. Buscá `/* acá: decidir hacia dónde mover la paleta derecha, mirando la copia */`, en la función `invitado`.
2. Borrá el renglón de abajo y escribí lo de la sugerencia.
3. Tocá **Jugar**: la paleta rosa tiene que ir a buscar la pelota. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        /* acá: decidir hacia dónde mover la paleta derecha, mirando la copia */
        int dir = 0;
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 120
```

#### Estado
```
buscar #ff3ca0
```

#### Salida esperada
```
── Estado ──
buscar #ff3ca0: x 608, y 400, ancho 17, alto 206
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        int dir = 0;
        float centro = copiaDer + 40;
        if (copiaY + 6 < centro - 10) {
            dir = -1;
        }
        if (copiaY + 6 > centro + 10) {
            dir = 1;
        }
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La paleta rosa va a buscar la pelota y la devuelve. Pero va rapidísimo, demasiado: salta de una punta a la otra.
Gheco silba y mira para otro lado.

#### Imagen
- Una paleta rosa de un juego de paletas que se mueve rapidísimo, con estela de velocidad.
- Gheco silba y mira para otro lado, con cara de travieso, al lado de la máquina de Arcadia.
- Kira frunce el ceño mirando la paleta rosa.

### Micro-misión R10-N03-P4 · El anfitrión decide

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Sin trampas | el invitado solo pide: dirInvitado = SDL_clamp(d, -1, 1)
recompensa: xp 10, monedas 4
```

#### Escena
{mentor} lee las líneas que llegan: «I 3», «I -3». —Gheco le cambió el programa al invitado —dice—, para que
pida tres veces más. Pero el que decide es el anfitrión: le hace caso hasta 1, y nada más.

#### Gheco sugiere
¡Me descubrieron! Donde el anfitrión lee lo que pide el invitado, en lugar de `dirInvitado = d;`:
```c
dirInvitado = SDL_clamp(d, -1, 1);
```
`SDL_clamp` deja el número entre -1 y 1: si llega 3, queda 1; si llega -3, queda -1. Aunque el invitado cambie
su programa, no puede ir más rápido que nadie. El robot va a mirar la paleta derecha.

#### Desafío
Hacé que el anfitrión acepte solo -1, 0 o 1 de lo que pide el invitado.

#### Pasos
1. Buscá `/* acá: el anfitrión decide: aceptar solo -1, 0 o 1 */`.
2. Reemplazá el renglón de abajo por el `SDL_clamp` de la sugerencia.
3. Tocá **Jugar**: la paleta rosa tiene que ir a la misma velocidad que la tuya. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        int dir = 0;
        float centro = copiaDer + 40;
        if (copiaY + 6 < centro - 10) {
            dir = -1;
        }
        if (copiaY + 6 > centro + 10) {
            dir = 1;
        }
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    /* acá: el anfitrión decide: aceptar solo -1, 0 o 1 */
                    dirInvitado = d;
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
```

#### Estado
```
buscar #ff3ca0
```

#### Salida esperada
```
── Estado ──
buscar #ff3ca0: x 608, y 298, ancho 17, alto 282
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
        }
        int dir = 0;
        float centro = copiaDer + 40;
        if (copiaY + 6 < centro - 10) {
            dir = -1;
        }
        if (copiaY + 6 > centro + 10) {
            dir = 1;
        }
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    dirInvitado = SDL_clamp(d, -1, 1);
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La paleta rosa va a la misma velocidad que la celeste. Gheco suspira, derrotado, y le devuelve a Arcadia el
programa como estaba. —Cuando decide uno solo —dice {mentor}—, no hay trampa que valga.

#### Imagen
- Dos paletas de un juego de paletas, una celeste y una rosa, que se mueven parejas.
- Gheco le devuelve a Arcadia una tarjetita de programa, avergonzado.
- Arcadia le revuelve la cabeza a Gheco, riéndose; Kira aplaude.

## R10-N04 · Dos ventanas, dos compus

```meta
tipo: tema
criatura: bucle_eterno
padre: R10-N03
precio: 10
temas: juegos.red
usa: juegos.estados, prog.funciones, col.registros, mem.punteros
```

### Crónica

Hasta ahora, la máquina de Arcadia era un hilo dentro del programa de Kira. —En la Cancha de verdad —dice {mentor}—
son dos programas, uno en cada máquina, y cada uno con su teclado. El mismo programa en las dos: al prenderlo, cada
uno elige quién es.

Kira prende las dos máquinas a la vez, y las dos se quedan esperando a la otra. El **Bucle Eterno** se frota las
manitos: si nadie toca el timbre, esperan para siempre.

### Objetivos

Hacer **un solo programa** que sirve para los dos lados: un **menú** para elegir ser **anfitrión** o **invitado**, una
misma función que juega una vuelta del partido para cualquiera de los dos papeles, avisar si no hay nadie del otro
lado y darse cuenta cuando el otro se va. Y jugarlo de verdad, en dos ventanas o en dos compus.

### Antes de empezar

Los nodos anteriores de esta rama. De R02: el menú con estados (`enum`). De R03: las estructuras para agrupar datos.

### Explicación

#### Un programa, dos papeles
El anfitrión y el invitado hacen casi lo mismo: reciben, (el anfitrión simula), mandan y dibujan. Por eso es **un
solo programa**: al arrancar, cada uno elige su papel en el menú, y una variable `rol` (`ANFITRION` o `INVITADO`)
dice qué le toca. El mismo archivo se abre en las dos compus.

#### Ordenar el código
El Pong de R10-N03 está ahora repartido en funciones, para poder usarlo de los dos lados:
- `Partido` guarda todo el partido (paletas, pelota, puntos), y `empezar` lo pone al principio.
- `simular` mueve todo: solo la usa el anfitrión.
- `mandarEstado`, `leerEstado` y `mandarPedido` son los dos mensajes del protocolo.
- `paso` es **una vuelta del partido en red, para cualquier papel**: recibe; si sos anfitrión, lee los pedidos,
  simula y manda el estado; si sos invitado, copia el estado y manda tu pedido. Devuelve `false` si el otro se fue.

#### El menú
- **1** abre la puerta (`serAnfitrion`) y pasa a **ESPERANDO**: en cada vuelta se mira si alguien tocó el timbre. Si
  el puerto ya lo está usando otro programa, `NET_CreateServer` devuelve `NULL`: se avisa.
- **2** toca el timbre (`serInvitado`). `conectar` espera hasta 3 segundos; si nadie atiende, devuelve `NULL` y se
  avisa «NO HAY NADIE».
- **3** y **4** son para practicar sola: Arcadia juega del otro lado, en un hilo, con el **mismo** `paso`.

#### Jugarlo de verdad
- **En la página:** tocá **Jugar**, y después **Otra ventana**: se abre otra copia del mismo juego al lado. En una
  apretá **1**, y en la otra, **2**. Cada ventana tiene su teclado: hacé clic en una para jugar con esa.
- **En dos compus:** bajá el juego en las dos. En la primera, `./pong servidor` (Linux) o `pong.exe servidor`
  (Windows). En la otra, `./pong cliente 192.168.1.5` o `pong.exe cliente 192.168.1.5`, con la dirección de la
  primera: se ve con `ip addr` en Linux o con `ipconfig` en Windows. Tienen que estar en la misma red (el mismo
  wifi). Esos dos datos llegan al programa en `argv`: `argv[1]` es la palabra y `argv[2]`, la dirección.

#### Cuando el otro se va
Si `paso` devuelve `false`, el otro cerró: se corta todo (`cortar`: la conexión, la puerta y el hilo de Arcadia, si
estaba) y se pasa a **SE_FUE**. En la práctica, con la **Q** Arcadia se va, para probarlo.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Así son los juegos de verdad para jugar con un amigo: el mismo programa en las dos compus, uno abre la partida y el
otro se une. Es lo que hace un juego cuando dice «crear partida» y «unirse a una partida».

### Errores habituales

**Bucle Eterno: esperar con un `while` sin eventos.** Si el anfitrión se queda en un `while` hasta que entre alguien,
la ventana no responde y no se puede volver con Escape. Se espera **en el estado ESPERANDO**, de a una vuelta.

**Las dos en «anfitrión».** Las dos abren la puerta y nadie toca el timbre. Una es anfitrión y la otra, invitado.

**No darse cuenta de que el otro se fue.** El partido queda congelado para siempre.

**No hay nadie del otro lado (entre dos compus).** Casi siempre es la dirección equivocada (¿pusiste la de la otra
compu?) o el firewall de Windows (aceptá en «redes privadas»). Probá antes en dos ventanas.

### Micro-misión R10-N04-P1 · Ser anfitrión

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Anfitrión | serAnfitrion: servidor = NET_CreateServer(NULL, PUERTO, 0), NULL: aviso · estado = ESPERANDO · en ESPERANDO: NET_AcceptClient, si entró: JUGANDO
recompensa: xp 10, oro 10
```

#### Escena
Kira aprieta el 1 en su máquina: no pasa nada. —Ser anfitrión es abrir la puerta —dice {mentor}— y quedarse
esperando… pero esperando de a ratitos, sin dejar de atender la ventana.

#### Gheco sugiere
Son dos partes. En `serAnfitrion`, abrir la puerta (si el puerto está ocupado, avisar) y pasar a esperar:
```c
servidor = NET_CreateServer(NULL, PUERTO, 0);
if (servidor == NULL) {
    SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
    return;
}
estado = ESPERANDO;
```
Y en el bucle, mientras está en `ESPERANDO`, mirar si alguien tocó el timbre:
```c
NET_AcceptClient(servidor, &conexion);
if (conexion != NULL) {
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    dirOtro = 0;
    rol = ANFITRION;
    estado = JUGANDO;
}
```
`(Buzon){ "", 0 }` es un buzón vacío nuevo. El robot va a apretar el 1.

En `main(int argc, char **argv)`: `argc` es cuántas palabras se escribieron al abrir el programa y `argv`, la lista de esas palabras; `SDL_strcmp(a, b)` compara dos textos (da 0 si son iguales). Así el juego sabe si lo abrieron como anfitrión (**host**, el que recibe). `intptr_t` es un entero del tamaño de un puntero.

#### Desafío
Con el 1, abrí la puerta y esperá; cuando alguien toque el timbre, empezá el partido como anfitrión.

#### Pasos
1. Buscá `/* acá: abrir la puerta en el PUERTO y pasar a esperar (si está ocupado, avisar) */`, en `serAnfitrion`, y escribí la primera parte.
2. Buscá `/* acá: si alguien tocó el timbre, empieza el partido: vos sos el anfitrión */` y escribí la segunda.
3. Tocá **Jugar** y apretá el 1: tiene que decir «ESPERANDO A ALGUIEN EN EL PUERTO 9010». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}


/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    /* acá: abrir la puerta en el PUERTO y pasar a esperar (si está ocupado, avisar) */
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    (void)host;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            /* acá: si alguien tocó el timbre, empieza el partido: vos sos el anfitrión */
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 1
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: ESPERANDO A ALGUIEN EN EL PUERTO 9010... | ESCAPE: VOLVER
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}


/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    (void)host;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«ESPERANDO A ALGUIEN EN EL PUERTO 9010...». Kira aprieta Escape y vuelve al menú: la máquina espera, pero no se
congela. El Bucle Eterno se queda con las manitos frotándose en el aire.

#### Imagen
- Una máquina de arcade con un menú de colores en la pantalla y un cartel de espera parpadeando.
- Kira apoya un dedo en un botón numerado de la máquina.
- Un aro de luz con ojitos se frota las manitos, esperando, y se queda con las ganas.

### Micro-misión R10-N04-P2 · Ser invitado

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Invitado | serInvitado: conexion = conectar(host) · NULL: aviso «NO HAY NADIE» · si atendieron: empezar, buzón vacío, rol = INVITADO, JUGANDO
recompensa: xp 10, monedas 4
```

#### Escena
Arcadia aprieta el 2 en su máquina, antes de que Kira abra la puerta. Nada. —Si tocás el timbre y no hay nadie
—dice {mentor}—, tenés que enterarte. Si no, te quedás en la puerta para siempre.

#### Gheco sugiere
En `serInvitado`, en lugar de `(void)host;`:
```c
conexion = conectar(host);
if (conexion == NULL) {
    SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
    return;
}
empezar(&partido);
buzon = (Buzon){ "", 0 };
rol = INVITADO;
estado = JUGANDO;
```
`conectar` ya está hecha: toca el timbre y espera hasta 3 segundos. Si nadie atendió, devuelve `NULL`. El robot
va a apretar el 2 sin que haya nadie del otro lado.

#### Desafío
Con el 2, conectate a la otra compu; si no hay nadie, avisalo; si atienden, empezá el partido como invitado.

#### Pasos
1. Buscá `/* acá: conectarse a «host»; si nadie atiende, avisar; si atienden, empezar el partido como invitado */`.
2. Borrá el `(void)host;` y escribí lo de la sugerencia.
3. Tocá **Jugar** y apretá el 2: tiene que avisar «NO HAY NADIE EN 127.0.0.1, PUERTO 9010». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}


/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    /* acá: conectarse a «host»; si nadie atiende, avisar; si atienden, empezar el partido como invitado */
    (void)host;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 2
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PONG PARA DOS COMPUS | 1: SER ANFITRION (ESPERAR AL OTRO) | 2: SER INVITADO (UNIRSE A 127.0.0.1) | 3: PRACTICAR DE ANFITRION CONTRA ARCADIA | 4: PRACTICAR DE INVITADO CONTRA ARCADIA | CON "OTRA VENTANA": UNA EN 1 Y LA OTRA EN 2 | NO HAY NADIE EN 127.0.0.1, PUERTO 9010
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}


/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«NO HAY NADIE EN 127.0.0.1, PUERTO 9010», en rojo. Arcadia se ríe: —Claro, si la puerta está cerrada. Probemos
de nuevo: vos primero.

#### Imagen
- Una máquina de arcade con un aviso rojo en la pantalla, al lado de una puerta de vitral cerrada.
- Arcadia golpea una puerta cerrada de vitral, divertida.
- Gheco espía por el ojo de la cerradura de la puerta.

### Micro-misión R10-N04-P3 · El mismo paso para los dos

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Invitado | en paso: rol == INVITADO: leerEstado(linea, p) por cada línea · y al final mandarPedido(conexion, dirMia)
recompensa: xp 10, monedas 4
```

#### Escena
Kira practica de invitada, contra Arcadia de anfitriona. La pelota no se mueve en su pantalla, y su paleta
tampoco. —`paso` sabe ser anfitrión —dice {mentor}—. Le falta saber ser invitado.

#### Gheco sugiere
En `paso` hay dos lugares. Adentro del `while`, por cada línea que llega:
```c
if (rol == INVITADO) {
    leerEstado(linea, p);
}
```
Y al final, después de lo del anfitrión:
```c
if (rol == INVITADO) {
    mandarPedido(conexion, dirMia);
}
```
El invitado copia el estado y pide; nunca llama a `simular`. Como Arcadia usa el mismo `paso` del otro lado,
con esto también sabe ser invitada. El robot va a practicar de invitado (el 4) y apretar la S un rato.

#### Desafío
En paso, si sos el invitado, copiá el estado que llega y mandá hacia dónde querés ir.

#### Pasos
1. Buscá `/* acá: si sos el invitado, copiá el estado que llega */`, en `paso`, y escribí el primer `if`.
2. Buscá `/* acá: si sos el invitado, pedí hacia dónde querés ir */` y escribí el segundo.
3. Tocá **Jugar**, apretá el 4 y mové tu paleta con W y S. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        /* acá: si sos el invitado, copiá el estado que llega */
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    /* acá: si sos el invitado, pedí hacia dónde querés ir */
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 4
cuadros 30
apretar S
cuadros 30
soltar S
cuadros 30
```

#### Estado
```
buscar #ffdc00
buscar #ff3ca0
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 439, y 259, ancho 12, alto 12
buscar #ff3ca0: x 608, y 344, ancho 12, alto 80
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La pelota se mueve y la paleta rosa de Kira baja cuando aprieta la S. Desde la otra punta, Arcadia le devuelve
la pelota. Las dos máquinas corren el mismo programa, una de cada lado del cable.

#### Imagen
- Dos máquinas de arcade gemelas con el mismo partido en pantalla, una paleta celeste y una rosa.
- Kira juega concentrada en la máquina de la derecha; Arcadia, en la de la izquierda.
- Gheco sigue la pelota con la cabeza, de un lado al otro.

### Micro-misión R10-N04-P4 · El otro se fue

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia
carta: Se fue | si paso devuelve false: cortar() (conexión, puerta y Arcadia) y estado = SE_FUE
recompensa: xp 10, monedas 4
```

#### Escena
En la mitad del partido, Arcadia se va a buscar un caramelo. En la máquina de Kira, la pelota queda quieta en
el aire, para siempre. —Si el otro se va, hay que darse cuenta —dice {mentor}—, y avisar.

#### Gheco sugiere
`paso` ya devuelve `false` cuando leer da -1. En el bucle, en lugar de llamarlo solo:
```c
if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
    cortar();
    estado = SE_FUE;
}
```
`cortar` cierra la conexión, la puerta y el hilo de Arcadia, si estaban. El robot va a practicar de anfitrión
(el 3) y apretar la Q para que Arcadia se vaya.

#### Desafío
Si paso devuelve false, cortá todo y pasá al estado SE_FUE.

#### Pasos
1. Buscá `/* acá: si el otro se fue, cortar todo y avisar */`.
2. Reemplazá el renglón de abajo por el `if` de la sugerencia.
3. Tocá **Jugar**, apretá el 3 y después la Q: tiene que decir «EL OTRO SE FUE». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            /* acá: si el otro se fue, cortar todo y avisar */
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 3
cuadros 60
tecla Q
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: EL OTRO SE FUE | ESPACIO: VOLVER AL MENU
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«EL OTRO SE FUE». Kira aprieta Espacio y vuelve al menú. Arcadia regresa con dos caramelos y le da uno. —Ahora sí
—dice {mentor}—: el mismo programa en las dos máquinas, y cada uno elige quién es. Prueben con **Otra
ventana**.

#### Imagen
- Una máquina de arcade con un cartel rojo en la pantalla y la otra máquina apagada al fondo.
- Arcadia vuelve con dos caramelos de colores en la mano y le da uno a Kira.
- Gheco desenvuelve un caramelo, contento.

## R10-N05 · Jefe: El Campeón Invicto, del otro lado

```meta
tipo: jefe
criatura: glitch
padre: R10-N04
precio: 10
insignia: Sello de las Dos Compus
insignia_descripcion: Abriste el cajón de la red con sus dos cerraduras: un Pong para dos compus, con un servidor que decide, un protocolo de líneas, un buzón, un mismo programa para los dos lados, el aviso cuando el otro se va y una revancha que arranca solo cuando los dos están listos.
temas: juegos.red
usa: juegos.estados, juegos.ia, conc.hilos
```

### Crónica

Arcadia corre la lona de la máquina vieja de madera oscura: el **Campeón Invicto**, el que despertaron en la
Cancha. Le sopla el polvo a un enchufe escondido detrás y lo conecta al cable del piso. La pantalla se enciende y
las paletas se estiran, como quien se despereza. —Se acuerda de jugar —dice {mentor}—, pero nunca jugó desde otra
máquina. Y el candado del cajón no se abre con un partido: se abre con la **revancha**, cuando los dos aprietan a la
vez. Una cerradura de cada lado.

Un **Glitch** viejo se mete en el cable, y el partido no termina nunca: los puntos suben y suben, 6, 7, 8.

### Objetivos

Terminar el Pong para dos compus contra el Campeón Invicto: que el partido **termine** al llegar a 5, que cada
pantalla diga **GANASTE** o **PERDISTE** según quién es, y una **revancha de dos cerraduras**: arranca solo cuando
los dos aprietan R, y el invitado la **pide** por la red.

### Antes de empezar

Toda la rama R10. De R02: el Campeón Invicto (N07) y el fin con revancha (N05).

### Explicación

#### El mensaje crece
El estado suma tres números: `ganador` (0 mientras se juega, 1 si ganó el anfitrión, 2 si ganó el invitado) y las dos
**cerraduras**, `listoIzq` y `listoDer` (1 si ese jugador ya apretó R):
```
S 200.0 236.5 314.0 240.2 5 3 1 1 0
```
`mandarEstado` y `leerEstado` ya los escriben y los leen, en el mismo orden. Así el invitado sabe quién ganó y qué
cerraduras faltan, sin decidir nada.

#### El que decide el final
Como el anfitrión es el único que simula, es el único que decide cuándo termina: en `simular`, al llegar a 5. Cuando
hay ganador, `simular` no mueve nada más.

#### Cada uno ve su cartel
Los dos reciben el mismo `ganador`, pero el cartel depende de **quién sos**: si sos el anfitrión, ganaste cuando
`ganador == 1`; si sos el invitado, cuando `ganador == 2`. Es el mismo número, mirado desde cada lado.

#### La revancha de dos cerraduras
Un mensaje nuevo, del invitado al anfitrión: la línea `R`. Cuando el invitado aprieta R, la manda; cuando el
anfitrión la recibe, anota `listoDer = 1`. Cuando el anfitrión aprieta R, anota `listoIzq = 1`. Y la revancha arranca
recién cuando están **las dos**: si arrancara con una sola, el otro se encontraría con un partido empezado sin
haberlo pedido.

#### El Campeón
Para practicar, el Campeón Invicto juega del otro lado, en un hilo, con el mismo `paso`. Juega pillo: no le pega con
el medio de la paleta, sino con la punta, para que la pelota salga torcida. Al segundo de terminar, pide la revancha
(su cerradura).

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && p->listoIzq && p->listoDer) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    if (rol == INVITADO) {
        NET_WriteToStreamSocket(conexion, "R\n", 2);
    }
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Terminar una partida, mostrarle a cada uno su resultado y arrancar otra cuando todos dicen «listo» es lo que hace
cualquier juego en línea entre partida y partida. Con eso, el Pong para dos compus está completo: bajalo y jugalo
con alguien en otra compu.

### Errores habituales

**Glitch: que el invitado decida el final.** Si cada uno cuenta los puntos por su lado, uno puede ver que ganó y el
otro que todavía se juega. Lo decide el anfitrión, y lo cuenta.

**El mismo cartel para los dos.** «GANO EL JUGADOR 1» no le dice a nadie si ganó él. Se mira desde el papel de cada
uno.

**Revancha con una sola cerradura.** El otro se encuentra con un partido que arrancó sin él.

**Mandar `R` sin `\n`.** El anfitrión nunca la saca del buzón: la línea no termina.

### Micro-misión R10-N05-P1 · El partido termina

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia, el Campeón Invicto
criatura: glitch
carta: Final | en simular, al hacer un punto: puntosIzq == 5: ganador = 1 · puntosDer == 5: ganador = 2 · con ganador, simular no mueve nada
recompensa: xp 10, oro 10
```

#### Escena
El Campeón juega desde su máquina y Kira, de invitada, desde la suya. 4 a 0, 5 a 0, 6 a 0… y el partido sigue.
—Alguien tiene que decir que se terminó —dice {mentor}—. Y el que dice es el que manda: el anfitrión.

#### Gheco sugiere
En `simular`, después de un punto, se mira si alguno llegó a 5:
```c
if (p->puntosIzq == 5) {
    p->ganador = 1;
}
if (p->puntosDer == 5) {
    p->ganador = 2;
}
```
`simular` ya no mueve nada cuando hay ganador, y `mandarEstado` ya le cuenta el `ganador` al invitado. El robot
va a practicar de invitado (el 4) contra el Campeón, sin tocar nada, hasta el final.

#### Desafío
En simular, cuando alguno llega a 5 puntos, anotá quién ganó.

#### Pasos
1. Buscá `/* acá: el primero que llega a 5 gana (1: el anfitrión, 2: el invitado) */`, en `simular`.
2. Debajo, escribí los dos `if` de la sugerencia.
3. Tocá **Jugar**, apretá el 4 y dejá que el Campeón juegue: a los 5 puntos, el partido termina. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        /* acá: el primero que llega a 5 gana (1: el anfitrión, 2: el invitado) */
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                char cartel[32];
                SDL_snprintf(cartel, sizeof(cartel), "GANO EL JUGADOR %d", partido.ganador);
                escribir(lapiz, 200, cartel);
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 4
cuadros 1150
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: 5 | 0 | GANO EL JUGADOR 1 | CONTRA EL CAMPEON INVICTO | R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS) | ANFITRION: FALTA | INVITADO: FALTA | SOS EL INVITADO (PALETA ROSA) - W Y S
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                char cartel[32];
                SDL_snprintf(cartel, sizeof(cartel), "GANO EL JUGADOR %d", partido.ganador);
                escribir(lapiz, 200, cartel);
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
0 a 5, y la pelota se queda quieta. El Campeón Invicto levanta las paletas como dos brazos. El Glitch del cable
se queda sin puntos que inflar y sale por el enchufe, chispeando.

#### Imagen
- Una máquina de arcade vieja de madera oscura con placa de bronce, conectada a un cable que brilla en el piso.
- La pantalla del arcade de madera con las dos paletas levantadas como brazos, festejando.
- Un bicho pixelado y chispeante sale de un enchufe, desilusionado; Kira mira el marcador.

### Micro-misión R10-N05-P2 · Cada uno, su cartel

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia, el Campeón Invicto
carta: Cartel | gane = (rol == ANFITRION) ? ganador == 1 : ganador == 2 · gane ? "GANASTE" : "PERDISTE"
recompensa: xp 10, monedas 4
```

#### Escena
En las dos pantallas dice lo mismo: «GANO EL JUGADOR 1». Kira se rasca la cabeza. —¿Y yo quién era? —El mismo
número —dice {mentor}—, pero cada uno lo mira desde su lado.

#### Gheco sugiere
En lugar de las tres líneas del cartel viejo:
```c
bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
```
`(condición) ? a : b` es un `if` cortito que da un valor: si sos el anfitrión, ganaste si ganó el 1; si sos el
invitado, si ganó el 2. El robot va a jugar de invitado contra el Campeón, hasta el final.

#### Desafío
Al terminar, mostrá GANASTE o PERDISTE según el papel de cada uno.

#### Pasos
1. Buscá `/* acá: el cartel según quién sos vos: GANASTE o PERDISTE */`.
2. Reemplazá las tres líneas de abajo por las dos de la sugerencia.
3. Tocá **Jugar**, apretá el 4 y esperá el final: tiene que decir «PERDISTE». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                /* acá: el cartel según quién sos vos: GANASTE o PERDISTE */
                char cartel[32];
                SDL_snprintf(cartel, sizeof(cartel), "GANO EL JUGADOR %d", partido.ganador);
                escribir(lapiz, 200, cartel);
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 4
cuadros 1150
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: 5 | 0 | PERDISTE | CONTRA EL CAMPEON INVICTO | R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS) | ANFITRION: FALTA | INVITADO: FALTA | SOS EL INVITADO (PALETA ROSA) - W Y S
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«PERDISTE», en la pantalla de Kira. Y en la del Campeón, aunque nadie la mire, «GANASTE». Kira se ríe: —Bueno,
es el Campeón. Quiero la revancha.

#### Imagen
- Dos pantallas de arcade enfrentadas con carteles distintos, uno que festeja y otro triste.
- Kira se ríe y se arremanga, decidida a jugar otra vez.
- Gheco le da una palmadita en la espalda a Kira.

### Micro-misión R10-N05-P3 · Las dos cerraduras

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia, el Campeón Invicto
carta: Dos cerraduras | el anfitrión, en paso: ganador != 0 && listoIzq && listoDer → empezar(p) · con una sola, no
recompensa: xp 10, monedas 4
```

#### Escena
Al segundo de terminar, el Campeón aprieta su R y el partido arranca solo, sin Kira. —Así no se abre el candado
—dice {mentor}—. Una cerradura de cada lado: la revancha arranca cuando están **las dos**.

#### Gheco sugiere
En `paso`, donde el anfitrión mira si arranca la revancha, cambiá el `||` («o») por `&&` («y»):
```c
if (p->ganador != 0 && p->listoIzq && p->listoDer) {
    empezar(p);
}
```
Con `||` alcanzaba con una cerradura; con `&&` hacen falta las dos. Abajo del cartel se ve cuál falta. El robot
va a jugar de invitado contra el Campeón y no va a apretar nada.

#### Desafío
Hacé que la revancha arranque solo cuando los dos apretaron R.

#### Pasos
1. Buscá `/* acá: la revancha arranca solo cuando están las dos cerraduras */`, en `paso`.
2. Reemplazá el `if` de abajo por el de la sugerencia.
3. Tocá **Jugar**, apretá el 4 y esperá el final: tiene que decir «INVITADO: FALTA». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        /* acá: la revancha arranca solo cuando están las dos cerraduras */
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 4
cuadros 1300
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: 5 | 0 | PERDISTE | CONTRA EL CAMPEON INVICTO | R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS) | ANFITRION: LISTO | INVITADO: FALTA | SOS EL INVITADO (PALETA ROSA) - W Y S
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && p->listoIzq && p->listoDer) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«ANFITRION: LISTO», «INVITADO: FALTA». El Campeón espera, con la paleta levantada. En el cajón de la red, una de
las dos cerraduras ya hizo clic; la otra espera la mano de Kira.

#### Imagen
- Un candado antiguo de dos cerraduras con una ya abierta y brillando, sobre un cajón de madera.
- La máquina de arcade de madera oscura con una paleta levantada, como quien espera.
- Kira acerca la mano a un botón grande de su máquina.

### Micro-misión R10-N05-P4 · Pedir la revancha

```meta
lugar: La Cancha de las Paletas
personajes: Kira, Gheco, Arcadia, el Campeón Invicto
carta: Pedir | el invitado, al apretar R: NET_WriteToStreamSocket(conexion, "R\n", 2) · el anfitrión la recibe: listoDer = 1
recompensa: xp 20, monedas 5
item: Cable de las Dos Puntas
```

#### Escena
Kira aprieta la R y no pasa nada: su máquina es la invitada, y la cerradura está del lado del anfitrión. —Pedila
—dice {mentor}—. Por el cable, como todo.

#### Gheco sugiere
En `revancha`, en lugar de `(void)conexion;`:
```c
if (rol == INVITADO) {
    NET_WriteToStreamSocket(conexion, "R\n", 2);
}
```
Son dos letras: la R y el `\n` que cierra la línea. El anfitrión ya la saca del buzón y anota la cerradura del
invitado. El robot va a jugar de invitado contra el Campeón y apretar la R al final.

#### Desafío
Si sos el invitado, al apretar R mandale al anfitrión una línea con R.

#### Pasos
1. Buscá `/* acá: si sos el invitado, mandale una línea con «R» al anfitrión */`, en `revancha`.
2. Borrá el `(void)conexion;` y escribí el `if` de la sugerencia.
3. Tocá **Jugar**, apretá el 4, esperá el final y apretá la R: tiene que arrancar otro partido. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && p->listoIzq && p->listoDer) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    /* acá: si sos el invitado, mandale una línea con «R» al anfitrión */
    (void)conexion;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla 4
cuadros 1300
tecla R
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: 0 | 0 | SOS EL INVITADO (PALETA ROSA) - W Y S
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        if (p->ganador != 0 && p->listoIzq && p->listoDer) {
            empezar(p);
        }
        mandarEstado(conexion, p);
    }
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    return true;
}

/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    if (rol == INVITADO) {
        NET_WriteToStreamSocket(conexion, "R\n", 2);
    }
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Kira aprieta la R, la línea viaja por el cable y las dos cerraduras hacen clic a la vez. El partido arranca 0 a
0, y el cajón de la red se abre solo, con un suspiro de polvo.

Adentro hay un cable viejo, trenzado de cobre y vidrio, con un enchufe en cada punta: el **Cable de las Dos
Puntas**. Atado con un hilo, un papel con la letra del Vidriero: «Dejé una puerta abierta, escuchando en un
puerto. Si llegás hasta acá, ya sabés tocar el timbre».

{mentor} lo lee dos veces y mira hacia el centro de la ciudad, donde el Castillo del Vidriero tiene una ventana
encendida desde hace treinta años. —Algo espera del otro lado —dice—. Como un servidor.

#### Imagen
- Un cable antiguo trenzado de cobre y vidrio con un enchufe en cada punta, dentro de un cajón de madera abierto.
- Un papel viejo atado con hilo, con letra cursiva, en la mano de Arcadia.
- Kira, Arcadia y Gheco miran por una ventana hacia un castillo de vidrio con una sola ventana encendida a lo lejos.
