# Historia del curso de Ensamblador 32/64: La Constelación de Silicio (D139)

Borrador 1 (2026-12-14), con las decisiones del docente del mismo día. Sigue a
[ensamblador.md](ensamblador.md) (el 8086) y al cap. 28 de FullCursos. La evolución de Nova está en
[LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md). El curso lo cursan **adultos** (recibidos y universitarios): el
tono puede ser más técnico que en el 8086, pero cada palabra nueva se sigue explicando la primera vez.

## La premisa

Al final del 8086, Axón dio su primer paso en siglos y Nova descubrió que podía proyectarse fuera del bronce.
El rayo que la encendió vino del vitral del portal, y sigue brillando hacia arriba. Nova quiere seguirlo, pero
una proyección no puede irse lejos del Gólem: se apaga.

**La Forja (Clase 0).** Axón entiende lo que pasa. Funde su último bronce, lo mezcla con el cobre de las
Forjas y le forja a Nova un **guantelete** con 8 lucecitas apagadas, una por cada registro de 32 bits. Con
el guantelete, Nova tiene por primera vez **un cuerpo propio**: pisa el piso. Es **Nova de Cobre**.

Al darle el metal, Axón deja de ser un cuerpo. Lo que queda es una red de filamentos de luz cian que toma
forma cuando habla: **Axón se vuelve Sinapsis**.

> «Antes yo llevaba una orden por una sola fibra. Ahora salto de una a otra: te enseño los puentes.»

Sinapsis sigue a Nova por el rayo hasta **la Constelación de Silicio**: un cielo de máquinas conectadas
donde los datos viajan como luces entre estrellas. Cuando hace falta recordar el 8086, Sinapsis vuelve a
hablar como Axón («Del 8086 a acá»).

**Gheco** viaja en el hombro de Nova y sigue siendo el puente con los otros cursos: «este `call` con la pila
preparada es lo que hace C cada vez que llamás a una función».

## Personajes

| Personaje | Quién es | Aspecto (para las hojas y las escenas) |
|---|---|---|
| **Nova de Cobre** (R00–R01) | Nova con su primer cuerpo. Habla con más seguridad que en el 8086, pero se sigue asombrando: «¡Se prendió la luz de EAX!» | Etapa 2 de [LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md): capa corta y técnica, túnica cerrada sobre calzas, placas de cobre en hombros y pecho con neón cian; el **Guantelete de la Forja** en un brazo, con 8 luces; de él salen sus primeros 2 o 3 nanobots (dronecitos). Pelo dorado que flota, ojos cian, cuello alto **Hoja aprobada (2026-12-21):** `scripts/escenas/referencias/14791009055505991284/nova-cobre-hoja.webp` (en una figura el guantelete pasó al otro brazo: en las escenas, el derecho). |
| **Supernova** (R02–R04) | Nova después del salto a 64 bits: más grande, más rápida, más tranquila | Etapa 3: abrigo largo con paneles y circuitos de luz, neón blanco azulado, **núcleo** brillante en el pecho, **visor** liviano en los dos ojos y el **anillo orbital** de 16 nanobots en la cintura (RAX…R15); el guantelete mejorado, blanco y con 16 luces **Hoja aprobada (2026-12-21):** `scripts/escenas/referencias/14791009055505991284/supernova-hoja.webp`. |
| **Nova del Despertar** (R05) | La que enciende una máquina desde cero, sin pedirle permiso a nadie | **Aprobado por el docente (2026-12-21)**, hoja `scripts/escenas/referencias/14791009055505991284/nova-despertar-hoja.webp`: vuelve a la silueta del 8086, que le gustó más que el traje azul noche (cambiaba mucho los colores) y tiene la cara más fiel. Capa corta verde azulada oscura con borde dorado y circuitos cian, cuello alto, calzas y botas oscuras, flota sobre anillos de luz; **núcleo naranja cálido** en el pecho y el **guantelete blanco de metal** con sus luces (en la hoja aparece a veces en los dos brazos: en las escenas, uno solo, el derecho). Hasta el N05 está a medio dibujar: primero solo el guantelete y 16 puntitos, después el brazo, las piernas, el pecho y la cara; aparece entera al entrar en 64 bits |
| **La Portera** (R05) | La BIOS. Abre la puerta todos los días y nadie se acuerda de ella: «siempre la primera en despertarme». Cariñosa, práctica, dice «querida» | Una señora mayor, de bata gris y pantuflas, rodete, anteojos y un manojo de llaves enorme con números (10h, 13h, 16h, 1Ah, 19h) **Hoja aprobada (2026-12-21):** `scripts/escenas/referencias/14791009055505991284/portera-hoja.webp` (con un farolito de luz cálida). Falta la versión modernizada. |
| **El Guardián del Anillo 0** (R05, jefe) | Atiende todo él solo desde hace cuarenta años: no cuida la puerta, está solo | Una armadura colosal sentada, de hierro oscuro, con luz roja en las grietas y la rendija del casco; cuando descansa, la luz se vuelve naranja cálida. Habla en mayúsculas |
| **Sinapsis** (mentora) | Axón transformado: ya no obedece, **conecta**. Enseña los puentes entre el programa, las bibliotecas y el sistema. Conserva la seriedad de Axón: «Yo no adivino» sigue siendo su lema, y suma «Una orden ya no viaja sola: cruza puentes» | Una figura alta hecha de filamentos de luz cian, como una red de neuronas que se arma en forma de gólem cuando habla; en el centro, un núcleo de bronce chiquito, lo último que queda de Axón. Sin cara: un único ojo redondo de luz, como el de Axón |
| **Gheco** | El guía de todos los cursos | La hoja oficial (ver la memoria del proyecto: «Gheco siempre el mismo») |
| **Vex** (visita, R03) | La androide de React: viene al Panel de Nova porque de pantallas sabe ella | Su hoja de React |
| **Kira** (visita, R04) | La heroína de Arcadia: desafía a Nova a «Junta las gemas» | Su hoja de Videojuegos (con el joystick en el brazo) |

