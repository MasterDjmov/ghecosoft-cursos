# RAMA R09 · La caja de herramientas: las bibliotecas de SDL

```meta
tipo: tronco
posicion: 9
```

## R09-N01 · Imágenes de verdad: SDL3_image

```meta
tipo: tema
criatura: fuga_texturas
padre: R08-N07
precio: 10
temas: juegos.sprites
usa: juegos.entrada, juegos.colisiones, juegos.bucle
```

### Crónica

Después de la Montaña Rusa, {mentor} lleva a Kira de vuelta al Banco de Pruebas y saca de abajo de una mesa un
cajón de madera lleno de cajoncitos, cada uno con una etiqueta escrita a mano: «imágenes», «letras», «música»,
«archivos», «dos cosas a la vez», «la red». —La caja de herramientas del Vidriero —dice—. Hasta ahora dibujamos
todo con cuadraditos. El Castillo no se abre con cuadraditos: el Vidriero hacía las cosas de verdad. Abre el primer
cajón y adentro hay una hoja con cuatro dibujitos de Latita, uno al lado del otro. En el fondo del cajón, algo
oscuro se relame: la **Fuga de Texturas** vive donde hay imágenes que nadie libera.

### Objetivos

Usar **SDL3_image** para cargar imágenes PNG como **texturas**, dibujarlas, **recortar** un cuadro de una hoja de
sprites, **animar** a Latita cambiando de cuadro y **darla vuelta** cuando camina para el otro lado.

### Antes de empezar

Toda la escalera hasta acá. De R01: las texturas y los sprites (N08) y los cuadraditos que son a la vez la caja y el
dibujo.

### Explicación

#### Qué es SDL3_image
    SDL solo sabe leer imágenes BMP, un formato viejo y pesado. **SDL3_image** es una biblioteca hermana que lee PNG,
    JPG, GIF, WebP y otros. Se suma con un `#include <SDL3_image/SDL_image.h>` y, en la compu, con un nombre más al
    compilar.

    #### Cargar una vez, dibujar muchas
    `IMG_LoadTexture(lapiz, "archivo.png")` lee el archivo y lo deja en la placa de video como una **textura**. Se hace
    **una vez**, antes del bucle: cargar en cada cuadro es lentísimo y llena la memoria. Si el archivo no está, devuelve
    `NULL`, y `SDL_GetError()` dice por qué. Al final, `SDL_DestroyTexture` la libera.

    #### Dibujar una textura
    `SDL_RenderTexture(lapiz, textura, origen, destino)`: el **destino** es la caja de la pantalla donde se pinta (si es
    más grande o más chica que la imagen, se estira). El **origen** es qué pedazo de la imagen usar; `NULL` es la imagen
    entera. La caja sigue siendo la misma de antes: los choques no cambian, solo el dibujo.

    #### La hoja de sprites
    Los juegos guardan todos los dibujos de un personaje en **una sola imagen**: `latita.png` tiene cuatro cuadros de
    32 × 40 uno al lado del otro (quieta y tres pasos). El origen elige cuál: el cuadro `n` empieza en la `x` `32 * n`.

    #### Animar
    Cambiar de cuadro muchas veces por segundo hace parecer que camina. `tiempo * 8` crece 8 veces por segundo; con
    `% 3` da 0, 1, 2, 0, 1, 2…, y sumando 1 se recorren los tres pasos. Si está quieta, el cuadro 0.

    #### Darla vuelta
    El dibujo mira a la derecha. Para que mire a la izquierda no hace falta otro dibujo: `SDL_RenderTextureRotated` dibuja
    girado (0 grados acá) y **espejado** con `SDL_FLIP_HORIZONTAL`.

#### En tu compu
- **Linux:** `sudo apt install libsdl3-image-dev` (Ubuntu 25.10 o más nuevo) y compilá sumando la biblioteca:
  `gcc -Wall -Wextra -std=c11 main.c -o juego $(pkg-config --cflags --libs sdl3 sdl3-image)`.
- **Windows:** en la terminal **UCRT64** de MSYS2, `pacman -S mingw-w64-ucrt-x86_64-sdl3-image` y compilá igual, con
  `-o juego.exe`.
- La carpeta `assets/images/` tiene que estar al lado del juego: el nombre del archivo es relativo a donde se abre.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Todos los juegos con dibujos usan imágenes cargadas de archivos, y casi todos guardan las animaciones en hojas de
sprites. Con esto, cualquier máquina de la escalera puede tener los dibujos que quieras.

### Errores habituales

**Cargar la imagen adentro del bucle.** Se lee el archivo 60 veces por segundo, el juego se traba y la memoria crece:
es la Fuga de Texturas.

**El nombre del archivo mal escrito.** `IMG_LoadTexture` devuelve `NULL` y no se dibuja nada: mirá el mensaje de
`SDL_GetError()`.

**Usar la hoja entera.** Con `NULL` como origen, los cuatro cuadros se aprietan en la caja de Latita.

**Fuga de Texturas: no liberar.** Lo que se carga con `IMG_LoadTexture` se libera con `SDL_DestroyTexture` al
terminar.

### Micro-misión R09-N01-P1 · La ficha de verdad

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Textura | SDL_RenderTexture(lapiz, imgFicha, NULL, &caja): la imagen entera, en la caja
recompensa: xp 10, oro 10
```

#### Escena
En la pantalla caen fichas, pero son cuadraditos amarillos. {mentor} abre el cajón de «imágenes»: adentro hay
una ficha dibujada, redonda, con su brillo. —Ya está cargada —dice—. Falta pintarla.

#### Gheco sugiere
La imagen ya está cargada en `imgFicha` (con `IMG_LoadTexture`, antes del bucle). Para dibujarla, en lugar del
color y el cuadrado:
```c
SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
```
`NULL`: la imagen entera. `&caja`: dónde va en la pantalla (la misma caja de siempre, de 20 × 20). El robot va
a esperar que caigan.

Las imágenes vienen de **SDL3_image**, otra biblioteca que se suma a SDL: `IMG_LoadTexture(lapiz, "archivo.png")` carga un archivo de imagen y lo deja como textura.

#### Desafío
Dibujá cada ficha con su imagen en lugar del cuadrado amarillo.

#### Pasos
1. Buscá el comentario `/* acá: dibujar cada ficha con su imagen */` y borrá las dos líneas del cuadrado de abajo.
2. En su lugar, escribí el `SDL_RenderTexture` de la sugerencia.
3. Tocá **Jugar**: tienen que caer fichas redondas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            /* acá: dibujar cada ficha con su imagen */
            SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);
            SDL_RenderFillRect(lapiz, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 128, 40 };    /* por ahora, la hoja entera */
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
buscar #fff0a0
```

#### Salida esperada
```
── Estado ──
buscar #fff0a0: x 83, y 134, ancho 524, alto 136
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 128, 40 };    /* por ahora, la hoja entera */
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Las fichas caen redondas y doradas, con una crucecita que brilla. Kira atrapa una al vuelo, de verdad, con la
mano: es del tamaño de una moneda y pesa como una pluma.

#### Imagen
- La pantalla de una máquina de juegos con fichas doradas redondas cayendo sobre un piso de madera, bajo un cielo violeta.
- Arcadia abre un cajoncito de un gran cajón de madera lleno de cajoncitos con etiquetas sin letras, en un taller con luces de neón.
- Kira atrapa una ficha dorada al vuelo; Gheco, en su hombro, aplaude.

### Micro-misión R09-N01-P2 · Un cuadro de la hoja

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Recortar | origen = { 32 * cuadro, 0, 32, 40 }: un solo dibujo de la hoja
recompensa: xp 10, monedas 4
```

#### Escena
Latita aparece en la pantalla… aplastada: cuatro Latitas finitas, apretadas una al lado de la otra. —Es la hoja
entera —se ríe {mentor}—. Tenés que recortar una.

#### Gheco sugiere
El **origen** dice qué pedazo de la imagen usar. La hoja mide 128 × 40 y tiene cuatro cuadros de 32 × 40. El
primero empieza en la `x` 0:
```c
SDL_FRect cuadro = { 0, 0, 32, 40 };
```
Reemplaza al cuadro de 128 de ancho (la hoja entera). El robot va a mirar a Latita.

#### Desafío
Recortá de la hoja solo el primer cuadro de Latita (32 × 40).

#### Pasos
1. Buscá `/* acá: recortar de la hoja solo el primer cuadro (32 × 40) */` y borrá el renglón del cuadro de abajo.
2. En su lugar, escribí el de la sugerencia.
3. Tocá **Jugar**: tiene que verse una sola Latita, entera. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        /* acá: recortar de la hoja solo el primer cuadro (32 × 40) */
        SDL_FRect cuadro = { 0, 0, 128, 40 };    /* por ahora, la hoja entera */
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
pixel 323 409
```

#### Salida esperada
```
── Estado ──
pixel 323 409: #ffffff
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Ahí está Latita, entera, con su antena y su ojito blanco, parada en el piso de madera. Mira a Kira y la saluda
con la antena.

#### Imagen
- Una hoja de dibujos con cuatro poses de un robotito de lata turquesa con antena, una al lado de la otra, sobre una mesa de taller.
- Kira recorta una de las poses con una tijera de juguete; Arcadia sostiene la hoja.
- Gheco sostiene el pedacito recortado como un trofeo.

### Micro-misión R09-N01-P3 · Que camine

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Animación | si camina: cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3) · si no: el cuadro 0
recompensa: xp 10, monedas 4
```

#### Escena
Latita se desliza por el piso como si tuviera rueditas, sin mover las patas. —Tiene tres dibujos para caminar
—dice {mentor}—. Pasalos rápido, uno detrás de otro.

#### Gheco sugiere
`tiempo` cuenta los segundos. `(int)(tiempo * 8)` sube 8 veces por segundo; `% 3` lo deja en 0, 1 o 2, y con el
`+ 1` elige los cuadros 1, 2 y 3 (el 0 es el de quieta):
```c
if (camina) {
    cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
}
```
Si no camina, `cuadro.x` queda en 0. El robot va a mantener la flecha derecha.

#### Desafío
Hacé que, mientras camina, el cuadro de Latita cambie 8 veces por segundo entre los tres pasos.

#### Pasos
1. Buscá `/* acá: si camina, el cuadro cambia 8 veces por segundo entre los tres pasos */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y caminá: tiene que mover las patas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        /* acá: si camina, el cuadro cambia 8 veces por segundo entre los tres pasos */
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
apretar Derecha
cuadros 10
```

#### Estado
```
buscar #5a5a6e
```

#### Salida esperada
```
── Estado ──
buscar #5a5a6e: x 348, y 432, ancho 10, alto 8
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita camina de verdad: tap, tap, tap, moviendo las patitas. Kira la hace ir y venir solo para mirarla
caminar. —Es como un dibujo animado —dice.

