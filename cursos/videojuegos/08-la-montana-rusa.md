# RAMA R08 · La Montaña Rusa: plataformas

```meta
tipo: tronco
posicion: 8
```

## R08-N01 · La gravedad y el salto

```meta
tipo: tema
criatura: fantasma_fotograma
padre: R07-N06
precio: 10
temas: juegos.fisica
usa: juegos.entrada, juegos.bucle
```

### Crónica

El octavo pedazo de mapa lleva al rincón más alto de Ciudad Arcadia: una montaña rusa de madera que sube hasta las
nubes, con los rieles pintados de rojo y banderitas en cada curva. Al pie hay una máquina con un solo botón grande,
redondo, que dice «saltar» con un dibujito. En la pantalla, un robotito de lata, chiquito y con una antena, flota en
el aire sin caerse. —Es **Latita** —dice {mentor}—, la aprendiz del Robot Maestro, que cuida la montaña. En este juego
se corre y se salta. Pero mirá: Latita no se cae nunca. El **Fantasma del Fotograma** le robó la gravedad.

### Objetivos

Hacer que Latita **caiga** con gravedad hasta el piso, que **camine** con las flechas mantenidas, que **salte** con
el espacio (solo si está parada) y que el salto sea **más corto** si se suelta el espacio antes.

### Antes de empezar

Toda la escalera hasta acá. De R06: las flechas mantenidas con `SDL_GetKeyboardState` (N01). De R01: el delta time
(N04).

### Explicación

#### Qué es un juego de plataformas
Un personaje que corre y salta de plataforma en plataforma, esquiva pozos y enemigos y llega al final del nivel.
Lo más importante es que **se caiga**: sin gravedad no hay salto.

#### La gravedad: una velocidad que crece
Hasta ahora las cosas se movían siempre a la misma velocidad. En la caída no: cada segundo, Latita cae **más
rápido**. Por eso tiene una velocidad `vy` (positiva: baja; negativa: sube) y en cada cuadro pasan dos cosas:
```c
vy += GRAVEDAD * dt;      /* la velocidad crece hacia abajo */
latita.y += vy * dt;      /* y Latita se mueve con esa velocidad */
```
Las dos llevan `dt`: así cae igual en todas las compus.

#### El piso
Si los pies de Latita (`latita.y + latita.h`) pasan la línea del piso, se la sube justo arriba, la velocidad vuelve
a 0 y se anota que está parada: `enSuelo = true`.

#### Saltar es tirar para arriba
Saltar no es mover a Latita: es darle una velocidad **hacia arriba** (`vy = -SALTO`). La gravedad la va frenando,
llega arriba de todo, empieza a bajar y aterriza. Es la misma cuenta de la caída, nada más. Y se salta solo si está
parada: si no, saltaría en el aire, una y otra vez, hasta el cielo.

#### El salto corto
Si se suelta el espacio mientras sube, la velocidad hacia arriba se achica (`vy * 0.4`): salta menos. Así el
jugador elige: un toquecito, un saltito; apretado, un salto largo.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Velocidad que cambia con una aceleración: así se mueven las cosas que caen, las pelotas que rebotan, los autos que
frenan. Con estas dos líneas se arma la física de casi todos los juegos de plataformas.

### Errores habituales

**Saltar en el aire.** Sin `&& enSuelo`, cada espacio la empuja de nuevo para arriba y vuela.

**El signo al revés.** En la pantalla la `y` crece hacia abajo: para subir, la velocidad es **negativa**.

**Fantasma del Fotograma: la gravedad sin `dt`.** En una compu rápida cae como una piedra; en una lenta, como una
pluma.

**Olvidarse de `vy = 0` en el piso.** La velocidad sigue creciendo aunque esté parada, y al caminar fuera del piso
cae de golpe, rapidísimo.

### Micro-misión R08-N01-P1 · Que se caiga

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Gravedad | vy += GRAVEDAD * dt · latita.y += vy * dt
recompensa: xp 10, oro 10
```

#### Escena
Latita flota en el medio del cielo de la pantalla, quieta, con cara de no entender. —Primero lo primero —dice
{mentor}—: devolverle la gravedad.

#### Gheco sugiere
La gravedad cambia la **velocidad**, y la velocidad cambia la **posición**. Las dos con `dt`:
```c
vy += GRAVEDAD * dt;      /* cada segundo cae 1500 píxeles por segundo más rápido */
latita.y += vy * dt;      /* se mueve con la velocidad de ahora */
```
El piso ya está: si los pies pasan la línea, la acomoda arriba y la frena. El robot va a esperar un segundo.

#### Desafío
Hacé que Latita caiga con gravedad hasta el piso.

#### Pasos
1. Buscá el comentario `/* acá: la gravedad: la velocidad crece hacia abajo y Latita se mueve con ella */`.
2. Debajo, escribí las dos líneas de la sugerencia.
3. Tocá **Jugar**: Latita tiene que caer cada vez más rápido y quedarse en el piso. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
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


        /* acá: la gravedad: la velocidad crece hacia abajo y Latita se mueve con ella */
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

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
pixel 76 400
```

#### Salida esperada
```
── Estado ──
pixel 76 400: #3cc8b4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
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


        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita cae, primero despacito y después cada vez más rápido, y aterriza en el piso de madera con un «clonc» de
lata. Se sacude la antena. En la pantalla, el Fantasma del Fotograma se esconde detrás de una nube.

#### Imagen
- La pantalla de la máquina con un robotito de lata turquesa recién aterrizado sobre un piso de madera, bajo un cielo violeta de atardecer.
- Una montaña rusa de madera altísima con rieles rojos y banderitas detrás de la máquina; Kira mira la pantalla.
- Arcadia aprieta el botón grande y redondo de la máquina; Gheco, en su hombro, se tapa los ojos.

### Micro-misión R08-N01-P2 · Caminar

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Flechas mantenidas | vx = 0 · izquierda: vx = -VELOCIDAD · derecha: vx = VELOCIDAD · latita.x += vx * dt
recompensa: xp 10, monedas 4
```

#### Escena
Latita está en el piso, pero no camina. —Como el biplano —dice {mentor}—: mientras la flecha está apretada,
se mueve.

#### Gheco sugiere
Esta vez guardamos la velocidad de costado en `vx`, porque más adelante vamos a necesitarla para chocar con
las paredes:
```c
const bool *teclas = SDL_GetKeyboardState(NULL);
float vx = 0;                          /* si no aprieta nada, quieta */
if (teclas[SDL_SCANCODE_LEFT]) {
    vx = -VELOCIDAD;
}
if (teclas[SDL_SCANCODE_RIGHT]) {
    vx = VELOCIDAD;
}
latita.x += vx * dt;
```
El robot va a mantener la flecha derecha un segundo.

#### Desafío
Hacé que Latita camine con las flechas izquierda y derecha mantenidas.

#### Pasos
1. Buscá `/* acá: las flechas, mientras están apretadas, la hacen caminar */`.
2. Debajo, escribí las líneas de la sugerencia.
3. Tocá **Jugar**, hacé clic en el juego y caminá. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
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

        /* acá: las flechas, mientras están apretadas, la hacen caminar */

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
apretar Derecha
cuadros 60
soltar Derecha
cuadros 2
```

#### Estado
```
pixel 276 400
```

#### Salida esperada
```
── Estado ──
pixel 276 400: #3cc8b4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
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

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita camina por el piso de madera con pasitos cortos, de acá para allá. Kira la hace ir y volver tres veces,
y Latita la saluda con la antena.

#### Imagen
- La pantalla de la máquina con el robotito de lata caminando por el piso de madera, con rayitas de movimiento.
- Kira aprieta las flechas, contenta; Arcadia le muestra el camino con el dedo.
- Gheco camina en el borde de la máquina imitando los pasitos de Latita.

### Micro-misión R08-N01-P3 · Saltar

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Salto | en el KEY_DOWN del espacio, si enSuelo: vy = -SALTO
recompensa: xp 10, monedas 4
```

#### Escena
El botón grande dice «saltar», y Kira lo aprieta. Nada. —El salto es lo más lindo de este juego —dice {mentor}—:
no se mueve a Latita, se la tira para arriba y la gravedad hace el resto.

#### Gheco sugiere
Saltar es darle una velocidad hacia **arriba** (negativa). Va en los eventos, porque es una vez por apretada:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
    vy = -SALTO;
}
```
`&& enSuelo`: solo si está parada en el piso. La gravedad la frena, la hace bajar y el piso la para. El robot
va a apretar el espacio y mirar enseguida.

#### Desafío
Hacé que Latita salte con el espacio, solo si está parada en el piso.

#### Pasos
1. Buscá `/* acá: con el espacio salta, pero solo si está parada en el piso */` (en el `while` de los eventos).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y saltá. Probá apretar el espacio en el aire: no tiene que saltar de nuevo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: con el espacio salta, pero solo si está parada en el piso */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
tecla Espacio
cuadros 15
```

#### Estado
```
pixel 76 300
```

#### Salida esperada
```
── Estado ──
pixel 76 300: #3cc8b4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita salta, sube cada vez más despacio, se queda un instante arriba de todo y baja. ¡Clonc! Kira salta otra
vez, y otra. Gheco salta al mismo tiempo en la palma de Arcadia.

#### Imagen
- La pantalla de la máquina con el robotito de lata en el aire, arriba de todo de su salto, con una curva punteada que marca el camino.
- Kira aprieta el botón grande y redondo de saltar; Arcadia sonríe.
- Gheco salta en la palma de Arcadia al mismo tiempo que Latita.

### Micro-misión R08-N01-P4 · El salto corto

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Salto variable | en el KEY_UP del espacio, si vy < 0: vy = vy * 0.4
recompensa: xp 10, monedas 4
```

#### Escena
—En los buenos juegos de plataformas —dice {mentor}—, el jugador elige cuánto salta: un toquecito, un saltito;
apretado, un salto largo.

#### Gheco sugiere
Cuando se **suelta** el espacio llega otro evento: `SDL_EVENT_KEY_UP`. Si Latita todavía está subiendo
(`vy < 0`), le achicamos la velocidad:
```c
if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
    vy = vy * 0.4f;     /* le queda menos de la mitad del envión */
}
```
Si ya estaba bajando, no pasa nada. El robot va a apretar el espacio un ratito y soltarlo.

#### Desafío
Hacé que el salto se corte si se suelta el espacio mientras Latita sube.

#### Pasos
1. Buscá `/* acá: si suelta el espacio mientras sube, el salto se corta */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y probá un toquecito y un salto largo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            /* acá: si suelta el espacio mientras sube, el salto se corta */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Espacio
cuadros 6
soltar Espacio
cuadros 14
```

#### Estado
```
pixel 76 345
```

#### Salida esperada
```
── Estado ──
pixel 76 345: #3cc8b4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Un toquecito: un saltito. Apretado: un salto altísimo. Kira hace saltitos de alegría al mismo tiempo que
Latita. En la pantalla, el Fantasma del Fotograma no tiene dónde esconderse: ahora todo cae como tiene que
caer.

#### Imagen
- La pantalla de la máquina con dos curvas de salto del robotito de lata: una bajita y una alta.
- Una criatura de humo con forma de rollo de película se va flotando, enojada, lejos de la máquina.
- Kira hace saltitos de alegría; Arcadia aplaude; Gheco salta en el hombro de Kira.

## R08-N02 · El nivel de letras

```meta
tipo: tema
criatura: atraviesaparedes
padre: R08-N01
precio: 10
temas: juegos.colisiones
usa: col.matrices, prog.cadenas, prog.funciones, juegos.fisica
```

### Crónica

Latita corre y salta, pero el mundo es una sola línea de madera. —La montaña de verdad tiene escalones, plataformas
y pozos —dice {mentor}, y abre el código—. Está todo dibujado acá, con letras, como el laberinto del tren. Kira
prueba: Latita salta contra una plataforma y la atraviesa como si fuera de humo. El **Atraviesaparedes** se vino del
Tren Fantasma, escondido en un vagón.

