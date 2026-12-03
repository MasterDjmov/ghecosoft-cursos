# Videojuegos: Ciudad Arcadia (D126) — fases 1 a 5 hechas; fase 6 (bajar y correr en la compu) hecha el 2026-11-29, a probar

Pedido del docente (2026-11-25): un curso de **videojuegos** que arranque con **SDL3** y siga con SFML, Phaser y algo de
OpenGL. Es pedagógico ante todo: que el alumno aprenda a hacer juegos de verdad, de a poco, con juegos simples y
demostrables. En la plataforma el alumno **ve** el juego, lo **edita sí o sí** y lo **juega en la página**, sin bajar
IDEs; como opción, lo **baja y lo corre en su compu** (Linux y Windows), para que le quede.

Las decisiones están cerradas (2026-11-25, § 8). La fase 1, el prototipo de Pong, está hecha y espera que el docente
la pruebe (§ 9); el resto (§ 7) no está programado.

## 1. Decisiones (charla con el docente, 2026-11-25)

| Pregunta | Decisión |
|---|---|
| ¿Curso propio o anexo? | **Curso propio**, «Videojuegos», que se apoya en otro: pide C. SDL3 es el primero; SFML, Phaser y OpenGL vienen después como barrios del mismo mundo (§ 3). |
| ¿Lenguaje? | **C** para SDL3: SDL es una biblioteca de C, se lee más simple y continúa el curso de C. SFML (C++) llega después. |
| ¿Requisito? | Haber completado **C hasta el jefe de la rama R02** («Pasillos numerados»: arrays, strings, structs, punteros, punteros y structs, arrays de structs). Si no, el curso lo dice claro (§ 6). |
| ¿Dónde corre? | **En el navegador**, editable (§ 4). Y el mismo archivo, sin cambios, compila con SDL3 real en la compu (§ 5). |
| ¿Historia? | Sí, unida al universo: **Kira, mejorada**, en **un mundo nuevo, una ciudad de los videojuegos** (§ 2; nombre provisorio Ciudad Arcadia), con **Arcadia** de mentora. |
| ¿Cómo se ve Kira? | Diseño nuevo, «versión videojuegos», del proyecto de Stitch **Kira Game Designer Concept** (https://stitch.google.com/projects/4092585402994005468, creado por el docente para las muestras). **Elegida la segunda imagen (2026-11-25):** mono oscuro con líneas cian, visor, auricular, cinturón de herramientas y un brazal con **un control de juego** del que sale un escudo de luz hexagonal. Ropa cerrada (regla de siempre). Falta su hoja de 8 ángulos. |
| ¿Cómo son los juegos? | **Cada juego claro y completo**: menú, partida, puntaje, vidas o niveles, fin del juego y volver a jugar. Nada a medias. |
| ¿Cameos? | Sí, siempre que sumen al curso: los temas compartidos aparecen en el universo de cursos (*Admin → Universo*, `cursos/temas.md`). |
| ¿Clase 0 sin requisito? | Sí, para que vean de lo que son capaces. Además, **imágenes de referencia** de cada juego (cómo se verá al terminar), para que sepan qué van a hacer y hasta dónde llega. |

## 2. La historia: la ciudad de los videojuegos (un mundo nuevo)

No es un salón: es **otra región del Mundo del Código**, una **ciudad** con su propio mapa, como los demás mundos. La
idea del docente (2026-11-25): algo como un gran centro de entretenimiento, con mucha luz y movimiento, pero en forma
de pueblo o ciudad. **Sin apuestas ni nada de casino** (los alumnos son chicos): es la ciudad de los videojuegos, con
calles de neón, máquinas en cada esquina y atracciones. Cada lugar del mapa es **un desarrollo**: un juego, o una
técnica (una montaña rusa, un cubo que gira en el cielo para OpenGL). El mapa también sirve para las expediciones del
juego, como en los demás cursos.

- **El lugar.** Una ciudad que construyó **el Vidriero**, el que hizo el portal-vitral y desapareció. Se apagó cuando
  él se fue: las máquinas y las atracciones están quietas, y cada una hay que programarla para que vuelva a andar.
  Se llama **Ciudad Arcadia** (decidido el 2026-11-25).
- **Kira, Forjadora de Mundos.** La protagonista de las Forjas (C) ya no forja espadas: forja mundos. Llegó al Mundo
  del Código por un portal; ahora aprende a construir los suyos. Es la misma Kira, mejorada (como Nova en Ensamblador
  32/64): por eso el curso pide C.
- **La mentora: Arcadia**, la maquinista de la ciudad (la ciudad lleva su nombre porque es la única que se quedó a cuidarla). Aprendiz de Maese Ferrum, como Tesla y Tesela, pero eligió las
  máquinas que juegan. Pelo rojizo en rodete, auriculares gamer al cuello, mono mostaza cerrado con chaleco negro de bolsillos llenos de fichas, y un cubo de colores que brilla desde adentro (diseño elegido el 2026-11-26); conoce cada máquina por su ruido.
  Su frase (propuesta): *«Un juego es un bucle que nunca deja de escuchar.»*
- **El hilo con el misterio.** Cada atracción que Kira hace andar muestra, en su pantalla de *Game Over*, un pedazo
  del mapa del Vidriero. La última revela para qué construyó el portal.
- **La moneda: créditos** («INSERT COIN»). Se ganan con las micro-misiones que vienen de misiones y abren los nodos,
  como en los demás cursos.

### 2.1 El mapa: cada lugar es un desarrollo

| Lugar | Qué se aprende ahí |
|---|---|
| **La Boletería** (la entrada de la ciudad) | Clase 0: la ventana y el bucle del juego. Insertá un crédito. |
| **El Banco de Pruebas de Arcadia** | R01, lo básico: teclado, mouse, delta time, colisiones, joystick, texto, sprites, sonido |
| **La Cancha de las Paletas** | Pong |
| **El Muro de Ladrillos** | Arkanoid |
| **El Jardín de la Serpiente** | Snake (un guiño al Valle de Ofidia) |
| **La Torre que no para** | Tetris |
| **La Pista de los Biplanos** | naves tipo 1942 |
| **El Tren Fantasma** | Pac-Man (el laberinto y los cuatro fantasmas) |
| **La Montaña Rusa** | plataformas tipo Megaman: gravedad, salto, subir y caer |
| **El Castillo del Vidriero** (el centro de la ciudad) | el proyecto final y el último pedazo del mapa |
| **La Vuelta al Mundo** (llega de la Ciudadela) | el ala de **SFML** (C++), con Bron: engranajes que giran |
| **Los Puestos de la Kermés** (el borde que toca la Feria) | el ala de **Phaser** (JavaScript), con Nima |
| **El Cubo del Cielo** (flota sobre la ciudad) | el ala de **OpenGL**, con Rigel: un cubo que gira, luces y cámara |

### 2.2 El bestiario de los glitches (los errores típicos de un juego)

| Criatura | Qué error representa |
|---|---|
| **Glitch** | un sprite que aparece corrido o parpadea (dibujar antes de limpiar, coordenadas mal) |
| **Fantasma del Fotograma** | el juego va rápido en una compu y lento en otra (moverse sin *delta time*) |
| **Atraviesaparedes** | la colisión mal calculada: la pelota se mete en el ladrillo |
| **Bucle Eterno** | la ventana no responde (un bucle que no lee los eventos) |
| **Fuga de Texturas** | la memoria que crece porque se cargan texturas en cada cuadro y no se liberan |

- **Los jefes son los juegos clásicos:** el campeón invicto de Pong, la Torre que no para (Tetris), la Nave Nodriza
  (naves), los cuatro fantasmas (Pac-Man) y un robot maestro (plataformas).
- **Cameos que unen cursos** (y temas compartidos en el universo): **Nova** pasa por la ciudad (en Ensamblador 32/64
  hace «Junta las gemas» con SDL desde ensamblador) y **Zed** reconoce las máquinas (en Java vio el Arcade Imperial
  sin botones: eran de acá).

Al sumarlo, recorrer [ALTA-DE-CURSOS-Y-PERSONAJES.md](ALTA-DE-CURSOS-Y-PERSONAJES.md) (Arcadia, Kira mejorada, las
criaturas, la moneda, el mundo y su mapa, su temporada de inglés).

## 3. Los barrios que vienen después de SDL3

| Ala | Lenguaje | Región que la abre | Héroe |
|---|---|---|---|
| **La ciudad: SDL3** | C | las Forjas | Kira |
| **La Vuelta al Mundo: SFML** | C++ | la Ciudadela | Bron, el mecánico de Tesla |
| **Los Puestos de la Kermés: Phaser** | JavaScript | la Feria de las Luces | Nima |
| **El Cubo del Cielo: OpenGL** | C/C++ | el Mirador (el Gran Planisferio proyecta estrellas: OpenGL es proyectar en pantalla) | Rigel |

Cada ala es un curso (o una Senda) que pide el curso de su región. Primero se hace SDL3 entero.

## 4. El temario de SDL3: lo básico y la escalera de juegos

Cada juego suma algo nuevo; cada nodo, con sus micro-misiones (que se comprueban solas, § 4.2), su teoría corta y
muy explicada (regla de sencillez) y un juego que se juega al final.

**R00 · Clase 0 — La máquina que se enciende:** qué es SDL3, la ventana, el bucle del juego (leer eventos → actualizar
→ dibujar), cerrar bien.

**R01 · Lo básico (el banco de pruebas de Arcadia):**
1. Ventana y renderer; limpiar y presentar; colores.
2. Rectángulos y coordenadas (dónde está el 0,0).
3. Eventos y teclado (apretar contra mantener apretado).
4. El mouse.
5. Movimiento y *delta time* (el Fantasma del Fotograma).
6. Colisiones entre rectángulos (el Atraviesaparedes).
7. El joystick y el gamepad.
8. Texto en pantalla y puntaje.
9. Imágenes y sprites (texturas), y liberarlas (la Fuga de Texturas).
10. Sonido.
11. Jefe: «Junta las gemas» chico, con todo lo anterior.

**R02 en adelante · La escalera de juegos** (una rama por máquina; el orden se puede ajustar):

| Máquina | Lo nuevo que enseña |
|---|---|
| **Pong** | dos jugadores, rebote, puntaje, la pelota que acelera; una IA simple |
| **Arkanoid** | grilla de ladrillos (array de structs), rebote según dónde pega, vidas, niveles |
| **Snake** (opcional, corto) | la grilla, la cola como cola de datos, crecer |
| **Tetris** | matrices y rotación, el tablero, líneas completas, la caída que se acelera |
| **Naves (tipo 1942)** | disparos y enemigos en arrays, aparición por oleadas, el fondo que se mueve |
| **Pac-Man** | el laberinto como mapa, los fantasmas con reglas simples de persecución, estados |
| **Plataformas (tipo Megaman)** | gravedad, salto, el mapa de bloques, la cámara que sigue, enemigos con patrón |
| **Proyecto final** | un juego propio, o «El Guardián de las Gemas» de FullCursos |

**Cada juego, claro y completo:** menú, partida, puntaje, vidas o niveles, fin del juego y volver a jugar. Cada rama
arranca con una **imagen de referencia** del juego terminado (para saber qué se hace y hasta dónde llega) y termina con
el juego entero andando.

Material de partida: `FullCursos/06-SDL3` (13 capítulos en C), `07-SDL3-Cpp`, `08-ProyectoFinal` y el SDL2 desde
ensamblador de `28-Ensamblador-32-64` (parte 4). Los juegos de la escalera se escriben nuevos, sencillos y muy
explicados.

### 4.1 Cómo corre en el navegador

- El código del alumno se compila con el **Clang en WebAssembly que ya usa C** (D98), en su navegador.
- Las funciones de SDL3 que usa el curso (`SDL_Init`, `SDL_CreateWindow`, `SDL_CreateRenderer`, `SDL_PollEvent`,
  `SDL_SetRenderDrawColor`, `SDL_RenderFillRect`, `SDL_RenderPresent`, `SDL_GetTicks`, texturas, texto, sonido,
  `SDL_Gamepad`…) las resuelve un **«SDL3 de la plataforma»** en JavaScript, que dibuja en un lienzo de la página.
  Con los mismos nombres y la misma forma de uso que SDL3 real.
- El joystick anda en la web: el navegador lee joysticks y gamepads (USB o de consola).
- Corre en una caja como la de JavaScript: sin red, sin ver la sesión, con un tope para el Bucle Eterno.
- **Por qué no Emscripten:** es el que convierte un juego SDL en página, pero corre en una compu (pesa unos 2 GB, con
  Python y Node); no entra en el navegador del alumno, y en el servidor no se compila código de alumnos.
- Lo que el SDL de la plataforma no tenga, el curso no lo usa. La lista exacta sale del temario.

### 4.2 Micro-misiones que se comprueban solas

El juego corre unos cuadros con **teclas simuladas** y se revisa el resultado (dónde quedó la paleta, cuántos puntos
hay, si la pelota rebotó). Ejemplos: «que la paleta no salga de la pantalla», «sumá un punto al romper un ladrillo».
El docente corrige solo los proyectos.

### 4.3 Assets (gráficos y sonidos)

Referencias que pasó el docente (2026-11-25). **Antes de usar cada uno, revisar su licencia** (que permita usarlo en
un curso, y si pide créditos) y anotarlo en una página de créditos del curso:

- Sonidos: Freesound, por ejemplo https://freesound.org/people/Victor_Natas/sounds/766921/ (cada sonido tiene su
  propia licencia: CC0 o con atribución).
