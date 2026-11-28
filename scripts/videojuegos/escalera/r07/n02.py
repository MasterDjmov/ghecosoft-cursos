import motor
import n01

FLECHAS = '''            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { dx = 0; dy = -1; }
                if (evento.key.key == SDLK_DOWN) { dx = 0; dy = 1; }
                if (evento.key.key == SDLK_LEFT) { dx = -1; dy = 0; }
                if (evento.key.key == SDLK_RIGHT) { dx = 1; dy = 0; }
            }'''

PLANTILLA = motor.crecer(motor.full(n01.PLANTILLA), [
    ('''
    int dy = 0;
    float reloj = 0;''', '''
    int dy = 0;
    //@ n2+
    int qdx = 0;   /* hacia dónde QUIERE ir: la última flecha que se apretó */
    int qdy = 0;
    //@ end
    int puntos = 0;
    float reloj = 0;'''),
    ('\n' + FLECHAS, '''
            //@ n2: acá: las flechas guardan hacia dónde quiere ir; dobla cuando se pueda
            if (evento.type == SDL_EVENT_KEY_DOWN) {
                if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
            }
            //@ else
''' + FLECHAS + '''
            //@ end'''),
    ('''
            reloj -= paso;
            int nx''', '''
            reloj -= paso;
            //@ n2: acá: si hacia donde quiere ir no hay pared, dobla
            if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                dx = qdx;
                dy = qdy;
            }
            //@ end
            int nx'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);''', '''
        //@ n1: acá: si en la casilla del farolito hay una chispa, se la come y suma 10 puntos
        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        //@ end

        SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
        SDL_RenderClear(lapiz);'''),
    ('''
        SDL_RenderFillRect(lapiz, &farolito);''', '''
        SDL_RenderFillRect(lapiz, &farolito);
        //@ n3: acá: la boca: un cuadradito oscuro corrido hacia donde va
        if (dx != 0 || dy != 0) {
            SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
            SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);
            SDL_RenderFillRect(lapiz, &boca);
        }
        //@ end
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        //@ n1: acá: mostrar los puntos arriba
        SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
        //@ end
        //@ n4: acá: contar las chispas que quedan y mostrarlas
        int quedan = 0;
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (chispa[f][c]) {
                    quedan++;
                }
            }
        }
        SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
        //@ end'''),
])