### Objetivos

Dibujar el **nivel** a partir de un mapa de letras, que Latita **aterrice** arriba de los bloques y se dé un
**cabezazo** si los toca subiendo, que **no los atraviese** caminando y que **vuelva al principio** si se cae por un
pozo.

### Antes de empezar

El nodo anterior. De R07: el mapa dibujado con letras (N01). De R03: chocar y volver (N03).

### Explicación

#### El nivel, con letras
Como el laberinto: una fila por renglón, `#` es un bloque y el espacio es aire. Hay otras letras (`f`, `E`, `^`, `M`)
que vamos a usar en los próximos nodos; por ahora no se dibujan. Cada casilla mide 32 píxeles y el nivel tiene 40
columnas: el doble de ancho que la ventana. La otra mitad se va a ver cuando hagamos la cámara.

#### La función `toca`
Latita no ocupa una casilla justa: puede estar entre dos. `toca(caja, letra)` calcula qué columnas y qué filas toca
la caja (dividiendo por `TILE`) y se fija si alguna de esas casillas tiene la letra. Por ahora le preguntamos por
`'#'`, los bloques; más adelante, por otras.

#### Moverse de a un eje
El secreto de los juegos de plataformas: primero se mueve **de costado** y se arregla el choque; después **de arriba
a abajo** y se arregla el otro. Así se sabe siempre de qué lado vino el golpe.
- **De costado:** si al caminar quedó adentro de un bloque, vuelve a donde estaba.
- **De arriba a abajo:** si quedó adentro de un bloque y venía **bajando** (`vy > 0`), aterrizó: se la acomoda justo
  arriba de esa fila. Si venía **subiendo**, se dio un cabezazo: vuelve a donde estaba. En los dos casos, la
  velocidad se hace 0.
- **¿Está parada?** Se arma una rayita de 1 píxel justo debajo de los pies y se le pregunta a `toca` si pisa un
  bloque. Si pisa, `enSuelo` es `true` y puede saltar.

#### Los pozos
Abajo del mapa no hay nada. Si Latita se cae (su `y` pasa el borde de la ventana), vuelve al principio.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Chocar de a un eje es como se hacen las colisiones en casi todos los juegos de plataformas, desde los más viejos.
Y la función `toca` sirve para preguntar por cualquier letra del mapa: más adelante, pinches y banderas.

### Errores habituales

**Mover los dos ejes juntos y después mirar.** Si choca, no se sabe si fue de costado o desde arriba, y Latita se
engancha en los bordes de las plataformas.

**Acomodarla mal al aterrizar.** Si solo se vuelve atrás, queda flotando unos píxeles arriba del bloque. Por eso se
calcula la fila del bloque y se la pone justo encima.

**Olvidarse de `vy = 0` después del cabezazo.** Sigue empujando para arriba y queda pegada al techo.

**Atraviesaparedes: chocar solo al caer.** Si no se arregla el choque de costado, camina adentro de los bloques.

### Micro-misión R08-N02-P1 · El nivel

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Mapa de letras | for f hasta FILAS · for c hasta COLS · si MAPA[f][c] == '#': un bloque en (c * TILE, f * TILE)
recompensa: xp 10, oro 10
```

#### Escena
{mentor} señala el código: renglones y renglones de numerales y espacios. —Es la montaña —dice—. Falta
dibujarla.

#### Gheco sugiere
Como las paredes del laberinto: dos `for` que pasan por todas las casillas, y un bloque de madera donde hay un
`#`:
```c
SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
for (int f = 0; f < FILAS; f++) {
    for (int c = 0; c < COLS; c++) {
        if (MAPA[f][c] == '#') {
            SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
            SDL_RenderFillRect(lapiz, &bloque);
        }
    }
}
```
Estas líneas reemplazan el piso de antes (borralo). Por ahora Latita sigue parándose en la línea del piso;
lo arreglamos en la que viene.

`TILE` es el tamaño de cada **baldosa** del nivel (en inglés, *tile*), en píxeles.

#### Desafío
Dibujá el nivel: un bloque de madera por cada # del mapa, en lugar del piso de antes.

#### Pasos
1. Buscá el comentario `/* acá: dibujar el nivel: un bloque de madera por cada # del mapa */` y borrá las tres líneas del piso de abajo.
2. En su lugar, escribí el color y los dos `for` de la sugerencia.
3. Tocá **Jugar**: tiene que verse el nivel con sus plataformas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        /* acá: dibujar el nivel: un bloque de madera por cada # del mapa */
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);   /* el piso de madera */
        SDL_FRect piso = { 0, PISO, 640, 480 - PISO };
        SDL_RenderFillRect(lapiz, &piso);
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 3
```

#### Estado
```
pixel 150 330
```

#### Salida esperada
```
── Estado ──
pixel 150 330: #b45a32
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
En la pantalla aparece la montaña: el piso con un pozo, un escalón, una plataforma en el aire. Latita la mira
desde abajo con la antena parada.

#### Imagen
- La pantalla de la máquina con un nivel de bloques de madera: piso, un escalón, una plataforma en el aire y un pozo, bajo un cielo violeta.
- Arcadia señala el código en una pantallita al costado; Kira mira el nivel con curiosidad.
- Gheco se sienta en el borde de la máquina, con las patitas colgando.

### Micro-misión R08-N02-P2 · Aterrizar

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Choque al bajar | si toca(latita, '#'): si vy > 0: latita.y = fila * TILE - latita.h · si no: cabezazo · vy = 0 · enSuelo = toca(pies, '#')
recompensa: xp 10, monedas 4
```

#### Escena
Kira lleva a Latita hasta el pozo… y Latita camina por el aire, sobre la línea del piso que ya no se ve.
—Ahora el piso son los bloques —dice {mentor}—: donde no hay bloque, no hay piso.

#### Gheco sugiere
Después de moverla de arriba a abajo, preguntamos si quedó adentro de un bloque:
```c
if (toca(latita, '#')) {
    if (vy > 0) {                                         /* venía bajando: aterrizó */
        int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
        latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
    } else {                                              /* venía subiendo: cabezazo */
        latita.y -= vy * dt;
    }
    vy = 0;
}
SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita debajo de los pies */
enSuelo = toca(pies, '#');
```
La última parte pregunta si hay un bloque **justo debajo de los pies**: si hay, está parada y puede saltar.
Todo esto reemplaza a `enSuelo = false` y al `if` del piso de antes (borralos). El robot va a caminar hasta
el pozo.

#### Desafío
Hacé que Latita aterrice arriba de los bloques y se dé un cabezazo si los toca subiendo.

#### Pasos
1. Buscá `/* acá: si choca con un bloque al bajar, se para arriba; si choca al subir, se da un cabezazo */` y borrá `enSuelo = false` y el `if` del piso de abajo.
2. En su lugar, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, saltá abajo de la plataforma y caminá hasta el pozo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        /* acá: si choca con un bloque al bajar, se para arriba; si choca al subir, se da un cabezazo */
        enSuelo = false;
        if (latita.y + latita.h > PISO) {     /* ¿se pasó del piso? */
            latita.y = PISO - latita.h;       /* se la acomoda justo arriba */
            vy = 0;
            enSuelo = true;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 150
soltar Derecha
cuadros 2
```

#### Estado
```
buscar #3cc8b4
```

#### Salida esperada
```
── Estado ──
buscar #3cc8b4: no está
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita salta abajo de la plataforma y se da un «tonc» en la cabeza. Después camina hasta el borde del pozo… y
se cae. —Bueno —dice Kira—, por lo menos ahora el pozo es un pozo.

#### Imagen
- La pantalla de la máquina con el robotito de lata cayendo por un pozo entre dos bloques de madera.
- Kira se tapa la boca; Arcadia se ríe.
- Gheco se asoma al borde del pozo de juguete con cuidado.

### Micro-misión R08-N02-P3 · Paredes de madera

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
criatura: atraviesaparedes
carta: Choque de costado | después de latita.x += vx * dt: si toca(latita, '#'): latita.x -= vx * dt
recompensa: xp 10, monedas 4
```

#### Escena
Latita llega al escalón… y lo atraviesa caminando, como si fuera de humo. Adentro del vidrio, el
Atraviesaparedes saluda.

#### Gheco sugiere
Primero de costado: justo después de moverla con `vx`, si quedó adentro de un bloque, vuelve:
```c
if (toca(latita, '#')) {
    latita.x -= vx * dt;     /* vuelve a donde estaba */
}
```
Como lo hacemos **antes** de moverla de arriba a abajo, sabemos que este choque fue de costado. Para subir al
escalón, hay que saltar. El robot va a caminar hacia el escalón.

#### Desafío
Hacé que Latita no atraviese los bloques caminando.

#### Pasos
1. Buscá `/* acá: si al caminar choca con un bloque, vuelve a donde estaba */` (justo después de `latita.x += vx * dt`).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y caminá contra el escalón. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        /* acá: si al caminar choca con un bloque, vuelve a donde estaba */

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 120
soltar Derecha
cuadros 2
```

#### Estado
```
buscar #3cc8b4
```

#### Salida esperada
```
── Estado ──
buscar #3cc8b4: x 326, y 386, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita llega al escalón y se frena, empujando con las dos manos. Kira la hace saltar: sube al escalón de un
brinco. El Atraviesaparedes golpea el vidrio desde adentro: otra vez encerrado.

#### Imagen
- La pantalla de la máquina con el robotito de lata frenado contra un escalón de madera, empujando con las manos.
- Una criatura de gelatina translúcida golpea el vidrio desde adentro de la pantalla, encerrada.
- Kira sonríe; Arcadia asiente; Gheco empuja una pared de juguete imitando a Latita.

### Micro-misión R08-N02-P4 · El pozo

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Volver al principio | si latita.y > 480: latita.x = 64, latita.y = 100, vy = 0
recompensa: xp 10, monedas 4
```

#### Escena
Latita se cae por el pozo… y sigue cayendo, para siempre, abajo de la pantalla. Kira espera. Nada. —Hay que
sacarla de ahí —dice {mentor}—. Por ahora, que vuelva al principio.

#### Gheco sugiere
Si su `y` pasa el borde de abajo de la ventana (480), ya se cayó. La devolvemos adonde arrancó:
```c
if (latita.y > 480) {
    latita.x = 64;
    latita.y = 100;
    vy = 0;
}
```
Más adelante caerse va a costar caro; por ahora, vuelve. El robot va a saltar el escalón y caerse por el pozo.

#### Desafío
Hacé que Latita vuelva al principio si se cae por un pozo.

#### Pasos
1. Buscá `/* acá: si se cae por un pozo, vuelve al principio */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y tirate al pozo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        /* acá: si se cae por un pozo, vuelve al principio */

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 70
soltar Derecha
cuadros 60
```

#### Estado
```
buscar #3cc8b4
```

#### Salida esperada
```
── Estado ──
buscar #3cc8b4: x 125, y 258, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */

#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita se cae por el pozo… y aparece arriba, en el principio, cayendo desde el cielo con la antena para
arriba. Aterriza, se sacude y mira a Kira como diciendo «otra vez». Kira se ríe.

#### Imagen
- La pantalla de la máquina con el robotito de lata cayendo desde arriba al principio del nivel, con una flechita curva desde el pozo.
- Kira se ríe; Arcadia levanta el pulgar.
- Gheco sostiene una cuerda de juguete como para rescatar a alguien.

## R08-N03 · La cámara

```meta
tipo: tema
criatura: glitch
padre: R08-N02
precio: 10
temas: juegos.camara
usa: col.matrices, juegos.colisiones, juegos.fisica
```

### Crónica

Kira lleva a Latita por arriba del escalón, salta el pozo… y Latita se va de la pantalla por la derecha. Se oye un
«clonc» lejano, del otro lado del vidrio, donde nadie la ve. —La montaña es más ancha que la máquina —dice
{mentor}—. Hace falta una **cámara** que la siga. En el borde de la pantalla, un cuadradito corrido parpadea: el
**Glitch** se metió en el dibujo, justo donde más se nota.

