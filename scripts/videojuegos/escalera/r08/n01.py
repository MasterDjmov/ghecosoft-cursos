PLANTILLA = r'''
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
            //@ n3: acá: con el espacio salta, pero solo si está parada en el piso
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                vy = -SALTO;
            }
            //@ end
            //@ n4: acá: si suelta el espacio mientras sube, el salto se corta
            if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                vy = vy * 0.4f;
            }
            //@ end
        }

        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        //@ n2: acá: las flechas, mientras están apretadas, la hacen caminar
        const bool *teclas = SDL_GetKeyboardState(NULL);
        float vx = 0;
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }
        latita.x += vx * dt;
        //@ end

        //@ n1: acá: la gravedad: la velocidad crece hacia abajo y Latita se mueve con ella
        vy += GRAVEDAD * dt;
        latita.y += vy * dt;
        //@ end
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
'''

NODO = dict(
    codigo='R08-N01', titulo='La gravedad y el salto', criatura='fantasma_fotograma', padre='R07-N06',
    lugar='La Montaña Rusa',
    temas='juegos.fisica', usa='juegos.entrada, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    El octavo pedazo de mapa lleva al rincón más alto de Ciudad Arcadia: una montaña rusa de madera que sube hasta las
    nubes, con los rieles pintados de rojo y banderitas en cada curva. Al pie hay una máquina con un solo botón grande,
    redondo, que dice «saltar» con un dibujito. En la pantalla, un robotito de lata, chiquito y con una antena, flota en
    el aire sin caerse. —Es **Latita** —dice {mentor}—, la aprendiz del Robot Maestro, que cuida la montaña. En este juego
    se corre y se salta. Pero mirá: Latita no se cae nunca. El **Fantasma del Fotograma** le robó la gravedad.
    ''',
    objetivos='''
    Hacer que Latita **caiga** con gravedad hasta el piso, que **camine** con las flechas mantenidas, que **salte** con
    el espacio (solo si está parada) y que el salto sea **más corto** si se suelta el espacio antes.
    ''',
    antes='''
    Toda la escalera hasta acá. De R06: las flechas mantenidas con `SDL_GetKeyboardState` (N01). De R01: el delta time
    (N04).
    ''',
    explicacion='''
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
    ''',
    para_que='''
    Velocidad que cambia con una aceleración: así se mueven las cosas que caen, las pelotas que rebotan, los autos que
    frenan. Con estas dos líneas se arma la física de casi todos los juegos de plataformas.
    ''',
    errores='''
    **Saltar en el aire.** Sin `&& enSuelo`, cada espacio la empuja de nuevo para arriba y vuela.

    **El signo al revés.** En la pantalla la `y` crece hacia abajo: para subir, la velocidad es **negativa**.

    **Fantasma del Fotograma: la gravedad sin `dt`.** En una compu rápida cae como una piedra; en una lenta, como una
    pluma.

    **Olvidarse de `vy = 0` en el piso.** La velocidad sigue creciendo aunque esté parada, y al caminar fuera del piso
    cae de golpe, rapidísimo.
    ''',
    misiones=[
        dict(titulo='Que se caiga',
             carta='Gravedad | vy += GRAVEDAD * dt · latita.y += vy * dt',
             escena='''
             Latita flota en el medio del cielo de la pantalla, quieta, con cara de no entender. —Primero lo primero —dice
             {mentor}—: devolverle la gravedad.
             ''',
             gheco='''
             La gravedad cambia la **velocidad**, y la velocidad cambia la **posición**. Las dos con `dt`:
             ```c
             vy += GRAVEDAD * dt;      /* cada segundo cae 1500 píxeles por segundo más rápido */
             latita.y += vy * dt;      /* se mueve con la velocidad de ahora */
             ```
             El piso ya está: si los pies pasan la línea, la acomoda arriba y la frena. El robot va a esperar un segundo.
             ''',
             desafio='Hacé que Latita caiga con gravedad hasta el piso.',
             pasos=['Buscá el comentario `/* acá: la gravedad: la velocidad crece hacia abajo y Latita se mueve con ella */`.',
                    'Debajo, escribí las dos líneas de la sugerencia.',
                    'Tocá **Jugar**: Latita tiene que caer cada vez más rápido y quedarse en el piso. Después, **Comprobar**.'],
             eventos='cuadros 60', estado='pixel 76 400',
             superarla='''
             Latita cae, primero despacito y después cada vez más rápido, y aterriza en el piso de madera con un «clonc» de
             lata. Se sacude la antena. En la pantalla, el Fantasma del Fotograma se esconde detrás de una nube.
             ''',
             imagen=['La pantalla de la máquina con un robotito de lata turquesa recién aterrizado sobre un piso de madera, bajo un cielo violeta de atardecer.',
                     'Una montaña rusa de madera altísima con rieles rojos y banderitas detrás de la máquina; Kira mira la pantalla.',
                     'Arcadia aprieta el botón grande y redondo de la máquina; Gheco, en su hombro, se tapa los ojos.']),
        dict(titulo='Caminar',
             carta='Flechas mantenidas | vx = 0 · izquierda: vx = -VELOCIDAD · derecha: vx = VELOCIDAD · latita.x += vx * dt',
             escena='''
             Latita está en el piso, pero no camina. —Como el biplano —dice {mentor}—: mientras la flecha está apretada,
             se mueve.
             ''',
             gheco='''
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
             ''',
             desafio='Hacé que Latita camine con las flechas izquierda y derecha mantenidas.',
             pasos=['Buscá `/* acá: las flechas, mientras están apretadas, la hacen caminar */`.',
                    'Debajo, escribí las líneas de la sugerencia.',
                    'Tocá **Jugar**, hacé clic en el juego y caminá. Después, **Comprobar**.'],
             eventos='apretar Derecha\ncuadros 60\nsoltar Derecha\ncuadros 2', estado='pixel 276 400',
             superarla='''
             Latita camina por el piso de madera con pasitos cortos, de acá para allá. Kira la hace ir y volver tres veces,
             y Latita la saluda con la antena.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata caminando por el piso de madera, con rayitas de movimiento.',
                     'Kira aprieta las flechas, contenta; Arcadia le muestra el camino con el dedo.',
                     'Gheco camina en el borde de la máquina imitando los pasitos de Latita.']),
        dict(titulo='Saltar',
             carta='Salto | en el KEY_DOWN del espacio, si enSuelo: vy = -SALTO',
             escena='''
             El botón grande dice «saltar», y Kira lo aprieta. Nada. —El salto es lo más lindo de este juego —dice {mentor}—:
             no se mueve a Latita, se la tira para arriba y la gravedad hace el resto.
             ''',
             gheco='''
             Saltar es darle una velocidad hacia **arriba** (negativa). Va en los eventos, porque es una vez por apretada:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_SPACE && enSuelo) {
                 vy = -SALTO;
             }
             ```
             `&& enSuelo`: solo si está parada en el piso. La gravedad la frena, la hace bajar y el piso la para. El robot
             va a apretar el espacio y mirar enseguida.
             ''',
             desafio='Hacé que Latita salte con el espacio, solo si está parada en el piso.',
             pasos=['Buscá `/* acá: con el espacio salta, pero solo si está parada en el piso */` (en el `while` de los eventos).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y saltá. Probá apretar el espacio en el aire: no tiene que saltar de nuevo. Después, **Comprobar**.'],
             eventos='cuadros 60\ntecla Espacio\ncuadros 15', estado='pixel 76 300',
             superarla='''
             Latita salta, sube cada vez más despacio, se queda un instante arriba de todo y baja. ¡Clonc! Kira salta otra
             vez, y otra. Gheco salta al mismo tiempo en la palma de Arcadia.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata en el aire, arriba de todo de su salto, con una curva punteada que marca el camino.',
                     'Kira aprieta el botón grande y redondo de saltar; Arcadia sonríe.',
                     'Gheco salta en la palma de Arcadia al mismo tiempo que Latita.']),
        dict(titulo='El salto corto',
             carta='Salto variable | en el KEY_UP del espacio, si vy < 0: vy = vy * 0.4',
             escena='''
             —En los buenos juegos de plataformas —dice {mentor}—, el jugador elige cuánto salta: un toquecito, un saltito;
             apretado, un salto largo.
             ''',
             gheco='''
             Cuando se **suelta** el espacio llega otro evento: `SDL_EVENT_KEY_UP`. Si Latita todavía está subiendo
             (`vy < 0`), le achicamos la velocidad:
             ```c
             if (evento.type == SDL_EVENT_KEY_UP && evento.key.key == SDLK_SPACE && vy < 0) {
                 vy = vy * 0.4f;     /* le queda menos de la mitad del envión */
             }
             ```
             Si ya estaba bajando, no pasa nada. El robot va a apretar el espacio un ratito y soltarlo.
             ''',
             desafio='Hacé que el salto se corte si se suelta el espacio mientras Latita sube.',
             pasos=['Buscá `/* acá: si suelta el espacio mientras sube, el salto se corta */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y probá un toquecito y un salto largo. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Espacio\ncuadros 6\nsoltar Espacio\ncuadros 14', estado='pixel 76 345',
             superarla='''
             Un toquecito: un saltito. Apretado: un salto altísimo. Kira hace saltitos de alegría al mismo tiempo que
             Latita. En la pantalla, el Fantasma del Fotograma no tiene dónde esconderse: ahora todo cae como tiene que
             caer.
             ''',
             imagen=['La pantalla de la máquina con dos curvas de salto del robotito de lata: una bajita y una alta.',
                     'Una criatura de humo con forma de rollo de película se va flotando, enojada, lejos de la máquina.',
                     'Kira hace saltitos de alegría; Arcadia aplaude; Gheco salta en el hombro de Kira.']),
    ],
)
