# Historia del curso de React: Prismalia, la Ciudad de Neón (D132)

Borrador 1 (2026-12-07). La trama la aprobó el docente en la charla. Reemplaza a la Colmena de los Componentes de FullCursos (cap. 30): lo técnico del capítulo se mantiene y cambian la región, los personajes y los nombres de los jefes. Lo que falta decidir está al final.

## La premisa

Arriba de los Talleres de Tesela, más alto que las nubes, flota **Prismalia, la Ciudad de Neón**. Sus torres son de **vidrio de vitral atravesado por tubos de neón**. Sus calles son pasarelas de luz, y sus carteles holográficos se arman solos, pieza por pieza. Desde abajo casi no se ve: solo un resplandor celeste y violeta, que en el Valle llaman «la aurora quieta».

En Prismalia **ninguna pantalla se pinta a mano**. Cada cartel se arma con **piezas de vidrio** (los **componentes**), que se encastran unas en otras. La energía baja de pieza en pieza (las **props**), y cada pieza recuerda su propio brillo (el **estado**). Cuando la energía cambia, el cartel **se vuelve a encender solo**: nadie repinta nada. Esa es la lengua de Prismalia: **React**.

La ciudad la levantó **el Vidriero**, el maestro de Tesela, antes de desaparecer. En su taller, en lo más alto de una torre apagada, dejó algo sin terminar.

## Personajes

| Personaje | Quién es | Aspecto (para las escenas) |
|---|---|---|
| **Vex** (protagonista) | Una **androide** que construyó el Vidriero y dejó sin terminar. Despierta en el Clase 0 con **solo la cabeza encendida**, apoyada en una mesa del taller, sin saber quién es. Cada rama le completa una parte del cuerpo, que se compone con las otras como las piezas de un cartel. Es curiosa, rápida y un poco engreída cuando algo le sale. Habla corto: «Encendido.», «Eso no lo tenía.». Su frase: *«No me reparo: me vuelvo a encender.»* | Una chica androide de unos 15 años (1,60 m): el cuerpo es de **vidrio de vitral** en paneles (celeste, violeta y un toque dorado), unidos por **líneas de neón** que se prenden a medida que se completa. Lleva una **chaqueta técnica corta, cerrada y opaca**, de cuello alto, color obsidiana, con ribetes de neón cian. Tiene pelo corto de fibras de luz violeta y ojos cian que brillan. En el pecho, a la vista, un **hueco rectangular con las esquinas redondeadas**, vacío. Ropa opaca y cerrada. |
| **Jexa, la Medusa de Neón** (líder) | La guardiana de Prismalia: una medusa gigante de luz que flota sobre la ciudad. Sus tentáculos son **hilos de neón que llegan a cada cartel**: la energía baja de ella a las piezas, y los avisos suben por los mismos hilos. Habla despacio, con eco, y explica con paciencia. Lema: *«La luz baja; los avisos suben.»* | Una medusa del tamaño de una casa, de cristal translúcido violeta con el borde cian; adentro, un núcleo que late. Cientos de tentáculos de neón caen sobre la ciudad. Le habla a Vex agachando un tentáculo con una lucecita en la punta. |
| **Zus** | El dron que cuida el **Núcleo Prisma** (Zustand). Chiquito, nervioso y muy ordenado: anota todo lo que entra y sale del Núcleo, y se ofende si alguien guarda una copia «por las dudas». | Un dron redondo del tamaño de una pelota, de vidrio y latón oscuro, con una sola hélice arriba y un ojo de neón ámbar. Cuando se pone nervioso, la hélice zumba más fuerte. |
| **Vatio** (montura) | Un lince de cristal que Vex encuentra en R02, apagado en una vitrina. Se enciende con la energía de ella y la sigue a todas partes. Corre por las cornisas y salta entre torres. | Un lince de vidrio con vetas de neón celeste y orejas con mechones de luz. En 5 etapas: cachorro (n1) → joven → adulto con armadura de vidrio → con estela de luz al correr → gran lince alado con paneles de vitral (n5). |
| **Gheco** | El gecko de luz cian con antiparras, guía de todos los cursos. Acá se pega a los carteles y señala qué pieza se apagó. | Como en todos los cursos (la referencia oficial). |
| **Nova** (visita, por mensajes) | La IA del Gólem (Ensamblador). Desde abajo de las Forjas, entiende la máquina por dentro: cuando a Vex se le apaga una pieza, Nova le manda un mensaje por los cables de la ciudad diciéndole qué se rompió. | Aparece como una proyección chiquita en un cartel, con su capa de circuitos. |
| **Tesela** (visita) | La Vitralista de los Talleres. Reconoce sus vidrios en Prismalia: el Vidriero se llevó su técnica allá arriba. | Como en el curso de HTML y CSS. |