### Objetivos

Hacer una **cámara** que siga a Latita y **corra** todo el dibujo, que **no muestre** lo que hay afuera del nivel,
un **fondo lejano** que se mueve más despacio y juntar las **fichas** del nivel.

### Antes de empezar

El nodo anterior. De R07: una matriz de `bool` para lo que se junta (N01). De R06: `SDL_clamp` (N01).

### Explicación

#### Qué es la cámara
El nivel mide 40 casillas (1280 píxeles) y la ventana, 640. La cámara es un número, `camara`: cuántos píxeles del
nivel quedan **a la izquierda** de la ventana. Si vale 300, lo que está en la `x` 300 del nivel se dibuja en la 0 de
la ventana.

#### Correr el dibujo, no el mundo
Latita y los bloques siguen teniendo su `x` **del nivel**: los choques no cambian nada. Solo al **dibujar** se les
resta la cámara: `c * TILE - camara`. Así la cámara es solo una forma de mirar.

#### Seguir a Latita
Para que Latita quede en el medio de la ventana, la cámara se pone 320 píxeles antes de su centro:
`latita.x + latita.w / 2 - 320`. Con `SDL_clamp` la cámara no baja de 0 (el principio del nivel) ni pasa de
`COLS * TILE - 640` (el final): así nunca se ve el vacío de afuera.

#### El fondo lejano
Las cosas lejanas se mueven más despacio cuando uno camina (las montañas, desde un auto). Si las torres del fondo se
corren la **mitad** que la cámara, parecen lejanas. Es un truco de dibujo, nada más: las torres no chocan con nada.

#### Las fichas
Como las chispas del tren: una matriz de `bool` que empieza en `true` donde el mapa tiene una `f`. Si en la casilla
del medio de Latita hay una ficha, la junta. El contador de fichas se dibuja **sin** restar la cámara: queda quieto
en la ventana, como un cartel pegado al vidrio.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

La cámara es lo que permite hacer mundos más grandes que la pantalla: niveles largos, mapas que se recorren, ciudades
enteras. Y el fondo lejano es el truco más viejo para que un juego en dos dimensiones parezca tener profundidad.

### Errores habituales

**Restarle la cámara a la `x` de Latita.** Si se cambia su posición en lugar de su dibujo, los choques se rompen: la
cámara se resta **solo al dibujar**.

**Glitch: olvidarse de restarla en algo.** Ese algo queda pegado a la ventana mientras todo lo demás se mueve.

**La cámara sin tope.** Al principio del nivel muestra el vacío de la izquierda, y al final, el de la derecha.

**Correr el contador con la cámara.** Se va de la pantalla apenas se camina.

### Micro-misión R08-N03-P1 · Seguir a Latita

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Cámara | camara = latita.x + latita.w / 2 - 320 · al dibujar: c * TILE - camara · dibujo.x -= camara
recompensa: xp 10, oro 10
```

#### Escena
Latita se va por la derecha de la pantalla y no vuelve. —La cámara es un número —dice {mentor}—: cuánto del
nivel queda a la izquierda. Todo se dibuja corrido por ese número.

#### Gheco sugiere
Son tres lugares. Primero, la cámara se acomoda para que Latita quede en el medio:
```c
camara = latita.x + latita.w / 2 - 320;
```
Después, al dibujar cada bloque, se le resta la cámara a la `x`:
```c
SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
```
Y Latita se dibuja con una **copia** corrida (su `x` de verdad no se toca, para que los choques sigan andando):
```c
SDL_FRect dibujo = latita;
dibujo.x -= camara;
SDL_RenderFillRect(lapiz, &dibujo);
```
Las fichas ya restan la cámara. El robot va a caminar, saltar el escalón y seguir.

#### Desafío
Hacé que la cámara siga a Latita y que los bloques y Latita se dibujen corridos por la cámara.

#### Pasos
1. Buscá `/* acá: la cámara sigue a Latita: la deja en el medio de la ventana */` y escribí la cuenta de la cámara.
2. Buscá `/* acá: cada bloque se dibuja corrido por la cámara */`: borrá el renglón del bloque de abajo y escribí el que resta `camara`.
3. Buscá `/* acá: Latita también se dibuja corrida por la cámara */`: borrá el renglón de abajo y escribí la copia `dibujo`.
4. Tocá **Jugar** y caminá hacia la derecha. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        /* acá: la cámara sigue a Latita: la deja en el medio de la ventana */

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    /* acá: cada bloque se dibuja corrido por la cámara */
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        /* acá: Latita también se dibuja corrida por la cámara */
        SDL_RenderFillRect(lapiz, &latita);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
soltar Derecha
cuadros 2
```

#### Estado
```
buscar #3cc8b4
```

#### Salida esperada
```
── Estado ──
buscar #3cc8b4: x 308, y 386, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        camara = latita.x + latita.w / 2 - 320;

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita camina y la pantalla la acompaña: los bloques pasan hacia atrás y ella queda siempre en el medio. Kira
la lleva hasta la otra punta del nivel, donde flamea una bandera.

#### Imagen
- La pantalla de la máquina con el robotito de lata en el medio y los bloques de madera pasando hacia atrás, con rayitas de movimiento.
- Kira camina al lado de la máquina como acompañando a Latita; Arcadia sostiene una cámara de fotos antigua de juguete.
- Gheco mira por un marquito de cartón como si fuera una cámara.

### Micro-misión R08-N03-P2 · Hasta el borde

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Tope | camara = SDL_clamp(camara, 0, COLS * TILE - 640)
recompensa: xp 10, monedas 4
```

#### Escena
Al principio del nivel, la pantalla muestra un pedazo negro a la izquierda, antes de la primera pared. —Eso es
afuera de la montaña —dice {mentor}—. Ahí no hay nada que ver.

#### Gheco sugiere
Con `SDL_clamp` la cámara queda entre el principio y el final del nivel:
```c
camara = SDL_clamp(camara, 0, COLS * TILE - 640);
```
`COLS * TILE` es el ancho del nivel (1280): la cámara llega como mucho a 640, y ahí se ve la última pantalla
entera. Va justo después de la cuenta de la cámara. El robot va a mirar el principio.

#### Desafío
Hacé que la cámara no muestre lo que hay afuera del nivel.

#### Pasos
1. Buscá `/* acá: que la cámara no muestre lo que hay afuera del nivel */`.
2. Debajo, escribí el `SDL_clamp` de la sugerencia.
3. Tocá **Jugar**: al principio, la pared de la izquierda tiene que estar pegada al borde. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        camara = latita.x + latita.w / 2 - 320;
        /* acá: que la cámara no muestre lo que hay afuera del nivel */

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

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
pixel 10 440
```

#### Salida esperada
```
── Estado ──
pixel 10 440: #b45a32
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La pared de la izquierda queda pegada al borde de la pantalla, y Latita arranca más cerca del principio. La
cámara empieza a moverse recién cuando Latita llega al medio.

#### Imagen
- La pantalla de la máquina con el principio del nivel bien encuadrado: la pared de madera pegada al borde izquierdo.
- Arcadia acomoda el marco de la pantalla con las dos manos; Kira asiente.
- Gheco pone una regla de juguete contra el borde de la pantalla.

### Micro-misión R08-N03-P3 · Las torres lejanas

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Fondo lejano | torre en m * 260 - camara / 2
recompensa: xp 10, monedas 4
```

#### Escena
Detrás del nivel se ven las torres de la montaña rusa, pero quietas, pegadas al vidrio como una calcomanía.
—Lo que está lejos se mueve más despacio —dice {mentor}—. Mirá por la ventanilla de un tren.

#### Gheco sugiere
Las torres se dibujan con la cámara, pero solo **la mitad**:
```c
SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
```
Cuando los bloques se corren 100 píxeles, las torres se corren 50: parecen lejanas. Reemplaza al renglón de la
torre de antes (borralo). El robot va a caminar y saltar el escalón.

#### Desafío
Hacé que las torres del fondo se corran la mitad que la cámara.

#### Pasos
1. Buscá `/* acá: las torres se corren la mitad que la cámara: así parecen lejanas */` y borrá el renglón de la torre de abajo.
2. En su lugar, escribí el de la sugerencia.
3. Tocá **Jugar** y caminá: las torres tienen que moverse más despacio que los bloques. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            /* acá: las torres se corren la mitad que la cámara: así parecen lejanas */
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
soltar Derecha
cuadros 2
```

#### Estado
```
pixel 100 250
```

#### Salida esperada
```
── Estado ──
pixel 100 250: #281e50
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Ahora, al caminar, las torres se quedan atrás despacito y la montaña parece tener fondo de verdad. Kira se
acerca a la pantalla para ver mejor. —Parece que se puede meter la mano —dice.

#### Imagen
- La pantalla de la máquina con los bloques de madera adelante y las torres violetas de la montaña rusa atrás, más chicas y lejanas.
- Kira se acerca mucho a la pantalla, asombrada; Arcadia sonríe.
- Gheco estira la mano hacia la pantalla como queriendo tocar las torres.

### Micro-misión R08-N03-P4 · Las fichas

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Juntar | fc = (latita.x + latita.w / 2) / TILE · ff = (latita.y + latita.h / 2) / TILE · si ficha[ff][fc]: false, fichas++
recompensa: xp 10, monedas 4
```

#### Escena
Por todo el nivel hay fichas de la ciudad, doradas, flotando. Latita pasa por arriba de una y la ficha sigue
ahí. —Las fichas son para juntar —dice {mentor}—. Y el contador, pegado al vidrio.

#### Gheco sugiere
Como las chispas del tren: se mira la casilla del **medio** de Latita y, si tiene una ficha, se la junta:
```c
int fc = (int)((latita.x + latita.w / 2) / TILE);   /* la columna del medio de Latita */
int ff = (int)((latita.y + latita.h / 2) / TILE);   /* la fila del medio */
if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
    ficha[ff][fc] = false;
    fichas++;
}
```
`ff >= 0 && ff < FILAS`: cuando salta muy alto o se cae, la fila puede quedar afuera del mapa. El contador ya
se dibuja, sin la cámara. El robot va a caminar por arriba de la primera ficha.

#### Desafío
Hacé que Latita junte la ficha de la casilla donde está su medio y que se cuente.

#### Pasos
1. Buscá `/* acá: si en la casilla del medio de Latita hay una ficha, la junta */`.
2. Debajo, escribí las dos cuentas y el `if` de la sugerencia.
3. Tocá **Jugar** y juntá fichas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        /* acá: si en la casilla del medio de Latita hay una ficha, la junta */

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Derecha
cuadros 40
soltar Derecha
cuadros 2
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 1
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita pasa por la ficha y la ficha desaparece con un brillo: arriba, el contador dice 1. Kira la lleva a buscar
las de la plataforma. El Glitch, sin cuadradito para correr, se aburre y se va.

#### Imagen
- La pantalla de la máquina con el robotito de lata juntando una ficha dorada que brilla, sobre el piso de madera.
- Kira cuenta con los dedos; Arcadia le muestra una ficha de verdad de su chaleco.
- Gheco hace equilibrio con una ficha dorada en la cabeza.

## R08-N04 · Los Resortines

```meta
tipo: tema
criatura: atraviesaparedes
padre: R08-N03
precio: 10
temas: juegos.ia
usa: col.registros, mem.punteros, juegos.colisiones, juegos.camara
```

### Crónica

En el mapa hay unas letras `E` que nadie dibuja. —Son los **Resortines** —dice {mentor}—, los ayudantes del Robot
Maestro: unos robotitos con un resorte en lugar de piernas, que patrullan la montaña de acá para allá. No son malos,
pero son muy distraídos: si te chocan, te hacen saltar. Kira los pone en el juego y salen caminando… derecho hacia
afuera del nivel, atravesando todo. El **Atraviesaparedes** encontró otra puerta.

### Objetivos

