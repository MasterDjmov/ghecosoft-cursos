# RAMA R07 · El Tren Fantasma: el laberinto

```meta
tipo: tronco
posicion: 7
```

## R07-N01 · El laberinto

```meta
tipo: tema
criatura: atraviesaparedes
padre: R06-N06
precio: 10
temas: col.matrices
usa: prog.cadenas, juegos.entrada, juegos.bucle
```

### Crónica

El séptimo pedazo de mapa lleva a un rincón de Ciudad Arcadia que nadie visita de noche: una estación vieja con un
tren de madera pintado de violeta y un cartel de letras gastadas sobre el túnel. —El Tren Fantasma —dice {mentor},
y se ríe—. No pongas esa cara: los fantasmas de acá son los más educados de la ciudad. Saludan, piden permiso y te
persiguen con muy buenos modales. Adentro del túnel hay una máquina con un laberinto azul. Algo atraviesa las
paredes de la pantalla como si no existieran: el **Atraviesaparedes** se mudó al tren.

### Objetivos

Dibujar el **laberinto** a partir de un **mapa hecho con letras**, poner las **chispas** en una matriz que se
acuerda de cuáles quedan, mover el **farolito** con las flechas de a una casilla y que las **paredes** lo frenen.

### Antes de empezar

Toda la escalera hasta acá. De R03: el nivel dibujado con letras (N06). De R04: moverse de a una casilla con un
reloj y dar la vuelta con `%` (N01). De R05: preguntar antes de mover (N02).

### Explicación

#### Qué es el juego del laberinto
Un personaje recorre un laberinto comiendo chispitas. Cuatro fantasmas lo persiguen. Si come una chispa grande,
por un ratito los fantasmas se asustan y se pueden atrapar. Cuando come todas las chispas, ganó el nivel.

#### El mapa hecho con letras
Como los niveles del Arkanoid: el laberinto está **dibujado** en el código, una fila por renglón. `#` es pared,
`.` es una chispa, `o` una chispa grande y un espacio es un pasillo vacío. `MAPA[f][c]` es la letra de la fila `f`
y la columna `c`. Para cambiar el laberinto, alcanza con cambiar los dibujitos.

#### Las chispas: una matriz de `bool`
El mapa es fijo (`const`): no se puede borrar una chispa de ahí. Por eso las chispas van en otra matriz,
`chispa[FILAS][COLS]`, que empieza en `true` donde el mapa tiene un punto. Cuando el farolito se come una, esa
casilla pasa a `false` y deja de dibujarse.

#### Moverse por casillas, preguntando antes
Como el Snake: un reloj hace avanzar al farolito una casilla cada `paso`, en la dirección `dx`, `dy`. Y como el
Tetris: **antes** de avanzar se mira la casilla de al lado; si es `#`, no se mueve. Así nunca queda adentro de una
pared.

#### El túnel
La fila del medio tiene los dos costados abiertos: si el farolito sale por la izquierda, entra por la derecha. Es
el `%` del Snake: `(x + dx + COLS) % COLS`.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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

Dibujar mapas con letras es como se arman los niveles de casi todos los juegos de laberintos, de plataformas y de
rompecabezas: se cambia el dibujo y el juego cambia, sin tocar el resto del código.

### Errores habituales

**Dar vuelta fila y columna.** `MAPA[f][c]`: primero la fila. Al dibujar, la `x` sale de la columna y la `y` de la
fila.

**Querer borrar la chispa del mapa.** `MAPA` es `const`: no se puede cambiar. Para eso está la matriz `chispa`.

**Atraviesaparedes: mover y después mirar.** Si se suma `dx` primero, el farolito ya quedó adentro de la pared.

**El túnel sin `%`.** En la fila del túnel, la casilla de al lado de la columna 0 es la -1, que no existe: con el
`%` pasa a ser la 20.

### Micro-misión R07-N01-P1 · Las paredes

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Mapa de letras | for f hasta FILAS · for c hasta COLS · si MAPA[f][c] == '#': un cuadrado azul en (OX + c * CELDA, OY + f * CELDA)
recompensa: xp 10, oro 10
```

#### Escena
{mentor} prende la máquina del túnel: la pantalla está negra, con un cuadradito amarillo solo en el medio.
—El laberinto está escrito en el código —dice—, con numerales. Falta dibujarlo.

#### Gheco sugiere
El laberinto está en `MAPA`: 21 renglones de 21 letras. Donde hay un `#` va una pared. Dos `for` pasan por
todas las casillas:
```c
SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);   /* azul */
for (int f = 0; f < FILAS; f++) {
    for (int c = 0; c < COLS; c++) {
        if (MAPA[f][c] == '#') {                    /* ¿es pared? */
            SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
            SDL_RenderFillRect(lapiz, &pared);
        }
    }
}
```
`'#'` va entre comillas simples: es **una** letra, no un texto. `OX` y `OY` corren el laberinto para que quede
en el medio de la ventana.

#### Desafío
Dibujá las paredes del laberinto: un cuadrado azul por cada # del mapa.

#### Pasos
1. Buscá el comentario `/* acá: dibujar las paredes: un cuadrado azul por cada # del mapa */`.
2. Debajo, escribí el color y los dos `for` de la sugerencia.
3. Tocá **Jugar**: tiene que verse el laberinto. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        /* acá: dibujar las paredes: un cuadrado azul por cada # del mapa */
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
buscar #283cc8
```

#### Salida esperada
```
── Estado ──
buscar #283cc8: x 110, y 50, ancho 420, alto 420
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
En la pantalla aparece el laberinto, azul y prolijo, con sus pasillos y su túnel. Gheco lo recorre con el dedo
por el vidrio y se pierde en la segunda esquina.

#### Imagen
- La pantalla de la máquina del túnel con un laberinto de paredes azules sobre fondo negro y un cuadradito amarillo en el medio.
- Arcadia prende la máquina dentro de un túnel de tren viejo de madera pintado de violeta; Kira mira con curiosidad.
- Gheco recorre el laberinto con el dedo sobre el vidrio, perdido.

### Micro-misión R07-N01-P2 · Las chispas

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Matriz de bool | chispa[f][c] = (MAPA[f][c] == '.') · dibujar un cuadradito en el medio de cada casilla con chispa
recompensa: xp 10, monedas 4
```

#### Escena
El laberinto está vacío. —Los pasillos estaban llenos de chispitas de luz —dice {mentor}—. El farolito se las
come, y así el tren se ilumina.

#### Gheco sugiere
Ya está la matriz `chispa`: empieza en `true` donde el mapa tiene un `.`. Falta dibujarlas: un cuadradito de 4
× 4 en el medio de cada casilla con chispa:
```c
SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
for (int f = 0; f < FILAS; f++) {
    for (int c = 0; c < COLS; c++) {
        if (chispa[f][c]) {
            SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
            SDL_RenderFillRect(lapiz, &punto);
        }
    }
}
```
`+ 8`: la casilla mide 20 y la chispa 4; para que quede en el medio, empieza 8 píxeles más allá.

#### Desafío
Dibujá una chispa en el medio de cada casilla que todavía tiene una.

#### Pasos
1. Buscá `/* acá: dibujar las chispas que quedan: un cuadradito en el medio de la casilla */`.
2. Debajo, escribí el color y los dos `for` de la sugerencia.
3. Tocá **Jugar**: los pasillos tienen que llenarse de chispas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        /* acá: dibujar las chispas que quedan: un cuadradito en el medio de la casilla */
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
buscar #ffdc96
```

#### Salida esperada
```
── Estado ──
buscar #ffdc96: x 118, y 78, ancho 404, alto 364
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
Los pasillos se llenan de chispitas, doscientas y una, en fila como luces de un tren. Desde el fondo del túnel
se oye un silbido contento.

#### Imagen
- La pantalla de la máquina con el laberinto azul y los pasillos llenos de chispitas de luz.
- Kira cuenta las chispas con el dedo; Arcadia sonríe.
- Gheco junta una chispa de luz de verdad en la palma, arriba de la máquina.

### Micro-misión R07-N01-P3 · El farolito se mueve

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Dirección | flecha arriba: dx = 0, dy = -1 · abajo: dy = 1 · izquierda: dx = -1 · derecha: dx = 1
recompensa: xp 10, monedas 4
```

#### Escena
El cuadradito amarillo es el farolito del tren, y no se mueve. Kira aprieta las flechas: nada. —Es como la
serpiente del jardín —dice {mentor}—: las flechas eligen para dónde va y el reloj lo hace avanzar.

#### Gheco sugiere
El reloj que avanza una casilla cada `paso` ya está. Las flechas solo cambian `dx` y `dy`, en los eventos:
```c
if (evento.type == SDL_EVENT_KEY_DOWN) {
    if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
    if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
    if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
    if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
}
```
Por ahora atraviesa las paredes: lo arreglamos en la que viene. El robot va a apretar la flecha de la
izquierda.

#### Desafío
Hacé que las flechas elijan hacia dónde avanza el farolito.

#### Pasos
1. Buscá `/* acá: las flechas eligen hacia dónde va el farolito */` (en el `while` de los eventos).
2. Debajo, escribí el `if` con las cuatro flechas de la sugerencia.
3. Tocá **Jugar**, hacé clic en el juego y mové el farolito. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: las flechas eligen hacia dónde va el farolito */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
tecla Izquierda
cuadros 30
```

#### Estado
```
buscar #ffe63c
```

#### Salida esperada
```
── Estado ──
buscar #ffe63c: x 252, y 352, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
El farolito arranca por el pasillo, casilla por casilla… y atraviesa la primera pared como si nada. Adentro del
vidrio, el Atraviesaparedes se ríe.

#### Imagen
- La pantalla de la máquina con el farolito amarillo avanzando por un pasillo del laberinto, con rayitas de movimiento.
- Kira aprieta las flechas, concentrada; Arcadia señala la pantalla.
- Gheco sigue al farolito con la cabeza, arriba de la máquina.