**La gente de Prismalia** (aprobada; así aparecen en R01 y R02, para las escenas). Ropa opaca y cerrada en todos:

| Personaje | Quién es | Aspecto |
|---|---|---|
| **Ohm** | Robot viejo de mantenimiento: barre las chispas de la Aduana y conoce cada contrato de memoria. Lento y amable | Bajito, de latón gastado, con un solo ojo ámbar, ruedas en vez de pies y una escoba de luz |
| **Flux** | El cartelero: arregla carteles con prisa y los rompe; es el que más necesita las piezas bien hechas | Un muchacho flaco de unos 20 años, mono de trabajo oscuro y cerrado con ribetes de neón naranja, guantes y un visor levantado en la frente |
| **Lía, Tomi y Bru** | Los chicos del Arcade de Luz (12, 11 y 8 años): piden contadores, puntajes y listas para sus juegos | Lía, campera cerrada violeta y trenza; Tomi, buzo celeste con capucha y auriculares; Bru, el más chico, campera amarilla y una linterna de juguete |
| **La señora Lumen** | Vende prismas en un puesto de la pasarela y atiende la tienda del juego | Una señora mayor con anteojos de prisma, chal violeta y un delantal lleno de prismas de colores |
| **Tesela** (visita, R02 «Estilos») | La Vitralista; le enseña a Vex a dar color (CSS, CSS Modules y Tailwind) | Como en HTML y CSS: 22 años, pelo corto tornasolado, monóculo de cristal y sobretodo largo negro con líneas de luz |
| **Chispa** | Un segundo lince, más chico, que aparece en R02 con `useState` para mostrar que cada pieza tiene su propia memoria | Como Vatio cachorro, más chiquito y con vetas naranjas |
| **Onda** (R05) | La antenista del Borde: atiende las antenas que hablan con el Puerto de Elefa y con el resto del mundo. Práctica y de pocas palabras; habla sin sacarse un auricular | Una chica de unos 16 años, auriculares enormes, campera técnica cerrada gris con ribetes verdes, pantalón de trabajo y una antena plegable en la mochila |
| **Amancio** (R05) | Un señor ciego que llega del Puerto con su perro guía de cristal; usa lector de pantalla. Con él, Vex aprende a encender la ciudad para todos (accesibilidad). Cálido y con humor | Un señor mayor con anteojos oscuros, bastón blanco y saco cerrado gris; a su lado, un perro guía de cristal con arnés |
| **Brizna** (Senda S03) | La jardinera del **Invernadero de Cristal**, un domo de vidrio en la terraza más alta de Prismalia, donde crecen plantas de vidrio que brillan con la luz (un helecho de prisma, una rosa de vitral, una orquídea de neón, un cactus de cuarzo). Anotaba todo en tarjetas que el viento se volaba; con Vex arma su app con puerta. Paciente, cariñosa con las plantas, seca con los apurados | Una mujer de unos 40 años, pelo canoso corto con una ramita de vidrio, delantal de trabajo cerrado verde oscuro y guantes de vidrio |
| **Carmela** (Senda S04) | La jefa de la **Estación de los Tranvías de Luz**, al pie de las Avenidas de Carteles: un andén largo de vidrio con tranvías rojos, azules, verdes y violetas y un tablero enorme de salidas colgado del techo. Organizada, de silbato fácil y buen humor | Una señora de unos 60 años, gorra de jefa con una franja de luz, chaleco cerrado azul noche y un silbato de luz colgado del cuello |
| **Herminia** (Senda S05) | La dueña del **Almacén de los Faroles**, un galpón alto de vidrio ámbar en el barrio viejo de Prismalia, donde se guardan las luces de repuesto de la ciudad. No anota a nadie: da pases de vidrio de tres láminas (roja, violeta y celeste) con su sello. Tranquila, irónica, imposible de apurar | Una mujer de unos 55 años, rodete castaño sujeto con un lápiz de luz, overol de trabajo cerrado bordó y un manojo de sellos de bronce en el cinturón |
| **Fausto** (Senda S05) | El aprendiz del Almacén: distraído, curioso y de buen corazón; se duerme arriba de la escalera con ruedas | Un muchacho de unos 17 años, gorra verde, mameluco gris cerrado y un farolito prendido colgado del cinturón |

