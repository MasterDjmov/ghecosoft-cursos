# La Central (historia del curso de Node y Express, D142)

Curso: [../NODE-EXPRESS.md](../NODE-EXPRESS.md) · Contenido: [../../cursos/node/](../../cursos/node/) · Fichas: [PERSONAJES.md](PERSONAJES.md) § La Central.

**La idea.** Debajo de la Feria de las Luces hay una ciudad que nadie ve: **la Central**. Todo lo que se pide arriba baja por un cable, alguien lo atiende y vuelve una respuesta. En JavaScript, Nima aprendió a soltar una flecha y a esperar. Acá descubre **quién atrapa las flechas**, y aprende a contestarlas. Es la etapa 2 de Nima ([LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md)).

Viene de «La Central de los Pedidos» del capítulo 31 de FullCursos, con la misma mentora, Telma. Allá baja Kira; acá, Nima, porque el curso es JavaScript que sale del navegador.

## Qué es cada cosa

| En Node | En la Central |
|---|---|
| el servidor | el tablero y quien lo atiende |
| un pedido | una tira de papel que baja por el cable |
| el verbo | la palanca: la dirección dice con qué cosa; la palanca, qué le hacés |
| el código | la lámpara numerada que se prende antes de hablar |
| una ruta | un pasillo con nombre |
| un solo hilo que no espera | Telma: una sola cabeza y ocho brazos. Enchufa, sigue con otro y vuelve cuando suena |
| sin estado | «No me importa quién fuiste en el pedido anterior. Traeme todo en este» |
| un intermediario | el entrepiso de Rulo |
| Express (R02) | el tren que llega al final de R01 |
| los *middlewares* (R02) | la cinta de gente por la que pasa cada pedido, y en la cola, el vagón de los errores |
| `Router` | cada vagón, con su enganche |
| la base de datos (R03) | el archivo de hierro de Perpetua |
| un `?` en una consulta | el hueco de la ficha; el dato va en un papelito aparte |
| la clave foránea y la tabla intermedia | el hilo de cobre y el fichero diminuto |
| una transacción | la pizarra: si algo falla, se sopla |
| bcrypt y JWT (R05) | la picadora y el pase con sello |

## El arco

