# RAMA R11 · El Castillo del Vidriero: el proyecto final

```meta
tipo: tronco
posicion: 11
```

## R11-N01 · Un castillo más grande que la pantalla

```meta
tipo: tema
criatura: glitch
padre: R10-N05
precio: 10
temas: juegos.camara
usa: juegos.entrada, juegos.bucle, prog.funciones
```

### Crónica

Con el Cable de las Dos Puntas al hombro, Kira, {mentor} y Gheco cruzan la ciudad hasta el centro. El **Castillo del
Vidriero** es de vidrio de colores, altísimo, y por dentro es más grande que por fuera: salones y pasillos de vidrio
que siguen y siguen. En el fondo, una puerta redonda, apagada, con diez huecos vacíos en el vitral.

—Es su último juego —dice {mentor}, en voz baja—. Lo llamaba **El Guardián de las Gemas**. Las diez gemas son las
piezas que le faltan a esa puerta. Él quería que alguien las juntara.

Kira da un paso y la pantalla de la entrada se queda quieta: ella camina, pero no se ve adónde. Un **Glitch** salta
en la esquina, divertido: en diagonal, Kira va más rápido que derecho.

### Objetivos

Moverse en ocho direcciones a la misma velocidad, mostrar un mundo **más grande que la pantalla** con una **cámara**
que sigue a Kira y no se sale del castillo, y dibujar un **mapa chiquito** con lo que se ve.

### Antes de empezar

De R08: la cámara de la Montaña Rusa (N03), que seguía solo de costado. De R07: el mapa del laberinto. De R01: el
teclado (N02) y el `dt` (N04).

### Explicación

#### El proyecto final
Esta rama es el último juego de la ciudad: **El Guardián de las Gemas**, el que dejó el Vidriero (en FullCursos está en
C++ con clases; acá lo hacemos en C, con estructuras y arreglos, de a una parte por vez). Kira recorre un castillo
con paredes de vidrio, junta diez gemas y esquiva a los Glitches, que la persiguen. Al final, lo juega de punta a
punta, y si quiere, arma **su propio juego**.

#### Ocho direcciones, una velocidad
Con dos teclas a la vez (D y S), Kira se mueve `1` a la derecha y `1` para abajo: en diagonal recorre más que
derecho (la diagonal de un cuadrado de lado 1 mide **1,41**). Para que vaya igual de rápido, se divide la dirección
por su **largo**, `SDL_sqrtf(dx * dx + dy * dy)` (Pitágoras): así siempre mide 1. Se llama **normalizar**.

#### Dos coordenadas
El castillo mide 1280 × 960, y la pantalla, 640 × 480: entra un cuarto. Todo tiene su lugar **en el castillo**
(`kira.x`, las paredes). La **cámara** (`camX`, `camY`) dice qué parte del castillo se ve: es la esquina de arriba a la
izquierda de lo que muestra la pantalla. Para dibujar algo, se pasa del castillo a la pantalla **restándole la
cámara**: eso hace `aPantalla`.

#### La cámara sigue a Kira
Para que Kira quede en el medio, la cámara se pone media pantalla antes que ella: `camX = centro de Kira - 320`. Y
para que no muestre lo que hay afuera del castillo (el vacío), se recorta entre 0 y `MUNDO_ANCHO - ANCHO`: cerca de
un borde, la cámara se queda quieta y Kira deja de estar en el medio.

#### El mapa chiquito
Arriba a la derecha va el castillo entero a un décimo del tamaño (dividiendo todo por 10): las paredes, Kira como un
puntito y un rectángulo blanco con lo que se ve ahora.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Casi todos los juegos de aventura, de rol y de estrategia tienen un mundo más grande que la pantalla, una cámara que
sigue al personaje y un mapa chiquito en un rincón.

### Errores habituales

**Glitch: ir más rápido en diagonal.** Sin normalizar, en diagonal se avanza 1,41 veces más. Los jugadores lo
descubren enseguida y van siempre en diagonal.

**Dibujar con las coordenadas del castillo.** Si no se resta la cámara, Kira se va de la pantalla y nada sigue a
nadie.

**Una cámara que se sale.** Sin recortarla, cerca de un borde se ve el vacío de afuera del castillo.

**Dividir por cero.** Si no se aprieta nada, el largo es 0: por eso se normaliza solo si es mayor que 0.

### Micro-misión R11-N01-P1 · Igual de rápido para todos lados

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Normalizar | largo = SDL_sqrtf(dx * dx + dy * dy) · si largo > 0: dx /= largo, dy /= largo
recompensa: xp 10, oro 10
```

#### Escena
Kira camina derecho y después en diagonal: en diagonal llega antes. El Glitch se ríe en la esquina. —Una
diagonal es más larga que un lado —dice {mentor}—. Hay que achicar la dirección para que mida uno.

#### Gheco sugiere
Después de leer las teclas, `dx` y `dy` valen -1, 0 o 1. Se divide por el largo de la flecha (Pitágoras):
```c
float largo = SDL_sqrtf(dx * dx + dy * dy);
if (largo > 0) {
    dx /= largo;
    dy /= largo;
}
```
En diagonal, el largo es 1,41: cada parte queda en 0,71, y la flecha mide 1. Derecho, el largo es 1 y no
cambia nada. El `if` es para no dividir por cero cuando no se aprieta nada. El robot va a ir en diagonal un
segundo.

`SDL_sqrtf(x)` es la **raíz cuadrada**.

#### Desafío
Hacé que Kira vaya igual de rápido en diagonal que derecho, dividiendo la dirección por su largo.

#### Pasos
1. Buscá `/* acá: que en diagonal no vaya más rápido: dividir por el largo */`.
2. Debajo, escribí el largo y el `if` de la sugerencia.
3. Tocá **Jugar** y caminá en diagonal (A y W juntas). Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        /* acá: que en diagonal no vaya más rápido: dividir por el largo */
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar A
apretar W
cuadros 60
soltar A
soltar W
```

#### Estado
```
buscar #ff8c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff8c3c: x 445, y 285, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Derecho o en diagonal, Kira llega igual. El Glitch prueba correr en diagonal para ganarle y llega último.

#### Imagen
- Un salón enorme de vidrio de colores por dentro, con pasillos que siguen y una puerta redonda apagada al fondo.
- Kira camina en diagonal por el piso de baldosas de vidrio, segura.
- Un bicho pixelado y chispeante llega último a una esquina, cansado.

### Micro-misión R11-N01-P2 · La cámara

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Cámara | aPantalla: r.x -= camX, r.y -= camY · todo se dibuja con aPantalla
recompensa: xp 10, monedas 4
```

#### Escena
Kira camina hacia la derecha y se va de la pantalla: el castillo es más grande que lo que se ve. —Que la
pantalla la siga —dice {mentor}—. Como una cámara que camina con ella.

#### Gheco sugiere
La cámara ya sigue a Kira (`camX` y `camY` la ponen en el medio). Falta usarla al dibujar: en `aPantalla`, a
todo rectángulo del castillo se le resta la cámara:
```c
r.x -= camX;
r.y -= camY;
```
Las baldosas, las paredes y Kira ya se dibujan con `aPantalla`: con esto, lo que está en la cámara se ve en
la esquina de la pantalla. El robot va a caminar a la derecha dos segundos.

#### Desafío
En aPantalla, restale la cámara al rectángulo, así todo se dibuja visto desde la cámara.

#### Pasos
1. Buscá `/* acá: restarle la cámara, para que se vea dónde está la cámara */`, en `aPantalla`.
2. Debajo, escribí las dos restas de la sugerencia.
3. Tocá **Jugar** y caminá: Kira se queda en el medio y el castillo se mueve. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    /* acá: restarle la cámara, para que se vea dónde está la cámara */
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar D
cuadros 120
soltar D
```

#### Estado
```
buscar #ff8c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff8c3c: x 308, y 225, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Kira se queda en el medio de la pantalla y el castillo pasa a su alrededor: las baldosas, las paredes de
vidrio. Gheco se marea un poquito mirando el piso moverse.

#### Imagen
- Kira en el centro de un pasillo de vidrio de colores, con las paredes que pasan a los costados.
- Arcadia sostiene un marco de cartón con las manos, como si fuera una cámara, siguiendo a Kira.
- Gheco, mareado, mira el piso de baldosas.

### Micro-misión R11-N01-P3 · Una cámara que no se sale

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Recortar | camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO) · camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO)
recompensa: xp 10, monedas 4
```

#### Escena
Kira llega a la esquina del castillo y la pantalla muestra un vacío negro afuera de las paredes. —La cámara
nunca sale del castillo —dice {mentor}—. Cerca del borde, se queda quieta y Kira camina sola.

#### Gheco sugiere
Después de ponerla en el medio, se recorta la cámara:
```c
camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);
```
Como mucho llega a 1280 - 640 = 640: ahí el borde derecho de la pantalla es el borde del castillo. El robot va
a caminar hasta la esquina de arriba a la izquierda.

#### Desafío
Recortá la cámara para que nunca muestre lo que está afuera del castillo.

#### Pasos
1. Buscá `/* acá: que la cámara no se salga del castillo */`.
2. Debajo, escribí los dos `SDL_clamp` de la sugerencia.
3. Tocá **Jugar** y caminá hasta una esquina: no se tiene que ver el vacío. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        /* acá: que la cámara no se salga del castillo */

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar A
apretar W
cuadros 240
soltar A
soltar W
```

#### Estado
```
buscar #ff8c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff8c3c: x 0, y 0, ancho 24, alto 30
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
En la esquina, la cámara se queda quieta y Kira llega sola hasta la pared. Ni un pedacito de vacío. El Glitch,
que esperaba en el vacío, se queda afuera de la pantalla.

#### Imagen
- Kira en la esquina de un salón de vidrio de colores, tocando la pared con la mano.
- Un bicho pixelado y chispeante asomado afuera de una ventana de vidrio, sin poder entrar.
- Arcadia baja su marco de cartón y aplaude.

### Micro-misión R11-N01-P4 · El mapa chiquito

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Mapa | todo dividido por 10, desde (504, 8): paredes, Kira como un punto y un rectángulo blanco con lo que se ve
recompensa: xp 10, monedas 4
```

#### Escena
El castillo es grande y Kira no sabe dónde está. {mentor} saca un papel y lo dibuja chiquito: las paredes, un
punto naranja y un recuadro. —Vos estás acá, y esto es lo que ves.

#### Gheco sugiere
Arriba a la derecha, el castillo a un décimo del tamaño (`/ 10`), a partir de (504, 8):
```c
SDL_FRect mapa = { 504, 8, 128, 96 };
SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
SDL_RenderFillRect(lapiz, &mapa);
SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
for (int i = 0; i < PAREDES; i++) {
    SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                    SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
    SDL_RenderFillRect(lapiz, &p);
}
SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
SDL_RenderFillRect(lapiz, &punto);
SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
SDL_RenderRect(lapiz, &vista);
```
`SDL_max(…, 1)` para que las paredes finas no desaparezcan. El mapa va **sin** `aPantalla`: está pegado a la
pantalla, no al castillo. El robot va a mirar el recuadro blanco.

#### Desafío
Dibujá arriba a la derecha el castillo a un décimo del tamaño, con Kira y lo que se ve.

