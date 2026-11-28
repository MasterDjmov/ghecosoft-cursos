import motor
import n03

CHOQUE = '''        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                vidas--;
                x = 10;
                y = 15;
                dx = 0;
                dy = 0;
                qdx = 0;
                qdy = 0;
                for (int k = 0; k < FANTASMAS; k++) {
                    fantasmas[k] = casa[k];   /* y los fantasmas vuelven a la casa */
                }
                break;
            }
        }'''

PLANTILLA = motor.crecer(motor.full(n03.PLANTILLA), [
    ('''
    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */''', '''
    bool chispa[FILAS][COLS];   /* true: en esa casilla todavía hay una chispa */
    bool grande[FILAS][COLS];   /* true: ahí hay una chispa grande */'''),
    ('''
            chispa[f][c] = (MAPA[f][c] == '.');''', '''
            chispa[f][c] = (MAPA[f][c] == '.');
            grande[f][c] = (MAPA[f][c] == 'o');'''),
    ('''
    float relojF = 0;''', '''
    float asustados = 0;   /* cuántos segundos les quedan asustados a los fantasmas */
    float relojF = 0;'''),
    ('''
                if (elegida == -1) {''', '''
                //@ n3: acá: si están asustados, todos eligen la opción que los deja más LEJOS del farolito
                if (asustados > 0 && n > 0) {
                    int peor = -1;
                    for (int k = 0; k < n; k++) {
                        int nx = g->x + DX[opciones[k]];
                        int ny = g->y + DY[opciones[k]];
                        int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                        if (distancia > peor) {
                            peor = distancia;
                            elegida = opciones[k];
                        }
                    }
                }
                //@ end
                if (elegida == -1) {'''),
    ('\n' + CHOQUE, '''
        //@ n3: acá: si están asustados, el farolito se come al fantasma (vuelve a la casa y son 200 puntos)
        for (int i = 0; i < FANTASMAS; i++) {
            if (fantasmas[i].x == x && fantasmas[i].y == y) {
                if (asustados > 0) {
                    fantasmas[i] = casa[i];
                    puntos += 200;
                } else {
                    vidas--;
                    x = 10;
                    y = 15;
                    dx = 0;
                    dy = 0;
                    qdx = 0;
                    qdy = 0;
                    for (int k = 0; k < FANTASMAS; k++) {
                        fantasmas[k] = casa[k];
                    }
                    break;
                }
            }
        }
        //@ else
''' + CHOQUE + '''
        //@ end'''),
    ('''
        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }''', '''
        if (chispa[y][x]) {
            chispa[y][x] = false;
            puntos += 10;
        }
        //@ n1: acá: la chispa grande: 50 puntos y los fantasmas se asustan 6 segundos
        if (grande[y][x]) {
            grande[y][x] = false;
            puntos += 50;
            asustados = 6;
        }
        //@ end
        //@ n2: acá: el susto se va gastando con el tiempo
        if (asustados > 0) {
            asustados -= dt;
        }
        //@ end'''),
    ('''
        SDL_FRect farolito =''', '''
        //@ n1: acá: dibujar las chispas grandes: un cuadrado de 10 × 10
        SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (grande[f][c]) {
                    SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                    SDL_RenderFillRect(lapiz, &gorda);
                }
            }
        }
        //@ end
        SDL_FRect farolito ='''),
    ('''
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);''', '''
            //@ n2: acá: asustados, los cuatro se ponen azules
            if (asustados > 0) {
                SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
            } else {
                SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            }
            //@ else
            SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
            //@ end
            //@ n4: acá: en los últimos 2 segundos del susto, parpadean en blanco para avisar
            if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
            }
            //@ end'''),
])

