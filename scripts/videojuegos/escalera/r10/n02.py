PLANTILLA = r'''
#include <SDL3/SDL.h>
#include <SDL3_net/SDL_net.h>

#define PUERTO 9010

/* Lo que manda el visitante, en pedazos: así llegan los mensajes por la red, partidos o pegados */
static const char *pedazos[4] = {
    "HOLA, SOY",
    " EL VISITANTE\nCOLOR 255 6",
    "0 160\nQUE LINDA CANCHA\nCOLOR 0 229 255\n",
    "CHAU\n",
};
/* Los mismos pedazos, para mostrarlos en pantalla (con el salto de renglón a la vista) */
static const char *pedazosVisibles[4] = {
    "\"HOLA, SOY\"",
    "\" EL VISITANTE\\nCOLOR 255 6\"",
    "\"0 160\\nQUE LINDA CANCHA\\nCOLOR 0 229 255\\n\"",
    "\"CHAU\\n\"",
};
static SDL_AtomicInt mandados;   /* cuántos pedazos ya mandó el visitante: lo miran los dos hilos */

/* El visitante: se conecta, manda los pedazos de a uno, con medio segundo entre uno y otro, y se va */
static int visitante(void *datos)
{
    (void)datos;
    NET_Address *direccion = NET_ResolveHostname("127.0.0.1");
    NET_WaitUntilResolved(direccion, 3000);
    NET_StreamSocket *conexion = NET_CreateClient(direccion, PUERTO, 0);
    NET_UnrefAddress(direccion);
    if (NET_WaitUntilConnected(conexion, 3000) != NET_SUCCESS) {
        return 1;
    }
    for (int i = 0; i < 4; i++) {
        SDL_Delay(500);
        NET_WriteToStreamSocket(conexion, pedazos[i], (int)SDL_strlen(pedazos[i]));
        SDL_SetAtomicInt(&mandados, i + 1);
    }
    SDL_Delay(1000);
    NET_DestroyStreamSocket(conexion);   /* se va: del otro lado, leer va a dar -1 */
    return 0;
}

/* El buzón: lo que llegó por la red y todavía no se leyó entero */
typedef struct {
    char datos[256];
    int largo;          /* cuántas letras hay guardadas */
} Buzon;

/* Saca del buzón una línea entera, hasta el '\n'. Devuelve true si había una; si no, lo que hay queda esperando */
static bool sacarLinea(Buzon *buzon, char *linea, int espacio)
{
    //@ n2: acá: buscar el '\n'; si está, copiar la línea, cerrarla y correr lo que sobra al principio
    for (int i = 0; i < buzon->largo; i++) {
        if (buzon->datos[i] == '\n') {
            int largo = SDL_min(i, espacio - 1);
            SDL_memcpy(linea, buzon->datos, largo);               /* la línea, sin el '\n' */
            linea[largo] = '\0';
            SDL_memmove(buzon->datos, buzon->datos + i + 1, buzon->largo - (i + 1));   /* lo que sobra, al principio */
            buzon->largo -= i + 1;
            return true;
        }
    }
    //@ else
    (void)buzon;
    (void)linea;
    (void)espacio;
    //@ end
    return false;
}

int main(void)
{
    SDL_Init(SDL_INIT_VIDEO);
    NET_Init();

    SDL_Window *ventana = NULL;
    SDL_Renderer *lapiz = NULL;
    SDL_CreateWindowAndRenderer("El buzon", 640, 480, 0, &ventana, &lapiz);
    SDL_SetRenderVSync(lapiz, 1);

    NET_Server *servidor = NET_CreateServer(NULL, PUERTO, 0);
    SDL_Thread *hilo = SDL_CreateThread(visitante, "visitante", NULL);
    NET_StreamSocket *cliente = NULL;
    Buzon buzon = { "", 0 };           /* antes del bucle: tiene que durar de una vuelta a la otra */
    char lineas[8][64];                /* las líneas enteras que ya salieron del buzón */
    int cuantas = 0;
    int color[3] = { 90, 80, 130 };    /* el color del cuadrado: lo elige el visitante */
    bool seFue = false;

    bool jugando = true;
    while (jugando) {
        SDL_Event evento;
        while (SDL_PollEvent(&evento)) {
            if (evento.type == SDL_EVENT_QUIT) {
                jugando = false;
            }
        }

        if (servidor != NULL && cliente == NULL && !seFue) {
            NET_AcceptClient(servidor, &cliente);
        }
        if (cliente != NULL) {
            //@ n1: acá: leer lo que llegó y guardarlo al final del buzón
            int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
            if (n > 0) {
                buzon.largo += n;
            }
            //@ end
            //@ n4: acá: si leer dio -1, el visitante se fue: cerrar su conexión
            if (n < 0) {
                NET_DestroyStreamSocket(cliente);
                cliente = NULL;
                seFue = true;
            }
            //@ end
        }
        char linea[64];
        while (sacarLinea(&buzon, linea, sizeof(linea))) {   /* todas las líneas enteras que haya */
            //@ n3: acá: si la línea dice COLOR, leer los tres números y pintar el cuadrado
            int rojo, verde, azul;
            if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                color[0] = rojo;
                color[1] = verde;
                color[2] = azul;
            }
            //@ end
            if (cuantas < 8) {
                SDL_strlcpy(lineas[cuantas], linea, sizeof(lineas[cuantas]));
                cuantas++;
            }
        }

        SDL_SetRenderDrawColor(lapiz, 20, 12, 40, 255);
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 90, 80, 130, 255);
        SDL_FRect cable = { 0, 236, 640, 4 };
        SDL_RenderFillRect(lapiz, &cable);

        /* Arriba, la compu 2: los pedazos que mandó el visitante */
        SDL_SetRenderDrawColor(lapiz, 255, 60, 160, 255);
        SDL_RenderDebugText(lapiz, 20, 16, "COMPU 2: EL VISITANTE MANDA");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        for (int i = 0; i < SDL_GetAtomicInt(&mandados); i++) {
            SDL_RenderDebugText(lapiz, 20, 40 + 16.0f * i, pedazosVisibles[i]);
        }

        /* Abajo, la compu 1: el buzón y las líneas enteras */
        SDL_SetRenderDrawColor(lapiz, 0, 229, 255, 255);
        SDL_RenderDebugText(lapiz, 20, 252, "COMPU 1: EL ANFITRION LEE");
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 276, "EN EL BUZON: %d LETRAS", buzon.largo);
        SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
        for (int i = 0; i < cuantas; i++) {
            SDL_RenderDebugTextFormat(lapiz, 20, 300 + 16.0f * i, "LINEA %d: %s", i + 1, lineas[i]);
        }
        SDL_SetRenderDrawColor(lapiz, color[0], color[1], color[2], 255);
        SDL_FRect cuadrado = { 520, 300, 80, 80 };
        SDL_RenderFillRect(lapiz, &cuadrado);
        if (seFue) {
            SDL_SetRenderDrawColor(lapiz, 255, 90, 90, 255);
            SDL_RenderDebugText(lapiz, 20, 450, "EL VISITANTE SE FUE");
        }
        SDL_RenderPresent(lapiz);
    }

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
    codigo='R10-N02', titulo='El buzón: los mensajes llegan en pedazos', criatura='glitch', padre='R10-N01',
    lugar='La Cancha de las Paletas',
    temas='juegos.red', usa='prog.cadenas, mem.punteros, col.registros',
    plantilla=PLANTILLA,
    cronica=r'''
    Arcadia manda un mensaje largo desde su máquina y en la de Kira aparece cualquier cosa: medio saludo, después un
    número suelto, después dos frases pegadas. Un **Glitch** salta de letra en letra, contento con el desorden. —Por el
    cable no viajan mensajes —dice {mentor}—: viajan letras, una atrás de otra, como un río. A veces llegan de a poco y a
    veces se amontonan. Hace falta un buzón, y una regla para saber dónde termina cada mensaje.
    ''',
    objetivos=r'''
    Guardar lo que llega en un **buzón** que dura entre una vuelta y la otra, sacar de ahí **líneas enteras** (hasta el
    `'\n'`), leer los números de una línea con `SDL_sscanf` y darse cuenta cuando el otro **se fue**.
    ''',
    antes=r'''
    El nodo anterior. De C: los textos como arreglos de letras con su `'\0'`, y las estructuras con `typedef struct`.
    ''',
    explicacion=r'''
    #### Un río de letras
    TCP garantiza que las letras llegan **todas y en orden**, pero no **de a cuántas**. Si el visitante manda
    «HOLA, SOY EL VISITANTE» de una vez, puede llegar en dos lecturas («HOLA, SOY» y « EL VISITANTE»), y dos mensajes
    seguidos pueden llegar pegados en una sola. Un `NET_ReadFromStreamSocket` **no es** un mensaje: es lo que había hasta
    ese momento. En la pantalla, arriba, se ven los pedazos tal como salieron.

    #### Una regla: cada mensaje termina en `'\n'`
    Para saber dónde termina un mensaje, los dos programas se ponen de acuerdo: **cada mensaje es una línea**, y termina en
    el salto de renglón `'\n'`. A ese acuerdo se le dice **protocolo**.

    #### El buzón
    Lo que llega se guarda en un **buzón**: un arreglo de letras y cuántas hay (`Buzon`). Cada lectura se pega al final
    (`buzon.datos + buzon.largo`). Se declara **antes del bucle**: si se declarara adentro, se vaciaría en cada vuelta y el
    pedazo que quedó esperando su final se perdería.

    #### Sacar una línea
    `sacarLinea` busca el primer `'\n'` en el buzón. Si no está, la línea todavía no llegó entera: no saca nada y espera.
    Si está, copia todo lo de antes en `linea` (con `SDL_memcpy`), la cierra con `'\0'` y corre lo que sobra al principio
    del buzón (con `SDL_memmove`, que copia aunque el origen y el destino se pisen). Se llama con un `while`: si llegaron
    tres líneas juntas, salen las tres.

    #### Leer números de una línea
    `SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul)` es como `scanf`, pero lee de un texto: si la línea dice
    `COLOR 255 60 160`, deja los tres números en las variables y devuelve **3** (cuántos leyó). Si la línea dice otra
    cosa, devuelve menos, y no se usa.

    #### Cuando el otro se va
    Si el visitante cierra la conexión, `NET_ReadFromStreamSocket` devuelve **-1**. Ahí se cierra la conexión de este lado
    con `NET_DestroyStreamSocket` y se deja `cliente` en `NULL`: en un juego, es «el otro se fue».
    ''',
    para_que=r'''
    Todos los programas que hablan por la red tienen un buzón y un protocolo: los juegos en línea, los chats, las páginas
    web (que mandan sus encabezados de a líneas, igual que acá). En el próximo nodo, el Pong se manda su partido de a líneas.
    ''',
    errores=r'''
    **Glitch: creer que una lectura es un mensaje.** A veces anda (en la misma compu, los mensajes chicos suelen llegar
    enteros) y de golpe falla: una línea cortada a la mitad, un `sscanf` que no lee nada. Siempre buzón y `'\n'`.

    **El buzón adentro del bucle.** Se vacía en cada vuelta y se pierde el pedazo que esperaba su final.

    **Un `if` en vez de un `while` para sacar líneas.** Si llegan tres juntas, sale una por vuelta y el juego se va
    atrasando.

    **No mirar el -1.** El juego sigue esperando a alguien que ya se fue.
    ''',
    misiones=[
        dict(titulo='Llenar el buzón',
             carta='Buzón | n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, sizeof(buzon.datos) - buzon.largo) · n > 0: buzon.largo += n',
             criatura='glitch',
             escena=r'''
             Los pedazos del visitante llegan y se pierden: nadie los guarda. {mentor} pone una caja de madera debajo de la
             punta del cable. —Primero, que no se pierda nada. Todo lo que llegue, a la caja.
             ''',
             gheco=r'''
             Si hay alguien conectado, se lee y se guarda **al final** de lo que ya hay en el buzón:
             ```c
             int n = NET_ReadFromStreamSocket(cliente, buzon.datos + buzon.largo, (int)sizeof(buzon.datos) - buzon.largo);
             if (n > 0) {
                 buzon.largo += n;
             }
             ```
             - `buzon.datos + buzon.largo`: a partir de la primera letra libre.
             - El espacio libre es el tamaño del arreglo menos lo usado.
             - `buzon.largo += n` anota cuántas letras hay ahora.
             Abajo se ve cuántas letras hay en el buzón. El robot va a esperar a que el visitante mande todo.
             ''',
             desafio='Leé lo que llega y guardalo al final del buzón.',
             pasos=['Buscá `/* acá: leer lo que llegó y guardarlo al final del buzón */`.',
                    'Debajo, escribí la lectura y el `if` de la sugerencia.',
                    'Tocá **Jugar**: «EN EL BUZON» tiene que ir subiendo con cada pedazo. Después, **Comprobar**.'],
             eventos='cuadros 200', estado='textos',
             superarla=r'''
             «EN EL BUZON: 78 LETRAS». No se perdió ni una. Pero adentro de la caja está todo mezclado, y el Glitch se
             zambulle, feliz, en el montón de letras.
             ''',
             imagen=['Una caja de madera debajo de la punta de un cable que brilla, llenándose de letras de luz que caen.',
                     'Un bicho pixelado y chispeante se zambulle en el montón de letras, feliz.',
                     'Kira mira la caja con los brazos cruzados; Arcadia sonríe al lado.']),
        dict(titulo='Sacar líneas enteras',
             carta='Línea | buscar el \'\\n\' · memcpy la línea y \'\\0\' · memmove lo que sobra al principio · largo -= i + 1 · si no hay \'\\n\', esperar',
             escena=r'''
             —La regla es sencilla —dice {mentor}—: un mensaje termina donde termina el renglón. Lo que no tiene su final
             todavía, se queda en la caja esperando.
             ''',
             gheco=r'''
             En `sacarLinea`, se busca el primer `'\n'`. Si aparece en la posición `i`:
             ```c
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
             ```
             - Las `i` letras de antes del `'\n'` son la línea; `SDL_min` cuida que entre en `linea`.
             - `SDL_memmove` corre lo que viene después del `'\n'` al principio del buzón.
             - Se descuentan las letras que salieron, contando el `'\n'`.
             Va en lugar de los tres `(void)`. Como `buzon` es un puntero, se usa `->`. El robot va a esperar a que llegue
             todo.
             ''',
             desafio='Completá sacarLinea: si hay un salto de renglón, sacá la línea entera y dejá lo que sobra para después.',
             pasos=['Buscá `/* acá: buscar el \'\\n\'; si está, copiar la línea, cerrarla y correr lo que sobra al principio */`.',
                    'Borrá los tres renglones con `(void)` y escribí el `for` de la sugerencia.',
                    'Tocá **Jugar**: abajo tienen que aparecer las cinco líneas, enteras. Después, **Comprobar**.'],
             eventos='cuadros 200', estado='textos',
             superarla=r'''
             «LINEA 1: HOLA, SOY EL VISITANTE». Y abajo, en orden, cada mensaje entero, aunque haya llegado partido o pegado
             a otro. El Glitch sale de la caja sin nada que desordenar.
             ''',
             imagen=['Letras de luz que salen de una caja de madera ordenadas en renglones prolijos, como tarjetas.',
                     'Gheco acomoda las tarjetas de a una, con cuidado.',
                     'El bicho pixelado sale de la caja, desilusionado, sin nada que desordenar.']),
        dict(titulo='El color del visitante',
             carta='Leer números | SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3: leyó los tres',
             escena=r'''
             Entre los mensajes de Arcadia hay órdenes: «COLOR 255 60 160». —Un mensaje puede pedir algo —dice {mentor}—.
             Si dice COLOR, que el cuadrado se pinte de ese color.
             ''',
             gheco=r'''
             Para cada línea que sale del buzón, se intenta leer un color:
             ```c
             int rojo, verde, azul;
             if (SDL_sscanf(linea, "COLOR %d %d %d", &rojo, &verde, &azul) == 3) {
                 color[0] = rojo;
                 color[1] = verde;
                 color[2] = azul;
             }
             ```
             `SDL_sscanf` lee de un texto como `scanf` lee del teclado, y devuelve cuántos números leyó: si son 3, la línea
             era un color. Si la línea era otra cosa (como «CHAU»), no se toca nada. El robot va a mirar el cuadrado.
             ''',
             desafio='Si una línea dice COLOR con tres números, pintá el cuadrado con ese color.',
             pasos=['Buscá `/* acá: si la línea dice COLOR, leer los tres números y pintar el cuadrado */`.',
                    'Debajo, escribí el `SDL_sscanf` y el `if` de la sugerencia.',
                    'Tocá **Jugar**: el cuadrado tiene que ponerse rosa y después celeste. Después, **Comprobar**.'],
             eventos='cuadros 200', estado='pixel 560 340',
             superarla=r'''
             El cuadrado se pone rosa, y después celeste: Arcadia lo pinta desde la otra punta del salón. Kira le contesta
             con un baile delante de su máquina.
             ''',
             imagen=['Un cuadrado de luz en una pantalla de arcade que cambia de rosa a celeste.',
                     'Arcadia, lejos, aprieta botones en su máquina con picardía.',
                     'Kira baila contenta delante de su máquina; Gheco se ríe.']),
        dict(titulo='Se fue',
             carta='Se fue | n < 0: NET_DestroyStreamSocket(cliente), cliente = NULL, seFue = true',
             escena=r'''
             Arcadia apaga su máquina. La de Kira sigue igual, como si el visitante siguiera ahí. —Cuando alguien se va
             —dice {mentor}—, hay que darse cuenta. Si no, te quedás esperando a nadie.
             ''',
             gheco=r'''
             Cuando el otro cierra, leer devuelve **-1** (0 era «nada todavía»):
             ```c
             if (n < 0) {
                 NET_DestroyStreamSocket(cliente);
                 cliente = NULL;
                 seFue = true;
             }
             ```
             Va justo después de la lectura, porque usa su `n`. Se cierra la conexión de este lado y se anota que se fue,
             para mostrarlo. El robot va a esperar a que el visitante se vaya.
             ''',
             desafio='Si leer devuelve -1, cerrá la conexión y anotá que el visitante se fue.',
             pasos=['Buscá `/* acá: si leer dio -1, el visitante se fue: cerrar su conexión */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y esperá: tiene que aparecer «EL VISITANTE SE FUE». Después, **Comprobar**.'],
             eventos='cuadros 260', estado='textos',
             superarla=r'''
             «EL VISITANTE SE FUE», en rojo. Arcadia vuelve caminando desde la otra punta. —Ya saben hablar, entenderse y
             despedirse —dice—. Ahora, el partido.
             ''',
             imagen=['Una máquina de arcade apagada al fondo del salón y otra encendida adelante con un cartel rojo.',
                     'Arcadia vuelve caminando por el salón, con las manos en los bolsillos del chaleco.',
                     'Kira y Gheco esperan al lado de la máquina encendida.']),
    ],
)
