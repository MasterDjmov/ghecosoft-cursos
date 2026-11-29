PLANTILLA = r'''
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
    //@ n2: acá: restarle la cámara, para que se vea dónde está la cámara
    r.x -= camX;
    r.y -= camY;
    //@ end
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
        //@ n1: acá: que en diagonal no vaya más rápido: dividir por el largo
        float largo = SDL_sqrtf(dx * dx + dy * dy);
        if (largo > 0) {
            dx /= largo;
            dy /= largo;
        }
        //@ end
        kira.x += dx * 220 * dt;
        kira.y += dy * 220 * dt;
        kira.x = SDL_clamp(kira.x, 0, MUNDO_ANCHO - kira.w);
        kira.y = SDL_clamp(kira.y, 0, MUNDO_ALTO - kira.h);

        /* La cámara sigue a Kira: la deja en el medio de la pantalla */
        camX = kira.x + kira.w / 2 - ANCHO / 2;
        camY = kira.y + kira.h / 2 - ALTO / 2;
        //@ n3: acá: que la cámara no se salga del castillo
        camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
        camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);
        //@ end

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

        //@ n4: acá: el mapa chiquito del castillo, arriba a la derecha (a un décimo del tamaño)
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
        //@ end
        SDL_RenderPresent(lapiz);
    }

    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
'''

