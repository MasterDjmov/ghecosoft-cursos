PLANTILLA = r'''
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* ---------- El buzón (R10-N02) ---------- */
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

static int recibir(NET_StreamSocket *conexion, Buzon *buzon)
{
    int n = NET_ReadFromStreamSocket(conexion, buzon->datos + buzon->largo, (int)sizeof(buzon->datos) - buzon->largo);
    if (n > 0) {
        buzon->largo += n;
    }
    return n;
}

/* ---------- El partido: lo mismo de R10-N03, guardado en una estructura ---------- */
typedef struct {
    SDL_FRect izq;          /* la paleta del anfitrión */
    SDL_FRect der;          /* la paleta del invitado */
    SDL_FRect pelota;
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;

static void empezar(Partido *p)
{
    p->izq = (SDL_FRect){ 20, 200, 12, 80 };
    p->der = (SDL_FRect){ 608, 200, 12, 80 };
    p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
    p->vx = 300;
    p->vy = 60;
    p->espera = 1;
    p->puntosIzq = 0;
    p->puntosDer = 0;
}

static bool toca(SDL_FRect a, SDL_FRect b)
{
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* Simular un momento del partido: solo lo hace el anfitrión */
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    p->izq.y = SDL_clamp(p->izq.y + dirIzq * 300 * dt, 0, 480 - p->izq.h);
    p->der.y = SDL_clamp(p->der.y + dirDer * 300 * dt, 0, 480 - p->der.h);
    if (p->espera > 0) {
        p->espera -= dt;
        return;
    }
    p->pelota.x += p->vx * dt;
    p->pelota.y += p->vy * dt;
    if (p->pelota.y < 0 || p->pelota.y + p->pelota.h > 480) {
        p->pelota.y = SDL_clamp(p->pelota.y, 0, 480 - p->pelota.h);
        p->vy = -p->vy;
    }
    if (toca(p->pelota, p->izq) && p->vx < 0) {
        p->pelota.x = p->izq.x + p->izq.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->izq.y + 40)) * 5;
    }
    if (toca(p->pelota, p->der) && p->vx > 0) {
        p->pelota.x = p->der.x - p->pelota.w;
        p->vx = -p->vx;
        p->vy = ((p->pelota.y + 6) - (p->der.y + 40)) * 5;
    }
    if (p->pelota.x + p->pelota.w < 0 || p->pelota.x > 640) {
        if (p->pelota.x > 640) {
            p->puntosIzq++;
        } else {
            p->puntosDer++;
        }
        p->pelota = (SDL_FRect){ 314, 234, 12, 12 };
        p->vx = -p->vx;
        p->vy = 60;
        p->espera = 1;
    }
}

/* ---------- Los dos mensajes del protocolo (R10-N03) ---------- */
static void mandarEstado(NET_StreamSocket *conexion, const Partido *p)
{
    char estado[128];
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);
    NET_WriteToStreamSocket(conexion, estado, (int)SDL_strlen(estado));
}

//@ n3+
static void leerEstado(const char *linea, Partido *p)
{
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);
}

static void mandarPedido(NET_StreamSocket *conexion, int dir)
{
    char pedido[16];
    SDL_snprintf(pedido, sizeof(pedido), "I %d\n", dir);
    NET_WriteToStreamSocket(conexion, pedido, (int)SDL_strlen(pedido));
}
//@ end

/* ---------- Una vuelta del partido en red, para cualquiera de los dos papeles ---------- */
typedef enum { ANFITRION, INVITADO } Rol;

/* Recibe, simula si sos el anfitrión, y manda. «dirMia» es lo que tocás vos. Devuelve false si el otro se fue */
static bool paso(Rol rol, NET_StreamSocket *conexion, Buzon *buzon, Partido *p, int *dirOtro, int dirMia, float dt)
{
    if (recibir(conexion, buzon) < 0) {
        return false;
    }
    char linea[128];
    while (sacarLinea(buzon, linea, sizeof(linea))) {
        int d;
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        //@ n3: acá: si sos el invitado, copiá el estado que llega
        if (rol == INVITADO) {
            leerEstado(linea, p);
        }
        //@ end
    }
    if (rol == ANFITRION) {
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);
    }
    //@ n3: acá: si sos el invitado, pedí hacia dónde querés ir
    if (rol == INVITADO) {
        mandarPedido(conexion, dirMia);         /* el invitado es la paleta derecha */
    }
    //@ end
    return true;
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */
static NET_StreamSocket *conectar(const char *host)
{
    NET_Address *direccion = NET_ResolveHostname(host);
    if (direccion == NULL) {
        return NULL;
    }
    NET_StreamSocket *conexion = NULL;
    if (NET_WaitUntilResolved(direccion, 3000) == NET_SUCCESS) {
        conexion = NET_CreateClient(direccion, PUERTO, 0);
    }
    NET_UnrefAddress(direccion);
    if (conexion != NULL && NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    return conexion;
}

/* ---------- Arcadia: para practicar sola, juega en un hilo del otro lado (sin ventana) ---------- */
static SDL_AtomicInt arcadiaSeVa;      /* 1: Arcadia se va (con la Q, o al salir) */

static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;
    if (p->pelota.y + 6 < centro - 10) {
        return -1;
    }
    if (p->pelota.y + 6 > centro + 10) {
        return 1;
    }
    return 0;
}

static int arcadiaJuega(void *datos)
{
    Rol rol = (Rol)(intptr_t)datos;      /* el papel de Arcadia: el contrario del tuyo */
    NET_Server *suyo = NULL;
    NET_StreamSocket *conexion = NULL;
    if (rol == ANFITRION) {
        suyo = NET_CreateServer(NULL, PUERTO, 0);
        while (suyo != NULL && conexion == NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
            NET_AcceptClient(suyo, &conexion);
            SDL_Delay(16);
        }
    } else {
        conexion = conectar("127.0.0.1");
    }
    Partido p;
    empezar(&p);
    Buzon buzon = { "", 0 };
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);
        if (!paso(rol, conexion, &buzon, &p, &dirOtro, mia, 0.016f)) {
            break;
        }
        SDL_Delay(16);
    }
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
    }
    if (suyo != NULL) {
        NET_DestroyServer(suyo);
    }
    return 0;
}

/* ---------- El juego ---------- */
typedef enum { MENU, ESPERANDO, JUGANDO, SE_FUE } Estado;

static Estado estado = MENU;
static Rol rol = ANFITRION;
static NET_Server *servidor = NULL;       /* la puerta, si sos el anfitrión */
static NET_StreamSocket *conexion = NULL; /* la conexión con la otra compu */
static SDL_Thread *arcadia = NULL;        /* el hilo de Arcadia, si estás practicando */
static Partido partido;
static Buzon buzon;
static int dirOtro = 0;
static char aviso[64] = "";

/* Ser anfitrión: abrir la puerta y esperar a que alguien toque el timbre */
static void serAnfitrion(void)
{
    //@ n1: acá: abrir la puerta en el PUERTO y pasar a esperar (si está ocupado, avisar)
    servidor = NET_CreateServer(NULL, PUERTO, 0);
    if (servidor == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
        return;
    }
    estado = ESPERANDO;
    //@ end
}

/* Ser invitado: tocar el timbre en «host» y, si atienden, empezar a jugar */
static void serInvitado(const char *host)
{
    //@ n2: acá: conectarse a «host»; si nadie atiende, avisar; si atienden, empezar el partido como invitado
    conexion = conectar(host);
    if (conexion == NULL) {
        SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
        return;
    }
    empezar(&partido);
    buzon = (Buzon){ "", 0 };
    rol = INVITADO;
    estado = JUGANDO;
    //@ else
    (void)host;
    //@ end
}

/* Cortar todo: la conexión, la puerta y a Arcadia, si estaba */
static void cortar(void)
{
    if (conexion != NULL) {
        NET_DestroyStreamSocket(conexion);
        conexion = NULL;
    }
    if (servidor != NULL) {
        NET_DestroyServer(servidor);
        servidor = NULL;
    }
    if (arcadia != NULL) {
        SDL_SetAtomicInt(&arcadiaSeVa, 1);
        SDL_WaitThread(arcadia, NULL);
        arcadia = NULL;
    }
}

static void escribir(SDL_Renderer *lapiz, float y, const char *texto)    /* un texto centrado */
{
    SDL_RenderDebugText(lapiz, 320 - SDL_strlen(texto) * 4.0f, y, texto);
}

int main(int argc, char **argv)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("Pong para dos compus", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    /* Al bajarlo: «pong servidor» es el anfitrión y «pong cliente 192.168.1.5» se une a esa compu */
    const char *otraCompu = "127.0.0.1";
    if (argc > 2) {
        otraCompu = argv[2];
    }
    if (argc > 1 && SDL_strcmp(argv[1], "servidor") == 0) {
        serAnfitrion();
    }
    if (argc > 1 && SDL_strcmp(argv[1], "cliente") == 0) {
        serInvitado(otraCompu);
    }
    Uint64 antes = SDL_GetTicks();

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
            if (evento.type == SDL_EVENT_KEY_DOWN && !evento.key.repeat) {
                SDL_Keycode tecla = evento.key.key;
                if (estado == MENU) {
                    aviso[0] = '\0';
                    SDL_SetAtomicInt(&arcadiaSeVa, 0);
                }
                if (estado == MENU && tecla == SDLK_1) {
                    serAnfitrion();
                }
                if (estado == MENU && tecla == SDLK_2) {
                    serInvitado(otraCompu);
                }
                if (estado == MENU && tecla == SDLK_3) {          /* practicar de anfitrión: Arcadia, de invitada */
                    serAnfitrion();
                    if (servidor != NULL) {
                        arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)INVITADO);
                    }
                }
                if (estado == MENU && tecla == SDLK_4) {          /* practicar de invitado: Arcadia, de anfitriona */
                    arcadia = SDL_CreateThread(arcadiaJuega, "arcadia", (void *)(intptr_t)ANFITRION);
                    serInvitado("127.0.0.1");
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {
                    SDL_SetAtomicInt(&arcadiaSeVa, 1);            /* Arcadia se va: para probar que se nota */
                }
                if ((estado == ESPERANDO || estado == JUGANDO) && tecla == SDLK_ESCAPE) {
                    cortar();
                    estado = MENU;
                }
                if (estado == SE_FUE && tecla == SDLK_SPACE) {
                    estado = MENU;
                }
            }
        }
        Uint64 ahora = SDL_GetTicks();
        float dt = (ahora - antes) / 1000.0f;
        antes = ahora;

        if (estado == ESPERANDO) {
            //@ n1: acá: si alguien tocó el timbre, empieza el partido: vos sos el anfitrión
            NET_AcceptClient(servidor, &conexion);
            if (conexion != NULL) {
                empezar(&partido);
                buzon = (Buzon){ "", 0 };
                dirOtro = 0;
                rol = ANFITRION;
                estado = JUGANDO;
            }
            //@ end
        }
        if (estado == JUGANDO) {
            const bool *teclas = SDL_GetKeyboardState(NULL);
            int dirMia = 0;
            if (teclas[SDL_SCANCODE_W]) dirMia = -1;
            if (teclas[SDL_SCANCODE_S]) dirMia = 1;
            //@ n4: acá: si el otro se fue, cortar todo y avisar
            if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                cortar();
                estado = SE_FUE;
            }
            //@ else
            paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt);
            //@ end
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        if (estado == MENU) {
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_SetRenderScale(lapiz, 3, 3);
            SDL_RenderDebugText(lapiz, 22, 30, "PONG PARA DOS COMPUS");
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 200, "1: SER ANFITRION (ESPERAR AL OTRO)");
            SDL_RenderDebugTextFormat(lapiz, 180, 224, "2: SER INVITADO (UNIRSE A %s)", otraCompu);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");
            escribir(lapiz, 330, "CON \"OTRA VENTANA\": UNA EN 1 Y LA OTRA EN 2");
            if (aviso[0] != '\0') {
                SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
                escribir(lapiz, 380, aviso);
            }
        } else if (estado == ESPERANDO) {
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            char texto[64];
            SDL_snprintf(texto, sizeof(texto), "ESPERANDO A ALGUIEN EN EL PUERTO %d...", PUERTO);
            escribir(lapiz, 230, texto);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 260, "ESCAPE: VOLVER");
        } else if (estado == SE_FUE) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            escribir(lapiz, 230, "EL OTRO SE FUE");
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            escribir(lapiz, 260, "ESPACIO: VOLVER AL MENU");
        } else {
            /* Jugando: los dos dibujan igual; cambia de dónde salen los números */
            SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
            for (int y = 0; y < 480; y += 40) {
                SDL_FRect raya = { 318, (float)y, 4, 20 };
                SDL_RenderFillRect(lapiz, &raya);
            }
            SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
            SDL_RenderFillRect(lapiz, &partido.izq);
            SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
            SDL_RenderFillRect(lapiz, &partido.der);
            SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
            SDL_RenderFillRect(lapiz, &partido.pelota);
            SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
            SDL_SetRenderScale(lapiz, 4, 4);
            SDL_RenderDebugTextFormat(lapiz, 60, 5, "%d", partido.puntosIzq);
            SDL_RenderDebugTextFormat(lapiz, 88, 5, "%d", partido.puntosDer);
            SDL_SetRenderScale(lapiz, 1, 1);
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION ? "SOS EL ANFITRION (PALETA CELESTE) - W Y S"
                                                  : "SOS EL INVITADO (PALETA ROSA) - W Y S");
        }
        SDL_RenderPresent(lapiz);
    }

    cortar();
    NET_Quit();
    SDL_DestroyRenderer(lapiz);
    SDL_DestroyWindow(ventana);
    SDL_Quit();
    return 0;
}
'''

