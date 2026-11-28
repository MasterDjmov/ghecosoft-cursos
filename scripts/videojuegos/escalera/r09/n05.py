import motor
import n04

PLANTILLA = motor.crecer(motor.full(n04.PLANTILLA), [
    ('''
/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */''', '''
static Uint32 EVENTO_TIC;   /* el número de nuestro evento propio: lo da SDL_RegisterEvents */

//@ n1: acá: la función que llama el temporizador: avisa con un evento propio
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
//@ end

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

/* Lee el récord guardado en el archivo; si todavía no hay archivo, el récord es 0 */'''),
    ('''
    bool terminada = false;''', '''
    bool terminada = false;
    float velocidad = 150;          /* a cuántos píxeles por segundo caen las fichas */
    EVENTO_TIC = SDL_RegisterEvents(1);
    //@ n1: acá: un temporizador que llama a «tic» cada 2 segundos
    SDL_TimerID temporizador = SDL_AddTimer(2000, tic, NULL);
    //@ else
    SDL_TimerID temporizador = 0;
    //@ end
    //@ n3: acá: arrancar el hilo que prepara las estrellas, mientras el juego sigue
    SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
    //@ else
    SDL_Thread *hilo = NULL;
    //@ end'''),
    ('''
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */''', '''
            if (evento.type == EVENTO_TIC && !pausa) {    /* cada tic, las fichas caen más rápido */
                velocidad += 15;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_R && terminada) {   /* otra partida */
                velocidad = 150;
                //@ n2: acá: en la partida nueva, otro temporizador
                temporizador = SDL_AddTimer(2000, tic, NULL);
                //@ end'''),
    ('''
            terminada = true;''', '''
            terminada = true;
            //@ n2: acá: al terminar, se apaga el temporizador
            SDL_RemoveTimer(temporizador);
            //@ end'''),
    ('''
            fy[i] += 150 * dt;''', '''
            fy[i] += velocidad * dt;'''),
    ('''
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);''', '''
        SDL_FRect piso = { 0, 440, 640, 40 };
        SDL_RenderFillRect(lapiz, &piso);
        int cuantas = SDL_GetAtomicInt(&listas);            /* las estrellas que ya están listas */
        SDL_SetRenderDrawColor(lapiz, 200, 200, 255, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_FRect estrella = { ex[i], ey[i], 2, 2 };
            SDL_RenderFillRect(lapiz, &estrella);
        }
        //@ n4: acá: cuando el hilo terminó, esperarlo con SDL_WaitThread
        if (hilo != NULL && cuantas == ESTRELLAS) {
            SDL_WaitThread(hilo, NULL);
            hilo = NULL;
        }
        //@ end'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);''', '''
        SDL_RenderDebugTextFormat(lapiz, 20, 32, "RECORD %d", record);
        SDL_RenderDebugTextFormat(lapiz, 20, 44, "VELOCIDAD %d", (int)velocidad);
        if (hilo != NULL || cuantas < ESTRELLAS) {
            SDL_RenderDebugTextFormat(lapiz, 440, 470, "ESTRELLAS %d", cuantas);
        }'''),
    ('''
    MIX_DestroyTrack(pista);''', '''
    SDL_RemoveTimer(temporizador);
    if (hilo != NULL) {
        SDL_WaitThread(hilo, NULL);   /* nunca salir con un hilo andando */
    }
    MIX_DestroyTrack(pista);'''),
])

