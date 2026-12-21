<?php

use App\Models\NodeUnlock;
use App\Models\User;

/*
 * D147: Herramientas → Códigos HTTP y errores. Los códigos son para todos; la solapa de errores junta los «Errores
 * habituales» de los nodos que el alumno ya abrió, nunca los de un nodo cerrado.
 */

test('está en el menú de todos y pide iniciar sesión', function () {
    $student = User::factory()->create();

    $this->actingAs($student)->get(route('student.worlds'))->assertSee('data-test="menu-http"', false);
    $this->actingAs($student)->get(route('student.http'))->assertOk()
        ->assertSee('data-test="http-tool"', false)
        ->assertSee('Todavía no abriste ningún nodo con errores habituales');

    auth()->logout();
    $this->get(route('student.http'))->assertRedirect(route('login'));
});

test('en la ventana flotante va suelta', function () {
    $this->actingAs(User::factory()->create())->get(route('student.http', ['ventana' => 1]))
        ->assertOk()
        ->assertDontSee('data-test="menu-tools"', false)
        ->assertDontSee('data-test="tool-open-window"', false);
});

test('muestra los errores de los nodos abiertos y no los de los cerrados', function () {
    $course = makeCourse();
    $course['root']->update(['code' => 'R00-N01', 'common_errors' => '**Slime: comillas sin cerrar.** Error abierto de la raíz.']);
    $course['topic1']->update(['code' => 'R01-N01', 'common_errors' => '**Troll: secreto.** Error de un nodo cerrado.']);
    $student = studentWithRootOpen($course);

    $this->actingAs($student)->get(route('student.http', ['curso' => $course['course']->slug, 'solapa' => 'errores']))
        ->assertOk()
        ->assertSee('Error abierto de la raíz')
        ->assertSee('data-test="http-error-R00-N01"', false)
        ->assertDontSee('Error de un nodo cerrado')
        ->assertDontSee('R01-N01');

    // Al abrirlo, aparece.
    NodeUnlock::create(['user_id' => $student->id, 'node_id' => $course['topic1']->id, 'unlocked_at' => now()]);
    $this->actingAs($student)->get(route('student.http'))->assertSee('Error de un nodo cerrado');
});

test('sin abrir nada, la Clase 0 de prueba no muestra sus errores', function () {
    $course = makeCourse();
    $course['root']->update(['common_errors' => 'Error de la clase de prueba.']);

    $this->actingAs(User::factory()->create())->get(route('student.http'))->assertDontSee('Error de la clase de prueba');
});

test('el staff ve los errores de todos los cursos y elige cuál', function () {
    $python = makeCourse(['title' => 'Python', 'position' => 1]);
    $node = makeCourse(['title' => 'Node', 'slug' => 'node', 'language' => 'javascript', 'position' => 2]);
    $python['root']->update(['common_errors' => 'Error de Python.']);
    $node['topic1']->update(['common_errors' => 'Error de Node.']);
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('student.http'))->assertSee('Error de Python.')->assertDontSee('Error de Node.')->assertSee('data-test="http-course"', false);
    $this->actingAs($admin)->get(route('student.http', ['curso' => 'node']))->assertSee('Error de Node.')->assertDontSee('Error de Python.');
});