**Los jefes de la fase 2:** el **Espectro del `any`** (R01) es un fantasma de vidrio sin forma fija, que toma la forma de lo que tiene adelante y deja ver a través los errores escondidos; el **Ladrón de Vidrios** (R02) es una sombra flaca sin cara, con capucha de humo y guantes de neón violeta, que cambia los vidrios de los carteles a escondidas. Al vencerlo, a Vex se le encienden el torso y los brazos (aspecto 2).

**Los jefes de la fase 3:** la **Bestia del Parpadeo** (R03) es un cartel enorme y vivo, con ojos de estática y una boca de vidrio rajado, que titila sin parar y contagia el parpadeo a los carteles de alrededor; con cada truco vencido se le apaga un ojo. Al vencerla, Vex camina (aspecto 3). El **Gemelo de Espejo** (R04) es idéntico a Vex pero con un brillo plateado de espejo, y su sonrisa llega un instante tarde; en cada micro-misión se le raja más la chaqueta, hasta que se parte en pedacitos de espejo. Al final, Jexa le pone a Vex un ovillo de luz del Núcleo en el centro del cuerpo (aspecto 4). Las dos van con su hoja de personaje cuando se hagan las escenas.

**El jefe de la Senda S03:** **la Escarcha** es un espíritu de hielo con forma de mujer alta, hecha de cristales blancos, con un manto que congela lo que roza y deja flores de hielo en los vidrios. Llega cada invierno al Invernadero; este año congela la app, truco por truco, y se derrite con la luz de la orquídea florecida. Brizna junta el agua para los helechos y le da a Vex un guante de vidrio.

**El jefe de la Senda S04:** **el Tranvía Fantasma** es un tranvía de niebla plateada, con ventanas que titilan y un farol que parpadea, que pasa entre los andenes sin hacer ruido y deja el tablero revuelto. Con el último truco vencido se le va la niebla: era un tranvía plateado de verdad, perdido sin horario. Carmela le da un lugar en el tablero (línea Plateada, salida nocturna) y a Vex un boleto de luz que no se gasta.

**El jefe de la Senda S05:** **el Falsario** es una figura altísima hecha de hojas de papel carbónico azul oscuro, sin cara, con un sello torcido por sombrero y los dedos manchados de tinta. Copia todo lo que toca: pases, sellos y la app entera, con cinco detalles mal. Con cada truco vencido pierde hojas, hasta quedar del tamaño de un cuaderno. Herminia le da una lámina en blanco, y dibuja por primera vez algo suyo: un farol torcido que ella cuelga en la entrada. A Vex le da un sello de bronce.

**El jefe de R05:** los **Drones Sin Señal** son cientos de drones chiquitos de vidrio, cada uno con una antenita, que se juntan en un enjambre con forma de pájaro y zumban y titilan. Con cada truco vencido pierde una pluma, un ala, la otra ala, y al final se desarma en una lluvia mansa de cristales. Onda enciende uno de verde: no eran malos, estaban perdidos. Jexa le enciende a Vex todas las líneas del traje (aspecto 5) y le señala la Torre del Vidriero.

## Cómo crece Vex (una parte del cuerpo por rama)

Los 6 aspectos del juego cuentan la historia solos:

| Aspecto | Rama | Lo que se le enciende |
|---|---|---|
| 1 | R00 Clase 0 y R01 | la cabeza (los ojos y la voz) |
| 2 | R02 | el torso y los brazos |
| 3 | R03 | las piernas: ya camina |
| 4 | R04 | el Núcleo: una luz propia en el centro del cuerpo |
| 5 | R05 | el traje entero, con todas las líneas de neón prendidas |
| 6 | R06 y R07 | Vex completa, con la capa larga de neón que le teje Jexa; solo le falta el hueco del pecho |

Cuando algo le sale mal (el bestiario), **se le apaga una pieza**: un brazo que titila, una pierna que no responde. Es la forma de mostrar que un componente se rompió y los demás siguen andando.

## El bestiario (los errores, en React)

Las criaturas de siempre, con el aspecto de Prismalia: hechas de estática, vidrio rajado y luz que falla.

| Criatura | En React con TypeScript |
|---|---|
| Slime | sintaxis de JSX (`Expected corresponding JSX closing tag`, `Adjacent JSX elements must be wrapped`) |
| Goblin | errores de tipo (`Type 'string' is not assignable to type 'number'`, `Property 'x' is missing`) |
| Esqueleto | nombres o componentes que no existen (`Cannot find name`, `is not defined`) |
| Orco | listas sin `key`, leer adentro de `undefined` |
| Ogro | el estado se modificó en vez de copiarse y la pantalla no cambia; valores viejos atrapados en una función |
| Troll | renderizados sin fin y efectos sin limpiar (`Too many re-renders`, `Maximum update depth exceeded`) |