#### Pasos
1. Buscá `/* acá: el mapa chiquito del castillo, arriba a la derecha (a un décimo del tamaño) */`.
2. Debajo, escribí lo de la sugerencia.
3. Tocá **Jugar** y caminá: el punto y el recuadro se mueven en el mapa. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        /* acá: el mapa chiquito del castillo, arriba a la derecha (a un décimo del tamaño) */
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar D
cuadros 60
soltar D
```

#### Estado
```
buscar #ffffff
```

#### Salida esperada
```
── Estado ──
buscar #ffffff: x 555, y 30, ancho 64, alto 48
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Arriba a la derecha, el castillo entero en chiquito, el punto naranja de Kira y el recuadro blanco que la
sigue. Gheco se sube al rincón de la pantalla y se sienta arriba del mapa, como en un balcón.

#### Imagen
- Un mapa chiquito dibujado a mano, con paredes violetas, un punto naranja y un recuadro blanco.
- Arcadia muestra el mapa en un papel; Kira lo mira y señala dónde está.
- Gheco sentado arriba de un monitor, mirando el mapa como desde un balcón.

## R11-N02 · Paredes de vidrio y gemas

```meta
tipo: tema
criatura: atraviesaparedes
padre: R11-N01
precio: 10
temas: juegos.colisiones
usa: juegos.camara, col.arrays, col.registros
```

### Crónica

Kira camina hacia una pared de vidrio y la atraviesa como si fuera aire. Del otro lado, el **Atraviesaparedes** le
hace una reverencia: él vive en las paredes que no se cierran. Y en el piso brillan unas piedritas celestes que Kira
pisa sin que pase nada.

—Las gemas —dice {mentor}, agachándose—. Hay diez, desparramadas por el castillo. Cada una es una pieza del vitral
de la puerta redonda.

### Objetivos

Hacer que las paredes de vidrio **frenen** a Kira (de a un eje por vez, como en la Montaña Rusa), **juntar** las gemas
al tocarlas y mostrar el **vitral de la puerta** con sus diez huecos, que se van encendiendo.

### Antes de empezar

El nodo anterior. De R08: los choques de a un eje (N02). De R01: los choques de rectángulos (N06). De R03: el
arreglo de cosas que se apagan (los ladrillos).

### Explicación

#### Las paredes, en un arreglo
`paredes` es un arreglo de rectángulos. Para saber si Kira se metió en una, se recorren todas con un `for` y se
pregunta con `toca` (los choques de rectángulos de R01).

#### De a un eje por vez
Si se mueve en x y en y a la vez y choca, no se sabe para dónde volver. Por eso, como en la Montaña Rusa: **primero**
se mueve de costado y, si se metió en una pared, se la pone justo al borde (si iba a la derecha, `pared.x - kira.w`;
si iba a la izquierda, `pared.x + pared.w`). **Después**, lo mismo para arriba y para abajo. Así se desliza por las
paredes en diagonal, sin trabarse.

#### Las gemas
`lugares` dice dónde está cada gema; `juntada[i]` dice si la gema `i` ya se juntó. Al tocar una que no estaba juntada,
se marca y se suma una a `juntadas`. Las juntadas no se dibujan más.

#### El vitral de la puerta
Arriba a la izquierda, los diez huecos del vitral de la puerta redonda: los primeros `juntadas` se encienden en
dorado. No importa **cuál** gema se juntó: importa cuántas van.

#### Dónde está Kira
Abajo se muestra la posición de Kira **en el castillo** (no en la pantalla): sirve para ver que, aunque en la
pantalla esté siempre en el medio, en el castillo camina.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Mundos con paredes y cosas para juntar: casi todos los juegos de aventura y de laberintos. Y la barra de «cuántas
te faltan» es de lo primero que mira un jugador.

### Errores habituales

**Atraviesaparedes: mover los dos ejes juntos.** Al chocar en diagonal, Kira se traba o se teletransporta. De a un eje.

**Volver al lado equivocado.** Si iba a la derecha, el borde es el de la izquierda de la pared (`pared.x - kira.w`),
y al revés.

**Juntar la misma gema dos veces.** Sin `juntada[i]`, cada cuadro que Kira está arriba suma una más.

### Micro-misión R11-N02-P1 · Chocar de costado

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
criatura: atraviesaparedes
carta: Eje x | kira.x += dx… · por cada pared: si toca: kira.x = dx > 0 ? pared.x - kira.w : pared.x + pared.w
recompensa: xp 10, oro 10
```

#### Escena
Kira atraviesa la pared de la derecha y el Atraviesaparedes aplaude. —Primero de costado —dice {mentor}—. Si
te metiste, volvés justo al borde.

#### Gheco sugiere
Después de moverla de costado, se mira cada pared:
```c
for (int i = 0; i < PAREDES; i++) {
    if (toca(kira, paredes[i])) {
        kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
    }
}
```
Si iba a la derecha (`dx > 0`), queda pegada al lado izquierdo de la pared; si no, al derecho. Los dos
`SDL_clamp` de antes ya no hacen falta: los bordes del castillo también son paredes. El robot va a caminar a la
derecha, contra una pared, un segundo.

`SDL_FPoint` es un **punto** con `x` e `y` (con decimales).

#### Desafío
Si al moverse de costado Kira se metió en una pared, ponela justo al borde de esa pared.

#### Pasos
1. Buscá `/* acá: si de costado se metió en una pared, volver justo al borde de esa pared */`.
2. Debajo, escribí el `for` de la sugerencia.
3. Tocá **Jugar** y caminá contra una pared de costado: tiene que frenar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        /* acá: si de costado se metió en una pared, volver justo al borde de esa pared */
        kira.y += dy * 220 * dt;


        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar D
cuadros 60
soltar D
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 736, Y 440 | GEMAS 0/10
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;


        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«KIRA EN X 736»: la pared la frena justo en el borde. El Atraviesaparedes golpea el vidrio del otro lado, sin
poder pasar.

#### Imagen
- Kira apoya la mano en una pared de vidrio de colores que la frena.
- Una criatura translúcida golpea el vidrio del otro lado, sin poder pasar.
- Gheco sentado arriba de la pared de vidrio, mirando.

### Micro-misión R11-N02-P2 · Chocar para arriba y para abajo

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Eje y | kira.y += dy… · por cada pared: si toca: kira.y = dy > 0 ? pared.y - kira.h : pared.y + pared.h
recompensa: xp 10, monedas 4
```

#### Escena
Ahora Kira baja y atraviesa la pared de abajo. —Lo mismo —dice {mentor}—, para arriba y para abajo.

#### Gheco sugiere
Después de moverla para arriba o para abajo:
```c
for (int i = 0; i < PAREDES; i++) {
    if (toca(kira, paredes[i])) {
        kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
    }
}
```
Igual que de costado, pero con `y` y el alto (`h`). Con los dos ejes por separado, Kira se desliza por las
paredes en diagonal. El robot va a caminar para abajo, contra una pared, un segundo y medio.

#### Desafío
Si al moverse para arriba o para abajo Kira se metió en una pared, ponela justo al borde.

#### Pasos
1. Buscá `/* acá: lo mismo para arriba y para abajo */`.
2. Debajo, escribí el `for` de la sugerencia.
3. Tocá **Jugar** y caminá contra una pared de arriba o de abajo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        /* acá: lo mismo para arriba y para abajo */


        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar S
cuadros 90
soltar S
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 630 | GEMAS 0/10
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }


        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«KIRA EN X 600, Y 630»: la pared de abajo la frena. Kira prueba en diagonal y se desliza pegada al vidrio, sin
trabarse. El Atraviesaparedes se va a buscar otro castillo.

#### Imagen
- Kira se desliza pegada a una pared de vidrio de colores, en diagonal.
- Una criatura translúcida se va caminando por un pasillo, con una valijita.
- Arcadia golpea el vidrio con los nudillos, conforme.

### Micro-misión R11-N02-P3 · Juntar gemas

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Juntar | por cada gema: si !juntada[i] y toca(kira, gema): juntada[i] = true, juntadas++
recompensa: xp 10, monedas 4
```

#### Escena
Kira pisa una gema celeste y no pasa nada. —Hay que levantarla —dice {mentor}—. Y una sola vez: no vale
juntarla sesenta veces por segundo.

#### Gheco sugiere
Después de moverla, se mira cada gema:
```c
for (int i = 0; i < GEMAS; i++) {
    SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
    if (!juntada[i] && toca(kira, gema)) {
        juntada[i] = true;
        juntadas++;
    }
}
```
`!juntada[i]` es «todavía no la juntó». Las juntadas ya no se dibujan. Hay una gema justo a la derecha de
donde arranca Kira: el robot va a ir a buscarla.

#### Desafío
Si Kira toca una gema que todavía no juntó, marcala como juntada y sumala.

#### Pasos
1. Buscá `/* acá: si Kira toca una gema que todavía no juntó, juntarla */`.
2. Debajo, escribí el `for` de la sugerencia.
3. Tocá **Jugar** y caminá a la derecha hasta la gema. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        /* acá: si Kira toca una gema que todavía no juntó, juntarla */

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar D
cuadros 30
soltar D
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 709, Y 440 | GEMAS 1/10
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«GEMAS 1/10». Kira levanta la gema: es un pedacito de vidrio celeste, tibio, que late como un corazón. Gheco se
asoma para verla de cerca.

#### Imagen
- Una gema de vidrio celeste, tibia y brillante, en la palma de Kira.
- Gheco, chiquito, se asoma desde el hombro de Kira para mirar la gema.
- Al fondo, una puerta redonda de vitral apagada con diez huecos vacíos.

### Micro-misión R11-N02-P4 · El vitral de la puerta

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Vitral | diez huecos: si i < juntadas, dorado (255, 220, 0); si no, apagado (60, 50, 90)
recompensa: xp 10, monedas 4
```

#### Escena
{mentor} señala la puerta redonda del fondo. —Mirá: tiene diez huecos. Que se vea cuántos llevás: un hueco
encendido por cada gema.

#### Gheco sugiere
Arriba a la izquierda, diez cuadraditos, uno al lado del otro (de a 16):
```c
for (int i = 0; i < GEMAS; i++) {
    if (i < juntadas) {
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
    } else {
        SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
    }
    SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
    SDL_RenderFillRect(lapiz, &hueco);
}
```
Los primeros `juntadas` van en dorado; el resto, apagados. El robot va a juntar la gema de al lado.

#### Desafío
Dibujá los diez huecos del vitral: encendidos los que ya tienen su gema, apagados los demás.

#### Pasos
1. Buscá `/* acá: el vitral de la puerta: diez huecos, y los primeros «juntadas» encendidos */`.
2. Debajo, escribí el `for` de la sugerencia.
3. Tocá **Jugar** y juntá una gema: se tiene que encender un hueco. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        /* acá: el vitral de la puerta: diez huecos, y los primeros «juntadas» encendidos */
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar D
cuadros 30
soltar D
```

#### Estado
```
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 12, y 12, ancho 12, alto 12
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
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

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);        /* Kira */
        SDL_FRect k = aPantalla(kira);
        SDL_RenderFillRect(lapiz, &k);

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Un hueco dorado, nueve apagados. En el fondo del castillo, la puerta redonda hace un clic suave y uno de sus
vidrios se enciende. Faltan nueve.