#### Imagen
- La pantalla de la máquina con el robotito de lata caminando, con tres siluetas suyas que muestran los pasos.
- Kira sonríe embobada; Arcadia mueve los dedos como si fueran patitas.
- Gheco camina en el borde de la máquina al mismo ritmo.

### Micro-misión R09-N01-P4 · Para el otro lado

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
criatura: fuga_texturas
carta: Espejo | SDL_RenderTextureRotated(lapiz, img, &cuadro, &latita, 0, NULL, mira < 0 ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE)
recompensa: xp 10, monedas 4
```

#### Escena
Latita camina para la izquierda… mirando para la derecha, como un cangrejo. —No hace falta otro dibujo —dice
{mentor}—: se la da vuelta como en un espejo.

#### Gheco sugiere
`SDL_RenderTextureRotated` es como `SDL_RenderTexture`, con tres cosas más: el ángulo (0: sin girar), el centro
del giro (`NULL`: el medio) y si se espeja:
```c
SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);
```
Reemplaza al `SDL_RenderTexture` de Latita. El robot va a caminar a la izquierda.

#### Desafío
Dibujá a Latita espejada cuando mira a la izquierda.

#### Pasos
1. Buscá `/* acá: dibujarla dada vuelta si mira a la izquierda */` y borrá el `SDL_RenderTexture` de abajo.
2. En su lugar, escribí las dos líneas de la sugerencia.
3. Tocá **Jugar** y caminá para los dos lados. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        /* acá: dibujarla dada vuelta si mira a la izquierda */
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
apretar Izquierda
cuadros 10
```

#### Estado
```
buscar #ffffff
```

#### Salida esperada
```
── Estado ──
buscar #ffffff: x 20, y 20, ancho 264, alto 391
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Latita da media vuelta y mira para donde camina, con el ojito del lado de adelante. En el fondo del cajón, la
Fuga de Texturas busca algo para comer… pero todo lo que se cargó tiene su `SDL_DestroyTexture` al final, y se
queda con hambre.

#### Imagen
- La pantalla de la máquina con el robotito de lata caminando hacia la izquierda, espejado, con el ojo adelante.
- Una criatura de humo oscuro con forma de gotas, con cara de hambre, asoma vacía del fondo de un cajoncito.
- Kira hace un gesto de espejo con las dos manos; Arcadia se ríe; Gheco se mira en un espejito de juguete.

## R09-N02 · Letras de verdad: SDL3_ttf

```meta
tipo: tema
criatura: fuga_texturas
padre: R09-N01
precio: 10
temas: juegos.sprites
usa: prog.cadenas, juegos.bucle
```

### Crónica

Kira quiere ponerle un título al juego: «¡Atrapá las fichas de la Montaña!». Con las letras de 8 × 8 de siempre sale
«ATRAPA LAS FICHAS DE LA MONTA A», sin tilde, sin signo y con un agujero donde iba la eñe. {mentor} abre el cajón de
«letras»: adentro hay un archivo de fuente, `DejaVuSans.ttf`, y una lupa. —Las letras de la computadora son dibujos
—dice—. Esta biblioteca los dibuja de cualquier tamaño, con todas las letras del castellano.

### Objetivos

Usar **SDL3_ttf** para escribir con una **fuente de verdad** (tildes, ñ, signos), pasar el texto a una **textura**,
**centrarlo** con su ancho, mostrar un **reloj** que se rehace solo cuando cambia y darle **sombra** al título.

### Antes de empezar

El nodo anterior. De R01: `SDL_RenderDebugText` y sus letras de 8 × 8 (N07).

### Explicación

#### Por qué otra biblioteca
`SDL_RenderDebugText` es para mensajes rápidos: letras de 8 × 8, solo las del inglés. **SDL3_ttf** lee archivos de
fuente (`.ttf`), los mismos que usa un procesador de texto, y dibuja con ellos de cualquier tamaño y con tildes, ñ,
¿ y ¡. La plataforma trae `assets/fonts/DejaVuSans.ttf`, una fuente libre.

#### Los pasos
1. `TTF_Init()` al empezar y `TTF_OpenFont(archivo, tamaño)` para abrir la fuente.
2. `TTF_RenderText_Blended(fuente, texto, 0, color)` dibuja el texto en una **superficie** (una imagen en la memoria
   común; el `0` quiere decir «el texto entero»).
3. `SDL_CreateTextureFromSurface` la pasa a la placa de video como textura, y la superficie se libera enseguida.
4. Se dibuja con `SDL_RenderTexture`, como cualquier imagen. `titulo->w` y `titulo->h` dicen cuánto mide.

#### Hacerlo una vez, no en cada cuadro
Armar una textura de texto es lento. Un texto fijo, como el título, se arma **una vez** antes del bucle. Un texto que
cambia, como el reloj, se rehace **solo cuando cambia**: se guarda qué número tiene dibujado (`mostrado`) y, si el
número nuevo es otro, se libera la textura vieja y se arma la nueva. Si se armara en cada cuadro sin liberar, serían
60 texturas por segundo perdidas en la memoria: la Fuga de Texturas.

#### La sombra y el color
`SDL_SetTextureColorMod(textura, r, g, b)` tiñe una textura al dibujarla: con 0, 0, 0 sale negra; con 255, 255, 255,
con sus colores de siempre. El título dibujado en negro, corrido 3 píxeles y **antes**, queda como sombra.

#### En tu compu
- **Linux:** `sudo apt install libsdl3-ttf-dev` (Ubuntu 25.10 o más nuevo) y sumá `sdl3-ttf` al `pkg-config`.
- **Windows:** en **UCRT64**, `pacman -S mingw-w64-ucrt-x86_64-sdl3-ttf`.
- Copiá el `.ttf` en `assets/fonts/`, al lado del juego (DejaVu se puede usar y compartir libremente).

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Menús, diálogos, puntajes y carteles con las letras del castellano: casi todos los juegos escriben algo. Y la regla de
armar las texturas una vez (o solo cuando cambian) vale para cualquier cosa que se dibuja muchas veces.

### Errores habituales

**Armar el texto en cada cuadro.** El juego se pone lento y la memoria crece sin parar.

**Rehacer sin liberar la vieja.** Si cambia y no se llama a `SDL_DestroyTexture` antes, la vieja queda perdida.

**Olvidarse de liberar la superficie.** Después de `SDL_CreateTextureFromSurface`, la superficie ya no hace falta:
`SDL_DestroySurface`.

**Fuga de Texturas: no cerrar la fuente.** `TTF_CloseFont` y `TTF_Quit` al final.

### Micro-misión R09-N02-P1 · El título con eñe

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Texto | TTF_RenderText_Blended(fuente, texto, 0, color) → superficie · SDL_CreateTextureFromSurface → textura · SDL_DestroySurface
recompensa: xp 10, oro 10
```

#### Escena
{mentor} pone la fuente arriba de la mesa. —Tres pasos: el texto se dibuja en una superficie, la superficie
pasa a ser textura y la superficie se tira.

#### Gheco sugiere
La fuente ya está abierta en `grande` (26 puntos). Antes del bucle:
```c
SDL_Color amarillo = { 255, 220, 0, 255 };
SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
SDL_DestroySurface(sup);
```
Reemplaza a `SDL_Texture *titulo = NULL;`. El dibujo del título ya está (si `titulo` no es `NULL`). El robot va
a mirar la pantalla.

Las letras vienen de **SDL_ttf**, la biblioteca de las fuentes (`TTF_` adelante): `TTF_Init` la prende, `TTF_OpenFont` abre una fuente (`TTF_Font`) y `TTF_CloseFont` y `TTF_Quit` la cierran. `SDL_Surface` es un dibujo en la memoria común; para dibujarlo rápido se pasa a textura.

#### Desafío
Armá la textura del título con SDL3_ttf, con su tilde, su eñe y sus signos.

#### Pasos
1. Buscá `/* acá: armar el título con letras de verdad: texto → superficie → textura */` y borrá `SDL_Texture *titulo = NULL;` de abajo.
2. En su lugar, escribí las cuatro líneas de la sugerencia.
3. Tocá **Jugar**: arriba tiene que verse el título con la á, la ñ y los signos. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    /* acá: armar el título con letras de verdad: texto → superficie → textura */
    SDL_Texture *titulo = NULL;
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 20, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 24, y 52, ancho 423, alto 28
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 20, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Arriba de la pantalla aparece «¡Atrapá las fichas de la Montaña!», en amarillo, con su tilde, su eñe y sus dos
signos. Kira la lee en voz alta dos veces, solo por la eñe.

#### Imagen
- La pantalla de la máquina con un título amarillo grande arriba, hecho de letras de verdad, sobre el juego de las fichas (sin texto legible).
- Arcadia sostiene una lupa sobre una letra gigante de madera con forma de eñe; Kira mira, contenta.
- Gheco se sienta arriba de la letra eñe de madera como en un tobogán.

### Micro-misión R09-N02-P2 · En el medio

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Centrar | x = 320 - titulo->w / 2
recompensa: xp 10, monedas 4
```

#### Escena
El título quedó pegado a la izquierda. —Ahora la textura sabe cuánto mide —dice {mentor}—. Ya no hace falta
contar letras.

#### Gheco sugiere
Con las letras de 8 × 8 se centraba contando letras. Una textura sabe su ancho: `titulo->w`. Para que el medio
del título quede en el medio de la ventana (320):
```c
SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
```
Reemplaza al renglón de `donde` que empieza en 20. El robot va a mirar.

#### Desafío
Centrá el título usando su ancho.

#### Pasos
1. Buscá `/* acá: centrar el título con su ancho: titulo->w */` y borrá el renglón de `donde` de abajo.
2. En su lugar, escribí el de la sugerencia.
3. Tocá **Jugar**: el título tiene que quedar en el medio. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            /* acá: centrar el título con su ancho: titulo->w */
            SDL_FRect donde = { 20, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
buscar #ffdc00
```

#### Salida esperada
```
── Estado ──
buscar #ffdc00: x 108, y 52, ancho 423, alto 28
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El título queda justo en el medio, prolijo. Kira cambia el texto por uno más corto y sigue en el medio, sin
tocar nada más.

#### Imagen
- La pantalla de la máquina con el título amarillo centrado arriba, con una regla que marca el medio.
- Kira mide la pantalla con una cinta métrica; Arcadia asiente.
- Gheco hace equilibrio en el medio exacto de una regla.

### Micro-misión R09-N02-P3 · El reloj

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
criatura: fuga_texturas
carta: Rehacer solo si cambia | si (int)SDL_ceilf(quedan) != mostrado: liberar la vieja, armar «Quedan %d s», mostrado = el nuevo
recompensa: xp 10, monedas 4
```