### Micro-misión R07-N01-P4 · Paredes de verdad

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
criatura: atraviesaparedes
carta: Preguntar antes | nx = (x + dx + COLS) % COLS · ny = y + dy · si MAPA[ny][nx] != '#': x = nx, y = ny
recompensa: xp 10, monedas 4
```

#### Escena
El farolito cruza las paredes y se escapa del laberinto. El Atraviesaparedes aplaude desde adentro del vidrio.
—En el tren de verdad, las paredes son paredes —dice {mentor}.

#### Gheco sugiere
Como en el Tetris: antes de avanzar, se mira la casilla de al lado. En lugar de sumar `dx` y `dy` directo:
```c
int nx = (x + dx + COLS) % COLS;   /* la columna de al lado (con el túnel) */
int ny = y + dy;                   /* la fila de al lado */
if (MAPA[ny][nx] != '#') {         /* ¿no es pared? */
    x = nx;
    y = ny;
}
```
El `%` es el del Snake: en la fila del túnel, al salir por la columna 0 se entra por la 20. El robot va a
apretar la flecha de arriba: justo arriba del farolito hay una pared.

#### Desafío
Hacé que el farolito avance solo si la casilla de al lado no es pared, con el túnel.

#### Pasos
1. Buscá `/* acá: avanzar solo si la casilla de al lado no es pared (y dar la vuelta por el túnel) */` y borrá las dos líneas de abajo.
2. En su lugar, escribí `nx`, `ny` y el `if` de la sugerencia.
3. Tocá **Jugar** y chocá contra una pared. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            /* acá: avanzar solo si la casilla de al lado no es pared (y dar la vuelta por el túnel) */
            x += dx;
            y += dy;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
tecla Arriba
cuadros 30
```

#### Estado
```
buscar #ffe63c
```

#### Salida esperada
```
── Estado ──
buscar #ffe63c: x 312, y 352, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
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
El farolito llega a la pared y se queda quieto, esperando. Kira lo lleva por el túnel: sale por un costado y
entra por el otro. El Atraviesaparedes golpea el vidrio desde adentro, encerrado en su propio laberinto.

#### Imagen
- La pantalla de la máquina con el farolito amarillo frenado contra una pared azul del laberinto.
- Una criatura de gelatina translúcida golpea el vidrio desde adentro de la pantalla, encerrada.
- Kira sonríe; Arcadia asiente; Gheco hace pie contra una pared de juguete.

## R07-N02 · Comer chispas

```meta
tipo: tema
criatura: glitch
padre: R07-N01
precio: 10
temas: juegos.entrada
usa: col.matrices, prog.bucles, juegos.bucle
```

### Crónica

El farolito recorre el laberinto, pero las chispas siguen ahí: pasa por encima y no se come ninguna. Y doblar es un
lío: Kira aprieta la flecha un poquito antes de la esquina y el farolito se queda pegado a la pared. —En la máquina
de verdad, el farolito se acordaba de la flecha —dice {mentor}— y doblaba solo apenas podía. En la pantalla, el
farolito parpadea y aparece corrido: un gatito pixelado se ríe en un rincón. Es el **Glitch**.

### Objetivos

**Comer** las chispas (borrándolas de la matriz) y sumar puntos, que las flechas **guarden** hacia dónde se quiere
doblar y el farolito doble apenas pueda, dibujarle una **boca** que mire hacia donde va y **contar** las chispas que
quedan.

### Antes de empezar

El nodo anterior. De R04: comer la fruta comparando casillas (N03). De R05: contar casillas ocupadas (N04).

### Explicación

#### Comer
En cada cuadro se mira la casilla del farolito: si en `chispa[y][x]` hay una, pasa a `false` (deja de dibujarse) y
se suman 10 puntos.

#### La flecha que espera
En un laberinto, casi nunca se aprieta la flecha justo en la esquina: se aprieta un poquito antes. Por eso las
flechas no cambian `dx` y `dy` directo: guardan hacia dónde **quiere** ir el jugador, en `qdx` y `qdy`. En cada paso,
se mira la casilla en esa dirección: si no es pared, recién ahí el farolito dobla. Si es pared, sigue derecho y lo
vuelve a intentar en el paso siguiente.

#### La boca
Un cuadradito oscuro adentro del farolito, corrido 5 píxeles hacia donde va: `+ dx * 5` y `+ dy * 5`. Si va a la
izquierda (`dx = -1`), la boca se corre a la izquierda.

#### Las que quedan
Dos `for` que cuentan las casillas con chispa. Cuando lleguen a 0, el tren estará iluminado.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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

Guardar «lo que el jugador quiere hacer» y hacerlo en cuanto se pueda es lo que hace que un juego se sienta suave:
se usa para saltar un poquito antes de tocar el piso, para doblar en las carreras y para encadenar golpes.

### Errores habituales

**Comer solo al avanzar.** Si se come dentro del reloj y el farolito arranca sobre una chispa, esa queda sin comer.
En cada cuadro es más seguro.

**Cambiar `dx` y `dy` en la tecla.** Si la flecha cambia la dirección de golpe y hay pared, el farolito se frena:
hay que apretar justo en la esquina.

**Glitch: la boca sin `if`.** Quieto, `dx` y `dy` valen 0 y la boca queda en el medio, como un agujero.

**Contar una vez sola, al principio.** Las chispas cambian: hay que contarlas en cada cuadro (o restar al comer).

### Micro-misión R07-N02-P1 · Ñam

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Comer | si chispa[y][x]: chispa[y][x] = false · puntos += 10 · texto PUNTOS %d
recompensa: xp 10, oro 10
```

#### Escena
El farolito pasa por encima de las chispas y las chispas ni se enteran. —El farolito come luz —dice {mentor}—.
Cada chispa que se come, se apaga en el pasillo y se prende en el tren.

#### Gheco sugiere
Ya está `puntos`. Dos cosas:
1. **Comer**, en cada cuadro, antes de dibujar:
```c
if (chispa[y][x]) {           /* ¿hay una chispa donde está el farolito? */
    chispa[y][x] = false;     /* se la come: ya no se dibuja */
    puntos += 10;
}
```
2. **Mostrar los puntos**, arriba (el color blanco ya está puesto):
```c
SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
```
El robot va a llevar el farolito a la izquierda.

#### Desafío
Hacé que el farolito se coma las chispas por donde pasa y sume 10 puntos por cada una.

#### Pasos
1. Buscá `/* acá: si en la casilla del farolito hay una chispa, se la come y suma 10 puntos */` y escribí el `if` de la sugerencia.
2. Buscá `/* acá: mostrar los puntos arriba */` y escribí el texto.
3. Tocá **Jugar** y comé chispas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        /* acá: si en la casilla del farolito hay una chispa, se la come y suma 10 puntos */

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        /* acá: mostrar los puntos arriba */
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
tecla Izquierda
cuadros 30
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 40
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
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
*Ñam, ñam, ñam*: las chispas se apagan detrás del farolito y arriba suben los puntos. Desde el fondo del túnel,
una ventanita del tren de madera se enciende.

#### Imagen
- La pantalla de la máquina con el farolito amarillo dejando un pasillo vacío detrás, sin chispas.
- Una ventanita del tren de madera violeta se enciende con luz cálida dentro del túnel.
- Kira juega sonriendo; Arcadia señala la ventanita; Gheco hace como que mastica.

### Micro-misión R07-N02-P2 · La flecha que espera

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Querer | flechas: qdx, qdy · en cada paso: si MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#': dx = qdx, dy = qdy
recompensa: xp 10, monedas 4
```

#### Escena
Kira aprieta la flecha de arriba un poquito antes de la esquina y el farolito se queda pegado a la pared. Lo
intenta otra vez: igual. —La máquina se acordaba de la flecha —dice {mentor}— y doblaba sola, justo a tiempo.

#### Gheco sugiere
Ya están `qdx` y `qdy`: hacia dónde **quiere** ir. Dos cosas:
1. **Las flechas cambian lo que quiere**, no la dirección (en lugar del `if` de las flechas):
```c
if (evento.type == SDL_EVENT_KEY_DOWN) {
    if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
    if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
    if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
    if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
}
```
2. **En cada paso, dobla si puede** (antes de calcular `nx`):
```c
if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
    dx = qdx;
    dy = qdy;
}
```
Si hacia donde quiere hay pared, sigue derecho y lo vuelve a intentar en el paso siguiente. El robot va a ir a
la izquierda y apretar la flecha de arriba antes de llegar a la esquina.

#### Desafío
Hacé que las flechas guarden hacia dónde se quiere ir y que el farolito doble apenas pueda.

#### Pasos
1. Buscá `/* acá: las flechas guardan hacia dónde quiere ir; dobla cuando se pueda */` y cambiá el `if` de las flechas por el de la sugerencia.
2. Buscá `/* acá: si hacia donde quiere ir no hay pared, dobla */` y escribí el `if` de la sugerencia.
3. Tocá **Jugar** y apretá las flechas antes de las esquinas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: las flechas guardan hacia dónde quiere ir; dobla cuando se pueda */
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            /* acá: si hacia donde quiere ir no hay pared, dobla */
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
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
tecla Izquierda
cuadros 30
tecla Arriba
cuadros 60
```

#### Estado
```
buscar #ffe63c
```

#### Salida esperada
```
── Estado ──
buscar #ffe63c: x 192, y 272, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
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
Kira aprieta la flecha antes de la esquina y el farolito sigue derecho, llega a la esquina y dobla solo, suave
como un tren en sus vías. —Ahora sí se maneja —se ríe.

#### Imagen
- La pantalla de la máquina con el farolito doblando suave en una esquina del laberinto, con una flecha curva.
- Kira juega relajada; Arcadia aplaude.
- Gheco se inclina en la curva como si fuera en un tren, arriba de la máquina.

### Micro-misión R07-N02-P3 · La boca

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Mirar | si dx o dy no son 0: un cuadradito oscuro en el centro + (dx * 5, dy * 5)
recompensa: xp 10, monedas 4
```

#### Escena
El farolito es un cuadrado amarillo que avanza de costado, de frente, para atrás… nunca se sabe hacia dónde mira.
El Glitch lo hace parpadear y aparecer corrido. —El de la máquina tenía boquita —dice {mentor}.

#### Gheco sugiere
Un cuadradito oscuro adentro del farolito, corrido hacia donde va. Después de dibujar el farolito:
```c
if (dx != 0 || dy != 0) {          /* solo si se está moviendo */
    SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
    SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);   /* el color del fondo */
    SDL_RenderFillRect(lapiz, &boca);
}
```
`+ 7` deja la boca en el medio de la casilla; `dx * 5` la corre 5 píxeles hacia donde va. El robot va a
apretar la flecha de la izquierda.

#### Desafío
Dibujale al farolito una boca oscura que mire hacia donde va.

#### Pasos
1. Buscá `/* acá: la boca: un cuadradito oscuro corrido hacia donde va */` (después de dibujar el farolito).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y mové el farolito: la boca tiene que mirar para cada lado. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        /* acá: la boca: un cuadradito oscuro corrido hacia donde va */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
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
tecla Izquierda
cuadros 12
```

#### Estado
```
pixel 294 360
```

#### Salida esperada
```
── Estado ──
pixel 294 360: #060612
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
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
El farolito abre la boca hacia la izquierda, después hacia arriba: ahora se nota para dónde va. El Glitch trata
de correrle la boca, pero `dx` y `dy` no lo dejan.

