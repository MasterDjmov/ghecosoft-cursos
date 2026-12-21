<?php

use App\Enums\Language;
use App\Enums\NodeType;
use App\Models\Course;
use App\Services\CourseImporter;
use App\Support\AsmState;
use App\Support\X86Project;

/*
 * Ensamblador 32/64 (D139): como el 8086, se comprueba solo, pero el «Estado esperado» tiene registros de 32 bits,
 * la memoria en dword y el código de salida (lo arma resources/js/runners/x86/index.js, stateReport).
 */

test('el estado esperado de 32 bits se normaliza como lo informa el navegador', function () {
    expect(AsmState::normalizeLine('EAX = 42', true))->toBe('EAX = 0000002Ah')
        ->and(AsmState::normalizeLine('esi = -9', true))->toBe('ESI = FFFFFFF7h')
        ->and(AsmState::normalizeLine('EAX = 0x7FFFFFFF', true))->toBe('EAX = 7FFFFFFFh')
        ->and(AsmState::normalizeLine('ax = 1', true))->toBe('AX = 0001h')
        ->and(AsmState::normalizeLine('BL = 255', true))->toBe('BL = FFh')
        ->and(AsmState::normalizeLine('CF = 1', true))->toBe('CF = 1')
        ->and(AsmState::normalizeLine('[vida] = 100', true))->toBe('dword [vida] = 00000064h')
        // 64 bits (fase 5): 16 cifras, sin perder nada arriba de 2^53 ni de 2^63.
        ->and(AsmState::normalizeLine('RAX = -15', true))->toBe('RAX = FFFFFFFFFFFFFFF1h')
        ->and(AsmState::normalizeLine('RAX = 18446744073709551615', true))->toBe('RAX = FFFFFFFFFFFFFFFFh')
        ->and(AsmState::normalizeLine('r12 = 0x123456789ABCDEF0', true))->toBe('R12 = 123456789ABCDEF0h')
        ->and(AsmState::normalizeLine('R8D = 7', true))->toBe('R8D = 00000007h')
        ->and(AsmState::normalizeLine('SIL = 7', true))->toBe('SIL = 07h')
        ->and(AsmState::normalizeLine('qword [total] = 5', true))->toBe('qword [total] = 0000000000000005h')
        ->and(AsmState::normalizeLine('word [vida] = 250', true))->toBe('word [vida] = 00FAh')
        ->and(AsmState::normalizeLine("byte [letra] = 'A'", true))->toBe('byte [letra] = 41h')
        ->and(AsmState::normalizeLine('dword [precios + 8] = 40', true))->toBe('dword [precios + 8] = 00000028h')
        ->and(AsmState::normalizeLine('código = 7', true))->toBe('código = 7')
        ->and(AsmState::normalizeLine('Punto 100, 60 = 46a032h', true))->toBe(AsmState::normalizeLine('punto 100 60 = 46A032h', true))
        // La PC sin sistema (fase 8): registros de control, segmentos, A20 y el modo en bits.
        ->and(AsmState::normalizeLine('cr0 = 80000011h', true))->toBe('CR0 = 80000011h')
        ->and(AsmState::normalizeLine('EFER = 500h', true))->toBe('EFER = 00000500h')
        ->and(AsmState::normalizeLine('CS = 8', true))->toBe('CS = 0008h')
        ->and(AsmState::normalizeLine('A20 = 1', true))->toBe('A20 = 1')
        ->and(AsmState::normalizeLine('modo = 64', true))->toBe('modo = 64')
        ->and(AsmState::normalizeLine('modo = protegido', true))->toBeNull()
        // La sangría del primer renglón cuenta: un cartel en el medio de la pantalla.
        ->and(AsmState::expected("\n\n      Hola\n", '', true))->toBe('      Hola')
        ->and(AsmState::normalizeLine('puerto 1 = 2', true))->toBeNull()
        ->and(AsmState::expected("hola\n", 'código = 3', true))->toBe("hola\n── Estado ──\ncódigo = 3")
        ->and(AsmState::invalidLines("EAX = 1\nRAQ = 2", true))->toBe(['RAQ = 2']);
});

test('el curso de ensamblador 32/64 se importa con su estado en el formato del navegador', function () {
    $files = collect(glob(base_path('cursos/ensamblador-32-64/*.md')))->sort()
        ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
        ->values()->all();
    $report = app(CourseImporter::class)->import($files, dryRun: false);

    expect($report->errors)->toBe([]);
    $course = Course::where('slug', 'ensamblador-32-64')->firstOrFail();
    expect($course->language)->toBe(Language::X86)
        ->and($course->language->isSelfChecked())->toBeTrue();

    $step = $course->nodes()->where('code', 'R00-N01')->firstOrFail()->steps()->where('code', 'R00-N01-P1')->firstOrFail();
    expect($step->expected_output)->toBe("── Estado ──\nEAX = 00000005h")
        // Los bloques ```asm del curso son de x86, no del 8086.
        ->and($step->language)->toBeNull()
        ->and($step->runLanguage($course))->toBe(Language::X86);

    // Fase 6: una micro-misión con varios archivos lleva en `checks` los otros y el nombre del que escribe el alumno.
    $step = $course->nodes()->where('code', 'R03-N05')->firstOrFail()->steps()->where('code', 'R03-N05-P1')->firstOrFail();
    $mission = json_decode($step->checks, true);
    expect($mission['main'])->toBe('nova.asm')
        ->and(array_keys($mission['files']))->toBe(['main.asm'])
        ->and($mission['files']['main.asm'])->toContain('call    nova_sumar')
        ->and(X86Project::state($step->checks))->toBe('');

    // Fase 8, bloque 2: una aplicación UEFI con sus archivos de siempre y un punto de la pantalla para comprobar.
    $step = $course->nodes()->where('code', 'R05-N08')->firstOrFail()->steps()->where('code', 'R05-N08-P3')->firstOrFail();
    $mission = json_decode($step->checks, true);
    expect(array_keys($mission['files']))->toBe(['efi.inc', 'pantalla.inc'])
        ->and($mission['files']['efi.inc'])->toContain('format PE64 efi')
        ->and($step->expected_output)->toBe("── Estado ──\npunto 1279 0 = FF8040h\npunto 0 1 = 000000h")
        ->and($course->nodes()->where('code', 'R05-N11')->firstOrFail()->type)->toBe(NodeType::Boss)
        ->and($course->nodes()->count())->toBe(64);
});

test('los archivos de una micro-misión de ensamblador 32/64 se leen y se revisan', function () {
    $files = "saludar.c\n```c\nint main(void) { return 0; }\n```\n\nnova.asm\n```asm\nformat ELF64\n```";

    expect(X86Project::files($files))->toBe(['saludar.c' => 'int main(void) { return 0; }', 'nova.asm' => 'format ELF64'])
        ->and(X86Project::encode(['checks' => 'RAX = 1']))->toBe('RAX = 1')
        ->and(X86Project::encode([]))->toBeNull()
        ->and(X86Project::problems(['files' => $files]))->toBe([])
        ->and(X86Project::problems(['files' => $files, 'main' => 'nova.asm']))->toHaveCount(1)
        ->and(X86Project::problems(['files' => 'sin bloque']))->toHaveCount(1)
        ->and(X86Project::problems(['main' => 'nova.c']))->toHaveCount(1)
        ->and(X86Project::state(X86Project::encode(['checks' => 'RAX = 1', 'files' => $files])))->toBe('RAX = 1');
});