#### Escena
El juego tiene un reloj de 20 segundos, pero no se ve. Kira propone armar el texto en cada cuadro. Del fondo
del cajón, la Fuga de Texturas asoma, contenta. —Ni se te ocurra —dice {mentor}—: solo cuando cambia el número.

#### Gheco sugiere
`mostrado` guarda el número que tiene dibujado la textura. `SDL_ceilf` redondea para arriba (19,4 → 20). Si el
número cambió, se libera la vieja y se arma la nueva:
```c
if ((int)SDL_ceilf(quedan) != mostrado) {
    mostrado = (int)SDL_ceilf(quedan);
    char texto[32];
    SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
    SDL_DestroyTexture(reloj);                       /* la vieja se libera */
    SDL_Color celeste = { 150, 220, 255, 255 };
    SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
    reloj = SDL_CreateTextureFromSurface(lapiz, s);
    SDL_DestroySurface(s);
}
```
`SDL_snprintf` escribe el texto con el número adentro, como `printf` pero en un arreglo. Así se arma una textura
por segundo, no sesenta. El robot va a esperar 12 segundos.

#### Desafío
Mostrá el reloj con SDL3_ttf, rehaciendo su textura solo cuando cambia el número.

#### Pasos
1. Buscá `/* acá: rehacer la textura del reloj, pero solo cuando cambia el número */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: arriba a la derecha, el reloj tiene que bajar de a un segundo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        /* acá: rehacer la textura del reloj, pero solo cuando cambia el número */

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 720
```

#### Estado
```
buscar #96dcff
```

#### Salida esperada
```
── Estado ──
buscar #96dcff: x 502, y 17, ancho 99, alto 16
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Arriba a la derecha, «Quedan 20 s», «Quedan 19 s»… Una textura nueva por segundo, y la vieja a la basura. La
Fuga de Texturas espera y espera, y no le cae ni una miga.

#### Imagen
- La pantalla de la máquina con un reloj celeste arriba a la derecha y un relojito de arena al lado (sin números legibles).
- Una criatura de humo oscuro con forma de gotas espera con un tenedor y una servilleta, sin nada para comer.
- Kira tira un papelito a un tacho; Arcadia aplaude; Gheco barre con una escobita.

### Micro-misión R09-N02-P4 · La sombra

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Teñir | SDL_SetTextureColorMod(titulo, 0, 0, 0) · dibujar corrido 3 px · SDL_SetTextureColorMod(titulo, 255, 255, 255)
recompensa: xp 10, monedas 4
```

#### Escena
—Le falta algo —dice Kira, mirando el título—. Que se despegue del fondo. —Una sombra —dice {mentor}—. Y no hace
falta otra textura.

#### Gheco sugiere
`SDL_SetTextureColorMod` tiñe la textura al dibujarla. En negro, corrida 3 píxeles y **antes** del título:
```c
SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
SDL_SetTextureColorMod(titulo, 0, 0, 0);          /* negra */
SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
SDL_SetTextureColorMod(titulo, 255, 255, 255);    /* vuelve a sus colores */
```
Después se dibuja el título de siempre, encima. El robot va a mirar.

#### Desafío
Dibujá la sombra del título: la misma textura en negro, corrida 3 píxeles, antes del título.

#### Pasos
1. Buscá `/* acá: la sombra: el mismo título en negro, corrido 3 píxeles, dibujado antes */`.
2. Debajo, escribí las cuatro líneas de la sugerencia.
3. Tocá **Jugar**: el título tiene que tener sombra. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            /* acá: la sombra: el mismo título en negro, corrido 3 píxeles, dibujado antes */
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
buscar #000000
```

#### Salida esperada
```
── Estado ──
buscar #000000: x 111, y 55, ancho 423, alto 28
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
El título se despega del cielo violeta como si flotara. Kira se aleja de la pantalla para mirarlo de lejos, y
sonríe. —Ahora sí parece de una máquina de verdad.

#### Imagen
- La pantalla de la máquina con el título amarillo con sombra negra, que parece flotar sobre el cielo violeta.
- Kira mira la pantalla de lejos con los brazos cruzados, satisfecha; Arcadia le pone la mano en el hombro.
- Gheco proyecta su sombra con una linterna de juguete en la pared.

## R09-N03 · Música y efectos: SDL3_mixer

```meta
tipo: tema
criatura: bucle_eterno
padre: R09-N02
precio: 10
temas: juegos.sonido
usa: juegos.entrada, juegos.estados
```

### Crónica

El juego se ve hermoso y está mudo. Los pitidos que hacíamos a mano sirven para un «plin», pero no para una
canción, y si suenan dos a la vez se pisan. {mentor} abre el cajón de «música»: adentro hay un disco chiquito y una
mesa de mezcla de juguete, con perillas. —Una canción que da vueltas, los efectos encima, y el volumen en tu mano
—dice—. Para eso está esta biblioteca.

### Objetivos

Usar **SDL3_mixer** para hacer sonar un **efecto** desde un archivo, una **música** que se repite sin parar en su
**pista**, **pausarla** junto con el juego y manejar el **volumen**.

### Antes de empezar

El nodo anterior. De R01: el sonido armado a mano con `SDL_AudioStream` (N09).

### Explicación

#### Qué es SDL3_mixer
SDL sabe mandar muestras al parlante, pero hay que armarlas y mezclarlas a mano. **SDL3_mixer** es una **mesa de
mezcla**: lee archivos de sonido (WAV, OGG, MP3), los hace sonar **a la vez** sin que se pisen y maneja pistas con su
volumen y su pausa.

#### Las piezas
- `MIX_CreateMixerDevice` arma la mesa de mezcla conectada al parlante.
- `MIX_LoadAudio(mesa, archivo, true)` carga un sonido (el `true`: decodificarlo ya, para que no tarde al sonar).
- **Para un efecto corto**, `MIX_PlayAudio(mesa, sonido)`: suena una vez y listo; si se llama otra vez, suena encima.
- **Para la música**, una **pista** (`MIX_CreateTrack`) con su sonido (`MIX_SetTrackAudio`). La pista se puede pausar,
  seguir y cambiar de volumen.

#### Las vueltas, con opciones
`MIX_PlayTrack(pista, opciones)` recibe un juego de **opciones con nombre** (`SDL_PropertiesID`). La que importa acá
es `MIX_PROP_PLAY_LOOPS_NUMBER`: cuántas vueltas más. Con `-1`, para siempre.

#### Pausa y volumen
`MIX_PauseTrack` y `MIX_ResumeTrack` pausan y siguen la pista. `MIX_SetTrackGain(pista, volumen)` cambia el volumen,
de 0 (muda) a 1 (como está grabada). La pausa del juego es la de siempre: `dt = 0`.

#### En tu compu
- **Windows:** en **UCRT64**, `pacman -S mingw-w64-ucrt-x86_64-sdl3-mixer`, y sumá `sdl3-mixer` al `pkg-config`.
- **Linux:** Ubuntu todavía no la trae como paquete: se baja de `github.com/libsdl-org/SDL_mixer` y se compila con
  `cmake -S . -B build && cmake --build build && sudo cmake --install build`. Si bajás el juego desde la plataforma,
  el paquete ya la trae.
- Copiá los sonidos en `assets/`, al lado del juego.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

La música y los efectos hacen la mitad de un juego: sin sonido, hasta el mejor se siente vacío. Y la pausa con su
música es lo primero que alguien prueba en un juego nuevo.

### Errores habituales

**Cargar el sonido al atrapar la ficha.** Se lee el archivo cada vez: tarda y llena la memoria. Se carga una vez, al
empezar.

**Música sin vueltas.** Sin `-1`, la canción suena una vez y el juego sigue en silencio.

**Pausar el juego y no la música.** Todo se congela y la música sigue como si nada.

**El volumen sin tope.** Sin `SDL_clamp`, se puede bajar a -0,3 o subir a 5.

### Micro-misión R09-N03-P1 · El plin

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Efecto | MIX_PlayAudio(mezcla, sonFicha): suena una vez, encima de lo que esté sonando
recompensa: xp 10, oro 10
```

#### Escena
Latita atrapa una ficha y no pasa nada: ni un ruidito. —Las fichas de verdad hacen plin —dice {mentor}, y deja
caer una sobre la mesa. Plin.

#### Gheco sugiere
La mesa de mezcla ya está armada (`mezcla`) y el sonido ya está cargado (`sonFicha`). Cuando atrapa una ficha:
```c
MIX_PlayAudio(mezcla, sonFicha);
```
Suena una vez; si atrapa otra enseguida, suena encima, sin cortar la primera. El robot va a esperar que
Latita atrape una.

El sonido viene de **SDL3_mixer**, la mesa de mezcla (`MIX_` adelante): `MIX_Init` la prende, `MIX_CreateMixerDevice` abre el parlante, `MIX_LoadAudio` carga un sonido (`MIX_Audio`) y cada `MIX_Track` es una **pista** que puede sonar a la vez que otras. Al final, los `MIX_Destroy…` y `MIX_Quit` lo apagan todo.

#### Desafío
Hacé sonar el efecto de la ficha cada vez que Latita atrapa una.

#### Pasos
1. Buscá `/* acá: el plin de la ficha, en la mesa de mezcla */` (adentro del `if` de atraparla).
2. Debajo, escribí el renglón de la sugerencia.
3. Tocá **Jugar** y atrapá fichas, con el sonido prendido. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                /* acá: el plin de la ficha, en la mesa de mezcla */
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Plin. Plin, plin. Cada ficha suena cuando Latita la atrapa, y dos seguidas suenan una encima de la otra. Kira
juega con los ojos cerrados, solo escuchando.

#### Imagen
- La pantalla de la máquina con el robotito de lata atrapando una ficha dorada, con notitas de sonido saliendo.
- Arcadia deja caer una ficha sobre una mesa; Kira escucha con la mano en la oreja.
- Gheco hace sonar un triangulito de juguete.

### Micro-misión R09-N03-P2 · La canción del Banco

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Música | opciones = SDL_CreateProperties() · MIX_PROP_PLAY_LOOPS_NUMBER = -1 · MIX_PlayTrack(pista, opciones)
recompensa: xp 10, monedas 4
```

#### Escena
{mentor} pone el disco chiquito en la mesa de mezcla. —Es la canción del Banco de Pruebas —dice—. El Vidriero la
silbaba. Que dé vueltas y vueltas, como el juego.

#### Gheco sugiere
La música ya está cargada y puesta en su pista. Para que suene para siempre, se le pasan **opciones con nombre**:
```c
SDL_PropertiesID opciones = SDL_CreateProperties();
SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
MIX_PlayTrack(pista, opciones);
SDL_DestroyProperties(opciones);
```
Las opciones se arman, se usan y se tiran. El robot va a mirar enseguida, antes de atrapar ninguna ficha.

