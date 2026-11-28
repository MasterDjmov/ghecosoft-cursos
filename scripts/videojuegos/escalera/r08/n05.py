import motor
import n04

PLANTILLA = motor.crecer(motor.full(n04.PLANTILLA), [
    ('''
    bool vivo;
};
''', '''
    bool vivo;
};

#define BALAS 3

struct Bala {
    float x, y;
    float vx;
    bool viva;
};
'''),
    ('''
    float herida = 0;''', '''
    float herida = 0;
    int mira = 1;                        /* hacia dónde mira: 1 a la derecha, -1 a la izquierda */
    struct Bala balas[BALAS] = { 0 };    /* todas apagadas */
    int puntos = 0;'''),
    ('''
                vy = vy * 0.4f;
            }''', '''
                vy = vy * 0.4f;
            }
            //@ n2: acá: con la X dispara: busca una bala apagada y la prende en el cañón
            if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                for (int b = 0; b < BALAS; b++) {
                    if (!balas[b].viva) {
                        balas[b].x = latita.x + (mira > 0 ? latita.w : -8);
                        balas[b].y = latita.y + 10;
                        balas[b].vx = mira * 500;
                        balas[b].viva = true;
                        break;
                    }
                }
            }
            //@ end'''),
    ('''
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
        }''', '''
        if (teclas[SDL_SCANCODE_LEFT]) {
            vx = -VELOCIDAD;
            //@ n1: acá: mira a la izquierda
            mira = -1;
            //@ end
        }
        if (teclas[SDL_SCANCODE_RIGHT]) {
            vx = VELOCIDAD;
            //@ n1: acá: mira a la derecha
            mira = 1;
            //@ end
        }'''),
    ('''
                vy = -350;
            }
        }''', '''
                vy = -350;
            }
        }

        for (int b = 0; b < BALAS; b++) {
            if (!balas[b].viva) {
                continue;
            }
            //@ n3: acá: la bala avanza; si sale de la ventana o choca con un bloque, se apaga
            balas[b].x += balas[b].vx * dt;
            SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
            if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                balas[b].viva = false;
            }
            //@ end
            //@ n4: acá: si la bala toca a un Resortín, los dos se apagan y suma 100 puntos
            for (int i = 0; i < cuantos; i++) {
                if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                    balas[b].viva = false;
                    enemigos[i].vivo = false;
                    puntos += 100;
                }
            }
            //@ end
        }'''),
    ('''
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
        }''', '''
        if (herida <= 0 || (int)(herida * 10) % 2 == 0) {
            SDL_RenderFillRect(lapiz, &dibujo);
            SDL_SetRenderDrawColor(lapiz, 40, 140, 130, 255);   /* el cañoncito, del lado al que mira */
            SDL_FRect canon = { dibujo.x + (mira > 0 ? latita.w : -8), dibujo.y + 10, 8, 8 };
            SDL_RenderFillRect(lapiz, &canon);
        }
        SDL_SetRenderDrawColor(lapiz, 255, 240, 120, 255);   /* las balas */
        for (int b = 0; b < BALAS; b++) {
            if (balas[b].viva) {
                SDL_FRect bala = { balas[b].x - camara, balas[b].y, 8, 8 };
                SDL_RenderFillRect(lapiz, &bala);
            }
        }'''),
    ('''
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);''', '''
        SDL_RenderDebugTextFormat(lapiz, 500, 20, "ENERGIA %d", energia);
        SDL_RenderDebugTextFormat(lapiz, 260, 20, "PUNTOS %d", puntos);'''),
])