| Nodo | Qué pasa |
|---|---|
| R00-N01 | La Feria parpadea. La flecha de Nima se mete por una reja y no vuelve. Baja, conoce a Telma y atiende su primera llamada: es Tati, desde el puesto de tiro |
| R01-N01 | Rulo y las tiras de papel. La línea muda: alguien esperó todo el día. Se oye por primera vez la voz de lata: «¡Todo perfecto!» |
| R01-N02 | Las cinco palancas. Un farol encendido en ningún lado, y el troll de los pedidos repetidos |
| R01-N03 | La hilera de las lámparas. La calle del este está a oscuras y a los veinte reclamos les contestaron 200. ¿Quién atendió? |
| R01-N04 | Balde y pintura: los pasillos con nombre. Rulo, que siempre se perdía, dibuja el primer mapa |
| R01-N05 | Las seis reglas talladas en la pared. Nima encuentra al Contestador, y Telma admite que lo construyó ella |
| R01-N06 | **El Contestador**: no se lo rompe, se le enseña a decir que no. Queda del tamaño de un velador, con una luz de cada color. Llega un tren: *Express* |
| R02-N01 | Llega el **Expreso**, el tren de bronce, con **Quirque**, el maquinista: un quirquincho de gorra azul y dos relojes. «El orden. Siempre es el orden» |
| R02-N02 | Los pasajeros y sus tres bolsillos: cuál, cómo lo quiere y qué trae |
| R02-N03 | **Lucio**, el farolero de la Feria, baja con su libreta. En un farol nuevo hay un renglón de más, con otra letra y tinta violeta |
| R02-N04 | La cinta: cada pedido pasa por todos los puestos. Alguien los cambió de lugar de noche y dejó una huella enorme |
| R02-N05 | Los vagones y sus enganches. Rulo cuelga sus mapas viejos de cortinas |
| R02-N06 | El vagón de los errores: ahí trabaja ahora el Contestador, con un cuarto bracito. El papel largo es para adentro; el corto, para quien pidió |
| R02-N07 | **El Ogro de la Cinta Desordenada**: no rompe nada, cambia los puestos de lugar. Termina de jefe de andén. Una luz que parpadea borra la libreta de Lucio: hay que bajar al archivo |
| R03-N01 | **Perpetua**, la archivista: una tortuga con cajoncitos en el caparazón. «Lo que entra acá, queda». Falta una ficha: son cinco, y eran seis |
| R03-N02 | La ficha con huecos. Aparece **el Falsario**: traje gris, máscara de papel, tinta violeta. Agrega una comilla y se abren todos los cajones |
| R03-N03 | Lucio dicta de memoria sus ciento doce faroles |
| R03-N04 | «Todos» no es una pregunta: páginas, filtros y orden. El papelito violeta tiene dibujada una puerta, `/portal`; Telma lo esconde |
| R03-N05 | Los hilos de cobre: la calle se escribe una sola vez |
| R03-N06 | Doña Mirta, Bruno y Tati: el fichero diminuto que va en el medio |
| R03-N07 | La pizarra de Perpetua: todo o nada. Nace la calle del Vidriero. Alguien camina entre los estantes |
| R03-N08 | **El Falsario**: «yo termino frases». Se le cierran cuatro puertas. Se va, y avisa que la próxima vendrá «siendo uno de ustedes» (R05). Vuelve sola la sexta ficha: un pedido del Vidriero de hace treinta años |
| R04-N01 | **La Aduana**: Nicanora, una osa hormiguera de hocico larguísimo, huele cada paquete antes de que entre |
| R04-N02 | Las otras puertas: lo que viene en la ruta y en la query también se huele |
| R04-N03 | Tres pisos: rutas, servicio y datos. Cada uno hace lo suyo |
| R04-N04 | **Doblefondo**, el goblin contrabandista de la valija con cuatro fondos. Termina trabajando en la Aduana |
| R05-N01 | La picadora: de una clave sale confeti, y del confeti no se vuelve |
| R05-N02 | El libro de la gente: registrarse y entrar |
| R05-N03 | El taller de los pases: se leen, pero no se cambian |
| R05-N04 | **Quién**, el portero de bronce de un ojo abierto (401) |
| R05-N05 | **Podés**, su hermano, que mira las manos (403) |
| R05-N06 | Las ventanas abiertas: CORS y el límite de intentos |
| R05-N07 | **La otra Nima**: el Falsario, con la cara de ella. Debajo de la última máscara está **Anselmo**, el copista del Vidriero, que hace treinta años copió `GET /portal`. Recibe un pase propio, con tinta verde y sin permisos de administrador |
| R06-N01 | Los maniquíes que llaman todas las noches. Anselmo, probador de puertas |
| R06-N02 | La valija: qué se lleva y qué no para salir |
| R06-N03 | Quirque tiende vías hasta otras ciudades |
| R06-N04 | **El Dragón de los Mil Pedidos** termina de guirnalda. Telma sube a comer pan con miel y Nima se sienta en la silla |
| S01 | Senda. **La Esfinge** de la Biblioteca de exámenes: dice la verdad y le cambia una palabra. Telma espera afuera con dos mates |

## Lo que queda abierto
- **El portal:** en el registro hay un pedido sin cerrar desde hace treinta años, `GET /portal`. Lo mandó el Vidriero. El cable sigue tibio. Ya sembrado en R03: el dibujo violeta de la puerta (N04), el cable que Telma no corta (N06) y la sexta ficha, que ella lee y se guarda (N08).

## Cruces
- **La Feria (JavaScript):** Doña Mirta, Bruno, Tati, Bengala y Lucio son los clientes de arriba; Lucio, Mirta, Bruno y Tati bajan al tren y al archivo. El farol es el recurso que se repite en toda la rama.
- **React (S05, el Almacén de los Faroles):** es el otro lado del mismo pase de JWT. Se cruza en R05.

## Pendiente (fase 5)
- Imágenes: Nima etapa 2 (hoja, 6 aspectos con marco y medallón), Telma, Rulo, el Contestador, Quirque, Perpetua, el Ogro de la Cinta y el Falsario (cuerpo, retrato y hoja de 8 ángulos; Lucio, Doña Mirta, Bruno y Tati ya existen), las 194 escenas de R00 a R06 y la Senda (Nicanora, Doblefondo, Quién, Podés, Anselmo, el Dragón y la Esfinge también necesitan su hoja), el logo, el fusible, el fondo del mundo y el mapa (todo hecho: escenas, logo y fusible el 2026-12-17; fondo, mapa, aspectos e ítems el 2026-12-18).
- Juego: **hecho (2026-12-18)**: Nima jugable con 6 aspectos, la tienda de Quirque en el vagón comedor, los premios de los jefes, las expediciones por la Central y su mapa (ver NODE-EXPRESS.md § 10). La montura es la de siempre (`config/game.php`, `mounts`).
- Su temporada en las Crónicas en Inglés.