Poner a los **Resortines** del mapa en un arreglo de `struct`, hacerlos **caminar**, que den **media vuelta** al
chocar con un bloque y al llegar al **borde** de una plataforma, y que si tocan a Latita le saquen **energía** y la
hagan parpadear.

### Antes de empezar

El nodo anterior. De R07: un arreglo de `struct` y un puntero a cada uno (N03). De R06: el parpadeo y el golpe
(N05).

### Explicación

#### Los enemigos salen del mapa
Cada `E` del mapa es un Resortín. Al empezar, dos `for` recorren el mapa y, por cada `E`, llenan el próximo lugar del
arreglo `enemigos` y suman uno a `cuantos`. `(SDL_FRect){ x, y, ancho, alto }` arma una caja ahí mismo, para
guardarla de una vez. Así, para agregar un enemigo al nivel, alcanza con escribir una `E`.

#### Patrullar
Cada Resortín camina con su `vx`. Como Latita, si al moverse quedó adentro de un bloque, vuelve; pero además **da
media vuelta**: `vx = -vx`. Con eso va y viene entre dos paredes.

#### No caerse de las plataformas
Un Resortín arriba de una plataforma llegaría al borde y seguiría caminando por el aire. Antes de seguir, se fija si
hay piso **adelante**: arma un puntito justo debajo de su pie de adelante (el de la derecha si va a la derecha, el de
la izquierda si va a la izquierda) y le pregunta a `toca` si es un bloque. Si no hay bloque, media vuelta.

#### La energía y el parpadeo
Si un Resortín toca a Latita, ella pierde un punto de energía, da un saltito para atrás (`vy = -350`) y parpadea un
segundo y medio. Mientras parpadea (`herida > 0`), nada la lastima: si no, un mismo Resortín le sacaría energía en
cada cuadro.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Ir y venir dando media vuelta en las paredes y en los bordes es la manera de moverse de la mayoría de los enemigos de
los juegos de plataformas. Con dos preguntas, chocar y mirar adelante, ya parecen tener cabeza.

### Errores habituales

**Mirar el piso debajo del medio.** Cuando el medio llega al borde, ya tiene medio cuerpo en el aire: se mira debajo
del pie **de adelante**.

**Olvidarse del lado.** Si siempre se mira a la derecha, al ir a la izquierda se cae igual.

**Perder toda la energía de un golpe.** Sin `herida`, un Resortín que la toca resta energía 60 veces por segundo.

**Atraviesaparedes: no dar media vuelta.** Si solo vuelve atrás, se queda pegado a la pared para siempre.

### Micro-misión R08-N04-P1 · A patrullar

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Caminar | e->caja.x += e->vx * dt
recompensa: xp 10, oro 10
```

#### Escena
Los Resortines están en el nivel, rosados y con su resorte, pero quietos como estatuas. —Están esperando la
orden —dice {mentor}—: a caminar.

#### Gheco sugiere
Ya está el arreglo `enemigos`, lleno desde las `E` del mapa, y el `for` que pasa por cada uno con un puntero
`e`. Cada uno camina con su `vx` (empiezan en -60: a la izquierda):
```c
e->caja.x += e->vx * dt;
```
`e->caja.x` es la `x` de la caja del enemigo al que apunta `e`. El robot va a esperar un segundo.

#### Desafío
Hacé que cada Resortín camine con su velocidad.

#### Pasos
1. Buscá el comentario `/* acá: cada Resortín camina */` (en el `for` de los enemigos).
2. Debajo, escribí el renglón de la sugerencia.
3. Tocá **Jugar** y mirá a los Resortines. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            /* acá: cada Resortín camina */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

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
pixel 210 400
```

#### Salida esperada
```
── Estado ──
pixel 210 400: #e65a8c
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Los Resortines arrancan a caminar, boing, boing… y se van derecho, atravesando paredes y saliendo por el borde.
Uno se pierde por la izquierda de la pantalla.

#### Imagen
- La pantalla de la máquina con robotitos rosados con un resorte en lugar de piernas, caminando por el nivel de madera.
- Kira se ríe; Arcadia mira, curiosa.
- Gheco rebota en la palma de Arcadia imitando el resorte.

### Micro-misión R08-N04-P2 · Media vuelta

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Pared | si toca(e->caja, '#'): e->caja.x -= e->vx * dt · e->vx = -e->vx
recompensa: xp 10, monedas 4
```

#### Escena
El Resortín del piso atraviesa la pared de la izquierda y se va del nivel. —Que vuelva —dice {mentor}—. Que
choque y pegue la vuelta.

#### Gheco sugiere
Como Latita: si después de moverse quedó adentro de un bloque, vuelve. Y además cambia de dirección:
```c
if (toca(e->caja, '#')) {
    e->caja.x -= e->vx * dt;   /* vuelve a donde estaba */
    e->vx = -e->vx;            /* media vuelta */
}
```
`-e->vx`: si iba a -60 pasa a 60, y al revés. El robot va a esperar que llegue a la pared.

#### Desafío
Hacé que un Resortín que choca con un bloque vuelva atrás y dé media vuelta.

#### Pasos
1. Buscá `/* acá: si choca con un bloque, vuelve y da media vuelta */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y mirá cómo vuelve. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            /* acá: si choca con un bloque, vuelve y da media vuelta */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 300
```

#### Estado
```
pixel 110 400
```

#### Salida esperada
```
── Estado ──
pixel 110 400: #e65a8c
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Resortín llega a la pared, rebota con un «boing» y vuelve caminando. Va y viene, va y viene, como un
guardia aburrido.

#### Imagen
- La pantalla de la máquina con un robotito rosado de resorte rebotando contra una pared de madera, con una flecha curva de vuelta.
- Una criatura de gelatina translúcida, encerrada, mira desde adentro del vidrio con fastidio.
- Kira aplaude; Gheco hace de guardia con un palito al hombro.

### Micro-misión R08-N04-P3 · El borde

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Mirar adelante | adelante = un puntito debajo del pie de adelante · si !toca(adelante, '#'): e->vx = -e->vx
recompensa: xp 10, monedas 4
```

#### Escena
El Resortín de la plataforma llega al borde… y sigue caminando por el aire, tan tranquilo. —Distraído —dice
{mentor}—. Antes de dar un paso, hay que mirar si hay piso.

#### Gheco sugiere
Un puntito de 1 × 1 justo debajo del pie **de adelante**: si va a la derecha, el borde derecho de la caja; si
va a la izquierda, un píxel antes del borde izquierdo:
```c
SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
if (!toca(adelante, '#')) {     /* ¿no hay piso adelante? */
    e->vx = -e->vx;
}
```
`condición ? a : b` elige `a` si la condición es verdadera y `b` si no: es un `if` chiquito, dentro de una
cuenta. El robot va a mirar la plataforma un rato.

#### Desafío
Hacé que un Resortín dé media vuelta si adelante de su pie no hay piso.

#### Pasos
1. Buscá `/* acá: si adelante no hay piso, da media vuelta */`.
2. Debajo, escribí el puntito `adelante` y el `if` de la sugerencia.
3. Tocá **Jugar** y mirá al Resortín de la plataforma. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            /* acá: si adelante no hay piso, da media vuelta */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 300
```

#### Estado
```
pixel 205 305
```

#### Salida esperada
```
── Estado ──
pixel 205 305: #e65a8c
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Resortín llega al borde de la plataforma, mira para abajo, se asusta un poquito y pega la vuelta. Va y viene
sin caerse nunca. Gheco le hace un saludo militar.

#### Imagen
- La pantalla de la máquina con un robotito rosado de resorte frenando en el borde de una plataforma de madera en el aire.
- Kira suspira aliviada; Arcadia sonríe.
- Gheco hace un saludo militar al robotito de la pantalla.

### Micro-misión R08-N04-P4 · El choque

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Golpe | si herida <= 0 y SDL_HasRectIntersectionFloat(&e->caja, &latita): energia--, herida = 1.5, vy = -350
recompensa: xp 10, monedas 4
```

#### Escena
Un Resortín pasa por arriba de Latita y no pasa nada: ni un empujón. —Son distraídos —dice {mentor}—, pero si te
chocan, te hacen saltar. Y eso cansa.

#### Gheco sugiere
Si un Resortín toca a Latita (y ella no está parpadeando), pierde energía, salta para atrás y parpadea:
```c
if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
    energia--;
    herida = 1.5f;     /* segundo y medio de parpadeo */
    vy = -350;         /* el saltito del susto */
}
```
`herida` ya baja con `dt` y el parpadeo ya se dibuja. Sin `herida <= 0`, la tocaría 60 veces por segundo. El
robot va a quedarse quieto y esperar al Resortín.

#### Desafío
Hacé que si un Resortín toca a Latita, ella pierda energía, salte para atrás y parpadee.

#### Pasos
1. Buscá `/* acá: si toca a Latita, ella pierde energía y salta para atrás */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y dejate chocar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            /* acá: si toca a Latita, ella pierde energía y salta para atrás */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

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
textos: FICHAS 0 | ENERGIA 4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
¡Boing! El Resortín choca a Latita, que da un saltito y parpadea, y la energía baja a 4. El Resortín sigue
caminando como si nada, silbando. —Distraído —repite Arcadia.

#### Imagen
- La pantalla de la máquina con el robotito de lata dando un saltito de susto, parpadeando, al lado de un robotito rosado de resorte.
- Kira hace una mueca; Arcadia se ríe con la mano en la boca.
- Gheco da un saltito de susto en el hombro de Kira.

## R08-N05 · El cañoncito

```meta
tipo: tema
criatura: fuga_texturas
padre: R08-N04
precio: 10
temas: col.registros
usa: col.arrays, juegos.colisiones, juegos.camara, juegos.entrada
```

### Crónica

Latita tiene un brazo que nunca usa: un cañoncito de lata, chiquito, que tira burbujas de luz. —Las burbujas no
lastiman —explica {mentor}—: a los Resortines los hacen dormir una siesta. Kira prueba el botón y… la máquina se
traba un poquito, y otro poquito más. Cada disparo arma una burbuja nueva y nadie la borra nunca: la **Fuga de
Texturas** se las está comiendo en la oscuridad.

### Objetivos

Que Latita **mire** hacia donde camina, que **dispare** con la X usando un arreglo de balas que se **reusan**, que las
balas **se apaguen** al salir de la ventana o chocar, y que **duerman** a los Resortines que tocan.

### Antes de empezar

El nodo anterior. De R06: las piletas de balas con `viva` y el `break` (N02).

### Explicación

#### Hacia dónde mira
Hasta ahora Latita no tenía frente. `mira` vale 1 si mira a la derecha y -1 si mira a la izquierda; cambia cuando
camina y se queda como estaba cuando se para. El cañoncito se dibuja de ese lado.

#### Las balas: una pileta
Como en el juego de naves: tres balas en un arreglo, cada una con `viva`. Disparar es buscar la primera **apagada**,
ponerla en el cañón, darle velocidad hacia donde mira (`mira * 500`) y prenderla; el `break` corta la búsqueda para
no prender las tres juntas. Si las tres están volando, no sale nada: hay que esperar.

#### Apagarlas a tiempo
Una bala que sale de la **ventana** (no del nivel: con la cámara, la ventana va de `camara` a `camara + 640`) o que
choca con un bloque se apaga y queda libre para el próximo disparo. Si no se apagara nunca, a los tres disparos se
acabarían las balas.

#### Dormir a un Resortín
Para cada bala viva y cada Resortín despierto, si las cajas se tocan, los dos se apagan y suma 100 puntos. Son dos
`for`, uno adentro del otro: todas las balas contra todos los Resortines.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Reusar un puñado de balas en lugar de crear una nueva en cada disparo es como trabajan los juegos que tiran mucho:
la memoria no crece y el juego no se traba nunca.

### Errores habituales

**Disparar sin `break`.** Se prenden las tres balas juntas, una arriba de la otra.

**Apagarla al salir del nivel.** Con la cámara, una bala puede seguir viva mucho después de salir de la ventana, y
las balas se acaban sin que se vea por qué.

