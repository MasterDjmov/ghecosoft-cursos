import motor
import n01

PLANTILLA = motor.crecer(motor.full(n01.PLANTILLA), [
    ('''
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */''', '''
#include <SDL3_image/SDL_image.h>   /* SDL3_image: cargar PNG, JPG y más */
#include <SDL3_ttf/SDL_ttf.h>       /* SDL3_ttf: letras de verdad, con tildes y ñ */'''),
    ('''
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }
''', '''
    if (imgFicha == NULL || imgLatita == NULL) {
        SDL_Log("No se pudo cargar una imagen: %s", SDL_GetError());
    }

    TTF_Init();
    TTF_Font *grande = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 26);   /* la fuente y su tamaño */
    TTF_Font *chica = TTF_OpenFont("assets/fonts/DejaVuSans.ttf", 18);
    //@ n1: acá: armar el título con letras de verdad: texto → superficie → textura
    SDL_Color amarillo = { 255, 220, 0, 255 };
    SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
    SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
    SDL_DestroySurface(sup);
    //@ else
    SDL_Texture *titulo = NULL;
    //@ end
    float quedan = 20;              /* los segundos que le quedan a la partida */
    int mostrado = -1;              /* el número que tiene dibujado la textura del reloj */
    SDL_Texture *reloj = NULL;
'''),
    ('''
        tiempo += dt;
''', '''
        tiempo += dt;
        quedan = SDL_max(quedan - dt, 0);
        //@ n3: acá: rehacer la textura del reloj, pero solo cuando cambia el número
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
        //@ end
'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);''', '''
        if (titulo != NULL) {
            //@ n2: acá: centrar el título con su ancho: titulo->w
            SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
            //@ else
            SDL_FRect donde = { 20, 50, titulo->w, titulo->h };
            //@ end
            //@ n4: acá: la sombra: el mismo título en negro, corrido 3 píxeles, dibujado antes
            SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
            SDL_SetTextureColorMod(titulo, 0, 0, 0);
            SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
            SDL_SetTextureColorMod(titulo, 255, 255, 255);
            //@ end
            SDL_RenderTexture(lapiz, titulo, NULL, &donde);
        }
        if (reloj != NULL) {
            SDL_FRect donde = { 500, 14, reloj->w, reloj->h };
            SDL_RenderTexture(lapiz, reloj, NULL, &donde);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", puntos);'''),
    ('''
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */''', '''
    SDL_DestroyTexture(reloj);
    SDL_DestroyTexture(titulo);
    TTF_CloseFont(chica);
    TTF_CloseFont(grande);
    TTF_Quit();
    SDL_DestroyTexture(imgLatita);   /* lo que se carga, se libera */'''),
])

