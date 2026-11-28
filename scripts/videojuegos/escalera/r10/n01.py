PLANTILLA = r'''
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>   /* SDL3_net: hablar con otra compu por la red */

#define PUERTO 9010             /* el número de la puerta: los dos programas usan el mismo */

static char respuesta[64] = "";   /* lo que el visitante escuchó del anfitrión (para mostrarlo) */

/* El visitante hace de «la otra compu»: corre en un hilo, al lado del juego, y se conecta como cualquier cliente */
static int visitante(void *datos)
{
    (void)datos;
    //@ n2: acá: buscar la dirección de la otra compu y tocarle el timbre en el PUERTO
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");   /* 127.0.0.1 quiere decir «esta misma compu» */
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    NET_WaitUntilConnected(conexion, 3000);
    //@ else
    NET_StreamSocket *conexion = NULL;
    //@ end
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

    //@ n1: acá: abrir la puerta: un servidor que escucha en el PUERTO
    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    //@ else
    NET_Server *servidor = NULL;
    //@ end
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);   /* arranca «la otra compu» */
    NET_StreamSocket *cliente = NULL;   /* el que tocó el timbre: todavía nadie */
    char recibido[64] = "";             /* lo que llegó del visitante */
    //@ n4+
    bool contesto = false;              /* ¿ya le contestamos? */
    //@ end

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        //@ n1: acá: si todavía no entró nadie, fijarse si alguien tocó el timbre
        if (servidor != NULL && cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);   /* si nadie tocó, «cliente» sigue en NULL */
        }
        //@ end
        //@ n3: acá: leer lo que mandó el visitante, al final de «recibido»
        if (cliente != NULL) {
            int largo = (int)SDL_strlen(recibido);
            int n = NET_ReadFromStreamSocket(cliente, recibido + largo, (int)sizeof(recibido) - 1 - largo);
            if (n > 0) {
                recibido[largo + n] = '\0';
            }
        }
        //@ end
        //@ n4: acá: cuando llegó el saludo, contestarle (una sola vez)
        if (cliente != NULL && recibido[0] != '\0' && !contesto) {
            const char *hola = "BIENVENIDO A LA CANCHA";
            NET_WriteToStreamSocket(cliente, hola, (int)SDL_strlen(hola));
            contesto = true;
        }
        //@ end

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
'''