NODO = dict(
    codigo='R08-N05', titulo='El cañoncito', criatura='fuga_texturas', padre='R08-N04',
    lugar='La Montaña Rusa',
    temas='col.registros', usa='col.arrays, juegos.colisiones, juegos.camara, juegos.entrada',
    plantilla=PLANTILLA,
    cronica='''
    Latita tiene un brazo que nunca usa: un cañoncito de lata, chiquito, que tira burbujas de luz. —Las burbujas no
    lastiman —explica {mentor}—: a los Resortines los hacen dormir una siesta. Kira prueba el botón y… la máquina se
    traba un poquito, y otro poquito más. Cada disparo arma una burbuja nueva y nadie la borra nunca: la **Fuga de
    Texturas** se las está comiendo en la oscuridad.
    ''',
    objetivos='''
    Que Latita **mire** hacia donde camina, que **dispare** con la X usando un arreglo de balas que se **reusan**, que las
    balas **se apaguen** al salir de la ventana o chocar, y que **duerman** a los Resortines que tocan.
    ''',
    antes='''
    El nodo anterior. De R06: las piletas de balas con `viva` y el `break` (N02).
    ''',
    explicacion='''
    #### Hacia dónde mira
    Hasta ahora Latita no tenía frente. `mira` vale 1 si mira a la derecha y -1 si mira a la izquierda; cambia cuando
    camina y se queda como estaba cuando se para. El cañoncito se dibuja de ese lado.

    #### Las balas: una pileta
    Como en el juego de naves: tres balas en un arreglo, cada una con `viva`. Disparar es buscar la primera **apagada**,
    ponerla en el cañón, darle velocidad hacia donde mira (`mira * 500`) y prenderla; el `break` corta la búsqueda para
    no prender las tres juntas. Si las tres están volando, no sale nada: hay que esperar.

    #### Apagarlas a tiempo
    Una bala que sale de la **ventana** (no del nivel: con la cámara, la ventana va de `camara` a `camara + 640`) o que
    choca con un bloque se apaga y queda libre para el próximo disparo. Si no se apagara nunca, a los tres disparos se
    acabarían las balas.

    #### Dormir a un Resortín
    Para cada bala viva y cada Resortín despierto, si las cajas se tocan, los dos se apagan y suma 100 puntos. Son dos
    `for`, uno adentro del otro: todas las balas contra todos los Resortines.
    ''',
    para_que='''
    Reusar un puñado de balas en lugar de crear una nueva en cada disparo es como trabajan los juegos que tiran mucho:
    la memoria no crece y el juego no se traba nunca.
    ''',
    errores='''
    **Disparar sin `break`.** Se prenden las tres balas juntas, una arriba de la otra.

    **Apagarla al salir del nivel.** Con la cámara, una bala puede seguir viva mucho después de salir de la ventana, y
    las balas se acaban sin que se vea por qué.

    **Mirar solo cuando camina a la derecha.** Si `mira` no cambia a -1, siempre dispara para el mismo lado.

    **Fuga de Texturas: no apagar nunca.** Las balas quedan volando fuera de la pantalla para siempre y no se puede
    volver a disparar.
    ''',
    misiones=[
        dict(titulo='Mirar',
             carta='Frente | flecha izquierda: mira = -1 · flecha derecha: mira = 1',
             escena='''
             Kira lleva a Latita para la izquierda… y el cañoncito sigue del lado derecho, apuntando para atrás. —Latita
             tiene que mirar hacia donde va —dice {mentor}.
             ''',
             gheco='''
             Adentro de cada `if` de las flechas, además de la velocidad, se anota hacia dónde mira:
             ```c
             if (teclas[SDL_SCANCODE_LEFT]) {
                 vx = -VELOCIDAD;
                 mira = -1;
             }
             if (teclas[SDL_SCANCODE_RIGHT]) {
                 vx = VELOCIDAD;
                 mira = 1;
             }
             ```
             Cuando suelta las flechas, `mira` se queda como estaba: sigue mirando para el último lado. El cañoncito ya se
             dibuja del lado de `mira`. El robot va a caminar un poquito a la izquierda.
             ''',
             desafio='Hacé que Latita mire hacia el lado al que camina.',
             pasos=['Buscá los dos comentarios `/* acá: mira a la izquierda */` y `/* acá: mira a la derecha */`.',
                    'Debajo de cada uno, escribí `mira = -1;` o `mira = 1;`.',
                    'Tocá **Jugar** y caminá para los dos lados. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Izquierda\ncuadros 5\nsoltar Izquierda\ncuadros 2', estado='pixel 42 400',
             superarla='''
             Latita da media vuelta y el cañoncito queda adelante, del lado del que camina. Cuando se para, sigue mirando
             para el mismo lado, atenta.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata mirando a la izquierda, con su cañoncito adelante.',
                     'Kira gira la cabeza para el mismo lado que Latita; Arcadia sonríe.',
                     'Gheco gira en la palma de Arcadia mirando para el otro lado.']),
        dict(titulo='Burbujas de luz',
             carta='Disparo | X: for b: si !balas[b].viva: x en el cañón, y, vx = mira * 500, viva = true, break',
             escena='''
             El cañoncito está listo, pero la X no hace nada. —Tres burbujas —dice {mentor}—, siempre las mismas. Cuando
             disparás, sale la primera que esté libre.
             ''',
             gheco='''
             En los eventos, con la X se busca una bala **apagada** y se la prende en el cañón:
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN && evento.key.key == SDLK_X) {
                 for (int b = 0; b < BALAS; b++) {
                     if (!balas[b].viva) {
                         balas[b].x = latita.x + (mira > 0 ? latita.w : -8);   /* en el cañón */
                         balas[b].y = latita.y + 10;
                         balas[b].vx = mira * 500;                            /* hacia donde mira */
                         balas[b].viva = true;
                         break;                                               /* una sola */
                     }
                 }
             }
             ```
             Por ahora la burbuja queda quieta en el cañón: la hacemos volar en la que viene. El robot va a apretar la X.
             ''',
             desafio='Hacé que con la X se prenda una bala apagada en el cañón de Latita.',
             pasos=['Buscá `/* acá: con la X dispara: busca una bala apagada y la prende en el cañón */` (en el `while` de los eventos).',
                    'Debajo, escribí el `if` con el `for` de la sugerencia.',
                    'Tocá **Jugar** y apretá la X. Después, **Comprobar**.'],
             eventos='cuadros 60\ntecla X\ncuadros 3', estado='buscar #fff078',
             superarla='''
             En la punta del cañoncito aparece una burbuja de luz amarilla, quieta, flotando. Kira aprieta la X dos veces
             más: aparecen dos burbujas más, una adentro de la otra. A la cuarta, nada.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata y una burbuja de luz amarilla quieta en la punta de su cañoncito.',
                     'Kira aprieta un botón con una X dibujada; Arcadia cuenta tres con los dedos.',
                     'Gheco sopla una burbuja de jabón de juguete.']),
        dict(titulo='Que vuelen',
             carta='Avanzar y apagar | x += vx * dt · si sale de la ventana (camara … camara + 640) o toca un bloque: viva = false',
             criatura='fuga_texturas',
             escena='''
             Las tres burbujas están quietas en el cañón y la cuarta no sale. En la oscuridad del costado, la Fuga de
             Texturas se relame. —Tienen que volar —dice {mentor}—, y apagarse cuando se van, para volver a usarlas.
             ''',
             gheco='''
             En el `for` de las balas, cada una viva avanza con su `vx`. Si salió de la **ventana** o chocó con un bloque, se
             apaga:
             ```c
             balas[b].x += balas[b].vx * dt;
             SDL_FRect caja = { balas[b].x, balas[b].y, 8, 8 };
             if (balas[b].x < camara - 8 || balas[b].x > camara + 640 || toca(caja, '#')) {
                 balas[b].viva = false;
             }
             ```
             La ventana va de `camara` a `camara + 640`: se mira contra la ventana, no contra el nivel. El robot va a
             disparar y mirar enseguida.
             ''',
             desafio='Hacé que cada bala avance y se apague si sale de la ventana o choca con un bloque.',
             pasos=['Buscá `/* acá: la bala avanza; si sale de la ventana o choca con un bloque, se apaga */`.',
                    'Debajo, escribí el avance, la `caja` y el `if` de la sugerencia.',
                    'Tocá **Jugar** y disparé muchas veces: nunca se tienen que acabar. Después, **Comprobar**.'],
             eventos='cuadros 60\ntecla X\ncuadros 4', estado='buscar #fff078',
             superarla='''
             Las burbujas salen volando, chocan contra el escalón y se apagan con un «plop». Kira dispara diez, veinte,
             cincuenta veces: nunca se acaban. La Fuga de Texturas se queda sin nada que comer y se va, refunfuñando.
             ''',
             imagen=['La pantalla de la máquina con burbujas de luz amarilla volando en fila desde el cañoncito del robotito de lata.',
                     'Una criatura de humo oscuro con forma de gotas se aleja enojada por el costado de la máquina.',
                     'Kira aprieta el botón muchas veces, divertida; Gheco atrapa una burbuja de jabón.']),
        dict(titulo='La siesta',
             carta='Bala contra Resortín | for i: si viva y vivo y se tocan: bala y Resortín apagados, puntos += 100',
             escena='''
             Las burbujas atraviesan a los Resortines como si fueran de aire. —Cuando una burbuja de luz toca a un Resortín
             —dice {mentor}—, se duerme una siesta. Y eso vale puntos.
             ''',
             gheco='''
             Adentro del `for` de las balas, otro `for` con todos los Resortines. Si la bala está viva, el Resortín
             despierto y se tocan, los dos se apagan:
             ```c
             for (int i = 0; i < cuantos; i++) {
                 if (balas[b].viva && enemigos[i].vivo && SDL_HasRectIntersectionFloat(&caja, &enemigos[i].caja)) {
                     balas[b].viva = false;
                     enemigos[i].vivo = false;     /* a dormir la siesta */
                     puntos += 100;
                 }
             }
             ```
             `balas[b].viva` se pregunta de nuevo porque, si ya durmió a uno, la bala está apagada y no puede dormir a otro.
             El robot va a disparar al Resortín del piso.
             ''',
             desafio='Hacé que una bala que toca a un Resortín se apague, lo duerma y sume 100 puntos.',
             pasos=['Buscá `/* acá: si la bala toca a un Resortín, los dos se apagan y suma 100 puntos */`.',
                    'Debajo, escribí el `for` con el `if` de la sugerencia.',
                    'Tocá **Jugar** y dormí a los Resortines. Después, **Comprobar**.'],
             eventos='cuadros 60\ntecla X\ncuadros 40', estado='textos',
             superarla='''
             La burbuja toca al Resortín, que bosteza, se acurruca y desaparece con un «zzz». Arriba, los puntos dicen 100.
             Kira duerme al de la plataforma de un salto y un disparo. —Siesta para todos —dice Arcadia.
             ''',
             imagen=['La pantalla de la máquina con un robotito rosado de resorte bostezando y quedándose dormido, rodeado de una burbuja de luz.',
                     'Kira festeja con el puño en alto; Arcadia se ríe.',
                     'Gheco se hace el dormido con una almohadita de juguete.']),
    ],
)