**Mirar solo cuando camina a la derecha.** Si `mira` no cambia a -1, siempre dispara para el mismo lado.

**Fuga de Texturas: no apagar nunca.** Las balas quedan volando fuera de la pantalla para siempre y no se puede
volver a disparar.

### Micro-misión R08-N05-P1 · Mirar

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Frente | flecha izquierda: mira = -1 · flecha derecha: mira = 1
recompensa: xp 10, oro 10
```

#### Escena
Kira lleva a Latita para la izquierda… y el cañoncito sigue del lado derecho, apuntando para atrás. —Latita
tiene que mirar hacia donde va —dice {mentor}.

#### Gheco sugiere
Adentro de cada `if` de las flechas, además de la velocidad, se anota hacia dónde mira:
```c
if (teclas[SDL_SCANCODE_LEFT]) {
    vx = -VELOCIDAD;
    mira = -1;
}
if (teclas[SDL_SCANCODE_RIGHT]) {
    vx = VELOCIDAD;
    mira = 1;
}
```
Cuando suelta las flechas, `mira` se queda como estaba: sigue mirando para el último lado. El cañoncito ya se
dibuja del lado de `mira`. El robot va a caminar un poquito a la izquierda.

#### Desafío
Hacé que Latita mire hacia el lado al que camina.

#### Pasos
1. Buscá los dos comentarios `/* acá: mira a la izquierda */` y `/* acá: mira a la derecha */`.
2. Debajo de cada uno, escribí `mira = -1;` o `mira = 1;`.
3. Tocá **Jugar** y caminá para los dos lados. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            /* acá: mira a la izquierda */
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            /* acá: mira a la derecha */
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
apretar Izquierda
cuadros 5
soltar Izquierda
cuadros 2
```

#### Estado
```
pixel 42 400
```

#### Salida esperada
```
── Estado ──
pixel 42 400: #288c82
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita da media vuelta y el cañoncito queda adelante, del lado del que camina. Cuando se para, sigue mirando
para el mismo lado, atenta.

#### Imagen
- La pantalla de la máquina con el robotito de lata mirando a la izquierda, con su cañoncito adelante.
- Kira gira la cabeza para el mismo lado que Latita; Arcadia sonríe.
- Gheco gira en la palma de Arcadia mirando para el otro lado.

### Micro-misión R08-N05-P2 · Burbujas de luz

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Disparo | X: for b: si !balas[b].viva: x en el cañón, y, vx = mira * 500, viva = true, break
recompensa: xp 10, monedas 4
```

#### Escena
El cañoncito está listo, pero la X no hace nada. —Tres burbujas —dice {mentor}—, siempre las mismas. Cuando
disparás, sale la primera que esté libre.

#### Gheco sugiere
En los eventos, con la X se busca una bala **apagada** y se la prende en el cañón:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
    for (int b = 0; b < BALAS; b++) {
        if (!balas[b].viva) {
            balas[b].x = latita.x + (mira > 0 ? latita.w : -8);   /* en el cañón */
            balas[b].y = latita.y + 10;
            balas[b].vx = mira * 500;                            /* hacia donde mira */
            balas[b].viva = true;
            break;                                               /* una sola */
        }
    }
}
```
Por ahora la burbuja queda quieta en el cañón: la hacemos volar en la que viene. El robot va a apretar la X.

#### Desafío
Hacé que con la X se prenda una bala apagada en el cañón de Latita.

#### Pasos
1. Buscá `/* acá: con la X dispara: busca una bala apagada y la prende en el cañón */` (en el `while` de los eventos).
2. Debajo, escribí el `if` con el `for` de la sugerencia.
3. Tocá **Jugar** y apretá la X. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            /* acá: con la X dispara: busca una bala apagada y la prende en el cañón */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
tecla X
cuadros 3
```

#### Estado
```
buscar #fff078
```

#### Salida esperada
```
── Estado ──
buscar #fff078: x 88, y 396, ancho 8, alto 8
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
En la punta del cañoncito aparece una burbuja de luz amarilla, quieta, flotando. Kira aprieta la X dos veces
más: aparecen dos burbujas más, una adentro de la otra. A la cuarta, nada.

#### Imagen
- La pantalla de la máquina con el robotito de lata y una burbuja de luz amarilla quieta en la punta de su cañoncito.
- Kira aprieta un botón con una X dibujada; Arcadia cuenta tres con los dedos.
- Gheco sopla una burbuja de jabón de juguete.

### Micro-misión R08-N05-P3 · Que vuelen

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
criatura: fuga_texturas
carta: Avanzar y apagar | x += vx * dt · si sale de la ventana (camara … camara + 640) o toca un bloque: viva = false
recompensa: xp 10, monedas 4
```

#### Escena
Las tres burbujas están quietas en el cañón y la cuarta no sale. En la oscuridad del costado, la Fuga de
Texturas se relame. —Tienen que volar —dice {mentor}—, y apagarse cuando se van, para volver a usarlas.

#### Gheco sugiere
En el `for` de las balas, cada una viva avanza con su `vx`. Si salió de la **ventana** o chocó con un bloque, se
apaga:
```c
balas[b].x += balas[b].vx * dt;
SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
    balas[b].viva = false;
}
```
La ventana va de `camara` a `camara + 640`: se mira contra la ventana, no contra el nivel. El robot va a
disparar y mirar enseguida.

#### Desafío
Hacé que cada bala avance y se apague si sale de la ventana o choca con un bloque.

#### Pasos
1. Buscá `/* acá: la bala avanza; si sale de la ventana o choca con un bloque, se apaga */`.
2. Debajo, escribí el avance, la `caja` y el `if` de la sugerencia.
3. Tocá **Jugar** y disparé muchas veces: nunca se tienen que acabar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            /* acá: la bala avanza; si sale de la ventana o choca con un bloque, se apaga */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
tecla X
cuadros 4
```

#### Estado
```
buscar #fff078
```

#### Salida esperada
```
── Estado ──
buscar #fff078: x 131, y 396, ancho 8, alto 8
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Las burbujas salen volando, chocan contra el escalón y se apagan con un «plop». Kira dispara diez, veinte,
cincuenta veces: nunca se acaban. La Fuga de Texturas se queda sin nada que comer y se va, refunfuñando.

#### Imagen
- La pantalla de la máquina con burbujas de luz amarilla volando en fila desde el cañoncito del robotito de lata.
- Una criatura de humo oscuro con forma de gotas se aleja enojada por el costado de la máquina.
- Kira aprieta el botón muchas veces, divertida; Gheco atrapa una burbuja de jabón.

### Micro-misión R08-N05-P4 · La siesta

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Bala contra Resortín | for i: si viva y vivo y se tocan: bala y Resortín apagados, puntos += 100
recompensa: xp 10, monedas 4
```

#### Escena
Las burbujas atraviesan a los Resortines como si fueran de aire. —Cuando una burbuja de luz toca a un Resortín
—dice {mentor}—, se duerme una siesta. Y eso vale puntos.

#### Gheco sugiere
Adentro del `for` de las balas, otro `for` con todos los Resortines. Si la bala está viva, el Resortín
despierto y se tocan, los dos se apagan:
```c
for (int i = 0; i < cuantos; i++) {
    if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
        balas[b].viva = false;
        enemigos[i].vivo = false;     /* a dormir la siesta */
        puntos += 100;
    }
}
```
`balas[b].viva` se pregunta de nuevo porque, si ya durmió a uno, la bala está apagada y no puede dormir a otro.
El robot va a disparar al Resortín del piso.

#### Desafío
Hacé que una bala que toca a un Resortín se apague, lo duerma y sume 100 puntos.

#### Pasos
1. Buscá `/* acá: si la bala toca a un Resortín, los dos se apagan y suma 100 puntos */`.
2. Debajo, escribí el `for` con el `if` de la sugerencia.
3. Tocá **Jugar** y dormí a los Resortines. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            /* acá: si la bala toca a un Resortín, los dos se apagan y suma 100 puntos */
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 60
tecla X
cuadros 40
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | ENERGIA 5 | PUNTOS 100
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La burbuja toca al Resortín, que bosteza, se acurruca y desaparece con un «zzz». Arriba, los puntos dicen 100.
Kira duerme al de la plataforma de un salto y un disparo. —Siesta para todos —dice Arcadia.

#### Imagen
- La pantalla de la máquina con un robotito rosado de resorte bostezando y quedándose dormido, rodeado de una burbuja de luz.
- Kira festeja con el puño en alto; Arcadia se ríe.
- Gheco se hace el dormido con una almohadita de juguete.

## R08-N06 · Menú, pinches y la cima

```meta
tipo: tema
criatura: bucle_eterno
padre: R08-N05
precio: 10
temas: juegos.estados
usa: juegos.sonido, prog.funciones, juegos.colisiones
```

### Crónica

Kira se cae al pozo por décima vez y Latita vuelve al principio, como si nada. Se queda sin energía y sigue
corriendo, con -1, -2, -3. Y cuando llega a la bandera del final, tampoco pasa nada: el juego no termina nunca. El
aro de luz del **Bucle Eterno** da vueltas alrededor de la montaña rusa. —Como todos los juegos de la ciudad —dice
{mentor}—: un menú, los pinches que pinchan, un final para ganar y otro para perder, y la revancha.

### Objetivos

Ordenar el juego con **estados** (menú, jugando, perdiste y ganaste), que los **pinches** quiten energía, **perder**
al caerse o quedarse sin energía, **ganar** al tocar la bandera y volver a jugar con la **R**.

### Antes de empezar

El nodo anterior. De R07: los estados, `dt = 0` y la revancha (N05). De R01: el pitido (N09).

### Explicación

#### Cuatro estados
`MENU`, `JUGANDO`, `PERDISTE` y `GANASTE`. Fuera de la partida se pone `dt = 0`: la gravedad, los Resortines y las
balas quedan quietos con una sola línea.

#### Los pinches
`toca` sirve para cualquier letra: `toca(latita, '^')` dice si Latita está tocando unos pinches. Si los toca, pasa lo
mismo que con un Resortín: pierde energía, salta (más alto) y parpadea.

#### Dos finales
Se pierde al quedarse **sin energía** y al **caerse** por un pozo (caerse deja la energía en 0). Se gana al tocar la
**bandera**: otra vez `toca`, con la letra `M`. Cada final tiene su cartel.

#### La revancha y una función nueva
Con la R se rearman las fichas desde el mapa, se apagan las balas, Latita vuelve al principio y la energía, los
puntos y las fichas, a como estaban. Los Resortines se ponían con dos `for` al empezar; ahora hay que ponerlos dos
veces (al empezar y en la revancha), así que esos `for` pasaron a una función: `ponerEnemigos(enemigos)` llena el
arreglo desde el mapa y devuelve cuántos puso. Un arreglo que se le pasa a una función se puede cambiar adentro.

#### La energía, en una barra
Cinco cuadraditos: verdes los que quedan, apagados los que se perdieron. Y suena: un «pip» al saltar y un «bonc»
grave al lastimarse.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Con este nodo, el juego de plataformas está entero: se empieza, se gana o se pierde y se vuelve a empezar. Pasar a una
función lo que se usa en dos lugares es una de las costumbres más útiles de la programación.

### Errores habituales

**Ganar o perder dos veces.** Sin `&& estado == JUGANDO`, al tocar la bandera se gana en cada cuadro y el cartel
parpadea.

**Los pinches sin `herida`.** Le sacan toda la energía en un segundo.

**La revancha sin rearmar.** Si no se vuelven a poner los Resortines y las fichas, el nivel queda vacío.

**Bucle Eterno: no cambiar el estado.** Sin `estado = PERDISTE`, se sigue jugando con energía negativa para siempre.

### Micro-misión R08-N06-P1 · Antes de subir

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Estados | si estado != JUGANDO: dt = 0 · Enter en el MENU: JUGANDO · cartel LATITA SALTA
recompensa: xp 10, oro 10
```