#### Imagen
- La pantalla de la máquina con el farolito amarillo con una boquita oscura mirando hacia un lado.
- Un gatito pixelado que parpadea mira enojado desde un rincón de la pantalla.
- Kira se ríe; Gheco abre la boca imitando al farolito.

### Micro-misión R07-N02-P4 · Las que quedan

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Contar | quedan = 0 · for f · for c · si chispa[f][c]: quedan++ · texto QUEDAN %d
recompensa: xp 10, monedas 4
```

#### Escena
—¿Cuántas faltan? —pregunta Kira, mirando el laberinto lleno de chispas. —Contalas —dice {mentor}—. Cuando no
quede ninguna, el tren va a estar iluminado entero.

#### Gheco sugiere
Dos `for` que pasan por todas las casillas y cuentan las que todavía tienen chispa. Al final del dibujo:
```c
int quedan = 0;
for (int f = 0; f < FILAS; f++) {
    for (int c = 0; c < COLS; c++) {
        if (chispa[f][c]) {
            quedan++;
        }
    }
}
SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
```
Se cuenta en cada cuadro: así siempre está al día. El robot va a esperar un poquito.

#### Desafío
Contá las chispas que quedan y mostralas arriba a la derecha.

#### Pasos
1. Buscá `/* acá: contar las chispas que quedan y mostrarlas */`.
2. Debajo, escribí `quedan`, los dos `for` y el texto de la sugerencia.
3. Tocá **Jugar** y comé chispas: el número tiene que bajar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        /* acá: contar las chispas que quedan y mostrarlas */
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
cuadros 5
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 10 | QUEDAN 200
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
Arriba a la derecha aparece **QUEDAN 200**, y baja con cada chispa. Kira ya tiene un plan para recorrer el
laberinto sin pasar dos veces por el mismo pasillo.

#### Imagen
- La pantalla de la máquina con el laberinto, el farolito y dos contadores blancos arriba (sin letras legibles).
- Kira traza un recorrido con el dedo en el aire, pensativa; Arcadia sonríe.
- Gheco cuenta chispas con los dedos de las cuatro patas.

## R07-N03 · Los fantasmas educados

```meta
tipo: tema
criatura: bucle_eterno
padre: R07-N02
precio: 10
temas: juegos.ia
usa: col.registros, prog.matematica-azar, prog.funciones
```

### Crónica

De la casita del medio del laberinto salen cuatro fantasmas redondos, uno rojo, uno rosa, uno celeste y uno
naranja. Se sacan el sombrero, saludan con una reverencia… y se quedan quietos en la pantalla, sin saber qué
hacer. —Muy educados, pero no saben caminar —dice {mentor}—. Hay que enseñarles a elegir por dónde ir. Y al rojo,
que es el más curioso, a seguir al farolito. Mientras tanto, un aro de luz da vueltas y vueltas en el mismo
pasillo: el **Bucle Eterno**.

### Objetivos

Guardar los **fantasmas** en un arreglo de structs, dibujarlos, hacer que en cada paso **elijan al azar** un pasillo
(sin dar media vuelta), que el rojo **persiga** al farolito eligiendo el pasillo que lo deja más cerca, y que si
alguno lo alcanza se pierda una **vida**.

### Antes de empezar

El nodo anterior. De R06: un arreglo de structs (N02). De R02: la máquina que sigue a la pelota (N04).

### Explicación

#### Los fantasmas: un arreglo de structs
Cada fantasma tiene su casilla (`x`, `y`), su dirección (`dx`, `dy`) y su color (`r`, `g`, `b`). Hay cuatro, en el
arreglo `fantasmas`. Tienen su propio reloj, un poquito más lento que el del farolito.

#### Un puntero a cada fantasma
`struct Fantasma *g = &fantasmas[i];` hace que `g` **apunte** al fantasma `i`. Con la flecha, `g->x`, se lee o se
cambia su `x` directamente en el arreglo. Es más corto que escribir `fantasmas[i].x` cada vez.

#### Elegir un pasillo
En cada paso, el fantasma mira las cuatro direcciones (`DX` y `DY`) y anota en `opciones` las que no son pared y no
son volver para atrás (si no, iría y vendría en el mismo lugar, como el Bucle Eterno). Después elige una al azar con
`SDL_rand(n)`. Si no le queda ninguna (un callejón), ahí sí da media vuelta.

#### El rojo persigue
En lugar de elegir al azar, el rojo prueba cada opción y calcula la **distancia** que le quedaría hasta el farolito:
cuántas casillas de costado más cuántas de alto (`SDL_abs` da el número sin el signo). Se queda con la más chica. No
es perfecto (a veces una pared lo engaña), y por eso se lo puede esquivar.

#### Una vida menos
Si algún fantasma está en la misma casilla que el farolito, se pierde una vida, el farolito vuelve a la salida y los
fantasmas, a la casa: `casa` guarda cómo arrancan y con `=` se copia un struct entero.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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

«Mirar las opciones y elegir la mejor según una cuenta» es la inteligencia artificial más simple de los juegos: con
ella se hacen enemigos que persiguen, que huyen o que patrullan, cambiando solo la cuenta.

### Errores habituales

**Dejar que den media vuelta.** Con la vuelta entre las opciones, los fantasmas tiemblan en el mismo pasillo: es el
Bucle Eterno.

**`opciones[SDL_rand(4)]`.** Hay `n` opciones anotadas, no 4: si se elige más allá de `n`, sale basura.

**La distancia con signo.** Sin `SDL_abs`, estar 3 casillas a la izquierda (-3) parece «más cerca» que estar al lado.

**Mover una copia.** Con `struct Fantasma g = fantasmas[i];` (sin `*` ni `&`), `g` es una copia: se mueve la copia y el
fantasma del arreglo se queda quieto.

### Micro-misión R07-N03-P1 · Salen de la casa

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Dibujar structs | para cada fantasma: un cuadrado con su color (r, g, b) y dos ojitos blancos
recompensa: xp 10, oro 10
```

#### Escena
De la casita del medio salen cuatro fantasmas, se sacan el sombrero y saludan. En la pantalla, en cambio, no se
ve ninguno. —Están, pero nadie los dibuja —dice {mentor}.

#### Gheco sugiere
Ya está el arreglo `fantasmas`, cada uno con su casilla y su color. Para cada uno, un cuadrado de su color y dos
ojitos blancos:
```c
for (int i = 0; i < FANTASMAS; i++) {
    SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
    SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
    SDL_RenderFillRect(lapiz, &cuerpo);
    SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
    SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
    SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
    SDL_RenderFillRect(lapiz, &ojo1);
    SDL_RenderFillRect(lapiz, &ojo2);
}
```
Cada fantasma trae su color en `r`, `g` y `b`: un solo `for` los dibuja a todos. Los ojitos se ubican a partir
del cuerpo (`cuerpo.x + 3`).

#### Desafío
Dibujá los cuatro fantasmas, cada uno de su color y con dos ojitos blancos.

#### Pasos
1. Buscá `/* acá: dibujar los fantasmas: un cuadrado de su color con dos ojitos blancos */`.
2. Debajo, escribí el `for` de la sugerencia.
3. Tocá **Jugar**: tienen que verse los cuatro fantasmas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[0] : -1;
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        /* acá: dibujar los fantasmas: un cuadrado de su color con dos ojitos blancos */
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
buscar #ff3c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff3c3c: x 292, y 232, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[0] : -1;
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
Cuatro fantasmitas de colores aparecen en el medio del laberinto, con sus ojitos redondos. Salen de la casa en
fila, muy ordenados, siempre por el mismo camino.

#### Imagen
- Cuatro fantasmas redondos y simpáticos (rojo, rosa, celeste y naranja) con sombrero de copa, haciendo una reverencia en el túnel del tren.
- En la pantalla de la máquina, cuatro cuadraditos de colores con ojitos blancos en el medio del laberinto azul.
- Kira saluda a los fantasmas con la mano; Arcadia se ríe; Gheco les devuelve la reverencia.

### Micro-misión R07-N03-P2 · Cada uno por su lado

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Al azar | opciones: las direcciones sin pared y sin media vuelta · elegida = opciones[SDL_rand(n)]
recompensa: xp 10, monedas 4
```

#### Escena
Los cuatro fantasmas caminan en fila, siempre por el mismo pasillo, siempre doblando para el mismo lado. El
Bucle Eterno da vueltas con ellos. —Que cada uno elija —dice {mentor}—. Una opción al azar.

#### Gheco sugiere
Ya está el `for` que anota en `opciones` las direcciones posibles (sin pared y sin volver para atrás). Ahora
siempre elige la primera; que elija **una al azar**:
```c
int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
```
- `n` es cuántas opciones anotó; `SDL_rand(n)` da un número del 0 a `n - 1`.
- Si no hay ninguna (`n` es 0), `-1`: más abajo eso significa dar media vuelta.

El robot va a esperar dos segundos.

#### Desafío
Hacé que cada fantasma elija al azar uno de los pasillos posibles.

#### Pasos
1. Buscá `/* acá: elegir una de las opciones al azar */` y borrá la línea de abajo.
2. En su lugar, escribí la línea de la sugerencia, con `SDL_rand(n)`.
3. Tocá **Jugar** y mirá a los fantasmas repartirse. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                /* acá: elegir una de las opciones al azar */
                int elegida = (n > 0) ? opciones[0] : -1;
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
cuadros 120
```

#### Estado
```
buscar #ff96c8
```

#### Salida esperada
```
── Estado ──
buscar #ff96c8: x 352, y 232, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
Los fantasmas se reparten por el laberinto, cada uno por su lado: uno dobla, otro sigue, otro baja. El Bucle
Eterno se queda dando vueltas solo, aburrido, y se va.

#### Imagen
- La pantalla de la máquina con los cuatro fantasmitas de colores repartidos por distintos pasillos del laberinto.
- Una criatura que es un aro de luz girando se aleja aburrida por el túnel del tren.
- Kira sigue a un fantasma con el dedo; Arcadia sonríe; Gheco tira una moneda al aire.

### Micro-misión R07-N03-P3 · El rojo es curioso

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Perseguir | para el fantasma 0: de las opciones, la que deja menor SDL_abs(nx - x) + SDL_abs(ny - y)
recompensa: xp 10, monedas 4
```

