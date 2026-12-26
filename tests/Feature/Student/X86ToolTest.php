<?php

use App\Enums\Language;
use App\Models\SavedPractice;
use App\Models\User;

/*
 * D139: el ensamblador x86 de 32/64 bits corre en el navegador de quien ejecuta: nuestro fasm, la CPU y un Linux o un
 * Windows de mentira (resources/js/runners/x86), sin enviar el código a ningún lado. Herramientas → La Forja: el staff siempre;
 * el alumno, con el abono de un curso de Ensamblador x86. El emulador se prueba con
 * node scripts/asm3264/probar-material.mjs (los programas del material, byte a byte contra fasm2).
 */

test('el ensamblador x86 corre en el navegador, se comprueba solo y se guarda en .asm', function () {
    expect(Language::X86->runsForStudents())->toBeTrue()
        ->and(Language::X86->isSelfChecked())->toBeTrue()
        ->and(Language::X86->isAssembler())->toBeTrue()
        ->and(Language::X86->extension())->toBe('asm')
        ->and(Language::X86->label())->toBe('Ensamblador x86 (32/64)');
});

test('el emulador no ejecuta nada ajeno: es un intérprete, sin eval ni red', function () {
    foreach (glob(resource_path('js/runners/x86/*.js')) as $file) {
        $js = file_get_contents($file);
        expect($js)->not->toMatch('/(?<![.\w])eval\s*\(|new Function\s*\(|(?<![.\w])fetch\s*\([^)]*\)\s*[^\s{]|XMLHttpRequest|WebSocket|importScripts|sendBeacon/');
    }
});

test('el staff entra a La Forja aunque no haya curso de x86, con el tablero de Nova', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('student.x86-tool'))
        ->assertOk()
        ->assertSee('La Forja')
        ->assertSee('data-test="x86-board"', false)
        ->assertSee('data-test="x86-example-pila"', false)
        ->assertSee('data-test="x86-example-windows"', false)
        ->assertSee('data-test="x86-example-ventana"', false)
        ->assertSee('data-test="x86-example-mensajes"', false)
        ->assertSee('data-test="x86-example-estrellas"', false)
        ->assertSee('data-test="x86-window"', false);
});

test('un alumno sin abono de x86 no entra ni lo ve en el menú', function () {
    $student = User::factory()->create();
    makeCourse(['language' => 'x86', 'is_published' => true]);

    $this->actingAs($student)->get(route('student.x86-tool'))->assertForbidden();
    $this->actingAs($student)->get(route('student.worlds'))->assertDontSee('data-test="menu-x86-tool"', false);
});

test('con el abono vigente de un curso de x86 publicado, el alumno lo usa', function () {
    ['course' => $course] = makeCourse(['language' => 'x86', 'is_published' => true]);
    $student = enrolledStudent($course);

    $this->actingAs($student)->get(route('student.x86-tool'))->assertOk();
    $this->actingAs($student)->get(route('student.worlds'))->assertSee('data-test="menu-x86-tool"', false);
});

test('el abono del curso del 8086 no alcanza para La Forja', function () {
    ['course' => $golem] = makeCourse(['language' => 'asm', 'is_published' => true]);
    makeCourse(['language' => 'x86', 'is_published' => true]);
    $student = enrolledStudent($golem);

    $this->actingAs($student)->get(route('student.x86-tool'))->assertForbidden();
});

test('una práctica de x86 guardada se abre en La Forja', function () {
    $admin = User::factory()->admin()->create();
    $saved = SavedPractice::create(['user_id' => $admin->id, 'language' => 'x86', 'title' => 'Mi hola', 'code' => "format ELF executable 3\nentry inicio"]);

    expect($saved->url())->toBe(route('student.x86-tool', ['practica' => $saved->id]))
        ->and($saved->languageLabel())->toBe('Ensamblador 32/64')
        ->and($saved->fileName())->toBe('mi_hola.asm');
    $this->actingAs($admin)->get($saved->url())->assertOk()->assertSee('Mi hola');
});
