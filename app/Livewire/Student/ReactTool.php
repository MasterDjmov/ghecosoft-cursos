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
 * Herramientas → El Taller de Vex (D132): React con TypeScript suelto, para practicar fuera de las micro-misiones, con
 * ejemplos (una pieza, el estado, una lista, un campo, un efecto, Zustand y las rutas). El compilador del navegador pasa
 * el JSX a JavaScript y la caja de la Feria lo dibuja (sin mismo origen ni red). El staff la usa siempre (para probar
 * antes de que exista el curso); el alumno, con el abono vigente de un curso de React. Se guarda en Mis prácticas (D124).
 */
#[Title('El Taller de Vex')]
class ReactTool extends Component
{
    use RendersToolPage, SavesPractices;

    /** Los ejemplos: título, qué muestra y el componente (App.tsx). */
    public const EXAMPLES = [
        'pieza' => [
            'title' => 'Una pieza',
            'about' => 'Un componente es una función con mayúscula que devuelve lo que se ve. Esta tiene dos piezas adentro, con props distintas.',
            'code' => <<<'TSX'
                type PiezaProps = { nombre: string; encendida: boolean };

                function Pieza({ nombre, encendida }: PiezaProps) {
                    return <li>{nombre}: {encendida ? 'encendida ✨' : 'apagada'}</li>;
                }

                export default function Vex() {
                    return (
                        <main>
                            <h1>Vex, la androide del Vidriero</h1>
                            <ul>
                                <Pieza nombre="cabeza" encendida={true} />
                                <Pieza nombre="brazos" encendida={false} />
                            </ul>
                        </main>
                    );
                }
                TSX,
        ],
        'estado' => [
            'title' => 'El estado',
            'about' => 'useState le da memoria a un componente: al cambiar el estado, la pieza se vuelve a encender sola. Mirá en el Tablero cuántas veces se dibujó.',
            'code' => <<<'TSX'
                import { useState } from 'react';

                export default function Nucleo() {
                    const [energia, setEnergia] = useState(0);

                    return (
                        <section>
                            <p>Energía del Núcleo: {energia}</p>
                            <button onClick={() => setEnergia(energia + 10)}>Cargar</button>
                            <button onClick={() => setEnergia(0)}>Apagar</button>
                        </section>
                    );
                }
                TSX,
        ],
        'lista' => [
            'title' => 'Una lista con key',
            'about' => 'Una lista se arma con map, y cada elemento lleva su key. Probá sacarle la key: React avisa (el orco).',
            'code' => <<<'TSX'
                type Cartel = { id: number; texto: string };

                const CARTELES: Cartel[] = [
                    { id: 1, texto: 'Pasarela de luz' },
                    { id: 2, texto: 'Taller del Vidriero' },
                    { id: 3, texto: 'Núcleo Prisma' },
                ];

                export default function Avenida() {
                    return (
                        <ul>
                            {CARTELES.map((cartel) => (
                                <li key={cartel.id}>{cartel.texto}</li>
                            ))}
                        </ul>
                    );
                }
                TSX,
        ],
        'campo' => [
            'title' => 'Un campo',
            'about' => 'Un campo controlado: lo que escribís va al estado, y el estado vuelve al campo.',
            'code' => <<<'TSX'
                import { useState } from 'react';

                export default function Saludo() {
                    const [nombre, setNombre] = useState('');

                    return (
                        <form onSubmit={(e) => e.preventDefault()}>
                            <label>
                                ¿Cómo te llamás? <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
                            </label>
                            <p>{nombre ? `Hola, ${nombre}. Bienvenida a Prismalia.` : 'Escribí tu nombre.'}</p>
                        </form>
                    );
                }
                TSX,
        ],
        'efecto' => [
            'title' => 'Un efecto y el Puerto',
            'about' => 'useEffect corre después de dibujar: acá le pide los puestos al Puerto de Elefa (sin internet) y muestra «Cargando…» mientras tanto.',
            'code' => <<<'TSX'
                import { useEffect, useState } from 'react';

                type Puesto = { id: number; nombre: string };

                export default function Puestos() {
                    const [puestos, setPuestos] = useState<Puesto[] | null>(null);

                    useEffect(() => {
                        fetch('/puerto/puestos')
                            .then((respuesta) => respuesta.json())
                            .then(setPuestos);
                    }, []);

                    if (!puestos) return <p>Cargando…</p>;

                    return (
                        <ul>
                            {puestos.map((p) => <li key={p.id}>{p.nombre}</li>)}
                        </ul>
                    );
                }
                TSX,
        ],
        'zustand' => [
            'title' => 'El Núcleo (Zustand)',
            'about' => 'Un store de Zustand guarda la energía de toda la ciudad en un solo lugar: dos piezas lejanas la usan sin pasarse props.',
            'code' => <<<'TSX'
                import { create } from 'zustand';

                type Nucleo = { energia: number; cargar: () => void };

                const useNucleo = create<Nucleo>()((set) => ({
                    energia: 0,
                    cargar: () => set((s) => ({ energia: s.energia + 10 })),
                }));

                function Medidor() {
                    const energia = useNucleo((s) => s.energia);
                    return <p>Energía: {energia}</p>;
                }

                function Palanca() {
                    const cargar = useNucleo((s) => s.cargar);
                    return <button onClick={cargar}>Cargar el Núcleo</button>;
                }

                export default function Prismalia() {
                    return (
                        <>
                            <Medidor />
                            <Palanca />
                        </>
                    );
                }
                TSX,
        ],
        'rutas' => [
            'title' => 'Las rutas',
            'about' => 'React Router cambia de pantalla sin recargar. La caja no tiene dirección propia: la ruta se ve en el Tablero.',
            'code' => <<<'TSX'
                import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router';

                function Barrio() {
                    const { nombre } = useParams();
                    return <h2>Barrio: {nombre}</h2>;
                }

                export default function App() {
                    return (
                        <BrowserRouter>
                            <nav>
                                <Link to="/">Inicio</Link> · <Link to="/barrio/talleres">Talleres</Link> · <Link to="/barrio/antenas">Antenas</Link>
                            </nav>
                            <Routes>
                                <Route path="/" element={<h2>Prismalia</h2>} />
                                <Route path="/barrio/:nombre" element={<Barrio />} />
                            </Routes>
                        </BrowserRouter>
                    );
                }
                TSX,
        ],
    ];

    public static function allowed(?User $user): bool
    {
        if (! $user) {
            return false;
        }
        if ($user->isStaff()) {
            return true;
        }

        return Course::where('language', Language::React)->get()->contains(fn (Course $course) => $user->can('useReactTool', $course));
    }

    public function mount(): void
    {
        abort_unless(self::allowed(auth()->user()), 403);
        $this->openSaved();
    }

    protected function savableLanguages(): array
    {
        return ['react'];
    }

    protected function savedLabel(string $language): string
    {
        return 'de React';
    }

    public function render()
    {
        $saved = $this->savedOrNull();

        return $this->toolView('livewire.student.react-tool', [
            'examples' => self::EXAMPLES,
            'saved' => $saved,
            'canConsult' => $this->canConsult($saved),
            'course' => Course::where('language', Language::React)->get()->first(fn (Course $course) => auth()->user()->can('useReactTool', $course) && $course->is_published),
        ])->title($saved ? $saved->title : 'El Taller de Vex');
    }
}