#### Escena
El fantasma rojo se saca el sombrero ante Kira: —Disculpe, señorita, ¿me permite seguirla? Tengo mucha
curiosidad por su farolito. —Dale —se ríe Kira—, si me alcanzás.

#### Gheco sugiere
El rojo es el fantasma 0. En lugar de elegir al azar, prueba cada opción y se queda con la que lo deja **más
cerca** del farolito:
```c
if (i == 0 && n > 0) {
    int mejor = 9999;                          /* una distancia enorme, para empezar */
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];       /* adónde llegaría con esta opción */
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
        if (distancia < mejor) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
}
```
La distancia es cuántas casillas de costado más cuántas de alto le faltan. `SDL_abs` saca el signo: -3 pasa a
ser 3. El robot va a esperar tres segundos.

#### Desafío
Hacé que el fantasma rojo elija siempre el pasillo que lo deja más cerca del farolito.

#### Pasos
1. Buscá `/* acá: el rojo (el 0) elige la opción que lo deja más cerca del farolito */`.
2. Debajo, escribí el `if` con el `for` de la sugerencia.
3. Tocá **Jugar** y mirá cómo te sigue el rojo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                /* acá: el rojo (el 0) elige la opción que lo deja más cerca del farolito */
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
cuadros 180
```

#### Estado
```
buscar #ff3c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff3c3c: x 312, y 112, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }


        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
El fantasma rojo sale de la casa y va derecho hacia el farolito, doblando en cada esquina hacia donde está Kira.
A veces una pared lo engaña y da un rodeo. —Muy educado —dice Kira—, pero insistente.

#### Imagen
- El fantasma rojo, redondo y simpático, con sombrero de copa, hace una reverencia a Kira en el túnel del tren.
- En la pantalla de la máquina, el fantasmita rojo siguiendo al farolito amarillo por los pasillos, con una línea punteada.
- Kira se ríe; Arcadia se tapa la boca; Gheco se esconde detrás de la máquina.

### Micro-misión R07-N03-P4 · Tres vidas

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Choque | si un fantasma está en la casilla del farolito: vidas-- · el farolito vuelve a (10, 15) y se queda quieto
recompensa: xp 10, monedas 4
```

#### Escena
El fantasma rojo alcanza al farolito y… nada: lo atraviesa con mucha educación y sigue de largo. —En el juego,
si te alcanzan, perdés una vida —dice {mentor}—. Tres, nada más.

#### Gheco sugiere
Ya está `vidas` en 3. Dos cosas:
1. **El choque**, en cada cuadro, después de mover a los fantasmas:
```c
for (int i = 0; i < FANTASMAS; i++) {
    if (fantasmas[i].x == x && fantasmas[i].y == y) {   /* ¿misma casilla? */
        vidas--;
        x = 10;          /* el farolito vuelve a la salida… */
        y = 15;
        dx = 0;          /* …y se queda quieto */
        dy = 0;
        qdx = 0;
        qdy = 0;
        for (int k = 0; k < FANTASMAS; k++) {
            fantasmas[k] = casa[k];   /* los fantasmas vuelven a la casa */
        }
        break;
    }
}
```
`casa` guarda cómo salen los fantasmas: con `=` se copia un struct entero. El `break` corta el `for`: ya hubo
un choque.
2. **Las vidas**, arriba en el medio:
```c
SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
```
El robot va a dejar el farolito quieto y esperar a que el rojo lo alcance.

#### Desafío
Hacé que si un fantasma alcanza al farolito se pierda una vida y el farolito vuelva a la salida.

#### Pasos
1. Buscá `/* acá: si un fantasma alcanza al farolito, una vida menos y el farolito vuelve a su lugar */` y escribí el `for` de la sugerencia.
2. Buscá `/* acá: mostrar las vidas en el medio, arriba */` y escribí el texto.
3. Tocá **Jugar** y dejate alcanzar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        /* acá: si un fantasma alcanza al farolito, una vida menos y el farolito vuelve a su lugar */

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        /* acá: mostrar las vidas en el medio, arriba */
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
cuadros 600
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 10 | VIDAS 2 | QUEDAN 200
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
El rojo alcanza al farolito: *¡bu!*, muy bajito. Arriba queda **VIDAS 2** y el farolito vuelve a la salida. El
fantasma se saca el sombrero: —Mil disculpas, señorita. Es mi trabajo.

#### Imagen
- El fantasma rojo, con sombrero de copa, se disculpa haciendo una reverencia muy educada.
- En la pantalla de la máquina, el farolito de vuelta en la salida y un contador blanco arriba (sin letras legibles).
- Kira se ríe; Arcadia aplaude; Gheco le devuelve el saludo al fantasma.

## R07-N04 · Las chispas grandes

```meta
tipo: tema
criatura: fantasma_fotograma
padre: R07-N03
precio: 10
temas: juegos.estados
usa: juegos.ia, col.matrices, juegos.bucle
```

### Crónica

En las cuatro esquinas del laberinto brillan cuatro chispas más gordas que las demás. —Esas son las grandes —dice
{mentor}—. Cuando el farolito se come una, se ilumina tanto que a los fantasmas les da vergüenza: se ponen azules
y salen corriendo. Y si los alcanzás así, vuelven a la casa a peinarse. En la pantalla, los fantasmas se mueven a
los tirones, unas veces rápido y otras lento: el **Fantasma del Fotograma** se metió entre ellos.

### Objetivos

Dibujar y comer las **chispas grandes**, que los fantasmas se **asusten** por seis segundos (y se pongan azules), que
asustados **huyan** del farolito, que si el farolito alcanza a uno asustado **se lo coma** (vuelve a la casa y son
200 puntos) y que **parpadeen** cuando el susto está por terminar.

### Antes de empezar

El nodo anterior. De R04: la fruta dorada con su temporizador (N05). De R06: el parpadeo de invulnerable (N05).

### Explicación

#### Las chispas grandes
Otra matriz de `bool`, `grande`, que empieza en `true` donde el mapa tiene una `o`. Se dibujan más grandes y, al
comerlas, valen 50 puntos y encienden el susto: `asustados = 6`.

#### Un temporizador que se gasta
`asustados` dice cuántos segundos les quedan asustados. En cada cuadro se le resta `dt`; mientras sea mayor que 0,
los fantasmas están azules. Es como la invulnerabilidad del biplano, pero para los fantasmas.

#### Huir: la misma cuenta, al revés
Para perseguir, el rojo elegía la opción con la distancia **más chica**. Para huir, todos eligen la de la distancia
**más grande**: se cambia `<` por `>` y se empieza desde -1 en lugar de 9999.

#### Comer o ser comido
Si un fantasma y el farolito están en la misma casilla: asustado, el fantasma vuelve a la casa y suma 200; si no, el
farolito pierde una vida, como antes.

#### El aviso
En los últimos 2 segundos, los fantasmas parpadean en blanco: `(int)(asustados * 5) % 2` vale 0 y 1 alternados, como el
parpadeo del biplano.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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

Un temporizador que cambia cómo se comportan los enemigos (un «modo») está en muchísimos juegos: los poderes que
duran un rato, la noche que vuelve más bravos a los monstruos, el jefe que se enoja cuando le queda poca vida.

### Errores habituales

**Asustar con un `bool`.** Con `asustados = true` no se sabe cuándo termina. Un número que se gasta con `dt` dice
cuánto falta.

**Huir empezando en 9999.** Para quedarse con la distancia más grande, hay que empezar desde algo chico (-1): si no,
ninguna opción la supera.

**Restar sin el `if`.** Si se resta siempre, `asustados` baja a -1, -2… y no pasa nada grave, pero cuesta encontrar
errores después. Restar solo mientras sea mayor que 0 lo deja prolijo.

**Fantasma del Fotograma: restar 1 por cuadro.** `asustados -= 1` en lugar de `-= dt` hace que el susto dure 6
cuadros, no 6 segundos.

### Micro-misión R07-N04-P1 · Cuatro chispas gordas

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Otra matriz | grande[f][c] = (MAPA[f][c] == 'o') · dibujar de 10 × 10 · comerla: puntos += 50 y asustados = 6
recompensa: xp 10, oro 10
```

#### Escena
En las esquinas del mapa hay unas `o`, pero en la pantalla no se ve nada. —Ahí estaban las chispas gordas —dice
{mentor}—. Valen más, y tienen un poder.

#### Gheco sugiere
Ya están la matriz `grande` (en `true` donde el mapa tiene `o`) y `asustados`. Dos cosas:
1. **Dibujarlas**, más grandes que las otras:
```c
SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
for (int f = 0; f < FILAS; f++) {
    for (int c = 0; c < COLS; c++) {
        if (grande[f][c]) {
            SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
            SDL_RenderFillRect(lapiz, &gorda);
        }
    }
}
```
2. **Comerlas**, abajo de donde se comen las chicas:
```c
if (grande[y][x]) {
    grande[y][x] = false;
    puntos += 50;
    asustados = 6;      /* seis segundos de susto */
}
```
El robot va a llevar el farolito hasta la chispa gorda de abajo a la izquierda.

#### Desafío
Dibujá las cuatro chispas grandes y hacé que comerlas valga 50 puntos y asuste a los fantasmas.

#### Pasos
1. Buscá `/* acá: dibujar las chispas grandes: un cuadrado de 10 × 10 */` y escribí el color y los dos `for`.
2. Buscá `/* acá: la chispa grande: 50 puntos y los fantasmas se asustan 6 segundos */` y escribí el `if`.
3. Tocá **Jugar** y comete una chispa gorda. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        /* acá: la chispa grande: 50 puntos y los fantasmas se asustan 6 segundos */

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        /* acá: dibujar las chispas grandes: un cuadrado de 10 × 10 */
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
tecla Izquierda
cuadros 30
tecla Arriba
cuadros 40
tecla Izquierda
cuadros 40
tecla Abajo
cuadros 40
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 180 | VIDAS 3 | QUEDAN 188
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
El farolito se come la chispa gorda y brilla como un sol chiquito. Por ahora los fantasmas ni se enteran, pero
arriba los puntos saltan de a cincuenta.

#### Imagen
- La pantalla de la máquina con el laberinto y cuatro chispas gordas brillando en las esquinas.
- Kira lleva el farolito hacia una esquina, decidida; Arcadia señala la chispa gorda.
- Gheco sostiene una chispa de luz gorda con las dos patas, deslumbrado.

