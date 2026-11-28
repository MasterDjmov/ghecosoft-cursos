import motor
import n03

PLANTILLA = motor.crecer(motor.full(n03.PLANTILLA), [
    ('''
    return false;
}
''', '''
    return false;
}

#define ENEMIGOS 4

struct Enemigo {
    SDL_FRect caja;
    float vx;      /* hacia dónde camina: negativo, a la izquierda */
    bool vivo;
};
'''),
    ('''
    int fichas = 0;''', '''
    int fichas = 0;
    struct Enemigo enemigos[ENEMIGOS];
    int cuantos = 0;                     /* cuántos enemigos tiene el nivel: uno por cada E del mapa */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            if (MAPA[f][c] == 'E' && cuantos < ENEMIGOS) {
                enemigos[cuantos].caja = (SDL_FRect){ c * TILE + 4, f * TILE + 8, 24, 24 };
                enemigos[cuantos].vx = -60;
                enemigos[cuantos].vivo = true;
                cuantos++;
            }
        }
    }
    int energia = 5;
    float herida = 0;    /* los segundos que le quedan de parpadeo: mientras parpadea, nada la lastima */'''),
    ('''
            fichas++;
        }''', '''
            fichas++;
        }

        herida -= dt;
        for (int i = 0; i < cuantos; i++) {
            struct Enemigo *e = &enemigos[i];   /* e apunta al enemigo i */
            if (!e->vivo) {
                continue;
            }
            //@ n1: acá: cada Resortín camina
            e->caja.x += e->vx * dt;
            //@ end
            //@ n2: acá: si choca con un bloque, vuelve y da media vuelta
            if (toca(e->caja, '#')) {
                e->caja.x -= e->vx * dt;
                e->vx = -e->vx;
            }
            //@ end
            //@ n3: acá: si adelante no hay piso, da media vuelta
            SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
            if (!toca(adelante, '#')) {
                e->vx = -e->vx;
            }
            //@ end
            //@ n4: acá: si toca a Latita, ella pierde energía y salta para atrás
            if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                energia--;
                herida = 1.5f;
                vy = -350;
            }
            //@ end
        }'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);''', '''
        SDL_SetRenderDrawColor(lapiz, 230, 90, 140, 255);   /* los Resortines */
        for (int i = 0; i < cuantos; i++) {
            if (enemigos[i].vivo) {
                SDL_FRect resortin = enemigos[i].caja;
                resortin.x -= camara;
                SDL_RenderFillRect(lapiz, &resortin);
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita: si está herida, parpadea */
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);''', '''
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);'''),
])