NODO = dict(
    codigo='R07-N04', titulo='Las chispas grandes', criatura='fantasma_fotograma', padre='R07-N03',
    lugar='El Tren Fantasma',
    temas='juegos.estados', usa='juegos.ia, col.matrices, juegos.bucle',
    plantilla=PLANTILLA,
    cronica='''
    En las cuatro esquinas del laberinto brillan cuatro chispas más gordas que las demás. —Esas son las grandes —dice
    {mentor}—. Cuando el farolito se come una, se ilumina tanto que a los fantasmas les da vergüenza: se ponen azules
    y salen corriendo. Y si los alcanzás así, vuelven a la casa a peinarse. En la pantalla, los fantasmas se mueven a
    los tirones, unas veces rápido y otras lento: el **Fantasma del Fotograma** se metió entre ellos.
    ''',
    objetivos='''
    Dibujar y comer las **chispas grandes**, que los fantasmas se **asusten** por seis segundos (y se pongan azules), que
    asustados **huyan** del farolito, que si el farolito alcanza a uno asustado **se lo coma** (vuelve a la casa y son
    200 puntos) y que **parpadeen** cuando el susto está por terminar.
    ''',
    antes='''
    El nodo anterior. De R04: la fruta dorada con su temporizador (N05). De R06: el parpadeo de invulnerable (N05).
    ''',
    explicacion='''
    #### Las chispas grandes
    Otra matriz de `bool`, `grande`, que empieza en `true` donde el mapa tiene una `o`. Se dibujan más grandes y, al
    comerlas, valen 50 puntos y encienden el susto: `asustados = 6`.

    #### Un temporizador que se gasta
    `asustados` dice cuántos segundos les quedan asustados. En cada cuadro se le resta `dt`; mientras sea mayor que 0,
    los fantasmas están azules. Es como la invulnerabilidad del biplano, pero para los fantasmas.

    #### Huir: la misma cuenta, al revés
    Para perseguir, el rojo elegía la opción con la distancia **más chica**. Para huir, todos eligen la de la distancia
    **más grande**: se cambia `<` por `>` y se empieza desde -1 en lugar de 9999.

    #### Comer o ser comido
    Si un fantasma y el farolito están en la misma casilla: asustado, el fantasma vuelve a la casa y suma 200; si no, el
    farolito pierde una vida, como antes.

    #### El aviso
    En los últimos 2 segundos, los fantasmas parpadean en blanco: `(int)(asustados * 5) % 2` vale 0 y 1 alternados, como el
    parpadeo del biplano.
    ''',
    para_que='''
    Un temporizador que cambia cómo se comportan los enemigos (un «modo») está en muchísimos juegos: los poderes que
    duran un rato, la noche que vuelve más bravos a los monstruos, el jefe que se enoja cuando le queda poca vida.
    ''',
    errores='''
    **Asustar con un `bool`.** Con `asustados = true` no se sabe cuándo termina. Un número que se gasta con `dt` dice
    cuánto falta.

    **Huir empezando en 9999.** Para quedarse con la distancia más grande, hay que empezar desde algo chico (-1): si no,
    ninguna opción la supera.

    **Restar sin el `if`.** Si se resta siempre, `asustados` baja a -1, -2… y no pasa nada grave, pero cuesta encontrar
    errores después. Restar solo mientras sea mayor que 0 lo deja prolijo.

    **Fantasma del Fotograma: restar 1 por cuadro.** `asustados -= 1` en lugar de `-= dt` hace que el susto dure 6
    cuadros, no 6 segundos.
    ''',
    misiones=[
        dict(titulo='Cuatro chispas gordas',
             carta='Otra matriz | grande[f][c] = (MAPA[f][c] == \'o\') · dibujar de 10 × 10 · comerla: puntos += 50 y asustados = 6',
             escena='''
             En las esquinas del mapa hay unas `o`, pero en la pantalla no se ve nada. —Ahí estaban las chispas gordas —dice
             {mentor}—. Valen más, y tienen un poder.
             ''',
             gheco='''
             Ya están la matriz `grande` (en `true` donde el mapa tiene `o`) y `asustados`. Dos cosas:
             1. **Dibujarlas**, más grandes que las otras:
             ```c
             SDL_SetRenderDrawColor(lapiz, 255, 220, 150, 255);
             for (int f = 0; f < FILAS; f++) {
                 for (int c = 0; c < COLS; c++) {
                     if (grande[f][c]) {
                         SDL_FRect gorda = { OX + c * CELDA + 5, OY + f * CELDA + 5, 10, 10 };
                         SDL_RenderFillRect(lapiz, &gorda);
                     }
                 }
             }
             ```
             2. **Comerlas**, abajo de donde se comen las chicas:
             ```c
             if (grande[y][x]) {
                 grande[y][x] = false;
                 puntos += 50;
                 asustados = 6;      /* seis segundos de susto */
             }
             ```
             El robot va a llevar el farolito hasta la chispa gorda de abajo a la izquierda.
             ''',
             desafio='Dibujá las cuatro chispas grandes y hacé que comerlas valga 50 puntos y asuste a los fantasmas.',
             pasos=['Buscá `/* acá: dibujar las chispas grandes: un cuadrado de 10 × 10 */` y escribí el color y los dos `for`.',
                    'Buscá `/* acá: la chispa grande: 50 puntos y los fantasmas se asustan 6 segundos */` y escribí el `if`.',
                    'Tocá **Jugar** y comete una chispa gorda. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30\ntecla Arriba\ncuadros 40\ntecla Izquierda\ncuadros 40\ntecla Abajo\ncuadros 40', estado='textos',
             superarla='''
             El farolito se come la chispa gorda y brilla como un sol chiquito. Por ahora los fantasmas ni se enteran, pero
             arriba los puntos saltan de a cincuenta.
             ''',
             imagen=['La pantalla de la máquina con el laberinto y cuatro chispas gordas brillando en las esquinas.',
                     'Kira lleva el farolito hacia una esquina, decidida; Arcadia señala la chispa gorda.',
                     'Gheco sostiene una chispa de luz gorda con las dos patas, deslumbrado.']),
        dict(titulo='Azules de vergüenza',
             carta='Temporizador | si asustados > 0: asustados -= dt · al dibujar: azules mientras asustados > 0',
             escena='''
             El farolito brilla, pero los fantasmas siguen de su color, tranquilos. —Con tanta luz, les da vergüenza —dice
             {mentor}—. Se ponen azules… un ratito.
             ''',
             gheco='''
             Dos cosas:
             1. **El susto se gasta**, en cada cuadro:
             ```c
             if (asustados > 0) {
                 asustados -= dt;
             }
             ```
             2. **Azules mientras dura**, en lugar del color de cada uno:
             ```c
             if (asustados > 0) {
                 SDL_SetRenderDrawColor(lapiz, 60, 80, 255, 255);
             } else {
                 SDL_SetRenderDrawColor(lapiz, fantasmas[i].r, fantasmas[i].g, fantasmas[i].b, 255);
             }
             ```
             El robot va a comerse la chispa gorda y mirar a los fantasmas.
             ''',
             desafio='Hacé que el susto dure 6 segundos y que, mientras dure, los fantasmas se vean azules.',
             pasos=['Buscá `/* acá: el susto se va gastando con el tiempo */` y escribí el `if` que resta `dt`.',
                    'Buscá `/* acá: asustados, los cuatro se ponen azules */`, borrá la línea de abajo y escribí el `if` de los colores.',
                    'Tocá **Jugar** y comete una chispa gorda. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30\ntecla Arriba\ncuadros 40\ntecla Izquierda\ncuadros 40\ntecla Abajo\ncuadros 40', estado='buscar #3c50ff',
             superarla='''
             Los cuatro fantasmas se ponen azules de golpe, con los ojitos muy abiertos. Seis segundos después, uno por uno,
             vuelven a su color, un poco avergonzados.
             ''',
             imagen=['Los cuatro fantasmas redondos, azules y sonrojados, tapándose la cara con el sombrero de copa.',
                     'En la pantalla de la máquina, cuatro fantasmitas azules en el laberinto y el farolito brillando.',
                     'Kira se ríe; Arcadia aplaude; Gheco se pone las antiparras por el brillo.']),
        dict(titulo='Huyen… y a peinarse',
             carta='Huir y comer | asustados: la opción con MAYOR distancia · misma casilla y asustados: fantasmas[i] = casa[i], puntos += 200',
             criatura='fantasma_fotograma',
             escena='''
             Los fantasmas se ponen azules… y el rojo igual sigue al farolito, como si nada. Y si el farolito alcanza a uno
             azul, igual pierde una vida. —Asustados, salen corriendo —dice {mentor}—. Y si los alcanzás, vuelven a la casa
             a peinarse.
             ''',
             gheco='''
             Dos cosas:
             1. **Huir**: es la cuenta del rojo, al revés. Todos se quedan con la distancia **más grande**:
             ```c
             if (asustados > 0 && n > 0) {
                 int peor = -1;                             /* algo chico, para empezar */
                 for (int k = 0; k < n; k++) {
                     int nx = g->x + DX[opciones[k]];
                     int ny = g->y + DY[opciones[k]];
                     int distancia = SDL_abs(nx - x) + SDL_abs(ny - y);
                     if (distancia > peor) {                /* > en lugar de < */
                         peor = distancia;
                         elegida = opciones[k];
                     }
                 }
             }
             ```
             2. **Comer o ser comido**: en lugar del `for` del choque, uno con dos casos:
             ```c
             for (int i = 0; i < FANTASMAS; i++) {
                 if (fantasmas[i].x == x && fantasmas[i].y == y) {
                     if (asustados > 0) {
                         fantasmas[i] = casa[i];   /* vuelve a la casa… */
                         puntos += 200;            /* …y son 200 puntos */
                     } else {
                         vidas--;
                         x = 10;
                         y = 15;
                         dx = 0;
                         dy = 0;
                         qdx = 0;
                         qdy = 0;
                         for (int k = 0; k < FANTASMAS; k++) {
                             fantasmas[k] = casa[k];
                         }
                         break;
                     }
                 }
             }
             ```
             Solo vuelve el fantasma que se comió (`casa[i]`); los otros siguen huyendo. El robot va a comerse la chispa
             gorda y mirar cómo huyen.
             ''',
             desafio='Hacé que, asustados, los fantasmas huyan del farolito, y que si los alcanza se los coma: vuelven a la casa y suman 200.',
             pasos=['Buscá `/* acá: si están asustados, todos eligen la opción que los deja más LEJOS del farolito */` y escribí el `if` con el `for` de la sugerencia.',
                    'Buscá `/* acá: si están asustados, el farolito se come al fantasma (vuelve a la casa y son 200 puntos) */` y borrá el `for` de abajo.',
                    'En su lugar, escribí el `for` con los dos casos de la sugerencia.',
                    'Tocá **Jugar**, comete una chispa gorda y salí a cazar. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30\ntecla Arriba\ncuadros 40\ntecla Izquierda\ncuadros 40\ntecla Abajo\ncuadros 40\ncuadros 60', estado='buscar #3c50ff',
             superarla='''
             Apenas el farolito brilla, los cuatro fantasmas azules salen corriendo, agarrándose el sombrero. Kira acorrala a
             uno en una esquina: *¡plin!*, y el fantasma vuelve volando a la casa. **+200**. —Con su permiso, voy a peinarme
             —dice, muy digno. El Fantasma del Fotograma se queda solo, mareado, y se va.
             ''',
             imagen=['Los cuatro fantasmas azules huyendo por un pasillo del túnel, agarrándose el sombrero de copa; uno vuelve volando a su casita, despeinado y digno.',
                     'Un fantasma redondo y translúcido, borroso, se aleja mareado por el túnel del tren.',
                     'Kira persigue con el farolito, divertida; Arcadia se ríe; Gheco le alcanza un peine diminuto a un fantasma.']),
        dict(titulo='Se termina el susto',
             carta='Aviso | si 0 < asustados < 2 y (int)(asustados * 5) % 2 == 0: color casi blanco (parpadeo)',
             escena='''
             Los fantasmas azules vuelven a su color de golpe, sin aviso, y el farolito, que iba a buscarlos, se los encuentra
             de frente. —En la máquina avisaban —dice {mentor}—: los últimos segundos parpadeaban en blanco.
             ''',
             gheco='''
             Después de elegir el color (azul o el de cada uno), si al susto le quedan menos de 2 segundos, uno de cada dos
             quintos de segundo se pintan casi blancos:
             ```c
             if (asustados > 0 && asustados < 2 && (int)(asustados * 5) % 2 == 0) {
                 SDL_SetRenderDrawColor(lapiz, 240, 240, 255, 255);
             }
             ```
             `asustados * 5` cuenta quintos de segundo; `% 2` da 0 y 1 alternados: es el parpadeo del biplano, pero con
             colores. El robot va a comerse la chispa gorda y esperar a que el susto esté por terminar.
             ''',
             desafio='Hacé que en los últimos 2 segundos del susto los fantasmas parpadeen en blanco.',
             pasos=['Buscá `/* acá: en los últimos 2 segundos del susto, parpadean en blanco para avisar */` (después del color de los fantasmas).',
                    'Debajo, escribí el `if` de la sugerencia.',
                    'Tocá **Jugar**, comete una chispa gorda y esperá. Después, **Comprobar**.'],
             eventos='tecla Izquierda\ncuadros 30\ntecla Arriba\ncuadros 40\ntecla Izquierda\ncuadros 40\ntecla Abajo\ncuadros 40\ncuadros 250', estado='buscar #f0f0ff',
             superarla='''
             A los cuatro segundos, los fantasmas azules empiezan a parpadear en blanco: *¡se acaba, se acaba!* Kira frena a
             tiempo y se aleja. Los fantasmas vuelven a su color y se acomodan el sombrero, aliviados.
             ''',
             imagen=['Los cuatro fantasmas, mitad azules mitad blancos, parpadeando aliviados con el sombrero en la mano.',
                     'En la pantalla de la máquina, fantasmitas parpadeando en blanco y azul, y el farolito alejándose.',
                     'Kira frena a tiempo; Arcadia mira el reloj; Gheco cuenta los segundos con los dedos.']),
    ],
)