#### Escena
La máquina se prende y Latita ya está cayendo, y los Resortines caminando, sin aviso. —Primero el nombre bien
grande —dice {mentor}—, y que nadie se mueva hasta que el jugador apriete Enter.

#### Gheco sugiere
Son tres partes. Que el tiempo no pase fuera de la partida, justo después de calcular `dt`:
```c
if (estado != JUGANDO) {
    dt = 0;
}
```
Que el Enter empiece, en los eventos:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
    estado = JUGANDO;
}
```
Y el menú, al final del dibujo:
```c
if (estado == MENU) {
    SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
    SDL_SetRenderScale(lapiz, 3, 3);
    SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
    SDL_SetRenderScale(lapiz, 1, 1);
    SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
    SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
}
```
El robot va a mirar sin apretar nada.

#### Desafío
Agregá el menú: el tiempo no pasa fuera de la partida, el Enter empieza y se ve el nombre del juego.

#### Pasos
1. Buscá `/* acá: si no se está jugando, el tiempo no pasa */` y escribí el `if` del `dt`.
2. Buscá `/* acá: en el menú, el Enter empieza la partida */` y escribí el `if` del Enter.
3. Buscá `/* acá: el menú: el nombre grande y cómo se empieza */` y escribí el `if` del menú.
4. Tocá **Jugar**: todo tiene que estar quieto hasta el Enter. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: en el menú, el Enter empieza la partida */
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        /* acá: si no se está jugando, el tiempo no pasa */

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        /* acá: el menú: el nombre grande y cómo se empieza */
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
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
textos: FICHAS 0 | PUNTOS 0 | ENERGIA | LATITA SALTA | ENTER: JUGAR
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La máquina se prende con LATITA SALTA en letras grandes y amarillas, y todo espera. Kira aprieta Enter:
Latita cae, aterriza y la saluda con la antena.

#### Imagen
- La pantalla de la máquina con el menú: el nivel quieto de fondo y el robotito de lata esperando arriba, sin letras.
- Kira, con el dedo sobre la tecla, lista para empezar; Arcadia le da el visto bueno.
- Gheco sentado arriba de la máquina, balanceando las patitas.

### Micro-misión R08-N06-P2 · Los pinches

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Pinches | si herida <= 0 y toca(latita, '^'): energia--, herida = 1.5, vy = -500
recompensa: xp 10, monedas 4
```

#### Escena
Latita pasa caminando por arriba de los pinches como si fueran pasto. —Son pinches —dice {mentor}—, no
adornos. Que pinchen.

#### Gheco sugiere
`toca` pregunta por cualquier letra del mapa. Con `'^'`, si Latita está tocando pinches:
```c
if (herida <= 0 && toca(latita, '^')) {
    energia--;
    herida = 1.5f;
    vy = -500;                      /* salta más alto que con un Resortín */
    pitido(parlante, 150, 0.3f);
}
```
Es lo mismo que pasa cuando la choca un Resortín. El robot va a dormir al Resortín, saltar el escalón y el pozo
y caminar hasta los pinches.

#### Desafío
Hacé que los pinches le saquen energía a Latita y la hagan saltar y parpadear.

#### Pasos
1. Buscá `/* acá: si toca los pinches, pierde energía y salta, como con un Resortín */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y pisá los pinches. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        /* acá: si toca los pinches, pierde energía y salta, como con un Resortín */
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
tecla X
cuadros 40
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
apretar Espacio
cuadros 30
soltar Espacio
cuadros 26
soltar Derecha
cuadros 6
```

#### Estado
```
pixel 601 22
```

#### Salida esperada
```
── Estado ──
pixel 601 22: #463c5a
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
¡Ay! Latita pisa los pinches, pega un salto altísimo y parpadea, y un cuadradito de la barra se apaga. Kira
la lleva por la plataforma de arriba, que es más segura.

#### Imagen
- La pantalla de la máquina con el robotito de lata pegando un salto alto sobre unos pinches grises, parpadeando.
- Kira se tapa un ojo; Arcadia señala la plataforma de arriba.
- Gheco salta con las dos manos en la cola, como si se hubiera pinchado.

### Micro-misión R08-N06-P3 · La cima o el pozo

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Finales | caerse: energia = 0 · energia <= 0: PERDISTE · toca(latita, 'M'): GANASTE · los carteles
recompensa: xp 10, monedas 4
```

#### Escena
Latita se cae al pozo y vuelve al principio, otra vez, para siempre. Y llega a la bandera y no pasa nada.
—Tiene que poder terminarse —dice {mentor}—. Para bien o para mal.

#### Gheco sugiere
En lugar de volver al principio, caerse la deja sin energía. Y quedarse sin energía es perder; tocar la bandera
(la `M` del mapa), ganar:
```c
if (latita.y > 480) {
    energia = 0;
}
if (energia <= 0 && estado == JUGANDO) {
    estado = PERDISTE;
}
if (toca(latita, 'M') && estado == JUGANDO) {
    estado = GANASTE;
}
```
Reemplaza al `if` de volver al principio (borralo). Y en el dibujo, los carteles:
```c
SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
if (estado == PERDISTE) {
    SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
}
if (estado == GANASTE) {
    SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
}
```
El robot va a tirarse al pozo.

#### Desafío
Hacé que caerse o quedarse sin energía sea perder y tocar la bandera, ganar, cada uno con su cartel.

#### Pasos
1. Buscá `/* acá: caerse o quedarse sin energía es perder; tocar la bandera, ganar */` y borrá el `if` de volver al principio de abajo.
2. En su lugar, escribí los tres `if` de la sugerencia.
3. Buscá `/* acá: los carteles del final */` y escribí el color y los dos carteles.
4. Tocá **Jugar**, perdé una vez y ganá otra. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        /* acá: caerse o quedarse sin energía es perder; tocar la bandera, ganar */
        if (latita.y > 480) {
            latita.x = 64;
            latita.y = 100;
            vy = 0;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        /* acá: los carteles del final */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 60
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 2 | PUNTOS 0 | ENERGIA | SIN ENERGIA
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita se cae al pozo y la máquina dice SIN ENERGIA, en amarillo. Kira vuelve a probar, salta todo, esquiva
los pinches por arriba y toca la bandera: LLEGASTE A LA CIMA. Desde arriba de la montaña rusa, una banderita
de verdad flamea.

#### Imagen
- La pantalla de la máquina con el robotito de lata festejando al lado de una bandera roja en la punta del nivel.
- Kira levanta los brazos; Arcadia aplaude.
- Gheco planta una banderita roja de juguete arriba de la máquina.

### Micro-misión R08-N06-P4 · Otra vuelta

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia
carta: Revancha | R al terminar: fichas desde el mapa · cuantos = ponerEnemigos(enemigos) · balas apagadas · Latita, energía y puntos como al principio
recompensa: xp 10, monedas 4
```

#### Escena
El cartel dice SIN ENERGIA y la máquina se queda así. Kira aprieta todas las teclas. —En la montaña rusa
siempre se puede dar otra vuelta —dice {mentor}—. Con la R.

#### Gheco sugiere
Con la R, si terminó, se arma todo como al principio. Los Resortines se ponen con la función
`ponerEnemigos`, la misma que se usa al empezar:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    cuantos = ponerEnemigos(enemigos);
    for (int b = 0; b < BALAS; b++) {
        balas[b].viva = false;
    }
    latita.x = 64;
    latita.y = 100;
    vy = 0;
    mira = 1;
    energia = 5;
    herida = 0;
    fichas = 0;
    puntos = 0;
    estado = JUGANDO;
}
```
Y el aviso, debajo del cartel: `R: OTRA VEZ`. El robot va a perder y apretar la R.

#### Desafío
Hacé que con la R, al terminar, todo vuelva a como estaba al principio y se juegue otra vez.

#### Pasos
1. Buscá `/* acá: al terminar, la R deja todo como al principio */` y escribí el `if` de la sugerencia.
2. Buscá `/* acá: avisar que con la R se juega otra vez */` y escribí: si terminó, `SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");`.
3. Tocá **Jugar**, perdé y apretá la R. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            /* acá: al terminar, la R deja todo como al principio */
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        /* acá: avisar que con la R se juega otra vez */
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 60
soltar Derecha
tecla R
cuadros 5
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | PUNTOS 0 | ENERGIA
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · M la bandera · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f  M #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (toca(latita, 'M') && estado == JUGANDO) {
            estado = GANASTE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches y la bandera */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }
                if (MAPA[f][c] == 'M') {
                    SDL_SetRenderDrawColor(lapiz, 240, 240, 240, 255);
                    SDL_FRect palo = { c * TILE + 14 - camara, f * TILE - 64, 4, 96 };
                    SDL_RenderFillRect(lapiz, &palo);
                    SDL_SetRenderDrawColor(lapiz, 255, 80, 80, 255);
                    SDL_FRect tela = { c * TILE + 18 - camara, f * TILE - 64, 28, 18 };
                    SDL_RenderFillRect(lapiz, &tela);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 276, 230, "SIN ENERGIA");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 248, 230, "LLEGASTE A LA CIMA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Kira aprieta la R y Latita cae desde el cielo al principio de la montaña, con la barra llena y los Resortines
otra vez en su lugar. —Otra vuelta —dice Kira, y Arcadia ya está sacando otra ficha del chaleco.

#### Imagen
- La pantalla de la máquina con el robotito de lata cayendo al principio del nivel, con la barra de energía llena, sin letras.
- Kira aprieta una tecla con decisión; Arcadia saca una ficha dorada del chaleco.
- Gheco da vuelta un relojito de arena de juguete.

## R08-N07 · Jefe: El Robot Maestro

```meta
tipo: jefe
criatura: glitch
padre: R08-N06
precio: 10
insignia: Sello de la Montaña Rusa
insignia_descripcion: Subiste a la cima de la Montaña Rusa: un juego de plataformas entero, con la gravedad y el salto, el nivel de letras, los choques de a un eje, la cámara, el fondo lejano, las fichas, los Resortines que patrullan, el cañoncito, los pinches, el menú, los dos finales, la revancha y el Robot Maestro.
temas: juegos.ia
usa: juegos.fisica, juegos.colisiones, juegos.estados, juegos.camara
```

### Crónica

Cuando Latita toca la bandera, la montaña rusa entera tiembla. La bandera se dobla, el piso del final se abre como un
escenario y sube, con un ruido de engranajes, un robot enorme, gris y prolijo, con los ojos dorados y un bigote de
tornillos. Se acomoda el moño. —Buenas tardes, señorita —le dice a Kira, con voz de profesor—. Soy **el Robot
Maestro**. Yo le enseñé a Latita a saltar. Si quiere la cima, tendrá que mostrarme que aprendió: yo salto, yo ruedo
tuercas de goma, y usted esquiva y apunta. Es el último examen de la Montaña Rusa.

### Objetivos

Terminar el juego de plataformas contra el Robot Maestro: una **arena** que se cierra al entrar, un jefe que **salta**
hacia Latita con la misma gravedad que ella, que **tira tuercas** de goma al aterrizar y que pierde **vida** con cada
burbuja, hasta el cartel final.

### Antes de empezar

Toda la rama R08. De R06: el jefe con su barra de vida (N06). De R07: el cartel final centrado (N06).

### Explicación

#### La arena
El final del nivel ya no tiene bandera: ahí espera el Maestro. Cuando Latita pasa la columna 29, se despierta, y una
puerta se cierra detrás: Latita no puede volver para atrás de la columna 28. Es la manera de los juegos de
plataformas de decir «ahora, el jefe».

#### El jefe tiene la misma física
El Maestro es otra caja con su `mvx` y su `mvy`, la misma gravedad y el mismo aterrizaje que Latita (se lo acomoda
arriba de la fila que pisó). Saltar, para él, también es tirarse para arriba: `mvy = -650`, y de costado hacia donde
está Latita. Un reloj, `mreloj`, cuenta los 2 segundos entre salto y salto. `SDL_clamp` lo deja adentro de la arena.

