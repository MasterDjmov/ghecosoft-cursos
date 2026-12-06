'use strict';
// Micro-misiones de C (cursos/c/01-templar-el-metal.md) con su versión de juego: el mismo tema y la misma forma del código,
// pero moviendo al bot. El nivel se genera a partir de «codigo», así que siempre lo resuelve; si el administrador lo edita
// a mano y la solución deja de andar, la revisión lo avisa.
// Opciones del generador: minCamino / maxCamino (cuántas veces hay_camino() da verdadero), minEscalon / maxEscalon,
// pLava, pMineral, adornos (cuánto se llena lo que el código no mira).
const MISIONES = [
  {
    id: 'R01-N06-P1',
    titulo: 'Cuarenta martillazos',
    tema: 'for',
    consola: 'Cuenta de 10 a 40 de diez en diez con un for y muestra cada número.',
    juego: 'El mismo for: 10, 20, 30, 40 son cuatro vueltas. En cada una el bot avanza y junta un lingote.',
    codigo: `int main(void)
{
    for (int golpes = 10; golpes <= 40; golpes += 10) {
        avanzar();
        juntar();
    }
    printf("herradura lista\\n");
    return 0;
}
`,
    opciones: {},
  },
  {
    id: 'R01-N06-P2',
    titulo: 'El fuelle que no para',
    tema: 'while',
    consola: 'Sopla mientras el horno esté por debajo de 900 grados y cuenta los soplidos.',
    juego: 'El mismo while con su contador: el bot avanza mientras haya camino. Cada nivel tiene otro largo, y el mismo código sirve para todos.',
    codigo: `int main(void)
{
    int pasos = 0;
    while (hay_camino()) {
        avanzar();
        pasos++;
    }
    printf("%d pasos\\n", pasos);
    return 0;
}
`,
    opciones: { minCamino: 2, maxCamino: 7, pCamino: 0.8 },
  },
  {
    id: 'R01-N05-P1',
    titulo: 'El horno que se derrite',
    tema: 'if / else',
    consola: 'Si el horno está por debajo de 1000 grados, más fuego; si no, bajar el fuego.',
    juego: 'Un if con su else: si adelante hay lava, el bot la rodea; si no, sigue derecho. Según la semilla sale una u otra, y el código tiene que andar en las dos.',
    codigo: `int main(void)
{
    avanzar();
    if (hay_lava()) {
        girar_derecha();
        avanzar();
        girar_izquierda();
        avanzar();
        avanzar();
    } else {
        avanzar();
        avanzar();
    }
    avanzar();
    return 0;
}
`,
    opciones: { pLava: 0.5 },
  },
  {
    id: 'R01-N06-P4',
    titulo: 'El acumulador del carbón',
    tema: 'while con contador',
    consola: 'Suma bolsas de carbón mientras el peso no sea 0 y cuenta cuántas son.',
    juego: 'El mismo while con contador: mientras haya un escalón adelante, el bot sube, junta la bolsa y la cuenta. La cantidad de escalones cambia de un nivel a otro.',
    codigo: `int main(void)
{
    int bolsas = 0;
    avanzar();
    while (hay_escalon()) {
        saltar();
        juntar();
        bolsas++;
    }
    printf("%d bolsas\\n", bolsas);
    return 0;
}
`,
    opciones: { minEscalon: 2, maxEscalon: 3 },
  },
];
