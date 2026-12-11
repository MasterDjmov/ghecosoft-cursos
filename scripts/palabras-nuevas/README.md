# Palabras nuevas en las micro-misiones

Regla del docente (2026-12-11): **cada palabra nueva se explica la primera vez que aparece en una micro-misión**, entre paréntesis, entre comillas o en viñetas. Por ejemplo, JSX en R00-N01-P1 de React. Después ya puede aparecer sola.

Estas herramientas recorren un curso en orden y marcan dónde aparece cada palabra por primera vez:

```bash
S=scripts/palabras-nuevas
python3 $S/extraer.py cursos/react /tmp/react.json          # las micro-misiones en orden, por sección
python3 $S/detectar.py /tmp/react.json > /tmp/nuevas.txt    # la primera aparición de cada palabra
python3 $S/ver.py /tmp/react.json /tmp/nuevas.txt R02 [x]   # carta, Gheco sugiere y Desafío (con x, también la solución)
python3 $S/aplicar.py cursos/react parche.txt               # aplica los cambios
```

- `detectar.py` busca en el código (palabras de JS, TS y React, etiquetas y operadores) y en el texto (palabras técnicas). Al lado de cada palabra, `✗` quiere decir que no se nombra en Gheco sugiere, en el Desafío ni en la carta. Que se nombre no quiere decir que se explique: hay que leerlo. Las listas son de JavaScript, TypeScript y React; para otro lenguaje, sumar las suyas.
- Formato del parche de `aplicar.py`: un bloque `=== R00-N01-P1` por micro-misión, y adentro, pares `<<<` texto viejo `>>>` texto nuevo. Cada texto viejo tiene que aparecer una sola vez en esa micro-misión. Si algo falla, no se escribe nada.
- Después: `php artisan app:import-course cursos/<curso>` para revisar, y reimportar.
