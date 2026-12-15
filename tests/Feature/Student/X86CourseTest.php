<?php

use App\Enums\Language;
use App\Models\Course;
use App\Services\CourseImporter;
use App\Support\AsmState;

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
        ->and(AsmState::normalizeLine('word [vida] = 250', true))->toBe('word [vida] = 00FAh')
        ->and(AsmState::normalizeLine("byte [letra] = 'A'", true))->toBe('byte [letra] = 41h')
        ->and(AsmState::normalizeLine('dword [precios + 8] = 40', true))->toBe('dword [precios + 8] = 00000028h')
        ->and(AsmState::normalizeLine('código = 7', true))->toBe('código = 7')
        ->and(AsmState::normalizeLine('puerto 1 = 2', true))->toBeNull()
        ->and(AsmState::expected("hola\n", 'código = 3', true))->toBe("hola\n── Estado ──\ncódigo = 3")
        ->and(AsmState::invalidLines("EAX = 1\nRAX = 2", true))->toBe(['RAX = 2']);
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
});