NODO = dict(
    codigo='R11-N01', titulo='Un castillo más grande que la pantalla', criatura='glitch', padre='R10-N05',
    lugar='El Castillo del Vidriero',
    temas='juegos.camara', usa='juegos.entrada, juegos.bucle, prog.funciones',
    plantilla=PLANTILLA,
    cronica=r'''
    Con el Cable de las Dos Puntas al hombro, Kira, {mentor} y Gheco cruzan la ciudad hasta el centro. El **Castillo del
    Vidriero** es de vidrio de colores, altísimo, y por dentro es más grande que por fuera: salones y pasillos de vidrio
    que siguen y siguen. En el fondo, una puerta redonda, apagada, con diez huecos vacíos en el vitral.

    —Es su último juego —dice {mentor}, en voz baja—. Lo llamaba **El Guardián de las Gemas**. Las diez gemas son las
    piezas que le faltan a esa puerta. Él quería que alguien las juntara.

    Kira da un paso y la pantalla de la entrada se queda quieta: ella camina, pero no se ve adónde. Un **Glitch** salta
    en la esquina, divertido: en diagonal, Kira va más rápido que derecho.
    ''',
    objetivos=r'''
    Moverse en ocho direcciones a la misma velocidad, mostrar un mundo **más grande que la pantalla** con una **cámara**
    que sigue a Kira y no se sale del castillo, y dibujar un **mapa chiquito** con lo que se ve.
    ''',
    antes=r'''
    De R08: la cámara de la Montaña Rusa (N03), que seguía solo de costado. De R07: el mapa del laberinto. De R01: el
    teclado (N02) y el `dt` (N04).
    ''',
    explicacion=r'''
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
    ''',
    para_que=r'''
    Casi todos los juegos de aventura, de rol y de estrategia tienen un mundo más grande que la pantalla, una cámara que
    sigue al personaje y un mapa chiquito en un rincón.
    ''',
    errores=r'''
    **Glitch: ir más rápido en diagonal.** Sin normalizar, en diagonal se avanza 1,41 veces más. Los jugadores lo
    descubren enseguida y van siempre en diagonal.

    **Dibujar con las coordenadas del castillo.** Si no se resta la cámara, Kira se va de la pantalla y nada sigue a
    nadie.

    **Una cámara que se sale.** Sin recortarla, cerca de un borde se ve el vacío de afuera del castillo.

    **Dividir por cero.** Si no se aprieta nada, el largo es 0: por eso se normaliza solo si es mayor que 0.
    ''',
    misiones=[
        dict(titulo='Igual de rápido para todos lados',
             carta='Normalizar | largo = SDL_sqrtf(dx * dx + dy * dy) · si largo > 0: dx /= largo, dy /= largo',
             criatura='glitch',
             escena=r'''
             Kira camina derecho y después en diagonal: en diagonal llega antes. El Glitch se ríe en la esquina. —Una
             diagonal es más larga que un lado —dice {mentor}—. Hay que achicar la dirección para que mida uno.
             ''',
             gheco=r'''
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
             ''',
             desafio='Hacé que Kira vaya igual de rápido en diagonal que derecho, dividiendo la dirección por su largo.',
             pasos=['Buscá `/* acá: que en diagonal no vaya más rápido: dividir por el largo */`.',
                    'Debajo, escribí el largo y el `if` de la sugerencia.',
                    'Tocá **Jugar** y caminá en diagonal (A y W juntas). Después, **Comprobar**.'],
             eventos='cuadros 10\napretar A\napretar W\ncuadros 60\nsoltar A\nsoltar W', estado='buscar #ff8c3c',
             superarla=r'''
             Derecho o en diagonal, Kira llega igual. El Glitch prueba correr en diagonal para ganarle y llega último.
             ''',
             imagen=['Un salón enorme de vidrio de colores por dentro, con pasillos que siguen y una puerta redonda apagada al fondo.',
                     'Kira camina en diagonal por el piso de baldosas de vidrio, segura.',
                     'Un bicho pixelado y chispeante llega último a una esquina, cansado.']),
        dict(titulo='La cámara',
             carta='Cámara | aPantalla: r.x -= camX, r.y -= camY · todo se dibuja con aPantalla',
             escena=r'''
             Kira camina hacia la derecha y se va de la pantalla: el castillo es más grande que lo que se ve. —Que la
             pantalla la siga —dice {mentor}—. Como una cámara que camina con ella.
             ''',
             gheco=r'''
             La cámara ya sigue a Kira (`camX` y `camY` la ponen en el medio). Falta usarla al dibujar: en `aPantalla`, a
             todo rectángulo del castillo se le resta la cámara:
             ```c
             r.x -= camX;
             r.y -= camY;
             ```
             Las baldosas, las paredes y Kira ya se dibujan con `aPantalla`: con esto, lo que está en la cámara se ve en
             la esquina de la pantalla. El robot va a caminar a la derecha dos segundos.
             ''',
             desafio='En aPantalla, restale la cámara al rectángulo, así todo se dibuja visto desde la cámara.',
             pasos=['Buscá `/* acá: restarle la cámara, para que se vea dónde está la cámara */`, en `aPantalla`.',
                    'Debajo, escribí las dos restas de la sugerencia.',
                    'Tocá **Jugar** y caminá: Kira se queda en el medio y el castillo se mueve. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar D\ncuadros 120\nsoltar D', estado='buscar #ff8c3c',
             superarla=r'''
             Kira se queda en el medio de la pantalla y el castillo pasa a su alrededor: las baldosas, las paredes de
             vidrio. Gheco se marea un poquito mirando el piso moverse.
             ''',
             imagen=['Kira en el centro de un pasillo de vidrio de colores, con las paredes que pasan a los costados.',
                     'Arcadia sostiene un marco de cartón con las manos, como si fuera una cámara, siguiendo a Kira.',
                     'Gheco, mareado, mira el piso de baldosas.']),
        dict(titulo='Una cámara que no se sale',
             carta='Recortar | camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO) · camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO)',
             escena=r'''
             Kira llega a la esquina del castillo y la pantalla muestra un vacío negro afuera de las paredes. —La cámara
             nunca sale del castillo —dice {mentor}—. Cerca del borde, se queda quieta y Kira camina sola.
             ''',
             gheco=r'''
             Después de ponerla en el medio, se recorta la cámara:
             ```c
             camX = SDL_clamp(camX, 0, MUNDO_ANCHO - ANCHO);
             camY = SDL_clamp(camY, 0, MUNDO_ALTO - ALTO);
             ```
             Como mucho llega a 1280 - 640 = 640: ahí el borde derecho de la pantalla es el borde del castillo. El robot va
             a caminar hasta la esquina de arriba a la izquierda.
             ''',
             desafio='Recortá la cámara para que nunca muestre lo que está afuera del castillo.',
             pasos=['Buscá `/* acá: que la cámara no se salga del castillo */`.',
                    'Debajo, escribí los dos `SDL_clamp` de la sugerencia.',
                    'Tocá **Jugar** y caminá hasta una esquina: no se tiene que ver el vacío. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar A\napretar W\ncuadros 240\nsoltar A\nsoltar W', estado='buscar #ff8c3c',
             superarla=r'''
             En la esquina, la cámara se queda quieta y Kira llega sola hasta la pared. Ni un pedacito de vacío. El Glitch,
             que esperaba en el vacío, se queda afuera de la pantalla.
             ''',
             imagen=['Kira en la esquina de un salón de vidrio de colores, tocando la pared con la mano.',
                     'Un bicho pixelado y chispeante asomado afuera de una ventana de vidrio, sin poder entrar.',
                     'Arcadia baja su marco de cartón y aplaude.']),
        dict(titulo='El mapa chiquito',
             carta='Mapa | todo dividido por 10, desde (504, 8): paredes, Kira como un punto y un rectángulo blanco con lo que se ve',
             escena=r'''
             El castillo es grande y Kira no sabe dónde está. {mentor} saca un papel y lo dibuja chiquito: las paredes, un
             punto naranja y un recuadro. —Vos estás acá, y esto es lo que ves.
             ''',
             gheco=r'''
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
             ''',
             desafio='Dibujá arriba a la derecha el castillo a un décimo del tamaño, con Kira y lo que se ve.',
             pasos=['Buscá `/* acá: el mapa chiquito del castillo, arriba a la derecha (a un décimo del tamaño) */`.',
                    'Debajo, escribí lo de la sugerencia.',
                    'Tocá **Jugar** y caminá: el punto y el recuadro se mueven en el mapa. Después, **Comprobar**.'],
             eventos='cuadros 10\napretar D\ncuadros 60\nsoltar D', estado='buscar #ffffff',
             superarla=r'''
             Arriba a la derecha, el castillo entero en chiquito, el punto naranja de Kira y el recuadro blanco que la
             sigue. Gheco se sube al rincón de la pantalla y se sienta arriba del mapa, como en un balcón.
             ''',
             imagen=['Un mapa chiquito dibujado a mano, con paredes violetas, un punto naranja y un recuadro blanco.',
                     'Arcadia muestra el mapa en un papel; Kira lo mira y señala dónde está.',
                     'Gheco sentado arriba de un monitor, mirando el mapa como desde un balcón.']),
    ],
)