NODO = dict(
    codigo='R09-N02', titulo='Letras de verdad: SDL3_ttf', criatura='fuga_texturas', padre='R09-N01',
    lugar='El Banco de Pruebas',
    temas='juegos.sprites', usa='prog.cadenas, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    Kira quiere ponerle un título al juego: «¡Atrapá las fichas de la Montaña!». Con las letras de 8 × 8 de siempre sale
    «ATRAPA LAS FICHAS DE LA MONTA A», sin tilde, sin signo y con un agujero donde iba la eñe. {mentor} abre el cajón de
    «letras»: adentro hay un archivo de fuente, `DejaVuSans.ttf`, y una lupa. —Las letras de la computadora son dibujos
    —dice—. Esta biblioteca los dibuja de cualquier tamaño, con todas las letras del castellano.
    ''',
    objetivos='''
    Usar **SDL3_ttf** para escribir con una **fuente de verdad** (tildes, ñ, signos), pasar el texto a una **textura**,
    **centrarlo** con su ancho, mostrar un **reloj** que se rehace solo cuando cambia y darle **sombra** al título.
    ''',
    antes='''
    El nodo anterior. De R01: `SDL_RenderDebugText` y sus letras de 8 × 8 (N07).
    ''',
    explicacion='''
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
    ''',
    para_que='''
    Menús, diálogos, puntajes y carteles con las letras del castellano: casi todos los juegos escriben algo. Y la regla de
    armar las texturas una vez (o solo cuando cambian) vale para cualquier cosa que se dibuja muchas veces.
    ''',
    errores='''
    **Armar el texto en cada cuadro.** El juego se pone lento y la memoria crece sin parar.

    **Rehacer sin liberar la vieja.** Si cambia y no se llama a `SDL_DestroyTexture` antes, la vieja queda perdida.

    **Olvidarse de liberar la superficie.** Después de `SDL_CreateTextureFromSurface`, la superficie ya no hace falta:
    `SDL_DestroySurface`.

    **Fuga de Texturas: no cerrar la fuente.** `TTF_CloseFont` y `TTF_Quit` al final.
    ''',
    misiones=[
        dict(titulo='El título con eñe',
             carta='Texto | TTF_RenderText_Blended(fuente, texto, 0, color) → superficie · SDL_CreateTextureFromSurface → textura · SDL_DestroySurface',
             escena='''
             {mentor} pone la fuente arriba de la mesa. —Tres pasos: el texto se dibuja en una superficie, la superficie
             pasa a ser textura y la superficie se tira.
             ''',
             gheco='''
             La fuente ya está abierta en `grande` (26 puntos). Antes del bucle:
             ```c
             SDL_Color amarillo = { 255, 220, 0, 255 };
             SDL_Surface *sup = TTF_RenderText_Blended(grande, "¡Atrapá las fichas de la Montaña!", 0, amarillo);
             SDL_Texture *titulo = SDL_CreateTextureFromSurface(lapiz, sup);
             SDL_DestroySurface(sup);
             ```
             Reemplaza a `SDL_Texture *titulo = NULL;`. El dibujo del título ya está (si `titulo` no es `NULL`). El robot va
             a mirar la pantalla.
             ''',
             desafio='Armá la textura del título con SDL3_ttf, con su tilde, su eñe y sus signos.',
             pasos=['Buscá `/* acá: armar el título con letras de verdad: texto → superficie → textura */` y borrá `SDL_Texture *titulo = NULL;` de abajo.',
                    'En su lugar, escribí las cuatro líneas de la sugerencia.',
                    'Tocá **Jugar**: arriba tiene que verse el título con la á, la ñ y los signos. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #ffdc00',
             superarla='''
             Arriba de la pantalla aparece «¡Atrapá las fichas de la Montaña!», en amarillo, con su tilde, su eñe y sus dos
             signos. Kira la lee en voz alta dos veces, solo por la eñe.
             ''',
             imagen=['La pantalla de la máquina con un título amarillo grande arriba, hecho de letras de verdad, sobre el juego de las fichas (sin texto legible).',
                     'Arcadia sostiene una lupa sobre una letra gigante de madera con forma de eñe; Kira mira, contenta.',
                     'Gheco se sienta arriba de la letra eñe de madera como en un tobogán.']),
        dict(titulo='En el medio',
             carta='Centrar | x = 320 - titulo->w / 2',
             escena='''
             El título quedó pegado a la izquierda. —Ahora la textura sabe cuánto mide —dice {mentor}—. Ya no hace falta
             contar letras.
             ''',
             gheco='''
             Con las letras de 8 × 8 se centraba contando letras. Una textura sabe su ancho: `titulo->w`. Para que el medio
             del título quede en el medio de la ventana (320):
             ```c
             SDL_FRect donde = { 320 - titulo->w / 2.0f, 50, titulo->w, titulo->h };
             ```
             Reemplaza al renglón de `donde` que empieza en 20. El robot va a mirar.
             ''',
             desafio='Centrá el título usando su ancho.',
             pasos=['Buscá `/* acá: centrar el título con su ancho: titulo->w */` y borrá el renglón de `donde` de abajo.',
                    'En su lugar, escribí el de la sugerencia.',
                    'Tocá **Jugar**: el título tiene que quedar en el medio. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #ffdc00',
             superarla='''
             El título queda justo en el medio, prolijo. Kira cambia el texto por uno más corto y sigue en el medio, sin
             tocar nada más.
             ''',
             imagen=['La pantalla de la máquina con el título amarillo centrado arriba, con una regla que marca el medio.',
                     'Kira mide la pantalla con una cinta métrica; Arcadia asiente.',
                     'Gheco hace equilibrio en el medio exacto de una regla.']),
        dict(titulo='El reloj',
             carta='Rehacer solo si cambia | si (int)SDL_ceilf(quedan) != mostrado: liberar la vieja, armar «Quedan %d s», mostrado = el nuevo',
             criatura='fuga_texturas',
             escena='''
             El juego tiene un reloj de 20 segundos, pero no se ve. Kira propone armar el texto en cada cuadro. Del fondo
             del cajón, la Fuga de Texturas asoma, contenta. —Ni se te ocurra —dice {mentor}—: solo cuando cambia el número.
             ''',
             gheco='''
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
             ''',
             desafio='Mostrá el reloj con SDL3_ttf, rehaciendo su textura solo cuando cambia el número.',
             pasos=['Buscá `/* acá: rehacer la textura del reloj, pero solo cuando cambia el número */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: arriba a la derecha, el reloj tiene que bajar de a un segundo. Después, **Comprobar**.'],
             eventos='cuadros 720', estado='buscar #96dcff',
             superarla='''
             Arriba a la derecha, «Quedan 20 s», «Quedan 19 s»… Una textura nueva por segundo, y la vieja a la basura. La
             Fuga de Texturas espera y espera, y no le cae ni una miga.
             ''',
             imagen=['La pantalla de la máquina con un reloj celeste arriba a la derecha y un relojito de arena al lado (sin números legibles).',
                     'Una criatura de humo oscuro con forma de gotas espera con un tenedor y una servilleta, sin nada para comer.',
                     'Kira tira un papelito a un tacho; Arcadia aplaude; Gheco barre con una escobita.']),
        dict(titulo='La sombra',
             carta='Teñir | SDL_SetTextureColorMod(titulo, 0, 0, 0) · dibujar corrido 3 px · SDL_SetTextureColorMod(titulo, 255, 255, 255)',
             escena='''
             —Le falta algo —dice Kira, mirando el título—. Que se despegue del fondo. —Una sombra —dice {mentor}—. Y no hace
             falta otra textura.
             ''',
             gheco='''
             `SDL_SetTextureColorMod` tiñe la textura al dibujarla. En negro, corrida 3 píxeles y **antes** del título:
             ```c
             SDL_FRect sombra = { donde.x + 3, donde.y + 3, donde.w, donde.h };
             SDL_SetTextureColorMod(titulo, 0, 0, 0);          /* negra */
             SDL_RenderTexture(lapiz, titulo, NULL, &sombra);
             SDL_SetTextureColorMod(titulo, 255, 255, 255);    /* vuelve a sus colores */
             ```
             Después se dibuja el título de siempre, encima. El robot va a mirar.
             ''',
             desafio='Dibujá la sombra del título: la misma textura en negro, corrida 3 píxeles, antes del título.',
             pasos=['Buscá `/* acá: la sombra: el mismo título en negro, corrido 3 píxeles, dibujado antes */`.',
                    'Debajo, escribí las cuatro líneas de la sugerencia.',
                    'Tocá **Jugar**: el título tiene que tener sombra. Después, **Comprobar**.'],
             eventos='cuadros 3', estado='buscar #000000',
             superarla='''
             El título se despega del cielo violeta como si flotara. Kira se aleja de la pantalla para mirarlo de lejos, y
             sonríe. —Ahora sí parece de una máquina de verdad.
             ''',
             imagen=['La pantalla de la máquina con el título amarillo con sombra negra, que parece flotar sobre el cielo violeta.',
                     'Kira mira la pantalla de lejos con los brazos cruzados, satisfecha; Arcadia le pone la mano en el hombro.',
                     'Gheco proyecta su sombra con una linterna de juguete en la pared.']),
    ],
)