NODO = dict(
    codigo='R08-N04', titulo='Los Resortines', criatura='atraviesaparedes', padre='R08-N03',
    lugar='La Montaña Rusa',
    temas='juegos.ia', usa='col.registros, mem.punteros, juegos.colisiones, juegos.camara',
    plantilla=PLANTILLA,
    cronica='''
    En el mapa hay unas letras `E` que nadie dibuja. —Son los **Resortines** —dice {mentor}—, los ayudantes del Robot
    Maestro: unos robotitos con un resorte en lugar de piernas, que patrullan la montaña de acá para allá. No son malos,
    pero son muy distraídos: si te chocan, te hacen saltar. Kira los pone en el juego y salen caminando… derecho hacia
    afuera del nivel, atravesando todo. El **Atraviesaparedes** encontró otra puerta.
    ''',
    objetivos='''
    Poner a los **Resortines** del mapa en un arreglo de `struct`, hacerlos **caminar**, que den **media vuelta** al
    chocar con un bloque y al llegar al **borde** de una plataforma, y que si tocan a Latita le saquen **energía** y la
    hagan parpadear.
    ''',
    antes='''
    El nodo anterior. De R07: un arreglo de `struct` y un puntero a cada uno (N03). De R06: el parpadeo y el golpe
    (N05).
    ''',
    explicacion='''
    #### Los enemigos salen del mapa
    Cada `E` del mapa es un Resortín. Al empezar, dos `for` recorren el mapa y, por cada `E`, llenan el próximo lugar del
    arreglo `enemigos` y suman uno a `cuantos`. `(SDL_FRect){ x, y, ancho, alto }` arma una caja ahí mismo, para
    guardarla de una vez. Así, para agregar un enemigo al nivel, alcanza con escribir una `E`.

    #### Patrullar
    Cada Resortín camina con su `vx`. Como Latita, si al moverse quedó adentro de un bloque, vuelve; pero además **da
    media vuelta**: `vx = -vx`. Con eso va y viene entre dos paredes.

    #### No caerse de las plataformas
    Un Resortín arriba de una plataforma llegaría al borde y seguiría caminando por el aire. Antes de seguir, se fija si
    hay piso **adelante**: arma un puntito justo debajo de su pie de adelante (el de la derecha si va a la derecha, el de
    la izquierda si va a la izquierda) y le pregunta a `toca` si es un bloque. Si no hay bloque, media vuelta.

    #### La energía y el parpadeo
    Si un Resortín toca a Latita, ella pierde un punto de energía, da un saltito para atrás (`vy = -350`) y parpadea un
    segundo y medio. Mientras parpadea (`herida > 0`), nada la lastima: si no, un mismo Resortín le sacaría energía en
    cada cuadro.
    ''',
    para_que='''
    Ir y venir dando media vuelta en las paredes y en los bordes es la manera de moverse de la mayoría de los enemigos de
    los juegos de plataformas. Con dos preguntas, chocar y mirar adelante, ya parecen tener cabeza.
    ''',
    errores='''
    **Mirar el piso debajo del medio.** Cuando el medio llega al borde, ya tiene medio cuerpo en el aire: se mira debajo
    del pie **de adelante**.

    **Olvidarse del lado.** Si siempre se mira a la derecha, al ir a la izquierda se cae igual.

    **Perder toda la energía de un golpe.** Sin `herida`, un Resortín que la toca resta energía 60 veces por segundo.

    **Atraviesaparedes: no dar media vuelta.** Si solo vuelve atrás, se queda pegado a la pared para siempre.
    ''',
    misiones=[
        dict(titulo='A patrullar',
             carta='Caminar | e->caja.x += e->vx * dt',
             escena='''
             Los Resortines están en el nivel, rosados y con su resorte, pero quietos como estatuas. —Están esperando la
             orden —dice {mentor}—: a caminar.
             ''',
             gheco='''
             Ya está el arreglo `enemigos`, lleno desde las `E` del mapa, y el `for` que pasa por cada uno con un puntero
             `e`. Cada uno camina con su `vx` (empiezan en -60: a la izquierda):
             ```c
             e->caja.x += e->vx * dt;
             ```
             `e->caja.x` es la `x` de la caja del enemigo al que apunta `e`. El robot va a esperar un segundo.
             ''',
             desafio='Hacé que cada Resortín camine con su velocidad.',
             pasos=['Buscá el comentario `/* acá: cada Resortín camina */` (en el `for` de los enemigos).',
                    'Debajo, escribí el renglón de la sugerencia.',
                    'Tocá **Jugar** y mirá a los Resortines. Después, **Comprobar**.'],
             eventos='cuadros 60', estado='pixel 210 400',
             superarla='''
             Los Resortines arrancan a caminar, boing, boing… y se van derecho, atravesando paredes y saliendo por el borde.
             Uno se pierde por la izquierda de la pantalla.
             ''',
             imagen=['La pantalla de la máquina con robotitos rosados con un resorte en lugar de piernas, caminando por el nivel de madera.',
                     'Kira se ríe; Arcadia mira, curiosa.',
                     'Gheco rebota en la palma de Arcadia imitando el resorte.']),
        dict(titulo='Media vuelta',
             carta='Pared | si toca(e->caja, \'#\'): e->caja.x -= e->vx * dt · e->vx = -e->vx',
             escena='''
             El Resortín del piso atraviesa la pared de la izquierda y se va del nivel. —Que vuelva —dice {mentor}—. Que
             choque y pegue la vuelta.
             ''',
             gheco='''
             Como Latita: si después de moverse quedó adentro de un bloque, vuelve. Y además cambia de dirección:
             ```c
             if (toca(e->caja, '#')) {
                 e->caja.x -= e->vx * dt;   /* vuelve a donde estaba */
                 e->vx = -e->vx;            /* media vuelta */
             }
             ```
             `-e->vx`: si iba a -60 pasa a 60, y al revés. El robot va a esperar que llegue a la pared.
             ''',
             desafio='Hacé que un Resortín que choca con un bloque vuelva atrás y dé media vuelta.',
             pasos=['Buscá `/* acá: si choca con un bloque, vuelve y da media vuelta */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y mirá cómo vuelve. Después, **Comprobar**.'],
             eventos='cuadros 300', estado='pixel 110 400',
             superarla='''
             El Resortín llega a la pared, rebota con un «boing» y vuelve caminando. Va y viene, va y viene, como un
             guardia aburrido.
             ''',
             imagen=['La pantalla de la máquina con un robotito rosado de resorte rebotando contra una pared de madera, con una flecha curva de vuelta.',
                     'Una criatura de gelatina translúcida, encerrada, mira desde adentro del vidrio con fastidio.',
                     'Kira aplaude; Gheco hace de guardia con un palito al hombro.']),
        dict(titulo='El borde',
             carta='Mirar adelante | adelante = un puntito debajo del pie de adelante · si !toca(adelante, \'#\'): e->vx = -e->vx',
             escena='''
             El Resortín de la plataforma llega al borde… y sigue caminando por el aire, tan tranquilo. —Distraído —dice
             {mentor}—. Antes de dar un paso, hay que mirar si hay piso.
             ''',
             gheco='''
             Un puntito de 1 × 1 justo debajo del pie **de adelante**: si va a la derecha, el borde derecho de la caja; si
             va a la izquierda, un píxel antes del borde izquierdo:
             ```c
             SDL_FRect adelante = { e->vx > 0 ? e->caja.x + e->caja.w : e->caja.x - 1, e->caja.y + e->caja.h, 1, 1 };
             if (!toca(adelante, '#')) {     /* ¿no hay piso adelante? */
                 e->vx = -e->vx;
             }
             ```
             `condición ? a : b` elige `a` si la condición es verdadera y `b` si no: es un `if` chiquito, dentro de una
             cuenta. El robot va a mirar la plataforma un rato.
             ''',
             desafio='Hacé que un Resortín dé media vuelta si adelante de su pie no hay piso.',
             pasos=['Buscá `/* acá: si adelante no hay piso, da media vuelta */`.',
                    'Debajo, escribí el puntito `adelante` y el `if` de la sugerencia.',
                    'Tocá **Jugar** y mirá al Resortín de la plataforma. Después, **Comprobar**.'],
             eventos='cuadros 300', estado='pixel 205 305',
             superarla='''
             El Resortín llega al borde de la plataforma, mira para abajo, se asusta un poquito y pega la vuelta. Va y viene
             sin caerse nunca. Gheco le hace un saludo militar.
             ''',
             imagen=['La pantalla de la máquina con un robotito rosado de resorte frenando en el borde de una plataforma de madera en el aire.',
                     'Kira suspira aliviada; Arcadia sonríe.',
                     'Gheco hace un saludo militar al robotito de la pantalla.']),
        dict(titulo='El choque',
             carta='Golpe | si herida <= 0 y SDL_HasRectIntersectionFloat(&e->caja, &latita): energia--, herida = 1.5, vy = -350',
             escena='''
             Un Resortín pasa por arriba de Latita y no pasa nada: ni un empujón. —Son distraídos —dice {mentor}—, pero si te
             chocan, te hacen saltar. Y eso cansa.
             ''',
             gheco='''
             Si un Resortín toca a Latita (y ella no está parpadeando), pierde energía, salta para atrás y parpadea:
             ```c
             if (herida <= 0 && SDL_HasRectIntersectionFloat(&e->caja, &latita)) {
                 energia--;
                 herida = 1.5f;     /* segundo y medio de parpadeo */
                 vy = -350;         /* el saltito del susto */
             }
             ```
             `herida` ya baja con `dt` y el parpadeo ya se dibuja. Sin `herida <= 0`, la tocaría 60 veces por segundo. El
             robot va a quedarse quieto y esperar al Resortín.
             ''',
             desafio='Hacé que si un Resortín toca a Latita, ella pierda energía, salte para atrás y parpadee.',
             pasos=['Buscá `/* acá: si toca a Latita, ella pierde energía y salta para atrás */`.',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y dejate chocar. Después, **Comprobar**.'],
             eventos='cuadros 200', estado='textos',
             superarla='''
             ¡Boing! El Resortín choca a Latita, que da un saltito y parpadea, y la energía baja a 4. El Resortín sigue
             caminando como si nada, silbando. —Distraído —repite Arcadia.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata dando un saltito de susto, parpadeando, al lado de un robotito rosado de resorte.',
                     'Kira hace una mueca; Arcadia se ríe con la mano en la boca.',
                     'Gheco da un saltito de susto en el hombro de Kira.']),
    ],
)
