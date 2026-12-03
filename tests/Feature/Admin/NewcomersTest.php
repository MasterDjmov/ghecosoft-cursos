<?php

use App\Livewire\Admin\Students\Index;
use App\Livewire\Admin\Students\Show;
use App\Livewire\Student\NodeView;
use App\Models\Cohort;
use App\Models\CourseInterest;
use App\Models\CourseSubscription;
use App\Models\EnrollmentRequest;
use App\Models\NodeVisit;
use App\Models\TrialVisit;
use App\Models\User;
use App\Services\StepCompleter;
use App\Services\StudentAccounts;
use App\Support\Newcomers;
use Livewire\Livewire;

beforeEach(function () {
    $this->tree = makeCourse(['title' => 'Videojuegos']);
    $this->root = $this->tree['root'];
    $this->step = $this->root->steps()->create(['code' => 'R00-N01-P1', 'title' => 'Hola', 'expected_output' => 'hola', 'position' => 1]);
    $this->root->steps()->create(['code' => 'R00-N01-P2', 'title' => 'Chau', 'expected_output' => 'chau', 'position' => 2]);
});

test('D129: la Clase 0 de prueba anota sus visitas aparte (no en las estadísticas); con abono, como siempre', function () {
    $visitor = User::factory()->create();
    $node = ['course' => $this->tree['course'], 'node' => $this->root];

    Livewire::actingAs($visitor)->test(NodeView::class, $node);
    Livewire::actingAs($visitor)->test(NodeView::class, $node);

    $visit = TrialVisit::where('user_id', $visitor->id)->sole();
    expect($visit->views)->toBe(2)
        ->and($visit->course_id)->toBe($this->tree['course']->id)
        ->and(NodeVisit::count())->toBe(0);

    $student = studentWithRootOpen($this->tree);
    Livewire::actingAs($student)->test(NodeView::class, $node);
    Livewire::actingAs(User::factory()->admin()->create())->test(NodeView::class, $node);
    expect(TrialVisit::count())->toBe(1)
        ->and(NodeVisit::where('user_id', $student->id)->count())->toBe(1);

    // Reiniciar la cuenta también las borra.
    app(StudentAccounts::class)->reset($visitor);
    expect(TrialVisit::count())->toBe(0);
});

test('D129: «Nuevos» dice qué viene probando, qué abono pidió y de qué pidió aviso', function () {
    $visitor = User::factory()->create(['name' => 'Joel', 'created_at' => now()->subHour()]);
    Livewire::actingAs($visitor)->test(NodeView::class, ['course' => $this->tree['course'], 'node' => $this->root]);
    app(StepCompleter::class)->complete($visitor, $this->step, 'hola');
    $soon = makeCourse(['title' => 'Kotlin', 'is_published' => false])['course'];
    CourseInterest::create(['user_id' => $visitor->id, 'course_id' => $soon->id]);
    EnrollmentRequest::create(['user_id' => $visitor->id, 'course_id' => $this->tree['course']->id, 'kind' => 'new', 'type' => 'contact']);
    $quiet = User::factory()->create(['name' => 'Yamila', 'created_at' => now()->subHours(3)]);

    $summary = Newcomers::summaries([$visitor->id])[$visitor->id];
    expect($summary['trying'])->toHaveCount(1)
        ->and($summary['trying'][0]['passed'])->toBe(1)
        ->and($summary['trying'][0]['total'])->toBe(2)
        ->and($summary['trying'][0]['views'])->toBe(1);

    Livewire::actingAs(User::factory()->admin()->create(['created_at' => now()->subYear()]))->test(Index::class, ['tab' => 'nuevos'])
        ->assertSeeHtml('data-test="newcomer-trying"')
        ->assertSee('Probando:')
        ->assertSee('1 de 2 micro-misiones')
        ->assertSee('Pidió abono:')
        ->assertSee('Videojuegos (pendiente)')
        ->assertSee('Pidió aviso de:')
        ->assertSee('Kotlin')
        ->assertSee('Todavía no probó ningún curso');

    // Con abono de ese curso ya no es prueba: es su curso.
    enrolledStudent($this->tree['course'], $visitor);
    expect(Newcomers::summaries([$visitor->id])[$visitor->id]['trying'])->toBe([]);
});

test('D129: en la ficha, lo que viene probando lo ve solo el administrador', function () {
    $student = enrolledStudent($this->tree['course']);
    $other = makeCourse(['title' => 'Ensamblador'])['root'];
    Livewire::actingAs($student)->test(NodeView::class, ['course' => $other->course, 'node' => $other]);
    $teacher = User::factory()->teacher()->create();
    $cohort = Cohort::create(['course_id' => $this->tree['course']->id, 'teacher_id' => $teacher->id, 'name' => 'Martes']);
    CourseSubscription::where('user_id', $student->id)->update(['cohort_id' => $cohort->id]);

    Livewire::actingAs(User::factory()->admin()->create())->test(Show::class, ['user' => $student])
        ->assertSeeHtml('data-test="student-newcomer"')
        ->assertSee('Ensamblador');
    Livewire::actingAs($teacher)->test(Show::class, ['user' => $student])
        ->assertDontSeeHtml('data-test="student-newcomer"');
});
