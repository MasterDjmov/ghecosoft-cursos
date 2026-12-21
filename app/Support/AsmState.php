<?php

namespace App\Support;

/**
 * El «Estado esperado» de una micro-misión de Ensamblador 8086 (D110): cómo tienen que quedar los registros, las
 * banderas y la memoria cuando el programa llega a la etiqueta `fin:`. El navegador arma su informe con el mismo
 * formato (resources/js/runners/asm8086/index.js, stateReport) y se compara como cualquier salida.
 *
 *   AX = 1234h          → «AX = 1234h»
 *   BL = 255            → «BL = FFh»
 *   ZF = 1              → «ZF = 1»
 *   [pociones] = 4      → «[pociones] = 04h»    (un byte de la variable)
 *   word [vida] = 10    → «word [vida] = 000Ah» (un word)
 *   puerto 127 = 1      → «puerto 127 = 01h»   (lo que quedó en un puerto de in/out)
 *
 * El de 32/64 bits (D139, `$x86`) lo arma resources/js/runners/x86/index.js (stateReport): registros de 32 bits con
 * 8 cifras, la memoria en dword si no se dice otra cosa y el código de salida del programa:
 *
 *   EAX = 42            → «EAX = 0000002Ah»
 *   [vida] = 100        → «dword [vida] = 00000064h»
 *   byte [letra] = 'A'  → «byte [letra] = 41h»
 *   código = 7          → «código = 7»
 *
 *   punto 120 64 = 1F6FEBh → el color RRGGBB de un punto de la ventana (fase 6)
 *
 *   CR0 = 80000011h · EFER = 500h · CS = 8 · A20 = 1 · modo = 64 → la PC sin sistema (fase 8), «modo» en bits
 *
 * En 64 bits (D139, fase 5): RAX a R15 con 16 cifras, sus partes (R8D, R8W, R8B, SIL…) y «qword [total] = 5».
 */
class AsmState
{
    public const HEADER = '── Estado ──';

    private const REG16 = ['ax', 'bx', 'cx', 'dx', 'si', 'di', 'bp', 'sp', 'cs', 'ds', 'ss', 'es', 'ip'];

    private const REG8 = ['al', 'ah', 'bl', 'bh', 'cl', 'ch', 'dl', 'dh'];

    private const FLAGS = ['cf', 'pf', 'af', 'zf', 'sf', 'tf', 'if', 'df', 'of'];

