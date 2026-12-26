<?php

namespace App\Livewire\Student;

use App\Enums\Language;
use App\Livewire\Student\Concerns\RendersToolPage;
use App\Livewire\Student\Concerns\SavesPractices;
use App\Models\Course;
use App\Models\User;
use Livewire\Attributes\Title;
use Livewire\Component;

/**
 * Herramientas → La Central (D142): un proyecto de Node y Express que corre en el navegador de quien la usa, en la caja
 * sin mismo origen ni red (resources/js/runners/node.js). El servidor no abre ningún puerto: los pedidos se le entregan
 * adentro de la caja, y la base es un MySQL de mentira en memoria. El staff la usa siempre; el alumno, con el abono
 * vigente de un curso de Node (CoursePolicy::useNodeTool).
 */
#[Title('Practicar Node y Express')]
class NodeTool extends Component
{
    use RendersToolPage, SavesPractices;

    /** Los ejemplos: el proyecto entero de cada uno está en resources/node-caja/ejemplos. */
    public const EXAMPLES = [
        'servidor' => ['title' => 'El primer servidor', 'about' => 'Rutas con params y query. Encendelo y mandale los pedidos de la derecha.'],
        'memoria' => ['title' => 'Un CRUD en memoria', 'about' => 'Las cinco operaciones con sus códigos (200, 201, 204, 400 y 404), un Router y un middleware. Al apagarlo, se olvida de todo.'],
        'base' => ['title' => 'Con base de datos', 'about' => 'mysql2 con consultas preparadas, un JOIN y una clave foránea. Mirá las tablas y cada consulta en «La base».'],
        'login' => ['title' => 'Login con JWT y roles', 'about' => 'bcrypt, el pase (JWT) y las dos guardias: 401 y 403. Mandá «Entrar» primero.'],
        'pruebas' => ['title' => 'Pruebas automáticas', 'about' => 'node:test le hace pedidos a la API y revisa lo que contesta. Cambiá una ruta y mirá qué prueba falla.'],
    ];

    public static function example(string $key): string
    {
        return file_get_contents(resource_path("node-caja/ejemplos/{$key}.txt"));
    }

    public static function allowed(?User $user): bool
    {
        if (! $user) {
            return false;
        }

        return $user->isStaff() || Course::where('language', Language::Node)->get()->contains(fn (Course $course) => $user->can('useNodeTool', $course));
    }

    public function mount(): void
    {
        abort_unless(self::allowed(auth()->user()), 403);
        $this->openSaved();
    }

    protected function savableLanguages(): array
    {
        return ['node'];
    }

    protected function savedLabel(string $language): string
    {
        return 'de Node';
    }

    public function render()
    {
        $saved = $this->savedOrNull();

        return $this->toolView('livewire.student.node-tool', [
            'examples' => self::EXAMPLES,
            'saved' => $saved,
            'canConsult' => $this->canConsult($saved),
            'course' => Course::where('language', Language::Node)->where('is_published', true)->first(),
        ])->title($saved ? $saved->title : 'Practicar Node y Express');
    }
}
