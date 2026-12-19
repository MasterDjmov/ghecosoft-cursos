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
 * fuera de las micro-misiones. Corre en el navegador (nuestro fasm, la CPU y un Linux o un Windows de mentira: el código
 * nunca va al servidor). El staff la usa siempre (para probar antes de que exista el curso); el alumno, con el abono vigente de un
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
        'windows' => [
            'title' => 'Windows: la consola',
            'about' => 'En Windows no hay int 0x80: se le pide a KERNEL32.DLL con invoke (GetStdHandle, WriteFile, ReadFile). Escribí tu nombre en Entrada y mirá la pestaña Sistema.',
            'code' => <<<'ASM'
                ; Windows: ensamblar en la compu con  fasm2 main.asm main.exe   y ejecutar  main.exe
                format PE console 4.0
                entry inicio
                include 'win32a.inc'

                section '.text' code readable executable
                inicio:
                        invoke  GetStdHandle, STD_OUTPUT_HANDLE ; la "manija" de la pantalla
                        mov     [pantalla], eax
                        invoke  GetStdHandle, STD_INPUT_HANDLE  ; y la del teclado
                        mov     [teclado], eax

                        invoke  WriteFile, [pantalla], pregunta, largo_pregunta, cuantos, 0
                        invoke  ReadFile, [teclado], nombre, 64, cuantos, 0
                        mov     eax, [cuantos]
                        sub     eax, 2                  ; sin el 13, 10 del Enter
                        mov     [largo_nombre], eax

                        invoke  WriteFile, [pantalla], saludo, largo_saludo, cuantos, 0
                        invoke  WriteFile, [pantalla], nombre, [largo_nombre], cuantos, 0
                        invoke  WriteFile, [pantalla], cierre, 3, cuantos, 0
                        invoke  ExitProcess, 0

                section '.data' data readable writeable
                pantalla        dd 0
                teclado         dd 0
                cuantos         dd 0
                largo_nombre    dd 0
                pregunta        db 'Como te llamas? '
                largo_pregunta  = $ - pregunta
                saludo          db 'Bienvenida a la Constelacion, '
                largo_saludo    = $ - saludo
                cierre          db '.', 13, 10
                nombre          rb 64

                section '.idata' import data readable   ; lo que le pedimos a KERNEL32.DLL
                library kernel32, 'KERNEL32.DLL'
                import  kernel32, GetStdHandle, 'GetStdHandle', \
                                  WriteFile,    'WriteFile', \
                                  ReadFile,     'ReadFile', \
                                  ExitProcess,  'ExitProcess'
                ASM,
        ],
        'ventana' => [
            'title' => 'Windows: una ventana',
            'about' => 'MessageBox (de USER32.DLL) muestra una ventana y espera: el botón que toques vuelve en EAX (IDYES = 6, IDNO = 7) y acá es el código de salida.',
            'code' => <<<'ASM'
                ; Windows con ventanas: fasm2 main.asm main.exe
                format PE GUI 4.0
                entry inicio
                include 'win32a.inc'

                section '.text' code readable executable
                inicio:
                        invoke  MessageBox, 0, pregunta, titulo, MB_YESNO + MB_ICONQUESTION
                        cmp     eax, IDYES
                        jne     .no
                        invoke  MessageBox, 0, encendido, titulo, MB_OK + MB_ICONINFORMATION
                        jmp     .fin
                .no:
                        invoke  MessageBox, 0, dormido, titulo, MB_OK + MB_ICONWARNING
                .fin:
                        invoke  ExitProcess, eax        ; IDOK = 1

                section '.data' data readable writeable
                titulo    db 'Nova', 0
                pregunta  db 'Encendemos el guantelete?', 0
                encendido db 'Las 16 luces se prenden.', 0
                dormido   db 'El guantelete sigue dormido.', 0

                section '.idata' import data readable
                library kernel32, 'KERNEL32.DLL', user32, 'USER32.DLL'
                include 'api/kernel32.inc'
                include 'api/user32.inc'
                ASM,
        ],
        'hola64' => [
            'title' => 'Hola, 64 bits',
            'about' => 'El mismo saludo en modo largo: syscall en lugar de int 0x80, otros números de servicio (write es 1; exit, 60) y otros registros. Mirá las dieciséis luces: R8 a R15 son nuevas.',
            'code' => <<<'ASM'
                ; Hola, 64 bits (Linux): ensamblar en la compu con  fasm2 main.asm main
                format ELF64 executable 3
                entry inicio

                segment readable executable
                inicio:
                        mov     eax, 1                  ; servicio 1 = write (en 32 bits era el 4)
                        mov     edi, 1                  ; 1er dato en RDI: la pantalla
                        lea     rsi, [saludo]           ; 2do dato en RSI: la direccion del texto
                        mov     edx, largo              ; 3er dato en RDX: cuantos bytes
                        syscall                         ; pisa RCX y R11

                        mov     eax, 60                 ; servicio 60 = exit (en 32 bits era el 1)
                        xor     edi, edi                ; codigo de salida: 0
                        syscall

                segment readable writeable
                saludo  db 'Supernova: mi primer programa de 64 bits', 10
                largo   = $ - saludo
                ASM,
        ],
        'windows64' => [
            'title' => 'Windows, 64 bits',
            'about' => 'La convención Microsoft x64 a mano: los datos en RCX, RDX, R8 y R9, el quinto en la pila, 32 bytes de sombra y RSP múltiplo de 16 en cada call. La pestaña Pila dice si está alineada.',
            'code' => <<<'ASM'
                ; Windows de 64 bits: fasm2 main.asm main.exe
                format PE64 console 5.0
                entry inicio
                include 'win64a.inc'

                section '.text' code readable executable
                inicio:
                        sub     rsp, 40                 ; 32 de sombra + 8 para alinear a 16

                        mov     ecx, STD_OUTPUT_HANDLE  ; 1er dato: RCX
                        call    [GetStdHandle]
                        mov     [pantalla], rax         ; una manija de 8 bytes

                        mov     rcx, [pantalla]         ; WriteFile(manija, texto, largo, cuantos, 0)
                        lea     rdx, [saludo]
                        mov     r8d, largo
                        lea     r9, [cuantos]
                        mov     qword [rsp + 32], 0     ; 5to dato: en la pila, arriba de la sombra
                        call    [WriteFile]

                        xor     ecx, ecx
                        call    [ExitProcess]

                section '.data' data readable writeable
                pantalla dq 0
                cuantos  dd 0
                saludo   db 'Supernova: hola, Windows de 64 bits', 13, 10
                largo    = $ - saludo

                section '.idata' import data readable
                library kernel32, 'KERNEL32.DLL'
                include 'api/kernel32.inc'
                ASM,
        ],
        'printf' => [
            'title' => 'Bibliotecas: printf',
            'about' => 'Un objeto que termina gcc: pide printf a la biblioteca de C con extrn. En Paso a paso se ve la primera llamada (pasa por la PLT y el cargador la busca) y la segunda, directa. Mirá la pestaña Bibliotecas.',
            'code' => <<<'ASM'
                ; enlazar: gcc -no-pie
                ; En la compu (Linux): fasm2 main.asm main.o   y   gcc -no-pie main.o -o main
                format ELF64

                public main
                extrn printf
                extrn strlen

                section '.text' executable
                main:
                        push    rbx                     ; RBX se devuelve; y la pila queda alineada a 16

                        lea     rdi, [palabra]
                        call    strlen                  ; RAX = cuantas letras
                        mov     rbx, rax

                        lea     rdi, [formato]          ; 1er dato: el formato
                        lea     rsi, [palabra]          ; 2do: %s
                        mov     rdx, rbx                ; 3ro: %ld
                        xor     eax, eax                ; ningun numero con coma
                        call    printf

                        xor     eax, eax                ; return 0
                        pop     rbx
                        ret

                section '.data' writeable
                palabra db 'Constelacion', 0
                formato db '%s tiene %ld letras', 10, 0

                section '.note.GNU-stack'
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