### Micro-misión R07-N04-P2 · Azules de vergüenza

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Temporizador | si asustados > 0: asustados -= dt · al dibujar: azules mientras asustados > 0
recompensa: xp 10, monedas 4
```

#### Escena
El farolito brilla, pero los fantasmas siguen de su color, tranquilos. —Con tanta luz, les da vergüenza —dice
{mentor}—. Se ponen azules… un ratito.

#### Gheco sugiere
Dos cosas:
1. **El susto se gasta**, en cada cuadro:
```c
if (asustados > 0) {
    asustados -= dt;
}
```
2. **Azules mientras dura**, en lugar del color de cada uno:
```c
if (asustados > 0) {
    SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
} else {
    SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
}
```
El robot va a comerse la chispa gorda y mirar a los fantasmas.

#### Desafío
Hacé que el susto dure 6 segundos y que, mientras dure, los fantasmas se vean azules.

#### Pasos
1. Buscá `/* acá: el susto se va gastando con el tiempo */` y escribí el `if` que resta `dt`.
2. Buscá `/* acá: asustados, los cuatro se ponen azules */`, borrá la línea de abajo y escribí el `if` de los colores.
3. Tocá **Jugar** y comete una chispa gorda. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        /* acá: el susto se va gastando con el tiempo */

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            /* acá: asustados, los cuatro se ponen azules */
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
tecla Izquierda
cuadros 30
tecla Arriba
cuadros 40
tecla Izquierda
cuadros 40
tecla Abajo
cuadros 40
```

#### Estado
```
buscar #3c50ff
```

#### Salida esperada
```
── Estado ──
buscar #3c50ff: x 232, y 112, ancho 96, alto 136
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
Los cuatro fantasmas se ponen azules de golpe, con los ojitos muy abiertos. Seis segundos después, uno por uno,
vuelven a su color, un poco avergonzados.

#### Imagen
- Los cuatro fantasmas redondos, azules y sonrojados, tapándose la cara con el sombrero de copa.
- En la pantalla de la máquina, cuatro fantasmitas azules en el laberinto y el farolito brillando.
- Kira se ríe; Arcadia aplaude; Gheco se pone las antiparras por el brillo.

### Micro-misión R07-N04-P3 · Huyen… y a peinarse

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
criatura: fantasma_fotograma
carta: Huir y comer | asustados: la opción con MAYOR distancia · misma casilla y asustados: fantasmas[i] = casa[i], puntos += 200
recompensa: xp 10, monedas 4
```

#### Escena
Los fantasmas se ponen azules… y el rojo igual sigue al farolito, como si nada. Y si el farolito alcanza a uno
azul, igual pierde una vida. —Asustados, salen corriendo —dice {mentor}—. Y si los alcanzás, vuelven a la casa
a peinarse.

#### Gheco sugiere
Dos cosas:
1. **Huir**: es la cuenta del rojo, al revés. Todos se quedan con la distancia **más grande**:
```c
if (asustados > 0 && n > 0) {
    int peor = -1;                             /* algo chico, para empezar */
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
        if (distancia > peor) {                /* > en lugar de < */
            peor = distancia;
            elegida = opciones[k];
        }
    }
}
```
2. **Comer o ser comido**: en lugar del `for` del choque, uno con dos casos:
```c
for (int i = 0; i < FANTASMAS; i++) {
    if (fantasmas[i].x == x && fantasmas[i].y == y) {
        if (asustados > 0) {
            fantasmas[i] = casa[i];   /* vuelve a la casa… */
            puntos += 200;            /* …y son 200 puntos */
        } else {
            vidas--;
            x = 10;
            y = 15;
            dx = 0;
            dy = 0;
            qdx = 0;
            qdy = 0;
            for (int k = 0; k < FANTASMAS; k++) {
                fantasmas[k] = casa[k];
            }
            break;
        }
    }
}
```
Solo vuelve el fantasma que se comió (`casa[i]`); los otros siguen huyendo. El robot va a comerse la chispa
gorda y mirar cómo huyen.

#### Desafío
Hacé que, asustados, los fantasmas huyan del farolito, y que si los alcanza se los coma: vuelven a la casa y suman 200.

#### Pasos
1. Buscá `/* acá: si están asustados, todos eligen la opción que los deja más LEJOS del farolito */` y escribí el `if` con el `for` de la sugerencia.
2. Buscá `/* acá: si están asustados, el farolito se come al fantasma (vuelve a la casa y son 200 puntos) */` y borrá el `for` de abajo.
3. En su lugar, escribí el `for` con los dos casos de la sugerencia.
4. Tocá **Jugar**, comete una chispa gorda y salí a cazar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                /* acá: si están asustados, todos eligen la opción que los deja más LEJOS del farolito */
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        /* acá: si están asustados, el farolito se come al fantasma (vuelve a la casa y son 200 puntos) */
        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
tecla Izquierda
cuadros 30
tecla Arriba
cuadros 40
tecla Izquierda
cuadros 40
tecla Abajo
cuadros 40
cuadros 60
```

#### Estado
```
buscar #3c50ff
```

#### Salida esperada
```
── Estado ──
buscar #3c50ff: x 212, y 72, ancho 176, alto 96
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
Apenas el farolito brilla, los cuatro fantasmas azules salen corriendo, agarrándose el sombrero. Kira acorrala a
uno en una esquina: *¡plin!*, y el fantasma vuelve volando a la casa. **+200**. —Con su permiso, voy a peinarme
—dice, muy digno. El Fantasma del Fotograma se queda solo, mareado, y se va.

#### Imagen
- Los cuatro fantasmas azules huyendo por un pasillo del túnel, agarrándose el sombrero de copa; uno vuelve volando a su casita, despeinado y digno.
- Un fantasma redondo y translúcido, borroso, se aleja mareado por el túnel del tren.
- Kira persigue con el farolito, divertida; Arcadia se ríe; Gheco le alcanza un peine diminuto a un fantasma.

### Micro-misión R07-N04-P4 · Se termina el susto

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Aviso | si 0 < asustados < 2 y (int)(asustados * 5) % 2 == 0: color casi blanco (parpadeo)
recompensa: xp 10, monedas 4
```

#### Escena
Los fantasmas azules vuelven a su color de golpe, sin aviso, y el farolito, que iba a buscarlos, se los encuentra
de frente. —En la máquina avisaban —dice {mentor}—: los últimos segundos parpadeaban en blanco.

#### Gheco sugiere
Después de elegir el color (azul o el de cada uno), si al susto le quedan menos de 2 segundos, uno de cada dos
quintos de segundo se pintan casi blancos:
```c
if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
    SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
}
```
`asustados * 5` cuenta quintos de segundo; `% 2` da 0 y 1 alternados: es el parpadeo del biplano, pero con
colores. El robot va a comerse la chispa gorda y esperar a que el susto esté por terminar.

#### Desafío
Hacé que en los últimos 2 segundos del susto los fantasmas parpadeen en blanco.

#### Pasos
1. Buscá `/* acá: en los últimos 2 segundos del susto, parpadean en blanco para avisar */` (después del color de los fantasmas).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, comete una chispa gorda y esperá. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            /* acá: en los últimos 2 segundos del susto, parpadean en blanco para avisar */
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
tecla Izquierda
cuadros 30
tecla Arriba
cuadros 40
tecla Izquierda
cuadros 40
tecla Abajo
cuadros 40
cuadros 250
```

#### Estado
```
buscar #f0f0ff
```

#### Salida esperada
```
── Estado ──
buscar #f0f0ff: x 192, y 92, ancho 296, alto 76
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
A los cuatro segundos, los fantasmas azules empiezan a parpadear en blanco: *¡se acaba, se acaba!* Kira frena a
tiempo y se aleja. Los fantasmas vuelven a su color y se acomodan el sombrero, aliviados.

#### Imagen
- Los cuatro fantasmas, mitad azules mitad blancos, parpadeando aliviados con el sombrero en la mano.
- En la pantalla de la máquina, fantasmitas parpadeando en blanco y azul, y el farolito alejándose.
- Kira frena a tiempo; Arcadia mira el reloj; Gheco cuenta los segundos con los dedos.

## R07-N05 · Menú, fin y revancha

```meta
tipo: tema
criatura: bucle_eterno
padre: R07-N04
precio: 10
temas: juegos.estados
usa: juegos.sonido, col.matrices, juegos.bucle
```

### Crónica

Kira pierde la tercera vida… y el farolito vuelve a la salida igual, con -1 vidas, -2, -3. El juego no termina
nunca, y tampoco empieza: los fantasmas ya caminan apenas se prende la máquina. El aro de luz del **Bucle Eterno**
da vueltas alrededor del tren. —Como todos los juegos de la ciudad —dice {mentor}—: un menú, un final (ganar o
perder) y la revancha. Y que suene.

### Objetivos

Ordenar el juego con **estados** (menú, jugando, perdiste y ganaste), congelando el tiempo fuera de la partida,
terminarlo al quedarse **sin vidas** o al **comer todas las chispas**, volver a jugar con la **R** y sumarle
**sonido**.

### Antes de empezar

El nodo anterior. De R06: `dt = 0` fuera de la partida (N05). De R05: el menú con Enter y la revancha (N05). De R01:
el pitido (N09).

### Explicación

#### Cuatro estados
`MENU`, `JUGANDO`, `PERDISTE` y `GANASTE`. Como en el juego de naves, fuera de la partida se pone `dt = 0`: los
relojes no avanzan y todo queda quieto con una sola línea.

#### Dos finales
Se pierde cuando las vidas llegan a 0. Se gana cuando no queda ninguna chispa: `quedan` ya se cuenta en cada cuadro,
así que alcanza con preguntar si es 0. Cada final tiene su cartel.

#### La revancha
Con la R se rearman las dos matrices de chispas desde el mapa (por eso el mapa es fijo: siempre se puede volver a
leer), los fantasmas vuelven a la casa (`casa` otra vez), el farolito a la salida y los puntos, las vidas y el susto,
a como estaban.

#### El sonido
El `pitido` de siempre: uno agudo al comerse un fantasma y uno grave y largo al perder una vida.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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

Con este nodo, el juego del laberinto está entero: se empieza, se gana o se pierde y se vuelve a empezar. Rearmar todo
desde el mapa es la misma idea que usan los juegos para reiniciar un nivel.

### Errores habituales

**Ganar desde el principio.** Si se pregunta `quedan == 0` antes de contar, vale 0 y se gana en el primer cuadro.

**La revancha sin rearmar las chispas.** El laberinto queda vacío y se gana apenas se aprieta la R.

**Perder en el menú.** Sin `dt = 0`, los fantasmas caminan en el menú y alcanzan al farolito antes de empezar.

**Bucle Eterno: no cambiar el estado.** Sin `estado = PERDISTE`, las vidas siguen bajando para siempre.

### Micro-misión R07-N05-P1 · Antes de subir al tren

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Estados | si estado != JUGANDO: dt = 0 · Enter en el MENU: JUGANDO · cartel EL TREN FANTASMA
recompensa: xp 10, oro 10
```