Las opciones de la pista van en un paquete de **propiedades** (`SDL_PropertiesID`): `SDL_SetNumberProperty` carga una (acá, cuántas veces se repite) y `SDL_DestroyProperties` lo tira al final.

#### Desafío
Hacé que la música suene en su pista, dando vueltas para siempre.

#### Pasos
1. Buscá `/* acá: que la música suene en la pista, dando vueltas para siempre */`.
2. Debajo, escribí las cuatro líneas de la sugerencia.
3. Tocá **Jugar** con el sonido prendido. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    /* acá: que la música suene en la pista, dando vueltas para siempre */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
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
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Una canción alegre, de máquina vieja, llena el Banco de Pruebas, y cuando termina vuelve a empezar sin que se
note el corte. Arcadia la tararea con los ojos cerrados. —Así la silbaba —dice bajito.

#### Imagen
- Un disco chiquito girando en una mesa de mezcla de juguete con perillas de colores, con notas musicales en el aire.
- Arcadia tararea con los ojos cerrados, emocionada; Kira la mira con ternura.
- Gheco baila arriba de la mesa de mezcla.

### Micro-misión R09-N03-P3 · Pausa

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Pausar | P: pausa = !pausa · si pausa: MIX_PauseTrack(pista) · si no: MIX_ResumeTrack(pista)
recompensa: xp 10, monedas 4
```

#### Escena
Arcadia apaga la luz del taller y el juego sigue, la música sigue, y Latita pierde todas las fichas. —Una pausa
de verdad congela todo —dice—. También la música.

#### Gheco sugiere
La P da vuelta `pausa` (si era `false`, pasa a `true`, y al revés), y la pista la acompaña:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
    pausa = !pausa;
    if (pausa) {
        MIX_PauseTrack(pista);
    } else {
        MIX_ResumeTrack(pista);
    }
}
```
El juego ya se congela (`dt = 0` si `pausa`) y el cartel ya se dibuja. El robot va a apretar la P.

`MIX_PauseTrack(pista)` pausa la pista y `MIX_ResumeTrack(pista)` la sigue desde donde quedó.

#### Desafío
Hacé que la P pause el juego y la música, y que otra P los suelte.

#### Pasos
1. Buscá `/* acá: la P pausa el juego y la música, y la vuelve a soltar */` (en el `while` de los eventos).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y apretá la P dos veces. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            /* acá: la P pausa el juego y la música, y la vuelve a soltar */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 30
tecla P
cuadros 10
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | VOLUMEN | PAUSA
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La P congela todo: las fichas quietas en el aire, Latita a mitad de un paso y la canción en una nota. Otra P, y
todo sigue desde ahí, la música también.

#### Imagen
- La pantalla de la máquina con todo congelado: fichas quietas en el aire y el robotito de lata a mitad de un paso, con un símbolo de pausa.
- Kira con el dedo en una tecla; Arcadia, congelada en una pose graciosa a mitad de un baile.
- Gheco quieto como una estatua.

### Micro-misión R09-N03-P4 · El volumen

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Volumen | flecha arriba: +0,1 · abajo: -0,1 · SDL_clamp(volumen, 0, 1) · MIX_SetTrackGain(pista, volumen)
recompensa: xp 10, monedas 4
```

#### Escena
La música suena un poco fuerte para las once de la noche. —Las perillas —dice {mentor}—. Con las flechas de
arriba y abajo.

#### Gheco sugiere
Cada flecha suma o resta 0,1. `SDL_clamp` lo deja entre 0 y 1, y la pista toma el volumen nuevo:
```c
if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
    volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
    volumen = SDL_clamp(volumen, 0, 1);
    MIX_SetTrackGain(pista, volumen);
}
```
La barra de abajo ya mide `volumen * 100`. El robot va a bajar el volumen cinco veces.

`MIX_SetTrackGain(pista, volumen)` cambia el volumen de la pista: `1.0` es el normal y `0`, nada.

#### Desafío
Hacé que las flechas de arriba y abajo suban y bajen el volumen de la música, entre 0 y 1.

#### Pasos
1. Buscá `/* acá: las flechas de arriba y de abajo suben y bajan el volumen de la música */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y probá las flechas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            /* acá: las flechas de arriba y de abajo suben y bajan el volumen de la música */
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
tecla Abajo
tecla Abajo
tecla Abajo
tecla Abajo
tecla Abajo
cuadros 3
```

#### Estado
```
pixel 170 460
```

#### Salida esperada
```
── Estado ──
pixel 170 460: #b45a32
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La barra baja, la música baja. Kira la deja a la mitad, justo para escuchar el plin de las fichas encima.
Arcadia le guiña un ojo: —Así se mezcla.

#### Imagen
- Una mesa de mezcla de juguete con una perilla girada a la mitad y una barra de luces verdes por la mitad.
- Kira gira una perilla con cuidado; Arcadia le guiña un ojo.
- Gheco se tapa las orejas y después se las destapa, aliviado.

## R09-N04 · Guardar el récord: archivos

```meta
tipo: tema
criatura: glitch
padre: R09-N03
precio: 10
temas: juegos.guardado
usa: arch.texto, prog.cadenas, prog.funciones
```

### Crónica

Kira hace 9 fichas, su mejor partida. Cierra el juego para ir a buscar un vaso de agua y, cuando vuelve, el récord
dice 0. El **Glitch** se lo borró, como si nunca hubiera existido. {mentor} abre el cajón de «archivos»: adentro hay
una libretita con una página por juego, en letra muy prolija. —Lo que queda en la memoria se pierde al cerrar —dice—.
Lo que se escribe en un archivo, queda.

### Objetivos

Usar los **archivos** de SDL3 para guardar el récord: armar la **ruta** en la carpeta propia del juego, **escribir**
el récord al terminar, guardarlo **solo si es un récord nuevo** y **borrarlo**.

### Antes de empezar

El nodo anterior. De C: los archivos con `fopen` (en las Forjas). De R01: los textos con un número adentro (N07).

### Explicación

#### Dónde se guarda: la carpeta propia
Cada sistema guarda las cosas de los programas en un lugar distinto (en Windows, adentro de `AppData`; en Linux, en
`~/.local/share`). `SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo")` devuelve la carpeta que le corresponde a este
juego en ese sistema, y la crea si no existe. Se le pega el nombre del archivo con `SDL_snprintf` y se libera con
`SDL_free` (la armó SDL para nosotros). En la plataforma, esa carpeta **queda guardada en tu navegador**: el récord
sigue ahí la próxima vez que juegues.

#### Escribir
Como `fopen` en C: `SDL_IOFromFile(ruta, "w")` abre para escribir (y borra lo que había); si no se pudo, devuelve
`NULL`. `SDL_WriteIO(archivo, datos, cuántos)` escribe y `SDL_CloseIO` cierra. El récord se escribe **como texto**
(`"12"`): así se puede abrir el archivo con cualquier editor y leerlo.

#### Leer
Es el espejo: `SDL_IOFromFile(ruta, "r")`, `SDL_ReadIO` para traer las letras y `SDL_atoi` para pasar `"12"` a 12.
Si el archivo no existe (la primera vez que se juega), `SDL_IOFromFile` devuelve `NULL` y el récord es 0. Ya está en
la función `leerRecord`, que se usa al empezar y en cada partida nueva.

#### Solo si es récord
Al terminar, se compara: si los puntos superan al récord, se guarda y se avisa. Si no, el archivo queda como estaba.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Récords, partidas guardadas, opciones del jugador, niveles hechos por el jugador: todo eso se guarda en archivos. Y
la carpeta propia de cada juego es el lugar correcto en cualquier sistema.

### Errores habituales

**Guardar al lado del juego.** En muchas compus esa carpeta no deja escribir (por ejemplo, en Archivos de programa).
Para eso está `SDL_GetPrefPath`.

**No preguntar si abrió.** Si `SDL_IOFromFile` devuelve `NULL` y se escribe igual, el juego se cierra de golpe.

**Olvidarse de cerrar.** Lo escrito puede quedar a medias si el archivo no se cierra con `SDL_CloseIO`.

**Glitch: guardar siempre.** Una partida mala pisa el récord bueno.

### Micro-misión R09-N04-P1 · La carpeta propia

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Ruta | carpeta = SDL_GetPrefPath(empresa, juego) · SDL_snprintf(ruta, …, "%srecord.txt", carpeta) · SDL_free(carpeta)
recompensa: xp 10, oro 10
```

#### Escena
—¿Y dónde la guardo? —pregunta Kira—. ¿Al lado del juego? —En cada compu hay un lugar para eso —dice {mentor}—,
y SDL sabe cuál es.

#### Gheco sugiere
`SDL_GetPrefPath` devuelve la carpeta de este juego (con una barra al final). Se le pega el nombre del archivo y
se libera la carpeta:
```c
char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
char ruta[512];
SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
SDL_free(carpeta);
```
Reemplaza a `char ruta[512] = "record.txt";`. Abajo de la pantalla se muestra la ruta. El robot va a mirarla.

Lo nuevo del código, ya escrito: `SDL_IOFromFile(ruta, "r")` abre un archivo para leer (`SDL_IOStream`), `SDL_ReadIO` lee sus bytes, `SDL_CloseIO` lo cierra, y `SDL_atoi` convierte el texto en número (`"12"` da `12`).

#### Desafío
Armá la ruta del archivo del récord en la carpeta propia del juego.

#### Pasos
1. Buscá `/* acá: armar la ruta del archivo en la carpeta propia del juego */` y borrá el renglón de `ruta` de abajo.
2. En su lugar, escribí las cuatro líneas de la sugerencia.
3. Tocá **Jugar**: abajo tiene que verse la ruta nueva. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    (void)ruta;
    (void)puntos;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    /* acá: armar la ruta del archivo en la carpeta propia del juego */
    char ruta[512] = "record.txt";
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            guardarRecord(ruta, puntos);
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | VOLUMEN | RECORD 0 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    (void)ruta;
    (void)puntos;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            guardarRecord(ruta, puntos);
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Abajo de la pantalla aparece la ruta: una carpeta con el nombre de GhecoSoft y otra con el nombre del juego.
—Cada juego, su cajón —dice Arcadia, y le muestra la libretita: una página por juego.

#### Imagen
- Una libretita abierta con una página por juego, con dibujitos de cada máquina en los bordes (sin letras legibles).
- Arcadia muestra la libretita; Kira señala una página vacía.
- Gheco hace de bibliotecario, ordenando cajoncitos de juguete.

### Micro-misión R09-N04-P2 · Escribirlo

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Escribir | SDL_IOFromFile(ruta, "w") · si no es NULL: SDL_snprintf el número · SDL_WriteIO · SDL_CloseIO
recompensa: xp 10, monedas 4
```

