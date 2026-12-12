<?php

use App\Enums\Language;
use App\Models\SavedPractice;
use App\Models\User;
use App\Support\JsMission;

/*
 * D132: React corre en el navegador de quien ejecuta: el compilador de TypeScript del navegador pasa el JSX a
 * JavaScript y la caja de la Feria (sandbox="allow-scripts" sin mismo origen ni red) lo dibuja, con React del paquete
 * de public/toolchains/react. Herramientas → El Taller de Vex: el staff siempre; el alumno, con el abono de un curso
 * de React. El comportamiento se prueba en Chrome con node scripts/react-micro/probar-caja.mjs.
 */

test('React corre para los alumnos en el navegador, en .tsx', function () {
    expect(Language::React->runsForStudents())->toBeTrue()
        ->and(Language::React->studentCanRun())->toBeTrue()
        ->and(Language::React->extension())->toBe('tsx')
        ->and(Language::React->label())->toBe('React');
});

test('React usa la misma caja: el paquete se le pasa como texto y no se suma ningún permiso', function () {
    $react = file_get_contents(resource_path('js/runners/react.js'));

    expect($react)->toContain("import { runJavaScript } from './javascript.js'")
        // Ni un atributo sandbox propio (las rutas a js-sandbox/ sí aparecen: son los módulos que viajan como texto).
        ->and($react)->not->toMatch('/sandbox\s*[=:]|\.sandbox\b|[\'"]sandbox[\'"]/')
        ->and($react)->not->toContain('allow-');
});

test('el staff entra al Taller de Vex aunque no haya curso de React', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('student.react-tool'))
        ->assertOk()
        ->assertSee('El Taller de Vex')
        ->assertSee('data-test="js-board"', false)
        ->assertSee('data-test="react-example-zustand"', false);
});

test('un alumno sin abono de React no entra ni lo ve en el menú', function () {
    $student = User::factory()->create();
    makeCourse(['language' => 'react', 'is_published' => true]);

    $this->actingAs($student)->get(route('student.react-tool'))->assertForbidden();
    $this->actingAs($student)->get(route('student.worlds'))->assertDontSee('data-test="menu-react-tool"', false);
});

test('con el abono vigente de un curso de React publicado, el alumno lo usa', function () {
    ['course' => $course] = makeCourse(['language' => 'react', 'is_published' => true]);
    $student = enrolledStudent($course);

    $this->actingAs($student)->get(route('student.react-tool'))->assertOk();
    $this->actingAs($student)->get(route('student.worlds'))->assertSee('data-test="menu-react-tool"', false);
});

test('el abono de un curso de JavaScript no alcanza para el Taller de Vex', function () {
    ['course' => $js] = makeCourse(['language' => 'javascript', 'is_published' => true]);
    makeCourse(['language' => 'react', 'is_published' => true]);
    $student = enrolledStudent($js);

    $this->actingAs($student)->get(route('student.react-tool'))->assertForbidden();
});

test('una práctica de React guardada se abre en el Taller de Vex', function () {
    $admin = User::factory()->admin()->create();
    $saved = SavedPractice::create(['user_id' => $admin->id, 'language' => 'react', 'title' => 'Mi pieza', 'code' => 'export default function App() { return <p>hola</p>; }']);

    expect($saved->url())->toBe(route('student.react-tool', ['practica' => $saved->id]))
        ->and($saved->languageLabel())->toBe('React')
        ->and($saved->fileName())->toBe('mi_pieza.tsx');
    $this->actingAs($admin)->get($saved->url())->assertOk()->assertSee('Mi pieza');
});

test('la consigna de React: archivos .tsx y .css, la ruta y los eventos de React Router', function () {
    $fields = [
        'files' => "Pieza.tsx\n```tsx\nexport default function Pieza() { return <p>pieza</p>; }\n```\n\nestilos.module.css\n```css\n.boton { color: red; }\n```",
        'route' => '/libros/3',
        'events' => "click a\natrás\nir /tienda",
        'state' => "h2\nruta\ndibujos Pieza",
    ];

    $mission = json_decode(JsMission::encode($fields), true);

    expect($mission['files'])->toHaveKeys(['Pieza.tsx', 'estilos.module.css'])
        ->and($mission['route'])->toBe('/libros/3')
        ->and(JsMission::problems($fields))->toBe([]);
});
