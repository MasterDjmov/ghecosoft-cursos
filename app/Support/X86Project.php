<?php

namespace App\Support;

/**
 * Una micro-misión de Ensamblador 32/64 con varios archivos (D139, fase 6): además del «Estado esperado», `checks` lleva los
 * otros archivos del proyecto y el nombre del que escribe el alumno, en JSON (lo lee `missionOf` de
 * resources/js/runners/x86/index.js). Sin archivos, `checks` sigue siendo el estado en texto.
 *
 *   #### Archivos   cada uno con su nombre en un renglón y, debajo, su bloque: `usa_nova.asm`, `saludar.c`… Se leen, no se
 *                   cambian. Los .c llegan ya compilados (scripts/asm3264/armar-c.mjs): correrlo si se agrega uno
 *   #### Archivo    cómo se llama el que escribe el alumno (`nova.asm`); sin esto, `main.asm`
 *
 * Cómo se arma lo dice cada archivo, en sus comentarios de arriba: `; enlazar: gcc -no-pie`, `; biblioteca: libnova.so`,
 * `; programa: aprendiz` (resources/js/runners/x86/project.js).
 */
class X86Project
{
    /** @param  array<string, string|null>  $fields  los campos de la micro-misión (checks, files, main) */
    public static function encode(array $fields): ?string
    {
        $state = trim((string) ($fields['checks'] ?? ''));
        $files = self::files((string) ($fields['files'] ?? ''));
        $main = trim((string) ($fields['main'] ?? ''));
        if ($files === [] && $main === '') {
            return $state === '' ? null : $state;
        }

        return json_encode(array_filter(['state' => $state, 'files' => $files, 'main' => $main], filled(...)), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /** @return array<string, string> nombre → texto */
    public static function files(string $text): array
    {
        preg_match_all('/^\s*([\w.-]+\.(?:asm|inc|c|h|txt))\s*\n(`{3,}|~{3,})[\w-]*\n(.*?)\n\s*\2\s*$/msu', $text, $found, PREG_SET_ORDER);

        return collect($found)->mapWithKeys(fn ($m) => [$m[1] => $m[3]])->all();
    }

    /** Lo que está mal en «Archivos» y «Archivo» (para el informe del importador). */
    public static function problems(array $fields): array
    {
        $text = (string) ($fields['files'] ?? '');
        $files = self::files($text);
        $main = trim((string) ($fields['main'] ?? ''));
        $problems = [];
        if (trim($text) !== '' && $files === []) {
            $problems[] = 'tiene «Archivos», pero no se entiende ninguno (el nombre en un renglón, por ejemplo saludar.c, y debajo su bloque de código)';
        }
        if ($main !== '' && ! str_ends_with($main, '.asm')) {
            $problems[] = "dice en «Archivo» «{$main}»: el que escribe el alumno es un .asm";
        }
        if (isset($files[$main ?: 'main.asm'])) {
            $problems[] = 'repite en «Archivos» el que escribe el alumno («'.($main ?: 'main.asm').'»): cambiale el nombre con «Archivo»';
        }

        return $problems;
    }

    /** El estado esperado solo, para mostrarlo: sin los archivos. */
    public static function state(?string $checks): string
    {
        $mission = str_starts_with(ltrim((string) $checks), '{') ? json_decode((string) $checks, true) : null;

        return $mission === null ? (string) $checks : (string) ($mission['state'] ?? '');
    }
}
