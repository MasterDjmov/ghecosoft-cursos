import motor
import n02

PLANTILLA = motor.crecer(motor.full(n02.PLANTILLA), [
    ('''
#define PISO 416        /* por ahora el piso es una línea: la y donde empieza */
''', ''),
    ('''
    bool enSuelo = false;    /* ¿está parada en el piso? */''', '''
    bool enSuelo = false;    /* ¿está parada en el piso? */
    float camara = 0;        /* cuántos píxeles del nivel quedan a la izquierda de la ventana */
    bool ficha[FILAS][COLS]; /* true: en esa casilla todavía hay una ficha */
    for (int f = 0; f < FILAS; f++) {
        for (int c = 0; c < COLS; c++) {
            ficha[f][c] = (MAPA[f][c] == 'f');
        }
    }
    int fichas = 0;'''),
    ('''
            latita.y = 100;
            vy = 0;
        }''', '''
            latita.y = 100;
            vy = 0;
        }
        //@ n4: acá: si en la casilla del medio de Latita hay una ficha, la junta
        int fc = (int)((latita.x + latita.w / 2) / TILE);
        int ff = (int)((latita.y + latita.h / 2) / TILE);
        if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
            ficha[ff][fc] = false;
            fichas++;
        }
        //@ end

        //@ n1: acá: la cámara sigue a Latita: la deja en el medio de la ventana
        camara = latita.x + latita.w / 2 - 320;
        //@ end
        //@ n2: acá: que la cámara no muestre lo que hay afuera del nivel
        camara = SDL_clamp(camara, 0, COLS * TILE - 640);
        //@ end'''),
    ('''
        SDL_RenderClear(lapiz);''', '''
        SDL_RenderClear(lapiz);
        SDL_SetRenderDrawColor(lapiz, 60, 45, 110, 255);    /* las torres de la montaña rusa, a lo lejos */
        for (int m = 0; m < 6; m++) {
            //@ n3: acá: las torres se corren la mitad que la cámara: así parecen lejanas
            SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
            //@ else
            SDL_FRect torre = { m * 260, 200, 120, 280 };
            //@ end
            SDL_RenderFillRect(lapiz, &torre);
        }'''),
    ('''
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };''', '''
                    //@ n1: acá: cada bloque se dibuja corrido por la cámara
                    SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
                    //@ else
                    SDL_FRect bloque = { c * TILE, f * TILE, TILE, TILE };
                    //@ end'''),
    ('''
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        SDL_RenderFillRect(lapiz, &latita);''', '''
        SDL_SetRenderDrawColor(lapiz, 255, 200, 40, 255);   /* las fichas */
        for (int f = 0; f < FILAS; f++) {
            for (int c = 0; c < COLS; c++) {
                if (ficha[f][c]) {
                    SDL_FRect moneda = { c * TILE + 10 - camara, f * TILE + 10, 12, 12 };
                    SDL_RenderFillRect(lapiz, &moneda);
                }
            }
        }
        SDL_SetRenderDrawColor(lapiz, 60, 200, 180, 255);  /* Latita */
        //@ n1: acá: Latita también se dibuja corrida por la cámara
        SDL_FRect dibujo = latita;
        dibujo.x -= camara;
        SDL_RenderFillRect(lapiz, &dibujo);
        //@ else
        SDL_RenderFillRect(lapiz, &latita);
        //@ end
        SDL_SetRenderDrawColor(lapiz, 255, 255, 255, 255);
        SDL_RenderDebugTextFormat(lapiz, 20, 20, "FICHAS %d", fichas);'''),
])

