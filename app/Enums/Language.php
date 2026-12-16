<?php

namespace App\Enums;

enum Language: string
{
    case Python = 'python';
    case C = 'c';
    case Cpp = 'cpp';
    case Java = 'java';
    // D119: C#, con Roslyn y .NET en WebAssembly, en el navegador (scripts/csharp-runner).
    case Csharp = 'csharp';
    case JavaScript = 'javascript';
    case TypeScript = 'typescript';
    // D132: React con TypeScript (.tsx), en la caja de JavaScript con el compilador del navegador.
    case React = 'react';
    case Php = 'php';
    case Html = 'html';
    case Sql = 'sql';
    case Arduino = 'arduino';
    // D106: un curso de inglés no ejecuta nada; english.js compara las respuestas en el navegador.
    case English = 'english';
    // D110: Ensamblador 8086, con el ensamblador y el emulador propios (resources/js/runners/asm8086), en el navegador.
    case Asm = 'asm';
    // D139: Ensamblador x86 de 32 y 64 bits (fasm), con el ensamblador, la CPU y el Linux de mentira propios
    // (resources/js/runners/x86), en el navegador.
    case X86 = 'x86';
    // D143: Git, con un Git propio en el navegador (resources/js/runners/git): la carpeta, los commits y el GitHub son de mentira.
    case Git = 'git';
    // D142: Node y Express, en la caja de JavaScript: el servidor del alumno corre en su navegador y recibe pedidos de mentira.
    case Node = 'node';
    case Other = 'other';

    /** Abreviatura para íconos chicos. */
    public function short(): string
    {
        return match ($this) {
            self::Python => 'Py',
            self::Cpp => 'C++',
            self::Java => 'Jv',
            self::Csharp => 'C#',
            self::JavaScript => 'JS',
            self::TypeScript => 'TS',
            self::React => 'Re',
            self::Php => 'PHP',
            self::Html => 'HTML',
            self::Sql => 'SQL',
            self::Arduino => 'Ino',
            self::English => 'EN',
            self::Asm => 'ASM',
            self::X86 => 'x86',
            self::C => 'C',
            self::Git => 'Git',
            self::Node => 'Nd',
            self::Other => '</>',
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Python => 'Python',
            self::C => 'C',
            self::Cpp => 'C++',
            self::Java => 'Java',
            self::Csharp => 'C#',
            self::JavaScript => 'JavaScript',
            self::TypeScript => 'TypeScript',
            self::React => 'React',
            self::Php => 'PHP',
            self::Html => 'HTML y CSS',
            self::Sql => 'SQL',
            self::Arduino => 'Arduino',
            self::English => 'Inglés',
            self::Asm => 'Ensamblador 8086',
            self::X86 => 'Ensamblador x86 (32/64)',
            self::Git => 'Git y GitHub',
            self::Node => 'Node y Express',
            self::Other => 'Otro',
        };
    }

    /**
     * Lo que el alumno puede ejecutar en su navegador: Python (Pyodide en un Web Worker), HTML y CSS (una
     * vista previa en un iframe aislado, sin JavaScript ni red), SQL (SQLite en WebAssembly, en un Web Worker,
     * con una base vacía en memoria en cada ejecución), C (D98: Clang en WebAssembly, el mismo del docente,
     * con una carpeta vacía en memoria), C++ (D100: el mismo Clang con su encabezado precompilado) y PHP (D105:
     * PHP 8.3 en WebAssembly, el mismo del docente, sin red y con una carpeta vacía en cada ejecución) y JavaScript
     * (D115: en una caja sandbox="allow-scripts" sin mismo origen, sin red y con un mundo virtual: reloj,
     * temporizadores, cookies, almacenamiento y el Puerto simulado), TypeScript (D115: el compilador en un Web
     * Worker revisa los tipos y el JavaScript que sale corre en la misma caja), React (D132: el mismo compilador pasa el JSX a
     * JavaScript y la misma caja lo dibuja, con React del paquete de public/toolchains/react) y C# (D119: Roslyn y .NET en WebAssembly, en un Web
     * Worker, con consola, teclado y carpeta de mentira) y Node (D142: los módulos de Node, Express y una base MySQL de mentira en la
     * caja de JavaScript). El resto, solo quien corrige (D69).
     */
    public function runsForStudents(): bool
    {
        return in_array($this, [self::Python, self::Html, self::Sql, self::C, self::Cpp, self::Php, self::Asm, self::X86, self::JavaScript, self::TypeScript, self::React, self::Csharp, self::Node], true);
    }

    /**
     * Lo que corre con el ejecutor local en la compu de quien lo usa (D85): Java, con scripts/JavaRunner.java
     * abierto. Lo usan el docente al corregir y el alumno para probar su propio código; nunca el servidor.
     */
    public function runsOnLocalRunner(): bool
    {
        return $this === self::Java;
    }

    /** Lo que el alumno puede ejecutar: en el navegador o con el ejecutor de su compu. */
    public function studentCanRun(): bool
    {
        return $this->runsForStudents() || $this->runsOnLocalRunner();
    }

    /**
     * D106: un curso que se comprueba solo (inglés, los ensambladores y Git). Sus nodos se completan al superar las micro-misiones (no hay
     * prácticas ni monedas del curso) y no cuenta para el CV, porque lo que se comprueba en el navegador se puede
     * trampear.
     */
    public function isSelfChecked(): bool
    {
        return $this === self::English || $this === self::Git || $this->isAssembler();
    }

    /** Los ensambladores (D110 y D139): el tablero en vez de la consola, el «Estado esperado» y el abono de la herramienta. */
    public function isAssembler(): bool
    {
        return $this === self::Asm || $this === self::X86;
    }

    /**
     * D106: el curso de inglés se muestra como una biblioteca de episodios (no como árbol) y cada nodo como un
     * episodio. El de Ensamblador (D110) también se comprueba solo, pero con el árbol y los nodos de siempre.
     */
    public function isLibrary(): bool
    {
        return $this === self::English;
    }

    /** Extensión del archivo en el editor. */
    public function extension(): string
    {
        return match ($this) {
            self::Python => 'py',
            self::JavaScript, self::Node => 'js',
            self::TypeScript => 'ts',
            self::React => 'tsx',
            self::Arduino => 'ino',
            self::Other, self::English, self::Git => 'txt',
            self::Csharp => 'cs',
            self::X86 => 'asm',
            default => $this->value,
        };
    }
}