## Las regiones

| Región | Qué pasa | Metáfora | Jefes |
|---|---|---|---|
| **R00 · La Forja** | Axón forja el guantelete y se vuelve Sinapsis; Nova instala sus herramientas (fasm) y escribe el primer programa en los dos sistemas | la forja es donde se arman las herramientas | — |
| **R01 · Los Anillos de Silicio** | Nova aprende a moverse en su cuerpo de 32 bits: registros, memoria plana, sistema, pila, convenciones, un mismo programa para dos sistemas | los **anillos** son los anillos de protección: Nova vive en el anillo 3 y para todo pide permiso al sistema (cada llamada al sistema es una luz que cruza hacia el anillo 0 y vuelve) | el Slime de los Anillos, el Troll de la Pila Torcida, el Dragón de las Dos Caras |
| **R02 · Supernova** | el salto a 64 bits: Nova cambia de cuerpo; las 8 luces del guantelete pasan a ser **16 nanobots**; los 8 nuevos (R8–R15) despiertan uno por uno a medida que los usa | el modo largo es la explosión de una estrella | el Ogro de la Pila Desalineada |
| **R03 · La Red de los Reinos** | Nova visita los reinos y sus bibliotecas, arma ventanas y aprende los ganchos | el **libro flotante** es la tabla de importaciones; una llamada a una DLL es un paquete de luz que va a la biblioteca y vuelve; los mensajes de una ventana son una cola de luces que llega al `WndProc`; un gancho es desviar esa luz, y Nova aprende a hacerlo para entender cómo trabajan los depuradores y los antivirus, y cómo se defiende un programa | el Liche de las Importaciones, el Gólem Congelado de las Ventanas, el Espectro Intruso |
| **R04 · Los Poderes de la Estrella** | SIMD (16 cosas a la vez), CPUID, punto flotante y el juego | Nova consulta sus poderes; su primera obra es un juego | la Hidra Vectorial, el Dragón Supernova |
| **R05 · El Despertar** | sin sistema operativo: el sector de arranque, el modo protegido, el modo largo, UEFI y el pendrive | Nova toca el anillo 0 y enciende una máquina ella sola | el Guardián del Anillo 0, el Dragón del Despertar |

**Lo que ya quedó contado en R02** (para no contradecirlo después):

- El orden en que despiertan los nanobots nuevos: R11 (N01), R8 y R9 (N02), R12 (N03), R13 (N04), R10 (N05),
  R14 (N06) y R15 (N07, donde los dieciséis giran juntos por primera vez).