#### Escena
La máquina se prende y los fantasmas ya están caminando, sin aviso. —Primero el nombre bien grande —dice
{mentor}—, y que nadie se mueva hasta que el jugador suba al tren.

#### Gheco sugiere
Ya están el `enum` (`MENU`, `JUGANDO`, `PERDISTE`, `GANASTE`) y `estado` en `MENU`. Tres cosas:
1. **Congelar el tiempo**, después de calcular `dt`:
```c
if (estado != JUGANDO) {
    dt = 0;
}
```
2. **El Enter empieza**, en los eventos:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_RETURN && estado == MENU) {
    estado = JUGANDO;
}
```
3. **El cartel del menú**, al final del dibujo:
```c
if (estado == MENU) {
    SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
    SDL_SetRenderScale(lapiz, 3, 3);
    SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
    SDL_SetRenderScale(lapiz, 1, 1);
    SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
    SDL_RenderDebugText(lapiz, 272, 250, "ENTER: JUGAR");
}
```
El robot va a esperar en el menú y después apretar el Enter.

#### Desafío
Hacé el menú: todo quieto y el cartel hasta que se apriete el Enter.

#### Pasos
1. Buscá `/* acá: si no se está jugando, el tiempo no pasa */` y escribí el `if` del `dt = 0`.
2. Buscá `/* acá: en el menú, el Enter empieza la partida */` y escribí el `if` del Enter.
3. Buscá `/* acá: el menú: el nombre grande y cómo se empieza */` y escribí el `if (estado == MENU)`.
4. Tocá **Jugar**, mirá el menú y apretá el Enter. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: en el menú, el Enter empieza la partida */
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        /* acá: si no se está jugando, el tiempo no pasa */

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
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
cuadros 120
tecla Enter
cuadros 10
```

#### Estado
```
buscar #ff3c3c
```

#### Salida esperada
```
── Estado ──
buscar #ff3c3c: x 292, y 232, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
La pantalla se prende con **EL TREN FANTASMA** en letras amarillas, y los fantasmas esperan en la casa,
quietitos, con el sombrero en la mano. Kira aprieta el Enter: el tren arranca.

#### Imagen
- La pantalla de la máquina con un cartel amarillo grande sobre el laberinto quieto (sin letras legibles).
- Los cuatro fantasmas esperan en fila en el andén del tren, con el sombrero en la mano.
- Kira sube al vagón de madera violeta; Arcadia le da el boleto; Gheco toca la campana del tren.

### Micro-misión R07-N05-P2 · Dos finales

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Fin | vidas <= 0: PERDISTE · quedan == 0: GANASTE · carteles SE APAGO EL FAROL y TREN ILUMINADO
recompensa: xp 10, monedas 4
```

#### Escena
El farolito pierde la tercera vida y sigue jugando con -1. El Bucle Eterno da vueltas, feliz. —O se apaga el
farol, o se ilumina el tren —dice {mentor}—. Pero de alguna manera se termina.

#### Gheco sugiere
Tres cosas:
1. **Perder**, justo después de `vidas--;`:
```c
if (vidas <= 0) {
    estado = PERDISTE;
}
```
2. **Ganar**, después de contar las que quedan:
```c
if (quedan == 0 && estado == JUGANDO) {
    estado = GANASTE;
}
```
3. **Los carteles**, ahí mismo:
```c
SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
if (estado == PERDISTE) {
    SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
}
if (estado == GANASTE) {
    SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
}
SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
```
Como el tiempo se congela fuera de `JUGANDO`, al terminar todo se queda quieto. El robot va a empezar y dejar
que los fantasmas alcancen al farolito tres veces.

#### Desafío
Hacé que se pierda sin vidas y se gane sin chispas, cada uno con su cartel.

#### Pasos
1. Buscá `/* acá: sin vidas, se terminó */` y escribí el `if` de las vidas.
2. Buscá `/* acá: sin chispas, ganaste; y los carteles del final */` y escribí el `if` de ganar y los carteles.
3. Tocá **Jugar** y dejate alcanzar tres veces. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    /* acá: sin vidas, se terminó */
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        /* acá: sin chispas, ganaste; y los carteles del final */
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 1800
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 10 | VIDAS 0 | QUEDAN 200 | SE APAGO EL FAROL
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
A la tercera, la pantalla dice en amarillo **SE APAGO EL FAROL** y todo se queda quieto. El Bucle Eterno se frena,
mareado. Kira ya está pensando en la revancha.

#### Imagen
- La pantalla de la máquina con el laberinto quieto y un cartel amarillo en el medio (sin letras legibles).
- Una criatura que es un aro de luz girando se frena, mareada, y se va caminando en zigzag.
- Kira se rasca la cabeza; los cuatro fantasmas le hacen una reverencia de consuelo; Gheco le palmea el hombro.

### Micro-misión R07-N05-P3 · Otra vuelta en el tren

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Revancha | R al terminar: chispas y grandes desde el MAPA · fantasmas[i] = casa[i] · farolito, puntos, vidas y susto como al principio
recompensa: xp 10, monedas 4
```

#### Escena
Se apagó el farol y ahí quedó. —¡Otra vuelta! —pide Kira. —Todo como al principio —dice {mentor}—: el mapa no
cambió nunca, así que las chispas se vuelven a sacar de ahí.

#### Gheco sugiere
Con la R, después de ganar o perder, todo vuelve a empezar:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && (estado == PERDISTE || estado == GANASTE)) {
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');   /* las chispas, desde el mapa */
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];
    }
    x = 10;
    y = 15;
    dx = 0;
    dy = 0;
    qdx = 0;
    qdy = 0;
    puntos = 0;
    vidas = 3;
    asustados = 0;
    estado = JUGANDO;
}
```
Y avisarlo, abajo del cartel:
```c
if (estado == PERDISTE || estado == GANASTE) {
    SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
}
```

#### Desafío
Hacé que con la R, al terminar, todo vuelva a empezar.

#### Pasos
1. Buscá `/* acá: al terminar, la R deja todo como al principio */` y escribí el `if` de la R.
2. Buscá `/* acá: avisar que con la R se juega otra vez */` y escribí el `if` del aviso.
3. Tocá **Jugar**, perdé y apretá la R. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        /* acá: avisar que con la R se juega otra vez */
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 1800
tecla R
cuadros 3
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: PUNTOS 10 | VIDAS 3 | QUEDAN 200
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
Kira aprieta la R: el laberinto se llena de chispas otra vez, los fantasmas vuelven a la casa y el farolito a la
salida. Arriba dice **VIDAS 3**. El tren hace *chu-chuuu* y arranca de nuevo.

#### Imagen
- La pantalla de la máquina con el laberinto lleno de chispas otra vez y los fantasmas en la casa.
- El tren de madera violeta arranca de nuevo por el túnel, echando un humito de chispas.
- Kira, decidida, se acomoda el brazal; Arcadia le guiña un ojo; Gheco tira de la cuerda del silbato.

### Micro-misión R07-N05-P4 · Plin y buuu

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia
carta: Sonido | al comerse un fantasma: pitido(parlante, 880, 0.15f) · al perder una vida: pitido(parlante, 150, 0.4f)
recompensa: xp 10, monedas 4
```

#### Escena
El tren de Kira anda entero, pero mudo. —En el Tren Fantasma todo sonaba —dice {mentor}—: un *plin* cuando
atrapabas un fantasma y un *buuu* larguísimo cuando te atrapaban a vos.

#### Gheco sugiere
Ya están el parlante y la función `pitido`. Dos sonidos, en el choque:
1. **Al comerse un fantasma**, después de `puntos += 200;`:
```c
pitido(parlante, 880, 0.15f);    /* plin: agudo y cortito */
```
2. **Al perder una vida**, después de `vidas--;`:
```c
pitido(parlante, 150, 0.4f);     /* buuu: grave y largo */
```
El robot va a empezar y dejar que un fantasma alcance al farolito.

#### Desafío
Hacé que suene un plin al comerse un fantasma y un buuu al perder una vida.

#### Pasos
1. Buscá `/* acá: un plin agudo al comerse un fantasma */` y escribí el primer `pitido`.
2. Buscá `/* acá: un buuu grave al perder una vida */` y escribí el segundo.
3. Tocá **Jugar** y dejate alcanzar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    /* acá: un plin agudo al comerse un fantasma */
                } else {
                    vidas--;
                    /* acá: un buuu grave al perder una vida */
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 600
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

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {
                    int mejor = 9999;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia < mejor) {
                            mejor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
*Buuuuu*: el fantasma rojo alcanza al farolito y el sonido retumba en todo el túnel. Los cuatro fantasmas se tapan
la boca, avergonzados: —Perdón, perdón, es la costumbre.

#### Imagen
- Los cuatro fantasmas se tapan la boca, avergonzados, mientras unas ondas de sonido salen del parlante de la máquina.
- En la pantalla de la máquina, el fantasma rojo alcanzando al farolito.
- Kira se ríe; Arcadia se tapa los oídos sonriendo; Gheco hace buuu con las manos en la boca.

## R07-N06 · Jefe: Los Cuatro Fantasmas

```meta
tipo: jefe
criatura: glitch
padre: R07-N05
precio: 10
insignia: Sello del Tren Fantasma
insignia_descripcion: Iluminaste el Tren Fantasma: un juego de laberinto entero, con el mapa de letras, las chispas, la flecha que espera, los cuatro fantasmas con su manera de perseguir, las chispas grandes, el susto que avisa, el menú, los dos finales, la revancha y el sonido.
temas: juegos.ia
usa: prog.funciones, col.registros, juegos.estados, juegos.bucle
```

### Crónica

Cuando Kira junta su primer millar de puntos, el tren se detiene en el medio del túnel. Las luces parpadean y los
cuatro fantasmas se ponen en fila, se acomodan la corbata y se sacan el sombrero al mismo tiempo. —Señorita —dice el
rojo, con voz de mayordomo—, hasta ahora jugamos de a uno. Pero el Vidriero nos hizo distintos: yo voy derecho, mi
hermana Rosa se adelanta, el Celeste camina como le parece y el Naranja… bueno, el Naranja es tímido. Si ilumina el
tren entero con los cuatro a la vez, le daremos el aplauso que merece. Son **los Cuatro Fantasmas**, los dueños del
Tren Fantasma.

### Objetivos

Terminar el juego del laberinto contra los Cuatro Fantasmas: una **función** que elige el pasillo hacia (o lejos de)
cualquier casilla, que el **rosa** apunte adelante del farolito, que el **naranja** sea tímido, que **salgan de la
casa de a uno** y un **cartel final centrado**.

### Antes de empezar

Toda la rama R07. De R04: la función que pregunta (N05). De R06: el jefe con su manera de atacar (N06).

### Explicación

#### Una función para no repetir
El rojo elegía el pasillo más cercano al farolito; asustados, todos elegían el más lejano. Era la misma cuenta dos
veces. Ahora está en una función: `hacia(g, opciones, n, tx, ty, lejos)` devuelve la opción que deja al fantasma más
cerca de la casilla `(tx, ty)`, o más lejos si `lejos` es `true`. Con una sola función se arma la manera de ser de
cada fantasma: solo cambia **a qué casilla apunta**.

#### Cada uno con lo suyo
- **El rojo** apunta al farolito.
- **La rosa** apunta 4 casillas **adelante** del farolito (`x + 4 * dx`): trata de cortarle el paso.
- **El celeste** sigue eligiendo al azar.
- **El naranja** es tímido: si está lejos (6 casillas o más), persigue; si está cerca, se aleja.

#### Salir de a uno
`tiempo` cuenta desde que los fantasmas salieron de la casa. El fantasma `i` espera `i * 3` segundos: el rojo sale
enseguida, la rosa a los 3, el celeste a los 6 y el naranja a los 9. `continue` saltea al que todavía espera y sigue
con el próximo. Cuando atrapan al farolito, todos vuelven a la casa y `tiempo` vuelve a 0.

#### El cartel del final
Si ganaste, «LOS FANTASMAS APLAUDEN»; si no, «SE APAGO EL FAROL». Centrado como siempre: `320 - letras * 4`.

### Código de ejemplo

```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                if (tiempo < i * 3) {
                    continue;
                }
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        if (estado == PERDISTE || estado == GANASTE) {
            const char *cartel = (estado == GANASTE) ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        }
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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