El **pergamino de la maldición** es el cartel de error de la caja: el mensaje, la línea y la criatura.

## Los actos y los jefes

| Rama | Barrio | Lo que pasa | Jefe |
|---|---|---|---|
| R00 | El Taller del Vidriero | Vex despierta con solo la cabeza; su primera palabra aparece en un cartel. Jexa baja un tentáculo y le habla | — |
| R01 | La Aduana de los Contratos | aprende la lengua de los contratos (TypeScript) para que ninguna pieza reciba lo que no le corresponde | el **Espectro del `any`**: toma cualquier forma y esconde los errores |
| R02 | Los Talleres de Piezas | arma sus primeras piezas, les da memoria y las hace responder; encuentra a Vatio | el **Ladrón de Vidrios**: una sombra con guantes de neón que cambia los vidrios a escondidas, y la ciudad no se entera (modificar el estado en vez de copiarlo) |
| R03 | Las Avenidas de Carteles | ordena la ciudad: efectos, referencias, sus propios ganchos, reducers y contexto | la **Bestia del Parpadeo**: un cartel vivo que titila sin parar y contagia a los demás (renderizados de más, efectos sin limpiar) |
| R04 | El Núcleo Prisma | conoce a Zus y aprende a compartir la energía de toda la ciudad desde un solo lugar | el **Gemelo de Espejo**: una copia de Vex que guarda los mismos datos que el Núcleo y los contradice (estado duplicado) |
| R05 | Las Antenas del Borde | conecta Prismalia con el resto del mundo: pedidos al Puerto, rutas, formularios, accesibilidad, pruebas (en el **Banco de Ensayos**, un galpón de vidrio al pie de las antenas, con una luz verde o roja sobre cada mesa) y publicar (desde la **Gran Antena del Borde**, una torre de vidrio con platos de luz hacia las cuarenta antenas del horizonte; al encenderla, el enjambre se lanza sobre ella) | los **Drones Sin Señal**: un enjambre que se cae, se cuelga y responde tarde |
| R06 | La Torre del Vidriero | arma las Runas Gemelas y la Biblioteca del Gremio; sube a la torre del Vidriero | el **Dragón de Neón**: armado con todos los carteles rotos de la ciudad |
| R07 | El Muelle de los Espejos | Jexa le dice que lo del pecho no se fabrica en Prismalia; Vex baja hacia las islas y conoce a Reacta | — (pasa la posta al Archipiélago) |

## La pieza del portal

En el Atlas (JS y TS), el plano del portal tiene una figura que falta. En lo alto de la Torre del Vidriero, Vex encuentra ese mismo plano **grabado en su propia espalda**, por dentro del vidrio. La figura que falta tiene la forma exacta del hueco de su pecho.

Jexa lo ve y se queda callada un rato largo. —Eso no se fabrica acá. Eso se hace **en las islas**, donde cada uno lleva un espejo en el bolsillo.

Ahí termina el curso. En React Native, Vex descubre que el hueco es un **espejo de bolsillo**, un celular.

## Mis Crónicas

- **El libro de Prismalia**, narrado por Vex en primera persona. Cada crónica arranca con lo que se le encendió («Hoy me encendieron los brazos. Lo primero que hice fue romper un cartel.»).
- **La pieza del portal:** el plano grabado en su espalda y el hueco del pecho.

## Los cruces con otros cursos

- **Ensamblador (Nova):** cuando a Vex se le apaga una pieza, Nova le manda mensajes desde abajo de las Forjas. Nova es la mente que entiende la máquina; Vex, el cuerpo que da la cara en la pantalla. Se conocen en persona más adelante (ver [LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md)).
- **HTML y CSS (Tesela):** sus vidrios están en Prismalia (Senda de los Carteles de Tesela).
- **PHP (Elefa):** el Correo de Prismalia baja al Puerto.
- **JavaScript (Nima):** desde la Feria se ve la aurora quieta de Prismalia.
- **React Native (Reacta):** la espera en el Muelle de los Espejos.

## Decidido (2026-12-07)

1. La gente de Prismalia (Flux, la señora Lumen, los chicos del Arcade de Luz, Ohm): sí.
2. El plano del portal grabado en la espalda de Vex: sí.
3. La tienda la atiende la señora Lumen.