#### La tuerca de goma
Cuando aterriza **de un salto** (se sabe porque todavía tiene velocidad de costado, `mvx != 0`), tira una tuerca que
rueda por el piso hacia Latita. Es una sola `struct Bala`: si todavía está rodando, no tira otra. Hay que saltarla.

#### La vida del Maestro
Cada burbuja que lo toca le baja un punto de vida, y la barra de arriba se achica (mide `mvida * 10` píxeles). Con 0,
ganaste. Y el cartel del final, centrado como siempre: `320 - letras * 4`.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
            if (balas[b].viva && despierto && mvida > 0 && SDL_HasRectIntersectionFloat(&caja, &maestro)) {
                balas[b].viva = false;
                mvida--;
                if (mvida <= 0) {
                    estado = GANASTE;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                if (mvx != 0 && !tuerca.viva) {
                    tuerca.x = maestro.x + maestro.w / 2 - 8;
                    tuerca.y = maestro.y + maestro.h - 16;
                    tuerca.vx = (latita.x < maestro.x) ? -220 : 220;
                    tuerca.viva = true;
                }
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Un jefe que usa la misma física que el jugador es la base de muchísimos jefes de los juegos de plataformas: saltan,
caen y chocan con las mismas reglas, y por eso se pueden esquivar. Y el juego de plataformas completo es tu séptimo
juego entero: lo vas a poder bajar y jugar en tu compu.

### Errores habituales

**Tirar una tuerca en cada cuadro.** Si se tira cada vez que toca el piso (y no solo al aterrizar de un salto), sale
una tuerca detrás de otra sin parar.

**El jefe sin gravedad.** Salta y se va volando para siempre.

**Olvidarse de la puerta.** Latita vuelve para atrás y el Maestro se queda saltando solo en la arena.

**Glitch: dibujar al Maestro sin restar la cámara.** Queda en otro lugar que su caja: las burbujas pasan de largo y
los choques no coinciden con lo que se ve.

### Micro-misión R08-N07-P1 · La arena

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia, el Robot Maestro
carta: Arena | si latita.x > 29 * TILE: despierto = true · si despierto y latita.x < 28 * TILE: latita.x = 28 * TILE
recompensa: xp 10, oro 10
```

#### Escena
El Robot Maestro espera al final de la montaña, con las manos atrás, pero no se mueve. —Un examen empieza
cuando el alumno entra al aula —dice—. Y una vez adentro, la puerta se cierra.

#### Gheco sugiere
Si Latita pasa la columna 29, el Maestro se despierta. Y si ya está despierto, no la deja volver para atrás de
la columna 28:
```c
if (latita.x > 29 * TILE) {
    despierto = true;
}
if (despierto && latita.x < 28 * TILE) {
    latita.x = 28 * TILE;       /* la puerta cerrada */
}
```
El Maestro, su barra y la puerta ya se dibujan cuando `despierto` es `true`. El robot va a cruzar todo el nivel.

#### Desafío
Hacé que el Maestro se despierte cuando Latita entra a la arena y que la puerta no la deje volver.

#### Pasos
1. Buscá `/* acá: cuando Latita entra a la arena, el Maestro se despierta y la puerta se cierra */`.
2. Debajo, escribí los dos `if` de la sugerencia.
3. Tocá **Jugar** y llegá hasta el final del nivel. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        /* acá: cuando Latita entra a la arena, el Maestro se despierta y la puerta se cierra */
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                mvy = 0;
                mvx = 0;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
tecla X
cuadros 40
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
apretar Espacio
cuadros 30
soltar Espacio
cuadros 18
soltar Derecha
tecla X
cuadros 40
apretar Izquierda
cuadros 13
soltar Izquierda
apretar Derecha
apretar Espacio
cuadros 45
soltar Espacio
cuadros 12
apretar Espacio
cuadros 45
soltar Espacio
cuadros 10
soltar Derecha
cuadros 5
```

#### Estado
```
buscar #9696aa
```

#### Salida esperada
```
── Estado ──
buscar #9696aa: x 448, y 352, ancho 64, alto 64
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                mvy = 0;
                mvx = 0;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita entra a la arena y detrás se cierra una puerta de madera, ¡clac! El Robot Maestro abre los ojos dorados,
hace una reverencia y arriba aparece su barra de vida, larga y naranja.

#### Imagen
- Un robot enorme, gris y prolijo, con ojos dorados, bigote de tornillos y un moño, hace una reverencia al pie de una montaña rusa de madera.
- En la pantalla de la máquina, el robotito de lata frente a un robot gris grande, con una puerta cerrada detrás.
- Kira traga saliva; Arcadia le apoya una mano en el hombro; Gheco se acomoda un moñito de juguete.

### Micro-misión R08-N07-P2 · El salto del Maestro

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia, el Robot Maestro
carta: Salto del jefe | mreloj += dt · si mreloj >= 2: mreloj = 0, mvy = -650, mvx = Latita a la izquierda ? -160 : 160
recompensa: xp 10, monedas 4
```

#### Escena
—Lección número uno —dice el Maestro, y no se mueve—. Ah, perdón: primero tengo que acordarme de saltar.

#### Gheco sugiere
El Maestro ya tiene gravedad y aterriza como Latita. Falta que salte: cada 2 segundos, se tira para arriba y
hacia donde está Latita:
```c
mreloj += dt;
if (mreloj >= 2) {
    mreloj = 0;
    mvy = -650;                                   /* para arriba */
    mvx = (latita.x < maestro.x) ? -160 : 160;    /* hacia Latita */
}
```
Si te cae encima, te saca energía: hay que correrse. El robot va a entrar a la arena y esperar.

#### Desafío
Hacé que el Maestro salte cada 2 segundos hacia donde está Latita.

#### Pasos
1. Buscá `/* acá: cada 2 segundos salta hacia donde está Latita */`.
2. Debajo, escribí el reloj y el `if` de la sugerencia.
3. Tocá **Jugar**, entrá a la arena y esquivá los saltos. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                mvy = 0;
                mvx = 0;
            }
            /* acá: cada 2 segundos salta hacia donde está Latita */
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
tecla X
cuadros 40
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
apretar Espacio
cuadros 30
soltar Espacio
cuadros 18
soltar Derecha
tecla X
cuadros 40
apretar Izquierda
cuadros 13
soltar Izquierda
apretar Derecha
apretar Espacio
cuadros 45
soltar Espacio
cuadros 12
apretar Espacio
cuadros 45
soltar Espacio
cuadros 10
soltar Derecha
cuadros 150
```

#### Estado
```
buscar #9696aa
```

#### Salida esperada
```
── Estado ──
buscar #9696aa: x 345, y 253, ancho 64, alto 64
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Maestro dobla las rodillas, ¡boing!, y sale volando hacia Latita. Cae con un «tum» que hace temblar la
pantalla. Kira se corre justo a tiempo. —Muy bien —dice el Maestro—. Primera lección aprobada.

#### Imagen
- El robot gris enorme saltando por el aire con las rodillas dobladas, con el moño volando.
- En la pantalla de la máquina, el robot grande en el aire y el robotito de lata corriéndose.
- Kira se agacha con los brazos en la cabeza; Arcadia se ríe; Gheco se agarra fuerte del hombro de Kira.

### Micro-misión R08-N07-P3 · La tuerca de goma

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia, el Robot Maestro
carta: Al aterrizar | si mvx != 0 y !tuerca.viva: tuerca al pie del Maestro, vx hacia Latita (±220), viva = true
recompensa: xp 10, monedas 4
```

#### Escena
—Lección número dos —dice el Maestro, y saca de un bolsillo una tuerca violeta de goma—: lo que rueda por el
piso se salta.

#### Gheco sugiere
Cuando aterriza **de un salto** (todavía tiene `mvx`, la velocidad de costado), tira la tuerca, si no hay otra
rodando:
```c
if (mvx != 0 && !tuerca.viva) {
    tuerca.x = maestro.x + maestro.w / 2 - 8;        /* a sus pies */
    tuerca.y = maestro.y + maestro.h - 16;
    tuerca.vx = (latita.x < maestro.x) ? -220 : 220; /* hacia Latita */
    tuerca.viva = true;
}
```
Va adentro del `if` del aterrizaje, **antes** de `mvx = 0` (después ya no se sabe si venía de un salto). La
tuerca ya rueda y lastima. El robot va a entrar a la arena y esperar el primer salto.

#### Desafío
Hacé que el Maestro, al aterrizar de un salto, tire una tuerca de goma que rueda hacia Latita.

#### Pasos
1. Buscá `/* acá: si recién aterriza de un salto, tira una tuerca de goma rodando hacia Latita */` (adentro del aterrizaje del Maestro).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, entrá a la arena y saltá las tuercas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                /* acá: si recién aterriza de un salto, tira una tuerca de goma rodando hacia Latita */
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
tecla X
cuadros 40
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
apretar Espacio
cuadros 30
soltar Espacio
cuadros 18
soltar Derecha
tecla X
cuadros 40
apretar Izquierda
cuadros 13
soltar Izquierda
apretar Derecha
apretar Espacio
cuadros 45
soltar Espacio
cuadros 12
apretar Espacio
cuadros 45
soltar Espacio
cuadros 10
soltar Derecha
cuadros 175
```

#### Estado
```
buscar #c878ff
```

#### Salida esperada
```
── Estado ──
buscar #c878ff: x 285, y 400, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                if (mvx != 0 && !tuerca.viva) {
                    tuerca.x = maestro.x + maestro.w / 2 - 8;
                    tuerca.y = maestro.y + maestro.h - 16;
                    tuerca.vx = (latita.x < maestro.x) ? -220 : 220;
                    tuerca.viva = true;
                }
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Maestro aterriza, ¡tum!, y una tuerca violeta sale rodando por el piso, boing, boing. Kira la salta en el
último momento. —Segunda lección aprobada —dice el Maestro, y se acomoda el bigote.

#### Imagen
- Una tuerca violeta de goma rodando por un piso de madera, con rayitas de movimiento, hacia la cámara.
- En la pantalla de la máquina, el robotito de lata saltando por arriba de una tuerca violeta.
- Kira salta de verdad al mismo tiempo; Arcadia aplaude; Gheco esquiva una tuerca de juguete.

### Micro-misión R08-N07-P4 · El examen final

```meta
lugar: La Montaña Rusa
personajes: Kira, Gheco, Arcadia, el Robot Maestro
carta: Vida del jefe | si la bala viva toca al Maestro despierto: bala apagada, mvida-- · si mvida <= 0: GANASTE
recompensa: xp 20, monedas 5
item: Resorte Dorado
```

#### Escena
Las burbujas de Latita pasan a través del Maestro como si fuera de aire. —Lección número tres —dice él—: un
buen examen se puede aprobar. Si sus burbujas me tocan veinte veces, la cima es suya.

#### Gheco sugiere
En el `for` de las balas, como con los Resortines: si una bala viva toca al Maestro despierto, se apaga y le
baja la vida. Sin vida, ganaste:
```c
if (balas[b].viva && despierto && mvida > 0 && SDL_HasRectIntersectionFloat(&caja, &maestro)) {
    balas[b].viva = false;
    mvida--;
    if (mvida <= 0) {
        estado = GANASTE;
    }
}
```
La barra ya se achica sola (mide `mvida * 10`) y el cartel del final ya está centrado. El robot va a entrar a
la arena y disparar muchas veces.

#### Desafío
Hacé que cada burbuja que toca al Maestro le baje la vida y que, sin vida, ganes.

#### Pasos
1. Buscá `/* acá: si la bala toca al Maestro, le baja la vida; sin vida, ganaste */` (en el `for` de las balas).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y aprobá el examen. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
            /* acá: si la bala toca al Maestro, le baja la vida; sin vida, ganaste */
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                if (mvx != 0 && !tuerca.viva) {
                    tuerca.x = maestro.x + maestro.w / 2 - 8;
                    tuerca.y = maestro.y + maestro.h - 16;
                    tuerca.vx = (latita.x < maestro.x) ? -220 : 220;
                    tuerca.viva = true;
                }
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Enter
cuadros 60
tecla X
cuadros 40
apretar Derecha
cuadros 90
apretar Espacio
cuadros 30
soltar Espacio
cuadros 20
apretar Espacio
cuadros 30
soltar Espacio
cuadros 18
soltar Derecha
tecla X
cuadros 40
apretar Izquierda
cuadros 13
soltar Izquierda
apretar Derecha
apretar Espacio
cuadros 45
soltar Espacio
cuadros 12
apretar Espacio
cuadros 45
soltar Espacio
cuadros 10
soltar Derecha
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
tecla X
cuadros 6
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 4 | PUNTOS 200 | ENERGIA | EL MAESTRO TE APLAUDE | R: OTRA VEZ
```

#### Solución
```c
#include <SDL3/SDL.h>

#define GRAVEDAD 1500   /* cuánto aumenta la velocidad hacia abajo en cada segundo */
#define SALTO 600       /* la velocidad hacia arriba con la que arranca un salto */
#define VELOCIDAD 200   /* cuántos píxeles camina por segundo */


#define TILE 32     /* cada casilla del nivel mide 32 × 32 píxeles */
#define COLS 40     /* el nivel es el doble de ancho que la ventana */
#define FILAS 15

/* El nivel, dibujado con letras: # bloque · f ficha · E enemigo · ^ pinches · espacio: aire */
static const char *MAPA[FILAS] = {
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#                                      #",
    "#   #  E             f f               #",
    "#   ######          #####              #",
    "#          #                           #",
    "#   f   E  #  f      ^^^ E        f    #",
    "################   #######  ############",
    "################   #######  ############",
};

/* ¿La caja r toca alguna casilla del mapa que tenga esa letra? */
static bool toca(SDL_FRect r, char letra)
{
    int c1 = (int)(r.x / TILE);              /* la primera y la última columna que toca */
    int c2 = (int)((r.x + r.w - 1) / TILE);
    int f1 = (int)(r.y / TILE);              /* la primera y la última fila */
    int f2 = (int)((r.y + r.h - 1) / TILE);
    for (int f = f1; f <= f2; f++) {
        for (int c = c1; c <= c2; c++) {
            if (f >= 0 && f < FILAS && MAPA[f][c] == letra) {
                return true;
            }
        }
    }
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};

/* Pone un Resortín por cada E del mapa y devuelve cuántos puso */
static int ponerEnemigos(struct Enemigo enemigos[])
{
    int cuantos = 0;
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    return cuantos;
}

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};

enum Estado { MENU, JUGANDO, PERDISTE, GANASTE };

/* Un pitido de «frecuencia» vueltas por segundo durante «segundos» (el de R01-N09) */
static void pitido(SDL_AudioStream *parlante, float frecuencia, float segundos)
{
    int muestras = (int)(44100 * segundos);
    float *onda = SDL_malloc(muestras * sizeof(float));
    for (int i = 0; i < muestras; i++) {
        onda[i] = 0.2f * SDL_sinf(2 * SDL_PI_F * frecuencia * i / 44100);
    }
    SDL_PutAudioStreamData(parlante, onda, muestras * sizeof(float));
    SDL_free(onda);
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("La Montaña Rusa", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect latita = { 64, 100, 24, 30 };   /* la cajita de Latita: dónde está y cuánto mide */
    float vy = 0;            /* su velocidad hacia abajo (si es negativa, sube) */
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = ponerEnemigos(enemigos);   /* cuántos enemigos tiene el nivel */
    int energia = 5;
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;
    enum Estado estado = MENU;
    SDL_FRect maestro = { 34 * TILE, 12 * TILE - 32, 64, 64 };   /* el Robot Maestro: grande, al final del nivel */
    float mvx = 0;              /* su velocidad de costado y hacia abajo */
    float mvy = 0;
    float mreloj = 0;           /* cuenta hasta el próximo salto */
    int mvida = 20;
    bool despierto = false;
    struct Bala tuerca = { 0 }; /* la tuerca de goma que tira: una sola */    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
                for (int f = 0; f < FILAS; f++) {
                    for (int c = 0; c < COLS; c++) {
                        ficha[f][c] = (MAPA[f][c] == 'f');
                    }
                }
                cuantos = ponerEnemigos(enemigos);
                for (int b = 0; b < BALAS; b++) {
                    balas[b].viva = false;
                }
                latita.x = 64;
                latita.y = 100;
                vy = 0;
                mira = 1;
                energia = 5;
                herida = 0;
                fichas = 0;
                puntos = 0;
                maestro = (SDL_FRect){ 34 * TILE, 12 * TILE - 32, 64, 64 };
                mvx = 0;
                mvy = 0;
                mreloj = 0;
                mvida = 20;
                despierto = false;
                tuerca.viva = false;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
                pitido(parlante, 520, 0.08f);
            }
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            mira = -1;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            mira = 1;
        }
        latita.x += vx * dt;
        if (toca(latita, '#')) {
            latita.x -= vx * dt;
        }

        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        if (toca(latita, '#')) {
            if (vy > 0) {
                int fila = (int)((latita.y + latita.h) / TILE);   /* la fila del bloque que pisó */
                latita.y = fila * TILE - latita.h;                 /* justo arriba de esa fila */
            } else {
                latita.y -= vy * dt;                               /* el cabezazo: vuelve a donde estaba */
            }
            vy = 0;
        }
        SDL_FRect pies = { latita.x, latita.y + latita.h, latita.w, 1 };   /* una rayita justo debajo de los pies */
        enSuelo = toca(pies, '#');
        if (herida <= 0 && toca(latita, '^')) {
            energia--;
            herida = 1.5f;
            vy = -500;
            pitido(parlante, 150, 0.3f);
        }
        if (latita.y > 480) {
            energia = 0;
        }
        if (energia <= 0 && estado == JUGANDO) {
            estado = PERDISTE;
        }
        if (latita.x > 29 * TILE) {
            despierto = true;
        }
        if (despierto && latita.x < 28 * TILE) {
            latita.x = 28 * TILE;
        }
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            e->caja.x += e->vx * dt;
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
            if (balas[b].viva && despierto && mvida > 0 && SDL_HasRectIntersectionFloat(&caja, &maestro)) {
                balas[b].viva = false;
                mvida--;
                if (mvida <= 0) {
                    estado = GANASTE;
                }
            }
        }

        if (despierto && mvida > 0) {
            mvy += GRAVEDAD * dt;                       /* el Maestro también tiene gravedad */
            maestro.x += mvx * dt;
            maestro.y += mvy * dt;
            maestro.x = SDL_clamp(maestro.x, 28 * TILE, 38 * TILE - maestro.w);   /* no sale de la arena */
            if (toca(maestro, '#')) {                   /* aterrizó */
                int fila = (int)((maestro.y + maestro.h) / TILE);
                maestro.y = fila * TILE - maestro.h;
                if (mvx != 0 && !tuerca.viva) {
                    tuerca.x = maestro.x + maestro.w / 2 - 8;
                    tuerca.y = maestro.y + maestro.h - 16;
                    tuerca.vx = (latita.x < maestro.x) ? -220 : 220;
                    tuerca.viva = true;
                }
                mvy = 0;
                mvx = 0;
            }
            mreloj += dt;
            if (mreloj >= 2) {
                mreloj = 0;
                mvy = -650;
                mvx = (latita.x < maestro.x) ? -160 : 160;
            }
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&maestro, &latita)) {   /* si la choca */
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
            }
        }
        if (tuerca.viva) {                              /* la tuerca rueda; si toca a Latita, la lastima */
            tuerca.x += tuerca.vx * dt;
            SDL_FRect rueda = { tuerca.x, tuerca.y, 16, 16 };
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&rueda, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
                pitido(parlante, 150, 0.3f);
                tuerca.viva = false;
            }
            if (tuerca.x < 28 * TILE || tuerca.x > 39 * TILE) {
                tuerca.viva = false;
            }
        }

        camara = latita.x + latita.w / 2 - 320;
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);    /* el cielo de la tarde */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            SDL_RenderFillRect(lapiz, &torre);
        }
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    SDL_RenderFillRect(lapiz, &bloque);
                }
            }
        }
        for (int f = 0; f < FILAS; f++) {                   /* los pinches */
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '^') {
                    SDL_SetRenderDrawColor(lapiz, 200, 200, 210, 255);
                    for (int p = 0; p < 4; p++) {
                        SDL_FRect pincho = { c * TILE + p * 8 + 2 - camara, f * TILE + 18, 4, 14 };
                        SDL_RenderFillRect(lapiz, &pincho);
                    }
                }

            }
        }
        if (despierto) {                                    /* la puerta de la arena, cerrada */
            SDL_SetRenderDrawColor(lapiz, 120, 60, 40, 255);
            SDL_FRect puerta = { 27 * TILE + 8 - camara, 9 * TILE, 16, 4 * TILE };
            SDL_RenderFillRect(lapiz, &puerta);
        }
        if (despierto && mvida > 0) {                       /* el Robot Maestro: el cuerpo y los ojos */
            SDL_SetRenderDrawColor(lapiz, 150, 150, 170, 255);
            SDL_FRect cuerpo = { maestro.x - camara, maestro.y, maestro.w, maestro.h };
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_SetRenderDrawColor(lapiz, 255, 200, 0, 255);
            SDL_FRect ojo1 = { maestro.x + 14 - camara, maestro.y + 16, 10, 10 };
            SDL_FRect ojo2 = { maestro.x + 40 - camara, maestro.y + 16, 10, 10 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);   /* su barra de vida */
            SDL_FRect fondo = { 220, 44, 200, 10 };
            SDL_RenderFillRect(lapiz, &fondo);
            SDL_SetRenderDrawColor(lapiz, 255, 120, 60, 255);
            SDL_FRect vida = { 220, 44, mvida * 10, 10 };
            SDL_RenderFillRect(lapiz, &vida);
        }
        if (tuerca.viva) {
            SDL_SetRenderDrawColor(lapiz, 200, 120, 255, 255);
            SDL_FRect rueda = { tuerca.x - camara, tuerca.y, 16, 16 };
            SDL_RenderFillRect(lapiz, &rueda);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugText(lapiz, 436, 20, "ENERGIA");
        for (int k = 0; k < 5; k++) {                       /* la barra de energía: un cuadradito por punto */
            SDL_FRect punto = { 500 + k * 24, 16, 18, 14 };
            if (k < energia) {
                SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 70, 60, 90, 255);
            }
            SDL_RenderFillRect(lapiz, &punto);
        }
        if (estado == PERDISTE || estado == GANASTE) {      /* el cartel del final, centrado */
            const char *cartel = (estado == GANASTE) ? "EL MAESTRO TE APLAUDE" : "SIN ENERGIA";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 58, 60, "LATITA SALTA");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La última burbuja toca al Maestro, que se queda quieto, se saca el sombrero que no tenía y aplaude despacio,
con sus manos de metal: **EL MAESTRO TE APLAUDE**, dice la máquina, en el medio y en amarillo. Latita salta de
alegría y el Maestro le revuelve la antena.

—Examen aprobado —dice—. Tenga, señorita: un **Resorte Dorado**. Con esto, Latita saltaba hasta las nubes
cuando era chiquita.

En la pantalla aparece **otro pedazo del mapa del Vidriero**: el centro de Ciudad Arcadia, un castillo de
vidrio de colores, altísimo, con una puerta redonda que brilla como un portal. {mentor} se queda callada un
rato largo. —El Castillo del Vidriero —dice al fin—. Es el último.

#### Imagen
- El robot gris enorme aplaudiendo emocionado con sus manos de metal, al lado del robotito de lata que salta de alegría, en la cima de una montaña rusa.
- En la pantalla de la máquina, un pedazo de mapa antiguo con un castillo altísimo de vidrio de colores y una puerta redonda que brilla.
- Kira sostiene un resorte dorado que brilla; Arcadia mira el mapa en silencio, emocionada; Gheco rebota sobre el resorte.