NODO = dict(
    codigo='R10-N01', titulo='La puerta y el timbre: servidor y cliente', criatura='bucle_eterno', padre='R09-N06',
    lugar='La Cancha de las Paletas',
    temas='juegos.red', usa='conc.hilos, prog.cadenas, juegos.bucle',
    plantilla=PLANTILLA,
    cronica=r'''
    {mentor} lleva el cajón «la red» hasta la Cancha de las Paletas, donde empezó todo. En el fondo, detrás de la máquina
    del Campeón Invicto, hay otras dos que Kira nunca había visto: gemelas, una en cada punta del salón, unidas por un
    cable que corre por debajo del piso. —El Vidriero las armó para jugar de a dos —dice—, cada uno en su máquina. Y el
    candado del cajón tiene dos cerraduras: hay que girarlas a la vez, una de cada lado.

    Kira prende la máquina de la izquierda. La pantalla dice «esperando…» y no pasa nada, mientras el aro del **Bucle
    Eterno** asoma por el cable, a ver si alguien se queda esperando para siempre.
    ''',
    objetivos=r'''
    Abrir un **servidor** que escucha en un **puerto**, conectarse a él como **cliente**, mandar un mensaje y leerlo del
    otro lado, y contestar.
    ''',
    antes=r'''
    De R09: los hilos (N05), que acá hacen de la otra compu. De R01: escribir textos con `SDL_RenderDebugText` (N07).
    ''',
    explicacion=r'''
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
    ''',
    para_que=r'''
    Todo lo que se juega con otro desde lejos (un partido en línea, un chat, un juego por turnos con un amigo) arranca
    igual: uno abre una puerta en un puerto y el otro toca el timbre. Con eso, el Pong de R02 se juega en dos compus.
    ''',
    errores=r'''
    **Bucle Eterno: esperar al visitante con un `while` que no lee los eventos.** La ventana no responde mientras
    espera. `NET_AcceptClient` no espera: se llama en cada vuelta del bucle, y el juego sigue dibujando.

    **Puertos distintos.** Si el anfitrión abre el 9010 y el visitante golpea en el 9009, nadie atiende. Por eso el
    número va en un `#define`, el mismo para los dos.

    **Creer que 0 es «se fue».** `NET_ReadFromStreamSocket` devuelve 0 cuando todavía no llegó nada; recién -1 es que la
    conexión se cortó.

    **Olvidarse del `'\0'`.** Lo que llega son letras sueltas, sin el cierre del texto. Si no se agrega, al mostrarlo
    aparece basura al final.
    ''',
    misiones=[
        dict(titulo='Abrir la puerta',
             carta='Servidor | NET_CreateServer(NULL, PUERTO, 0) abre la puerta · NET_AcceptClient(servidor, &cliente) en cada vuelta: si nadie tocó, cliente sigue en NULL',
             criatura='bucle_eterno',
             escena=r'''
             La máquina de la izquierda dice «la puerta está cerrada». —Antes de esperar a alguien —dice {mentor}—, hay que
             abrir la puerta. Y después, mirar de vez en cuando si tocaron el timbre, sin quedarse parado.
             ''',
             gheco=r'''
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
             ''',
             desafio='Abrí un servidor en el PUERTO y, en cada vuelta del bucle, fijate si alguien tocó el timbre.',
             pasos=['Buscá `/* acá: abrir la puerta: un servidor que escucha en el PUERTO */` y reemplazá el renglón de abajo por el `NET_CreateServer`.',
                    'Buscá `/* acá: si todavía no entró nadie, fijarse si alguien tocó el timbre */` y escribí el `if` con el `NET_AcceptClient`.',
                    'Tocá **Jugar**: la compu 1 tiene que decir «ESPERANDO EN EL PUERTO 9010». Después, **Comprobar**.'],
             eventos='cuadros 30', estado='textos',
             superarla=r'''
             «ESPERANDO EN EL PUERTO 9010». La pantalla sigue viva mientras espera: el cartel no se congela. El Bucle Eterno
             mira, decepcionado, y se enrosca en el cable a esperar otra oportunidad.
             ''',
             imagen=['Una máquina de arcade gemela a la izquierda del salón, con la pantalla encendida y un cartelito de espera.',
                     'Una puerta pequeña de vitral que se abre en el costado de la máquina, con luz que sale de adentro.',
                     'Kira mira la pantalla; un aro de luz con ojitos se enrosca en un cable en el piso, decepcionado.']),
        dict(titulo='Tocar el timbre',
             carta='Cliente | NET_ResolveHostname("127.0.0.1") + NET_WaitUntilResolved · NET_CreateClient(direccion, PUERTO, 0) + NET_WaitUntilConnected',
             escena=r'''
             Del otro lado del salón, Arcadia prende la máquina gemela. —Yo soy el visitante —dice—. ¿Cómo encuentro tu
             puerta?
             —Con la dirección de mi máquina y el número de la puerta —contesta Kira.
             ''',
             gheco=r'''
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
             ''',
             desafio='Hacé que el visitante busque la dirección y se conecte al PUERTO del anfitrión.',
             pasos=['Buscá `/* acá: buscar la dirección de la otra compu y tocarle el timbre en el PUERTO */`, en la función `visitante`.',
                    'Borrá el renglón de abajo y escribí los cinco renglones de la sugerencia.',
                    'Tocá **Jugar**: la compu 1 tiene que decir «ENTRO ALGUIEN». Después, **Comprobar**.'],
             eventos='cuadros 30', estado='textos',
             superarla=r'''
             «ENTRO ALGUIEN», en verde. Del otro lado del salón, la máquina de Arcadia hace un tilín. Gheco corre por el
             cable de una punta a la otra, contento: ¡las dos máquinas se encontraron!
             ''',
             imagen=['Dos máquinas de arcade gemelas en las dos puntas de un salón, unidas por un cable que brilla por el piso.',
                     'Arcadia apoya la mano en la máquina de la derecha, con una sonrisa.',
                     'Gheco corre por arriba del cable que brilla, de una máquina a la otra.']),
        dict(titulo='Leer lo que llegó',
             carta='Leer | n = NET_ReadFromStreamSocket(cliente, recibido + largo, espacio) · n > 0: recibido[largo + n] = \'\\0\' · 0: nada todavía · -1: se fue',
             escena=r'''
             Arcadia escribe un saludo y lo manda. En la máquina de Kira, nada. —Llegó —dice {mentor}—, pero nadie lo leyó.
             Hay que mirar el buzón.
             ''',
             gheco=r'''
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
             ''',
             desafio='Leé lo que mandó el visitante y pegalo al final de «recibido», con su cierre.',
             pasos=['Buscá `/* acá: leer lo que mandó el visitante, al final de «recibido» */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: al segundo, la compu 1 tiene que mostrar el saludo. Después, **Comprobar**.'],
             eventos='cuadros 120', estado='textos',
             superarla=r'''
             «LLEGO: HOLA, SOY EL VISITANTE». Kira lo lee en voz alta y del otro lado del salón Arcadia levanta el pulgar.
             ''',
             imagen=['La pantalla de la máquina de la izquierda con un mensaje en letras amarillas que acaba de llegar.',
                     'Kira lee la pantalla en voz alta, sorprendida; al fondo, lejos, Arcadia levanta el pulgar.',
                     'Gheco saca un sobrecito de luz de una ranura de la máquina, como de un buzón.']),
        dict(titulo='Contestar',
             carta='Escribir | NET_WriteToStreamSocket(cliente, texto, (int)SDL_strlen(texto)) · una sola vez: contesto = true',
             escena=r'''
             —Si alguien te saluda —dice {mentor}—, se contesta. Una vez: no hace falta saludar sesenta veces por segundo.
             ''',
             gheco=r'''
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
             ''',
             desafio='Cuando llegó el saludo, contestale al visitante una sola vez.',
             pasos=['Buscá `/* acá: cuando llegó el saludo, contestarle (una sola vez) */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: la compu 2 tiene que mostrar lo que escuchó. Después, **Comprobar**.'],
             eventos='cuadros 150', estado='textos',
             superarla=r'''
             «ESCUCHO: BIENVENIDO A LA CANCHA». Las dos máquinas hablaron, una con la otra, por el cable. Una de las dos
             cerraduras del candado hace clic. —Falta la otra —dice {mentor}—. Pero ya se hablan.
             ''',
             imagen=['Dos pantallas de arcade gemelas, cada una con un mensaje en letras amarillas, unidas por un cable que brilla.',
                     'Un candado antiguo de dos cerraduras: una de las dos se abre con un clic y una chispa.',
                     'Kira y Arcadia se saludan con la mano desde las dos puntas del salón; Gheco aplaude en el medio.']),
    ],
)