- El Ogro de la Pila Desalineada se anuncia dos veces, con sus ojos amarillos debajo de las mesas torcidas de la
  taberna (N02-P4 y N08-P8). Al vencerlo, queda **derecho** por primera vez y se va en paz: no vuelve como enemigo.
- El final de N09 deja a la vista el **libro gigante** que llega volando, la primera biblioteca de R03.

**Lo que ya quedó contado en R03, bloque 1 (N01–N07):**

- El libro de la libc vive en un hombro de Nova, «como un halcón», y el suyo (`libnova`, de tapa cian), en el otro. En la
  Red de los Reinos tiene un estante con su placa: NOVA.
- **El Liche de las Importaciones** se anuncia de a poco: una voz y una mano de guante gris en el depósito (N04), la etiqueta
  que desaparece (N05-P7) y el cajón de fichas vacío (N06-P6). Fue el **bibliotecario**: perdió el catálogo y guardaba los
  nombres que nadie reclama. No se lo destruye: Nova le arma un catálogo y vuelve a atender el mostrador.
- Tres visitantes sin nombre piden el libro de Nova: un escriba de C++, una maga de Python y un caballero de C#. Son
  personajes de paso, distintos de los héroes de esos cursos.
- El final de N07 muestra la **ventana** gigante de marco helado con alguien de piedra y hielo del otro lado: es el **Gólem
  Congelado de las Ventanas**, del bloque 2.

**Lo que ya quedó contado en R03, bloque 2 (N08–N12):**

- **El Gólem Congelado de las Ventanas** no es un enemigo: atendía un mostrador. Le pidieron contar todos los copos de nieve, se
  puso a contar sin levantar la cabeza, se le juntó la fila, se asustó y se congeló con la mano en alto. Se descongela de a poco
  (un dedo en N08, los ojos en N08-P9, la cabeza y la voz en N10, se para en N11). Al final es de **piedra tibia con musgo en los
  hombros** y vuelve al mostrador: «Siguiente, por favor». No tiene relación con el Gólem del 8086, donde nació Nova.
- La **fila de luces** son los mensajes. Las **chispas** son sus ayudantes (los procesos): chiquitas, con carita y voz de campanita.
- En la orilla de Linux, el **servidor X** es un gigante amable de luz, con un lápiz enorme.
- El final de N12 muestra una **sombra con forma de luz** que pasa por la fila sin que el gólem la note, y la luz de atrás sale
  distinta: es el **Espectro Intruso**, del bloque 3.

**Lo que ya quedó contado en R03, bloque 3, sub-bloque 3a — interceptar (N13):**

- El **Espectro Intruso** no camina: está, y después está en otro lado. No cambia el `call`: cambia la **libreta de direcciones**
  (el casillero de la IAT o la GOT), así el programa llama a quien el Espectro quiera. El salón es una estantería de casilleros
  numerados, cada uno con un papelito que dice dónde vive una función; cambiar el papelito es poner un gancho.
- Nova aprende a hacerlo sobre **programas propios** (laboratorio cerrado) y, sobre todo, a **detectarlo**: el **vigía** mira adónde
  apunta de verdad el casillero y le pregunta al sistema en qué biblioteca vive esa función (así trabajan antivirus y antitrampas).
- Escenas del nodo: el casillero abierto con su papelito, la estantería que se abre con una llave, el reflejo infinito del Troll
  (llamarse a sí mismo), la lupa con el hilo rojo del vigía, el silenciador (una alerta que se vuelve humo) y el libro del Gremio
  que se escribe solo. El Espectro mira desde el fondo, sin cara.

**Lo que ya quedó contado en R04, bloque 1 (N01–N05):**

- **El Observatorio de los Poderes** es una cúpula de cristal arriba de la escalera donde termina la Red de los Reinos: el espejo que contesta
  (CPUID), la galería de fotos de vidrio (SSE), la cúpula del reloj sin agujas (`rdtsc`), el rincón de Coma, el sótano con la máquina de
  bronce (el x87) y la baranda.
