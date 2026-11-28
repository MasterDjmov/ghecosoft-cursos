PLANTILLA = r'''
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
            //@ n1: acá: dibujar cada ficha con su imagen
            SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
            //@ else
            SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);
            SDL_RenderFillRect(lapiz, &caja);
            //@ end
        }

        //@ n2: acá: recortar de la hoja solo el primer cuadro (32 × 40)
        SDL_FRect cuadro = { 0, 0, 32, 40 };
        //@ else
        SDL_FRect cuadro = { 0, 0, 128, 40 };    /* por ahora, la hoja entera */
        //@ end
        //@ n3: acá: si camina, el cuadro cambia 8 veces por segundo entre los tres pasos
        if (camina) {
            cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
        }
        //@ end
        //@ n4: acá: dibujarla dada vuelta si mira a la izquierda
        SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
        SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);
        //@ else
        SDL_RenderTexture(lapiz, imgLatita, &cuadro, &latita);
        //@ end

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
'''

INSTALAR = '''
#### En tu compu
- **Linux:** `sudo apt install libsdl3-image-dev` (Ubuntu 25.10 o más nuevo) y compilá sumando la biblioteca:
  `gcc -Wall -Wextra -std=c11 main.c -o juego $(pkg-config --cflags --libs sdl3 sdl3-image)`.
- **Windows:** en la terminal **UCRT64** de MSYS2, `pacman -S mingw-w64-ucrt-x86_64-sdl3-image` y compilá igual, con
  `-o juego.exe`.
- La carpeta `assets/images/` tiene que estar al lado del juego: el nombre del archivo es relativo a donde se abre.
'''

