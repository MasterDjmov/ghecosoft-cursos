<?php

use App\Enums\Language;
use App\Livewire\Student\NodeView;
use App\Models\Course;
use App\Services\CourseImporter;
use App\Services\NodeUnlocker;
use App\Services\StepCompleter;
use App\Services\StepHelper;
use App\Services\TreeAccess;
use App\Support\CodeFiles;
use App\Support\JsMission;
use Livewire\Livewire;

/*
 * El curso de Node y Express (D142, completo en texto: 41 nodos): cada micro-misión es un proyecto (el archivo que escribe el alumno, los otros y
 * los pedidos) y se aprueba por lo que sale: la consola y cada pedido con su respuesta.
 * Las soluciones se corren con node scripts/node-micro/probar-curso.mjs cursos/node.
 */

function nodeCourseFiles(): array
{
    return collect(glob(base_path('cursos/node/*.md')))->sort()
        ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
        ->values()->all();
}

function importNodeCourse(): Course
{
    $report = app(CourseImporter::class)->import(nodeCourseFiles(), dryRun: false);
    expect($report->errors)->toBe([]);

    return tap(Course::where('slug', 'node')->firstOrFail())->update(['is_published' => true, 'is_upcoming' => false]);
}

test('los archivos del proyecto aceptan json, env, http y carpetas', function () {
    $files = JsMission::files("rutas/faroles.js\n```javascript\nexport const a = 1;\n```\n\ndatos.json\n```json\n{ \"a\": 1 }\n```\n\n.env\n```\nPUERTO=4000\n```\n\npedidos.http\n```http\n### Uno\nGET /a\n```");

    expect(array_keys($files))->toBe(['rutas/faroles.js', 'datos.json', '.env', 'pedidos.http'])
        ->and($files['pedidos.http'])->toBe("### Uno\nGET /a");
});

test('el ejemplo de Node va en solapas y se enciende index.js', function () {
    $split = CodeFiles::split("`datos.js`\n\n```javascript\nexport const a = 1;\n```\n\n`index.js`\n\n```javascript\nimport { a } from './datos.js';\n```\n\n`pedidos.http`\n\n```http\nGET /\n```", 'node', 'index', 'js');

    expect(array_column($split['files'], 'name'))->toBe(['datos.js', 'index.js', 'pedidos.http'])
        ->and($split['run'])->toBe(1)
        ->and(CodeFiles::split("```javascript\nconsole.log(1);\n```", 'node', 'index', 'js')['files'][0]['name'])->toBe('index.js');
});

test('el curso se importa entero: cada micro-misión con su salida, su solución y sus pasos', function () {
    $course = importNodeCourse();

    expect($course->language)->toBe(Language::Node)
        ->and($course->steps_complete_nodes)->toBeTrue()
        ->and($course->nodes()->count())->toBe(41);

    foreach ($course->nodes()->with('steps')->get() as $node) {
        expect($node->steps)->not->toBeEmpty();
        // El ejemplo corre como un proyecto: cada archivo con su nombre, y la salida sin texto pegado atrás.
        if ($node->example_code) {
            expect(implode(' ', array_column(CodeFiles::split($node->example_code, 'node', 'index', 'js')['files'], 'name')))->not->toContain('(2)')->not->toContain('terminal');
            expect($node->expected_output)->not->toContain('**');
        }
        foreach ($node->steps as $step) {
            // El código es ```javascript, pero corre en Node (no en la Feria).
            expect($step->language)->toBeNull()
                ->and($step->expected_output)->not->toBeEmpty()
                ->and($step->solution)->not->toBeEmpty()
                ->and($step->guide)->not->toBeEmpty();
        }
    }

    $mission = json_decode($course->nodes()->where('code', 'R01-N01')->first()->steps()->where('code', 'R01-N01-P1')->first()->checks, true);
    expect($mission['main'])->toBe('pedidos.http')->and($mission['files'])->toHaveKey('index.js');
    $mission = json_decode($course->nodes()->where('code', 'R01-N02')->first()->steps()->where('code', 'R01-N02-P5')->first()->checks, true);
    expect($mission['requests'])->toContain('### Por las dudas, otra vez')->and($mission['files'])->toHaveKey('leer.js');
    // La base (R03): la conexión, el .env y las tablas viajan con la micro-misión.
    $mission = json_decode($course->nodes()->where('code', 'R03-N01')->first()->steps()->where('code', 'R03-N01-P1')->first()->checks, true);
    expect(array_keys($mission['files']))->toBe(['db.js', '.env', 'base.sql']);
});

test('si se escribe otro archivo, hace falta el index.js que se enciende', function () {
    $files = nodeCourseFiles();
    $files[0]['content'] = str_replace("#### Archivo\npackage.json\n\n#### Archivos\nindex.js\n", "#### Archivo\npackage.json\n\n#### Archivos\notro.js\n", $files[0]['content']);
    $report = app(CourseImporter::class)->import($files, dryRun: true);

    expect(implode("\n", $report->errors))->toContain('falta «index.js»');
});

test('las monedas de cada nodo alcanzan para abrir el siguiente', function () {
    $course = importNodeCourse();
    $nodes = $course->nodes()->with('steps')->get()->keyBy('code');

    foreach ($nodes as $node) {
        $next = $nodes->first(fn ($other) => $other->parent_id === $node->id);
        if ($next) {
            expect((int) $node->steps->sum('coin_reward'))->toBeGreaterThanOrEqual($next->price);
        }
    }
});

test('un alumno con abono abre la Clase 0, la supera y sigue con R01; la solución no sale del servidor', function () {
    $course = importNodeCourse();
    $student = enrolledStudent($course);
    $access = app(TreeAccess::class);
    $root = $course->rootNode;
    if (! $access->isUnlocked($student, $root)) {
        app(NodeUnlocker::class)->unlock($student, $root);
    }

    $steps = $root->steps()->orderBy('position')->get();
    Livewire::actingAs($student)->test(NodeView::class, ['course' => $course, 'node' => $root])
        ->assertSee('data-test="js-board"', false)
        ->assertSee('index.js')
        ->assertDontSee("console.log('La Central está encendida')", false);
    expect(app(StepHelper::class)->available($steps[0]))->toBeTrue()
        ->and(fn () => app(StepCompleter::class)->complete($student, $steps[0], 'otra cosa'))->toThrow(InvalidArgumentException::class);

    foreach ($steps as $step) {
        app(StepCompleter::class)->complete($student, $step, $step->expected_output);
    }
    expect($access->isCompleted($student, $root))->toBeTrue();

    $next = $course->nodes()->where('code', 'R01-N01')->firstOrFail();
    app(NodeUnlocker::class)->unlock($student, $next);
    expect($access->isUnlocked($student, $next))->toBeTrue();
});

test('el curso se sube activo, publicado y destacado (activado el 2026-12-18)', function () {
    app(CourseImporter::class)->import(nodeCourseFiles(), dryRun: false);
    $course = Course::where('slug', 'node')->firstOrFail();

    expect($course->is_upcoming)->toBeFalse()->and($course->is_published)->toBeTrue()->and($course->is_featured)->toBeTrue();
});
