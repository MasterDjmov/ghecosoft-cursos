<?php

use App\Livewire\Admin\Courses\Form;
use App\Models\Course;
use App\Models\CourseSubscription;
use App\Models\User;
use App\Models\XpTransaction;
use App\Services\EnrollmentRequester;
use App\Services\Expeditions;
use App\Services\NodeUnlocker;
use App\Services\Ranking;
use App\Services\TreeAccess;
use Illuminate\Http\UploadedFile;
use Livewire\Livewire;

/*
 * D143: un curso incluido con cualquier abono (Git) no se pide ni se paga: lo cursa quien tenga vigente el de cualquier otro.
 */

function includedCourse(array $overrides = []): array
{
    $made = makeCourse(['title' => 'Git', 'language' => 'git', 'included_with_any' => true, 'root_price' => 0, ...$overrides]);
    $made['root']->update(['price' => 0]);

    return $made;
}

test('con el abono de otro curso se abre, y vence con él', function () {
    $git = includedCourse();
    ['course' => $python] = makeCourse();
    $student = enrolledStudent($python);
    $access = app(TreeAccess::class);

    expect($access->hasActiveSubscription($student, $git['course']))->toBeTrue()
        ->and($access->paidUntil($student, $git['course'])->eq($access->paidUntil($student, $python)))->toBeTrue();
    $this->actingAs($student)->get(route('student.course', $git['course']))->assertOk()
        ->assertSee('Incluido con tu abono')->assertDontSee('data-test="request-enrollment"', false);

    app(NodeUnlocker::class)->unlock($student, $git['root']);
    expect($access->isRootOpen($student, $git['course']))->toBeTrue();

    CourseSubscription::where('user_id', $student->id)->update(['starts_at' => now()->subDays(40), 'ends_at' => now()->subDay()]);
    expect($access->hasActiveSubscription($student, $git['course']))->toBeFalse()
        ->and($access->canUnlock($student, $git['topic1']))->toBeFalse();
    $this->actingAs($student)->get(route('student.course', $git['course']))->assertOk()
        ->assertSee('alcanza con renovar el de cualquiera de tus cursos')->assertDontSee('data-test="request-enrollment"', false);
});

test('con abonos de dos cursos, dura hasta el último', function () {
    $git = includedCourse();
    $student = enrolledStudent(makeCourse()['course']);
    ['course' => $c] = makeCourse(['language' => 'c', 'subscription_days' => 90]);
    enrolledStudent($c, $student);
    $access = app(TreeAccess::class);

    expect($access->paidUntil($student, $git['course'])->eq($access->paidUntil($student, $c)))->toBeTrue();
});

test('sin ningún abono no se abre: la ficha dice cómo y no hay nada que pagar', function () {
    $git = includedCourse();
    $student = User::factory()->create();

    expect(app(TreeAccess::class)->hasActiveSubscription($student, $git['course']))->toBeFalse()
        ->and(app(TreeAccess::class)->canUnlock($student, $git['root']))->toBeFalse();
    $this->actingAs($student)->get(route('student.course', $git['course']))->assertOk()
        ->assertSee('data-test="included-with-any"', false)->assertDontSee('data-test="request-enrollment"', false);
    expect(fn () => app(EnrollmentRequester::class)->request($student, $git['course'], UploadedFile::fake()->image('pago.jpg')))
        ->toThrow(DomainException::class, 'incluido');
});

test('el abono de un curso común sigue sin alcanzar para otro, ni el de Git para los demás', function () {
    $git = includedCourse();
    ['course' => $python] = makeCourse();
    ['course' => $c] = makeCourse(['language' => 'c']);
    $access = app(TreeAccess::class);

    expect($access->hasActiveSubscription(enrolledStudent($python), $c))->toBeFalse()
        ->and($access->hasActiveSubscription(enrolledStudent($git['course']), $python))->toBeFalse();
});

test('cuenta como curso cursado recién al abrirlo: expediciones y ranking', function () {
    $git = includedCourse();
    $student = enrolledStudent(makeCourse()['course']);
    expect(app(Expeditions::class)->studies($student, $git['course']))->toBeFalse();

    app(NodeUnlocker::class)->unlock($student, $git['root']);
    XpTransaction::create(['user_id' => $student->id, 'course_id' => $git['course']->id, 'amount' => 5, 'reason' => 'manual_adjustment']);

    expect(app(Expeditions::class)->studies($student, $git['course']))->toBeTrue()
        ->and(app(Ranking::class)->forCourse($git['course'])->pluck('user_id')->all())->toContain($student->id)
        ->and(Course::studiedBy($student)->count())->toBe(2);
});

test('el administrador lo marca en los datos del curso', function () {
    ['course' => $course] = makeCourse();
    $this->actingAs(User::factory()->admin()->create());

    Livewire::test(Form::class, ['course' => $course])->set('included_with_any', true)->call('save')->assertHasNoErrors();
    expect($course->fresh()->included_with_any)->toBeTrue();
});