#### Escena
Termina la partida y el récord se va con ella. —Hay que escribirlo en la libreta —dice {mentor}—, como texto,
para que cualquiera lo pueda leer.

#### Gheco sugiere
En la función `guardarRecord`. Se abre para escribir, se pasa el número a texto y se escribe:
```c
SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir */
if (archivo != NULL) {
    char texto[16];
    int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
    SDL_WriteIO(archivo, texto, largo);
    SDL_CloseIO(archivo);
}
```
`SDL_snprintf` devuelve cuántas letras escribió: es justo lo que hay que guardar. Borrá los dos `(void)` de
abajo (estaban para que el compilador no avisara que no se usaban). El robot va a jugar una partida entera y
empezar otra: el récord se vuelve a leer del archivo.

`SDL_WriteIO(archivo, texto, largo)` **escribe** esos bytes en el archivo.

#### Desafío
Escribí el récord en el archivo, como texto, en la función guardarRecord.

#### Pasos
1. Buscá `/* acá: abrir el archivo para escribir, escribir el número como texto y cerrarlo */` (en `guardarRecord`) y borrá los dos `(void)` de abajo.
2. En su lugar, escribí las líneas de la sugerencia.
3. Tocá **Jugar**, terminá una partida y apretá la R: el récord tiene que quedar. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    /* acá: abrir el archivo para escribir, escribir el número como texto y cerrarlo */
    (void)ruta;
    (void)puntos;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            guardarRecord(ruta, puntos);
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 1230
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
textos: FICHAS 0 | VOLUMEN | RECORD 3 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            guardarRecord(ruta, puntos);
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La partida termina, Kira aprieta la R y arriba dice RECORD con sus fichas. Cierra el juego, lo vuelve a abrir:
ahí sigue. El Glitch revuelve la libreta buscando algo para borrar.

#### Imagen
- Una mano escribiendo un número en una libretita con un lápiz, al lado de la pantalla de la máquina (sin números legibles).
- Kira cierra y vuelve a abrir la máquina, sorprendida de que el récord siga; Arcadia sonríe.
- Gheco abraza la libretita para protegerla.

### Micro-misión R09-N04-P3 · Solo los récords

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
criatura: glitch
carta: Comparar | al terminar: si puntos > record: guardarRecord(ruta, puntos), nuevo = true
recompensa: xp 10, monedas 4
```

#### Escena
Kira juega mal a propósito: 1 ficha. Y el récord de 9 pasa a ser 1. El Glitch aplaude. —La libreta es para los
récords —dice {mentor}—, no para cualquier partida.

#### Gheco sugiere
Al terminar, se guarda **solo** si los puntos superan al récord, y se anota que es nuevo para avisarlo:
```c
if (puntos > record) {
    guardarRecord(ruta, puntos);
    nuevo = true;
}
```
Reemplaza al `guardarRecord(ruta, puntos);` que guardaba siempre. El cartel «NUEVO RECORD» ya se dibuja si
`nuevo` es `true`. El robot va a jugar una partida entera.

#### Desafío
Hacé que el récord se guarde solo si los puntos lo superan, y que se avise.

#### Pasos
1. Buscá `/* acá: guardar solo si es un récord, y avisar */` y borrá el `guardarRecord` de abajo.
2. En su lugar, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, hacé un récord y después una partida peor. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            /* acá: guardar solo si es un récord, y avisar */
            guardarRecord(ruta, puntos);
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 1230
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 3 | VOLUMEN | RECORD 0 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt | FIN - R: OTRA VEZ | NUEVO RECORD
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
NUEVO RECORD, en amarillo. Kira juega mal otra vez y el récord no se mueve. El Glitch se rasca la cabeza: ya no
puede pisarlo.

#### Imagen
- La pantalla de la máquina con un cartel amarillo brillante de festejo y estrellitas (sin letras legibles).
- Una criatura pixelada que parpadea, rascándose la cabeza, confundida, al lado de la máquina.
- Kira festeja con los dos brazos; Gheco tira papelitos de colores.

### Micro-misión R09-N04-P4 · Empezar de cero

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Borrar | con la B al terminar: guardarRecord(ruta, 0)
recompensa: xp 10, monedas 4
```

#### Escena
Gheco hizo 40 fichas sin querer, apretando todo a la vez, y ahora nadie le gana. —A veces hay que empezar de
cero —dice {mentor}—. Borrar también es escribir: un 0.

#### Gheco sugiere
Con la B, si la partida terminó, se guarda un 0 en el archivo (`"w"` borra lo que había):
```c
if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
    guardarRecord(ruta, 0);
}
```
En la próxima partida, el récord se lee del archivo: 0. El robot va a terminar una partida, apretar la B y
después la R.

#### Desafío
Hacé que con la B, al terminar, se borre el récord guardando un 0.

#### Pasos
1. Buscá `/* acá: con la B, al terminar, se borra el récord: se guarda un 0 */` (en los eventos).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**, terminá, apretá la B y la R. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            /* acá: con la B, al terminar, se borra el récord: se guarda un 0 */
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 1230
tecla B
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
textos: FICHAS 0 | VOLUMEN | RECORD 0 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += 150 * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
La B, la R, y el récord vuelve a 0. Gheco suspira aliviado: ahora sí, todos empiezan igual. Arcadia arranca una
hoja nueva de la libretita.

#### Imagen
- Una goma de borrar enorme pasando por una página de la libretita, que queda en blanco.
- Kira aprieta una tecla; Arcadia arranca una hoja nueva de la libretita.
- Gheco, aliviado, se seca la frente.

## R09-N05 · Dos cosas a la vez: temporizadores e hilos

```meta
tipo: tema
criatura: bucle_eterno
padre: R09-N04
precio: 10
temas: conc.hilos
usa: juegos.bucle, prog.funciones, mem.punteros
```

### Crónica

Kira quiere que las fichas caigan cada vez más rápido y un cielo lleno de estrellas. Prueba armar las estrellas antes
de empezar y la ventana se queda congelada un rato largo, sin responder: el aro de luz del **Bucle Eterno** da
vueltas sobre la pantalla. {mentor} abre el cajón de «dos cosas a la vez»: adentro hay un despertador y dos relojes
de arena atados con un hilo. —El despertador avisa cada tanto —dice—. Y con un hilo, alguien trabaja al lado tuyo
mientras vos jugás.

### Objetivos

Usar un **temporizador** (`SDL_AddTimer`) que avisa con un **evento propio**, **apagarlo** al terminar, arrancar un
**hilo** que hace un trabajo largo mientras el juego sigue, y **esperarlo** cuando termina.

### Antes de empezar

El nodo anterior. De R01: los eventos del teclado (N02). De R06: hacer algo cada tanto con un reloj y `dt` (N03).

### Explicación

#### El temporizador
Hasta ahora, «cada 2 segundos» era un reloj con `dt` dentro del bucle. `SDL_AddTimer(2000, tic, NULL)` le pide a SDL
que llame a la función `tic` cada 2000 milisegundos, **sola**, aunque el bucle esté ocupado. Lo que devuelve `tic` es
cuándo volver a llamarla (el mismo intervalo: siempre). `SDL_RemoveTimer` lo apaga.

#### Un evento propio
La función del temporizador corre **en otro hilo**: no conviene que toque las cosas del juego. Por eso solo avisa:
`SDL_RegisterEvents(1)` pide un número de evento que no use nadie más (`EVENTO_TIC`), y `tic` mete un evento con ese
número en la cola con `SDL_PushEvent`. El bucle lo recibe como una tecla más, y ahí, tranquilo, sube la velocidad.

#### Los hilos
Un **hilo** es otro camino del programa que corre al mismo tiempo que `main`. `SDL_CreateThread(función, nombre,
datos)` lo arranca: mientras `prepararEstrellas` trabaja, el bucle sigue jugando, dibujando y escuchando. Sin hilo,
el bucle se quedaría esperando y la ventana no respondería (el Bucle Eterno).

#### Compartir sin pisarse
Los dos hilos miran `listas`: uno la escribe y el otro la lee. Un `int` común se podría leer a medio escribir; un
**entero atómico** (`SDL_AtomicInt`, con `SDL_SetAtomicInt` y `SDL_GetAtomicInt`) se lee y se escribe de una vez,
sin mitades.

#### Esperar al hilo
Cuando el hilo termina, `SDL_WaitThread` lo espera y libera lo que usaba. Nunca se cierra el programa con un hilo
andando.

#### En la plataforma y en tu compu
En la página, los hilos **se turnan** con el juego en cada pausa (el navegador no deja hilos de verdad acá); al
bajarlo, el mismo código corre con hilos de verdad. No hace falta instalar nada: es parte de SDL3.

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Cargar un nivel mientras se muestra una barra, guardar sin trabar el juego, música que no se corta, avisos cada
tanto: todo eso es hacer dos cosas a la vez. Y es la base del juego en red, que viene en la próxima rama.

### Errores habituales

**Tocar el juego desde el temporizador.** La función del temporizador corre en otro hilo: si cambia la velocidad
justo mientras el bucle la usa, se pisan. Que solo avise con un evento.

**Olvidarse de apagar el temporizador.** Sigue avisando en el menú, en la pausa o después de terminar.

**Un `int` común entre dos hilos.** Puede leerse a medio escribir. Para eso están los atómicos.

**Bucle Eterno: hacer el trabajo largo en el bucle.** La ventana no responde hasta que termina.