NODO = dict(
    codigo='R10-N04', titulo='Dos ventanas, dos compus', criatura='bucle_eterno', padre='R10-N03',
    lugar='La Cancha de las Paletas',
    temas='juegos.red', usa='juegos.estados, prog.funciones, col.registros, mem.punteros',
    plantilla=PLANTILLA,
    cronica=r'''
    Hasta ahora, la máquina de Arcadia era un hilo dentro del programa de Kira. —En la Cancha de verdad —dice {mentor}—
    son dos programas, uno en cada máquina, y cada uno con su teclado. El mismo programa en las dos: al prenderlo, cada
    uno elige quién es.

    Kira prende las dos máquinas a la vez, y las dos se quedan esperando a la otra. El **Bucle Eterno** se frota las
    manitos: si nadie toca el timbre, esperan para siempre.
    ''',
    objetivos=r'''
    Hacer **un solo programa** que sirve para los dos lados: un **menú** para elegir ser **anfitrión** o **invitado**, una
    misma función que juega una vuelta del partido para cualquiera de los dos papeles, avisar si no hay nadie del otro
    lado y darse cuenta cuando el otro se va. Y jugarlo de verdad, en dos ventanas o en dos compus.
    ''',
    antes=r'''
    Los nodos anteriores de esta rama. De R02: el menú con estados (`enum`). De R03: las estructuras para agrupar datos.
    ''',
    explicacion=r'''
    #### Un programa, dos papeles
    El anfitrión y el invitado hacen casi lo mismo: reciben, (el anfitrión simula), mandan y dibujan. Por eso es **un
    solo programa**: al arrancar, cada uno elige su papel en el menú, y una variable `rol` (`ANFITRION` o `INVITADO`)
    dice qué le toca. El mismo archivo se abre en las dos compus.

    #### Ordenar el código
    El Pong de R10-N03 está ahora repartido en funciones, para poder usarlo de los dos lados:
    - `Partido` guarda todo el partido (paletas, pelota, puntos), y `empezar` lo pone al principio.
    - `simular` mueve todo: solo la usa el anfitrión.
    - `mandarEstado`, `leerEstado` y `mandarPedido` son los dos mensajes del protocolo.
    - `paso` es **una vuelta del partido en red, para cualquier papel**: recibe; si sos anfitrión, lee los pedidos,
      simula y manda el estado; si sos invitado, copia el estado y manda tu pedido. Devuelve `false` si el otro se fue.

    #### El menú
    - **1** abre la puerta (`serAnfitrion`) y pasa a **ESPERANDO**: en cada vuelta se mira si alguien tocó el timbre. Si
      el puerto ya lo está usando otro programa, `NET_CreateServer` devuelve `NULL`: se avisa.
    - **2** toca el timbre (`serInvitado`). `conectar` espera hasta 3 segundos; si nadie atiende, devuelve `NULL` y se
      avisa «NO HAY NADIE».
    - **3** y **4** son para practicar sola: Arcadia juega del otro lado, en un hilo, con el **mismo** `paso`.

    #### Jugarlo de verdad
    - **En la página:** tocá **Jugar**, y después **Otra ventana**: se abre otra copia del mismo juego al lado. En una
      apretá **1**, y en la otra, **2**. Cada ventana tiene su teclado: hacé clic en una para jugar con esa.
    - **En dos compus:** bajá el juego en las dos. En la primera, `./pong servidor` (Linux) o `pong.exe servidor`
      (Windows). En la otra, `./pong cliente 192.168.1.5` o `pong.exe cliente 192.168.1.5`, con la dirección de la
      primera: se ve con `ip addr` en Linux o con `ipconfig` en Windows. Tienen que estar en la misma red (el mismo
      wifi). Esos dos datos llegan al programa en `argv`: `argv[1]` es la palabra y `argv[2]`, la dirección.

    #### Cuando el otro se va
    Si `paso` devuelve `false`, el otro cerró: se corta todo (`cortar`: la conexión, la puerta y el hilo de Arcadia, si
    estaba) y se pasa a **SE_FUE**. En la práctica, con la **Q** Arcadia se va, para probarlo.
    ''',
    para_que=r'''
    Así son los juegos de verdad para jugar con un amigo: el mismo programa en las dos compus, uno abre la partida y el
    otro se une. Es lo que hace un juego cuando dice «crear partida» y «unirse a una partida».
    ''',
    errores=r'''
    **Bucle Eterno: esperar con un `while` sin eventos.** Si el anfitrión se queda en un `while` hasta que entre alguien,
    la ventana no responde y no se puede volver con Escape. Se espera **en el estado ESPERANDO**, de a una vuelta.

    **Las dos en «anfitrión».** Las dos abren la puerta y nadie toca el timbre. Una es anfitrión y la otra, invitado.

    **No darse cuenta de que el otro se fue.** El partido queda congelado para siempre.

    **No hay nadie del otro lado (entre dos compus).** Casi siempre es la dirección equivocada (¿pusiste la de la otra
    compu?) o el firewall de Windows (aceptá en «redes privadas»). Probá antes en dos ventanas.
    ''',
    misiones=[
        dict(titulo='Ser anfitrión',
             carta='Anfitrión | serAnfitrion: servidor = NET_CreateServer(NULL, PUERTO, 0), NULL: aviso · estado = ESPERANDO · en ESPERANDO: NET_AcceptClient, si entró: JUGANDO',
             criatura='bucle_eterno',
             escena=r'''
             Kira aprieta el 1 en su máquina: no pasa nada. —Ser anfitrión es abrir la puerta —dice {mentor}— y quedarse
             esperando… pero esperando de a ratitos, sin dejar de atender la ventana.
             ''',
             gheco=r'''
             Son dos partes. En `serAnfitrion`, abrir la puerta (si el puerto está ocupado, avisar) y pasar a esperar:
             ```c
             servidor = NET_CreateServer(NULL, PUERTO, 0);
             if (servidor == NULL) {
                 SDL_snprintf(aviso, sizeof(aviso), "EL PUERTO %d ESTA OCUPADO", PUERTO);
                 return;
             }
             estado = ESPERANDO;
             ```
             Y en el bucle, mientras está en `ESPERANDO`, mirar si alguien tocó el timbre:
             ```c
             NET_AcceptClient(servidor, &conexion);
             if (conexion != NULL) {
                 empezar(&partido);
                 buzon = (Buzon){ "", 0 };
                 dirOtro = 0;
                 rol = ANFITRION;
                 estado = JUGANDO;
             }
             ```
             `(Buzon){ "", 0 }` es un buzón vacío nuevo. El robot va a apretar el 1.
             ''',
             desafio='Con el 1, abrí la puerta y esperá; cuando alguien toque el timbre, empezá el partido como anfitrión.',
             pasos=['Buscá `/* acá: abrir la puerta en el PUERTO y pasar a esperar (si está ocupado, avisar) */`, en `serAnfitrion`, y escribí la primera parte.',
                    'Buscá `/* acá: si alguien tocó el timbre, empieza el partido: vos sos el anfitrión */` y escribí la segunda.',
                    'Tocá **Jugar** y apretá el 1: tiene que decir «ESPERANDO A ALGUIEN EN EL PUERTO 9010». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 1\ncuadros 30', estado='textos',
             superarla=r'''
             «ESPERANDO A ALGUIEN EN EL PUERTO 9010...». Kira aprieta Escape y vuelve al menú: la máquina espera, pero no se
             congela. El Bucle Eterno se queda con las manitos frotándose en el aire.
             ''',
             imagen=['Una máquina de arcade con un menú de colores en la pantalla y un cartel de espera parpadeando.',
                     'Kira apoya un dedo en un botón numerado de la máquina.',
                     'Un aro de luz con ojitos se frota las manitos, esperando, y se queda con las ganas.']),
        dict(titulo='Ser invitado',
             carta='Invitado | serInvitado: conexion = conectar(host) · NULL: aviso «NO HAY NADIE» · si atendieron: empezar, buzón vacío, rol = INVITADO, JUGANDO',
             escena=r'''
             Arcadia aprieta el 2 en su máquina, antes de que Kira abra la puerta. Nada. —Si tocás el timbre y no hay nadie
             —dice {mentor}—, tenés que enterarte. Si no, te quedás en la puerta para siempre.
             ''',
             gheco=r'''
             En `serInvitado`, en lugar de `(void)host;`:
             ```c
             conexion = conectar(host);
             if (conexion == NULL) {
                 SDL_snprintf(aviso, sizeof(aviso), "NO HAY NADIE EN %s, PUERTO %d", host, PUERTO);
                 return;
             }
             empezar(&partido);
             buzon = (Buzon){ "", 0 };
             rol = INVITADO;
             estado = JUGANDO;
             ```
             `conectar` ya está hecha: toca el timbre y espera hasta 3 segundos. Si nadie atendió, devuelve `NULL`. El robot
             va a apretar el 2 sin que haya nadie del otro lado.
             ''',
             desafio='Con el 2, conectate a la otra compu; si no hay nadie, avisalo; si atienden, empezá el partido como invitado.',
             pasos=['Buscá `/* acá: conectarse a «host»; si nadie atiende, avisar; si atienden, empezar el partido como invitado */`.',
                    'Borrá el `(void)host;` y escribí lo de la sugerencia.',
                    'Tocá **Jugar** y apretá el 2: tiene que avisar «NO HAY NADIE EN 127.0.0.1, PUERTO 9010». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 2\ncuadros 30', estado='textos',
             superarla=r'''
             «NO HAY NADIE EN 127.0.0.1, PUERTO 9010», en rojo. Arcadia se ríe: —Claro, si la puerta está cerrada. Probemos
             de nuevo: vos primero.
             ''',
             imagen=['Una máquina de arcade con un aviso rojo en la pantalla, al lado de una puerta de vitral cerrada.',
                     'Arcadia golpea una puerta cerrada de vitral, divertida.',
                     'Gheco espía por el ojo de la cerradura de la puerta.']),
        dict(titulo='El mismo paso para los dos',
             carta='Invitado | en paso: rol == INVITADO: leerEstado(linea, p) por cada línea · y al final mandarPedido(conexion, dirMia)',
             escena=r'''
             Kira practica de invitada, contra Arcadia de anfitriona. La pelota no se mueve en su pantalla, y su paleta
             tampoco. —`paso` sabe ser anfitrión —dice {mentor}—. Le falta saber ser invitado.
             ''',
             gheco=r'''
             En `paso` hay dos lugares. Adentro del `while`, por cada línea que llega:
             ```c
             if (rol == INVITADO) {
                 leerEstado(linea, p);
             }
             ```
             Y al final, después de lo del anfitrión:
             ```c
             if (rol == INVITADO) {
                 mandarPedido(conexion, dirMia);
             }
             ```
             El invitado copia el estado y pide; nunca llama a `simular`. Como Arcadia usa el mismo `paso` del otro lado,
             con esto también sabe ser invitada. El robot va a practicar de invitado (el 4) y apretar la S un rato.
             ''',
             desafio='En paso, si sos el invitado, copiá el estado que llega y mandá hacia dónde querés ir.',
             pasos=['Buscá `/* acá: si sos el invitado, copiá el estado que llega */`, en `paso`, y escribí el primer `if`.',
                    'Buscá `/* acá: si sos el invitado, pedí hacia dónde querés ir */` y escribí el segundo.',
                    'Tocá **Jugar**, apretá el 4 y mové tu paleta con W y S. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 4\ncuadros 30\napretar S\ncuadros 30\nsoltar S\ncuadros 30',
             estado='buscar #ffdc00\nbuscar #ff3ca0',
             superarla=r'''
             La pelota se mueve y la paleta rosa de Kira baja cuando aprieta la S. Desde la otra punta, Arcadia le devuelve
             la pelota. Las dos máquinas corren el mismo programa, una de cada lado del cable.
             ''',
             imagen=['Dos máquinas de arcade gemelas con el mismo partido en pantalla, una paleta celeste y una rosa.',
                     'Kira juega concentrada en la máquina de la derecha; Arcadia, en la de la izquierda.',
                     'Gheco sigue la pelota con la cabeza, de un lado al otro.']),
        dict(titulo='El otro se fue',
             carta='Se fue | si paso devuelve false: cortar() (conexión, puerta y Arcadia) y estado = SE_FUE',
             escena=r'''
             En la mitad del partido, Arcadia se va a buscar un caramelo. En la máquina de Kira, la pelota queda quieta en
             el aire, para siempre. —Si el otro se va, hay que darse cuenta —dice {mentor}—, y avisar.
             ''',
             gheco=r'''
             `paso` ya devuelve `false` cuando leer da -1. En el bucle, en lugar de llamarlo solo:
             ```c
             if (!paso(rol, conexion, &buzon, &partido, &dirOtro, dirMia, dt)) {
                 cortar();
                 estado = SE_FUE;
             }
             ```
             `cortar` cierra la conexión, la puerta y el hilo de Arcadia, si estaban. El robot va a practicar de anfitrión
             (el 3) y apretar la Q para que Arcadia se vaya.
             ''',
             desafio='Si paso devuelve false, cortá todo y pasá al estado SE_FUE.',
             pasos=['Buscá `/* acá: si el otro se fue, cortar todo y avisar */`.',
                    'Reemplazá el renglón de abajo por el `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá el 3 y después la Q: tiene que decir «EL OTRO SE FUE». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 3\ncuadros 60\ntecla Q\ncuadros 30', estado='textos',
             superarla=r'''
             «EL OTRO SE FUE». Kira aprieta Espacio y vuelve al menú. Arcadia regresa con dos caramelos y le da uno. —Ahora sí
             —dice {mentor}—: el mismo programa en las dos máquinas, y cada uno elige quién es. Prueben con **Otra
             ventana**.
             ''',
             imagen=['Una máquina de arcade con un cartel rojo en la pantalla y la otra máquina apagada al fondo.',
                     'Arcadia vuelve con dos caramelos de colores en la mano y le da uno a Kira.',
                     'Gheco desenvuelve un caramelo, contento.']),
    ],
)
