import motor
import n04

PLANTILLA = motor.crecer(motor.full(n04.PLANTILLA), [
    (r'''
    float vx, vy, espera;
    int puntosIzq, puntosDer;
} Partido;''', r'''
    float vx, vy, espera;
    int puntosIzq, puntosDer;
    int ganador;            /* 0: se sigue jugando · 1: ganó el anfitrión · 2: ganó el invitado */
    int listoIzq, listoDer; /* las dos cerraduras de la revancha: 1 si ese jugador apretó R */
} Partido;'''),
    (r'''
    p->puntosDer = 0;
}''', r'''
    p->puntosDer = 0;
    p->ganador = 0;
    p->listoIzq = 0;
    p->listoDer = 0;
}'''),
    (r'''
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{''', r'''
static void simular(Partido *p, int dirIzq, int dirDer, float dt)
{
    if (p->ganador != 0) {
        return;              /* el partido terminó: todo quieto hasta la revancha */
    }'''),
    (r'''
        p->vy = 60;
        p->espera = 1;
    }
}''', r'''
        p->vy = 60;
        p->espera = 1;
        //@ n1: acá: el primero que llega a 5 gana (1: el anfitrión, 2: el invitado)
        if (p->puntosIzq == 5) {
            p->ganador = 1;
        }
        if (p->puntosDer == 5) {
            p->ganador = 2;
        }
        //@ end
    }
}'''),
    (r'''
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer);''', r'''
    SDL_snprintf(estado, sizeof(estado), "S %.1f %.1f %.1f %.1f %d %d %d %d %d\n",
                 p->izq.y, p->der.y, p->pelota.x, p->pelota.y, p->puntosIzq, p->puntosDer,
                 p->ganador, p->listoIzq, p->listoDer);'''),
    (r'''
    SDL_sscanf(linea, "S %f %f %f %f %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer);''', r'''
    SDL_sscanf(linea, "S %f %f %f %f %d %d %d %d %d", &p->izq.y, &p->der.y, &p->pelota.x, &p->pelota.y,
               &p->puntosIzq, &p->puntosDer, &p->ganador, &p->listoIzq, &p->listoDer);'''),
    (r'''
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }''', r'''
        if (rol == ANFITRION && SDL_sscanf(linea, "I %d", &d) == 1) {
            *dirOtro = SDL_clamp(d, -1, 1);
        }
        if (rol == ANFITRION && SDL_strcmp(linea, "R") == 0) {
            p->listoDer = 1;                    /* la cerradura del invitado */
        }'''),
    (r'''
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        mandarEstado(conexion, p);''', r'''
        simular(p, dirMia, *dirOtro, dt);       /* el anfitrión es la paleta izquierda */
        //@ n3: acá: la revancha arranca solo cuando están las dos cerraduras
        if (p->ganador != 0 && p->listoIzq && p->listoDer) {
            empezar(p);
        }
        //@ else
        if (p->ganador != 0 && (p->listoIzq || p->listoDer)) {
            empezar(p);
        }
        //@ end
        mandarEstado(conexion, p);'''),
    (r'''
/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */''', r'''
/* Apretaste R al final: tu cerradura. El anfitrión la anota; el invitado se la pide al anfitrión */
static void revancha(Rol rol, NET_StreamSocket *conexion, Partido *p)
{
    if (rol == ANFITRION) {
        p->listoIzq = 1;
    }
    //@ n4: acá: si sos el invitado, mandale una línea con «R» al anfitrión
    if (rol == INVITADO) {
        NET_WriteToStreamSocket(conexion, "R\n", 2);
    }
    //@ else
    (void)conexion;
    //@ end
}

/* Tocar el timbre en «host». Devuelve la conexión, o NULL si nadie atendió */'''),
    (r'''
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40;''', r'''
/* El Campeón Invicto: no le pega con el medio de la paleta sino con la punta de arriba, para que salga torcida */
static int cpu(const Partido *p, SDL_FRect paleta)
{
    float centro = paleta.y + 40 - 28;'''),
    (r'''
    int dirOtro = 0;
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);''', r'''
    int dirOtro = 0;
    int quieto = 0;                      /* cuántas vueltas lleva terminado el partido */
    while (conexion != NULL && SDL_GetAtomicInt(&arcadiaSeVa) == 0) {
        if (p.ganador == 0) {
            quieto = 0;
        } else if (++quieto == 60) {
            revancha(rol, conexion, &p);     /* al segundo de terminar, el Campeón pide la revancha */
        }
        int mia = cpu(&p, rol == ANFITRION ? p.izq : p.der);'''),
    (r'''
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {''', r'''
                if (estado == JUGANDO && tecla == SDLK_R && partido.ganador != 0) {
                    revancha(rol, conexion, &partido);            /* tu cerradura */
                }
                if (estado == JUGANDO && tecla == SDLK_Q && arcadia != NULL) {'''),
    (r'''
            escribir(lapiz, 264, "3: PRACTICAR DE ANFITRION CONTRA ARCADIA");
            escribir(lapiz, 288, "4: PRACTICAR DE INVITADO CONTRA ARCADIA");''', r'''
            escribir(lapiz, 264, "3: DE ANFITRION CONTRA EL CAMPEON INVICTO");
            escribir(lapiz, 288, "4: DE INVITADO CONTRA EL CAMPEON INVICTO");'''),
    (r'''
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION''', r'''
            if (partido.ganador != 0) {
                SDL_SetRenderDrawColor(lapiz, 255, 220, 0, 255);
                //@ n2: acá: el cartel según quién sos vos: GANASTE o PERDISTE
                bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
                escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
                //@ else
                char cartel[32];
                SDL_snprintf(cartel, sizeof(cartel), "GANO EL JUGADOR %d", partido.ganador);
                escribir(lapiz, 200, cartel);
                //@ end
                if (arcadia != NULL) {
                    SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
                    escribir(lapiz, 216, "CONTRA EL CAMPEON INVICTO");
                }
                SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
                escribir(lapiz, 250, "R: REVANCHA (HACEN FALTA LAS DOS CERRADURAS)");
                escribir(lapiz, 274, partido.listoIzq ? "ANFITRION: LISTO" : "ANFITRION: FALTA");
                escribir(lapiz, 290, partido.listoDer ? "INVITADO: LISTO" : "INVITADO: FALTA");
            }
            SDL_SetRenderDrawColor(lapiz, 150, 140, 190, 255);
            escribir(lapiz, 464, rol == ANFITRION'''),
])

