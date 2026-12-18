# Imágenes del curso de Git (D143, fase 3)

Todo va en el proyecto de Stitch **«Escenas Arcadia (cuenta 2)»** (`16785161260827782111`): ya tiene las hojas de Gheco, Mia y Kira. Los ids que falten van en `REFS['git']` de `scripts/escenas/pendientes.py`.

> **2026-12-17:** las 57 escenas están hechas e importadas, con `scripts/escenas/stitch2.py`, y el logo y la puntada en `cursos/git/marca/`. Lo que sigue es el método anterior; siguen valiendo los pedidos de los ítems, el retrato de Colofón y el fondo de la Encuadernadora (§ 3).

## 1. Antes de las escenas: cinco hojas

| Personaje | Escenas | Cómo |
|---|---|---|
| **Colofón** | 38 | pedido A |
| **la Polilla del Olvido** | 8 | pedido B |
| **Ada** (11 años) | 15 | subir `public/img/enciclopedia/ada-cuerpo.webp` y, seleccionándola, pedido D |
| **Bron** | 5 | subir `public/img/enciclopedia/bron-cuerpo.webp` y, seleccionándola, pedido D |
| **el Nudo Ciego** | 2 | pedido C |

Si el MCP de Stitch contesta «permission», se pueden crear desde la página web: abrir el proyecto, pegar el pedido y elegir formato horizontal (*Desktop*). Con Colofón solo ya se puede empezar.

**Pedido A, Colofón**
```
Character turnaround sheet, anime cyber-arcana style, 16:9 illustration. ONE single character shown eight times in two rows of four small full-body figures with lots of empty space: front, three-quarter, side profile, back, sewing with a silver needle, pointing, holding a candle, adjusting his glasses. The character: an old anthropomorphic BADGER bookbinder standing on two legs, short and stocky, round belly, broad shoulders. White face with two black badger stripes over the eyes, grey muzzle, small round metal glasses on the tip of his nose, tired kind eyes. Grey shirt buttoned to the neck with rolled sleeves, brown trousers, long brown leather apron to the knees with pockets full of thread spools, silver needle with glowing silver thread. Same design, size and colors in all eight figures. Plain flat dark navy background reaching all four edges, pure illustration.
```

**Pedido B, la Polilla del Olvido**
```
Creature turnaround sheet, anime cyber-arcana style, 16:9 illustration. ONE single creature shown eight times in two rows of four small full figures with lots of empty space: front with open wings, three-quarter, side profile, back, flying, perched on a beam, peeking shyly, folded and sleepy. The creature: a giant gentle MOTH, grey fluffy body, feather antennae, soft glowing candle-like eyes, melancholic and kind, never scary. Its wings are made of old torn paper pages with faded ink smudges. Ash grey and old paper colors. Same design, size and colors in all eight figures. Plain flat dark navy background reaching all four edges, pure illustration.
```

**Pedido C, el Nudo Ciego**
```
Creature sheet, anime cyber-arcana style, 16:9 illustration. ONE single creature shown six times in two rows of three, with lots of empty space: as big as a ship, from the side, from behind, half untangled, the size of a dog, and at last a tiny neat knot. The creature: a tangle of wet ship ropes of four colors (teal, thick brown, orange, violet) knotted around one closed book in its center, water dripping. It has no face and no eyes; stubborn, never scary. Plain flat dark navy background reaching all four edges, pure illustration.
```

**Pedido D, Ada o Bron** (con su imagen seleccionada)
```
Create a NEW image, do not modify the selected one: it is the reference for the character. Character turnaround sheet, same style, 16:9. The SAME single character shown eight times in two rows of four small full-body figures with lots of empty space: front, three-quarter, side profile, back, walking, pointing, writing, laughing. Identical face, hair, clothes, colors and proportions in all eight figures. Opaque clothes closed to the neck. Plain flat dark navy background reaching all four edges, pure illustration.
```

## 2. Las 57 escenas

```
python3 scripts/escenas/pendientes.py cursos/git          # cuántas faltan y qué hoja esperan
python3 scripts/escenas/pendientes.py cursos/git --next   # el próximo pedido, armado
python3 scripts/escenas/guardar.py cursos/git R00-N01-P1 <enlace o archivo de download_file>
```
Cinco no esperan ninguna hoja: R01-N04-P1, R01-N04-P2, R02-N03-P2, R02-N04-P2 y R02-N05-P4.

Cuidado con las hojas, libros y etiquetas: Stitch escribe ahí. Se piden con rayitas y manchas de tinta.

## 3. Lo demás

| Qué | Dónde va |
|---|---|
| logo del curso y la puntada | hecho (2026-12-17): `cursos/git/marca/`; los carga `deploy.sh --cursos` |
| los 10 ítems de las micro-misiones (pedidos en `GameItems::PROMPTS`, códigos `git-…`) | hecho (2026-12-18): `cursos/git/items/`, y `app:item-images` |
| retrato, cuerpo y medallón de Colofón; retrato y cuerpo de la Polilla y del Nudo | `public/img/enciclopedia/` con `scripts/enciclopedia/imagenes.py` |
| fondo 16:9 de la Encuadernadora | hecho (2026-12-18): `cursos/git/marca/mundo_colofon.webp`, con `app:glossary-portraits` (`world.region`) |
| afiche | `publicidad/logos cursos/propaganda/` (fuera del repo) |