- Personajes y escenarios: KayKit de Kay Lousberg (https://kaylousberg.itch.io/) y Pixel Adventure de Pixel Frog
  (https://pixelfrog-assets.itch.io/pixel-adventure-1).
- Paleta: Resurrect 64 (https://lospec.com/palette-list/resurrect-64), para que todos los juegos de la ciudad compartan
  colores.
- Sprites generados: SpriteCook (https://www.spritecook.ai/), revisando sus términos de uso.

Los assets van a la plataforma (para la web) y adentro del .zip para bajar.

### 4.4 La caja de herramientas de SDL (pedido del docente, 2026-11-25; hecha como R09 el 2026-11-28)

Que el alumno conozca **todas las bibliotecas** que acompañan a SDL, para que después pueda hacer lo que quiera por su
cuenta. En FullCursos casi no están: `SDL_image` solo para `IMG_Load`, `SDL_mixer` y `SDL_ttf` nombradas una vez, y
`SDL_net` nada; tampoco el audio, los archivos ni los hilos del propio SDL3. Se suman, sencillas y muy explicadas.

Cada una, con lo mismo: **para qué sirve**, **un ejemplo mínimo** que se juega en la página, **cómo se instala** en
Linux y en Windows, y **en qué juego de la escalera se usa** (así no queda suelta).

| Biblioteca | Para qué sirve | En la web (SDL de la plataforma) | Dónde se usa |
|---|---|---|---|
| **SDL3** (el núcleo) | ventana, dibujo, eventos, teclado, mouse, joystick, tiempo (lo de la fase 1) | ya anda | Clase 0 y R01 |
| **SDL3**: audio | sonidos `.wav` (`SDL_LoadWAV`, `SDL_AudioStream`) | con el audio del navegador | R01 · Sonido; el «pong» del rebote |
| **SDL3**: archivos | guardar y leer los récords (`SDL_IOFromFile`, `SDL_GetPrefPath`) | una carpeta de mentira, como en C (D98) | la tabla de récords de Snake y Tetris |
| **SDL3**: hilos y temporizadores | hacer dos cosas a la vez (`SDL_CreateThread`, `SDL_AddTimer`) | solo explicado (en la web no hay hilos); se prueba al bajarlo | nodo de lectura, al final |
| **SDL3_image** | cargar PNG y JPG como texturas (`IMG_LoadTexture`) | lo decodifica el navegador | R01 · Imágenes y sprites; todos los juegos con dibujos |
| **SDL3_ttf** | texto con fuentes de verdad, **con tildes y ñ** (`TTF_OpenFont`, `TTF_RenderText_Blended`) | con las fuentes que vienen en el curso | menús y puntajes desde Arkanoid (lo que el texto de 8 × 8 no puede) |
| **SDL3_mixer** | música de fondo y muchos efectos a la vez (`Mix_LoadMUS`, `Mix_PlayChannel`) | con el audio del navegador | la música de Tetris y Pac-Man |
| **SDL3_net** | jugar entre dos compus por la red (TCP y UDP) | **sin red real** (regla de la plataforma): una **red de mentira** entre dos ventanas del mismo juego en la página, como el Puerto simulado de JavaScript | **R10 · Pong para dos compus** (hecha el 2026-11-28; se juega de verdad al bajarlo) |
| Otras, para saber que existen | `SDL_gpu` (dibujo con la placa de video, el puente a OpenGL), `SDL3_rtf`, `SDL_shadercross` | solo explicadas | nodo de lectura «¿Y ahora qué?» |

- **Dónde se ve todo junto:** una rama **«La caja de herramientas»** (lectura + micro-misiones cortas), y en la
  Enciclopedia del alumno una ficha por biblioteca (como los artefactos), con su ejemplo para copiar.
- **Bajar y correr en la compu** (fase 6): el .zip trae SDL3 y las bibliotecas que use ese juego (image, ttf, mixer,
  net), así no tiene que instalar nada.
- **A confirmar al llegar:** las versiones estables de SDL3_mixer y SDL3_net en ese momento (las de SDL3 salieron
  después que el núcleo) y la licencia de cada fuente y sonido (§ 4.3).

### 4.5 Lo que faltaba en FullCursos: ya está agregado (2026-11-25)

Regla del docente: lo que falte en FullCursos se suma (allá, con su propia sesión) y queda anotado. Se pidió con el
prompt de esta charla y el 2026-11-25 FullCursos ya lo trae, marcado «(agregado: nuevo en esta versión)»:

- **`06-SDL3`, bloque nuevo 14–23** (en C, con `main.c`, `build.sh`, `CMakeLists.txt` y README):
  14 Gamepad · 15 Texto en pantalla · 16 Imágenes y sprites (SDL3_image) · 17 Audio (`SDL_LoadWAV`,
  `SDL_AudioStream`) · 18 Fuentes (SDL3_ttf, con `assets/fonts/DejaVuSans.ttf`) · 19 Música y efectos (SDL3_mixer 3,
  funciones `MIX_*`) · 20 Récords (`SDL_GetPrefPath`, `SDL_IOFromFile`) · 21 Hilos y timers · 22 Red (SDL3_net,
  funciones `NET_*`, TCP en localhost y entre dos compus) · 23 ¿Y ahora qué? (lectura: SDL_GPU, SDL_shadercross,
  SDL3_rtf).
- **`29-Juegos-SDL3`, etapa nueva:** 01 Pong · 02 Arkanoid · 03 Snake (con récords) · 04 Tetris (con música) ·
  05 Naves · 06 Pac-Man · 07 Plataformas · **08 Pong en red** (servidor que manda, protocolo de texto, recibir → simular
  → enviar). Cada uno de 250 a 500 líneas, completo (menú, partida, puntaje, vidas o niveles, fin, volver a jugar),
  con sonido **generado con código** (sin archivos) y teclado y joystick.
- **`external/`:** `build-sdl3-image.sh`, `-ttf.sh`, `-mixer.sh`, `-net.sh` (se instalan junto a SDL3, sin sudo).
- **Cambio de versión:** FullCursos pasó a **SDL 3.4.x** (SDL3_mixer pide 3.4 o más). Los capítulos 01–13 siguen
  iguales. Para Linux hay que instalar antes `libasound2-dev libpulse-dev libudev-dev` (si no, SDL queda sin sonido
  ni joystick). La prueba de la fase 1 se hizo con 3.2.26: al retomar, compilar 3.4 y repetirla.
- Todos los programas aceptan `./build.sh N` (corren N segundos y salen: `SDL_atof(argv[1])`). En la web no hay
  argumentos, así que juegan sin límite.

**De dónde sale cada parte del curso** (el temario de `cursos/videojuegos/` lo repite al lado de cada nodo):

| Curso | FullCursos |
|---|---|
| Clase 0 y R01 · Lo básico | `06-SDL3` 01–13 |
| R01 · Joystick, texto, imágenes, sonido | `06-SDL3` 14–17 |
| La caja de herramientas (§ 4.4) | `06-SDL3` 18–23 |
| La escalera de juegos (R02 en adelante) | `29-Juegos-SDL3` 01–07 |
| Rama final: Pong para dos compus | `29-Juegos-SDL3` 08 |
| Proyecto final | `08-ProyectoFinal` (C++) o un juego propio |

**Velocidad (2026-11-25, el docente vio que el 1942 se trababa):** con `SDL_SetRenderVSync(renderer, 1)`,
`SDL_RenderPresent` espera al próximo cuadro (60 por segundo, como en la compu: antes corría a lo loco); las letras de
`SDL_RenderDebugText` se pintan una vez por color y se reusan; ceder sin esperar no suma los 4 ms de `setTimeout`.
Con VSync todos van a 60–62 cuadros por segundo (la prueba lo controla); con `SDL_Delay(16)`, a 53–56; sin ninguno
de los dos (06-GameLoop), a lo que dé, igual que en la compu. Un carácter nulo pegado se saca antes de compilar.

**Para corregir en FullCursos** (aviso de Clang, 2026-11-25): en `29-Juegos-SDL3/08-PongEnRed/main.c`, salir con Escape o
cerrar la ventana desde el menú hace `goto salir` antes de `int ret = 0;`, y `return ret;` devuelve un valor sin
iniciar. Se arregla declarando `int ret = 0;` antes del menú. Y en `05-Naves`, el renglón «Mover: flechas/WASD (o
gamepad). Disparar: Espacio (o boton A).» del menú es más ancho que la ventana (560 px) y se corta a la derecha,
también en la compu.

El Pong de la fase 1 (`resources/games/pong.c`) era solo la prueba técnica: el curso usa el de
`29-Juegos-SDL3/01-Pong`, armado de a poco con micro-misiones.

### 4.6 El SDL3 de la plataforma frente a FullCursos (hecho el 2026-11-25, a probar)

**Hecho (fase 3, 2026-11-25):** los **30 programas** de `06-SDL3` (01–22) y `29-Juegos-SDL3` (01–08) compilan y se
juegan en la web, con sonido, imágenes, fuentes con ñ, música, récords guardados, hilos emulados y la red de mentira
(el Pong en red, en dos ventanas). Prueba: `node scripts/videojuegos/probar-fullcursos.mjs [carpeta] [filtro]`.
Lo que se agregó, por grupo (la tabla dice qué era y cómo quedó resuelto):

Se comparó cada función de SDL que usan los capítulos 14–23 y los 8 juegos con `resources/js/runners/sdl3/SDL.h`
(2026-11-25). Los juegos 01–07 usan casi solo lo que ya anda; lo grande es el audio. Va en la fase 3:

| Grupo | Funciones | Cómo quedó en la web | Lo usan |
|---|---|---|---|
| Utilidades de C | `SDL_atof`, `SDL_sin`, `SDL_strlcpy`, `SDL_strcasecmp`, `SDL_memcpy`, `SDL_memmove`, `SDL_sscanf`, `SDL_zero` | en el mismo `SDL.h`, con la biblioteca de C | todos |
| **Audio de SDL3** | `SDL_OpenAudioDeviceStream`, `SDL_PutAudioStreamData`, `SDL_ResumeAudioStreamDevice`, `SDL_DestroyAudioStream`, `SDL_GetAudioStreamQueued`, `SDL_LoadWAV`, `SDL_GetCurrentAudioDriver` | con el audio del navegador (Web Audio): las muestras que arma el juego se reproducen tal cual | 17 y **los 8 juegos** |
| Texturas e imágenes | `SDL_CreateSurface`, `SDL_FillSurfaceRect`, `SDL_BlitSurface`, `SDL_MapSurfaceRGBA`, `SDL_CreateTexture`, `SDL_UpdateTexture`, `SDL_CreateTextureFromSurface`, `SDL_RenderTexture`, `SDL_RenderTextureRotated`, `SDL_SetRenderTarget`, `SDL_SetTextureColorMod`/`AlphaMod`/`ScaleMode`, `IMG_Load`, `IMG_LoadTexture`, `IMG_SavePNG`, `SDL_LoadBMP` | superficies en la memoria del juego (mismo `struct` que SDL3); texturas como lienzos; PNG, JPG, BMP, GIF y WebP los decodifica el navegador | 16, 18 |
| Fuentes (SDL3_ttf) | `TTF_Init`, `TTF_OpenFont`, `TTF_RenderText_Blended`, `TTF_CloseFont`, `TTF_Quit` | el lienzo dibuja el texto con el archivo `.ttf` del juego; DejaVu Sans viene con la plataforma en `assets/fonts/DejaVuSans.ttf` (`public/games/assets/`, con su licencia) | 18 |
| Música (SDL3_mixer 3) | `MIX_Init`, `MIX_CreateMixerDevice`, `MIX_LoadAudio`, `MIX_CreateSineWaveAudio`, `MIX_CreateTrack`, `MIX_SetTrackAudio`, `MIX_PlayTrack`, `MIX_PauseTrack`, `MIX_ResumeTrack`, `MIX_SetTrackGain`, `MIX_PlayAudio`, los `Destroy` y `SDL_*Properties` | Web Audio: WAV leído por la plataforma, OGG y MP3 por el navegador; una pista por `MIX_Track`, con vueltas, pausa y volumen | 19 |
| Archivos | `SDL_GetPrefPath`, `SDL_IOFromFile`, `SDL_ReadIO`, `SDL_WriteIO`, `SDL_CloseIO` | una carpeta propia del juego que **queda guardada en el navegador** de cada uno entre partidas (decidido 2026-11-25: el récord sigue ahí la próxima vez) | 20, Snake |
| Hilos y timers | `SDL_CreateThread`, `SDL_WaitThread`, `SDL_GetAtomicInt`, `SDL_SetAtomicInt`, `SDL_AddTimer`, `SDL_RemoveTimer`, `SDL_PushEvent`, `SDL_RegisterEvents` | los timers y los eventos propios, sí; **los hilos se emulan** (decidido 2026-11-25): se turnan con el bucle del juego en cada pausa, así el mismo código anda en la web y, al bajarlo, con hilos de verdad | 21, 22 y Pong en red |
| Red (SDL3_net) | `NET_Init`, `NET_ResolveHostname`, `NET_CreateServer`, `NET_AcceptClient`, `NET_CreateClient`, `NET_WaitUntilConnected`, `NET_ReadFromStreamSocket`, `NET_WriteToStreamSocket`, los `Destroy` y `NET_Quit` | **sin red real** (regla de la plataforma): la red de mentira; la página conecta los juegos por número de puerto (el mismo juego con un hilo servidor, o **Otra ventana** del mismo juego al lado) | 22, Pong en red |

## 5. Bajarlo y correrlo en la compu

- Botón **Bajar** (como en Mis prácticas, D124): un .zip con el juego, SDL3 y un lanzador para **Linux** y otro para
  **Windows** (como el Ejecutor de Java, D85). Doble clic: compila y abre la ventana.
- **El mismo archivo compila igual** en la web y en la compu: esa es la prueba de que el SDL de la plataforma está bien.
- Instrucciones siempre para los dos sistemas (regla de siempre).
- **Hecho (fase 6, 2026-11-29, a probar):** ver § 12.

## 6. Requisitos entre cursos (sirve para todos)

- Un curso puede **exigir haber completado un nodo de otro curso**.
- Si no lo cumple, el curso lo dice claro: «Para avanzar se requiere **«Arrays de structs»** (el jefe de la rama R02)
  del curso **Las Forjas de Hierro (C)**», con un botón para ir ahí.
- Usos: **Videojuegos** pide C hasta R02-N07; **Ensamblador 32/64** pide el curso de **8086**.
- Decidido (§ 8): la Clase 0 se prueba igual; el cartel aparece al querer inscribirse o abrir el primer nodo.

**Hecho (fase 2, 2026-11-25, a probar):**
- Tabla `course_prerequisites` (curso → nodo de otro curso), `Course::prerequisites()` y
  `TreeAccess::missingPrerequisites()`: lo que le falta al alumno (el staff no tiene requisitos; un nodo o un curso sin
  publicar no se exige, porque no se podría cumplir).
- **Sin cumplirlo:** no se pide la inscripción (`EnrollmentRequester`; renovar sí, porque ya lo venía cursando) y no se
  abre el raíz (`TreeAccess::BLOCK_PREREQUISITES`). La Clase 0 de prueba sigue abierta.
- **La ficha del curso** muestra el cartel «Este curso se apoya en otro» con la frase («Para avanzar se requiere
  «Arrays de structs» del curso «Las Forjas de Hierro».»), un botón **Ir a** cada curso que falte y, en lugar de
  «Solicitar inscripción», que se pide cuando lo complete.
- **Cargarlos:** en *Admin → Cursos → Editar*, «Requisitos de otros cursos» (curso y nodo, Agregar/Quitar), o en el
  meta del curso al importar: `requiere: c:R02-N07` (FORMATO-CURSO § 2).
- El docente que aprueba un pago a mano no se frena (es su decisión), pero el alumno igual no abre el raíz hasta
  cumplirlo.
- Se cargan cuando existan los cursos: Videojuegos → `c:R02-N07`; Ensamblador 32/64 → el jefe final de 8086.
- Tests: `tests/Feature/Student/CoursePrerequisitesTest.php`.

## 7. Fases (se frena al final de cada una)

1. **Prototipo:** Pong editable y jugable en la página, con teclado y joystick, y el mismo archivo compilando con SDL3
   real en Linux. Si anda, el resto es posible.
2. **Requisitos entre cursos** (§ 6), con Videojuegos y Ensamblador 32/64.
3. **El SDL3 de la plataforma completo** para R00 y R01 (con el audio, los archivos, SDL3_image, SDL3_ttf y SDL3_mixer,
   § 4.4), y la prueba de que cada ejemplo da lo mismo en la web y en la compu.
4. **El curso:** historia, Clase 0 y R01 con micro-misiones; Kira mejorada (hoja de 8 ángulos), Arcadia, las criaturas,
   escenas.
5. **La escalera de juegos**, una máquina por vez; al final, la caja de herramientas y la red de mentira de SDL3_net
   (§ 4.4).
6. **Bajar y correr en la compu** (el .zip con lanzadores).
7. Después: las alas de SFML, Phaser y OpenGL.

## 8. Decisiones cerradas (2026-11-25)

- La escalera de juegos queda así; cada juego, claro y completo.
- Los cameos de Nova y Zed, sí, siempre que sumen (sus temas, en el universo de cursos).
- La Clase 0 se prueba sin el requisito, con imágenes de referencia de cada juego.
- El mundo es **una ciudad con mapa** (como un gran centro de entretenimiento, sin apuestas): **Ciudad Arcadia**.
- El curso se llama **«Videojuegos: Ciudad Arcadia»**.
- Los lugares del mapa (§ 2.1) quedan así; como es un juego, pueden cambiar más adelante.
- **Pixelia** queda reservado para un futuro curso de **pixel art**.
- **El final de la escalera (2026-11-28):** después de la Montaña Rusa van **R09 · La caja de herramientas** (§ 4.4),
  **R10 · Pong para dos compus** (la red de mentira) y, como gran final, **R11 · El Castillo del Vidriero**. El
  Castillo rehace en C **«El Guardián de las Gemas»** de FullCursos (que está en C++ con clases) como rama guiada con
  micro-misiones, y al cierre suma un **juego propio opcional** que corrige el docente. Su último pedazo de mapa
  **suma una parte más** del misterio del portal sin cerrarlo (como en los demás cursos): el portal es como un juego,
  un bucle que escucha y espera que alguien del otro lado apriete «empezar»; vuelve el «para quien llegue» de la
  Plantilla de HTML.

## 9. Fase 1: el prototipo (hecho el 2026-11-25, a probar)

*Herramientas → Juegos con SDL3 (prueba)* (`herramientas/arcadia`, por ahora **solo el staff**): el Pong completo
(`resources/games/pong.c`: menú, uno o dos jugadores, la compu como rival, pelota que acelera, puntaje hasta 5, fin y
volver a jugar), editable, con **Jugar**, **Bajar**, **Cerrar el juego** y **Pantalla completa**.

- **El mismo archivo compila con SDL3 real**: `gcc -std=c11 -Wall -Wextra pong.c -o pong $(pkg-config --cflags --libs sdl3)`
  (probado en Linux con SDL3 3.2.26 compilado en `~/.local/sdl3`, sin avisos).
- **El SDL3 de la plataforma:** `resources/js/runners/sdl3/SDL.h` (los nombres, tipos y constantes de SDL3: ventana,
  renderer, colores, rectángulos, líneas, puntos, escala, `SDL_RenderDebugText`, eventos, teclado, mouse, gamepad,
  tiempo, azar, `SDL_Log`) + `resources/js/workers/sdl-run.worker.js` (dibuja en un lienzo con doble buffer, como SDL)
  + `resources/js/runners/sdl.js` (compila con el Clang de C, abre el lienzo, manda teclado, mouse y joysticks).
  La letra de 8 × 8 es la de SDL3 (`sdl3/font8x8.js`, dominio público): el texto se ve igual que en la compu.
- **El bucle `while` del juego** se pausa en `SDL_Delay`, `SDL_RenderPresent` y `SDL_PollEvent` con **JSPI**
  (`WebAssembly.Suspending`): anda en **Chrome y Edge**; los demás navegadores reciben un aviso. Si hace falta Firefox
  o Safari, la alternativa es Asyncify (binaryen en el navegador, ~10 MB más).
- **Seguridad:** el juego corre en su propio worker y solo ve lo que le da el SDL de la plataforma (no la página, ni la
  sesión, ni la red). Si deja de ceder el control 3 segundos (el **Bucle Eterno**), se corta.
- **Joystick:** el navegador lee joysticks y controles (USB o Bluetooth) con el mapeo estándar; se conectan tocando un
  botón. En el Pong, la cruz o la palanca mueven la paleta y START empieza.
- **No anda todavía:** imágenes (texturas), sonido, texto con tildes (SDL3 tampoco lo tiene en el texto de depuración),
  guardar en Mis prácticas, el .zip con lanzadores (fase 6).
- **Prueba:** `node scripts/videojuegos/probar.mjs [carpeta]` (Chrome, con la plataforma local en el puerto 8123):
  compila, menú, la pelota se mueve, W sube la paleta, un joystick simulado la baja, ESC, cerrar, error de compilación,
  Bucle Eterno, `printf` y `SDL_Log`.

**Pedagogía (pedido del docente, 2026-11-25):** el Pong de la prueba es el juego terminado. En el curso se arma de a
poco, como en los otros cursos: un concepto por micro-misión, todo muy explicado, y el juego entero al final de la rama.

## 10. Fase 4: el curso (empezada el 2026-11-25, a probar)

**Hecho:**
- **El robot de Arcadia** (las micro-misiones de juego que se comprueban solas, § 4.2): el SDL3 de la plataforma tiene un
  **modo prueba** (`workers/sdl-run.worker.js`): reloj de mentira (cada cuadro con VSync son 16,7 ms y `SDL_Delay` suma
  lo que pide sin esperar; `time()` y `SDL_GetTicks` también), azar con semilla fija (`SDL_rand`), las teclas, el mouse
  y un joystick de prueba que llegan en el cuadro que dice la prueba, y al final un informe: `ventana`, `pixel X Y`,
  `buscar #rrggbb`, `textos`, `sonido`, `terminó`. El mismo código da siempre lo mismo. Formato en FORMATO-CURSO § 6 bis.
- **Comprobar** al lado de **Jugar** en cada micro-misión de juego; los renglones que no coinciden salen con ✓ y ✗ en el
  tablero del juego. Sin «pegá la salida de tu compu» (un juego no imprime su pantalla).
- `App\Support\GameMission` (el importador junta Eventos y Estado en `checks` y avisa lo que no entiende) y
  `node scripts/videojuegos/probar-curso.mjs cursos/videojuegos [--only=R00] [--fill] [--force]`.
- **`cursos/videojuegos/00-curso.md`**: el curso (publicado desde el 2026-11-26, `requiere: c:R02-N07`), el diccionario (créditos,
  Arcadia, Ciudad Arcadia, los cinco glitches del bestiario, la historia de entrada y de cierre) y la **Clase 0, «La
  máquina que se enciende»** (la Boletería): la ventana, los colores RGB, el bucle del juego y cerrar bien, con 5
  micro-misiones (el título, el fondo violeta, la cruz de la ventana, ESC e INSERT COIN). La última muestra el primer
  pedazo del mapa del Vidriero. Lo carga el seeder local (`VideojuegosCourseSeeder`).
- Tests: `tests/Feature/Student/GameMissionTest.php`.

- **`cursos/videojuegos/01-banco-de-pruebas.md`** (hecho el 2026-11-26): R01, el Banco de Pruebas de Arcadia, 10 nodos con
  4 micro-misiones cada uno (40), todas comprobadas por el robot. La ventana y los colores ya estaban en la Clase 0, así
  que R01 arranca en los rectángulos:
  1. Rectángulos y coordenadas (la caja centrada, el marco, el orden de dibujo, una fila de ladrillos con `for`).
  2. Eventos y teclado (un paso por toque, mantener apretado, las cuatro flechas, los bordes).
  3. El mouse (la mira, la marca del clic, ¿le pegué al botón?, la cuenta de clics).
  4. Movimiento y delta time (medir el cuadro, píxeles por segundo, rebotar, en diagonal).
  5. Colisiones (la prueba AABB, juntar la gema una vez, frenar contra la pared, la paleta).
  6. El joystick (abrirlo, la cruz, la palanca con zona muerta, el botón A y el escudo de luz de Kira).
  7. Texto y puntaje (las vidas, sumar con la barra, centrar, letras grandes con la escala).
  8. Imágenes y sprites (una grilla de píxeles hecha textura, reusarla, animar con el reloj, el espejo; la Fuga de
     Texturas). Las imágenes de archivo (`SDL_LoadBMP`, SDL3_image) se usan en las máquinas.
  9. Sonido (muestras y frecuencia, un pitido con un seno, por tecla, cuántas muestras, el tic del rebote). Los archivos
     de sonido (SDL3_mixer), en las máquinas.
  10. Jefe: Junta las gemas (moverse sin salirse, gemas al azar, el reloj de 10 s y el fin, la revancha con R): el
      segundo pedazo del mapa del Vidriero, con la Torre que no para.
- Arreglos del robot al escribirlo: lo del cuadro 0 llega después de `SDL_Init`, y los rectángulos con decimales se
  pintan con bordes nítidos, como SDL (antes salía medio píxel borroneado). Se sumaron `SDL_HasRectIntersection(Float)` y
  `SDL_PointInRect(Float)` al SDL.h de la plataforma.

- **Imágenes (2026-11-26):** el proyecto de Kira (`4092585402994005468`) es del editor nuevo de Stitch y el MCP no ve sus
  pantallas; el docente subió las Kiras al proyecto del Mirador (`7987528111863289727`, editor clásico, que ya tiene la
  hoja de Gheco). Ahí quedó la **hoja de 8 ángulos de Kira de Arcadia** (`e45aeaf3…`, desde la imagen del guantelete con
  el control, `15682724029684616970`) y la de **Arcadia** (`ba550cf0…`): el docente eligió el mono mostaza con chaleco negro y el cubo de colores que brilla desde adentro, con el rodete rojizo y los auriculares gamer al cuello (cuerpo entero `efb10edd…`). Las cinco criaturas (diseño aprobado `3fc790ea…`) con sus hojas: el Glitch `bb6b18f7…`, el Fantasma del Fotograma `aff1ed36…` (el primer intento perdió las copias y los ojos huecos), el Atraviesaparedes `3c56cd0f…` (atraviesa una pared de vidrio), el Bucle Eterno `cf04c6b1…` y la Fuga de Texturas `26c55040…` (detalle aceptado: la figura que descansa salió como nube lisa; el segundo intento se mezcló con el Glitch). Stitch copió en varias la frase de restricciones de la lámina en el borde inferior: se tapó en la copia local (`referencias/7987528111863289727/`), en Stitch sigue. En Stitch,
  siempre el editor clásico.

- **Publicado con 12 nodos (2026-11-26, pedido del docente para activarlo y promocionarlo):** `publicado: si` y el primer
  nodo de la escalera, **`cursos/videojuegos/02-la-cancha-de-las-paletas.md`**: R02-N01 «La cancha y las dos paletas»
  (la red con un `for`, dos jugadores en un teclado, la pelota con `vx`/`vy` que rebota arriba y abajo, y la paleta que
  la devuelve; se juega de a dos). Las 4 micro-misiones, comprobadas por el robot. Lo que sigue de Pong (los puntos, la
  pelota que acelera, la IA simple, el menú y el fin) es la fase 5. Escenas: las 49 hechas.

## 11. Fase 5: la escalera de juegos (empezada el 2026-11-26, con el OK del docente)

**R02 · La Cancha de las Paletas: Pong, completa** (`cursos/videojuegos/02-la-cancha-de-las-paletas.md`, 7 nodos y 28
micro-misiones, todas comprobadas por el robot):
1. La cancha y las dos paletas (la red, dos jugadores, el rebote, la paleta que devuelve).
2. Los puntos (sumar, el saque hacia el otro lado, el marcador grande con la escala, un respiro antes del saque).
3. La pelota que acelera (×1.1 por golpe, el tope de 600 contra el Atraviesaparedes, el ángulo según dónde pega).
4. La máquina juega (seguir con velocidad máxima, la zona muerta, volver al medio, uno o dos jugadores).
5. Menú, partido y fin (`enum` de estados, empezar con espacio, fin a 5, revancha con R, ESC al menú).
6. Sonido y pausa (el toc y el bum con `pitido`, la pausa con P, el silencio con M).
7. Jefe: El Campeón Invicto (la rapidez que crece con el marcador, el saque al azar, fácil o difícil, el cartel del
   campeón centrado): el tercer pedazo del mapa del Vidriero (el muro de ladrillos) y la **Paleta del Campeón**.

Se escribieron con un generador de plantillas por nodo (cada micro-misión es el mismo programa con los bloques de las
anteriores puestos y un «/* acá */» donde va lo suyo); el .md es la fuente. El Campeón Invicto tiene ficha en
`PERSONAJES.md` e imágenes en la Enciclopedia. Las 73 escenas y la hoja de 8 ángulos del Campeón, hechas
(2026-11-26).

**R03 · El Muro de Ladrillos: Arkanoid, completa** (`cursos/videojuegos/03-el-muro-de-ladrillos.md`, 7 nodos y 28
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r03/`, se genera entero con
`gen.py r03 n01 … n07`):
1. La paleta y la pelota (la paleta de abajo con tope, tres paredes, la paleta devuelve, la pelota pegada hasta el
   espacio).
2. Una fila de ladrillos (un arreglo de `struct Ladrillo`, armar con `for`, romper y rebotar, puntos, `break` contra el
   Atraviesaparedes de la junta).
3. La pared entera (dos `for` en un arreglo largo `f * COLUMNAS + c`, un color por fila, más puntos arriba, la fila de
   metal con dos golpes).
4. Rebote según dónde pega (el ángulo de la paleta, el golpe de costado mirando dónde estaba la pelota un cuadro antes,
   la pelota que se apura con tope, la paleta con el mouse).
5. Vidas, fin y revancha (tres vidas, `enum` con PERDISTE y GANASTE, contar los que quedan, la función `armarPared` y
   la R).
6. Menú, niveles y sonido (el menú, el nivel dibujado con letras `#`, `.` y `M`, dos niveles con `nivel` global, el
   toc, el tic y el bum).
7. Jefe: El Muro Gruñón (el muro que baja cada 8 s con un temporizador, la cápsula al azar que agranda la paleta, el
   récord, el cartel centrado): el cuarto pedazo del mapa del Vidriero (el Jardín de la Serpiente) y el **Ladrillo
   Arcoíris** (imagen en `cursos/videojuegos/items/`).

El Muro Gruñón tiene ficha en `PERSONAJES.md` e imágenes en la Enciclopedia (cuerpo entero
`818b2e4d39a341e1b9154b8ec4c2fa8d`). Las 28 escenas de R03 y la hoja de 8 ángulos del Muro (`766633aa7c5849dea015f5bbcb740d71`), hechas (2026-11-26). Para probar las
micro-misiones nuevas: `probar-curso.mjs --fill` escribe la salida y recién la pasada **sin** `--fill` compara con el
código inicial. 
**R04 · El Jardín de la Serpiente: Snake, completa** (`cursos/videojuegos/04-el-jardin-de-la-serpiente.md`, corta como
pedía § 4: 5 nodos y 20 micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r04/`):
1. La grilla y la cabeza (la grilla con dos `for`, celdas en lugar de píxeles, avanzar con un reloj, las flechas, dar la
   vuelta con `%`).
2. La cola que sigue (la serpiente en dos arreglos, dibujarla, armarla en fila, cada parte adonde estaba la de adelante
   recorriendo de atrás para adelante, sin media vuelta).
3. La fruta y crecer (comer comparando celdas, la fruta al azar, crecer copiando la última parte, cada vez más rápido
   con tope).
4. Morderse, menú y revancha (`enum`, el reloj solo corre jugando, la R deja todo como al principio, el sonido).
5. Jefe: La Serpiente Jardinera (macetas que hay que esquivar, la función `libre` y el `do … while` para que la fruta
   caiga en un lugar libre, la fruta dorada con temporizador, el cartel final centrado que pide 15 anillos): el quinto
   pedazo del mapa (la Torre que no para) y la **Escama de Luz**. Una maceta está justo donde cae la primera fruta con la
   semilla fija, para que el robot pueda comprobar la función `libre`.

La Serpiente Jardinera tiene ficha en `PERSONAJES.md`, imágenes en la Enciclopedia y hoja de 8 ángulos. Escenas: 9 de
20 (2026-11-26); las 11 que faltan esperan el cupo diario de Stitch. Desde R04-N02 los pedidos nombran el brazal de
control de juego de Kira (antes casi nunca salía).

**R05 · La Torre que no para: Tetris, completa** (`cursos/videojuegos/05-la-torre-que-no-para.md`, 6 nodos y 24
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r05/`, se genera entero con
`gen.py r05 n01 … n06`). El pozo es de 10 × 20 casillas de 24 píxeles, centrado (`OX` 200):
1. El pozo y la pieza (el tablero como matriz con dos `for`, la pieza en una cajita de 4 × 4, bajar con un reloj, las
   flechas).
2. Chocar y quedarse (la función `cabe` que pregunta antes de mover: paredes, piso y casillas ocupadas; fijar la pieza
   en el pozo y sacar otra; apenas no puede bajar, se queda).
3. Girar y las siete piezas (girar armando otra matriz, `girada[f][c] = pieza[3 - c][f]`; si no cabe, tres giros más;
   las tablas `PIEZAS[7][4][4]` y `COLORES`, `SDL_rand(7)`; el pozo guarda `tipo + 1`).
4. Líneas completas (caer de golpe con el espacio; `borrarLineas` revisa de abajo para arriba, baja todo y repite la
   fila con `f++`, y devuelve cuántas borró; líneas y puntos con la tabla `PREMIO`). El pozo arranca con una fila de
   escombros con un hueco en la columna 4, justo donde cae la pata de la primera T: así el robot puede comprobar el
   borrado.
5. Menú, fin y revancha (`enum`; se empieza con Enter porque el espacio hace caer; se pierde si la pieza nueva no cabe;
   la función `armar` arma el pozo al principio y en la revancha; el toc y el tin).
6. Jefe: La Torre que no para (la pieza siguiente, escombros desde abajo cada 10 s con un hueco al azar, el nivel cada
   20 s con la caída × 0,8 y tope de 0,1, el cartel final centrado que pide 10 líneas): el sexto pedazo del mapa (la
   Pista de los Biplanos) y la **Pieza Dorada**.

La Torre que no para tiene ficha en `PERSONAJES.md` y el pedido de imagen de la Pieza Dorada en `GameItems`.
**Hechos (2026-11-30):** el cuerpo entero (`39c6d347…`) y la hoja (`ad1f52df…`) de la Torre (en `chars` de
`pendientes.py` y en `hojas.json`), sus imágenes de la Enciclopedia, la de la Pieza Dorada y las 24 escenas. Lecciones: Gheco
salía enorme (pedirlo «DIMINUTO, del largo de la mano de Kira»), Kira con dos brazales (se corrige editando la escena:
«sacá el del brazo que…»), Arcadia sin mangas (pedir «mono de MANGAS LARGAS»); con la hoja de la Torre salió un brazo humano
o un gecko gigante: con su **cuerpo entero** (`39c6d347…`) y «TODO hecho de bloques, NO es un animal» sale bien.

**R06 · La Pista de los Biplanos: naves, completa** (`cursos/videojuegos/06-la-pista-de-los-biplanos.md`, 6 nodos y 24
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r06/`):
1. El biplano y el cielo (cuatro flechas mantenidas, `SDL_clamp`, nubes en un arreglo que bajan y vuelven arriba).
2. Las balas (un arreglo de `struct Bala` con `viva`: disparar buscando una libre con `break`, subir, apagarse al
   salir para reusarlas, el cargador que muestra las libres).
3. Los enemigos (otra pileta, uno por segundo con un temporizador, bajan y se escapan, cada bala contra cada enemigo
   con dos `for` y `SDL_HasRectIntersectionFloat`, los puntos).
4. Oleadas (el zigzag con `SDL_sinf`, oleadas de cinco con un respiro de 3 s, más rápidas en cada oleada, los
   enemigos que tiran: los tiros son otra pileta de `struct Bala`).
5. Vidas, menú y revancha (`dt = 0` fuera de la partida congela todo; el golpe se junta en un `bool` y resta una sola
   vida; dos segundos de parpadeo; la R apaga las tres piletas).
6. Jefe: La Nave Nodriza (aparece a los 20 s y va y viene, 20 vidas con su barra, bombas de agua de los dos
   costados con un contador `puestas`, `GANASTE` y el cartel centrado): el séptimo pedazo del mapa (el Tren Fantasma)
   y la **Hélice de Plata**.

Los globos son de juguete y la Nodriza moja, no lastima (apto para chicos). Para la prueba del jefe, el robot
esconde el biplano en la esquina izquierda: con la semilla fija, ahí llega vivo a los 20 segundos.
**Hechos (2026-11-30):** el cuerpo entero (`61c9042f…`) y la hoja (`1de0e3de…`) de la Nodriza (en `chars` de
`pendientes.py` y en `hojas.json`), sus imágenes de la Enciclopedia, la de la Hélice de Plata y las 24 escenas. Lecciones:
las descripciones fijas de Kira (UN SOLO brazal), Arcadia (MANGAS LARGAS) y Gheco (DIMINUTO, UN SOLO gecko) ya van en
`pendientes.py`; igual salieron dos Arcadias y dos geckos (se borra uno editando la escena) y letras en la pantalla o en
una etiqueta de la máquina (si es chiquita, se tapa a mano con un parche difuminado del fondo); con la hoja de la
Nodriza, una vez le salió góndola y ventanitas: con su **cuerpo entero** (`61c9042f…`) sale bien.

**R07 · El Tren Fantasma: el laberinto, completa** (`cursos/videojuegos/07-el-tren-fantasma.md`, 6 nodos y 24
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r07/`). Laberinto de 21 × 21
casillas de 20 píxeles dibujado con letras (`#`, `.`, `o`), simétrico y sin rincones aislados (201 chispas y 4 grandes):
1. El laberinto (las paredes desde el mapa, las chispas en una matriz de `bool`, las flechas, preguntar antes de
   avanzar y el túnel con `%`).
2. Comer chispas (comer y sumar, la flecha que espera con `qdx`/`qdy` y dobla apenas puede, la boca que mira hacia
   donde va, contar las que quedan).
3. Los fantasmas educados (un arreglo de `struct Fantasma`, un puntero `g` a cada uno, elegir al azar sin media vuelta,
   el rojo que persigue con la distancia `SDL_abs`, el choque que cuesta una vida y devuelve todos a la casa con
   `fantasmas[k] = casa[k]`).
4. Las chispas grandes (otra matriz, el susto de 6 s con `dt`, azules, huir con la misma cuenta al revés, comerlos por
   200 y el parpadeo de los últimos 2 s).
5. Menú, fin y revancha (`dt = 0` fuera de la partida, perder sin vidas o ganar sin chispas, la R rearma todo desde el
   mapa, el plin y el buuu).
6. Jefe: Los Cuatro Fantasmas (la función `hacia` para no repetir la cuenta, la rosa que se adelanta 4 casillas, el
   naranja tímido, salir de la casa de a uno con `continue`, el cartel centrado): el octavo pedazo del mapa (la Montaña
   Rusa) y el **Boleto Dorado**.

Los fantasmas son simpáticos y muy educados (sombrero de copa, reverencias): nada da miedo. Comerse un fantasma
asustado no tiene prueba propia (huyen y el robot no los alcanza con la semilla fija); la prueba de esa micro-misión
mira que huyan. **Hechos (2026-11-30):** el cuerpo entero (`6d42f0fe…`, burbujas con colita de niebla: diseño propio,
no los de ningún juego conocido) y la hoja (`b2d4bcaf…`) de los Cuatro Fantasmas (en `chars` de `pendientes.py`, que
ahora reconoce «los cuatro fantasmas» en minúscula, y en `hojas.json`), la Enciclopedia, el Boleto Dorado y las 24
escenas. Lecciones: con la hoja salían cinco o tres fantasmas; con el **cuerpo entero** y «EXACTAMENTE CUATRO, en UNA
FILA, de izquierda a derecha: rojo, rosa, celeste, naranja» salen bien; cuando la escena es de uno solo, pedir «SOLO el
rojo; los otros tres NO aparecen». La marquesina de la máquina sale casi siempre con letras («ARCADIA», «EL TREN
FANTASMA»): se tapa a mano con un desenfoque de la madera. Kira con dos brazales sigue pasando: «UN SOLO brazal en TODO
el cuerpo» ayuda, y si no, se edita nombrando el brazo (el de arriba o el de abajo en la imagen).

**R08 · La Montaña Rusa: plataformas, completa** (`cursos/videojuegos/08-la-montana-rusa.md`, 7 nodos y 28
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r08/`). Se maneja a
**Latita**, la aprendiz de lata del Robot Maestro, en un nivel de 40 × 15 casillas de 32 píxeles (el doble de ancho que
la ventana) dibujado con letras (`#` bloque, `f` ficha, `E` Resortín, `^` pinches, `M` bandera), con paredes a los dos
costados:
1. La gravedad y el salto (una velocidad `vy` que crece con `GRAVEDAD * dt`, caminar con `vx`, saltar con
   `vy = -SALTO` solo si `enSuelo` y el salto corto al soltar el espacio).
2. El nivel de letras (la función `toca(caja, letra)`, moverse de a un eje: de costado y volver, de arriba a abajo y
   aterrizar justo arriba de la fila o cabezazo; `enSuelo` con una rayita debajo de los pies; el pozo devuelve al
   principio).
3. La cámara (un número que se resta solo al dibujar, `SDL_clamp` para no ver afuera, las torres lejanas que se corren
   la mitad y las fichas en una matriz de `bool`, con el contador pegado al vidrio).
4. Los Resortines (salen de las `E` del mapa a un arreglo de `struct`, caminan, media vuelta al chocar y al ver que
   adelante del pie no hay piso, el choque que saca energía con el parpadeo `herida`).
5. El cañoncito (`mira`, una pileta de tres balas con `break`, apagarlas al salir de la **ventana** o chocar, dormir a
   los Resortines con dos `for`).
6. Menú, pinches y la cima (`dt = 0` fuera de la partida, `toca(latita, '^')`, perder al caerse o sin energía, ganar
   con la bandera, la barra de energía, la función `ponerEnemigos` para la revancha con la R y el sonido).
7. Jefe: El Robot Maestro (la arena con la puerta que se cierra, el jefe con la misma gravedad que salta cada 2 s hacia
   Latita, la tuerca de goma al aterrizar de un salto, 20 vidas con su barra y el cartel centrado): el último pedazo
   del mapa (el Castillo del Vidriero) y el **Resorte Dorado**.

Las burbujas de luz duermen a los Resortines (una siesta) y las tuercas son de goma: apto para chicos. Para las
pruebas del jefe, el robot cruza el nivel con un recorrido fijo (`ARENA` en `r08/n07.py`): duerme a dos Resortines,
salta el escalón y el pozo, sube a la plataforma de los pinches (abajo no se puede saltar: hay techo) y salta a la
arena; con 30 disparos le gana. **Hechos (2026-11-30):** el cuerpo entero (`f8b77120…`, redondeado y
bonachón: el primero salió flaco y con cara de calavera) y la hoja (`be3ab26f…`) del Robot Maestro, el cuerpo entero de
Latita (`35103ff9…`; los dos en `chars` de `pendientes.py`), la Enciclopedia, el Resorte Dorado y las 28 escenas (los
Resortines solo aparecen en la pantalla: sin referencia). Lecciones: cuando Latita va solo en la pantalla, **no** pasar
su referencia (si va, Stitch la dibuja en persona, afuera de la máquina) y describirla con palabras; los pedidos
**cortos** andan mejor (los largos se cortaban por tiempo, y Stitch los amplía igual) y de a uno cuando está lento; los
carteles «La Montaña Rusa» sobre la estructura se tapan rellenando la tabla con su color (un desenfoque deja una
mancha).

**R09 · La caja de herramientas: las bibliotecas de SDL, completa** (`cursos/videojuegos/09-la-caja-de-herramientas.md`,
6 nodos y 24 micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r09/`). Es
§ 4.4 hecha rama: la caja de herramientas del Vidriero, en el Banco de Pruebas, con un cajón por biblioteca. Un solo
juego crece de nodo en nodo, **«Fichas al vuelo»** (Latita atrapa fichas que caen), y cada nodo dice cómo se instala
en Linux y en Windows:
1. Imágenes de verdad: SDL3_image (`IMG_LoadTexture` una vez, la textura en una caja, recortar un cuadro de la hoja,
   animar con `tiempo * 8 % 3`, espejar con `SDL_RenderTextureRotated`).
2. Letras de verdad: SDL3_ttf (texto → superficie → textura, centrar con `titulo->w`, el reloj que se rehace solo
   cuando cambia el número, la sombra con `SDL_SetTextureColorMod`).
3. Música y efectos: SDL3_mixer (la mesa de mezcla, el efecto con `MIX_PlayAudio`, la música con su pista y
   `MIX_PROP_PLAY_LOOPS_NUMBER = -1`, pausa y volumen).
4. Guardar el récord: archivos (`SDL_GetPrefPath`, escribir y leer como texto, guardar solo si es récord, borrar
   guardando un 0; para que el robot lo vea, el récord se vuelve a leer del archivo en cada partida nueva).
5. Dos cosas a la vez (`SDL_AddTimer` con un evento propio de `SDL_RegisterEvents`, apagarlo, un hilo que prepara las
   estrellas con un `SDL_AtomicInt` y `SDL_WaitThread`).
6. Jefe: La Gran Fuga de Texturas (fichas falsas teñidas, que restan y suenan con `MIX_CreateSineWaveAudio`, la Fuga
   que crece con cada ficha perdida, el cartel final con TTF armado una vez y «¿Y ahora qué?»): el **Destornillador
   de Cristal** y el cajón «la red», con un candado de dos cerraduras (el gancho de R10).

**Los archivos que trae la plataforma** (propios, sin licencias de terceros: los dibuja y sintetiza
`scripts/videojuegos/assets.py`; están en `public/games/assets/` y en `GAME_ASSETS` de `resources/js/runners/sdl.js`):
`assets/images/latita.png` (hoja de 4 cuadros de 32 × 40), `assets/images/ficha.png`, `assets/sounds/ficha.wav` y
`assets/music/arcadia.wav`, además de la fuente DejaVu. **Arreglo de la plataforma (2026-11-28):** en la prueba, los
temporizadores (`SDL_AddTimer`) andaban con el reloj de la compu y no con el de la prueba, así que daban distinto según
la velocidad; ahora siguen el reloj de la prueba (`fireVirtualTimers` en `sdl-run.worker.js`). Fuera de la prueba,
igual que antes. El Destornillador de Cristal, hecho (2026-11-30). La Gran Fuga (2026-12-03): nube violeta con forma de ficha, servilleta de babero
y fichas robadas adentro; cuerpo entero `f2c2411220c44c0b98cf8f7ca29350ec` y hoja `7b2a1b4f6e084989a3a2ac34f624c258` (espera el OK del
docente). Escenas: `pendientes.py`.

**R10 · Pong para dos compus: la red, completa** (`cursos/videojuegos/10-pong-para-dos-compus.md`, 5 nodos y 20
micro-misiones, todas comprobadas por el robot; plantillas en `scripts/videojuegos/escalera/r10/`). Vuelve a la Cancha
de las Paletas: dos máquinas gemelas unidas por un cable y el cajón «la red» de R09, con su candado de dos cerraduras.
En la página, «la otra compu» es un hilo del mismo juego (así el robot la prueba); con **Otra ventana** se juega de a
dos, y al bajarlo, entre dos compus (`pong servidor` y `pong cliente 192.168.1.5`). Cada nodo dice cómo se instala
SDL3_net en Linux (cmake) y en Windows (`mingw-w64-ucrt-x86_64-sdl3-net`). Tema nuevo del universo: `juegos.red`.
1. La puerta y el timbre: servidor y cliente (`NET_CreateServer`, `NET_AcceptClient` sin esperar, `NET_ResolveHostname`,
   `NET_CreateClient`, mandar y leer bytes; 0 es «nada todavía» y -1, «se fue»).
2. El buzón: los mensajes llegan en pedazos (TCP es un río de letras: el buzón antes del bucle, sacar líneas hasta el
   `'\n'`, `SDL_sscanf` para leer números de una línea, el -1).
3. El mismo partido en dos pantallas (el anfitrión simula y manda `S …` en cada cuadro, el invitado copia y pide `I -1`,
   y el anfitrión recorta lo que pide con `SDL_clamp`: la travesura de Gheco; en una franja de abajo, lo que ve el
   invitado).
4. Dos ventanas, dos compus (un solo programa para los dos papeles: el menú, `paso` para cualquier rol, «NO HAY NADIE»,
   el puerto ocupado, «EL OTRO SE FUE» y practicar contra Arcadia de anfitrión o de invitado).
5. Jefe: El Campeón Invicto, del otro lado (el final a 5 lo decide el anfitrión, GANASTE o PERDISTE según quién sos y la
   revancha de dos cerraduras, con la línea `R`): el **Cable de las Dos Puntas** y la nota del Vidriero («Dejé una
   puerta abierta, escuchando en un puerto»), que lleva al Castillo.

**Arreglos de la plataforma (2026-11-28):** si el servidor es del mismo juego (un hilo que hace de la otra compu), la
red de mentira conecta adentro del worker, sin pasar por la página (`peer` en `sdl-run.worker.js`): así la prueba da
siempre lo mismo. Y en la prueba, un hilo que duerme (`SDL_Delay`) espera a que el reloj del juego llegue, sin
adelantarlo (salvo que el juego esté parado en `SDL_WaitThread`); por eso se volvieron a llenar cuatro salidas de R09.
El Cable de las Dos Puntas, hecho (2026-11-30). **Faltan:** las 20 escenas (`pendientes.py`).

**R11 · El Castillo del Vidriero: el proyecto final, completa** (`cursos/videojuegos/11-el-castillo-del-vidriero.md`,
6 nodos y 24 micro-misiones, todas comprobadas por el robot, más un Encargo optativo; plantillas en
`scripts/videojuegos/escalera/r11/`). Es **El Guardián de las Gemas** de FullCursos (`08-ProyectoFinal`, en C++ con
clases) rehecho en C, con estructuras y arreglos: el último juego del Vidriero, en su castillo. Las diez gemas son las
piezas que le faltan al vitral de la puerta redonda (el portal).
1. Un castillo más grande que la pantalla (normalizar la diagonal, la cámara que sigue y se recorta, el mapa chiquito).
2. Paredes de vidrio y gemas (los choques de a un eje contra un arreglo de paredes, juntar una vez, el vitral de la
   puerta con sus diez huecos).
3. Los Glitches del castillo (un arreglo de `Bicho` con puntero, ver y perseguir, el golpe con un segundo invulnerable,
   el parpadeo con `SDL_fmodf`, perder).
4. La espada de luz (el espadazo con su duración y su enfriamiento, la caja adelante para donde mira, un toque por
   espadazo con `golpeado` y el empujón, un Glitch nuevo cada 7 segundos en el primer lugar libre).
5. El castillo entero (los estados INICIO, JUGANDO, PAUSA y FIN, la partida nueva con `empezarDeNuevo`, ganar con las
   diez gemas y los pitidos). La pantalla del inicio dice «ENTER: EMPEZAR».
6. Jefe: El Guardián de Vidrio (camina y embiste con la flecha fija, se frena al chocar a Kira, diez espadazos con su
   barra, se enoja a la mitad, y al caer la puerta escucha): el **Corazón de Vitral**. Con las diez gemas, la puerta se
   enciende como una pantalla con «EMPEZAR» y «para quien llegue».
   **Encargo R11-N06-E1 · Tu propio juego** (optativo, lo corrige el docente; arranca con el Guardián entero): tres
   cambios de una lista (un enemigo nuevo, un premio, otro nivel, el récord, un menú, la caja de herramientas o jugar de
   a dos) y un comentario arriba con qué cambió y cómo se juega.

Juntar las diez gemas (ganar) no tiene prueba propia: es para jugarlo; el robot prueba lo demás, y le gana al Guardián
con 16 espadazos mirando para arriba (`r11/n06.py`). **El misterio (2026-11-28, decidido por el docente):** el portal es
un juego, un bucle que nunca deja de escuchar, esperando que alguien **del otro lado** apriete «empezar» (como un
servidor con la puerta abierta); vuelve el «para quien llegue» de la Plantilla de HTML. No se cierra: ¿quién está del
otro lado? El Guardián de Vidrio (cuerpo y Enciclopedia) y el Corazón de Vitral, hechos (2026-11-30). **Faltan:** las 24 escenas.
La escalera de SDL3 está completa; siguen la fase 6 (bajar y correr en la compu) y las alas (fase 7), con el OK del
docente.

**Falta (fase 4):**
- Escenas: las 49 hechas (2026-11-26); las de cada nodo nuevo, con `pendientes.py cursos/videojuegos`.
- La temporada de inglés.

**La tienda (2026-11-26):** **el canje de Doña Ficha**, en la Boletería (eligió el docente una señora mayor del
canje de fichas; ficha en `PERSONAJES.md`, cuerpo entero `f96862195ad64ac2bc97f9b90f4af2d4`, hoja
`c77594160117474e872345d7abe6c296`). 16 ítems en `GameItems::CATALOG['videojuegos']` (5 armas, 4 ropas, 3
accesorios, la Gaseosa de la Boletería y 3 del taller, con sus recetas en `config('game.recipes')`) y el ítem del jefe
de R01, el **Fotograma Congelado** (`item:` en R01-N10-P4). Imágenes en `cursos/videojuegos/items/`, cargadas con
`php artisan app:game-items` y `php artisan app:item-images cursos/videojuegos/items --apply` (**también en
producción**); el comando ahora crea el ítem de historia de una micro-misión si el archivo tiene su código, para que
tenga imagen antes de que alguien lo gane.

**La Enciclopedia (2026-11-26):** en `docs/historias/PERSONAJES.md`, la sección «Ciudad Arcadia (Videojuegos)» con
Kira, Forjadora de Mundos, Arcadia y las cinco criaturas (cada una se descubre en su nodo); `Encyclopedia::WORLDS`
conoce «Videojuegos». Sus retratos y cuerpos en `public/img/enciclopedia/` (los cuerpos de Kira y Arcadia son los de
Stitch; los de las criaturas, nuevos desde sus hojas). La Kira de este curso lleva `own_sheet => false` en
`config/game.php`: su ficha es la de la ciudad y la de protagonista sigue siendo la de las Forjas. Mis Crónicas usa
`kira-arcadia.webp` y `kira-arcadia-cuerpo.webp` para la narradora.

**La presentación (2026-11-26):** en `cursos/videojuegos/marca/` el logo (Gheco con el joystick, «GhecoSoft -
Videojuegos»), la moneda (la ficha de crédito con el joystick), el retrato de Arcadia y el fondo de la ciudad
(`mundo_arcadia.webp`, sin personajes de juegos ajenos); cargados con `app:course-brand videojuegos
cursos/videojuegos/marca` y `app:glossary-portraits cursos/videojuegos/marca --apply` (**también en producción**). El
mapa, `public/img/mundos/arcadia/mapa.webp`, con los trece lugares de § 2.1. En `config/game.php`, el curso tiene su
propia protagonista (`protagonists.videojuegos`: Kira, Forjadora de Mundos, con 6 aspectos en
`public/img/protagonistas/kira-arcadia/`) y las expediciones de Ciudad Arcadia: un lugar por máquina de la escalera,
con el primer nodo de cada rama (R03-N01 Arkanoid … R09-N01 el Castillo); los que todavía no existen quedan cerrados.
- ~~Las imágenes de referencia de cada juego para la Clase 0 (§ 1).~~ Hechas (2026-12-03): «Hasta dónde vas a llegar», en
  la explicación de R00-N01, con una captura de cada máquina (R02–R11) en `public/img/mundos/arcadia/juegos/`. Son los
  juegos del curso jugados por el robot: `node scripts/videojuegos/capturas.mjs cursos/videojuegos salida/
  R03-N07-P4@200 R04-N05-P4=eventos.txt …` (con la plataforma local en el puerto 8123) guarda el lienzo al final de la
  prueba, cortada a N cuadros o con otros eventos. Una lista markdown de imágenes con su epígrafe se ve en grilla
  (`.markdown ul:has(> li > img)` en `app.css`).
- Recorrer ALTA-DE-CURSOS-Y-PERSONAJES.md (PERSONAJES.md, enciclopedia, Mis Crónicas, juego, universo, inglés).

## 12. Fase 6: bajar y correr en la compu (hecha el 2026-11-29, a probar)

Decidido con el docente (2026-11-29): en Windows se usa **el `gcc` del curso de C** (MSYS2, Code::Blocks o ZinjaI; el
.zip no trae compilador), y el botón va en **todo editor de juego** (micro-misiones, ejemplos, Herramientas y Mis
prácticas).

- **Para la compu**, en la barra del juego (`components/game-board`): un menú con **Bajar para Windows** y **Bajar para
  Linux** (marca el de esta compu). El .zip se arma **en el navegador** (`resources/js/runners/sdl-zip.js`): el código
  del alumno no pasa por el servidor. Se llama como el archivo (`pong-windows.zip`) y trae una carpeta con:
  - el `.c` (o los `.c` y `.h` si el ejemplo tiene solapas);
  - `assets/` con lo de la plataforma que use el juego (`DejaVuSans.ttf`, `latita.png`…: lo mismo que se carga en la
    web, `loadAssets` de `runners/sdl.js`), y su crédito en el LEEME;
  - `sdl3/`: SDL3 3.4.20, SDL3_image 3.4.8, SDL3_ttf 3.2.2, SDL3_mixer 3.2.4 y SDL3_net 3.2.0 (las mismas versiones que
    FullCursos), con sus licencias (zlib);
  - el lanzador y un `LEEME.txt` (`resources/sdl3-kit/`).
- **El kit** (`scripts/build-sdl3-kit.sh` → `public/toolchains/sdl3-kit/windows.zip` y `linux.zip`, unos 5 MB cada
  uno; lo sube `deploy.sh` con los demás toolchains y corta si falta): Windows, los «devel mingw» oficiales de
  libsdl-org (x86_64); Linux, las bibliotecas armadas de FullCursos (solo se leen), una copia por soname. Las de Linux
  piden glibc 2.38 (Ubuntu 24.04 o más nuevo); para uno más viejo, el LEEME explica cómo compilar con el SDL3 del sistema.
- **Jugar.bat** (Windows): busca `gcc` en el PATH y en `C:\msys64\ucrt64\bin`, `C:\msys64\mingw64\bin`, Code::Blocks y
  ZinjaI; si no hay, dice cómo instalarlo (como la Clase 0 de C); si es de 32 bits, lo avisa. Compila todos los `.c`
  con las cinco bibliotecas, copia las `.dll` al lado del `.exe`, abre el juego (pasa los argumentos: `servidor`,
  `cliente IP` de R10) y, si algo falla, queda abierto con `pause`.
- **jugar.sh** (Linux): si se abre con doble clic, se abre en una terminal; compila contra las `.so` del kit con
  `rpath $ORIGIN/sdl3/lib` (DT_RPATH, así lo encuentran también las que abre SDL3_mixer) y abre el juego.
- La Clase 0 (`#### Y en tu compu`) y *Herramientas → Juegos con SDL3* lo explican; la forma con SDL3 instalado sigue
  como alternativa.
- **Prueba:** `node scripts/videojuegos/probar-zip.mjs [juego.c …]` (Chrome, con la plataforma local en el puerto 8123
  y el kit armado): baja los dos .zip con los botones, los descomprime, corre `jugar.sh` (compila sin avisos y el juego
  queda abierto, sin pantalla), compila para Windows con mingw igual que Jugar.bat y lo abre con wine. Probado con el
  Pong, R09 (con imágenes y letra) y R11. Jugar.bat se probó además con el `cmd` de wine: con `gcc` en el PATH, en la
  carpeta de MSYS2 y sin compilador.
- **Falta probar en una compu real con Windows** (Code::Blocks, ZinjaI y MSYS2) y el doble clic en Linux.

