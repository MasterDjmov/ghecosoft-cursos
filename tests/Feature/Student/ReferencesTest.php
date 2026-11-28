<?php

use App\Livewire\Student\References;
use App\Models\Node;
use App\Models\User;
use App\Services\CourseImporter;

// D127: las referencias de cada nodo aparecen en *Referencias* cuando el alumno termina el nodo, como el grimorio.

test('el alumno ve solo las referencias de los nodos que terminó; las otras se cuentan sin mostrarse', function () {
    $course = makeCourse();
    $course['root']->update(['references' => '- [Lista de interrupciones](https://ejemplo.org/int): para consultar.']);
    $course['topic1']->update(['references' => 'Texto secreto del tema 1']);
    $student = studentWithRootOpen($course);
    approveRequiredPractices($student, $course['root']);

    $this->actingAs($student)->get(route('student.references'))
        ->assertOk()
        ->assertSee('Lista de interrupciones')
        ->assertSee('target="_blank"', false)
        ->assertSee('1 de 2', false)
        ->assertDontSee('Texto secreto del tema 1')
        ->assertDontSee('Tema 1');
});

test('sin ningún nodo terminado, la pantalla lo explica', function () {
    $course = makeCourse();
    $course['root']->update(['references' => 'Algo para leer']);
    $student = studentWithRootOpen($course);

    $this->actingAs($student)->get(route('student.references'))
        ->assertOk()
        ->assertSee('data-test="references-empty"', false)
        ->assertDontSee('Algo para leer');
});

test('el staff ve todas las referencias, para revisarlas', function () {
    $course = makeCourse();
    $course['topic2']->update(['references' => 'Para el docente también']);

    $this->actingAs(User::factory()->admin()->create())->get(route('student.references'))
        ->assertOk()->assertSee('Para el docente también');
});

test('los links peligrosos no pasan y los de afuera abren en otra pestaña', function () {
    $html = References::html("- [malo](javascript:alert(1))\n- [bueno](https://ejemplo.org)\n<script>x</script>");

    expect($html)->not->toContain('javascript:')
        ->and($html)->not->toContain('<script>')
        ->and($html)->toContain('<a target="_blank" rel="noopener noreferrer" href="https://ejemplo.org"');
});

test('el importador guarda la sección «Referencias» del nodo', function () {
    $md = preg_replace('/^### Misión /m', "### Referencias\n\n- [Docs](https://ejemplo.org): para saber más.\n\n### Misión ",
        file_get_contents(base_path('tests/Fixtures/curso-ejemplo.md')), 1, $count);
    expect($count)->toBe(1);

    $report = app(CourseImporter::class)->import([['name' => 'curso.md', 'content' => $md]], dryRun: false);

    expect($report->errors)->toBe([])
        ->and(Node::whereNotNull('references')->first()?->references)->toContain('[Docs](https://ejemplo.org)');
});

test('el menú del alumno lleva a Referencias', function () {
    $course = makeCourse();
    $student = studentWithRootOpen($course);

    $this->actingAs($student)->get(route('student.references'))->assertOk()->assertSee('data-test="menu-references"', false);
});
