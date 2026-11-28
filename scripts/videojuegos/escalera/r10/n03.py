PLANTILLA = r'''
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* El buzón y sacar una línea entera: lo de R10-N02 */
typedef struct {
    char datos[512];
    int largo;
} Buzon;

static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));
            buzon->largo -= i + 1;
            return true;
        }
    }
    return false;
}

/* Lee lo que llegó y lo pega al final del buzón. Devuelve lo que dio la lectura: -1 si el otro se fue */
static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Lo que ve el invitado: SU COPIA del partido. No simula nada: copia lo que le cuenta el anfitrión.
   (En dos compus de verdad, esto vive en el otro programa; acá se muestra en un rincón para verlo) */
static float copiaIzq = 200;
static float copiaDer = 200;
static float copiaX = 314;
static float copiaY = 234;
static int copiaPuntosIzq = 0;
static int copiaPuntosDer = 0;
static char ultima[128] = "";        /* la última línea que le llegó al invitado */
static SDL_AtomicInt terminar;       /* 1: el juego se cierra y el invitado se tiene que ir */

/* El invitado: la otra compu, con la paleta derecha. La maneja la compu, mirando su copia */
static int invitado(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    Buzon buzon = { "", 0 };
    while (SDL_GetAtomicInt(&terminar) == 0) {
        if (recibir(conexion, &buzon) < 0) {
            break;                                     /* el anfitrión se fue */
        }
        char linea[128];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {
            SDL_strlcpy(ultima, linea, sizeof(ultima));
            //@ n2: acá: si la línea es el estado (empieza con S), copiar sus seis números
            SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                       &copiaPuntosIzq, &copiaPuntosDer);
            //@ end
        }
        //@ n3: acá: decidir hacia dónde mover la paleta derecha, mirando la copia
        int dir = 0;
        float centro = copiaDer + 40;
        if (copiaY + 6 < centro - 10) {
            dir = -1;
        }
        if (copiaY + 6 > centro + 10) {
            dir = 1;
        }
        //@ else
        int dir = 0;
        //@ end
        dir = dir * 3;    /* ¡la travesura de Gheco! manda 3 en vez de 1, para que la paleta vaya más rápido */
        char mensaje[16];
        SDL_snprintf(mensaje, sizeof(mensaje), "I %d\n", dir);   /* I de «input»: hacia dónde quiero ir */
        NET_WriteToStreamSocket(conexion, mensaje, (int)SDL_strlen(mensaje));
        SDL_Delay(16);
    }
    NET_DestroyStreamSocket(conexion);
    return 0;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El mismo partido", 640, 610, 0, &ventana, &lapiz);   /* abajo, una franja para el rincón */
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(invitado, "invitado", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };

    SDL_FRect izq = { 20, 200, 12, 80 };       /* la paleta del anfitrión (vos, con W y S) */
    SDL_FRect der = { 608, 200, 12, 80 };      /* la paleta del invitado */
    SDL_FRect pelota = { 314, 234, 12, 12 };
    float vx = 300;
    float vy = 60;
    int puntosIzq = 0;
    int puntosDer = 0;
    float espera = 0;
    int dirInvitado = 0;                       /* hacia dónde pidió ir el invitado: -1, 0 o 1 */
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

        if (cliente == NULL) {
            NET_AcceptClient(servidor, &cliente);
        }
        /* 1. Recibir: lo que pide el invitado */
        if (cliente != NULL) {
            if (recibir(cliente, &buzon) < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
            }
            char linea[64];
            int d;
            while (sacarLinea(&buzon, linea, sizeof(linea))) {
                if (SDL_sscanf(linea, "I %d", &d) == 1) {
                    //@ n4: acá: el anfitrión decide: aceptar solo -1, 0 o 1
                    dirInvitado = SDL_clamp(d, -1, 1);
                    //@ else
                    dirInvitado = d;
                    //@ end
                }
            }
        }

        /* 2. Simular: todo lo decide el anfitrión */
        const bool *teclas = SDL_GetKeyboardState(NULL);
        if (teclas[SDL_SCANCODE_W]) izq.y -= 300 * dt;
        if (teclas[SDL_SCANCODE_S]) izq.y += 300 * dt;
        izq.y = SDL_clamp(izq.y, 0, 480 - izq.h);
        der.y += dirInvitado * 300 * dt;
        der.y = SDL_clamp(der.y, 0, 480 - der.h);
        if (espera > 0) {
            espera -= dt;
        } else {
            pelota.x += vx * dt;
            pelota.y += vy * dt;
        }
        if (pelota.y < 0) {
            pelota.y = 0;
            vy = -vy;
        }
        if (pelota.y + pelota.h > 480) {
            pelota.y = 480 - pelota.h;
            vy = -vy;
        }
        if (toca(pelota, izq) && vx < 0) {
            pelota.x = izq.x + izq.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (izq.y + izq.h / 2)) * 5;
        }
        if (toca(pelota, der) && vx > 0) {
            pelota.x = der.x - pelota.w;
            vx = -vx;
            vy = ((pelota.y + pelota.h / 2) - (der.y + der.h / 2)) * 5;
        }
        if (pelota.x + pelota.w < 0 || pelota.x > 640) {
            if (pelota.x > 640) {
                puntosIzq++;
            } else {
                puntosDer++;
            }
            pelota.x = 314;
            pelota.y = 234;
            vx = -vx;
            vy = 60;
            espera = 1;
        }

        /* 3. Enviar: cómo quedó todo */
        //@ n1: acá: contarle al invitado cómo quedó todo, en una línea que empieza con S
        if (cliente != NULL) {
            char estado[128];
            SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                         izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
            NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
        }
        //@ end

        /* 4. Dibujar: la cancha del anfitrión */
        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        for (int y = 0; y < 480; y += 40) {
            SDL_FRect raya = { 318, (float)y, 4, 20 };
            SDL_RenderFillRect(lapiz, &raya);
        }
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &izq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &der);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &pelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_SetRenderScale(lapiz, 4, 4);
        SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", puntosIzq);
        SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", puntosDer);
        SDL_SetRenderScale(lapiz, 1, 1);

        /* Abajo, en el rincón: lo que ve el invitado, de su copia (a un cuarto del tamaño) */
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect borde = { 0, 480, 640, 2 };
        SDL_RenderFillRect(lapiz, &borde);
        SDL_FRect rincon = { 470, 486, 160, 120 };
        SDL_SetRenderDrawColor(lapiz, 10, 6, 20, 255);
        SDL_RenderFillRect(lapiz, &rincon);
        SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
        SDL_RenderRect(lapiz, &rincon);
        SDL_RenderDebugText(lapiz, 290, 540, "LO QUE VE EL INVITADO:");
        SDL_FRect miniIzq = { 470 + 20 / 4.0f, 486 + copiaIzq / 4, 3, 20 };
        SDL_FRect miniDer = { 470 + 608 / 4.0f, 486 + copiaDer / 4, 3, 20 };
        SDL_FRect miniPelota = { 470 + copiaX / 4, 486 + copiaY / 4, 3, 3 };
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderFillRect(lapiz, &miniIzq);
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderFillRect(lapiz, &miniDer);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        SDL_RenderFillRect(lapiz, &miniPelota);
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 532, 492, "%d  %d", copiaPuntosIzq, copiaPuntosDer);
        if (ultima[0] != '\0') {
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            SDL_RenderDebugText(lapiz, 10, 500, "AL INVITADO LE LLEGO:");
            SDL_RenderDebugText(lapiz, 10, 516, ultima);
        }
        SDL_RenderPresent(lapiz);
    }

    SDL_SetAtomicInt(&terminar, 1);      /* que el invitado se vaya */
    SDL_WaitThread(hilo, NULL);
    if (cliente != NULL) {
        NET_DestroyStreamSocket(cliente);
    }
    NET_DestroyServer(servidor);
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
'''