    private const X86_REG64 = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'rip'];

    private const X86_REG8 = ['sil', 'dil', 'bpl', 'spl'];

    private const X86_REG32 = ['eax', 'ebx', 'ecx', 'edx', 'esi', 'edi', 'ebp', 'esp', 'eip'];

    private const X86_REG16 = ['ax', 'bx', 'cx', 'dx', 'si', 'di', 'bp', 'sp'];

    /** La línea normalizada, o null si no se entiende. */
    public static function normalizeLine(string $line, bool $x86 = false): ?string
    {
        if ($x86) {
            return self::normalizeX86($line);
        }
        if (! preg_match('/^\s*(word\s+|byte\s+)?([^=]+?)\s*=\s*(.+?)\s*$/i', $line, $m)) {
            return null;
        }
        $width = trim(strtolower($m[1])) === 'word' ? 16 : 8;
        $name = trim($m[2]);
        $lower = strtolower($name);
        $value = self::parseValue(trim($m[3]));
        if ($value === null) {
            return null;
        }
        if (in_array($lower, self::REG16, true)) {
            return strtoupper($name).' = '.self::hex($value, 16);
        }
        if (in_array($lower, self::REG8, true)) {
            return strtoupper($name).' = '.self::hex($value, 8);
        }
        if (in_array($lower, self::FLAGS, true)) {
            return strtoupper($name).' = '.($value ? '1' : '0');
        }
        // «puerto 199 = 1234»: lo que quedó en un puerto de in/out (D110, los aparatos de emu8086).
        if (preg_match('/^puerto\s+(\w+)$/i', $name, $port) && ($number = self::parseValue($port[1])) !== null) {
            return ($width === 16 ? 'word ' : '')."puerto {$number} = ".self::hex($value, $width);
        }
        if (preg_match('/^\[\s*(.+?)\s*\]$/', $name, $mem)) {
            return ($width === 16 ? 'word ' : '')."[{$mem[1]}] = ".self::hex($value, $width);
        }

        return null;
    }

    /** Como resources/js/runners/x86/index.js (parseStateLine + formatValue). */
    private static function normalizeX86(string $line): ?string
    {
        if (! preg_match('/^\s*(qword\s+|dword\s+|word\s+|byte\s+)?([^=]+?)\s*=\s*(.+?)\s*$/iu', $line, $m)) {
            return null;
        }
        $width = ['qword' => 64, 'dword' => 32, 'word' => 16, 'byte' => 8][trim(strtolower($m[1]))] ?? null;
        $name = trim($m[2]);
        $lower = mb_strtolower($name);
        $value = self::parseValue(trim($m[3]));
        if ($value === null) {
            return null;
        }
        // «punto 120 64 = 1F6FEBh» (D139, fase 6): el color (RRGGBB) de un punto de la ventana, como quedó al cerrarse.
        if (preg_match('/^punto\s+(\d+)[\s,]+(\d+)$/', $lower, $dot)) {
            return 'punto '.(int) $dot[1].' '.(int) $dot[2].' = '.self::hex($value, 24);
        }
        if (in_array($lower, self::X86_REG64, true)) {
            return strtoupper($name).' = '.self::hex($value, 64);
        }
        // Los ocho nuevos y sus partes: R8 (64), R8D (32), R8W (16) y R8B (8).
        if (preg_match('/^r(?:[89]|1[0-5])([dwb]?)$/', $lower, $new)) {
            return strtoupper($name).' = '.self::hex($value, ['' => 64, 'd' => 32, 'w' => 16, 'b' => 8][$new[1]]);
        }
        if (in_array($lower, self::X86_REG8, true)) {
            return strtoupper($name).' = '.self::hex($value, 8);
        }
        if (in_array($lower, self::X86_REG32, true)) {
            return strtoupper($name).' = '.self::hex($value, 32);
        }
        if (in_array($lower, self::X86_REG16, true)) {
            return strtoupper($name).' = '.self::hex($value, 16);
        }
        if (in_array($lower, self::REG8, true)) {
            return strtoupper($name).' = '.self::hex($value, 8);
        }
        if (in_array($lower, self::FLAGS, true)) {
            return strtoupper($name).' = '.($value ? '1' : '0');
        }
        // La PC sin sistema (D139, fase 8): registros de control, segmentos, la línea A20 y el modo (16, 32 o 64).
        if (preg_match('/^(?:cr[0234]|efer)$/', $lower)) {
            return strtoupper($name).' = '.self::hex($value, 32);
        }
        if (preg_match('/^[cdefgs]s$/', $lower)) {
            return strtoupper($name).' = '.self::hex($value, 16);
        }
        if ($lower === 'a20') {
            return 'A20 = '.($value ? '1' : '0');
        }
        if ($lower === 'modo') {
            return "modo = {$value}";
        }
        if ($lower === 'código' || $lower === 'codigo') {
            return "código = {$value}";
        }
        if (preg_match('/^\[\s*(\w+(?:\s*\+\s*\d+)?)\s*\]$/', $name, $mem)) {
            $width ??= 32;

            return ['64' => 'qword', '32' => 'dword', '16' => 'word', '8' => 'byte'][(string) $width]." [{$mem[1]}] = ".self::hex($value, $width);
        }

        return null;
    }

    /** Las líneas que no se entienden (para avisar al importar). */
    public static function invalidLines(string $checks, bool $x86 = false): array
    {
        return array_values(array_filter(self::lines($checks), fn ($l) => self::normalizeLine($l, $x86) === null));
    }

    /** La salida esperada completa: lo que muestra la pantalla y, debajo, el informe del estado. */
    public static function expected(?string $output, string $checks, bool $x86 = false): string
    {
        $report = array_filter(array_map(fn ($l) => self::normalizeLine($l, $x86), self::lines($checks)));
        $state = $report ? self::HEADER."\n".implode("\n", $report) : '';
        $output = rtrim((string) $output);

        // Solo los renglones vacíos de las puntas: la sangría del primero cuenta (un cartel en el medio de la pantalla).
        return trim($output !== '' && $state !== '' ? "{$output}\n{$state}" : $output.$state, "\r\n");
    }

    private static function lines(string $checks): array
    {
        return array_values(array_filter(array_map('trim', explode("\n", $checks)), fn ($l) => $l !== ''));
    }

    private static function parseValue(string $text): ?int
    {
        if (preg_match("/^'(.)'$/", $text, $m)) {
            return ord($m[1]);
        }
        $negative = str_starts_with($text, '-');
        $t = strtolower(ltrim($text, '-'));
        $value = match (true) {
            (bool) preg_match('/^0x[0-9a-f]+$/', $t) => self::digits(substr($t, 2), 16),
            (bool) preg_match('/^[0-9a-f]+h$/', $t) => self::digits(substr($t, 0, -1), 16),
            (bool) preg_match('/^[01]+b$/', $t) => self::digits(substr($t, 0, -1), 2),
            (bool) preg_match('/^[0-9]+d?$/', $t) => self::digits(rtrim($t, 'd'), 10),
            default => null,
        };

        return $value === null ? null : ($negative ? -$value : $value);
    }

    /**
     * Un número de hasta 64 bits sin signo en un entero de PHP (que tiene signo: FFFFFFFFFFFFFFFFh queda como -1, los
     * mismos bits). hexdec() y (int) no sirven: pasan a decimal con coma o se quedan en el tope.
     */
    private static function digits(string $text, int $base): int
    {
        $low = $high = 0;
        foreach (str_split($text) as $digit) {
            $low = $low * $base + hexdec($digit);
            $high = ($high * $base + ($low >> 32)) & 0xFFFFFFFF;
            $low &= 0xFFFFFFFF;
        }

        return ($high << 32) | $low;
    }

    private static function hex(int $value, int $bits): string
    {
        $masked = $value & match ($bits) {
            8 => 0xFF,
            16 => 0xFFFF,
            24 => 0xFFFFFF,
            32 => 0xFFFFFFFF,
            default => -1,
        };

        return strtoupper(str_pad(dechex($masked), $bits / 4, '0', STR_PAD_LEFT)).'h';
    }
}
