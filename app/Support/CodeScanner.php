<?php

namespace App\Support;

/**
 * Busca, en el código que guarda un alumno (entregas, Mis prácticas, micro-misiones, consultas), órdenes que no se
 * enseñan en ningún curso y que solo sirven para intentar salir de la caja: llegar a JavaScript desde Python o C#,
 * ejecutar programas de la compu desde Java o PHP, leer la carpeta personal o las llaves… (docs/SEGURIDAD.md).
 *
 * No bloquea nada (la caja ya lo frena al ejecutar): avisa al administrador para que mire. «alta» es lo que solo
 * tiene sentido para atacar; «media», lo raro que puede ser curiosidad. C, C++ y la familia de JavaScript no se
 * revisan: su caja no deja salir (WebAssembly con WASI solamente; iframe sin mismo origen) y `system("pause")` o
 * `fetch` al Puerto son parte de los cursos.
 */
class CodeScanner
{
    /** @var array<string, array<string, array<string, string>>> lenguaje → nivel → patrón → qué es */
    private const RULES = [
        'python' => [
            'alta' => [
                '/^\s*(import\s+js\b|from\s+js\s+import)/m' => 'importa el puente a JavaScript (js)',
                '/\b(import\s+pyodide|from\s+pyodide|pyodide_js)\b/' => 'usa las entrañas de Pyodide',
                '/\bpyfetch\b|\bopen_url\s*\(/' => 'intenta pedir páginas por la red',
                '/__import__\(\s*[\'"](js|pyodide)/' => 'importa JavaScript a escondidas',
                '/\bXMLHttpRequest\b|\bglobalThis\b/' => 'nombra objetos del navegador',
            ],
        ],
        'csharp' => [
            'alta' => [
                '/\bJSHost\b|\bJSObject\b|InteropServices\.JavaScript|\bJSImport\b|\bJSExport\b/' => 'intenta llegar a JavaScript desde C#',
            ],
            'media' => [
                '/\bProcess\.Start\b/' => 'intenta ejecutar otro programa',
                '/\bClientWebSocket\b|\bTcpClient\b|\bSocket\s*\(/' => 'intenta abrir conexiones de red',
            ],
        ],
        'java' => [
            'alta' => [
                '/Runtime\s*\.\s*getRuntime\s*\(\s*\)\s*\.\s*exec|\bProcessBuilder\b|ProcessHandle\s*\.\s*of/' => 'intenta ejecutar programas de la compu',
                '/user\.home|\.ssh\b|id_rsa|id_ed25519|\/etc\/passwd|\/etc\/shadow|\bSystem\s*\.\s*getenv\b/' => 'busca archivos o datos de la compu de quien ejecuta',
            ],
            'media' => [
                '/\bnew\s+(Socket|ServerSocket|DatagramSocket)\b|\.openConnection\s*\(|java\.net\.http\b|\bHttpClient\b/' => 'intenta usar la red',
                '/Files\s*\.\s*(walk|list|find)\s*\(\s*(Path\s*\.\s*of|Paths\s*\.\s*get)\s*\(\s*"\/"/' => 'recorre los archivos de la compu',
            ],
        ],
        'php' => [
            'alta' => [
                '/(?<![\w>:$])(shell_exec|passthru|proc_open|popen|pcntl_exec|system|exec)\s*\(/' => 'intenta ejecutar programas',
            ],
            'media' => [
                '/\b(fsockopen|stream_socket_client|curl_init|socket_create)\s*\(/' => 'intenta abrir conexiones de red',
            ],
        ],
    ];

    /**
     * @return list<array{severity: string, detail: string, line: int, excerpt: string}>
     */
    public static function scan(?string $language, ?string $code): array
    {
        $rules = self::RULES[self::family($language)] ?? null;
        if (! $rules || blank($code)) {
            return [];
        }
        $findings = [];
        foreach ($rules as $severity => $patterns) {
            foreach ($patterns as $pattern => $detail) {
                if (preg_match($pattern, $code, $match, PREG_OFFSET_CAPTURE)) {
                    $line = substr_count(substr($code, 0, $match[0][1]), "\n") + 1;
                    $findings[] = ['severity' => $severity, 'detail' => $detail, 'line' => $line, 'excerpt' => trim(explode("\n", $code)[$line - 1] ?? '')];
                }
            }
        }

        return $findings;
    }

    private static function family(?string $language): string
    {
        return match ($language) {
            'python', 'py' => 'python',
            'csharp', 'cs' => 'csharp',
            'java' => 'java',
            'php' => 'php',
            default => '',
        };
    }
}