#### Imagen
- Una puerta redonda de vitral con uno solo de sus diez vidrios encendido en dorado.
- Kira mira la puerta, decidida; Arcadia le apoya una mano en el hombro.
- Gheco cuenta con los dedos los huecos que faltan.

## R11-N03 · Los Glitches del castillo

```meta
tipo: tema
criatura: glitch
padre: R11-N02
precio: 10
temas: juegos.ia
usa: col.registros, col.arrays, mem.punteros, juegos.colisiones
```

### Crónica

Mientras Kira junta gemas, por los vidrios del castillo empiezan a pasar manchitas rojas: **Glitches**, decenas, que
se meten por las rendijas. —Son los errores que quedaron en el castillo cuando él se fue —dice {mentor}—. Treinta
años sin nadie que los corrija. Si te ven, te persiguen. Y como son errores, atraviesan las paredes.

### Objetivos

Hacer que los Glitches **persigan** a Kira cuando la ven, que al tocarla le **saquen una vida** (con un segundo de
**invulnerable** después de cada golpe, en el que Kira **parpadea**) y que al quedarse sin vidas se **pierda**.

### Antes de empezar

El nodo anterior. De R07: los fantasmas que persiguen (N04). De R08: la energía y el golpe (N06). De R03: el arreglo
de estructuras.

### Explicación

#### Los Glitches, en un arreglo de estructuras
Cada Glitch es un `Bicho`: su caja, su velocidad, hasta dónde ve (`vision`), si la está viendo y si está vivo. Hay
lugar para doce (`bichos[BICHOS]`); al principio, tres. Para cambiar uno adentro del `for` se usa un **puntero**:
`Bicho *b = &bichos[i];` y después `b->caja`, como en el buzón de la red.

#### Ver y perseguir
La flecha de él hacia Kira es `(hx, hy)`, y su largo es la **distancia** (Pitágoras, como al normalizar en N01). Si
la distancia es menor que su visión, la vio: va hacia ella con la flecha **normalizada** (dividida por la distancia)
por su velocidad. Así cada uno va a su ritmo, en línea recta, y atraviesa las paredes (son errores).

#### El golpe y el segundo invulnerable
Si un Glitch toca a Kira, le saca una vida. Pero si siguiera tocándola, le sacaría una por cuadro: sesenta por
segundo. Por eso, después de cada golpe, Kira queda **invulnerable** un segundo (`invulnerable = 1`, y se le resta
`dt` en cada vuelta): mientras dure, no le pueden pegar.

#### El parpadeo
Para que se note, mientras es invulnerable Kira parpadea: `SDL_fmodf(invulnerable, 0.16f)` es el resto de dividir
por 0,16 (va de 0 a 0,16 una y otra vez). Si es menor que 0,08, no se dibuja: la mitad del tiempo se ve y la mitad
no, unas seis veces por segundo.

#### Perder
Sin vidas, `perdio` es `true`: el `dt` pasa a ser 0 y todo queda quieto, con el cartel. En el nodo 5 vuelve a
empezar con la R.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Enemigos que te ven y te persiguen, un ratito invulnerable después de un golpe y el parpadeo que lo avisa: es lo más
común de los juegos de acción, de Zelda en adelante.

### Errores habituales

**Glitch: sesenta golpes por segundo.** Sin el segundo invulnerable, un Glitch que toca a Kira le saca todas las vidas
en un instante.

**Perseguir sin normalizar.** Si se suma la flecha entera, el Glitch salta hasta Kira de golpe (o va más rápido
cuanto más lejos está).

**Dividir por una distancia 0.** Si está justo encima de ella, la distancia es 0: por eso se mueve solo si es mayor
que 1.

**Copiar la estructura en lugar de apuntarla.** `Bicho b = bichos[i];` es una copia: lo que se le cambia no le pasa
al Glitch de verdad. Con `Bicho *b = &bichos[i];`, sí.

### Micro-misión R11-N03-P1 · Si te ve, te persigue

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Perseguir | distancia = SDL_sqrtf(hx*hx + hy*hy) · si distancia < vision: caja += (hx, hy) / distancia * velocidad * dt
recompensa: xp 10, oro 10
```

#### Escena
Un Glitch rojo está quieto en el pasillo, cerca de Kira. —Todavía no sabe mirar —dice {mentor}—. Cuando
aprenda, si estás cerca, va a venir derecho hacia vos.

#### Gheco sugiere
La flecha `(hx, hy)` y la `distancia` ya están. En lugar de `(void)distancia;`:
```c
b->persigue = distancia < b->vision;
if (b->persigue && distancia > 1) {
    b->caja.x += hx / distancia * b->velocidad * dt;
    b->caja.y += hy / distancia * b->velocidad * dt;
}
```
`hx / distancia` es la flecha normalizada (mide 1), como en N01. `b` es un puntero al Glitch, por eso `->`. El
robot no va a moverse: va a esperar dos segundos.

#### Desafío
Si un Glitch ve a Kira, que vaya hacia ella en línea recta, a su velocidad.

#### Pasos
1. Buscá `/* acá: si la ve (está más cerca que su visión), ir hacia ella a su velocidad */`.
2. Borrá el `(void)distancia;` y escribí lo de la sugerencia.
3. Tocá **Jugar** y quedate quieta: el Glitch de arriba a la derecha se acerca. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            /* acá: si la ve (está más cerca que su visión), ir hacia ella a su velocidad */
            (void)distancia;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = true;
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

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
buscar #eb5046
```

#### Salida esperada
```
── Estado ──
buscar #eb5046: x 414, y 186, ancho 22, alto 22
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = true;
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Glitch levanta un «!» chiquito y va derecho hacia Kira, atravesando el vidrio. Kira da un paso atrás. —Bueno
—dice—, ahora sí da miedito.

#### Imagen
- Un bicho pixelado rojo y chispeante con un signo de exclamación arriba, atravesando una pared de vidrio.
- Kira da un paso atrás, sorprendida pero decidida.
- Gheco se esconde detrás de la pierna de Kira.

### Micro-misión R11-N03-P2 · El golpe

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Golpe | si toca(kira, b->caja) e invulnerable <= 0: vidas--, invulnerable = 1 (un segundo)
recompensa: xp 10, monedas 4
```

#### Escena
El Glitch llega hasta Kira, la atraviesa y no pasa nada. —Si te toca, te duele —dice {mentor}—. Pero una vez:
después tenés un segundo para escaparte.

#### Gheco sugiere
Adentro del `for` de los Glitches:
```c
if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
    vidas--;
    invulnerable = 1;
}
```
`invulnerable` ya baja con el `dt`: después de un golpe, durante un segundo no le pueden pegar. Arriba están
los corazones. El robot va a quedarse quieto tres segundos.

#### Desafío
Si un Glitch toca a Kira y no es invulnerable, sacale una vida y dale un segundo de invulnerable.

#### Pasos
1. Buscá `/* acá: si toca a Kira y no es invulnerable, le saca una vida y le da un segundo de invulnerable */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y dejate tocar: se va un corazón por segundo, no todos juntos. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            /* acá: si toca a Kira y no es invulnerable, le saca una vida y le da un segundo de invulnerable */
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = true;
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 180
```

#### Estado
```
buscar #eb465a
```

#### Salida esperada
```
── Estado ──
buscar #eb465a: x 12, y 48, ancho 60, alto 12
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = true;
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Se va un corazón, y después de un segundo, otro. Kira se escapa corriendo, con el Glitch atrás. —¡Ya entendí!
—grita—. ¡Ya entendí!

#### Imagen
- Kira corre por un pasillo de vidrio de colores, con un bicho rojo pixelado atrás.
- Cinco corazones rojos flotando, uno de ellos apagándose.
- Arcadia le grita indicaciones desde un costado; Gheco corre en el hombro de Kira.

### Micro-misión R11-N03-P3 · Parpadear

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Parpadeo | seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f) · si no se ve, no se dibuja
recompensa: xp 10, monedas 4
```

#### Escena
—¿Cómo sé que todavía no me pueden pegar? —pregunta Kira. —Parpadeando —dice {mentor}—. Como en todos los
juegos: mientras parpadeás, estás a salvo.

#### Gheco sugiere
En lugar de `bool seVe = true;`:
```c
bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
```
`SDL_fmodf(a, b)` es el **resto** de dividir `a` por `b`, con coma: mientras `invulnerable` baja, el resto va de
0,16 a 0 una y otra vez. La mitad de las veces es menor que 0,08 y Kira no se dibuja. El robot va a mirar justo
después del primer golpe.

#### Desafío
Mientras es invulnerable, que Kira no se dibuje la mitad del tiempo, para que parpadee.

#### Pasos
1. Buscá `/* acá: mientras es invulnerable, Kira parpadea: un rato se ve y un rato no */`.
2. Reemplazá el renglón de abajo por el de la sugerencia.
3. Tocá **Jugar** y dejate tocar: Kira tiene que parpadear un segundo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        /* acá: mientras es invulnerable, Kira parpadea: un rato se ve y un rato no */
        bool seVe = true;
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 178
```

#### Estado
```
pixel 320 240
```

#### Salida esperada
```
── Estado ──
pixel 320 240: #100a1e
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Kira parpadea después de cada golpe, y en ese ratito se escapa. Gheco la imita, apareciendo y desapareciendo
detrás de una columna.

#### Imagen
- Kira con un contorno de luz que titila, corriendo, medio transparente.
- Gheco se asoma y se esconde detrás de una columna de vidrio, jugando.
- Arcadia se ríe al ver a Gheco.

### Micro-misión R11-N03-P4 · Sin corazones

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Perder | si vidas <= 0: perdio = true → dt = 0 y el cartel
recompensa: xp 10, monedas 4
```

#### Escena
Kira se queda sin corazones y sigue caminando, como si nada. —Si te quedás sin vidas —dice {mentor}—, se
terminó. Y el castillo tiene que decirlo.

#### Gheco sugiere
Después del `for` de los Glitches:
```c
if (vidas <= 0) {
    perdio = true;
}
```
Con `perdio`, el `dt` pasa a ser 0 (todo quieto) y aparece el cartel. El robot va a quedarse quieto hasta
perder todo.

#### Desafío
Cuando Kira se queda sin vidas, marcá que se perdió.

#### Pasos
1. Buscá `/* acá: sin vidas, se perdió */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y dejate tocar cinco veces: tiene que aparecer el cartel. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        /* acá: sin vidas, se perdió */

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 480
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 440 | GEMAS 0/10 | LOS GLITCHES GANARON
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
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

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«LOS GLITCHES GANARON». Todo se queda quieto, los Glitches también, con sus «!» arriba. Kira resopla. —La
próxima, con algo para defenderme.

#### Imagen
- Una pantalla de juego quieta con bichos rojos pixelados con signos de exclamación arriba.
- Kira sentada en el piso de vidrio, resoplando, con el pelo despeinado.
- Arcadia le extiende la mano para levantarla; Gheco le acerca una gaseosa.

## R11-N04 · La espada de luz

