<?php

use App\Enums\Language;
use App\Models\Branch;
use App\Models\Node;
use App\Models\NodeStep;
use App\Models\User;
use App\Support\CourseScope;
use Illuminate\Support\Collection;

/** El alcance del curso en imágenes (D136): solo el administrador, sin código ni soluciones. */
function scopeCourse(): array
{
    $data = makeCourse();
    $branch = Branch::create(['course_id' => $data['course']->id, 'code' => 'R01', 'title' => 'Fundamentos', 'kind' => 'trunk', 'position' => 1]);
    $data['topic1']->update(['branch_id' => $branch->id, 'code' => 'R01-N01']);
    foreach ([[$data['root'], 'R00-N01-P1'], [$data['topic1'], 'R01-N01-P1']] as [$node, $code]) {
        NodeStep::create([
            'node_id' => $node->id, 'code' => $code, 'position' => 1, 'title' => "Ejercicio {$code}",
            'challenge' => "Mostrá un saludo.\n\n**Para superarla:**\n- Muestra Hola.",
            'starter_code' => 'CODIGO_INICIAL_SECRETO', 'solution' => 'SOLUCION_SECRETA', 'expected_output' => 'Hola, Valle',
        ]);
    }

    return $data;
}

test('el administrador ve el alcance con temas, ejercicios y cómo quedan, sin código ni soluciones', function () {
    ['course' => $course] = scopeCourse();
    $this->actingAs(User::factory()->admin()->create());

    $this->get(route('admin.courses.scope', $course))->assertOk()
        ->assertSee('Clase 0')->assertSee('Unidad R01')->assertSee('Fundamentos')
        ->assertSee('Ejercicio R01-N01-P1')->assertSee('Mostrá un saludo.')->assertSee('Hola, Valle')
        ->assertDontSee('Para superarla')->assertDontSee('SOLUCION_SECRETA')->assertDontSee('CODIGO_INICIAL_SECRETO');
});

test('el docente y el alumno no entran al alcance', function () {
    ['course' => $course] = scopeCourse();

    foreach ([User::factory()->teacher()->create(), User::factory()->create()] as $user) {
        $this->actingAs($user)->get(route('admin.courses.scope', $course))->assertRedirect(route('home'));
    }
});

function scopeNodes(int $count): Collection
{
    return collect(range(1, $count))->map(function (int $i) {
        $node = new Node(['title' => "N{$i}"]);
        $node->id = $i;
        $node->setRelation('steps', collect([new NodeStep(['title' => "P{$i}", 'expected_output' => 'ok'])]));
        $node->setRelation('practices', collect());

        return $node;
    });
}

test('las muestras se reparten a lo largo de la unidad, y las unidades grandes llenan una segunda hoja', function () {
    $titles = fn (int $count) => CourseScope::pick(scopeNodes($count))->map(fn ($pair) => $pair[0]->title)->all();

    expect($titles(9))->toBe(['N1', 'N4', 'N6', 'N9'])
        ->and($titles(3))->toBe(['N1', 'N2', 'N3'])
        ->and($titles(12))->toHaveCount(CourseScope::FIRST_PAGE + CourseScope::NEXT_PAGE);
});

test('la consola corta las salidas largas y Ensamblador muestra su tablero', function () {
    ['course' => $course] = makeCourse();
    $long = new NodeStep(['expected_output' => implode("\n", range(1, 20))]);
    expect(CourseScope::result($course, $long, null)['lines'])->toHaveCount(CourseScope::OUTPUT_LINES);

    $course->language = Language::Asm;
    expect(CourseScope::result($course, new NodeStep(['expected_output' => " Estado \nAX = 0005h"]), null))
        ->toBe(['type' => 'board', 'registers' => [['AX', '0005h']]]);
});

test('los cursos de inglés no tienen alcance', function () {
    ['course' => $course] = makeCourse(['language' => 'english']);
    $this->actingAs(User::factory()->admin()->create());

    $this->get(route('admin.courses.scope', $course))->assertNotFound();
});

test('del estado del robot de Arcadia quedan solo los textos de la pantalla', function () {
    ['course' => $course] = makeCourse();

    expect(CourseScope::result($course, new NodeStep(['expected_output' => "── Estado ──\nbuscar #ffffff: x 10, y 40"]), null))->toBeNull()
        ->and(CourseScope::result($course, new NodeStep(['expected_output' => "── Estado ──\ntextos: GEMAS: 0\npixel 320 240: #3c146e"]), null)['lines'])
        ->toBe(['── Estado ──', 'textos: GEMAS: 0']);
});