NODO = dict(
    codigo='R09-N05', titulo='Dos cosas a la vez: temporizadores e hilos', criatura='bucle_eterno', padre='R09-N04',
    lugar='El Banco de Pruebas',
    temas='conc.hilos', usa='juegos.bucle, prog.funciones, mem.punteros',
    plantilla=PLANTILLA,
    cronica='''
    Kira quiere que las fichas caigan cada vez más rápido y un cielo lleno de estrellas. Prueba armar las estrellas antes
    de empezar y la ventana se queda congelada un rato largo, sin responder: el aro de luz del **Bucle Eterno** da
    vueltas sobre la pantalla. {mentor} abre el cajón de «dos cosas a la vez»: adentro hay un despertador y dos relojes
    de arena atados con un hilo. —El despertador avisa cada tanto —dice—. Y con un hilo, alguien trabaja al lado tuyo
    mientras vos jugás.
    ''',
    objetivos='''
    Usar un **temporizador** (`SDL_AddTimer`) que avisa con un **evento propio**, **apagarlo** al terminar, arrancar un
    **hilo** que hace un trabajo largo mientras el juego sigue, y **esperarlo** cuando termina.
    ''',
    antes='''
    El nodo anterior. De R01: los eventos del teclado (N02). De R06: hacer algo cada tanto con un reloj y `dt` (N03).
    ''',
    explicacion='''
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
    ''',
    para_que='''
    Cargar un nivel mientras se muestra una barra, guardar sin trabar el juego, música que no se corta, avisos cada
    tanto: todo eso es hacer dos cosas a la vez. Y es la base del juego en red, que viene en la próxima rama.
    ''',
    errores='''
    **Tocar el juego desde el temporizador.** La función del temporizador corre en otro hilo: si cambia la velocidad
    justo mientras el bucle la usa, se pisan. Que solo avise con un evento.

    **Olvidarse de apagar el temporizador.** Sigue avisando en el menú, en la pausa o después de terminar.

    **Un `int` común entre dos hilos.** Puede leerse a medio escribir. Para eso están los atómicos.

    **Bucle Eterno: hacer el trabajo largo en el bucle.** La ventana no responde hasta que termina.
    ''',
    misiones=[
        dict(titulo='El despertador',
             carta='Temporizador | SDL_AddTimer(2000, tic, NULL): llama a tic cada 2 s · tic: SDL_PushEvent de un EVENTO_TIC · return intervalo',
             escena='''
             {mentor} da cuerda al despertador. —Cada dos segundos, rin. Y en cada rin, las fichas caen más rápido.
             ''',
             gheco='''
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
             ''',
             desafio='Escribí la función tic, que avisa con un evento propio, y un temporizador que la llame cada 2 segundos.',
             pasos=['Arriba de `main`, después de `static Uint32 EVENTO_TIC;`, escribí la función `tic` de la sugerencia.',
                    'Buscá `/* acá: un temporizador que llama a «tic» cada 2 segundos */` y reemplazá el renglón de abajo por el `SDL_AddTimer`.',
                    'Tocá **Jugar**: la velocidad de arriba tiene que subir cada 2 segundos. Después, **Comprobar**.'],
             eventos='cuadros 300', estado='textos',
             superarla='''
             Rin: VELOCIDAD 165. Rin: 180. Las fichas caen cada vez más rápido y Latita tiene que correr. Kira se ríe
             nerviosa. —¡Más despacio, despertador!
             ''',
             imagen=['Un despertador antiguo de campanitas sonando arriba de la máquina, con rayitas de vibración.',
                     'La pantalla de la máquina con fichas cayendo con estelas de velocidad; Kira juega concentrada.',
                     'Gheco se tapa las orejas al lado del despertador; Arcadia se ríe.']),
        dict(titulo='Apagar el despertador',
             carta='Apagar | al terminar: SDL_RemoveTimer(temporizador) · en la partida nueva: temporizador = SDL_AddTimer(2000, tic, NULL)',
             escena='''
             La partida terminó y el despertador sigue: rin, rin. La velocidad sube y sube, con el juego quieto. —Al
             terminar se apaga —dice {mentor}—, y en la próxima partida se da cuerda de nuevo.
             ''',
             gheco='''
             Dos renglones. Al terminar la partida:
             ```c
             SDL_RemoveTimer(temporizador);
             ```
             Y en la partida nueva (con la R), otro:
             ```c
             temporizador = SDL_AddTimer(2000, tic, NULL);
             ```
             El robot va a terminar una partida y esperar 5 segundos más.
             ''',
             desafio='Apagá el temporizador al terminar la partida y armá otro al empezar la siguiente.',
             pasos=['Buscá `/* acá: al terminar, se apaga el temporizador */` y escribí el `SDL_RemoveTimer`.',
                    'Buscá `/* acá: en la partida nueva, otro temporizador */` y escribí el `SDL_AddTimer`.',
                    'Tocá **Jugar**, terminá y mirá que la velocidad no siga subiendo. Después, **Comprobar**.'],
             eventos='cuadros 1230\ncuadros 300', estado='textos',
             superarla='''
             Termina la partida y el despertador se calla. Con la R, rin otra vez, desde 150. Gheco se destapa las orejas,
             aliviado.
             ''',
             imagen=['Una mano apretando el botón de arriba de un despertador antiguo, que deja de sonar.',
                     'Kira suspira; Arcadia apoya el despertador en la mesa.',
                     'Gheco se destapa las orejas, aliviado.']),
        dict(titulo='Alguien al lado',
             carta='Hilo | SDL_CreateThread(prepararEstrellas, "estrellas", NULL): la función corre al mismo tiempo que main',
             criatura='bucle_eterno',
             escena='''
             Preparar 120 estrellas lleva un rato. Si lo hace el bucle, la ventana se congela y el Bucle Eterno se pone a
             girar. —Que lo haga otro —dice {mentor}—, al lado, mientras vos jugás.
             ''',
             gheco='''
             La función `prepararEstrellas` ya está: arma las estrellas de a una y avisa cuántas van en `listas`. Para que
             corra en otro hilo:
             ```c
             SDL_Thread *hilo = SDL_CreateThread(prepararEstrellas, "estrellas", NULL);
             ```
             Reemplaza a `SDL_Thread *hilo = NULL;`. El juego dibuja las que ya están listas y abajo cuenta cuántas van. El
             robot va a esperar un segundo.
             ''',
             desafio='Arrancá un hilo que prepare las estrellas mientras el juego sigue.',
             pasos=['Buscá `/* acá: arrancar el hilo que prepara las estrellas, mientras el juego sigue */` y borrá el renglón de abajo.',
                    'En su lugar, escribí el `SDL_CreateThread` de la sugerencia.',
                    'Tocá **Jugar**: las estrellas tienen que ir apareciendo mientras jugás. Después, **Comprobar**.'],
             eventos='cuadros 60', estado='buscar #c8c8ff',
             superarla='''
             Las estrellas aparecen de a una en el cielo, mientras Latita sigue atrapando fichas sin trabarse. El Bucle
             Eterno se queda sin nada que congelar y se va girando despacito.
             ''',
             imagen=['La pantalla de la máquina con estrellas que aparecen de a una en el cielo violeta mientras caen fichas.',
                     'Un aro de luz con ojitos se va girando despacito, aburrido, lejos de la máquina.',
                     'Kira juega; al lado, Gheco pega estrellitas de papel en una cartulina, una por una.']),
        dict(titulo='Esperar al ayudante',
             carta='Unir | si hilo != NULL y ya están todas: SDL_WaitThread(hilo, NULL), hilo = NULL',
             escena='''
             El hilo terminó las estrellas, pero nadie se dio cuenta: el contador de abajo sigue ahí. —Cuando alguien termina
             de ayudarte —dice {mentor}—, se le dice gracias. Para un hilo, eso es esperarlo.
             ''',
             gheco='''
             Cuando ya están las 120, se espera al hilo (que ya terminó, así que no tarda) y se anota que no hay más hilo:
             ```c
             if (hilo != NULL && cuantas == ESTRELLAS) {
                 SDL_WaitThread(hilo, NULL);
                 hilo = NULL;
             }
             ```
             `SDL_WaitThread` libera lo que usaba el hilo. Cuando `hilo` es `NULL`, el contador de abajo ya no se dibuja. El
             robot va a esperar 4 segundos.
             ''',
             desafio='Cuando el hilo preparó todas las estrellas, esperalo con SDL_WaitThread.',
             pasos=['Buscá `/* acá: cuando el hilo terminó, esperarlo con SDL_WaitThread */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: cuando estén todas, el contador de abajo tiene que desaparecer. Después, **Comprobar**.'],
             eventos='cuadros 240', estado='textos',
             superarla='''
             Las 120 estrellas brillan y el contador de abajo se apaga. Gheco termina de pegar su última estrellita de papel
             y hace una reverencia. —Gracias, ayudante —dice Kira.
             ''',
             imagen=['La pantalla de la máquina con un cielo violeta lleno de estrellas sobre el juego de las fichas.',
                     'Kira aplaude; Arcadia le da un caramelo a Gheco.',
                     'Gheco hace una reverencia al lado de una cartulina llena de estrellitas de papel.']),
    ],
)