```meta
tipo: tema
criatura: glitch
padre: R11-N03
precio: 10
temas: juegos.colisiones
usa: juegos.ia, col.registros, prog.matematica-azar
```

### Crónica

{mentor} abre una vitrina de la entrada. Adentro hay una espada corta de vidrio, apagada, con una etiqueta escrita a
mano: «para corregir». —El Vidriero no peleaba —dice—: corregía. Un toque de luz, adelante tuyo, y el error se
achica. Dos toques, y se va.

Kira la levanta y la agita. No pasa nada, y los Glitches siguen llegando, uno más cada tanto, por las rendijas.

### Objetivos

Dar un **espadazo** con Espacio que dura un instante y se **enfría** antes del siguiente, poner su caja **adelante de
Kira**, para donde mira, que cada espadazo toque a cada Glitch **una sola vez** (dos toques y se va) y que aparezcan
Glitches **nuevos** cada 7 segundos.

### Antes de empezar

El nodo anterior. De R08: el cañoncito que mira para donde camina Latita (N05). De R06: el lugar libre en un arreglo
(las balas).

### Explicación

#### Un espadazo: dos relojes
Un espadazo no dura para siempre: `golpe` dice cuánto le queda (0,15 segundos) y `enfriar`, cuánto falta para poder
dar otro (0,35). Los dos bajan con el `dt`. Si se pudiera dar uno por cuadro, alcanzaría con dejar apretado el
Espacio.

#### Adelante, para donde mira
`miraX` y `miraY` guardan la última dirección en que caminó Kira (ya normalizada en N01). La caja del espadazo va a
26 píxeles de su centro **en esa dirección**: `centro + mira * 26`, y se le resta la mitad de su tamaño (12) para que
quede centrada ahí. Así, si mira a la izquierda, golpea a la izquierda; en diagonal, en diagonal.

#### Una vez por espadazo
Mientras dura el espadazo (9 cuadros), la caja está ahí: si le restara vida en cada cuadro, un solo golpe lo
borraría. Por eso cada Glitch tiene `golpeado`: el primer cuadro que lo toca le saca una vida y lo marca; los
siguientes, no. Cada espadazo **nuevo** los desmarca a todos. Además, el golpe lo empuja 40 píxeles para donde mira
Kira, para darle tiempo.

#### Glitches nuevos
Cada 7 segundos (`aparecer`), uno nuevo en una esquina al azar (`SDL_rand(4)`), con una velocidad un poco al azar. Se
busca el **primer lugar libre** del arreglo (uno que no esté vivo) y se lo pone ahí, como las balas de la Pista de
los Biplanos. Si no hay lugar, no aparece.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Un ataque con su caja, su duración y su tiempo de espera es la base de cualquier juego de acción. Y que aparezcan más
enemigos con el tiempo hace que el juego se ponga más difícil solo.

### Errores habituales

**Glitch: un golpe que dura muchos cuadros y pega en todos.** Sin `golpeado`, un espadazo saca todas las vidas de
una vez.

**La caja del golpe en el medio de Kira.** Pega para todos lados a la vez. Va adelante, para donde mira.

**Un espadazo por cuadro.** Sin `enfriar`, dejar apretado el Espacio es invencible.

**Escribir en un lugar ocupado.** Si el Glitch nuevo va en cualquier lugar, puede pisar a uno vivo. Se busca uno libre.

### Micro-misión R11-N04-P1 · El espadazo

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Espadazo | si enfriar <= 0: golpe = 0.15f, enfriar = 0.35f, y todos los Glitches con golpeado = false
recompensa: xp 10, oro 10
```

#### Escena
Kira aprieta Espacio con la espada en la mano y no sale nada. —Un toque de luz —dice {mentor}—, cortito. Y
después, un respiro antes del siguiente.

#### Gheco sugiere
Cuando se aprieta Espacio, si ya se enfrió el anterior:
```c
if (enfriar <= 0) {
    golpe = 0.15f;
    enfriar = 0.35f;
    for (int i = 0; i < BICHOS; i++) {
        bichos[i].golpeado = false;
    }
}
```
`golpe` y `enfriar` ya bajan con el `dt`, y mientras `golpe > 0` se dibuja la luz. El `for` hace que el
espadazo sea nuevo para todos los Glitches. El robot va a apretar Espacio y mirar la luz.

#### Desafío
Con Espacio, si ya se enfrió el anterior, dá un espadazo de 0,15 segundos que se enfría en 0,35.

#### Pasos
1. Buscá `/* acá: si ya se enfrió, un espadazo: dura 0,15 segundos, se enfría en 0,35 y es nuevo para todos */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y apretá Espacio: tiene que aparecer una luz clarita. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                /* acá: si ya se enfrió, un espadazo: dura 0,15 segundos, se enfría en 0,35 y es nuevo para todos */
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 - 12, kira.y + kira.h / 2 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
tecla Espacio
cuadros 3
```

#### Estado
```
buscar #fff0b4
```

#### Salida esperada
```
── Estado ──
buscar #fff0b4: x 308, y 228, ancho 24, alto 24
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 - 12, kira.y + kira.h / 2 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Una luz clarita, cortita, sale de la espada de vidrio. Kira la agita de nuevo, enseguida, y no pasa nada: hay
que esperar un poquito. —Como respirar —dice {mentor}.

#### Imagen
- Una espada corta de vidrio transparente que se enciende con una luz clarita, en la mano de Kira.
- Una vitrina abierta de vidrio con una etiqueta escrita a mano, sin letras legibles.
- Gheco mira la luz de la espada con los ojos muy abiertos.

### Micro-misión R11-N04-P2 · Adelante, para donde mira

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Caja del golpe | { centro x + miraX * 26 - 12, centro y + miraY * 26 - 12, 24, 24 }
recompensa: xp 10, monedas 4
```

#### Escena
La luz sale del medio de Kira, como una burbuja. —Adelante —dice {mentor}—, para donde mirás. Si no, le pegás
a tu propia sombra.

#### Gheco sugiere
En lugar de la caja en el medio:
```c
SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };
```
El centro de Kira, más 26 para donde mira, menos 12 (la mitad de 24) para que la caja quede centrada ahí.
`miraX` y `miraY` ya guardan la última dirección en que caminó. El robot va a caminar a la izquierda y dar un
espadazo.

#### Desafío
Poné la caja del golpe adelante de Kira, a 26 píxeles de su centro, para donde mira.

#### Pasos
1. Buscá `/* acá: la caja del golpe, de 24 × 24, adelante de Kira: a 26 de su centro, para donde mira */`.
2. Reemplazá el renglón de abajo por el de la sugerencia.
3. Tocá **Jugar**, caminá para un lado y apretá Espacio: la luz sale para ese lado. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        /* acá: la caja del golpe, de 24 × 24, adelante de Kira: a 26 de su centro, para donde mira */
        SDL_FRect espada = { kira.x + kira.w / 2 - 12, kira.y + kira.h / 2 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar A
cuadros 10
soltar A
tecla Espacio
cuadros 3
```

#### Estado
```
buscar #fff0b4
```

#### Salida esperada
```
── Estado ──
buscar #fff0b4: x 282, y 228, ancho 24, alto 24
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La luz sale adelante, para donde mira Kira: a la izquierda, a la derecha, en diagonal. Kira practica unos
espadazos al aire, como en las Forjas. Gheco aplaude cada uno.

#### Imagen
- Kira da un espadazo de luz hacia un costado, en posición de esgrima.
- Un arco de luz clarita adelante de la espada de vidrio.
- Gheco aplaude sentado arriba de una columna de vidrio.

### Micro-misión R11-N04-P3 · Corregir

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Golpear | si golpe > 0, !golpeado y toca(espada, caja): golpeado = true, vida--, empujarlo 40 · vida <= 0: vivo = false
recompensa: xp 10, monedas 4
```

#### Escena
El Glitch llega, Kira le da un espadazo de lleno y el Glitch ni se entera. —Un toque, y se achica —dice
{mentor}—. Dos, y se va. Pero un toque por espadazo.

#### Gheco sugiere
Adentro del `for` de los Glitches, antes de lo de tocar a Kira:
```c
if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
    b->golpeado = true;
    b->vida--;
    b->caja.x += miraX * 40;
    b->caja.y += miraY * 40;
    if (b->vida <= 0) {
        b->vivo = false;
    }
}
```
Con `golpeado`, cada espadazo lo toca una vez sola. El empujón lo aleja para donde mira Kira. El robot va a
esperar al Glitch de arriba a la derecha y darle dos espadazos.

#### Desafío
Si el espadazo toca a un Glitch por primera vez, sacale una vida y empujalo; sin vida, que se vaya.

#### Pasos
1. Buscá `/* acá: si el espadazo lo toca por primera vez, le saca una vida, lo empuja y, sin vida, se va */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, esperá al Glitch y dale dos espadazos. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            /* acá: si el espadazo lo toca por primera vez, le saca una vida, lo empuja y, sin vida, se va */
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 165
tecla Espacio
cuadros 30
tecla Espacio
cuadros 30
tecla Espacio
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 440 | GEMAS 0/10 | GLITCHES 2
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Primer espadazo: el Glitch sale despedido, más chiquito. Segundo: se deshace en chispitas rojas, que se apagan
en el piso de vidrio. «GLITCHES 2». —Corregido —dice Kira, y sopla la espada.

#### Imagen
- Un bicho rojo pixelado que se deshace en chispitas rojas al tocarlo una luz clarita.
- Kira sopla la punta de su espada de vidrio, como en las películas.
- Arcadia aplaude; Gheco junta una chispita apagada del piso.

### Micro-misión R11-N04-P4 · Cada vez más

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Aparecer | cada 7 s: una esquina con SDL_rand(4) · el primer lugar con !vivo: ponerBicho(i, …, 100 + SDL_rand(60))
recompensa: xp 10, monedas 4
```

#### Escena
Por las rendijas del vidrio siguen entrando manchitas rojas. —Treinta años de errores —dice {mentor}—. No se
terminan de una vez: aparecen de a uno, cada tanto.

#### Gheco sugiere
Cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre:
```c
aparecer -= dt;
if (aparecer <= 0) {
    aparecer = 7;
    const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
    SDL_FPoint donde = esquinas[SDL_rand(4)];
    for (int i = 0; i < BICHOS; i++) {
        if (!bichos[i].vivo) {
            ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
            break;
        }
    }
}
```
`break` corta el `for` apenas encontró un lugar: si no, llenaría todos. Abajo se cuenta cuántos hay. El robot
va a escaparse a la izquierda siete segundos.

#### Desafío
Cada 7 segundos, poné un Glitch nuevo en una esquina al azar, en el primer lugar libre del arreglo.