NODO = dict(
    codigo='R09-N01', titulo='Imágenes de verdad: SDL3_image', criatura='fuga_texturas', padre='R08-N07',
    lugar='El Banco de Pruebas',
    temas='juegos.sprites', usa='juegos.entrada, juegos.colisiones, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    Después de la Montaña Rusa, {mentor} lleva a Kira de vuelta al Banco de Pruebas y saca de abajo de una mesa un
    cajón de madera lleno de cajoncitos, cada uno con una etiqueta escrita a mano: «imágenes», «letras», «música»,
    «archivos», «dos cosas a la vez», «la red». —La caja de herramientas del Vidriero —dice—. Hasta ahora dibujamos
    todo con cuadraditos. El Castillo no se abre con cuadraditos: el Vidriero hacía las cosas de verdad. Abre el primer
    cajón y adentro hay una hoja con cuatro dibujitos de Latita, uno al lado del otro. En el fondo del cajón, algo
    oscuro se relame: la **Fuga de Texturas** vive donde hay imágenes que nadie libera.
    ''',
    objetivos='''
    Usar **SDL3_image** para cargar imágenes PNG como **texturas**, dibujarlas, **recortar** un cuadro de una hoja de
    sprites, **animar** a Latita cambiando de cuadro y **darla vuelta** cuando camina para el otro lado.
    ''',
    antes='''
    Toda la escalera hasta acá. De R01: las texturas y los sprites (N08) y los cuadraditos que son a la vez la caja y el
    dibujo.
    ''',
    explicacion='''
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
    ''' + INSTALAR,
    para_que='''
    Todos los juegos con dibujos usan imágenes cargadas de archivos, y casi todos guardan las animaciones en hojas de
    sprites. Con esto, cualquier máquina de la escalera puede tener los dibujos que quieras.
    ''',
    errores='''
    **Cargar la imagen adentro del bucle.** Se lee el archivo 60 veces por segundo, el juego se traba y la memoria crece:
    es la Fuga de Texturas.

    **El nombre del archivo mal escrito.** `IMG_LoadTexture` devuelve `NULL` y no se dibuja nada: mirá el mensaje de
    `SDL_GetError()`.

    **Usar la hoja entera.** Con `NULL` como origen, los cuatro cuadros se aprietan en la caja de Latita.

    **Fuga de Texturas: no liberar.** Lo que se carga con `IMG_LoadTexture` se libera con `SDL_DestroyTexture` al
    terminar.
    ''',
    misiones=[
        dict(titulo='La ficha de verdad',
             carta='Textura | SDL_RenderTexture(lapiz, imgFicha, NULL, &caja): la imagen entera, en la caja',
             escena='''
             En la pantalla caen fichas, pero son cuadraditos amarillos. {mentor} abre el cajón de «imágenes»: adentro hay
             una ficha dibujada, redonda, con su brillo. —Ya está cargada —dice—. Falta pintarla.
             ''',
             gheco='''
             La imagen ya está cargada en `imgFicha` (con `IMG_LoadTexture`, antes del bucle). Para dibujarla, en lugar del
             color y el cuadrado:
             ```c
             SDL_RenderTexture(lapiz, imgFicha, NULL, &caja);
             ```
             `NULL`: la imagen entera. `&caja`: dónde va en la pantalla (la misma caja de siempre, de 20 × 20). El robot va
             a esperar que caigan.
             ''',
             desafio='Dibujá cada ficha con su imagen en lugar del cuadrado amarillo.',
             pasos=['Buscá el comentario `/* acá: dibujar cada ficha con su imagen */` y borrá las dos líneas del cuadrado de abajo.',
                    'En su lugar, escribí el `SDL_RenderTexture` de la sugerencia.',
                    'Tocá **Jugar**: tienen que caer fichas redondas. Después, **Comprobar**.'],
             eventos='cuadros 150', estado='buscar #fff0a0',
             superarla='''
             Las fichas caen redondas y doradas, con una crucecita que brilla. Kira atrapa una al vuelo, de verdad, con la
             mano: es del tamaño de una moneda y pesa como una pluma.
             ''',
             imagen=['La pantalla de una máquina de juegos con fichas doradas redondas cayendo sobre un piso de madera, bajo un cielo violeta.',
                     'Arcadia abre un cajoncito de un gran cajón de madera lleno de cajoncitos con etiquetas sin letras, en un taller con luces de neón.',
                     'Kira atrapa una ficha dorada al vuelo; Gheco, en su hombro, aplaude.']),
        dict(titulo='Un cuadro de la hoja',
             carta='Recortar | origen = { 32 * cuadro, 0, 32, 40 }: un solo dibujo de la hoja',
             escena='''
             Latita aparece en la pantalla… aplastada: cuatro Latitas finitas, apretadas una al lado de la otra. —Es la hoja
             entera —se ríe {mentor}—. Tenés que recortar una.
             ''',
             gheco='''
             El **origen** dice qué pedazo de la imagen usar. La hoja mide 128 × 40 y tiene cuatro cuadros de 32 × 40. El
             primero empieza en la `x` 0:
             ```c
             SDL_FRect cuadro = { 0, 0, 32, 40 };
             ```
             Reemplaza al cuadro de 128 de ancho (la hoja entera). El robot va a mirar a Latita.
             ''',
             desafio='Recortá de la hoja solo el primer cuadro de Latita (32 × 40).',
             pasos=['Buscá `/* acá: recortar de la hoja solo el primer cuadro (32 × 40) */` y borrá el renglón del cuadro de abajo.',
                    'En su lugar, escribí el de la sugerencia.',
                    'Tocá **Jugar**: tiene que verse una sola Latita, entera. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='pixel 323 409',
             superarla='''
             Ahí está Latita, entera, con su antena y su ojito blanco, parada en el piso de madera. Mira a Kira y la saluda
             con la antena.
             ''',
             imagen=['Una hoja de dibujos con cuatro poses de un robotito de lata turquesa con antena, una al lado de la otra, sobre una mesa de taller.',
                     'Kira recorta una de las poses con una tijera de juguete; Arcadia sostiene la hoja.',
                     'Gheco sostiene el pedacito recortado como un trofeo.']),
        dict(titulo='Que camine',
             carta='Animación | si camina: cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3) · si no: el cuadro 0',
             escena='''
             Latita se desliza por el piso como si tuviera rueditas, sin mover las patas. —Tiene tres dibujos para caminar
             —dice {mentor}—. Pasalos rápido, uno detrás de otro.
             ''',
             gheco='''
             `tiempo` cuenta los segundos. `(int)(tiempo * 8)` sube 8 veces por segundo; `% 3` lo deja en 0, 1 o 2, y con el
             `+ 1` elige los cuadros 1, 2 y 3 (el 0 es el de quieta):
             ```c
             if (camina) {
                 cuadro.x = 32 * (1 + (int)(tiempo * 8) % 3);
             }
             ```
             Si no camina, `cuadro.x` queda en 0. El robot va a mantener la flecha derecha.
             ''',
             desafio='Hacé que, mientras camina, el cuadro de Latita cambie 8 veces por segundo entre los tres pasos.',
             pasos=['Buscá `/* acá: si camina, el cuadro cambia 8 veces por segundo entre los tres pasos */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y caminá: tiene que mover las patas. Después, **Comprobar**.'],
             eventos='apretar Derecha\ncuadros 10', estado='buscar #5a5a6e',
             superarla='''
             Latita camina de verdad: tap, tap, tap, moviendo las patitas. Kira la hace ir y venir solo para mirarla
             caminar. —Es como un dibujo animado —dice.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata caminando, con tres siluetas suyas que muestran los pasos.',
                     'Kira sonríe embobada; Arcadia mueve los dedos como si fueran patitas.',
                     'Gheco camina en el borde de la máquina al mismo ritmo.']),
        dict(titulo='Para el otro lado',
             carta='Espejo | SDL_RenderTextureRotated(lapiz, img, &cuadro, &latita, 0, NULL, mira < 0 ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE)',
             criatura='fuga_texturas',
             escena='''
             Latita camina para la izquierda… mirando para la derecha, como un cangrejo. —No hace falta otro dibujo —dice
             {mentor}—: se la da vuelta como en un espejo.
             ''',
             gheco='''
             `SDL_RenderTextureRotated` es como `SDL_RenderTexture`, con tres cosas más: el ángulo (0: sin girar), el centro
             del giro (`NULL`: el medio) y si se espeja:
             ```c
             SDL_FlipMode vuelta = (mira < 0) ? SDL_FLIP_HORIZONTAL : SDL_FLIP_NONE;
             SDL_RenderTextureRotated(lapiz, imgLatita, &cuadro, &latita, 0, NULL, vuelta);
             ```
             Reemplaza al `SDL_RenderTexture` de Latita. El robot va a caminar a la izquierda.
             ''',
             desafio='Dibujá a Latita espejada cuando mira a la izquierda.',
             pasos=['Buscá `/* acá: dibujarla dada vuelta si mira a la izquierda */` y borrá el `SDL_RenderTexture` de abajo.',
                    'En su lugar, escribí las dos líneas de la sugerencia.',
                    'Tocá **Jugar** y caminá para los dos lados. Después, **Comprobar**.'],
             eventos='apretar Izquierda\ncuadros 10', estado='buscar #ffffff',
             superarla='''
             Latita da media vuelta y mira para donde camina, con el ojito del lado de adelante. En el fondo del cajón, la
             Fuga de Texturas busca algo para comer… pero todo lo que se cargó tiene su `SDL_DestroyTexture` al final, y se
             queda con hambre.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata caminando hacia la izquierda, espejado, con el ojo adelante.',
                     'Una criatura de humo oscuro con forma de gotas, con cara de hambre, asoma vacía del fondo de un cajoncito.',
                     'Kira hace un gesto de espejo con las dos manos; Arcadia se ríe; Gheco se mira en un espejito de juguete.']),
    ],
)
