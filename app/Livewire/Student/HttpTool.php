<?php

namespace App\Livewire\Student;

use App\Livewire\Student\Concerns\RendersToolPage;
use App\Support\CommonErrors;
use Illuminate\Support\Facades\Auth;
use Livewire\Attributes\Title;
use Livewire\Attributes\Url;
use Livewire\Component;

/**
 * Herramientas → Códigos HTTP y errores (D147): los códigos de respuesta (200, 404, 500…) con cuándo se usa cada uno y cómo
 * se mandan en Express y en PHP (resources/js/tools/http-data.js), y los «Errores habituales» de los nodos que ya abriste
 * (App\Support\CommonErrors). Es para todos, como la Calculadora.
 */
#[Title('Códigos HTTP y errores')]
class HttpTool extends Component
{
    use RendersToolPage;

    /** El curso de la solapa de errores (`?curso=node` desde La Central). */
    #[Url(as: 'curso')]
    public string $course = '';

    /** Qué solapa abre: `?solapa=errores` (los códigos, si no). */
    #[Url(as: 'solapa')]
    public string $tab = 'codigos';

    public function render()
    {
        $courses = CommonErrors::courses(Auth::user());
        $current = $courses->firstWhere('slug', $this->course) ?? $courses->first();
        $this->course = $current?->slug ?? '';

        return $this->toolView('livewire.student.http-tool', [
            'courses' => $courses,
            'nodeErrors' => $current ? CommonErrors::of(Auth::user(), $current) : [],
        ]);
    }
}