#### Pasos
1. Buscá `/* acá: cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre */`.
2. Debajo, escribí lo de la sugerencia.
3. Tocá **Jugar** y esperá: abajo, «GLITCHES» tiene que subir. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        /* acá: cada 7 segundos, un Glitch nuevo en una esquina al azar, en el primer lugar libre */
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 10
apretar A
cuadros 430
soltar A
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 24, Y 440 | GEMAS 0/10 | GLITCHES 4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && !perdio) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (perdio) {
            dt = 0;                     /* se terminó: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && !perdio) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (perdio) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - 21 * 4, 110, "LOS GLITCHES GANARON");
            SDL_SetRenderScale(lapiz, 1, 1);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«GLITCHES 4», y subiendo. Kira se acomoda la espada en la mano. —Que vengan —dice—. Tengo diez gemas para
juntar.

#### Imagen
- Manchitas rojas que entran por las rendijas de una pared de vidrio de colores.
- Kira en guardia con su espada de luz, decidida, en un pasillo de vidrio.
- Gheco, valiente, en guardia con un palito al lado de Kira.

## R11-N05 · El castillo entero: inicio, pausa, final y sonido

```meta
tipo: tema
criatura: bucle_eterno
padre: R11-N04
precio: 10
temas: juegos.estados
usa: juegos.sonido, prog.enums, juegos.bucle
```

### Crónica

Kira junta gemas, corrige Glitches y se cansa, pero el castillo no la deja parar: no hay pausa, no hay final, no se
puede volver a empezar. Las gemas suenan sin sonido y los golpes, también. El aro del **Bucle Eterno** da vueltas en
el techo: un juego que no termina nunca es su lugar favorito.

En la entrada del castillo hay una pantalla vieja, apagada, con un cartel que se adivina debajo del polvo:
«EMPEZAR». {mentor} lo limpia con la manga y se queda mirándolo.

### Objetivos

Armar el juego entero con **estados** (inicio, jugando, pausa y final): empezar con Enter, la pausa con la P, una
partida nueva con la R y los **sonidos** de juntar, golpear y recibir un golpe.

### Antes de empezar

El nodo anterior. De R02: el menú con un `enum` (N05) y los pitidos (N06). De R01: el sonido (N09).

### Explicación

#### Los estados
`enum Estado { INICIO, JUGANDO, PAUSA, FIN }` dice en qué parte está el juego. Fuera de `JUGANDO`, el `dt` es 0:
nada se mueve, pero se sigue dibujando (con el cartel de ese estado arriba).
- **INICIO**: el cartel «EL GUARDIAN DE LAS GEMAS» y «ENTER: EMPEZAR».
- **JUGANDO**: el juego.
- **PAUSA**: todo quieto; con la P se sigue.
- **FIN**: se perdió (sin vidas) o se ganó (las diez gemas); con la R, otra vez.

#### Una partida nueva
Volver a empezar es poner **todo** como al principio: Kira en su lugar, las gemas sin juntar, las vidas, los relojes
y los Glitches (se apagan todos y se ponen los tres del principio). Ese bloque está una vez, arriba del bucle de
eventos, y se hace cuando `empezarDeNuevo` es `true`. Así la R solo tiene que pedirlo.

#### Ganar
Con las diez gemas, `gano` es `true` y el estado pasa a FIN, con el cartel «LA PUERTA TIENE SUS DIEZ GEMAS». Juntarlas
todas lleva un buen rato: es para jugarlo vos.

#### Los sonidos
El `pitido` de R01: un sonido armado con un seno, sin archivos. Uno agudo y corto para juntar una gema, uno más
cortito para el espadazo y uno grave para recibir un golpe. Distintos, para que se sepa qué pasó sin mirar.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Un juego de verdad tiene su pantalla de inicio, su pausa, su final y su «otra vez». Con eso, el Guardián de las Gemas
está completo: se puede jugar de principio a fin, perder, ganar y volver a empezar.

### Errores habituales

**Bucle Eterno: un juego sin final ni pausa.** Nadie lo puede dejar ni empezar de nuevo.

**Olvidarse algo en la partida nueva.** Si las gemas no se desmarcan, la partida nueva arranca ganada; si los Glitches
no se apagan, arranca con todos los de la anterior.

**Que el espadazo ande en la pausa.** Por eso el Espacio pregunta `estado == JUGANDO`.

**La misma tecla para dos cosas.** La P pausa y despausa: con `else if`, para que no haga las dos en la misma vuelta.

### Micro-misión R11-N05-P1 · Enter: empezar

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Inicio | estado == INICIO y tecla == SDLK_RETURN: estado = JUGANDO
recompensa: xp 10, oro 10
```

#### Escena
El castillo arranca con su cartel: «EL GUARDIAN DE LAS GEMAS», «ENTER: EMPEZAR». Kira aprieta Enter y el
cartel no se va. —Es la primera puerta del juego —dice {mentor}—: hay que poder abrirla.

#### Gheco sugiere
En los eventos de tecla:
```c
if (estado == INICIO && tecla == SDLK_RETURN) {
    estado = JUGANDO;
}
```
`SDLK_RETURN` es el Enter. Mientras está en `INICIO`, el `dt` es 0 y nada se mueve. El robot va a apretar Enter
y mirar la pantalla.

#### Desafío
Que en el inicio, con Enter, se empiece a jugar.

#### Pasos
1. Buscá `/* acá: en el inicio, con Enter se empieza a jugar */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y apretá Enter: el cartel se tiene que ir. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                /* acá: en el inicio, con Enter se empieza a jugar */
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
cuadros 5
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 440 | GEMAS 0/10 | GLITCHES 3
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Enter, y el cartel se va: el castillo se despierta con sus Glitches y sus gemas. Kira mira la pantalla vieja de la
entrada: también dice «EMPEZAR». —Él dejaba todos sus juegos así —dice {mentor}—, esperando.

#### Imagen
- Una pantalla vieja en la entrada de un castillo de vidrio, con un cartel brillante sin letras legibles.
- Kira aprieta un botón grande y redondo al lado de la pantalla.
- Arcadia mira la pantalla, pensativa; Gheco sopla el polvo de un rincón.

### Micro-misión R11-N05-P2 · Pausa

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Pausa | P en JUGANDO: PAUSA · P en PAUSA: JUGANDO (con else if)
recompensa: xp 10, monedas 4
```

#### Escena
—¡Un segundo, que me pica la nariz! —dice Kira, y el castillo sigue. Un Glitch le pega mientras se rasca. —Todo
juego tiene pausa —dice {mentor}.

#### Gheco sugiere
La misma tecla para entrar y para salir:
```c
if (tecla == SDLK_P && estado == JUGANDO) {
    estado = PAUSA;
} else if (tecla == SDLK_P && estado == PAUSA) {
    estado = JUGANDO;
}
```
El `else` hace falta: sin él, la P pasa a PAUSA y, en el renglón siguiente, de vuelta a JUGANDO. El robot va a
empezar, jugar un ratito y apretar la P.

#### Desafío
Con la P, que el juego se pause, y con otra P, que siga.

#### Pasos
1. Buscá `/* acá: con la P, pausa si se está jugando, y si estaba en pausa, se sigue */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, apretá Enter y después la P: tiene que decir «PAUSA». Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                /* acá: con la P, pausa si se está jugando, y si estaba en pausa, se sigue */
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
cuadros 20
tecla P
cuadros 5
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 440 | GEMAS 0/10 | GLITCHES 3 | PAUSA | P: SEGUIR
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«PAUSA». Los Glitches se quedan quietos en el aire, con sus «!» arriba. Kira se rasca la nariz tranquila. Gheco
aprovecha para dibujarle bigotes a uno.

#### Imagen
- Bichos rojos pixelados congelados en el aire en un pasillo de vidrio, como en una foto.
- Kira se rasca la nariz, tranquila.
- Gheco le dibuja bigotes con un marcador a un bicho congelado.

### Micro-misión R11-N05-P3 · Otra vez

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Otra vez | estado == FIN y tecla == SDLK_R: empezarDeNuevo = true, estado = INICIO
recompensa: xp 10, monedas 4
```

#### Escena
Los Glitches ganan y Kira quiere otra. Aprieta la R y nada. —Volver a empezar es poner todo como al principio
—dice {mentor}—. Eso ya está armado: la R solo lo tiene que pedir.

#### Gheco sugiere
Al final, con la R:
```c
if (estado == FIN && tecla == SDLK_R) {
    empezarDeNuevo = true;
    estado = INICIO;
}
```
Con `empezarDeNuevo`, en la vuelta siguiente se pone todo como al principio (el bloque de arriba del bucle de
eventos). El robot va a perder (quieto, sin defenderse) y apretar la R.

#### Desafío
Al terminar, con la R, pedí una partida nueva y volvé al inicio.

#### Pasos
1. Buscá `/* acá: al terminar, con la R, una partida nueva desde el inicio */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, perdé y apretá la R: tiene que volver al inicio, con todo nuevo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                /* acá: al terminar, con la R, una partida nueva desde el inicio */
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
cuadros 560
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
textos: KIRA EN X 600, Y 440 | GEMAS 0/10 | GLITCHES 3 | EL GUARDIAN DE LAS GEMAS | ENTER: EMPEZAR
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };


static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«EL GUARDIAN DE LAS GEMAS», de nuevo, con cinco corazones y tres Glitches. Kira se arremanga. —Ahora sí.

#### Imagen
- Kira se arremanga frente a la pantalla del castillo, decidida.
- Cinco corazones rojos que se vuelven a encender de a uno.
- Gheco aprieta un botón grande con las dos manos.

### Micro-misión R11-N05-P4 · Que suene

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia
carta: Sonidos | gema: pitido(parlante, 880, 0.08f) · espadazo: pitido(parlante, 660, 0.04f) · golpe: pitido(parlante, 180, 0.2f)
recompensa: xp 10, monedas 4
```

#### Escena
Kira junta una gema en silencio, corrige un Glitch en silencio y recibe un golpe en silencio. —En un juego —dice
{mentor}—, el sonido te cuenta lo que pasó antes de que lo mires.

#### Gheco sugiere
Son tres lugares, con el `pitido` de R01:
```c
pitido(parlante, 880, 0.08f);     /* al juntar una gema: agudo */
```
```c
pitido(parlante, 660, 0.04f);     /* el espadazo: cortito */
```
```c
pitido(parlante, 180, 0.2f);      /* un golpe: grave */
```
Cada uno va donde dice su `/* acá */`. El robot va a empezar y juntar la gema de al lado.

#### Desafío
Que suene un pitido al juntar una gema, otro al dar un espadazo y otro al recibir un golpe.

#### Pasos
1. Buscá `/* acá: juntar una gema suena agudo */` y escribí el primero.
2. Buscá `/* acá: el espadazo suena */` y `/* acá: un golpe suena grave */`, y escribí los otros dos.
3. Tocá **Jugar** y probá los tres. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    /* acá: el espadazo suena */
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                /* acá: juntar una gema suena agudo */
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                /* acá: un golpe suena grave */
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
apretar D
cuadros 30
soltar D
```

#### Estado
```
sonido
```

