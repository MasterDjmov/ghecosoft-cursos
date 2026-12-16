<?php

namespace App\Support;

/**
 * El «Estado esperado» de una micro-misión de Git (D143): cómo tiene que quedar el repositorio, sin importar el camino.
 * Lo mira el navegador (resources/js/runners/git/state.js, donde está explicado cada renglón) y manda su informe; acá se
 * revisa al importar que cada renglón se entienda y se arma el informe esperado. Las dos listas tienen que coincidir.
 */
class GitState
{
    public const HEADER = '── Estado ──';

    private const YES = 'sí|no';

    /** La clave (expresión regular) → qué valores acepta. */
    public const RULES = [
        'repositorio' => self::YES,
        'rama' => '\S+',
        'ramas' => '\S.*',
        'commits(?: de \S+)?' => '\d+',
        'título(?: de \S+)?' => '\S.*',
        'historia contiene «.+»' => self::YES,
        'mesa' => '\S.*',
        'carpeta' => '\S.*',
        'archivo \S+' => 'existe|no existe',
        'archivo \S+ contiene «.+»' => self::YES,
        'guardado \S+' => self::YES,
        'guardado \S+ contiene «.+»' => self::YES,
        'ignora \S+' => self::YES,
        'junta \S+' => self::YES,
        'conflicto' => self::YES,
        'identidad' => self::YES,
        'apartados' => '\d+',
        'etiqueta \S+' => self::YES,
        'remoto \S+' => '\S+',
        'al día' => self::YES,
        'autor' => '\S.*',
        'pull request' => 'abierto|aceptado|ninguno',
        'en \S+' => 'existe|no existe',
        'en \S+, ramas' => '\S.*',
        'en \S+, commits de \S+' => '\d+',
        'en \S+, historia de \S+ contiene «.+»' => self::YES,
        'en \S+, guardado \S+ de \S+ contiene «.+»' => self::YES,
        'en \S+, etiqueta \S+' => self::YES,
        'usó .+' => self::YES,
        'probó .+' => self::YES,
    ];

    /** El renglón normalizado, o null si no se entiende. Se parte en el último igual: un texto entre «» puede tener alguno. */
    public static function normalizeLine(string $line): ?string
    {
        $at = mb_strrpos($line, '=');
        if ($at === false) {
            return null;
        }
        $key = trim(preg_replace('/\s+/u', ' ', mb_substr($line, 0, $at)));
        $want = trim(preg_replace('/\s+/u', ' ', mb_substr($line, $at + 1)));
        foreach (self::RULES as $rule => $values) {
            if (preg_match("/^{$rule}$/u", $key) && preg_match("/^(?:{$values})$/u", $want)) {
                return "{$key} = {$want}";
            }
        }

        return null;
    }

    /** @return list<string> los renglones que no se entienden */
    public static function invalidLines(string $checks): array
    {
        return array_values(array_filter(self::lines($checks), fn ($line) => self::normalizeLine($line) === null));
    }

    /** El informe que tiene que mandar el navegador. */
    public static function expected(string $checks): string
    {
        return implode("\n", [self::HEADER, ...array_filter(array_map(self::normalizeLine(...), self::lines($checks)))]);
    }

    /** @return list<string> */
    private static function lines(string $checks): array
    {
        return array_values(array_filter(array_map('trim', explode("\n", $checks)), fn ($line) => $line !== ''));
    }
}
