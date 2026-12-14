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
 * Herramientas → La Forja (D139): el tablero de Nova suelto, ensamblador x86 con la sintaxis de fasm, para practicar
 * fuera de las micro-misiones. Corre en el navegador (nuestro fasm, la CPU y un Linux de mentira: el código nunca va al
 * servidor). El staff la usa siempre (para probar antes de que exista el curso); el alumno, con el abono vigente de un
 * curso de Ensamblador x86 (CoursePolicy::useX86Tool). Se guarda en Mis prácticas (D124).
 */
#[Title('La Forja')]
class X86Tool extends Component
{
    use RendersToolPage, SavesPractices;

    /** Los ejemplos: título, qué muestra y el programa. */
    public const EXAMPLES = [
        'hola' => [
            'title' => 'Hola, 32 bits',
            'about' => 'El primer programa: le pide al sistema que escriba (write) y que termine (exit), con int 0x80. Mirá la pestaña Sistema: cada pedido queda anotado.',
            'code' => <<<'ASM'
                ; Hola, 32 bits (Linux): ensamblar en la compu con  fasm main.asm main
                format ELF executable 3
                entry inicio

                segment readable executable
                inicio:
                        mov     eax, 4                  ; servicio 4 = write (escribir)
                        mov     ebx, 1                  ; donde: 1 = la pantalla
                        mov     ecx, saludo             ; que: la direccion del texto
                        mov     edx, largo              ; cuantos bytes
                        int     0x80                    ; llamar al sistema

                        mov     eax, 1                  ; servicio 1 = exit (terminar)
                        mov     ebx, 0                  ; codigo de salida: 0 = todo bien
                        int     0x80

                segment readable writeable
                saludo  db 'Nova: mi primer programa de 32 bits', 10
                largo   = $ - saludo
                ASM,
        ],
        'registros' => [
            'title' => 'Registros y banderas',
            'about' => 'Andá con Paso a paso: cada orden prende una luz del guantelete (el registro que cambia) y las banderas cuentan cómo salió la cuenta.',
            'code' => <<<'ASM'
                format ELF executable 3
                entry inicio

                segment readable executable
                inicio:
                        mov     eax, 0FFFFFFFFh         ; el numero mas grande de 32 bits
                        add     eax, 1                  ; da la vuelta: EAX = 0, ZF = 1 y CF = 1
                        mov     ebx, 7FFFFFFFh          ; el positivo mas grande con signo
                        inc     ebx                     ; pasa a negativo: OF = 1 y SF = 1
                        mov     ecx, 12345678h
                        mov     cl, 0                   ; solo cambia el byte de abajo (CL)
                        mov     [vida], 100
                        sub     dword [vida], 30        ; la memoria tambien cambia (pestaña Memoria)
                fin:
                        mov     eax, 1
                        xor     ebx, ebx
                        int     0x80

                segment readable writeable
                vida    dd 0
                ASM,
        ],
        'grimorio' => [
            'title' => 'El grimorio',
            'about' => 'Las rutinas del grimorio de Nova (imprimir_dec, leer_linea…) ya están en el tablero: se incluyen como en la compu. Escribí un número en Entrada; con Saltar la rutina pasás por encima de cada call.',
            'code' => <<<'ASM'
                format ELF executable 3
                entry inicio

                segment readable executable
                inicio:
                        mov     esi, pregunta
                        call    imprimir_cadena
                        mov     edi, renglon
                        mov     ecx, 32
                        call    leer_linea              ; EAX = cuantas letras escribiste
                        mov     esi, respuesta
                        call    imprimir_cadena
                        call    imprimir_dec
                        call    nueva_linea
                        mov     ebx, 0
                        call    salir

                segment readable writeable
                pregunta  db 'Escribi tu nombre: ', 0
                respuesta db 'Letras: ', 0
                renglon   rb 32

                include '../../grimorio/linux32.inc'
                ASM,
        ],
        'pila' => [
            'title' => 'La pila y proc',
            'about' => 'stdcall arma los push y el call; proc pone el marco con EBP y le da nombre a los parametros. Mirá la pestaña Pila en cada paso.',
            'code' => <<<'ASM'
                format ELF executable 3
                entry inicio
                include 'macro/proc32.inc'

                segment readable executable
                inicio:
                        stdcall sumar, 30, 12           ; push 12 / push 30 / call sumar
                        call    imprimir_dec            ; 42
                        call    nueva_linea
                        mov     ebx, 0
                        call    salir

                proc sumar a, b                         ; stdcall: termina con ret 8
                        mov     eax, [a]                ; [a] es [ebp + 8]
                        add     eax, [b]                ; [b] es [ebp + 12]
                        ret
                endp

                include '../../grimorio/linux32.inc'
                ASM,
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

        return Course::where('language', Language::X86)->get()->contains(fn (Course $course) => $user->can('useX86Tool', $course));
    }

    public function mount(): void
    {
        abort_unless(self::allowed(auth()->user()), 403);
        $this->openSaved();
    }

    protected function savableLanguages(): array
    {
        return ['x86'];
    }

    protected function savedLabel(string $language): string
    {
        return 'de la Forja';
    }

    public function render()
    {
        $saved = $this->savedOrNull();

        return $this->toolView('livewire.student.x86-tool', [
            'examples' => self::EXAMPLES,
            'saved' => $saved,
            'canConsult' => $this->canConsult($saved),
            'course' => Course::where('language', Language::X86)->get()->first(fn (Course $course) => auth()->user()->can('useX86Tool', $course) && $course->is_published),
        ])->title($saved ? $saved->title : 'La Forja');
    }
}