#### Salida esperada
```
── Estado ──
sonido: sí
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS) {
            gano = true;                /* ¡las diez! */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Tilín al juntar, fiu al dar un espadazo, bum al recibir un golpe. El castillo suena por primera vez en treinta
años, y {mentor} cierra los ojos para escucharlo. El Bucle Eterno, aburrido de un juego que ya termina, se va
por una rendija.

#### Imagen
- Notas musicales de luz que salen de las paredes de vidrio de colores de un castillo.
- Arcadia escucha con los ojos cerrados, emocionada, con los auriculares gamer al cuello.
- Un aro de luz con ojitos se va por una rendija, aburrido.

## R11-N06 · Jefe: El Guardián de Vidrio

```meta
tipo: jefe
criatura: glitch
padre: R11-N05
precio: 10
insignia: Sello del Castillo del Vidriero
insignia_descripcion: Terminaste el último juego del Vidriero, El Guardián de las Gemas, en C: un castillo más grande que la pantalla con su cámara y su mapa, paredes de vidrio, diez gemas, Glitches que persiguen, una espada que corrige, inicio, pausa, final, sonido y el Guardián de Vidrio. Y la puerta redonda quedó escuchando.
temas: juegos.ia
usa: juegos.estados, juegos.colisiones, juegos.camara, col.registros
```

### Crónica

Delante de la puerta redonda, una estatua de vidrio enorme abre los ojos: el **Guardián de Vidrio**. Es tan alto como
dos Kiras, transparente, con los bordes de plomo como un vitral. —Él lo hizo para que cuidara la puerta —dice
{mentor}— hasta que llegara alguien que supiera jugar. Nunca le enseñó a parar.

El Guardián da un paso, otro, y embiste: derecho, rapidísimo, como un vidrio que se cae. Un **Glitch** viejo le corre
por adentro, y la puerta, detrás, sigue apagada, con sus diez huecos.

### Objetivos

Terminar el Guardián de las Gemas con su jefe: un Guardián que camina despacio y **embiste** cada tanto, que cada
espadazo le saque **una vida** (con su barra), que con la mitad de la vida se **enoje** y embista más seguido, y que
al caer, la **puerta escuche**.

### Antes de empezar

Toda la rama R11. De R08: el jefe con su manera de jugar (N07). De R07: los fantasmas que eligen cuándo perseguir.

### Explicación

#### Un jefe con dos modos
El Guardián tiene dos maneras de moverse. Casi siempre **camina despacio** hacia Kira (45 píxeles por segundo). Pero
tiene un reloj, `espera`: cuando llega a 0, **embiste**: fija la flecha hacia donde está Kira **en ese momento**
(`cx`, `cy`, normalizada) y sale derecho a 380 durante medio segundo (`carga`), o hasta que choca con Kira. Como la
flecha queda fija, si Kira se corre a tiempo, el Guardián pasa de largo. Es su patrón: aprenderlo es la manera de
ganarle.

#### La vida del jefe
Diez espadazos, uno por vez (con `golpeado`, como los Glitches), y una barra dorada arriba que se achica: `vida *
4.8` llega a 48, el ancho del Guardián. Cada espadazo lo empuja un poquito.

#### Enojarse
Con la mitad de la vida o menos, el Guardián se pone **naranja** y embiste más seguido (cada 1,2 segundos en lugar de
2,5). Los jefes cambian a la mitad de la pelea: lo que servía al principio ya no alcanza.

#### La puerta escucha
Cuando el Guardián cae, deja el **Corazón de Vitral** en el piso, y la puerta redonda empieza a escuchar: un cartel que
titila (se ve 0,6 de cada segundo, con `SDL_fmodf(reloj, 1.0f)`) dice cuántas gemas le faltan. Con las diez y el
Guardián vencido, se gana.

#### Tu propio juego
Al final del nodo hay un **Encargo** optativo: tu propio juego, partiendo del Guardián o de cualquier juego de la
ciudad, con tres cambios tuyos. Lo corrige el profe.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
            char escucha[64];
            SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
            SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Un jefe con un patrón que se aprende y que cambia a la mitad es lo que hace memorable un juego. Y con esto tenés todo
para hacer los tuyos: ventana, bucle, teclado, choques, cámara, enemigos, estados, sonido, archivos y red.

### Errores habituales

**Glitch: un jefe que embiste siguiendo a Kira.** Si recalcula la flecha en cada cuadro, es imposible esquivarlo. La
flecha se fija al empezar la embestida.

**Un jefe que no cambia.** Si pelea igual de principio a fin, a la mitad ya aburre.

**Diez golpes en un espadazo.** Sin `golpeado`, cae de una.

**Ganar sin el jefe.** Con las diez gemas y el Guardián de pie, la puerta no se abre: se gana con las dos cosas.

### Micro-misión R11-N06-P1 · La embestida

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia, el Guardián de Vidrio
criatura: glitch
carta: Embestida | si espera <= 0: cx = gx / d, cy = gy / d (la flecha hacia Kira, fija), carga = 0.5f, espera = 2.5f
recompensa: xp 10, oro 10
```

#### Escena
El Guardián camina hacia Kira, lento, pesado, y nunca hace nada más. —Lo hizo para embestir —dice {mentor}—:
cada tanto, mira dónde estás y sale derecho. Si te corrés a tiempo, pasa de largo.

#### Gheco sugiere
Cuando se le termina la espera:
```c
if (guardian.espera <= 0) {
    guardian.cx = gx / d;
    guardian.cy = gy / d;
    guardian.carga = 0.5f;
    guardian.espera = 2.5f;
}
```
`gx / d` y `gy / d` es la flecha hacia Kira, de largo 1. Se guarda **en ese momento**: mientras embiste, no la
cambia. Arriba ya está lo que hace mientras `carga > 0`: ir derecho, a 380. El robot va a empezar y esperar.

#### Desafío
Cuando se le termina la espera, que el Guardián fije la flecha hacia Kira y embista medio segundo.

#### Pasos
1. Buscá `/* acá: cuando se termina la espera, embiste: fija la flecha hacia Kira y carga medio segundo */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, apretá Enter y mirá: cada tanto, el Guardián sale derecho. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                /* acá: cuando se termina la espera, embiste: fija la flecha hacia Kira y carga medio segundo */
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
cuadros 160
```

#### Estado
```
buscar #aadcff
```

#### Salida esperada
```
── Estado ──
buscar #aadcff: x 307, y 194, ancho 48, alto 48
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Guardián se frena, mira y sale derecho como un vidrio que se cae. Kira salta a un costado justo a tiempo, y
él pasa de largo, patinando. —Ya te vi —dice Kira.

#### Imagen
- Una estatua enorme de vidrio transparente con bordes de plomo como un vitral, embistiendo por un salón.
- Kira salta a un costado, ágil, esquivando.
- Gheco se tapa los ojos en el hombro de Arcadia.

### Micro-misión R11-N06-P2 · Diez espadazos

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia, el Guardián de Vidrio
carta: Golpear al jefe | si golpe > 0, !golpeado y toca(espada, caja): golpeado = true, vida--, empujarlo 20 · vida <= 0: vivo = false
recompensa: xp 10, monedas 4
```

#### Escena
Kira le da un espadazo de lleno y el Guardián ni se mueve. —Es de vidrio grueso —dice {mentor}—. Diez toques.
Y uno por espadazo, como con los Glitches.

#### Gheco sugiere
Igual que con los Glitches, con su propio `golpeado`:
```c
if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
    guardian.golpeado = true;
    guardian.vida--;
    guardian.caja.x += miraX * 20;
    guardian.caja.y += miraY * 20;
    if (guardian.vida <= 0) {
        guardian.vivo = false;
    }
}
```
La barra dorada de arriba ya se dibuja con su vida. Cada espadazo nuevo lo desmarca. El robot va a mirar para
arriba, esperarlo y darle espadazos.

#### Desafío
Que cada espadazo toque al Guardián una sola vez, le saque una vida y lo empuje; sin vida, cae.

#### Pasos
1. Buscá `/* acá: cada espadazo lo toca una sola vez: le saca una vida, lo empuja y, sin vida, cae */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, apretá Enter, esperalo y dale espadazos: la barra se achica. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
            }
            /* acá: cada espadazo lo toca una sola vez: le saca una vida, lo empuja y, sin vida, cae */
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
apretar W
cuadros 1
soltar W
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 5
```

#### Estado
```
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 305, y 147, ancho 34, alto 4
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La barra dorada se achica con cada espadazo, y en el vidrio del Guardián aparecen rayitas de luz. Él retrocede
un paso, sorprendido: hacía treinta años que nadie le hacía nada.

#### Imagen
- Una estatua de vidrio enorme con rayitas de luz en el cuerpo, retrocediendo un paso, sorprendida.
- Kira da un espadazo de luz hacia arriba, en guardia.
- Una barra dorada achicándose arriba de la estatua.

### Micro-misión R11-N06-P3 · Se enoja

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia, el Guardián de Vidrio
carta: Enojo | con vida <= 5: espera = 1.2f (embiste más seguido) y se pinta naranja (255, 150, 60)
recompensa: xp 10, monedas 4
```

#### Escena
Con la mitad de la vida, el Guardián se planta y se le enciende una luz naranja adentro. —Ahora sí se puso serio
—dice {mentor}—. Lo que te servía al principio ya no te va a alcanzar.

#### Gheco sugiere
Son dos lugares. Mientras camina, si le queda la mitad o menos, nunca espera más de 1,2 segundos para la
próxima embestida:
```c
if (guardian.vida <= 5 && guardian.espera > 1.2f) {
    guardian.espera = 1.2f;
}
```
Y al dibujarlo, naranja si está enojado:
```c
if (guardian.vida <= 5) {
    SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
} else {
    SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
}
```
El robot va a darle espadazos hasta dejarlo con la mitad.

#### Desafío
Con la mitad de la vida o menos, que el Guardián embista más seguido y se ponga naranja.

#### Pasos
1. Buscá `/* acá: con la mitad de la vida o menos, se enoja: nunca espera más de 1,2 segundos */` y escribí el primer `if`.
2. Buscá `/* acá: enojado, se pone naranja */` y reemplazá el renglón de abajo por el segundo.
3. Tocá **Jugar** y dale cinco espadazos: se tiene que poner naranja. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                /* acá: con la mitad de la vida o menos, se enoja: nunca espera más de 1,2 segundos */
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            /* acá: enojado, se pone naranja */
            SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
apretar W
cuadros 1
soltar W
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 5
```

#### Estado
```
buscar #ff963c
```

#### Salida esperada
```
── Estado ──
buscar #ff963c: x 299, y 144, ancho 48, alto 48
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Naranja, con la luz de adentro encendida, el Guardián embiste una vez, otra, otra. Kira lo esquiva de puro
reflejo, con el pelo despeinado. Gheco grita desde lejos: —¡Ahora! ¡Cuando pasa de largo!

#### Imagen
- Una estatua de vidrio enorme con una luz naranja encendida adentro, embistiendo.
- Kira esquiva con el pelo despeinado, concentrada.
- Gheco grita con las manos en la boca, desde arriba de una columna.

### Micro-misión R11-N06-P4 · La puerta escucha

```meta
lugar: El Castillo del Vidriero
personajes: Kira, Gheco, Arcadia, el Guardián de Vidrio
carta: La puerta | si el Guardián cayó y se está jugando: si SDL_fmodf(reloj, 1.0f) < 0.6f, «LA PUERTA ESCUCHA. FALTAN n GEMAS»
recompensa: xp 20, monedas 5
item: Corazón de Vitral
```

#### Escena
El Guardián cae de rodillas, y la puerta, detrás, hace un ruido largo, como una máquina vieja que arranca. —Algo
cambió —dice {mentor}—. Que se vea.