NODO = dict(
    codigo='R08-N03', titulo='La cámara', criatura='glitch', padre='R08-N02',
    lugar='La Montaña Rusa',
    temas='juegos.camara', usa='col.matrices, juegos.colisiones, juegos.fisica',
    plantilla=PLANTILLA,
    cronica='''
    Kira lleva a Latita por arriba del escalón, salta el pozo… y Latita se va de la pantalla por la derecha. Se oye un
    «clonc» lejano, del otro lado del vidrio, donde nadie la ve. —La montaña es más ancha que la máquina —dice
    {mentor}—. Hace falta una **cámara** que la siga. En el borde de la pantalla, un cuadradito corrido parpadea: el
    **Glitch** se metió en el dibujo, justo donde más se nota.
    ''',
    objetivos='''
    Hacer una **cámara** que siga a Latita y **corra** todo el dibujo, que **no muestre** lo que hay afuera del nivel,
    un **fondo lejano** que se mueve más despacio y juntar las **fichas** del nivel.
    ''',
    antes='''
    El nodo anterior. De R07: una matriz de `bool` para lo que se junta (N01). De R06: `SDL_clamp` (N01).
    ''',
    explicacion='''
    #### Qué es la cámara
    El nivel mide 40 casillas (1280 píxeles) y la ventana, 640. La cámara es un número, `camara`: cuántos píxeles del
    nivel quedan **a la izquierda** de la ventana. Si vale 300, lo que está en la `x` 300 del nivel se dibuja en la 0 de
    la ventana.

    #### Correr el dibujo, no el mundo
    Latita y los bloques siguen teniendo su `x` **del nivel**: los choques no cambian nada. Solo al **dibujar** se les
    resta la cámara: `c * TILE - camara`. Así la cámara es solo una forma de mirar.

    #### Seguir a Latita
    Para que Latita quede en el medio de la ventana, la cámara se pone 320 píxeles antes de su centro:
    `latita.x + latita.w / 2 - 320`. Con `SDL_clamp` la cámara no baja de 0 (el principio del nivel) ni pasa de
    `COLS * TILE - 640` (el final): así nunca se ve el vacío de afuera.

    #### El fondo lejano
    Las cosas lejanas se mueven más despacio cuando uno camina (las montañas, desde un auto). Si las torres del fondo se
    corren la **mitad** que la cámara, parecen lejanas. Es un truco de dibujo, nada más: las torres no chocan con nada.

    #### Las fichas
    Como las chispas del tren: una matriz de `bool` que empieza en `true` donde el mapa tiene una `f`. Si en la casilla
    del medio de Latita hay una ficha, la junta. El contador de fichas se dibuja **sin** restar la cámara: queda quieto
    en la ventana, como un cartel pegado al vidrio.
    ''',
    para_que='''
    La cámara es lo que permite hacer mundos más grandes que la pantalla: niveles largos, mapas que se recorren, ciudades
    enteras. Y el fondo lejano es el truco más viejo para que un juego en dos dimensiones parezca tener profundidad.
    ''',
    errores='''
    **Restarle la cámara a la `x` de Latita.** Si se cambia su posición en lugar de su dibujo, los choques se rompen: la
    cámara se resta **solo al dibujar**.

    **Glitch: olvidarse de restarla en algo.** Ese algo queda pegado a la ventana mientras todo lo demás se mueve.

    **La cámara sin tope.** Al principio del nivel muestra el vacío de la izquierda, y al final, el de la derecha.

    **Correr el contador con la cámara.** Se va de la pantalla apenas se camina.
    ''',
    misiones=[
        dict(titulo='Seguir a Latita',
             carta='Cámara | camara = latita.x + latita.w / 2 - 320 · al dibujar: c * TILE - camara · dibujo.x -= camara',
             escena='''
             Latita se va por la derecha de la pantalla y no vuelve. —La cámara es un número —dice {mentor}—: cuánto del
             nivel queda a la izquierda. Todo se dibuja corrido por ese número.
             ''',
             gheco='''
             Son tres lugares. Primero, la cámara se acomoda para que Latita quede en el medio:
             ```c
             camara = latita.x + latita.w / 2 - 320;
             ```
             Después, al dibujar cada bloque, se le resta la cámara a la `x`:
             ```c
             SDL_FRect bloque = { c * TILE - camara, f * TILE, TILE, TILE };
             ```
             Y Latita se dibuja con una **copia** corrida (su `x` de verdad no se toca, para que los choques sigan andando):
             ```c
             SDL_FRect dibujo = latita;
             dibujo.x -= camara;
             SDL_RenderFillRect(lapiz, &dibujo);
             ```
             Las fichas ya restan la cámara. El robot va a caminar, saltar el escalón y seguir.
             ''',
             desafio='Hacé que la cámara siga a Latita y que los bloques y Latita se dibujen corridos por la cámara.',
             pasos=['Buscá `/* acá: la cámara sigue a Latita: la deja en el medio de la ventana */` y escribí la cuenta de la cámara.',
                    'Buscá `/* acá: cada bloque se dibuja corrido por la cámara */`: borrá el renglón del bloque de abajo y escribí el que resta `camara`.',
                    'Buscá `/* acá: Latita también se dibuja corrida por la cámara */`: borrá el renglón de abajo y escribí la copia `dibujo`.',
                    'Tocá **Jugar** y caminá hacia la derecha. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 20\nsoltar Derecha\ncuadros 2',
             estado='buscar #3cc8b4',
             superarla='''
             Latita camina y la pantalla la acompaña: los bloques pasan hacia atrás y ella queda siempre en el medio. Kira
             la lleva hasta la otra punta del nivel, donde flamea una bandera.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata en el medio y los bloques de madera pasando hacia atrás, con rayitas de movimiento.',
                     'Kira camina al lado de la máquina como acompañando a Latita; Arcadia sostiene una cámara de fotos antigua de juguete.',
                     'Gheco mira por un marquito de cartón como si fuera una cámara.']),
        dict(titulo='Hasta el borde',
             carta='Tope | camara = SDL_clamp(camara, 0, COLS * TILE - 640)',
             escena='''
             Al principio del nivel, la pantalla muestra un pedazo negro a la izquierda, antes de la primera pared. —Eso es
             afuera de la montaña —dice {mentor}—. Ahí no hay nada que ver.
             ''',
             gheco='''
             Con `SDL_clamp` la cámara queda entre el principio y el final del nivel:
             ```c
             camara = SDL_clamp(camara, 0, COLS * TILE - 640);
             ```
             `COLS * TILE` es el ancho del nivel (1280): la cámara llega como mucho a 640, y ahí se ve la última pantalla
             entera. Va justo después de la cuenta de la cámara. El robot va a mirar el principio.
             ''',
             desafio='Hacé que la cámara no muestre lo que hay afuera del nivel.',
             pasos=['Buscá `/* acá: que la cámara no muestre lo que hay afuera del nivel */`.',
                    'Debajo, escribí el `SDL_clamp` de la sugerencia.',
                    'Tocá **Jugar**: al principio, la pared de la izquierda tiene que estar pegada al borde. Después, **Comprobar**.'],
             eventos='cuadros 30', estado='pixel 10 440',
             superarla='''
             La pared de la izquierda queda pegada al borde de la pantalla, y Latita arranca más cerca del principio. La
             cámara empieza a moverse recién cuando Latita llega al medio.
             ''',
             imagen=['La pantalla de la máquina con el principio del nivel bien encuadrado: la pared de madera pegada al borde izquierdo.',
                     'Arcadia acomoda el marco de la pantalla con las dos manos; Kira asiente.',
                     'Gheco pone una regla de juguete contra el borde de la pantalla.']),
        dict(titulo='Las torres lejanas',
             carta='Fondo lejano | torre en m * 260 - camara / 2',
             escena='''
             Detrás del nivel se ven las torres de la montaña rusa, pero quietas, pegadas al vidrio como una calcomanía.
             —Lo que está lejos se mueve más despacio —dice {mentor}—. Mirá por la ventanilla de un tren.
             ''',
             gheco='''
             Las torres se dibujan con la cámara, pero solo **la mitad**:
             ```c
             SDL_FRect torre = { m * 260 - camara / 2, 200, 120, 280 };
             ```
             Cuando los bloques se corren 100 píxeles, las torres se corren 50: parecen lejanas. Reemplaza al renglón de la
             torre de antes (borralo). El robot va a caminar y saltar el escalón.
             ''',
             desafio='Hacé que las torres del fondo se corran la mitad que la cámara.',
             pasos=['Buscá `/* acá: las torres se corren la mitad que la cámara: así parecen lejanas */` y borrá el renglón de la torre de abajo.',
                    'En su lugar, escribí el de la sugerencia.',
                    'Tocá **Jugar** y caminá: las torres tienen que moverse más despacio que los bloques. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 90\napretar Espacio\ncuadros 30\nsoltar Espacio\ncuadros 20\nsoltar Derecha\ncuadros 2',
             estado='pixel 100 250',
             superarla='''
             Ahora, al caminar, las torres se quedan atrás despacito y la montaña parece tener fondo de verdad. Kira se
             acerca a la pantalla para ver mejor. —Parece que se puede meter la mano —dice.
             ''',
             imagen=['La pantalla de la máquina con los bloques de madera adelante y las torres violetas de la montaña rusa atrás, más chicas y lejanas.',
                     'Kira se acerca mucho a la pantalla, asombrada; Arcadia sonríe.',
                     'Gheco estira la mano hacia la pantalla como queriendo tocar las torres.']),
        dict(titulo='Las fichas',
             carta='Juntar | fc = (latita.x + latita.w / 2) / TILE · ff = (latita.y + latita.h / 2) / TILE · si ficha[ff][fc]: false, fichas++',
             escena='''
             Por todo el nivel hay fichas de la ciudad, doradas, flotando. Latita pasa por arriba de una y la ficha sigue
             ahí. —Las fichas son para juntar —dice {mentor}—. Y el contador, pegado al vidrio.
             ''',
             gheco='''
             Como las chispas del tren: se mira la casilla del **medio** de Latita y, si tiene una ficha, se la junta:
             ```c
             int fc = (int)((latita.x + latita.w / 2) / TILE);   /* la columna del medio de Latita */
             int ff = (int)((latita.y + latita.h / 2) / TILE);   /* la fila del medio */
             if (ff >= 0 && ff < FILAS && ficha[ff][fc]) {
                 ficha[ff][fc] = false;
                 fichas++;
             }
             ```
             `ff >= 0 && ff < FILAS`: cuando salta muy alto o se cae, la fila puede quedar afuera del mapa. El contador ya
             se dibuja, sin la cámara. El robot va a caminar por arriba de la primera ficha.
             ''',
             desafio='Hacé que Latita junte la ficha de la casilla donde está su medio y que se cuente.',
             pasos=['Buscá `/* acá: si en la casilla del medio de Latita hay una ficha, la junta */`.',
                    'Debajo, escribí las dos cuentas y el `if` de la sugerencia.',
                    'Tocá **Jugar** y juntá fichas. Después, **Comprobar**.'],
             eventos='cuadros 60\napretar Derecha\ncuadros 40\nsoltar Derecha\ncuadros 2', estado='textos',
             superarla='''
             Latita pasa por la ficha y la ficha desaparece con un brillo: arriba, el contador dice 1. Kira la lleva a buscar
             las de la plataforma. El Glitch, sin cuadradito para correr, se aburre y se va.
             ''',
             imagen=['La pantalla de la máquina con el robotito de lata juntando una ficha dorada que brilla, sobre el piso de madera.',
                     'Kira cuenta con los dedos; Arcadia le muestra una ficha de verdad de su chaleco.',
                     'Gheco hace equilibrio con una ficha dorada en la cabeza.']),
    ],
)