Con una misma función y distintos objetivos se arman enemigos con personalidad: el que embiste, el que embosca, el
que duda. Y el juego del laberinto completo es tu sexto juego entero: lo vas a poder bajar y jugar en tu compu.

### Errores habituales

**Copiar la cuenta en cada fantasma.** Funciona, pero si hay un error hay que arreglarlo cuatro veces. Con `hacia`,
se arregla una.

**La rosa apuntando afuera del mapa.** `x + 4 * dx` puede ser una casilla de pared o fuera del laberinto: no importa,
`hacia` solo mide distancias, nunca lee esa casilla.

**`break` en lugar de `continue`.** `break` corta el `for` entero: si el rosa espera, el celeste y el naranja tampoco
se mueven aunque les toque.

**Glitch: olvidarse de `tiempo = 0`.** Después de un choque, los fantasmas vuelven a la casa pero salen todos juntos.

### Micro-misión R07-N06-P1 · La rosa se adelanta

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia, los Cuatro Fantasmas
carta: Emboscada | si i == 1: elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false)
recompensa: xp 10, oro 10
```

#### Escena
La fantasma rosa hace una reverencia: —Mi hermano va derecho hacia usted, señorita. Yo prefiero esperarla donde
va a estar.

#### Gheco sugiere
Ya está la función `hacia`: elige la opción que deja al fantasma más cerca (o más lejos) de una casilla. El rojo
ya la usa con `x`, `y`. La rosa es el fantasma 1 y apunta **4 casillas adelante** del farolito:
```c
if (i == 1 && n > 0) {
    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
}
```
Si el farolito va a la izquierda (`dx = -1`), la rosa apunta a `x - 4`: lo espera más adelante. El robot va a
mover el farolito y esperar.

#### Desafío
Hacé que la fantasma rosa apunte 4 casillas adelante del farolito.

#### Pasos
1. Buscá `/* acá: el rosa (el 1) apunta 4 casillas adelante del farolito, para cortarle el paso */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y mirá cómo te corta el paso. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                /* acá: el rosa (el 1) apunta 4 casillas adelante del farolito, para cortarle el paso */
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
tecla Izquierda
cuadros 300
```

#### Estado
```
buscar #ff96c8
```

#### Salida esperada
```
── Estado ──
buscar #ff96c8: x 212, y 112, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
La rosa no te sigue: aparece adelante, en la esquina a la que ibas. Kira frena justo a tiempo y la saluda. —Muy
astuta —dice—. —Gracias, señorita —responde la rosa, y se acomoda el sombrero.

#### Imagen
- La fantasma rosa, redonda y simpática con sombrero de copa y un lazo, espera con elegancia en una esquina del túnel.
- En la pantalla de la máquina, el fantasmita rosa cortándole el paso al farolito en una esquina.
- Kira frena sorprendida; Arcadia se ríe; Gheco señala a la rosa.

### Micro-misión R07-N06-P2 · El naranja es tímido

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia, los Cuatro Fantasmas
carta: Timidez | si i == 3: cerca = distancia < 6 · elegida = hacia(g, opciones, n, x, y, cerca)
recompensa: xp 10, monedas 4
```

#### Escena
El fantasma naranja se esconde detrás de sus hermanos. —Es que… de lejos me animo —dice, colorado—, pero cuando
la tengo cerca me da vergüenza.

#### Gheco sugiere
El naranja es el fantasma 3. Primero mira qué tan cerca está; si está a menos de 6 casillas, se aleja:
```c
if (i == 3 && n > 0) {
    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
    elegida = hacia(g, opciones, n, x, y, cerca);   /* cerca: lejos = true */
}
```
El último parámetro de `hacia` dice si se aleja: le pasamos `cerca` directamente. El robot va a esperar con el
farolito quieto.

#### Desafío
Hacé que el fantasma naranja persiga de lejos y se aleje cuando está a menos de 6 casillas.

#### Pasos
1. Buscá `/* acá: el naranja (el 3) es tímido: de lejos persigue, pero de cerca se aleja */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y mirá cómo se acerca y se arrepiente. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                /* acá: el naranja (el 3) es tímido: de lejos persigue, pero de cerca se aleja */
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 700
```

#### Estado
```
buscar #ffaa3c
```

#### Salida esperada
```
── Estado ──
buscar #ffaa3c: x 352, y 72, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
El naranja se acerca, se acerca… y a seis casillas pega la vuelta, colorado. Después vuelve a intentarlo. Kira le
sonríe: —No muerdo, eh.

#### Imagen
- El fantasma naranja, redondo y tímido con sombrero de copa, se esconde colorado detrás de una columna del túnel.
- En la pantalla de la máquina, el fantasmita naranja alejándose del farolito con una flecha curva.
- Kira le sonríe con ternura; Arcadia le hace señas de que se acerque; Gheco le ofrece una flor.

### Micro-misión R07-N06-P3 · De a uno

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia, los Cuatro Fantasmas
carta: Salida | tiempo += dt · en el for de los fantasmas: si tiempo < i * 3: continue
recompensa: xp 10, monedas 4
```

#### Escena
—Señorita —dice el rojo—, en el Tren Fantasma no se sale todos juntos, que es de mala educación. Primero yo, después
mi hermana, después el Celeste… y el Naranja cuando se anime.

#### Gheco sugiere
Ya está `tiempo`, que cuenta desde que salieron de la casa (y vuelve a 0 cuando atrapan al farolito). Al principio
del `for` de los fantasmas:
```c
if (tiempo < i * 3) {     /* el fantasma i espera i * 3 segundos */
    continue;             /* lo saltea y sigue con el próximo */
}
```
El rojo (0) sale enseguida, la rosa (1) a los 3 segundos, el celeste (2) a los 6 y el naranja (3) a los 9.
`continue` no corta el `for` como `break`: solo saltea esta vuelta. El robot va a empezar y esperar dos
segundos.

#### Desafío
Hacé que los fantasmas salgan de la casa de a uno: el fantasma i espera i * 3 segundos.

#### Pasos
1. Buscá `/* acá: salen de la casa de a uno: el fantasma i espera i * 3 segundos */` (al principio del `for` de los fantasmas).
2. Debajo, escribí el `if` con `continue` de la sugerencia.
3. Tocá **Jugar** y mirá cómo salen en orden. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                /* acá: salen de la casa de a uno: el fantasma i espera i * 3 segundos */
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 120
```

#### Estado
```
buscar #ffaa3c
```

#### Salida esperada
```
── Estado ──
buscar #ffaa3c: x 312, y 212, ancho 16, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                if (tiempo < i * 3) {
                    continue;
                }
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
El rojo sale primero, con una reverencia. Tres segundos después, la rosa. Después el celeste. Y a los nueve
segundos, el naranja asoma, colorado, y sale corriendo. —Ahora sí, todos con modales —dice el rojo.

#### Imagen
- Los cuatro fantasmas saliendo de una casita en fila, uno detrás del otro, cada uno haciendo una reverencia.
- En la pantalla de la máquina, el fantasmita rojo afuera y los otros tres esperando en la casa del medio.
- Kira aplaude; Arcadia mira el reloj; Gheco les abre la puerta de la casita como un portero.

### Micro-misión R07-N06-P4 · El aplauso

```meta
lugar: El Tren Fantasma
personajes: Kira, Gheco, Arcadia, los Cuatro Fantasmas
carta: Cartel centrado | cartel = estado == GANASTE ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL" · x = 320 - SDL_strlen(cartel) * 4
recompensa: xp 20, monedas 5
item: Boleto Dorado
```

#### Escena
—Si ilumina el tren entero —dice el rojo—, que la máquina lo anuncie en el medio, como corresponde: que los
fantasmas aplauden. Y si no, con todo respeto, que diga que se apagó el farol.

#### Gheco sugiere
En lugar de los dos carteles de antes (corridos a ojo), uno solo, centrado:
```c
if (estado == PERDISTE || estado == GANASTE) {
    const char *cartel = (estado == GANASTE) ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL";
    SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
    SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
}
```
Cada letra mide 8 píxeles: un texto de `n` letras, centrado, empieza en `320 - n * 4` (como los carteles de todos
los jefes). El robot va a empezar y dejar que lo atrapen tres veces.

#### Desafío
Cambiá los carteles del final por uno centrado: LOS FANTASMAS APLAUDEN si ganaste, SE APAGO EL FAROL si no.

#### Pasos
1. Buscá `/* acá: el cartel del final, centrado: ganaste, los fantasmas aplauden */` y borrá las líneas de los dos carteles de abajo.
2. En su lugar, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y jugá hasta el final. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                if (tiempo < i * 3) {
                    continue;
                }
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        /* acá: el cartel del final, centrado: ganaste, los fantasmas aplauden */
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        if (estado == PERDISTE) {
            SDL_RenderDebugText(lapiz, 256, 230, "SE APAGO EL FAROL");
        }
        if (estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 264, 230, "TREN ILUMINADO");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
cuadros 1800
```