#### Gheco sugiere
Si el Guardián cayó, un cartel que titila (se ve 0,6 de cada segundo):
```c
if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
    char escucha[64];
    SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
    SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
}
```
`reloj` es el tiempo de la partida: el resto de dividirlo por 1 va de 0 a 1 una y otra vez. El robot va a
ganarle al Guardián.

#### Desafío
Cuando el Guardián cayó, mostrá un cartel que titila con las gemas que le faltan a la puerta.

#### Pasos
1. Buscá `/* acá: si el Guardián cayó, la puerta escucha: un cartel que se ve 0,6 de cada segundo */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y ganale al Guardián. Después, juntá las diez gemas: es el final. Y después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        /* acá: si el Guardián cayó, la puerta escucha: un cartel que se ve 0,6 de cada segundo */
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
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
cuadros 10
tecla Enter
apretar W
cuadros 1
soltar W
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 22
tecla Espacio
cuadros 5
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: KIRA EN X 600, Y 436 | GEMAS 0/10 | GLITCHES 3 | LA PUERTA ESCUCHA. FALTAN 10 GEMAS
```

#### Solución
```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
            char escucha[64];
            SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
            SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El Guardián de Vidrio se arrodilla despacio y apoya la frente en el piso. Del pecho se le desprende un vidrio
redondo, rojo y violeta, que late: el **Corazón de Vitral**. —Gracias —dice, con voz de campana—. Ya puedo
descansar.

Kira junta las diez gemas, una por una, y las pone en los huecos de la puerta. La puerta no se abre: se
**enciende**, como una pantalla. Adentro del vitral, como en la entrada del castillo, titila una sola palabra:
**EMPEZAR**. Y debajo, con la letra del Vidriero, la que Kira ya leyó en la cabaña de los Talleres: «**para quien
llegue**».

{mentor} se queda muda un rato largo. —Es un juego —dice al fin—. El portal es un juego. Un bucle que nunca
deja de escuchar, esperando que alguien, **del otro lado**, apriete «empezar». Como un servidor con la puerta
abierta.

—¿Y quién está del otro lado? —pregunta Kira.

Nadie contesta. La palabra sigue titilando, paciente, como hace treinta años.

#### Imagen
- Una puerta redonda de vitral encendida como una pantalla, con diez gemas en sus huecos y una luz que titila adentro.
- Una estatua enorme de vidrio arrodillada, descansando, con un vidrio redondo rojo y violeta que late en el piso.
- Kira, Arcadia y Gheco miran la puerta encendida, en silencio, emocionados.

### Encargo R11-N06-E1 · Tu propio juego

```meta
entrega: codigo
entorno: navegador
monedas: 3
xp: 40
```

#### Consigna

Ciudad Arcadia ya anda entera: ahora te toca a vos, como el Vidriero. Armá **tu propio juego** con SDL3, partiendo del
Guardián de las Gemas (el código de abajo) o de cualquier juego de la escalera (el Pong, el Arkanoid, el de la Torre…).

1. Elegí un juego y copialo acá.
2. Hacelo tuyo con **al menos tres cambios** de esta lista (o ideas tuyas parecidas):
   - un tipo nuevo de enemigo (uno rápido y débil, uno lento y duro), con un campo `tipo` en su estructura;
   - un premio que cura o da un poder por un rato;
   - un segundo nivel (otro mapa) al terminar el primero;
   - el récord del mejor tiempo guardado en un archivo (R09-N04);
   - un menú con dificultad o volumen;
   - imágenes, letras o música de la caja de herramientas (R09);
   - jugar de a dos, en la misma compu o en dos (R10).
3. Arriba de todo, en un comentario, contá **qué cambiaste** y **cómo se juega** (las teclas).
4. Probalo con **Jugar** hasta el final, perdiendo y ganando.

Si te trabás, consultá desde acá: el profe ve tu código.

#### Criterio de aprobación

- Compila y se juega de principio a fin: se puede empezar, perder o ganar, y volver a jugar.
- Tiene al menos tres cambios de la lista (o parecidos), y el comentario de arriba dice cuáles son y cómo se juega.
- Usa `dt` para moverse (anda igual en cualquier compu) y libera lo que carga al salir.
- El código está ordenado: nombres claros y comentarios donde algo no se entiende a primera vista.

#### Código inicial

```c
#include <SDL3/SDL.h>

#define ANCHO 640            /* lo que se ve: la pantalla */
#define ALTO 480
#define MUNDO_ANCHO 1280     /* el castillo entero: cuatro pantallas */
#define MUNDO_ALTO 960
#define PAREDES 10

/* Las paredes de vidrio del castillo, en coordenadas del castillo (no de la pantalla) */
static const SDL_FRect paredes[PAREDES] = {
    { 0, 0, 1280, 24 }, { 0, 936, 1280, 24 }, { 0, 0, 24, 960 }, { 1256, 0, 24, 960 },   /* los bordes */
    { 260, 160, 360, 24 }, { 260, 160, 24, 280 }, { 760, 360, 24, 360 },
    { 420, 660, 460, 24 }, { 980, 140, 24, 300 }, { 140, 780, 300, 24 },
};

#define GEMAS 10
/* Dónde está cada gema en el castillo: son las piezas que le faltan a la puerta redonda */
static const SDL_FPoint lugares[GEMAS] = {
    { 680, 450 }, { 100, 100 }, { 1150, 90 }, { 100, 860 }, { 1150, 860 },
    { 540, 250 }, { 860, 520 }, { 600, 800 }, { 1100, 600 }, { 180, 500 },
};

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

#define BICHOS 12          /* lugar para doce Glitches; al principio, tres */

/* Un Glitch del castillo: persigue a Kira si la ve */
typedef struct {
    SDL_FRect caja;
    float velocidad;
    float vision;          /* hasta qué distancia la ve */
    bool persigue;         /* ¿la está viendo ahora? */
    bool vivo;
    int vida;              /* dos golpes y se va */
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
} Bicho;

static Bicho bichos[BICHOS];

static void ponerBicho(int i, float x, float y, float velocidad)
{
    bichos[i] = (Bicho){ { x, y, 22, 22 }, velocidad, 320, false, true, 2, false };
}

enum Estado { INICIO, JUGANDO, PAUSA, FIN };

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

/* El Guardián de Vidrio: cuida la puerta redonda. Camina despacio hacia Kira y, cada tanto, embiste */
typedef struct {
    SDL_FRect caja;
    int vida;              /* diez espadazos */
    bool vivo;
    bool golpeado;         /* ¿ya lo tocó este espadazo? */
    float espera;          /* cuánto falta para la próxima embestida */
    float carga;           /* cuánto le queda a la embestida de ahora */
    float cx, cy;          /* hacia dónde embiste (una flecha de largo 1) */
} Guardian;

static Guardian guardian;

static void ponerGuardian(void)
{
    guardian = (Guardian){ { 700, 200, 48, 48 }, 10, true, false, 2, 0, 0, 0 };
}

static float camX = 0;       /* la cámara: la esquina de arriba a la izquierda de lo que se ve del castillo */
static float camY = 0;

