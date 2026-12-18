# Coherencia de la historia

Pedido del docente (2026-12-18): tener presentes las contradicciones entre cursos. Las fichas de [PERSONAJES.md](PERSONAJES.md) mandan sobre el aspecto, la edad y el rol; [LINEA-DE-TIEMPO.md](LINEA-DE-TIEMPO.md), sobre las etapas de los héroes. Acá van las reglas para no chocar y los choques que falta resolver.

## 1. Antes de sumar un personaje o un tramo de historia
1. **El nombre:** buscarlo en `cursos/` y en PERSONAJES.md. Si ya existe, es el mismo personaje o lleva otro nombre. Se exceptúan los nombres sueltos en datos de ejemplo.
2. **La edad:** comparar con la etapa anterior y con los que crecieron al lado. Nadie rejuvenece.
3. **Quién le enseñó a quién:** la relación se cuenta igual en las dos fichas y en los dos cursos.
4. **Cuánto hace que pasó:** comparar con los hechos fijos (§ 2). Quien estuvo ahí tiene edad para haber estado.
5. **Los datos de ejemplo:** si un programa usa a un personaje de la historia, usa su edad de verdad.
6. **Los misterios:** la respuesta se anota acá aunque el alumno todavía no la lea, y se marca si es **definitiva** o **provisoria**.

## 2. Hechos que usan varios cursos
| Hecho | Dónde se cuenta |
|---|---|
| El Vidriero desapareció hace **treinta años** | JavaScript (R02, R05), Node, Videojuegos (fichas) |
| El Vidriero fue el **maestro de Tesela** | HTML (`story.portal_piece`), CRONICAS.md, NOVELA-GRAFICA.md |
| Tesla y Tesela fueron aprendices de Ferrum, juntos; Arcadia también | HTML, C++, Videojuegos |
| Nima tiene 17 en la Feria y 20 en la Central: pasan **tres años** | PERSONAJES.md |
| El rayo que despertó a Nova es la flecha de luz de Nima | JavaScript, Ensamblador |

## 3. Choques por resolver (revisión del 2026-12-18)
| # | Choque | Dónde | Propuesta |
|---|---|---|---|
| 1 | Tesela dice «El Vidriero aprendió conmigo», pero fue su maestro | `cursos/react/06-la-torre-del-vidriero.md` | «Yo aprendí con el Vidriero, ¿sabías?» |
| 2 | El Vidriero se fue hace 30 años, pero Tesla y Tesela, que trabajaron con él, tienen 22; Arcadia, que se quedó cuidando la ciudad, unos 35 | fichas, JavaScript, Node, HTML, TypeScript | a decidir: «hace diez años» en todos lados, o que en Codexia el tiempo corra distinto para los líderes |
| 3 | Kira tiene 17 en las Forjas y 16 en Videojuegos, que viene después | PERSONAJES.md | 18 en Videojuegos |
| 4 | Dos **Anselmo**: el farero de React Native (70) y el Falsario de Node (60), cuyo nombre es una revelación | React Native, Node | otro nombre para el de Node, que aparece poco |
| 5 | Dos **Lucio**: el farolero de la Feria (vuelve en Node) y el señor ciego de Prismalia | JavaScript, Node, React | otro nombre para el de React |
| 6 | Dos **Falsario**: el de papel carbónico de React y el de la máscara de Node | React S05, Node | contar que el de React es una copia que hizo el de Node |
| 7 | Bruno tiene 12 en la Feria y sigue en 12 en Node, tres años después | `cursos/node/03-la-base.md` (la descripción de una escena) | 15 en el texto; la imagen se puede dejar |
| 8 | Datos de ejemplo: Bruno «de 9 años» en TypeScript; Lima con 27 en C++ (tiene 16) | `cursos/typescript/09-…`, `cursos/cpp/01-…` | otro nombre en TypeScript; 16 en C++ (entrada y salida) |
| 9 | Dos **Chispa**: el mercader de las Forjas y el lince chico de React | C, React R02-N05 | se puede dejar: el lince aparece una sola vez |

**Alcance:** se cruzaron por búsqueda los nombres, las edades, los maestros y el tiempo del Vidriero en los cursos y las fichas. No es una lectura completa de todas las historias, ni se revisaron las imágenes.