#### Estado
```
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 252, y 230, ancho 135, alto 7
```

#### Solución
```c
#include <SDL3/SDL.h>

#define CELDA 20    /* cada casilla del laberinto mide 20 × 20 píxeles */
#define COLS 21
#define FILAS 21
#define OX 110      /* dónde empieza el laberinto: (640 - 21 * 20) / 2 */
#define OY 50

/* El laberinto, dibujado con letras: # pared · . chispa · o chispa grande · espacio: pasillo vacío */
static const char *MAPA[FILAS] = {
    "#####################",
    "#.........#.........#",
    "#o##.####.#.####.##o#",
    "#...................#",
    "#.##.#.#######.#.##.#",
    "#....#....#....#....#",
    "####.####.#.####.####",
    "####.#.........#.####",
    "####.#.### ###.#.####",
    "......#..   ..#......",
    "####.#.#######.#.####",
    "####.#.........#.####",
    "####.#.#######.#.####",
    "#.........#.........#",
    "#.##.####.#.####.##.#",
    "#o.#.............#.o#",
    "##.#.#.#######.#.#.##",
    "#....#....#....#....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################",
};

#define FANTASMAS 4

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

/* Las cuatro direcciones: 0 arriba, 1 abajo, 2 izquierda, 3 derecha */
static const int DX[4] = { 0, 0, -1, 1 };
static const int DY[4] = { -1, 1, 0, 0 };

/* Un fantasma: dónde está, hacia dónde va y su color */
struct Fantasma {
    int x;
    int y;
    int dx;
    int dy;
    Uint8 r, g, b;
};

/* ¿Se puede pasar por la casilla (x, y)? El % es por el túnel */
static bool pasillo(int x, int y)
{
    return MAPA[y][(x + COLS) % COLS] != '#';
}

/* De las opciones, la que deja al fantasma más cerca de la casilla (tx, ty); o más lejos, si «lejos» es true */
static int hacia(struct Fantasma *g, int opciones[], int n, int tx, int ty, bool lejos)
{
    int elegida = opciones[0];
    int mejor = lejos ? -1 : 9999;
    for (int k = 0; k < n; k++) {
        int nx = g->x + DX[opciones[k]];
        int ny = g->y + DY[opciones[k]];
        int distancia = SDL_abs(nx - tx) + SDL_abs(ny - ty);
        if ((!lejos && distancia < mejor) || (lejos && distancia > mejor)) {
            mejor = distancia;
            elegida = opciones[k];
        }
    }
    return elegida;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El Tren Fantasma", 640, 480, 0, &ventana, &lapiz);

    SDL_AudioSpec formato = { SDL_AUDIO_F32, 1, 44100 };
    SDL_AudioStream *parlante = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &formato, NULL, NULL);
    SDL_ResumeAudioStreamDevice(parlante);

    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');
        }
    }
    int x = 10;    /* el farolito: columna y fila del laberinto */
    int y = 15;
    int dx = 0;    /* hacia dónde va */
    int dy = 0;
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    int puntos = 0;
    int vidas = 3;
    /* cómo salen de la casa del medio: rojo, rosa, celeste y naranja */
    struct Fantasma casa[FANTASMAS] = {
        { 9, 9, 0, -1, 255, 60, 60 },
        { 10, 9, 0, -1, 255, 150, 200 },
        { 11, 9, 0, -1, 80, 220, 255 },
        { 10, 8, 0, -1, 255, 170, 60 },
    };
    struct Fantasma fantasmas[FANTASMAS];
    for (int i = 0; i < FANTASMAS; i++) {
        fantasmas[i] = casa[i];   /* un struct se copia entero con = */
    }
    enum Estado estado = MENU;
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float tiempo = 0;      /* cuánto pasó desde que los fantasmas salieron de la casa */
    float relojF = 0;      /* el reloj de los fantasmas */
    float pasoF = 0.2f;    /* son un poquito más lentos que el farolito */
    float reloj = 0;
    float paso = 0.15f;   /* cada cuántos segundos avanza una casilla */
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
                        chispa[f][c] = (MAPA[f][c] == '.');
                        grande[f][c] = (MAPA[f][c] == 'o');
                    }
                }
                for (int i = 0; i < FANTASMAS; i++) {
                    fantasmas[i] = casa[i];
                }
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                puntos = 0;
                vidas = 3;
                asustados = 0;
                tiempo = 0;
                estado = JUGANDO;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (estado != JUGANDO) {
            dt = 0;
        }

        reloj += dt;                       /* el reloj del Snake: un paso cada tanto */
        if (reloj >= paso) {
            reloj -= paso;
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            int nx = (x + dx + COLS) % COLS;
            int ny = y + dy;
            if (MAPA[ny][nx] != '#') {
                x = nx;
                y = ny;
            }
        }

        tiempo += dt;
        relojF += dt;
        if (relojF >= pasoF) {
            relojF -= pasoF;
            for (int i = 0; i < FANTASMAS; i++) {
                if (tiempo < i * 3) {
                    continue;
                }
                struct Fantasma *g = &fantasmas[i];   /* g apunta al fantasma i: g->x es su x */
                int opciones[4];                      /* las direcciones por donde puede seguir */
                int n = 0;
                for (int d = 0; d < 4; d++) {
                    bool vuelta = (DX[d] == -g->dx && DY[d] == -g->dy);   /* no se da media vuelta */
                    if (pasillo(g->x + DX[d], g->y + DY[d]) && !vuelta) {
                        opciones[n] = d;
                        n++;
                    }
                }
                int elegida = (n > 0) ? opciones[SDL_rand(n)] : -1;
                if (i == 0 && n > 0) {                       /* el rojo: derecho al farolito */
                    elegida = hacia(g, opciones, n, x, y, false);
                }
                if (i == 1 && n > 0) {
                    elegida = hacia(g, opciones, n, x + 4 * dx, y + 4 * dy, false);
                }
                if (i == 3 && n > 0) {
                    bool cerca = SDL_abs(g->x - x) + SDL_abs(g->y - y) < 6;
                    elegida = hacia(g, opciones, n, x, y, cerca);
                }
                if (asustados > 0 && n > 0) {                /* asustados: todos lejos */
                    elegida = hacia(g, opciones, n, x, y, true);
                }
                if (elegida == -1) {          /* un callejón sin salida: ahí sí, media vuelta */
                    g->dx = -g->dx;
                    g->dy = -g->dy;
                } else {
                    g->dx = DX[elegida];
                    g->dy = DY[elegida];
                }
                g->x = (g->x + g->dx + COLS) % COLS;
                g->y = g->y + g->dy;
            }
        }

        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                    pitido(parlante, 880, 0.15f);
                } else {
                    vidas--;
                    pitido(parlante, 150, 0.4f);
                    if (vidas <= 0) {
                        estado = PERDISTE;
                    }
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    tiempo = 0;
                    break;
                }
            }
        }

        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        if (asustados > 0) {
            asustados -= dt;
        }

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 40, 60, 200, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (MAPA[f][c] == '#') {
                    SDL_FRect pared = { OX + c * CELDA, OY + f * CELDA, CELDA, CELDA };
                    SDL_RenderFillRect(lapiz, &pared);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    SDL_FRect punto = { OX + c * CELDA + 8, OY + f * CELDA + 8, 4, 4 };
                    SDL_RenderFillRect(lapiz, &punto);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        SDL_FRect farolito = { OX + x * CELDA + 2, OY + y * CELDA + 2, CELDA - 4, CELDA - 4 };
        SDL_SetRenderDrawColor(lapiz, 255, 230, 60, 255);
        SDL_RenderFillRect(lapiz, &farolito);
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        for (int i = 0; i < FANTASMAS; i++) {
            SDL_FRect cuerpo = { OX + fantasmas[i].x * CELDA + 2, OY + fantasmas[i].y * CELDA + 2, CELDA - 4, CELDA - 4 };
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            SDL_RenderFillRect(lapiz, &cuerpo);
            SDL_FRect ojo1 = { cuerpo.x + 3, cuerpo.y + 4, 4, 4 };
            SDL_FRect ojo2 = { cuerpo.x + 9, cuerpo.y + 4, 4, 4 };
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderFillRect(lapiz, &ojo1);
            SDL_RenderFillRect(lapiz, &ojo2);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        SDL_RenderDebugTextFormat(lapiz, 280, 20, "VIDAS %d", vidas);
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        if (quedan == 0 && estado == JUGANDO) {
            estado = GANASTE;
        }
        if (estado == PERDISTE || estado == GANASTE) {
            const char *cartel = (estado == GANASTE) ? "LOS FANTASMAS APLAUDEN" : "SE APAGO EL FAROL";
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderDebugText(lapiz, 320 - SDL_strlen(cartel) * 4.0f, 230, cartel);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        }
        if (estado == PERDISTE || estado == GANASTE) {
            SDL_RenderDebugText(lapiz, 276, 250, "R: OTRA VEZ");
        }
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 42, 60, "EL TREN FANTASMA");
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
La última chispa se apaga en la pantalla y el tren entero se enciende, vagón por vagón. La máquina dice, en
amarillo y en el medio, **LOS FANTASMAS APLAUDEN**. Y aplauden de verdad: los cuatro, con los guantes blancos,
mientras el tren da una vuelta de honor por el túnel.

El rojo se saca de la galera un boleto que brilla como el oro: el **Boleto Dorado**. —Para que vuelva cuando
quiera, señorita. Sin hacer la fila.

En la pantalla aparece **otro pedazo del mapa del Vidriero**: una montaña rusa altísima, con rieles que suben
hasta las nubes y plataformas flotando en el aire. {mentor} se frota las manos: —La Montaña Rusa. Ahí se salta.

#### Imagen
- Los cuatro fantasmas redondos (rojo, rosa, celeste y naranja) con sombrero de copa y guantes blancos, aplaudiendo emocionados junto al tren iluminado.
- En la pantalla de la máquina, un pedazo de mapa antiguo con una montaña rusa altísima y plataformas en el aire.
- Kira sostiene un boleto que brilla como el oro; Arcadia mira el mapa, entusiasmada; Gheco viaja en el techo del tren iluminado.