NODO = dict(
    codigo='R07-N02', titulo='Comer chispas', criatura='glitch', padre='R07-N01',
    lugar='El Tren Fantasma',
    temas='juegos.entrada', usa='col.matrices, prog.bucles, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    El farolito recorre el laberinto, pero las chispas siguen ahí: pasa por encima y no se come ninguna. Y doblar es un
    lío: Kira aprieta la flecha un poquito antes de la esquina y el farolito se queda pegado a la pared. —En la máquina
    de verdad, el farolito se acordaba de la flecha —dice {mentor}— y doblaba solo apenas podía. En la pantalla, el
    farolito parpadea y aparece corrido: un gatito pixelado se ríe en un rincón. Es el **Glitch**.
    ''',
    objetivos='''
    **Comer** las chispas (borrándolas de la matriz) y sumar puntos, que las flechas **guarden** hacia dónde se quiere
    doblar y el farolito doble apenas pueda, dibujarle una **boca** que mire hacia donde va y **contar** las chispas que
    quedan.
    ''',
    antes='''
    El nodo anterior. De R04: comer la fruta comparando casillas (N03). De R05: contar casillas ocupadas (N04).
    ''',
    explicacion='''
    #### Comer
    En cada cuadro se mira la casilla del farolito: si en `chispa[y][x]` hay una, pasa a `false` (deja de dibujarse) y
    se suman 10 puntos.

    #### La flecha que espera
    En un laberinto, casi nunca se aprieta la flecha justo en la esquina: se aprieta un poquito antes. Por eso las
    flechas no cambian `dx` y `dy` directo: guardan hacia dónde **quiere** ir el jugador, en `qdx` y `qdy`. En cada paso,
    se mira la casilla en esa dirección: si no es pared, recién ahí el farolito dobla. Si es pared, sigue derecho y lo
    vuelve a intentar en el paso siguiente.

    #### La boca
    Un cuadradito oscuro adentro del farolito, corrido 5 píxeles hacia donde va: `+ dx * 5` y `+ dy * 5`. Si va a la
    izquierda (`dx = -1`), la boca se corre a la izquierda.

    #### Las que quedan
    Dos `for` que cuentan las casillas con chispa. Cuando lleguen a 0, el tren estará iluminado.
    ''',
    para_que='''
    Guardar «lo que el jugador quiere hacer» y hacerlo en cuanto se pueda es lo que hace que un juego se sienta suave:
    se usa para saltar un poquito antes de tocar el piso, para doblar en las carreras y para encadenar golpes.
    ''',
    errores='''
    **Comer solo al avanzar.** Si se come dentro del reloj y el farolito arranca sobre una chispa, esa queda sin comer.
    En cada cuadro es más seguro.

    **Cambiar `dx` y `dy` en la tecla.** Si la flecha cambia la dirección de golpe y hay pared, el farolito se frena:
    hay que apretar justo en la esquina.

    **Glitch: la boca sin `if`.** Quieto, `dx` y `dy` valen 0 y la boca queda en el medio, como un agujero.

    **Contar una vez sola, al principio.** Las chispas cambian: hay que contarlas en cada cuadro (o restar al comer).
    ''',
    misiones=[
        dict(titulo='Ñam',
             carta='Comer | si chispa[y][x]: chispa[y][x] = false · puntos += 10 · texto PUNTOS %d',
             escena='''
             El farolito pasa por encima de las chispas y las chispas ni se enteran. —El farolito come luz —dice {mentor}—.
             Cada chispa que se come, se apaga en el pasillo y se prende en el tren.
             ''',
             gheco='''
             Ya está `puntos`. Dos cosas:
             1. **Comer**, en cada cuadro, antes de dibujar:
             ```c
             if (chispa[y][x]) {           /* ¿hay una chispa donde está el farolito? */
                 chispa[y][x] = false;     /* se la come: ya no se dibuja */
                 puntos += 10;
             }
             ```
             2. **Mostrar los puntos**, arriba (el color blanco ya está puesto):
             ```c
             SDL_RenderDebugTextFormat(lapiz, 110, 20, "PUNTOS %d", puntos);
             ```
             El robot va a llevar el farolito a la izquierda.
             ''',
             desafio='Hacé que el farolito se coma las chispas por donde pasa y sume 10 puntos por cada una.',
             pasos=['Buscá `/* acá: si en la casilla del farolito hay una chispa, se la come y suma 10 puntos */` y escribí el `if` de la sugerencia.',
                    'Buscá `/* acá: mostrar los puntos arriba */` y escribí el texto.',
                    'Tocá **Jugar** y comé chispas. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30', estado='textos',
             superarla='''
             *Ñam, ñam, ñam*: las chispas se apagan detrás del farolito y arriba suben los puntos. Desde el fondo del túnel,
             una ventanita del tren de madera se enciende.
             ''',
             imagen=['La pantalla de la máquina con el farolito amarillo dejando un pasillo vacío detrás, sin chispas.',
                     'Una ventanita del tren de madera violeta se enciende con luz cálida dentro del túnel.',
                     'Kira juega sonriendo; Arcadia señala la ventanita; Gheco hace como que mastica.']),
        dict(titulo='La flecha que espera',
             carta='Querer | flechas: qdx, qdy · en cada paso: si MAPA[y + qdy][(x + qdx + COLS) % COLS] != \'#\': dx = qdx, dy = qdy',
             escena='''
             Kira aprieta la flecha de arriba un poquito antes de la esquina y el farolito se queda pegado a la pared. Lo
             intenta otra vez: igual. —La máquina se acordaba de la flecha —dice {mentor}— y doblaba sola, justo a tiempo.
             ''',
             gheco='''
             Ya están `qdx` y `qdy`: hacia dónde **quiere** ir. Dos cosas:
             1. **Las flechas cambian lo que quiere**, no la dirección (en lugar del `if` de las flechas):
             ```c
             if (evento.type == SDL_EVENT_KEY_DOWN) {
                 if (evento.key.key == SDLK_UP) { qdx = 0; qdy = -1; }
                 if (evento.key.key == SDLK_DOWN) { qdx = 0; qdy = 1; }
                 if (evento.key.key == SDLK_LEFT) { qdx = -1; qdy = 0; }
                 if (evento.key.key == SDLK_RIGHT) { qdx = 1; qdy = 0; }
             }
             ```
             2. **En cada paso, dobla si puede** (antes de calcular `nx`):
             ```c
             if (MAPA[y + qdy][(x + qdx + COLS) % COLS] != '#') {
                 dx = qdx;
                 dy = qdy;
             }
             ```
             Si hacia donde quiere hay pared, sigue derecho y lo vuelve a intentar en el paso siguiente. El robot va a ir a
             la izquierda y apretar la flecha de arriba antes de llegar a la esquina.
             ''',
             desafio='Hacé que las flechas guarden hacia dónde se quiere ir y que el farolito doble apenas pueda.',
             pasos=['Buscá `/* acá: las flechas guardan hacia dónde quiere ir; dobla cuando se pueda */` y cambiá el `if` de las flechas por el de la sugerencia.',
                    'Buscá `/* acá: si hacia donde quiere ir no hay pared, dobla */` y escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y apretá las flechas antes de las esquinas. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30\ntecla Arriba\ncuadros 60', estado='buscar #ffe63c',
             superarla='''
             Kira aprieta la flecha antes de la esquina y el farolito sigue derecho, llega a la esquina y dobla solo, suave
             como un tren en sus vías. —Ahora sí se maneja —se ríe.
             ''',
             imagen=['La pantalla de la máquina con el farolito doblando suave en una esquina del laberinto, con una flecha curva.',
                     'Kira juega relajada; Arcadia aplaude.',
                     'Gheco se inclina en la curva como si fuera en un tren, arriba de la máquina.']),
        dict(titulo='La boca',
             carta='Mirar | si dx o dy no son 0: un cuadradito oscuro en el centro + (dx * 5, dy * 5)',
             criatura='glitch',
             escena='''
             El farolito es un cuadrado amarillo que avanza de costado, de frente, para atrás… nunca se sabe hacia dónde mira.
             El Glitch lo hace parpadear y aparecer corrido. —El de la máquina tenía boquita —dice {mentor}.
             ''',
             gheco='''
             Un cuadradito oscuro adentro del farolito, corrido hacia donde va. Después de dibujar el farolito:
             ```c
             if (dx != 0 || dy != 0) {          /* solo si se está moviendo */
                 SDL_FRect boca = { OX + x * CELDA + 7 + dx * 5, OY + y * CELDA + 7 + dy * 5, 6, 6 };
                 SDL_SetRenderDrawColor(lapiz, 6, 6, 18, 255);   /* el color del fondo */
                 SDL_RenderFillRect(lapiz, &boca);
             }
             ```
             `+ 7` deja la boca en el medio de la casilla; `dx * 5` la corre 5 píxeles hacia donde va. El robot va a
             apretar la flecha de la izquierda.
             ''',
             desafio='Dibujale al farolito una boca oscura que mire hacia donde va.',
             pasos=['Buscá `/* acá: la boca: un cuadradito oscuro corrido hacia donde va */` (después de dibujar el farolito).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar** y mové el farolito: la boca tiene que mirar para cada lado. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 12', estado='pixel 294 360',
             superarla='''
             El farolito abre la boca hacia la izquierda, después hacia arriba: ahora se nota para dónde va. El Glitch trata
             de correrle la boca, pero `dx` y `dy` no lo dejan.
             ''',
             imagen=['La pantalla de la máquina con el farolito amarillo con una boquita oscura mirando hacia un lado.',
                     'Un gatito pixelado que parpadea mira enojado desde un rincón de la pantalla.',
                     'Kira se ríe; Gheco abre la boca imitando al farolito.']),
        dict(titulo='Las que quedan',
             carta='Contar | quedan = 0 · for f · for c · si chispa[f][c]: quedan++ · texto QUEDAN %d',
             escena='''
             —¿Cuántas faltan? —pregunta Kira, mirando el laberinto lleno de chispas. —Contalas —dice {mentor}—. Cuando no
             quede ninguna, el tren va a estar iluminado entero.
             ''',
             gheco='''
             Dos `for` que pasan por todas las casillas y cuentan las que todavía tienen chispa. Al final del dibujo:
             ```c
             int quedan = 0;
             for (int f = 0; f < FILAS; f++) {
                 for (int c = 0; c < COLS; c++) {
                     if (chispa[f][c]) {
                         quedan++;
                     }
                 }
             }
             SDL_RenderDebugTextFormat(lapiz, 420, 20, "QUEDAN %d", quedan);
             ```
             Se cuenta en cada cuadro: así siempre está al día. El robot va a esperar un poquito.
             ''',
             desafio='Contá las chispas que quedan y mostralas arriba a la derecha.',
             pasos=['Buscá `/* acá: contar las chispas que quedan y mostrarlas */`.',
                    'Debajo, escribí `quedan`, los dos `for` y el texto de la sugerencia.',
                    'Tocá **Jugar** y comé chispas: el número tiene que bajar. Después, **Comprobar**.'],
             eventos='cuadros 5', estado='textos',
             superarla='''
             Arriba a la derecha aparece **QUEDAN 200**, y baja con cada chispa. Kira ya tiene un plan para recorrer el
             laberinto sin pasar dos veces por el mismo pasillo.
             ''',
             imagen=['La pantalla de la máquina con el laberinto, el farolito y dos contadores blancos arriba (sin letras legibles).',
                     'Kira traza un recorrido con el dedo en el aire, pensativa; Arcadia sonríe.',
                     'Gheco cuenta chispas con los dedos de las cuatro patas.']),
    ],
)