/* Pasa un rectángulo del castillo a la pantalla */
static SDL_FRect aPantalla(SDL_FRect r)
{
    r.x -= camX;
    r.y -= camY;
    return r;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Castillo del Vidriero", ANCHO, ALTO, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);
    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    SDL_FRect kira = { 600, 440, 24, 30 };
    bool juntada[GEMAS] = { false };    /* cuáles ya juntó */
    int juntadas = 0;
    int vidas = 5;
    float invulnerable = 0;             /* después de un golpe, un segundo en que no le pueden pegar */
    bool perdio = false;
    float miraX = 1;                    /* para dónde mira Kira: la última dirección en que caminó */
    float miraY = 0;
    float golpe = 0;                    /* cuánto le queda al espadazo */
    float enfriar = 0;                  /* cuánto falta para poder dar otro */
    float aparecer = 7;                 /* cuánto falta para que aparezca otro Glitch */
    bool gano = false;
    enum Estado estado = INICIO;
    bool empezarDeNuevo = false;        /* true: la próxima vuelta arranca una partida nueva */
    float reloj = 0;                    /* cuánto tiempo lleva la partida: para que la puerta titile */
    ponerGuardian();
    ponerBicho(0, 880, 330, 95);
    ponerBicho(1, 250, 850, 115);
    ponerBicho(2, 1150, 250, 130);
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        if (empezarDeNuevo) {               /* una partida nueva: todo como al principio */
            empezarDeNuevo = false;
            kira = (SDL_FRect){ 600, 440, 24, 30 };
            for (int i = 0; i < GEMAS; i++) {
                juntada[i] = false;
            }
            juntadas = 0;
            vidas = 5;
            invulnerable = 0;
            perdio = false;
            gano = false;
            golpe = 0;
            enfriar = 0;
            aparecer = 7;
            for (int i = 0; i < BICHOS; i++) {
                bichos[i].vivo = false;
            }
            ponerBicho(0, 880, 330, 95);
            ponerBicho(1, 250, 850, 115);
            ponerBicho(2, 1150, 250, 130);
            ponerGuardian();
            reloj = 0;
        }
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == INICIO && tecla == SDLK_RETURN) {
                    estado = JUGANDO;
                }
                if (tecla == SDLK_P && estado == JUGANDO) {
                    estado = PAUSA;
                } else if (tecla == SDLK_P && estado == PAUSA) {
                    estado = JUGANDO;
                }
                if (estado == FIN && tecla == SDLK_R) {
                    empezarDeNuevo = true;
                    estado = INICIO;
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat && evento.key.key == SDLK_SPACE && estado == JUGANDO) {
                if (enfriar <= 0) {
                    golpe = 0.15f;
                    enfriar = 0.35f;
                    pitido(parlante, 660, 0.04f);
                    for (int i = 0; i < BICHOS; i++) {
                        bichos[i].golpeado = false;
                    }
                    guardian.golpeado = false;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado != JUGANDO) {
            dt = 0;                     /* en el inicio, en pausa o al final: todo quieto */
        }
        reloj += dt;
        if (invulnerable > 0) {
            invulnerable -= dt;
        }
        if (golpe > 0) {
            golpe -= dt;
        }
        if (enfriar > 0) {
            enfriar -= dt;
        }

        /* Hacia dónde quiere ir Kira: -1, 0 o 1 en cada eje */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float dx = 0;
        float dy = 0;
        if (teclas[SDL_SCANCODE_A] || teclas[SDL_SCANCODE_LEFT]) dx -= 1;
        if (teclas[SDL_SCANCODE_D] || teclas[SDL_SCANCODE_RIGHT]) dx += 1;
        if (teclas[SDL_SCANCODE_W] || teclas[SDL_SCANCODE_UP]) dy -= 1;
        if (teclas[SDL_SCANCODE_S] || teclas[SDL_SCANCODE_DOWN]) dy += 1;
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        if (dx != 0 || dy != 0) {
            miraX = dx;                 /* mira para donde camina (ya normalizado) */
            miraY = dy;
        }
        /* Moverse de a un eje por vez: primero de costado, después para arriba o para abajo */
        kira.x += dx * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.x = (dx > 0) ? paredes[i].x - kira.w : paredes[i].x + paredes[i].w;
            }
        }
        kira.y += dy * 220 * dt;
        for (int i = 0; i < PAREDES; i++) {
            if (toca(kira, paredes[i])) {
                kira.y = (dy > 0) ? paredes[i].y - kira.h : paredes[i].y + paredes[i].h;
            }
        }

        for (int i = 0; i < GEMAS; i++) {
            SDL_FRect gema = { lugares[i].x, lugares[i].y, 14, 14 };
            if (!juntada[i] && toca(kira, gema)) {
                juntada[i] = true;
                juntadas++;
                pitido(parlante, 880, 0.08f);
            }
        }

        /* La caja del espadazo */
        SDL_FRect espada = { kira.x + kira.w / 2 + miraX * 26 - 12, kira.y + kira.h / 2 + miraY * 26 - 12, 24, 24 };

        /* Los Glitches */
        for (int i = 0; i < BICHOS; i++) {
            Bicho *b = &bichos[i];
            if (!b->vivo) {
                continue;
            }
            float hx = (kira.x + kira.w / 2) - (b->caja.x + b->caja.w / 2);   /* de él hacia Kira */
            float hy = (kira.y + kira.h / 2) - (b->caja.y + b->caja.h / 2);
            float distancia = SDL_sqrtf(hx * hx + hy * hy);
            b->persigue = distancia < b->vision;
            if (b->persigue && distancia > 1) {
                b->caja.x += hx / distancia * b->velocidad * dt;
                b->caja.y += hy / distancia * b->velocidad * dt;
            }
            if (golpe > 0 && !b->golpeado && toca(espada, b->caja)) {
                b->golpeado = true;
                b->vida--;
                b->caja.x += miraX * 40;
                b->caja.y += miraY * 40;
                if (b->vida <= 0) {
                    b->vivo = false;
                }
            }
            if (!b->vivo) {
                continue;
            }
            if (toca(kira, b->caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 180, 0.2f);
            }
        }
        aparecer -= dt;
        if (aparecer <= 0) {
            aparecer = 7;
            const SDL_FPoint esquinas[4] = { { 60, 60 }, { 1200, 60 }, { 60, 880 }, { 1200, 880 } };
            SDL_FPoint donde = esquinas[SDL_rand(4)];
            for (int i = 0; i < BICHOS; i++) {
                if (!bichos[i].vivo) {
                    ponerBicho(i, donde.x, donde.y, 100 + SDL_rand(60));
                    break;
                }
            }
        }
        /* El Guardián de Vidrio */
        if (guardian.vivo) {
            float gx = (kira.x + kira.w / 2) - (guardian.caja.x + guardian.caja.w / 2);
            float gy = (kira.y + kira.h / 2) - (guardian.caja.y + guardian.caja.h / 2);
            float d = SDL_sqrtf(gx * gx + gy * gy);
            if (guardian.carga > 0) {                       /* embistiendo: derecho, rápido */
                guardian.carga -= dt;
                guardian.caja.x += guardian.cx * 380 * dt;
                guardian.caja.y += guardian.cy * 380 * dt;
                if (toca(kira, guardian.caja)) {
                    guardian.carga = 0;                     /* se frena al chocarla */
                }
            } else if (d > 1) {
                guardian.caja.x += gx / d * 45 * dt;        /* si no, camina despacio hacia ella */
                guardian.caja.y += gy / d * 45 * dt;
                guardian.espera -= dt;
                if (guardian.espera <= 0) {
                    guardian.cx = gx / d;
                    guardian.cy = gy / d;
                    guardian.carga = 0.5f;
                    guardian.espera = 2.5f;
                }
                if (guardian.vida <= 5 && guardian.espera > 1.2f) {
                    guardian.espera = 1.2f;
                }
            }
            if (golpe > 0 && !guardian.golpeado && toca(espada, guardian.caja)) {
                guardian.golpeado = true;
                guardian.vida--;
                guardian.caja.x += miraX * 20;
                guardian.caja.y += miraY * 20;
                if (guardian.vida <= 0) {
                    guardian.vivo = false;
                }
            }
            if (guardian.vivo && toca(kira, guardian.caja) && invulnerable <= 0 && estado == JUGANDO) {
                vidas--;
                invulnerable = 1;
                pitido(parlante, 120, 0.3f);
            }
        }
        if (vidas <= 0) {
            perdio = true;
        }
        if (juntadas == GEMAS && !guardian.vivo) {
            gano = true;                /* las diez gemas, y el Guardián los deja pasar */
        }
        if ((perdio || gano) && estado == JUGANDO) {
            estado = FIN;
        }

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);

        SDL_SetRenderDrawColor(lapiz, 16, 10, 30, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 35, 25, 60, 255);          /* las baldosas del piso, para ver que se mueve */
        for (int x = 0; x <= MUNDO_ANCHO; x += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ (float)x, 0, 2, MUNDO_ALTO });
            SDL_RenderFillRect(lapiz, &linea);
        }
        for (int y = 0; y <= MUNDO_ALTO; y += 64) {
            SDL_FRect linea = aPantalla((SDL_FRect){ 0, (float)y, MUNDO_ANCHO, 2 });
            SDL_RenderFillRect(lapiz, &linea);
        }
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);        /* las paredes de vidrio */
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = aPantalla(paredes[i]);
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 90, 230, 210, 255);        /* las gemas que faltan */
        for (int i = 0; i < GEMAS; i++) {
            if (!juntada[i]) {
                SDL_FRect g = aPantalla((SDL_FRect){ lugares[i].x, lugares[i].y, 14, 14 });
                SDL_RenderFillRect(lapiz, &g);
            }
        }
        for (int i = 0; i < BICHOS; i++) {                       /* los Glitches */
            if (!bichos[i].vivo) {
                continue;
            }
            SDL_FRect b = aPantalla(bichos[i].caja);
            SDL_SetRenderDrawColor(lapiz, 235, 80, 70, 255);
            SDL_RenderFillRect(lapiz, &b);
            if (bichos[i].persigue) {                            /* el «!» de que la vio */
                SDL_SetRenderDrawColor(lapiz, 255, 220, 120, 255);
                SDL_FRect marca = { b.x + 10, b.y - 8, 2, 5 };
                SDL_RenderFillRect(lapiz, &marca);
            }
        }
        bool seVe = !(invulnerable > 0 && SDL_fmodf(invulnerable, 0.16f) < 0.08f);
        if (seVe) {
            SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);    /* Kira */
            SDL_FRect k = aPantalla(kira);
            SDL_RenderFillRect(lapiz, &k);
        }
        SDL_FRect g = aPantalla(guardian.caja);                  /* el Guardián de Vidrio */
        if (guardian.vivo) {
            if (guardian.vida <= 5) {
                SDL_SetRenderDrawColor(lapiz, 255, 150, 60, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 170, 220, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &g);
            SDL_SetRenderDrawColor(lapiz, 20, 30, 60, 255);       /* los ojos */
            SDL_FRect ojo1 = { g.x + 12, g.y + 14, 6, 6 };
            SDL_FRect ojo2 = { g.x + 30, g.y + 14, 6, 6 };
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);      /* su vida, arriba */
            SDL_FRect barra = { g.x, g.y - 8, guardian.vida * 4.8f, 4 };
            SDL_RenderFillRect(lapiz, &barra);
        } else {
            SDL_SetRenderDrawColor(lapiz, 200, 60, 140, 255);     /* lo que dejó: el Corazón de Vitral */
            SDL_FRect corazon = { g.x + 16, g.y + 16, 16, 16 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (golpe > 0) {                                         /* el espadazo: una luz clarita */
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_FRect luz = aPantalla(espada);
            SDL_RenderFillRect(lapiz, &luz);
        }

        SDL_FRect mapa = { 504, 8, 128, 96 };
        SDL_SetRenderDrawColor(lapiz, 8, 4, 16, 255);
        SDL_RenderFillRect(lapiz, &mapa);
        SDL_SetRenderDrawColor(lapiz, 120, 90, 200, 255);
        for (int i = 0; i < PAREDES; i++) {
            SDL_FRect p = { 504 + paredes[i].x / 10, 8 + paredes[i].y / 10,
                            SDL_max(paredes[i].w / 10, 1), SDL_max(paredes[i].h / 10, 1) };
            SDL_RenderFillRect(lapiz, &p);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 140, 60, 255);
        SDL_FRect punto = { 504 + kira.x / 10, 8 + kira.y / 10, 3, 3 };
        SDL_RenderFillRect(lapiz, &punto);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);       /* lo que se ve ahora */
        SDL_FRect vista = { 504 + camX / 10, 8 + camY / 10, ANCHO / 10, ALTO / 10 };
        SDL_RenderRect(lapiz, &vista);

        /* Abajo: dónde está Kira en el castillo y cuántas gemas lleva */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 12, 464, "KIRA EN X %d, Y %d", (int)kira.x, (int)kira.y);
        SDL_RenderDebugTextFormat(lapiz, 12, 34, "GEMAS %d/%d", juntadas, GEMAS);
        int quedan = 0;
        for (int i = 0; i < BICHOS; i++) {
            if (bichos[i].vivo) {
                quedan++;
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 12, 448, "GLITCHES %d", quedan);
        SDL_SetRenderDrawColor(lapiz, 235, 70, 90, 255);         /* los corazones */
        for (int i = 0; i < vidas; i++) {
            SDL_FRect corazon = { 12.0f + i * 16, 48, 12, 12 };
            SDL_RenderFillRect(lapiz, &corazon);
        }
        if (!guardian.vivo && estado == JUGANDO && SDL_fmodf(reloj, 1.0f) < 0.6f) {
            char escucha[64];
            SDL_snprintf(escucha, sizeof(escucha), "LA PUERTA ESCUCHA. FALTAN %d GEMAS", GEMAS - juntadas);
            SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(escucha) * 4.0f, 300, escucha);
        }
        /* Los carteles de cada estado, centrados (cada letra mide 8; con escala 2, 16) */
        const char *titulo = NULL;
        const char *abajo = NULL;
        if (estado == INICIO) {
            titulo = "EL GUARDIAN DE LAS GEMAS";
            abajo = "ENTER: EMPEZAR";
        } else if (estado == PAUSA) {
            titulo = "PAUSA";
            abajo = "P: SEGUIR";
        } else if (estado == FIN) {
            titulo = gano ? "LA PUERTA TIENE SUS DIEZ GEMAS" : "LOS GLITCHES GANARON";
            abajo = "R: OTRA VEZ";
        }
        if (titulo != NULL) {
            SDL_SetRenderDrawColor(lapiz, 255, 240, 180, 255);
            SDL_SetRenderScale(lapiz, 2, 2);
            SDL_RenderDebugText(lapiz, 160 - SDL_strlen(titulo) * 4.0f, 104, titulo);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(abajo) * 4.0f, 250, abajo);
            if (estado == FIN && gano) {
                SDL_SetRenderDrawColor(lapiz, 200, 160, 255, 255);
                SDL_RenderDebugText(lapiz, 320 - 17 * 4.0f, 280, "PARA QUIEN LLEGUE");
            }
        }
        for (int i = 0; i < GEMAS; i++) {
            if (i < juntadas) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, 60, 50, 90, 255);
            }
            SDL_FRect hueco = { 12.0f + i * 16, 12, 12, 12 };
            SDL_RenderFillRect(lapiz, &hueco);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyAudioStream(parlante);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```