CAMPEON = 'Kira, Gheco, Arcadia, el Campeón Invicto'

NODO = dict(
    codigo='R10-N05', titulo='Jefe: El Campeón Invicto, del otro lado', tipo='jefe', criatura='glitch', padre='R10-N04',
    lugar='La Cancha de las Paletas',
    insignia='Sello de las Dos Compus',
    insignia_descripcion='Abriste el cajón de la red con sus dos cerraduras: un Pong para dos compus, con un servidor que decide, un protocolo de líneas, un buzón, un mismo programa para los dos lados, el aviso cuando el otro se va y una revancha que arranca solo cuando los dos están listos.',
    temas='juegos.red', usa='juegos.estados, juegos.ia, conc.hilos',
    plantilla=PLANTILLA,
    cronica=r'''
    Arcadia corre la lona de la máquina vieja de madera oscura: el **Campeón Invicto**, el que despertaron en la
    Cancha. Le sopla el polvo a un enchufe escondido detrás y lo conecta al cable del piso. La pantalla se enciende y
    las paletas se estiran, como quien se despereza. —Se acuerda de jugar —dice {mentor}—, pero nunca jugó desde otra
    máquina. Y el candado del cajón no se abre con un partido: se abre con la **revancha**, cuando los dos aprietan a la
    vez. Una cerradura de cada lado.

    Un **Glitch** viejo se mete en el cable, y el partido no termina nunca: los puntos suben y suben, 6, 7, 8.
    ''',
    objetivos=r'''
    Terminar el Pong para dos compus contra el Campeón Invicto: que el partido **termine** al llegar a 5, que cada
    pantalla diga **GANASTE** o **PERDISTE** según quién es, y una **revancha de dos cerraduras**: arranca solo cuando
    los dos aprietan R, y el invitado la **pide** por la red.
    ''',
    antes=r'''
    Toda la rama R10. De R02: el Campeón Invicto (N07) y el fin con revancha (N05).
    ''',
    explicacion=r'''
    #### El mensaje crece
    El estado suma tres números: `ganador` (0 mientras se juega, 1 si ganó el anfitrión, 2 si ganó el invitado) y las dos
    **cerraduras**, `listoIzq` y `listoDer` (1 si ese jugador ya apretó R):
    ```
    S 200.0 236.5 314.0 240.2 5 3 1 1 0
    ```
    `mandarEstado` y `leerEstado` ya los escriben y los leen, en el mismo orden. Así el invitado sabe quién ganó y qué
    cerraduras faltan, sin decidir nada.

    #### El que decide el final
    Como el anfitrión es el único que simula, es el único que decide cuándo termina: en `simular`, al llegar a 5. Cuando
    hay ganador, `simular` no mueve nada más.

    #### Cada uno ve su cartel
    Los dos reciben el mismo `ganador`, pero el cartel depende de **quién sos**: si sos el anfitrión, ganaste cuando
    `ganador == 1`; si sos el invitado, cuando `ganador == 2`. Es el mismo número, mirado desde cada lado.

    #### La revancha de dos cerraduras
    Un mensaje nuevo, del invitado al anfitrión: la línea `R`. Cuando el invitado aprieta R, la manda; cuando el
    anfitrión la recibe, anota `listoDer = 1`. Cuando el anfitrión aprieta R, anota `listoIzq = 1`. Y la revancha arranca
    recién cuando están **las dos**: si arrancara con una sola, el otro se encontraría con un partido empezado sin
    haberlo pedido.

    #### El Campeón
    Para practicar, el Campeón Invicto juega del otro lado, en un hilo, con el mismo `paso`. Juega pillo: no le pega con
    el medio de la paleta, sino con la punta, para que la pelota salga torcida. Al segundo de terminar, pide la revancha
    (su cerradura).
    ''',
    para_que=r'''
    Terminar una partida, mostrarle a cada uno su resultado y arrancar otra cuando todos dicen «listo» es lo que hace
    cualquier juego en línea entre partida y partida. Con eso, el Pong para dos compus está completo: bajalo y jugalo
    con alguien en otra compu.
    ''',
    errores=r'''
    **Glitch: que el invitado decida el final.** Si cada uno cuenta los puntos por su lado, uno puede ver que ganó y el
    otro que todavía se juega. Lo decide el anfitrión, y lo cuenta.

    **El mismo cartel para los dos.** «GANO EL JUGADOR 1» no le dice a nadie si ganó él. Se mira desde el papel de cada
    uno.

    **Revancha con una sola cerradura.** El otro se encuentra con un partido que arrancó sin él.

    **Mandar `R` sin `\n`.** El anfitrión nunca la saca del buzón: la línea no termina.
    ''',
    misiones=[
        dict(titulo='El partido termina',
             personajes=CAMPEON, criatura='glitch',
             carta='Final | en simular, al hacer un punto: puntosIzq == 5: ganador = 1 · puntosDer == 5: ganador = 2 · con ganador, simular no mueve nada',
             escena=r'''
             El Campeón juega desde su máquina y Kira, de invitada, desde la suya. 4 a 0, 5 a 0, 6 a 0… y el partido sigue.
             —Alguien tiene que decir que se terminó —dice {mentor}—. Y el que dice es el que manda: el anfitrión.
             ''',
             gheco=r'''
             En `simular`, después de un punto, se mira si alguno llegó a 5:
             ```c
             if (p->puntosIzq == 5) {
                 p->ganador = 1;
             }
             if (p->puntosDer == 5) {
                 p->ganador = 2;
             }
             ```
             `simular` ya no mueve nada cuando hay ganador, y `mandarEstado` ya le cuenta el `ganador` al invitado. El robot
             va a practicar de invitado (el 4) contra el Campeón, sin tocar nada, hasta el final.
             ''',
             desafio='En simular, cuando alguno llega a 5 puntos, anotá quién ganó.',
             pasos=['Buscá `/* acá: el primero que llega a 5 gana (1: el anfitrión, 2: el invitado) */`, en `simular`.',
                    'Debajo, escribí los dos `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá el 4 y dejá que el Campeón juegue: a los 5 puntos, el partido termina. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 4\ncuadros 1150', estado='textos',
             superarla=r'''
             0 a 5, y la pelota se queda quieta. El Campeón Invicto levanta las paletas como dos brazos. El Glitch del cable
             se queda sin puntos que inflar y sale por el enchufe, chispeando.
             ''',
             imagen=['Una máquina de arcade vieja de madera oscura con placa de bronce, conectada a un cable que brilla en el piso.',
                     'La pantalla del arcade de madera con las dos paletas levantadas como brazos, festejando.',
                     'Un bicho pixelado y chispeante sale de un enchufe, desilusionado; Kira mira el marcador.']),
        dict(titulo='Cada uno, su cartel',
             personajes=CAMPEON,
             carta='Cartel | gane = (rol == ANFITRION) ? ganador == 1 : ganador == 2 · gane ? "GANASTE" : "PERDISTE"',
             escena=r'''
             En las dos pantallas dice lo mismo: «GANO EL JUGADOR 1». Kira se rasca la cabeza. —¿Y yo quién era? —El mismo
             número —dice {mentor}—, pero cada uno lo mira desde su lado.
             ''',
             gheco=r'''
             En lugar de las tres líneas del cartel viejo:
             ```c
             bool gane = (rol == ANFITRION) ? partido.ganador == 1 : partido.ganador == 2;
             escribir(lapiz, 200, gane ? "GANASTE" : "PERDISTE");
             ```
             `(condición) ? a : b` es un `if` cortito que da un valor: si sos el anfitrión, ganaste si ganó el 1; si sos el
             invitado, si ganó el 2. El robot va a jugar de invitado contra el Campeón, hasta el final.
             ''',
             desafio='Al terminar, mostrá GANASTE o PERDISTE según el papel de cada uno.',
             pasos=['Buscá `/* acá: el cartel según quién sos vos: GANASTE o PERDISTE */`.',
                    'Reemplazá las tres líneas de abajo por las dos de la sugerencia.',
                    'Tocá **Jugar**, apretá el 4 y esperá el final: tiene que decir «PERDISTE». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 4\ncuadros 1150', estado='textos',
             superarla=r'''
             «PERDISTE», en la pantalla de Kira. Y en la del Campeón, aunque nadie la mire, «GANASTE». Kira se ríe: —Bueno,
             es el Campeón. Quiero la revancha.
             ''',
             imagen=['Dos pantallas de arcade enfrentadas con carteles distintos, uno que festeja y otro triste.',
                     'Kira se ríe y se arremanga, decidida a jugar otra vez.',
                     'Gheco le da una palmadita en la espalda a Kira.']),
        dict(titulo='Las dos cerraduras',
             personajes=CAMPEON,
             carta='Dos cerraduras | el anfitrión, en paso: ganador != 0 && listoIzq && listoDer → empezar(p) · con una sola, no',
             escena=r'''
             Al segundo de terminar, el Campeón aprieta su R y el partido arranca solo, sin Kira. —Así no se abre el candado
             —dice {mentor}—. Una cerradura de cada lado: la revancha arranca cuando están **las dos**.
             ''',
             gheco=r'''
             En `paso`, donde el anfitrión mira si arranca la revancha, cambiá el `||` («o») por `&&` («y»):
             ```c
             if (p->ganador != 0 && p->listoIzq && p->listoDer) {
                 empezar(p);
             }
             ```
             Con `||` alcanzaba con una cerradura; con `&&` hacen falta las dos. Abajo del cartel se ve cuál falta. El robot
             va a jugar de invitado contra el Campeón y no va a apretar nada.
             ''',
             desafio='Hacé que la revancha arranque solo cuando los dos apretaron R.',
             pasos=['Buscá `/* acá: la revancha arranca solo cuando están las dos cerraduras */`, en `paso`.',
                    'Reemplazá el `if` de abajo por el de la sugerencia.',
                    'Tocá **Jugar**, apretá el 4 y esperá el final: tiene que decir «INVITADO: FALTA». Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 4\ncuadros 1300', estado='textos',
             superarla=r'''
             «ANFITRION: LISTO», «INVITADO: FALTA». El Campeón espera, con la paleta levantada. En el cajón de la red, una de
             las dos cerraduras ya hizo clic; la otra espera la mano de Kira.
             ''',
             imagen=['Un candado antiguo de dos cerraduras con una ya abierta y brillando, sobre un cajón de madera.',
                     'La máquina de arcade de madera oscura con una paleta levantada, como quien espera.',
                     'Kira acerca la mano a un botón grande de su máquina.']),
        dict(titulo='Pedir la revancha',
             personajes=CAMPEON, recompensa='xp 20, monedas 5', item='Cable de las Dos Puntas',
             carta='Pedir | el invitado, al apretar R: NET_WriteToStreamSocket(conexion, "R\\n", 2) · el anfitrión la recibe: listoDer = 1',
             escena=r'''
             Kira aprieta la R y no pasa nada: su máquina es la invitada, y la cerradura está del lado del anfitrión. —Pedila
             —dice {mentor}—. Por el cable, como todo.
             ''',
             gheco=r'''
             En `revancha`, en lugar de `(void)conexion;`:
             ```c
             if (rol == INVITADO) {
                 NET_WriteToStreamSocket(conexion, "R\n", 2);
             }
             ```
             Son dos letras: la R y el `\n` que cierra la línea. El anfitrión ya la saca del buzón y anota la cerradura del
             invitado. El robot va a jugar de invitado contra el Campeón y apretar la R al final.
             ''',
             desafio='Si sos el invitado, al apretar R mandale al anfitrión una línea con R.',
             pasos=['Buscá `/* acá: si sos el invitado, mandale una línea con «R» al anfitrión */`, en `revancha`.',
                    'Borrá el `(void)conexion;` y escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, apretá el 4, esperá el final y apretá la R: tiene que arrancar otro partido. Después, **Comprobar**.'],
             eventos='cuadros 10\ntecla 4\ncuadros 1300\ntecla R\ncuadros 30', estado='textos',
             superarla=r'''
             Kira aprieta la R, la línea viaja por el cable y las dos cerraduras hacen clic a la vez. El partido arranca 0 a
             0, y el cajón de la red se abre solo, con un suspiro de polvo.

             Adentro hay un cable viejo, trenzado de cobre y vidrio, con un enchufe en cada punta: el **Cable de las Dos
             Puntas**. Atado con un hilo, un papel con la letra del Vidriero: «Dejé una puerta abierta, escuchando en un
             puerto. Si llegás hasta acá, ya sabés tocar el timbre».

             {mentor} lo lee dos veces y mira hacia el centro de la ciudad, donde el Castillo del Vidriero tiene una ventana
             encendida desde hace treinta años. —Algo espera del otro lado —dice—. Como un servidor.
             ''',
             imagen=['Un cable antiguo trenzado de cobre y vidrio con un enchufe en cada punta, dentro de un cajón de madera abierto.',
                     'Un papel viejo atado con hilo, con letra cursiva, en la mano de Arcadia.',
                     'Kira, Arcadia y Gheco miran por una ventana hacia un castillo de vidrio con una sola ventana encendida a lo lejos.']),
    ],
)
