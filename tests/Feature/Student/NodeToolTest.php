<?php

use App\Enums\Language;
use App\Livewire\Student\NodeTool;
use App\Models\SavedPractice;
use App\Models\User;
use Livewire\Livewire;

/*
 * D142: Node y Express corren en el navegador de quien ejecuta, en la caja de JavaScript (sandbox="allow-scripts" sin
 * mismo origen ni red): el servidor no abre ningún puerto. Herramientas → La Central: el staff siempre; el alumno, con el
 * abono de un curso de Node. El comportamiento se prueba en Chrome con node scripts/node-micro/probar-caja.mjs.
 */

test('Node corre para los alumnos en el navegador, en .js', function () {
    expect(Language::Node->runsForStudents())->toBeTrue()
        ->and(Language::Node->isSelfChecked())->toBeFalse()
        ->and(Language::Node->extension())->toBe('js')
        ->and(Language::Node->label())->toBe('Node y Express');
});

test('Node usa la misma caja: no se suma ningún permiso', function () {
    $node = file_get_contents(resource_path('js/runners/node.js')).file_get_contents(resource_path('js/runners/js-sandbox/nodo.js'));

    expect($node)->toContain("import { runJavaScript } from './javascript.js'")
        ->and($node)->not->toMatch('/sandbox\s*[=:]|\.sandbox\b|[\'"]sandbox[\'"]|allow-/')
        ->and(file_get_contents(resource_path('js/runners/js-caja.js')))->toContain("setAttribute('sandbox', 'allow-scripts')")
        ->not->toContain("'allow-scripts allow-");
});

test('el staff entra a la Central aunque no haya curso de Node', function () {
    $page = $this->actingAs(User::factory()->admin()->create())->get(route('student.node-tool'))->assertOk()->assertSee('data-test="node-board"', false);

    foreach (array_keys(NodeTool::EXAMPLES) as $key) {
        $page->assertSee('data-test="node-example-'.$key.'"', false);
        expect(NodeTool::example($key))->toStartWith('===== ');
    }
});

test('un alumno sin abono de Node no entra ni la ve en el menú', function () {
    $student = User::factory()->create();
    makeCourse(['language' => 'node', 'is_published' => true]);

    $this->actingAs($student)->get(route('student.node-tool'))->assertForbidden();
    $this->actingAs($student)->get(route('student.worlds'))->assertDontSee('data-test="menu-node-tool"', false);
});

test('con el abono vigente de un curso de Node publicado, el alumno la usa', function () {
    ['course' => $course] = makeCourse(['language' => 'node', 'is_published' => true]);
    $student = enrolledStudent($course);

    $this->actingAs($student)->get(route('student.node-tool'))->assertOk();
    $this->actingAs($student)->get(route('student.worlds'))->assertSee('data-test="menu-node-tool"', false);
});

test('el abono de JavaScript no alcanza para la Central', function () {
    ['course' => $js] = makeCourse(['language' => 'javascript', 'is_published' => true]);
    makeCourse(['language' => 'node', 'is_published' => true]);

    $this->actingAs(enrolledStudent($js))->get(route('student.node-tool'))->assertForbidden();
});

test('un proyecto se guarda en Mis prácticas y se abre en la Central', function () {
    $admin = User::factory()->admin()->create();
    Livewire::actingAs($admin)->test(NodeTool::class)->call('save', "===== index.js =====\nconsole.log(1);\n", '', 'node');

    $saved = SavedPractice::sole();
    expect($saved->language)->toBe('node')
        ->and($saved->url())->toBe(route('student.node-tool', ['practica' => $saved->id]))
        ->and($saved->languageLabel())->toBe('Node y Express')
        ->and($saved->fileName())->toEndWith('.txt');
    $this->actingAs($admin)->get($saved->url())->assertOk()->assertSee($saved->title);
});