NODO = dict(
    codigo='R10-N03', titulo='El mismo partido en dos pantallas', criatura='fantasma_fotograma', padre='R10-N02',
    lugar='La Cancha de las Paletas',
    temas='juegos.red', usa='juegos.colisiones, juegos.bucle, prog.cadenas',
    plantilla=PLANTILLA,
    cronica=r'''
    Kira y Arcadia prueban jugar: cada máquina mueve su pelota por su cuenta. Al principio van parecidas, pero a los pocos
    segundos en la pantalla de Kira la pelota sube y en la de Arcadia baja. Kira grita «¡punto!» y Arcadia, «¡no, la
    devolví!». Entre las dos máquinas flota el **Fantasma del Fotograma**, con sus copias desfasadas, encantado. —Así no
    —dice {mentor}—. Si cada uno juega su partido, son dos partidos. Que **uno solo** decida, y que le cuente al otro.
    ''',
    objetivos=r'''
    Armar el Pong en red como lo hacen los juegos de verdad: el **anfitrión** simula todo y **manda el estado** en cada
    cuadro; el **invitado** lo **copia**, decide hacia dónde moverse y **manda solo eso**; y el anfitrión no acepta
    trampas.
    ''',
    antes=r'''
    El nodo anterior (el buzón y las líneas). De R02: el Pong (la paleta que devuelve con ángulo, los puntos).
    ''',
    explicacion=r'''
    #### ¿Quién manda?
    Si las dos compus simulan la pelota, un milésimo de diferencia alcanza para que rebote distinto, y en un rato cada una
    ve otro partido. La solución de casi todos los juegos en línea: **una sola compu decide**. Es el **anfitrión** (el
    servidor): mueve las dos paletas, la pelota y cuenta los puntos. El **invitado** no simula nada: **dibuja lo que le
    cuentan** y **pide** hacia dónde mover su paleta.

    #### Dos mensajes
    El protocolo tiene dos tipos de línea, y la primera letra dice cuál es:

    | Quién → quién | Mensaje | Qué quiere decir |
    |---|---|---|
    | anfitrión → invitado | `S 200.0 236.5 314.0 240.2 1 0` | **S**, el estado: paleta izquierda, paleta derecha, pelota x, pelota y, puntos de cada uno |
    | invitado → anfitrión | `I -1` | **I**, lo que pide: `-1` subir, `0` quieto, `1` bajar |

    #### Armar una línea: `SDL_snprintf`
    `SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f …\n", izq.y, …)` es como `printf`, pero escribe en un texto. `%.1f`
    escribe un número con coma con un decimal. Termina en `\n`: es el final del mensaje.

    #### Leerla: `SDL_sscanf`
    Del otro lado, `SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, …)` lee los seis números de vuelta. Si la línea no
    empieza con `S`, no lee nada y no toca la copia.

    #### El bucle de cada compu
    | El anfitrión, en cada cuadro | El invitado, en cada vuelta |
    |---|---|
    | 1. **Recibir** lo que pide el invitado | 1. **Recibir** el estado y copiarlo |
    | 2. **Simular** todo | 2. **Decidir** hacia dónde ir (mirando su copia) |
    | 3. **Enviar** el estado | 3. **Enviar** lo que pide |
    | 4. Dibujar | 4. Dibujar (acá, en el rincón) |

    #### Nadie hace trampa
    Como el invitado solo **pide**, el anfitrión decide si le hace caso. Si llega `I 3` («quiero ir tres veces más
    rápido»), el anfitrión lo recorta a `1` con `SDL_clamp(d, -1, 1)`. Por eso los juegos en línea simulan en el servidor:
    lo que corre en la compu de cada jugador se puede tocar.

    #### En la página
    El invitado es un hilo que juega solo (la máquina de Arcadia) y en el rincón se dibuja **su copia**, para ver que es
    el mismo partido. En R10-N04 cada una es un programa entero, con su ventana.
    ''',
    para_que=r'''
    Es como funcionan los juegos en línea: un servidor que decide y los jugadores que mandan lo que tocan y dibujan lo que
    les cuenta. Así nadie hace trampa y todos ven lo mismo.
    ''',
    errores=r'''
    **Fantasma del Fotograma: las dos compus simulan la pelota.** A los pocos segundos cada una ve un partido distinto.
    Uno solo simula; el otro copia.

    **Mandar el estado sin `\n`.** Del otro lado, `sacarLinea` nunca encuentra el final y el buzón se llena.

    **El formato de `sscanf` distinto del de `snprintf`.** Si uno manda seis números y el otro lee cinco, o en otro orden,
    la copia sale mezclada. Los dos tienen que decir lo mismo.

    **Creerle todo al invitado.** Si el anfitrión usa lo que llega sin revisarlo, el invitado puede hacer trampa.
    ''',
    misiones=[
        dict(titulo='Contar cómo quedó todo',
             carta='Enviar | SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\\n", izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer) + NET_WriteToStreamSocket',
             criatura='fantasma_fotograma',
             escena=r'''
             —A partir de ahora —dice {mentor}—, la pelota es de Kira. Su máquina la mueve, y en cada cuadro le cuenta a la
             de Arcadia dónde quedó todo.
             ''',
             gheco=r'''
             Después de simular, si hay invitado, se arma la línea del estado y se manda:
             ```c
             if (cliente != NULL) {
                 char estado[128];
                 SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                              izq.y, der.y, pelota.x, pelota.y, puntosIzq, puntosDer);
                 NET_WriteToStreamSocket(cliente, estado, (int)SDL_strlen(estado));
             }
             ```
             `%.1f` escribe un número con un decimal, y `%d` uno entero. El `\n` del final cierra el mensaje. Abajo, debajo
             de la cancha, se ve la última línea que le llegó al invitado. El robot va a mirar al segundo.
             ''',
             desafio='Después de simular, mandale al invitado una línea con el estado: las dos paletas, la pelota y los puntos.',
             pasos=['Buscá `/* acá: contarle al invitado cómo quedó todo, en una línea que empieza con S */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**: abajo tiene que aparecer «AL INVITADO LE LLEGO» con los números cambiando. Después, **Comprobar**.'],
             eventos='cuadros 60', estado='textos',
             superarla=r'''
             «AL INVITADO LE LLEGO: S 200.0 …». Los números cambian sesenta veces por segundo: la máquina de Arcadia sabe,
             cuadro por cuadro, dónde está la pelota de Kira.
             ''',
             imagen=['Una tira de números de luz que corre por un cable de una máquina de arcade a la otra.',
                     'Kira juega en su máquina; al fondo, Arcadia mira los números que llegan a la suya.',
                     'Un fantasma con copias desfasadas de sí mismo, entre las dos máquinas, confundido.']),
        dict(titulo='Copiar, sin simular',
             carta='Copiar | SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY, &copiaPuntosIzq, &copiaPuntosDer)',
             escena=r'''
             En el rincón de la pantalla está lo que ve la máquina de Arcadia: todo quieto. —Le llegan los números —dice
             {mentor}—, pero no los usa. Que los copie, y que dibuje eso.
             ''',
             gheco=r'''
             En el hilo del invitado, por cada línea que sale del buzón:
             ```c
             SDL_sscanf(linea, "S %f %f %f %f %d %d", &copiaIzq, &copiaDer, &copiaX, &copiaY,
                        &copiaPuntosIzq, &copiaPuntosDer);
             ```
             Es el mismo formato que el de `snprintf`, en el mismo orden (con `%f` para leer los números con coma). Si la
             línea no empieza con `S`, no lee nada. El invitado **no mueve la pelota**: la copia. El robot va a mirar la
             pelota del rincón.
             ''',
             desafio='En el invitado, copiá los seis números de la línea del estado en su copia del partido.',
             pasos=['Buscá `/* acá: si la línea es el estado (empieza con S), copiar sus seis números */`, en la función `invitado`.',
                    'Debajo, escribí el `SDL_sscanf` de la sugerencia.',
                    'Tocá **Jugar**: la pelotita del rincón tiene que moverse igual que la grande. Después, **Comprobar**.'],
             eventos='cuadros 90', estado='buscar #ffdc00',
             superarla=r'''
             La pelotita del rincón se mueve igual que la grande, rebote por rebote. Es el mismo partido en dos pantallas. El
             Fantasma del Fotograma junta sus copias desfasadas en una sola y se va, sin nada que desacomodar.
             ''',
             imagen=['Dos pantallas de arcade que muestran exactamente el mismo partido de paletas, la pelota en el mismo lugar.',
                     'Un fantasma que junta sus copias desfasadas en una sola y se va flotando.',
                     'Kira y Arcadia señalan sus pantallas a la vez, sorprendidas.']),
        dict(titulo='Pedir, no mover',
             carta='Pedir | el invitado mira su copia: pelota arriba del centro de su paleta: dir = -1 · abajo: dir = 1 · y manda "I dir"',
             escena=r'''
             La paleta de Arcadia no se mueve. —El invitado no mueve nada —dice {mentor}—: pide. Que mire su copia y diga
             «subo» o «bajo». El que mueve es el anfitrión.
             ''',
             gheco=r'''
             En el invitado, en lugar de `int dir = 0;`, se decide mirando la copia (el centro de la paleta está 40 más abajo
             de su borde, y el de la pelota, 6):
             ```c
             int dir = 0;
             float centro = copiaDer + 40;
             if (copiaY + 6 < centro - 10) {
                 dir = -1;
             }
             if (copiaY + 6 > centro + 10) {
                 dir = 1;
             }
             ```
             El ±10 es para que no tiemble cuando ya está cerca. Después, el programa ya manda `I dir`, y el anfitrión mueve
             la paleta derecha con eso. El robot va a mirar la paleta derecha.
             ''',
             desafio='En el invitado, decidí si la paleta derecha tiene que subir o bajar, mirando su copia de la pelota.',
             pasos=['Buscá `/* acá: decidir hacia dónde mover la paleta derecha, mirando la copia */`, en la función `invitado`.',
                    'Borrá el renglón de abajo y escribí lo de la sugerencia.',
                    'Tocá **Jugar**: la paleta rosa tiene que ir a buscar la pelota. Después, **Comprobar**.'],
             eventos='cuadros 120', estado='buscar #ff3ca0',
             superarla=r'''
             La paleta rosa va a buscar la pelota y la devuelve. Pero va rapidísimo, demasiado: salta de una punta a la otra.
             Gheco silba y mira para otro lado.
             ''',
             imagen=['Una paleta rosa de un juego de paletas que se mueve rapidísimo, con estela de velocidad.',
                     'Gheco silba y mira para otro lado, con cara de travieso, al lado de la máquina de Arcadia.',
                     'Kira frunce el ceño mirando la paleta rosa.']),
        dict(titulo='El anfitrión decide',
             carta='Sin trampas | el invitado solo pide: dirInvitado = SDL_clamp(d, -1, 1)',
             escena=r'''
             {mentor} lee las líneas que llegan: «I 3», «I -3». —Gheco le cambió el programa al invitado —dice—, para que
             pida tres veces más. Pero el que decide es el anfitrión: le hace caso hasta 1, y nada más.
             ''',
             gheco=r'''
             ¡Me descubrieron! Donde el anfitrión lee lo que pide el invitado, en lugar de `dirInvitado = d;`:
             ```c
             dirInvitado = SDL_clamp(d, -1, 1);
             ```
             `SDL_clamp` deja el número entre -1 y 1: si llega 3, queda 1; si llega -3, queda -1. Aunque el invitado cambie
             su programa, no puede ir más rápido que nadie. El robot va a mirar la paleta derecha.
             ''',
             desafio='Hacé que el anfitrión acepte solo -1, 0 o 1 de lo que pide el invitado.',
             pasos=['Buscá `/* acá: el anfitrión decide: aceptar solo -1, 0 o 1 */`.',
                    'Reemplazá el renglón de abajo por el `SDL_clamp` de la sugerencia.',
                    'Tocá **Jugar**: la paleta rosa tiene que ir a la misma velocidad que la tuya. Después, **Comprobar**.'],
             eventos='cuadros 60', estado='buscar #ff3ca0',
             superarla=r'''
             La paleta rosa va a la misma velocidad que la celeste. Gheco suspira, derrotado, y le devuelve a Arcadia el
             programa como estaba. —Cuando decide uno solo —dice {mentor}—, no hay trampa que valga.
             ''',
             imagen=['Dos paletas de un juego de paletas, una celeste y una rosa, que se mueven parejas.',
                     'Gheco le devuelve a Arcadia una tarjetita de programa, avergonzado.',
                     'Arcadia le revuelve la cabeza a Gheco, riéndose; Kira aplaude.']),
    ],
)