### Micro-misión R09-N05-P1 · El despertador

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Temporizador | SDL_AddTimer(2000, tic, NULL): llama a tic cada 2 s · tic: SDL_PushEvent de un EVENTO_TIC · return intervalo
recompensa: xp 10, oro 10
```

#### Escena
{mentor} da cuerda al despertador. —Cada dos segundos, rin. Y en cada rin, las fichas caen más rápido.

#### Gheco sugiere
Son dos partes. La función que llama el temporizador (va arriba de `main`): arma un evento con nuestro número
y lo mete en la cola:
```c
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);              /* todo en 0 */
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);
    return intervalo;              /* que vuelva a llamarla */
}
```
Y en `main`, el temporizador:
```c
SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
```
Reemplaza a `SDL_TimerID temporizador = 0;`. El bucle ya sube la velocidad cuando llega un `EVENTO_TIC`. El
robot va a esperar 5 segundos.

En el resto del código: `SDL_Thread` es un **hilo**, otra parte del programa que corre a la vez; `SDL_WaitThread` espera a que termine. `SDL_AtomicInt` es un número que dos hilos pueden leer y cambiar sin pisarse (`SDL_SetAtomicInt`, `SDL_GetAtomicInt`). `SDL_zero(x)` pone todo en 0.

#### Desafío
Escribí la función tic, que avisa con un evento propio, y un temporizador que la llame cada 2 segundos.

#### Pasos
1. Arriba de `main`, después de `static Uint32 EVENTO_TIC;`, escribí la función `tic` de la sugerencia.
2. Buscá `/* acá: un temporizador que llama a «tic» cada 2 segundos */` y reemplazá el renglón de abajo por el `SDL_AddTimer`.
3. Tocá **Jugar**: la velocidad de arriba tiene que subir cada 2 segundos. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* acá: la función que llama el temporizador: avisa con un evento propio */

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    /* acá: un temporizador que llama a «tic» cada 2 segundos */
    SDL_TimerID temporizador = 0;
    SDL_Thread *hilo = NULL;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | VOLUMEN | RECORD 0 | VELOCIDAD 180 | ESTRELLAS 0 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = NULL;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Rin: VELOCIDAD 165. Rin: 180. Las fichas caen cada vez más rápido y Latita tiene que correr. Kira se ríe
nerviosa. —¡Más despacio, despertador!

#### Imagen
- Un despertador antiguo de campanitas sonando arriba de la máquina, con rayitas de vibración.
- La pantalla de la máquina con fichas cayendo con estelas de velocidad; Kira juega concentrada.
- Gheco se tapa las orejas al lado del despertador; Arcadia se ríe.

### Micro-misión R09-N05-P2 · Apagar el despertador

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Apagar | al terminar: SDL_RemoveTimer(temporizador) · en la partida nueva: temporizador = SDL_AddTimer(2000, tic, NULL)
recompensa: xp 10, monedas 4
```

#### Escena
La partida terminó y el despertador sigue: rin, rin. La velocidad sube y sube, con el juego quieto. —Al
terminar se apaga —dice {mentor}—, y en la próxima partida se da cuerda de nuevo.

#### Gheco sugiere
Dos renglones. Al terminar la partida:
```c
SDL_RemoveTimer(temporizador);
```
Y en la partida nueva (con la R), otro:
```c
temporizador = SDL_AddTimer(2000, tic, NULL);
```
El robot va a terminar una partida y esperar 5 segundos más.

#### Desafío
Apagá el temporizador al terminar la partida y armá otro al empezar la siguiente.

#### Pasos
1. Buscá `/* acá: al terminar, se apaga el temporizador */` y escribí el `SDL_RemoveTimer`.
2. Buscá `/* acá: en la partida nueva, otro temporizador */` y escribí el `SDL_AddTimer`.
3. Tocá **Jugar**, terminá y mirá que la velocidad no siga subiendo. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = NULL;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                /* acá: en la partida nueva, otro temporizador */
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            /* acá: al terminar, se apaga el temporizador */
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 1230
cuadros 300
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 3 | VOLUMEN | RECORD 0 | VELOCIDAD 285 | ESTRELLAS 0 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt | FIN - R: OTRA VEZ | NUEVO RECORD
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = NULL;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Termina la partida y el despertador se calla. Con la R, rin otra vez, desde 150. Gheco se destapa las orejas,
aliviado.

#### Imagen
- Una mano apretando el botón de arriba de un despertador antiguo, que deja de sonar.
- Kira suspira; Arcadia apoya el despertador en la mesa.
- Gheco se destapa las orejas, aliviado.

### Micro-misión R09-N05-P3 · Alguien al lado

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
criatura: bucle_eterno
carta: Hilo | SDL_CreateThread(prepararEstrellas, "estrellas", NULL): la función corre al mismo tiempo que main
recompensa: xp 10, monedas 4
```

#### Escena
Preparar 120 estrellas lleva un rato. Si lo hace el bucle, la ventana se congela y el Bucle Eterno se pone a
girar. —Que lo haga otro —dice {mentor}—, al lado, mientras vos jugás.

#### Gheco sugiere
La función `prepararEstrellas` ya está: arma las estrellas de a una y avisa cuántas van en `listas`. Para que
corra en otro hilo:
```c
SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
```
Reemplaza a `SDL_Thread *hilo = NULL;`. El juego dibuja las que ya están listas y abajo cuenta cuántas van. El
robot va a esperar un segundo.

`SDL_CreateThread(función, "nombre", datos)` arranca un **hilo**: la función corre a la vez que el juego.

#### Desafío
Arrancá un hilo que prepare las estrellas mientras el juego sigue.

#### Pasos
1. Buscá `/* acá: arrancar el hilo que prepara las estrellas, mientras el juego sigue */` y borrá el renglón de abajo.
2. En su lugar, escribí el `SDL_CreateThread` de la sugerencia.
3. Tocá **Jugar**: las estrellas tienen que ir apareciendo mientras jugás. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    /* acá: arrancar el hilo que prepara las estrellas, mientras el juego sigue */
    SDL_Thread *hilo = NULL;
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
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
buscar #c8c8ff
```

#### Salida esperada
```
── Estado ──
buscar #c8c8ff: x 14, y 0, ancho 620, alto 429
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Las estrellas aparecen de a una en el cielo, mientras Latita sigue atrapando fichas sin trabarse. El Bucle
Eterno se queda sin nada que congelar y se va girando despacito.

#### Imagen
- La pantalla de la máquina con estrellas que aparecen de a una en el cielo violeta mientras caen fichas.
- Un aro de luz con ojitos se va girando despacito, aburrido, lejos de la máquina.
- Kira juega; al lado, Gheco pega estrellitas de papel en una cartulina, una por una.

### Micro-misión R09-N05-P4 · Esperar al ayudante

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia
carta: Unir | si hilo != NULL y ya están todas: SDL_WaitThread(hilo, NULL), hilo = NULL
recompensa: xp 10, monedas 4
```

#### Escena
El hilo terminó las estrellas, pero nadie se dio cuenta: el contador de abajo sigue ahí. —Cuando alguien termina
de ayudarte —dice {mentor}—, se le dice gracias. Para un hilo, eso es esperarlo.

#### Gheco sugiere
Cuando ya están las 120, se espera al hilo (que ya terminó, así que no tarda) y se anota que no hay más hilo:
```c
if (hilo != NULL && cuantas == ESTRELLAS) {
    SDL_WaitThread(hilo, NULL);
    hilo = NULL;
}
```
`SDL_WaitThread` libera lo que usaba el hilo. Cuando `hilo` es `NULL`, el contador de abajo ya no se dibuja. El
robot va a esperar 4 segundos.

#### Desafío
Cuando el hilo preparó todas las estrellas, esperalo con SDL_WaitThread.