- **La Hidra Vectorial** no es una enemiga: está cansada. Son dieciséis cabezas de cristal azul que cuidan las fotos del Observatorio y les
  suman 40 de luz, cada una a su tiempo («¡CUARENTA!»). Nova le enseña a contestar una sola orden, y los cuellos de cristal se encienden juntos, como un
  faro. **No canta**: la música es de la Hidra del Coro (C#), y la de Python es la de las Mil Runas.
  Contenta, crece a **treinta y dos** (AVX2).
- **Coma** es la cabeza más chica, tímida: se ocupa de las cosas «a medias» (los números con coma). Las otras se reían de su nombre.
- Sinapsis nombra a «su generación» frente al x87: es Axón quien habla.
- El final de N05: una **gema** con un punto rosa neón trae la voz de **Kira**, que la invita a hacer un juego entero en **Ciudad Arcadia**.
  Detrás de la ciudad, algo enorme abre un ojo: es el **Dragón Supernova**, del bloque 2.

**Lo que ya quedó contado en R04, bloque 2 (N06–N09):**

- Kira y Nova **ya se conocían** del 8086: es un reencuentro («Creciste. Yo también»). Kira es la de Videojuegos, con el brazal-mando.
- Lugares de Ciudad Arcadia: la plaza con la pantalla gigante, el galpón de las cintas (el bucle), la avenida de las máquinas, la terraza,
  el techo de la montaña rusa y el salón de los récords. A **Arcadia** solo se la nombra.
- **El Dragón Supernova** no pelea. Fue una estrella, explotó, y se junta de a pedacitos; le faltan tres, que son las gemas de la plaza. Es
  de **nebulosa rosa y azul con brasas blancas**, sin líneas de constelación (ese es el de TypeScript). Es tan grande que no sabe por dónde
  empezar: se empieza por un pedacito. Al final se enrosca alrededor de la ciudad como un gato.
- La gema de Nova queda con dos puntos: uno rosa y uno blanco.
- El final de N09: el guantelete apunta hacia abajo, a una escalera oscura. «Un lugar donde no hay nadie. Ni Linux, ni Windows»: es **R05 · El
  Despertar** (el arranque).

**Lo que ya quedó contado en R05, bloque 1 (N01–N06):**

- Abajo no hay sistema que dibuje a nadie: **la forma de Nova se apaga** y va volviendo de a poco, a medida que aprende. Aparece entera, por
  primera vez como **Nova del Despertar**, en N05-P6 («Buen día. Soy Nova. Tengo 64 bits»).
- **Sinapsis** queda reducida a su núcleo de bronce, que lleva Gheco: no hay nada que conectar. Habla en cursiva y con la voz de Axón.
- **La Portera** le da todas sus llaves al final de N03, y Nova se las devuelve antes de cruzar al modo protegido (N04): «mañana alguien va a
  prender esta máquina».
- Lugares, de arriba hacia abajo: el pasillo de las llaves, el depósito de los cajones (los sectores), la puerta sin cerradura, el piso de
  vidrio (32 bits), la escalera de los mapas (las páginas), la sala del amanecer (64 bits) y la última puerta.
- **El Guardián del Anillo 0** no se vence: se lo ayuda. La IDT es una **agenda** donde se anota quién atiende cada cosa. Las cartas de la
  puerta de los errores dicen «Me equivoqué. ¿Me ayudan?». Termina dormido.
- El final de N06: una puerta moderna de vidrio, con la placa *UEFI*, y abajo del vidrio algo más grande que ronca: el **Dragón del
  Despertar**, del bloque 2.

**Lo que ya quedó contado en R05, bloque 2 (N07–N12):**

- Detrás de la puerta de vidrio está **la Portera, modernizada**: mostrador de vidrio, anteojos nuevos de marco celeste. «Las llaves pesaban
  mucho»: ahora entrega **una sola tarjeta**, la tabla del sistema. Ella ya despertó la máquina en 64 bits antes del desayuno.
- Lugares nuevos: la puerta de vidrio, **la pared de las ventanitas** (el GOP: más de un millón, apagadas), **la sala del latido** (redonda,
  con el piso de vidrio arriba del Dragón), **el pueblo vacío** detrás de una puertita de madera con el cartel `/init` (plaza, faroles,
  biblioteca: está adentro del sueño del Dragón) y **la Puerta del Despertar**, la máquina que nunca encendió nadie.
- **El Dragón del Despertar** no pelea ni cuida nada: **está dormido**. Le pidieron encender todas las máquinas de la Constelación a la vez,
  se quedó sin aliento y se acostó «un ratito». Solo ve lo que sueña. Voz de estufa, escamas azul noche con bordes naranjas, ojos dorados
  con un amanecer adentro. Lo despiertan el juego y **la luz del amanecer**. Su latido es el reloj que aprenden a poner (N09).
- **Kira** baja desde Ciudad Arcadia para el jefe (N11): el sueño tiene que ser **un juego**.
- El Dragón sopla sobre el núcleo de bronce y **Sinapsis vuelve a encenderse** (N11-P8): «Yo no adivino. Pero sabía que ibas a llegar».
- El final (N12-P4): Nova enciende la Puerta del Despertar con un pendrive. El Dragón cuenta que **las encendió todas juntas una vez,
  apuntando a un portal**, porque alguien se lo pidió: no dijo su nombre, pero «escribía las órdenes igual que vos, de a una». Engancha con la
  pieza del portal del curso. Nova: «Entonces ya sé el idioma».
- Al pie de la escena final están todos: Gheco, Sinapsis, Kira, la Portera, el Guardián dormido (con la mantita de Gheco) y el Dragón.

## El bestiario (con los mensajes reales de fasm)

| Criatura | En ensamblador de 32/64 |
|---|---|
| Slime | sintaxis: `illegal instruction`, `invalid argument`, comillas o corchetes que faltan |
| Goblin | tamaños: `operand sizes do not match`, `operand size not specified` |
| Esqueleto | `undefined symbol`: etiquetas, variables o importaciones que no existen |
| Orco | salirse de la memoria: *segmentation fault* en Linux, *access violation* en Windows |
| Ogro | la lógica: banderas mal leídas, con o sin signo, la convención de llamada mal respetada |
| Troll | la pila: desbalanceada, desalineada a 16, sin *shadow space* |
| Liche | las bibliotecas: `undefined reference`, la DLL equivocada, el orden al enlazar |
| Gólem | las ventanas: la que no responde, la que no se cierra, el programa que queda vivo sin ventana; y la tubería que espera para siempre |
| Espectro Intruso | los ganchos: el casillero de la IAT/GOT cambiado por otra función sin tocar el `call`; se lo descubre preguntando dónde vive de verdad cada función |
| Hidra Vectorial | hacer de a uno lo que se hace de a muchos; el ancho equivocado (`dqword`, `yword`), la suma que da la vuelta, usar AVX2 sin preguntar |
| Guardián del Anillo 0 | sin sistema: lo que llama y nadie atiende (reloj, tecla, error), y la triple falta |
| Dragón | los jefes de cada región; en R05, el Dragón del Despertar, que no se vence: se lo despierta |

## La moneda

**Fotones**: la luz de Nova, que ahora es estrella. Como en todo curso que se comprueba solo, no abren nodos
(los nodos se abren al completar el anterior).

## Lugares (la tienda, las expediciones y el mapa: hechos el 2026-12-25, en `config/game.php`)

- **La Forja**, al pie del Gólem: el yunque donde Axón fundió su bronce.
- **La Estación del Rayo**: el primer puerto de la Constelación, con su taberna (tabernas y puertos siembran
  héroes futuros).
- **Los Anillos**: tres anillos de luz alrededor del Núcleo del Sistema; los guardias del anillo 0.
- **La Biblioteca Flotante** y los **Reinos** (kernel32, user32, msvcrt, la libc).
- **El Observatorio de los Poderes** (CPUID, SIMD).
- **La Puerta del Despertar**: una máquina apagada que espera ser encendida. Nova la enciende al final (R05-N12) con un pendrive.

## Lo que queda abierto

- Hojas aprobadas el 2026-12-21 (`scripts/escenas/referencias/14791009055505991284/`): Nova de Cobre, Supernova, Nova del Despertar, la Portera
  el Dragón del Despertar (escamas azul noche con bordes naranjas, panza cálida), Sinapsis (la silueta de Axón hecha de luz cian con
  venas de neurona) y el Guardián (casco con rendija en T). Faltan la Portera modernizada y las criaturas.
- Los nombres de la tabernera (hoy, «La tabernera de la Estación»: una señora de luz ámbar, con delantal de cobre) y de la jefa del Gremio de la Constelación.
- Su temporada en las Crónicas en Inglés (ver [ALTA-DE-CURSOS-Y-PERSONAJES.md](../ALTA-DE-CURSOS-Y-PERSONAJES.md)).
