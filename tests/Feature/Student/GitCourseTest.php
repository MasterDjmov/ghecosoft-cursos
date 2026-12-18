<?php

use App\Enums\Language;
use App\Livewire\Student\CourseTree;
use App\Livewire\Student\NodeView;
use App\Models\Course;
use App\Services\CourseImporter;
use App\Services\NodeUnlocker;
use App\Services\StepCompleter;
use App\Services\StepHelper;
use App\Services\TreeAccess;
use App\Support\GitState;
use Livewire\Livewire;

/*
 * El curso de Git (D143, fase 1): cada micro-misión se aprueba por cómo quedó el repositorio, no por el camino. El navegador
 * manda su informe (resources/js/runners/git/state.js) con el mismo formato que arma el servidor (App\Support\GitState).
 * Las soluciones se corren con node scripts/git-micro/probar-curso.mjs cursos/git.
 */

function importGitCourse(): Course
{
    $files = collect(glob(base_path('cursos/git/*.md')))->sort()
        ->map(fn (string $file) => ['name' => basename($file), 'content' => file_get_contents($file)])
        ->values()->all();
    $report = app(CourseImporter::class)->import($files, dryRun: false);
    expect($report->errors)->toBe([]);

    return tap(Course::where('slug', 'git')->firstOrFail())->update(['is_published' => true, 'is_coming_soon' => false]);
}

test('el estado esperado de Git se parte en el último igual y avisa lo que no entiende', function () {
    expect(GitState::normalizeLine('commits  =  2'))->toBe('commits = 2')
        ->and(GitState::normalizeLine('guardado .env.ejemplo contiene «CLAVE=» = sí'))->toBe('guardado .env.ejemplo contiene «CLAVE=» = sí')
        ->and(GitState::normalizeLine('commits = muchos'))->toBeNull()
        ->and(GitState::normalizeLine('en ada/libro, historia de main contiene «Coma» = sí'))->toBe('en ada/libro, historia de main contiene «Coma» = sí')
        ->and(GitState::normalizeLine('pull request = rechazado'))->toBeNull()
        ->and(GitState::invalidLines("rama = main\nluna = llena"))->toBe(['luna = llena'])
        ->and(GitState::expected("rama = main\ncommits = 2"))->toBe("── Estado ──\nrama = main\ncommits = 2");
});

test('el navegador y el servidor entienden los mismos renglones', function () {
    // Cada clave de PHP tiene su regla en state.js, escrita igual al principio.
    $js = file_get_contents(resource_path('js/runners/git/state.js'));
    foreach (array_keys(GitState::RULES) as $rule) {
        $word = preg_split('/[\s(?]/u', $rule)[0];
        expect($js)->toContain('/^'.$word);
    }
});

test('el curso de Git se importa entero, incluido con cualquier abono', function () {
    $course = importGitCourse();

    expect($course->language)->toBe(Language::Git)
        ->and($course->included_with_any)->toBeTrue()
        ->and($course->nodes()->count())->toBe(11)
        ->and($course->nodes()->whereHas('practices')->exists())->toBeFalse();

    foreach ($course->nodes()->with('steps')->get() as $node) {
        expect($node->steps)->not->toBeEmpty();
        foreach ($node->steps as $step) {
            expect($step->expected_output)->toStartWith('── Estado ──')
                ->and(GitState::invalidLines($step->checks))->toBe([]);
        }
    }
});

test('con el abono de otro curso, abre la Clase 0, la supera y sigue con R01', function () {
    $course = importGitCourse();
    $student = enrolledStudent(makeCourse()['course']);
    $access = app(TreeAccess::class);
    $root = $course->rootNode;

    expect($access->unlockBlockers($student, $root))->toBe([]);
    app(NodeUnlocker::class)->unlock($student, $root);

    $steps = $root->steps()->orderBy('position')->get();
    expect(fn () => app(StepCompleter::class)->complete($student, $steps[0], "── Estado ──\nrepositorio = no"))->toThrow(InvalidArgumentException::class);
    foreach ($steps as $step) {
        app(StepCompleter::class)->complete($student, $step, $step->expected_output);
    }
    expect($access->isCompleted($student, $root))->toBeTrue();

    $next = $course->nodes()->where('code', 'R01-N01')->firstOrFail();
    app(NodeUnlocker::class)->unlock($student, $next);
    expect($access->isUnlocked($student, $next))->toBeTrue();
});

test('el nodo muestra la terminal, y la solución no sale del servidor', function () {
    $course = importGitCourse();
    $student = enrolledStudent(makeCourse()['course']);
    app(NodeUnlocker::class)->unlock($student, $course->rootNode);

    Livewire::actingAs($student)->test(CourseTree::class, ['course' => $course])->assertOk();
    Livewire::actingAs($student)->test(NodeView::class, ['course' => $course, 'node' => $course->rootNode])
        ->assertSee('data-test="git-board"', false)
        ->assertSee('data-test="git-goals"', false)
        ->assertDontSee('reference_solution', false);
});

test('la ayuda muestra los comandos de a uno, después de fallar', function () {
    $course = importGitCourse();
    $student = enrolledStudent(makeCourse()['course']);
    app(NodeUnlocker::class)->unlock($student, $course->rootNode);
    $steps = $course->rootNode->steps()->orderBy('position')->get();
    $help = app(StepHelper::class);

    expect($help->available($steps[0]))->toBeTrue()
        ->and($help->whereLines($steps[0]))->toBe([])
        ->and($help->revealLine($student, $steps[0], '')['wait'])->toBeTrue();

    // «Comprobar» sin haber terminado cuenta como intento.
    Livewire::actingAs($student)->test(NodeView::class, ['course' => $course, 'node' => $course->rootNode])
        ->call('failStep', $steps[0]->id, 'checks', "── Estado ──\nrepositorio = no", 'git status');
    expect($help->revealLine($student, $steps[0], 'git status')['lines'][0]['text'])
        ->toBe(explode("\n", trim($steps[0]->solution))[0]);

    // Lo que ya pasó antes de empezar (el código inicial, con «$») no esconde ningún comando de la solución.
    foreach ($course->nodes()->with('steps')->get()->flatMap->steps as $step) {
        expect(count($help->changedLines($step)))->toBe(count(array_filter(explode("\n", $step->solution), 'trim')));
    }
});

test('en Mundos, Git no tiene protagonista: la tarjeta muestra a su maestro, como en la landing', function () {
    $course = importGitCourse();

    $this->actingAs(enrolledStudent($course))->get(route('student.worlds'))->assertOk()
        ->assertSee('img/enciclopedia/colofon-medallon.webp', false)->assertSee('Colofón');
});
