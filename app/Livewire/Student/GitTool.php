<?php

namespace App\Livewire\Student;

use App\Enums\Language;
use App\Livewire\Student\Concerns\RendersToolPage;
use App\Models\Course;
use App\Models\User;
use Livewire\Attributes\Title;
use Livewire\Component;

/**
 * Herramientas → La Encuadernadora (D143): una terminal con Git para practicar fuera de las micro-misiones, con lo que
 * pasa dibujado al lado. Git, los archivos, la compu de Ada y GitHub son de mentira y viven en el navegador
 * (resources/js/runners/git). El staff la usa siempre; el alumno, con el abono que habilita el curso de Git (CoursePolicy::useGitTool).
 */
#[Title('La Encuadernadora')]
class GitTool extends Component
{
    use RendersToolPage;

    private const ADA = [['key' => 'ada', 'name' => 'Ada']];

    /** Los puntos de partida. `script`: lo que ya está hecho al abrir («$» sos vos; «ada$», Ada). */
    public const EXAMPLES = [
        'empezar' => [
            'title' => 'Desde cero',
            'about' => 'Una carpeta vacía que Git todavía no cuida. Probá: git init, nano cuento.txt, git status, git add cuento.txt y git commit -m "Empiezo el cuento".',
            'script' => <<<'GIT'
                $ mkdir libro
                $ cd libro
                GIT,
        ],
        'historia' => [
            'title' => 'Con historia',
            'about' => 'Un cuento con tres commits y un cambio sin guardar. Para mirar (git log, git diff) y volver atrás (git restore, git revert, git reset).',
            'script' => <<<'GIT'
                $ mkdir libro
                $ cd libro
                $ git init
                $ printf "Había una vez un tejón.\n" > cuento.txt
                $ git add cuento.txt
                $ git commit -m "Empiezo el cuento"
                $ printf "Encuadernaba libros.\n" >> cuento.txt
                $ git commit -am "Cuento qué hacía"
                $ printf "Nunca perdía una hoja.\n" >> cuento.txt
                $ git commit -am "Cuento su secreto"
                $ printf "Fin, o casi.\n" >> cuento.txt
                GIT,
        ],
        'ramas' => [
            'title' => 'Dos ramas que chocan',
            'about' => 'El mismo renglón cambió en main y en final-feliz. Mirá los commits, escribí git merge final-feliz y resolvé el conflicto.',
            'script' => <<<'GIT'
                $ mkdir libro
                $ cd libro
                $ git init
                $ printf "Había una vez un tejón.\nEl final todavía no está.\n" > cuento.txt
                $ git add cuento.txt
                $ git commit -m "Empiezo el cuento"
                $ git switch -c final-feliz
                $ printf "Había una vez un tejón.\nY encontró todas las hojas.\n" > cuento.txt
                $ git commit -am "Final feliz"
                $ git switch main
                $ printf "Había una vez un tejón.\nY las hojas se las llevó el viento.\n" > cuento.txt
                $ git commit -am "Final triste"
                GIT,
        ],
        'ada' => [
            'title' => 'Con Ada y GitHub',
            'about' => 'Vos y Ada tienen el mismo cuaderno. Hacé un commit y subilo con git push; con el botón, Ada sube algo suyo y tenés que traerlo con git pull. También podés sentarte en su compu.',
            'people' => self::ADA,
            'actions' => [
                'Ada agrega una hoja y la sube' => <<<'GIT'
                    ada$ git pull --no-rebase
                    ada$ echo "Una hoja más de Ada." >> ada.txt
                    ada$ git add ada.txt
                    ada$ git commit -m "Agrego una hoja"
                    ada$ git push
                    GIT,
            ],
            'script' => <<<'GIT'
                github: nuevo https://github.com/alfa/cuaderno.git
                $ git clone https://github.com/alfa/cuaderno.git
                $ cd cuaderno
                $ printf "Cuaderno de a dos\n" > LEEME.md
                $ git add LEEME.md
                $ git commit -m "Abro el cuaderno"
                $ git push
                ada$ git clone https://github.com/alfa/cuaderno.git
                ada$ cd cuaderno
                GIT,
        ],
    ];

    public static function allowed(User $user): bool
    {
        return $user->isStaff() || Course::where('language', Language::Git)->get()->contains(fn (Course $course) => $user->can('useGitTool', $course));
    }

    public function mount(): void
    {
        abort_unless(self::allowed(auth()->user()), 403);
    }

    public function render()
    {
        return $this->toolView('livewire.student.git-tool', [
            'examples' => self::EXAMPLES,
            'course' => Course::where('language', Language::Git)->where('is_published', true)->first(),
        ]);
    }
}