#### Pasos
1. Buscá `/* acá: cuando el hilo terminó, esperarlo con SDL_WaitThread */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: cuando estén todas, el contador de abajo tiene que desaparecer. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        /* acá: cuando el hilo terminó, esperarlo con SDL_WaitThread */

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 240
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | VOLUMEN | RECORD 0 | VELOCIDAD 180 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
    }
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                }
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (SDL_HasRectIntersectionFloat(&caja, &latita)) {   /* la atrapó */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (SDL_HasRectIntersectionFloat(&caja, &latita) || fy[i] > 480) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
        }

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Las 120 estrellas brillan y el contador de abajo se apaga. Gheco termina de pegar su última estrellita de papel
y hace una reverencia. —Gracias, ayudante —dice Kira.

#### Imagen
- La pantalla de la máquina con un cielo violeta lleno de estrellas sobre el juego de las fichas.
- Kira aplaude; Arcadia le da un caramelo a Gheco.
- Gheco hace una reverencia al lado de una cartulina llena de estrellitas de papel.

## R09-N06 · Jefe: La Gran Fuga de Texturas

```meta
tipo: jefe
criatura: fuga_texturas
padre: R09-N05
precio: 10
insignia: Sello de la Caja de Herramientas
insignia_descripcion: Abriste los cajones de la caja de herramientas del Vidriero: imágenes y hojas de sprites con SDL3_image, letras con tildes y ñ con SDL3_ttf, música y efectos con SDL3_mixer, el récord guardado en un archivo, temporizadores, eventos propios e hilos, y todo lo que se carga, liberado.
temas: juegos.sprites
usa: juegos.sonido, juegos.guardado, conc.hilos, juegos.estados
```

### Crónica

Kira cierra el quinto cajón y el Banco de Pruebas se oscurece. Del fondo de la caja de herramientas sale, despacio,
una nube violeta enorme, con forma de ficha, que se relame con una lengua de humo. —**La Gran Fuga de Texturas**
—susurra {mentor}—. Es todo lo que nadie liberó en esta ciudad en treinta años: imágenes cargadas y olvidadas,
letras que nadie cerró, sonidos sueltos. Tiene hambre de todo. Y se disfrazó de ficha.

### Objetivos

Terminar «Fichas al vuelo» contra la Gran Fuga: **teñir** las fichas falsas, que **resten** y suenen distinto, que
la Fuga **crezca** con cada ficha que se pierde (y que, si llega a su tamaño máximo, se termine la partida) y un
**cartel final** con letras de verdad, armado una sola vez.

### Antes de empezar

Toda la rama R09. De R01: liberar lo que se carga (N08). De R08: el jefe con su manera de jugar (N07).

### Explicación

#### Una imagen, muchos colores
No hace falta otra imagen para las fichas falsas: `SDL_SetTextureColorMod` tiñe la misma ficha de violeta oscuro, y
después se la devuelve a sus colores (255, 255, 255) para la próxima. La Gran Fuga también es la misma ficha, enorme
y casi negra: una textura se puede dibujar de cualquier tamaño.

#### Fichas de dos tipos
`tipo[i]` dice si la ficha es de verdad (0) o de la Fuga (1). Cada vez que una ficha vuelve a caer, se sortea: una
de cada cuatro, más o menos, es falsa. Atrapar una falsa resta 3 (nunca menos de 0) y suena un «buuu» grave que se
arma ahí mismo, sin archivo: `MIX_CreateSineWaveAudio(mesa, frecuencia, volumen, milisegundos)`.

#### La Fuga crece
Cada ficha **de verdad** que llega al piso sin que Latita la atrape se la come la Fuga: crece 10. Si llega a 200,
la partida termina antes de tiempo y se perdió. Las falsas que caen no le dan de comer.

#### El cartel, una vez
Al terminar, el cartel se arma **una sola vez** (si `cartel` todavía es `NULL`), se dibuja centrado en cada cuadro y
se libera en la partida nueva y al salir. Como el reloj: nada de armar texturas en cada cuadro.

#### Liberar todo
Mirá el final de `main`: cada `IMG_LoadTexture`, `TTF_OpenFont`, `MIX_LoadAudio` y `SDL_AddTimer` tiene su
`Destroy`, su `Close` o su `Remove`, y el hilo, su `SDL_WaitThread`. Eso es lo que la Fuga no soporta.

#### ¿Y ahora qué?
Hay más bibliotecas para cuando quieras seguir solo: **SDL_gpu** dibuja con la placa de video de verdad (el puente a
OpenGL, que viene en el Cubo del Cielo), **SDL3_rtf** escribe texto con formato y **SDL_shadercross** prepara
efectos de luz. Y queda un cajón cerrado en la caja de herramientas: «la red».

### Código de ejemplo

```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                fuga += 10;
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada && cartel == NULL) {
            const char *texto = perdida ? "La Fuga se comió todo" : "¡La Fuga se quedó con hambre!";
            SDL_Color naranja = { 255, 150, 60, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(grande, texto, 0, naranja);
            cartel = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

### ¿Para qué sirve?

Un juego chico con todo lo de un juego grande: imágenes, letras con tildes y ñ, música, efectos, récords que quedan,
temporizadores, hilos y la memoria en orden. Con esto podés hacer el juego que quieras.

### Errores habituales

**Teñir y no devolver los colores.** Después de una ficha falsa, todas salen violetas.

**Restar sin tope.** Sin `SDL_max`, los puntos quedan negativos.

**Armar el cartel en cada cuadro.** La Fuga engorda 60 veces por segundo.

**Fuga de Texturas: no liberar el cartel en la partida nueva.** Cada revancha deja uno perdido.

### Micro-misión R09-N06-P1 · Disfrazadas

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia, la Gran Fuga de Texturas
carta: Teñir | si tipo[i] == 1: SDL_SetTextureColorMod(imgFicha, 90, 40, 120) · dibujar · devolver a 255, 255, 255
recompensa: xp 10, oro 10
```

#### Escena
Entre las fichas que caen hay algunas que no brillan igual: están heladas, como de humo. Pero en la pantalla se
ven todas iguales. —Están disfrazadas —dice {mentor}—. Pintalas como son.

#### Gheco sugiere
`tipo[i]` ya dice cuál es falsa. Antes de dibujarla, se la tiñe; después del dibujo, la ficha ya vuelve a sus
colores (eso ya está):
```c
if (tipo[i] == 1) {
    SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
}
```
La Gran Fuga de arriba es la misma ficha, enorme y casi negra. El robot va a mirar un rato largo.

#### Desafío
Teñí de violeta oscuro las fichas de la Fuga.

#### Pasos
1. Buscá `/* acá: las fichas de la Fuga, teñidas de violeta oscuro */` (en el `for` que dibuja las fichas).
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar**: algunas fichas tienen que caer violetas. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            /* acá: las fichas de la Fuga, teñidas de violeta oscuro */
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 800
```

#### Estado
```
pixel 420 200
```

#### Salida esperada
```
── Estado ──
pixel 420 200: #5a2013
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Las fichas falsas caen violetas, sin brillo, y ya no engañan a nadie. Arriba, la Gran Fuga las mira con la boca
abierta. —Ahora sí te veo —le dice Kira.

#### Imagen
- Una nube violeta enorme con forma de ficha, con una lengua de humo y ojitos golosos, saliendo de un gran cajón de madera.
- La pantalla de la máquina con fichas doradas y algunas violetas oscuras cayendo.
- Kira señala una ficha violeta; Arcadia frunce el ceño; Gheco se esconde detrás de una lata.

### Micro-misión R09-N06-P2 · Las que restan

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia, la Gran Fuga de Texturas
carta: Dos tipos | atrapada y tipo 1: puntos = SDL_max(puntos - 3, 0), sonFuga · si no: puntos++, sonFicha
recompensa: xp 10, monedas 4
```

#### Escena
Latita atrapa una ficha violeta y suma, como si fuera buena. La Fuga se ríe. —Las falsas te quitan —dice
{mentor}—. Y que suenen feo, así te acordás.

#### Gheco sugiere
Cuando la atrapa, se pregunta de qué tipo era:
```c
if (tipo[i] == 1) {
    puntos = SDL_max(puntos - 3, 0);     /* nunca menos de 0 */
    MIX_PlayAudio(mezcla, sonFuga);
} else {
    puntos++;
    MIX_PlayAudio(mezcla, sonFicha);
}
```
`sonFuga` ya está: un «buuu» armado sin archivo, con `MIX_CreateSineWaveAudio`. Reemplaza a las dos líneas de
sumar y sonar. El robot va a correr a Latita debajo de una ficha violeta.

#### Desafío
Hacé que atrapar una ficha de la Fuga reste 3 (sin bajar de 0) y suene grave.

#### Pasos
1. Buscá `/* acá: si era de la Fuga, en lugar de sumar, resta 3 y suena grave */` y borrá las dos líneas de abajo.
2. En su lugar, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y atrapá una violeta. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                /* acá: si era de la Fuga, en lugar de sumar, resta 3 y suena grave */
                puntos++;
                MIX_PlayAudio(mezcla, sonFicha);
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 790
apretar Derecha
cuadros 22
soltar Derecha
cuadros 80
```

#### Estado
```
textos
```

#### Salida esperada
```
── Estado ──
textos: FICHAS 0 | VOLUMEN | RECORD 0 | VELOCIDAD 255 | ARCHIVO: prefs/GhecoSoft/FichasAlVuelo/record.txt
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Buuu. Latita atrapa una violeta y las fichas bajan. Kira aprende a esquivarlas: atrapar las doradas, dejar caer
las violetas. La Fuga se relame igual.

#### Imagen
- La pantalla de la máquina con el robotito de lata esquivando una ficha violeta y atrapando una dorada.
- Kira hace una mueca al escuchar un sonido feo; Arcadia se tapa una oreja.
- Gheco sacude la cabeza con desaprobación mirando una ficha violeta.

### Micro-misión R09-N06-P3 · La Fuga crece

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia, la Gran Fuga de Texturas
criatura: fuga_texturas
carta: Crecer | ficha de verdad que llega al piso sin atrapar: fuga += 10 · con 200, se terminó
recompensa: xp 10, monedas 4
```

#### Escena
Las fichas doradas que Latita no alcanza caen al piso y desaparecen. —No desaparecen —dice {mentor}, mirando
para arriba—. Se las come ella. Y cada una la hace más grande.

#### Gheco sugiere
Cuando una ficha **de verdad** llega al piso sin que Latita la atrape, la Fuga crece:
```c
if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
    fuga += 10;
}
```
Ya está la otra mitad: si `fuga` llega a 200, la partida termina y se perdió. La Fuga se dibuja del tamaño de
`fuga`. El robot va a quedarse quieto: se le van a escapar muchas.

#### Desafío
Hacé que la Fuga crezca 10 por cada ficha de verdad que llega al piso sin ser atrapada.

#### Pasos
1. Buscá `/* acá: una ficha de verdad que llega al piso se la come la Fuga, y crece */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y dejá caer algunas: la Fuga tiene que crecer. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            /* acá: una ficha de verdad que llega al piso se la come la Fuga, y crece */
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 400
```

#### Estado
```
pixel 350 125
```

#### Salida esperada
```
── Estado ──
pixel 350 125: #250a05
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                fuga += 10;
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
Cada ficha que se escapa, la Fuga se la traga y se estira, más ancha y más golosa. Kira corre de un lado al
otro. —¡No le des de comer! —grita Gheco.

#### Imagen
- La nube violeta con forma de ficha, más grande, tragándose una ficha dorada con su lengua de humo.
- Kira corre de un lado al otro frente a la máquina; Arcadia la alienta.
- Gheco agita los brazos gritando, arriba de la máquina.

### Micro-misión R09-N06-P4 · Con hambre

```meta
lugar: El Banco de Pruebas
personajes: Kira, Gheco, Arcadia, la Gran Fuga de Texturas
carta: Cartel | si terminada y cartel == NULL: armar el texto con TTF, una sola vez · dibujarlo centrado en cada cuadro
recompensa: xp 20, monedas 5
item: Destornillador de Cristal
```

#### Escena
—Si aguantás los veinte segundos —dice {mentor}—, que la máquina lo diga bien grande, con letras de verdad. Y
armado una sola vez: no le vamos a dar el gusto.

#### Gheco sugiere
Al terminar, si el cartel todavía no existe, se arma una vez con la fuente grande:
```c
if (terminada && cartel == NULL) {
    const char *texto = perdida ? "La Fuga se comió todo" : "¡La Fuga se quedó con hambre!";
    SDL_Color naranja = { 255, 150, 60, 255 };
    SDL_Surface *s = TTF_RenderText_Blended(grande, texto, 0, naranja);
    cartel = SDL_CreateTextureFromSurface(lapiz, s);
    SDL_DestroySurface(s);
}
```
Ya se dibuja centrado si `cartel` no es `NULL`, y se libera con la R y al salir. El robot va a jugar una partida
entera.

#### Desafío
Al terminar, armá una sola vez el cartel del final con SDL3_ttf, según si ganaste o perdiste.

#### Pasos
1. Buscá `/* acá: al terminar, el cartel con letras de verdad, centrado (se arma una sola vez) */`.
2. Debajo, escribí el `if` de la sugerencia.
3. Tocá **Jugar** y aguantá hasta el final. Después, **Comprobar**.

#### Código inicial
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                fuga += 10;
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        /* acá: al terminar, el cartel con letras de verdad, centrado (se arma una sola vez) */
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Eventos
```
cuadros 1230
```

#### Estado
```
buscar #ff963c
```

#### Salida esperada
```
── Estado ──
buscar #ff963c: x 177, y 194, ancho 287, alto 25
```

#### Solución
```c
#include <SDL3/SDL.h>
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */
#include <SDL3_mixer/SDL_mixer.h>   /* SDL3_mixer: música y muchos sonidos a la vez */

#define FICHAS 5

static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

/* El temporizador llama a esta función cada «intervalo» milisegundos, desde otro hilo: solo avisa con un evento */
static Uint32 tic(void *datos, SDL_TimerID id, Uint32 intervalo)
{
    (void)datos;
    (void)id;
    SDL_Event evento;
    SDL_zero(evento);
    evento.type = EVENTO_TIC;
    SDL_PushEvent(&evento);      /* el evento llega al bucle, como una tecla */
    return intervalo;            /* volver a llamarla dentro del mismo tiempo */
}

#define ESTRELLAS 120
static float ex[ESTRELLAS];      /* las estrellas del fondo: las prepara otro hilo */
static float ey[ESTRELLAS];
static SDL_AtomicInt listas;     /* cuántas estrellas ya están listas: lo miran los dos hilos */

/* El trabajo largo, en otro hilo: prepara las estrellas de a una */
static int prepararEstrellas(void *datos)
{
    (void)datos;
    for (int i = 0; i < ESTRELLAS; i++) {
        ex[i] = SDL_rand(640);
        ey[i] = SDL_rand(430);
        SDL_Delay(10);                       /* hace de cuenta que cada una lleva un rato */
        SDL_SetAtomicInt(&listas, i + 1);    /* avisa cuántas van */
    }
    return 0;
}

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */
static int leerRecord(const char *ruta)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "r");   /* "r": para leer */
    if (archivo == NULL) {
        return 0;
    }
    char texto[16] = { 0 };
    SDL_ReadIO(archivo, texto, sizeof texto - 1);        /* lee hasta 15 letras */
    SDL_CloseIO(archivo);
    return SDL_atoi(texto);                              /* "12" → 12 */
}

/* Escribe el récord en el archivo, como texto */
static void guardarRecord(const char *ruta, int puntos)
{
    SDL_IOStream *archivo = SDL_IOFromFile(ruta, "w");   /* "w": para escribir (borra lo que había) */
    if (archivo != NULL) {
        char texto[16];
        int largo = SDL_snprintf(texto, sizeof texto, "%d", puntos);
        SDL_WriteIO(archivo, texto, largo);
        SDL_CloseIO(archivo);
    }
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO | SDL_INIT_AUDIO);

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Fichas al vuelo", 640, 480, 0, &ventana, &lapiz);

    /* Las imágenes se cargan UNA vez, antes del bucle: cada una queda en la placa de video como una textura */
    SDL_Texture *imgFicha = IMG_LoadTexture(lapiz, "assets/images/ficha.png");
    SDL_Texture *imgLatita = IMG_LoadTexture(lapiz, "assets/images/latita.png");
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    MIX_Init();
    MIX_Mixer *mezcla = MIX_CreateMixerDevice(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, NULL);   /* la mesa de mezcla */
    MIX_Audio *sonFicha = MIX_LoadAudio(mezcla, "assets/sounds/ficha.wav", true);          /* un efecto corto */
    MIX_Audio *musica = MIX_LoadAudio(mezcla, "assets/music/arcadia.wav", true);           /* la música */
    MIX_Audio *sonFuga = MIX_CreateSineWaveAudio(mezcla, 110, 0.3f, 300);                  /* un buuu armado ahí mismo */
    MIX_Track *pista = MIX_CreateTrack(mezcla);                                            /* una pista para la música */
    MIX_SetTrackAudio(pista, musica);
    SDL_PropertiesID opciones = SDL_CreateProperties();
    SDL_SetNumberProperty(opciones, MIX_PROP_PLAY_LOOPS_NUMBER, -1);   /* -1: para siempre */
    MIX_PlayTrack(pista, opciones);
    SDL_DestroyProperties(opciones);
    char *carpeta = SDL_GetPrefPath("GhecoSoft", "FichasAlVuelo");
    char ruta[512];
    SDL_snprintf(ruta, sizeof ruta, "%srecord.txt", carpeta);
    SDL_free(carpeta);
    int record = leerRecord(ruta);
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    bool nuevo = false;             /* ¿esta partida hizo un récord nuevo? */
    bool pausa = false;
    float volumen = 1;              /* de 0 (muda) a 1 (al máximo) */
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;

    SDL_FRect latita = { 304, 400, 32, 40 };
    int mira = 1;          /* 1: a la derecha, -1: a la izquierda */
    float tiempo = 0;      /* cuánto tiempo pasó: para la animación */
    float fx[FICHAS];      /* dónde está cada ficha */
    float fy[FICHAS];
    int tipo[FICHAS];      /* 0: una ficha de verdad · 1: una ficha de la Fuga */
    for (int i = 0; i < FICHAS; i++) {
        fx[i] = 40 + SDL_rand(560);
        fy[i] = -20 - SDL_rand(480);
        tipo[i] = (SDL_rand(4) == 0);    /* una de cada cuatro, más o menos */
    }
    float fuga = 40;       /* el tamaño de la Gran Fuga: crece con cada ficha que se pierde */
    bool perdida = false;  /* ¿la Fuga se comió todo? */
    SDL_Texture *cartel = NULL;
    int puntos = 0;
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                temporizador = SDL_AddTimer(2000, tic, NULL);
                for (int i = 0; i < FICHAS; i++) {
                    fx[i] = 40 + SDL_rand(560);
                    fy[i] = -20 - SDL_rand(480);
                    tipo[i] = (SDL_rand(4) == 0);
                }
                fuga = 40;
                perdida = false;
                SDL_DestroyTexture(cartel);
                cartel = NULL;
                puntos = 0;
                quedan = 20;
                record = leerRecord(ruta);      /* el récord, otra vez desde el archivo */
                nuevo = false;
                terminada = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_B && terminada) {
                guardarRecord(ruta, 0);
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_P) {
                pausa = !pausa;
                if (pausa) {
                    MIX_PauseTrack(pista);
                } else {
                    MIX_ResumeTrack(pista);
                }
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && (evento.key.key == SDLK_UP || evento.key.key == SDLK_DOWN)) {
                volumen += (evento.key.key == SDLK_UP) ? 0.1f : -0.1f;
                volumen = SDL_clamp(volumen, 0, 1);
                MIX_SetTrackGain(pista, volumen);
            }
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;
        if (pausa || terminada) {
            dt = 0;
        }
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        if (fuga >= 200 && !terminada) {     /* la Fuga se comió todo: la partida termina antes */
            perdida = true;
            quedan = 0;
        }
        if (quedan <= 0 && !terminada) {     /* se acabó el tiempo */
            terminada = true;
            SDL_RemoveTimer(temporizador);
            if (puntos > record) {
                guardarRecord(ruta, puntos);
                nuevo = true;
            }
        }
        if ((int)SDL_ceilf(quedan) != mostrado) {
            mostrado = (int)SDL_ceilf(quedan);
            char texto[32];
            SDL_snprintf(texto, sizeof texto, "Quedan %d s", mostrado);
            SDL_DestroyTexture(reloj);                       /* la vieja se libera */
            SDL_Color celeste = { 150, 220, 255, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(chica, texto, 0, celeste);
            reloj = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }

        const bool *teclas = SDL_GetKeyboardState(NULL);
        bool camina = false;
        if (teclas[SDL_SCANCODE_LEFT]) {
            latita.x -= 220 * dt;
            mira = -1;
            camina = true;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            latita.x += 220 * dt;
            mira = 1;
            camina = true;
        }
        latita.x = SDL_clamp(latita.x, 0, 640 - latita.w);

        for (int i = 0; i < FICHAS; i++) {
            fy[i] += velocidad * dt;
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            bool atrapada = SDL_HasRectIntersectionFloat(&caja, &latita);
            if (atrapada) {
                if (tipo[i] == 1) {
                    puntos = SDL_max(puntos - 3, 0);
                    MIX_PlayAudio(mezcla, sonFuga);
                } else {
                    puntos++;
                    MIX_PlayAudio(mezcla, sonFicha);
                }
            }
            if (!atrapada && fy[i] > 440 && tipo[i] == 0) {
                fuga += 10;
            }
            if (atrapada || fy[i] > 440) {
                fx[i] = 40 + SDL_rand(560);                      /* vuelve a caer desde arriba */
                fy[i] = -20;
                tipo[i] = (SDL_rand(4) == 0);
            }
        }

        SDL_SetRenderDrawColor(lapiz, 40, 30, 80, 255);     /* el cielo */
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 180, 90, 50, 255);    /* el piso */
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }

        for (int i = 0; i < FICHAS; i++) {
            SDL_FRect caja = { fx[i], fy[i], 20, 20 };
            if (tipo[i] == 1) {
                SDL_SetTextureColorMod(imgFicha, 90, 40, 120);
            }
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            SDL_SetTextureColorMod(imgFicha, 255, 255, 255);   /* y vuelve a sus colores */
        }

        SDL_SetTextureColorMod(imgFicha, 40, 15, 40);           /* la Gran Fuga: una ficha enorme, casi negra */
        SDL_FRect boca = { 320 - fuga / 2, 100, fuga, fuga / 2 };
        SDL_RenderTexture(lapiz, imgFicha, NULL, &boca);
        SDL_SetTextureColorMod(imgFicha, 255, 255, 255);

        SDL_FRect cuadro = { 0, 0, 32, 40 };
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);

        if (titulo != NULL) {
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);
        SDL_RenderDebugText(lapiz, 20, 456, "VOLUMEN");                  /* la barra del volumen */
        SDL_FRect barra = { 84, 456, volumen * 100, 8 };
        SDL_SetRenderDrawColor(lapiz, 120, 230, 120, 255);
        SDL_RenderFillRect(lapiz, &barra);
        if (pausa) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_RenderDebugText(lapiz, 300, 236, "PAUSA");
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }
        SDL_RenderDebugTextFormat(lapiz, 20, 470, "ARCHIVO: %s", ruta);
        if (terminada && cartel == NULL) {
            const char *texto = perdida ? "La Fuga se comió todo" : "¡La Fuga se quedó con hambre!";
            SDL_Color naranja = { 255, 150, 60, 255 };
            SDL_Surface *s = TTF_RenderText_Blended(grande, texto, 0, naranja);
            cartel = SDL_CreateTextureFromSurface(lapiz, s);
            SDL_DestroySurface(s);
        }
        if (cartel != NULL) {
            SDL_FRect donde = { 320 - cartel->w / 2.0f, 190, cartel->w, cartel->h };
            SDL_RenderTexture(lapiz, cartel, NULL, &donde);
        }
        if (terminada) {
            SDL_RenderDebugText(lapiz, 236, 236, "FIN - R: OTRA VEZ");
            if (nuevo) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                SDL_RenderDebugText(lapiz, 272, 256, "NUEVO RECORD");
            }
        }
        SDL_RenderPresent(lapiz);
        SDL_Delay(16);
    }

    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);
    MIX_DestroyAudio(musica);
    MIX_DestroyAudio(sonFuga);
    SDL_DestroyTexture(cartel);
    MIX_DestroyAudio(sonFicha);
    MIX_DestroyMixer(mezcla);
    MIX_Quit();
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */
    SDL_DestroyTexture(imgFicha);
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
```

#### Al superarla
«¡La Fuga se quedó con hambre!», en naranja, en el medio de la pantalla. La nube violeta se encoge, se encoge, y
del fondo de la caja de herramientas cae, con un tintineo, un **Destornillador de Cristal**: el del Vidriero, que
la Fuga se había tragado hacía años.

{mentor} lo levanta a la luz. —Con esto armaba sus máquinas —dice. Después mira el último cajón, el único
cerrado, con la etiqueta «la red». Tiene un candado con **dos cerraduras**. —Este no se abre solo —dice—. Hacen
falta dos.

#### Imagen
- Un destornillador de cristal transparente con mango de vitral de colores, cayendo con brillitos dentro de un cajón de madera.
- Un cajoncito de madera cerrado con un candado antiguo de dos cerraduras, en un gran cajón de herramientas.
- Arcadia levanta el destornillador a la luz, emocionada; Kira mira el candado; Gheco espía por una de las cerraduras.
