<?php

use App\Enums\Language;
use App\Models\User;

/*
 * D143: la terminal de Git corre en el navegador (resources/js/runners/git): no toca el servidor ni la red. Contra el Git de
 * verdad se compara con node scripts/git-micro/probar-motor.mjs. La usa el staff siempre; el alumno, con cualquier abono
 * cuando el curso de Git está publicado e incluido.
 */

test('un curso de Git se comprueba solo, con el árbol de siempre', function () {
    expect(Language::Git->isSelfChecked())->toBeTrue()
        ->and(Language::Git->isLibrary())->toBeFalse()
        ->and(Language::Git->label())->toBe('Git y GitHub');
});

test('el Git de mentira no ejecuta nada ajeno ni sale a la red', function () {
    foreach ([...glob(resource_path('js/runners/git/*.js')), resource_path('js/tools/git-board.js')] as $file) {
        expect(file_get_contents($file))->not->toMatch('/(?<![.\w])eval\s*\(|new Function\s*\(|(?<![.\w])fetch\s*\(|XMLHttpRequest|WebSocket|importScripts|sendBeacon|innerHTML/');
    }
});

test('el staff entra aunque no haya curso, con todos los puntos de partida', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('student.git-tool'))
        ->assertOk()
        ->assertSee('La Encuadernadora')
        ->assertSee('data-test="git-board"', false)
        ->assertSee('data-test="git-example-ramas"', false)
        ->assertSee('data-test="git-example-ada"', false);
});

test('un alumno sin abono no entra ni lo ve en el menú', function () {
    makeCourse(['language' => 'git', 'included_with_any' => true]);
    $student = User::factory()->create();

    $this->actingAs($student)->get(route('student.git-tool'))->assertForbidden();
    $this->actingAs($student)->get(route('student.worlds'))->assertDontSee('data-test="menu-git-tool"', false);
});

test('con el abono de cualquier curso, el alumno la usa; sin el curso de Git publicado, no', function () {
    ['course' => $git] = makeCourse(['language' => 'git', 'included_with_any' => true]);
    $student = enrolledStudent(makeCourse()['course']);

    $this->actingAs($student)->get(route('student.git-tool'))->assertOk();
    $this->actingAs($student)->get(route('student.worlds'))->assertSee('data-test="menu-git-tool"', false);

    $git->update(['is_published' => false]);
    $this->actingAs($student)->get(route('student.git-tool'))->assertForbidden();
});
