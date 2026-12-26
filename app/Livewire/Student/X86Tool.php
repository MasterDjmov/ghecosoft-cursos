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
#[Title('Practicar Ensamblador 32/64')]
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
        'arranque' => [
            'title' => 'Sin sistema: el sector de arranque',
            'about' => 'Una PC recién encendida: ni Linux ni Windows, solo la BIOS. Son 512 bytes que se cargan en 7C00h. Tocá la pantalla y escribí: cada tecla cambia el color. Mirá la pestaña Anillo 0; con la ✕ se apaga.',
            'code' => <<<'ASM'
                ; El sector de arranque: fasm2 main.asm main.img
                ; y a probarlo:  qemu-system-x86_64 -drive file=main.img,format=raw,if=floppy
                format binary
                use16                                   ; la PC arranca en modo real, de 16 bits
                org 7C00h                               ; la BIOS lo carga aca

                inicio:
                        xor     ax, ax                  ; nadie preparo los segmentos: lo hacemos nosotros
                        mov     ds, ax
                        mov     es, ax
                        mov     ss, ax
                        mov     sp, 7C00h

                        mov     ax, 3                   ; pantalla de texto, limpia
                        int     10h
                        mov     si, saludo
                        call    imprimir

                tecla:
                        xor     ah, ah                  ; esperar una tecla: queda en AL
                        int     16h
                        inc     byte [color]
                        and     byte [color], 15        ; del 0 al 15
                        mov     ah, 09h                 ; escribir la letra con su color
                        mov     bh, 0
                        mov     bl, [color]
                        mov     cx, 1
                        int     10h
                        mov     ah, 0Eh                 ; y avanzar el cursor
                        int     10h
                        jmp     tecla

                imprimir:                               ; SI = un texto terminado en 0
                        lodsb
                        test    al, al
                        jz      .fin
                        mov     ah, 0Eh
                        mov     bx, 7
                        int     10h
                        jmp     imprimir
                .fin:   ret

                saludo  db 'Aca no hay nadie: ni Linux ni Windows. Escribi:', 13, 10, 13, 10, 0
                color   db 8

                times 510-($-$$) db 0                   ; rellenar hasta 510
                dw 0AA55h                               ; la firma que busca la BIOS
                ASM,
        ],
        'uefi' => [
            'title' => 'UEFI: el programa que arranca una PC de hoy',
            'about' => 'Una PC moderna sin sistema: el firmware llama a tu programa, ya en 64 bits. Escribe con ConOut, pinta una franja en la pantalla de puntos y espera una tecla para apagar. Tocá la pantalla y una tecla. Es el archivo que va en EFI\\BOOT\\BOOTX64.EFI de un pendrive.',
            'code' => <<<'ASM'
                ; Una PC moderna, recien encendida: el firmware UEFI carga este archivo y lo llama, ya en 64 bits.
                ; fasm2 main.asm BOOTX64.EFI y, en un pendrive FAT32, en EFI\BOOT\ (ver R05-N12).
                format PE64 efi
                entry inicio

                section '.text' code executable readable
                inicio:
                        sub     rsp, 40                 ; la sombra, y la pila alineada
                        mov     rbx, rdx                ; RDX = la tabla del sistema
                        mov     r12, [rbx + 64]         ; ConOut, la pantalla de texto
                        mov     rcx, r12
                        call    qword [r12 + 48]        ; ClearScreen
                        lea     rdx, [saludo]
                        mov     rcx, r12
                        call    qword [r12 + 8]         ; OutputString

                        mov     r13, [rbx + 96]         ; BootServices
                        lea     rcx, [gop_guid]         ; la pantalla de puntos
                        xor     edx, edx
                        lea     r8, [gop]
                        call    qword [r13 + 320]       ; LocateProtocol
                        mov     rax, [gop]
                        mov     rax, [rax + 24]         ; Mode
                        mov     rdi, [rax + 24]         ; donde esta el primer punto
                        mov     rcx, [rax + 8]
                        mov     r9d, [rcx + 32]         ; cuantos puntos mide una fila
                        imul    eax, r9d, 600 * 4       ; una franja, desde la fila 600
                        add     rdi, rax
                        mov     edx, 100                ; 100 filas
                .fila:
                        mov     eax, edx
                        shl     eax, 9                  ; de naranja a amarillo
                        or      eax, 0FF4000h
                        push    rdi
                        mov     ecx, 1280
                        rep     stosd
                        pop     rdi
                        lea     rdi, [rdi + r9*4]
                        dec     edx
                        jnz     .fila

                        mov     ecx, 1
                        mov     rax, [rbx + 48]         ; ConIn, el teclado
                        lea     rdx, [rax + 16]         ; dormir hasta que haya una tecla
                        lea     r8, [cual]
                        call    qword [r13 + 96]        ; WaitForEvent
                        mov     rax, [rbx + 88]         ; RuntimeServices
                        mov     ecx, 2                  ; apagar
                        xor     edx, edx
                        xor     r8d, r8d
                        xor     r9d, r9d
                        call    qword [rax + 104]       ; ResetSystem

                section '.data' data readable writeable
                saludo   du 'Buen dia. Esta PC no tiene sistema: esta el firmware y estoy yo.', 13, 10
                         du 'Toca una tecla para apagarla.', 13, 10, 0
                gop_guid dd 09042A9DEh
                         dw 023DCh, 04A38h
                         db 096h, 0FBh, 07Ah, 0DEh, 0D0h, 080h, 051h, 06Ah
                gop      dq 0
                cual     dq 0

                section '.reloc' fixups data readable discardable
                ASM,
        ],
        'init' => [
            'title' => 'Tu propio Linux: /init, el proceso 1',
            'about' => 'El primer programa que corre un Linux recién arrancado. Escribí hola, quien o apagar en la consola. Si /init termina, el kernel entra en pánico: por eso apaga con reboot.',
            'code' => <<<'ASM'
                ; arrancar: /init
                ; El primer programa de un Linux: el kernel termino de arrancar y te llama a vos. Sos el proceso 1.
                ; Escribi hola, quien o apagar. (Para la compu arma el initramfs y lo abre en QEMU con un kernel de verdad.)
                format ELF64 executable 3
                entry inicio

                segment readable executable
                inicio:
                        lea     rsi, [bienvenida]
                        call    decir
                .otro:
                        lea     rsi, [prompt]
                        call    decir
                        xor     eax, eax                ; read: un renglon del teclado
                        xor     edi, edi
                        lea     rsi, [bufer]
                        mov     edx, 60
                        syscall
                        test    eax, eax
                        jle     apagar
                        mov     byte [bufer + rax - 1], 0       ; sin el Enter
                        mov     eax, dword [bufer]      ; las primeras cuatro letras
                        cmp     eax, 'hola'
                        je      .hola
                        cmp     eax, 'quie'
                        je      .quien
                        cmp     eax, 'apag'
                        je      apagar
                        lea     rsi, [no_se]
                        call    decir
                        jmp     .otro
                .hola:
                        lea     rsi, [t_hola]
                        call    decir
                        jmp     .otro
                .quien:
                        mov     eax, 39                 ; getpid
                        syscall
                        add     al, '0'
                        mov     [cifra], al
                        lea     rsi, [t_quien]
                        call    decir
                        jmp     .otro

                apagar:                                 ; el proceso 1 no puede terminar: apaga la PC
                        lea     rsi, [chau]
                        call    decir
                        mov     eax, 169                ; reboot
                        mov     edi, 0FEE1DEADh
                        mov     esi, 28121969h
                        mov     edx, 4321FEDCh
                        syscall

                decir:                                  ; RSI = un texto terminado en 0
                        mov     rdx, rsi
                @@:     cmp     byte [rdx], 0
                        je      @f
                        inc     rdx
                        jmp     @b
                @@:     sub     rdx, rsi
                        mov     eax, 1
                        mov     edi, 1
                        syscall
                        ret

                segment readable writeable
                bienvenida db 'El kernel termino. Ahora empiezo yo. Hay: hola, quien, apagar.', 10, 0
                prompt  db 'nova> ', 0
                t_hola  db 'Hola. No hay nadie mas en esta maquina.', 10, 0
                t_quien db 'Soy el proceso '
                cifra   db '?', 10, 0
                no_se   db 'No conozco ese pedido.', 10, 0
                chau    db 'Buenas noches.', 10, 0
                bufer   rb 64
                ASM,
        ],
        'mensajes' => [
            'title' => 'Ventana y botón (Windows)',
            'about' => 'Una ventana con su cola de mensajes: se abre acá abajo y se usa de verdad. Tocá el botón, hacé clic en el fondo y cerrala con la ✕. En Paso a paso se ve qué mensaje saca GetMessageA de la cola.',
            'code' => <<<'ASM'
                ; Una ventana de verdad, con su boton. La ventana no manda: escucha. Windows le deja los mensajes en una cola
                ; y el bucle los saca de a uno; WndProc contesta cada uno.
                format PE64 console 5.0
                entry inicio
                include 'win64a.inc'

                BOTON = 1                               ; el numero del control

                section '.text' code readable executable
                inicio:
                        sub     rsp, 8
                        invoke  GetModuleHandleA, 0
                        mov     [clase.hInstance], rax
                        invoke  RegisterClassExA, clase ; el molde: dice quien atiende los mensajes
                        invoke  CreateWindowExA, 0, nombre, titulo, WS_OVERLAPPEDWINDOW + WS_VISIBLE, \
                                100, 100, 340, 200, 0, 0, [clase.hInstance], 0
                .bucle:
                        invoke  GetMessageA, mensaje, 0, 0, 0   ; duerme hasta que llegue uno
                        test    eax, eax
                        jz      .fin                    ; 0: WM_QUIT
                        invoke  TranslateMessage, mensaje
                        invoke  DispatchMessageA, mensaje       ; se lo lleva a WndProc
                        jmp     .bucle
                .fin:
                        invoke  printf, t_fin
                        invoke  exit, 0

                proc WndProc uses rbx rsi rdi, hwnd, umsg, wparam, lparam
                        mov     [hwnd], rcx             ; los cuatro datos, a su lugar en la sombra
                        mov     [umsg], rdx
                        mov     [wparam], r8
                        mov     [lparam], r9
                        cmp     edx, WM_CREATE
                        je      .crear
                        cmp     edx, WM_COMMAND
                        je      .aviso
                        cmp     edx, WM_LBUTTONDOWN
                        je      .clic
                        cmp     edx, WM_DESTROY
                        je      .destruir
                .lo_demas:
                        invoke  DefWindowProcA, [hwnd], [umsg], [wparam], [lparam]
                        ret
                .crear:
                        invoke  CreateWindowExA, 0, t_button, t_tocar, WS_CHILD + WS_VISIBLE, \
                                100, 60, 120, 32, [hwnd], BOTON, [clase.hInstance], 0
                        xor     eax, eax
                        ret
                .aviso:
                        inc     [veces]
                        invoke  printf, f_boton, [veces]
                        xor     eax, eax
                        ret
                .clic:
                        movsx   r10d, word [lparam]     ; x: los 16 bits de abajo
                        movsx   r11d, word [lparam + 2] ; y: los 16 de arriba
                        invoke  printf, f_clic, r10, r11
                        xor     eax, eax
                        ret
                .destruir:
                        invoke  PostQuitMessage, 0      ; sin esto, el programa queda vivo y sin ventana
                        xor     eax, eax
                        ret
                endp

                section '.data' data readable writeable
                clase    WNDCLASSEX sizeof.WNDCLASSEX, 0, WndProc, 0, 0, 0, 0, 0, COLOR_BTNFACE + 1, 0, nombre, 0
                mensaje  MSG
                veces    dq 0
                nombre   db 'NovaVentana', 0
                titulo   db 'Supernova', 0
                t_button db 'BUTTON', 0
                t_tocar  db 'Encender', 0
                f_boton  db 'Encendido: %lld', 13, 10, 0
                f_clic   db 'Clic en (%d, %d)', 13, 10, 0
                t_fin    db 'La ventana se cerro.', 13, 10, 0

                section '.idata' import data readable
                library kernel32, 'KERNEL32.DLL', \
                        user32, 'USER32.DLL', \
                        msvcrt, 'MSVCRT.DLL'
                include 'api/kernel32.inc'
                include 'api/user32.inc'
                import  msvcrt, printf, 'printf', exit, 'exit'
                ASM,
        ],
        'estrellas' => [
            'title' => 'Ventana y dibujo (Linux)',
            'about' => 'La misma idea con Xlib: cada clic en la ventana dibuja una estrella. X solo manda los eventos que se le piden.',
            'code' => <<<'ASM'
                ; enlazar: gcc -no-pie %o -lX11 -o %e
                ; En Linux la ventana la dibuja otro programa, el servidor X. Este le pide una y dibuja una estrella por cada clic.
                ; En la compu hace falta: sudo apt install libx11-dev
                format ELF64

                public main
                extrn XOpenDisplay
                extrn XDefaultRootWindow
                extrn XCreateSimpleWindow
                extrn XStoreName
                extrn XSelectInput
                extrn XInternAtom
                extrn XSetWMProtocols
                extrn XMapWindow
                extrn XCreateGC
                extrn XSetForeground
                extrn XFillRectangle
                extrn XNextEvent
                extrn XCloseDisplay
                extrn printf

                ButtonPress     = 4
                ClientMessage   = 33
                ButtonPressMask = 4

                section '.text' executable
                main:
                        push    rbx                     ; RBX: la conexion con X
                        push    r12                     ; R12: la ventana
                        push    r13                     ; R13: el lapiz (GC). 3 push: alineada
                        xor     edi, edi
                        call    XOpenDisplay
                        test    rax, rax
                        jz      .salir
                        mov     rbx, rax

                        mov     rdi, rbx
                        call    XDefaultRootWindow
                        sub     rsp, 8                  ; 3 datos en la pila: 8 de relleno antes
                        push    0x101830                ; 9no: el fondo, en RRGGBB
                        push    0                       ; 8vo: el color del borde
                        push    0                       ; 7mo: el ancho del borde
                        mov     rdi, rbx
                        mov     rsi, rax
                        xor     edx, edx
                        xor     ecx, ecx
                        mov     r8d, 320
                        mov     r9d, 180
                        call    XCreateSimpleWindow
                        add     rsp, 32
                        mov     r12, rax

                        mov     rdi, rbx
                        mov     rsi, r12
                        lea     rdx, [titulo]
                        call    XStoreName
                        mov     rdi, rbx
                        mov     rsi, r12
                        mov     edx, ButtonPressMask    ; X no manda nada que no se pida
                        call    XSelectInput
                        mov     rdi, rbx
                        lea     rsi, [t_cerrar]
                        xor     edx, edx
                        call    XInternAtom
                        mov     [cerrar], rax
                        mov     rdi, rbx
                        mov     rsi, r12
                        lea     rdx, [cerrar]
                        mov     ecx, 1
                        call    XSetWMProtocols         ; que la X de la ventana avise
                        mov     rdi, rbx
                        mov     rsi, r12
                        call    XMapWindow
                        mov     rdi, rbx
                        mov     rsi, r12
                        xor     edx, edx
                        xor     ecx, ecx
                        call    XCreateGC
                        mov     r13, rax
                        mov     rdi, rbx
                        mov     rsi, r13
                        mov     edx, 0x67E8F9
                        call    XSetForeground

                .bucle:
                        mov     rdi, rbx
                        lea     rsi, [evento]
                        call    XNextEvent
                        cmp     dword [evento], ClientMessage
                        je      .terminar
                        cmp     dword [evento], ButtonPress
                        jne     .bucle
                        mov     rdi, rbx
                        mov     rsi, r12
                        mov     rdx, r13
                        mov     ecx, dword [evento + 64]        ; x del clic
                        mov     r8d, dword [evento + 68]        ; y
                        mov     r9d, 6
                        sub     rsp, 8
                        push    6                       ; 7mo dato: el alto
                        call    XFillRectangle
                        add     rsp, 16
                        inc     dword [estrellas]
                        jmp     .bucle

                .terminar:
                        mov     rdi, rbx
                        call    XCloseDisplay
                        lea     rdi, [formato]
                        mov     esi, [estrellas]
                        xor     eax, eax
                        call    printf
                .salir:
                        xor     eax, eax
                        pop     r13
                        pop     r12
                        pop     rbx
                        ret

                section '.data' writeable
                cerrar    dq 0
                evento    rb 192
                estrellas dd 0
                titulo    db 'Un cielo para Nova', 0
                t_cerrar  db 'WM_DELETE_WINDOW', 0
                formato   db 'Estrellas: %d', 10, 0

                section '.note.GNU-stack'
                ASM,
        ],        'juego' => [
            'title' => 'Un juego con SDL2',
            'about' => 'Junta las gemas: movete con las flechas del teclado (en el celular, con las de abajo de la ventana). SDL2 es la biblioteca de los juegos; el mismo código anda en la compu.',
            'code' => <<<'ASM'
                ; enlazar: gcc -no-pie %o -lSDL2 -o %e
                format ELF64

                public main
                extrn printf
                extrn sprintf
                extrn SDL_Init
                extrn SDL_CreateWindow
                extrn SDL_CreateRenderer
                extrn SDL_SetRenderDrawColor
                extrn SDL_RenderClear
                extrn SDL_RenderFillRect
                extrn SDL_RenderPresent
                extrn SDL_PollEvent
                extrn SDL_Delay
                extrn SDL_Quit
                extrn SDL_GetKeyboardState
                extrn SDL_SetWindowTitle

                SDL_INIT_VIDEO = 20h
                CENTRADA       = 2FFF0000h              ; en el medio de la pantalla
                SDL_QUIT       = 100h                   ; el evento de la X
                ANCHO = 320
                ALTO  = 240
                JUG   = 16                              ; el lado de Nova
                GEMA  = 12                              ; el lado de una gema
                PASO  = 4
                GEMAS = 3

                section '.text' executable
                main:
                        push    rbx                     ; RBX = la ventana
                        push    r12                     ; R12 = el renderer
                        push    r13                     ; R13, R14 y R15: libres para vos
                        push    r14
                        push    r15                     ; 5 push + la vuelta = 48: la pila esta alineada
                        mov     edi, SDL_INIT_VIDEO
                        call    SDL_Init
                        lea     rdi, [t_ventana]        ; titulo, x, y, ancho, alto, opciones
                        mov     esi, CENTRADA
                        mov     edx, CENTRADA
                        mov     ecx, ANCHO
                        mov     r8d, ALTO
                        xor     r9d, r9d
                        call    SDL_CreateWindow
                        mov     rbx, rax
                        mov     rdi, rbx                ; ventana, placa (-1 = la mejor), opciones
                        mov     esi, -1
                        xor     edx, edx
                        call    SDL_CreateRenderer
                        mov     r12, rax

                .bucle:
                .eventos:                               ; -- vaciar la cola de eventos --
                        lea     rdi, [evento]
                        call    SDL_PollEvent
                        test    eax, eax
                        jz      .sin_eventos            ; 0 = no queda ninguno
                        cmp     dword [evento], SDL_QUIT
                        je      .terminar               ; tocaron la X
                        jmp     .eventos
                .sin_eventos:
                        call    mover
                        call    chocar
                        call    dibujar
                        mov     edi, 16
                        call    SDL_Delay
                        cmp     dword [juntadas], GEMAS
                        jb      .bucle
                        lea     rdi, [t_ganaste]
                        xor     eax, eax
                        call    printf
                .terminar:
                        lea     rdi, [f_final]
                        mov     esi, [juntadas]
                        xor     eax, eax
                        call    printf
                        call    SDL_Quit                ; cierra la ventana y devuelve todo
                        xor     eax, eax                ; return 0
                        pop     r15
                        pop     r14
                        pop     r13
                        pop     r12
                        pop     rbx
                        ret

                ; mover: las cuatro flechas y los bordes
                mover:
                        sub     rsp, 8
                        xor     edi, edi
                        call    SDL_GetKeyboardState
                        cmp     byte [rax + 79], 0      ; derecha
                        je      .no_der
                        add     dword [nova], PASO
                .no_der:
                        cmp     byte [rax + 80], 0      ; izquierda
                        je      .no_izq
                        sub     dword [nova], PASO
                .no_izq:
                        cmp     byte [rax + 81], 0      ; abajo
                        je      .no_aba
                        add     dword [nova + 4], PASO
                .no_aba:
                        cmp     byte [rax + 82], 0      ; arriba
                        je      .no_arr
                        sub     dword [nova + 4], PASO
                .no_arr:
                        lea     rdi, [nova]
                        mov     esi, ANCHO - JUG
                        call    limitar
                        lea     rdi, [nova + 4]
                        mov     esi, ALTO - JUG
                        call    limitar
                        add     rsp, 8
                        ret

                limitar:                                ; deja [RDI] entre 0 y ESI
                        mov     eax, [rdi]
                        xor     ecx, ecx
                        test    eax, eax
                        cmovs   eax, ecx                ; menos de 0: queda en 0
                        cmp     eax, esi
                        cmovg   eax, esi                ; se paso: queda en el tope
                        mov     [rdi], eax
                        ret

                ; chocar: junta cada gema viva que Nova este tocando
                chocar:
                        push    r13                     ; un push: alineada
                        lea     r13, [gemas]            ; R13 = la gema que toca
                .gema:
                        cmp     dword [r13 + 8], 0      ; ¿esta viva?
                        je      .otra
                        mov     eax, [nova]             ; dx = centro de Nova - centro de la gema
                        sub     eax, [r13]
                        add     eax, (JUG - GEMA) / 2
                        cvtsi2ss xmm0, eax
                        mulss   xmm0, xmm0
                        mov     eax, [nova + 4]         ; dy, igual
                        sub     eax, [r13 + 4]
                        add     eax, (JUG - GEMA) / 2
                        cvtsi2ss xmm1, eax
                        mulss   xmm1, xmm1
                        addss   xmm0, xmm1              ; la distancia al cuadrado
                        comiss  xmm0, [radio2]
                        jae     .otra                   ; lejos
                        mov     dword [r13 + 8], 0      ; juntada
                        inc     dword [juntadas]
                        lea     rdi, [f_junte]
                        mov     esi, [juntadas]
                        xor     eax, eax
                        call    printf
                        lea     rdi, [texto]            ; el puntaje, al titulo
                        lea     rsi, [f_titulo]
                        mov     edx, [juntadas]
                        xor     eax, eax
                        call    sprintf
                        mov     rdi, rbx
                        lea     rsi, [texto]
                        call    SDL_SetWindowTitle
                .otra:
                        add     r13, 12
                        lea     rax, [gemas + 12 * GEMAS]
                        cmp     r13, rax                ; ¿era la ultima?
                        jb      .gema
                        pop     r13
                        ret

                ; dibujar: el fondo, las gemas vivas y Nova, en ese orden
                dibujar:
                        push    r13
                        mov     rdi, r12                ; el fondo
                        mov     esi, 18
                        mov     edx, 18
                        mov     ecx, 30
                        mov     r8d, 255
                        call    SDL_SetRenderDrawColor
                        mov     rdi, r12
                        call    SDL_RenderClear
                        mov     rdi, r12                ; las gemas
                        mov     esi, 60
                        mov     edx, 220
                        mov     ecx, 120
                        mov     r8d, 255
                        call    SDL_SetRenderDrawColor
                        lea     r13, [gemas]
                .gema:
                        cmp     dword [r13 + 8], 0
                        je      .otra
                        mov     rax, [r13]              ; x e y, los 8 bytes juntos
                        mov     [rect], rax
                        mov     rdi, r12
                        lea     rsi, [rect]
                        call    SDL_RenderFillRect
                .otra:
                        add     r13, 12
                        lea     rax, [gemas + 12 * GEMAS]
                        cmp     r13, rax
                        jb      .gema
                        mov     rdi, r12                ; Nova
                        mov     esi, 240
                        mov     edx, 220
                        mov     ecx, 40
                        mov     r8d, 255
                        call    SDL_SetRenderDrawColor
                        mov     rdi, r12
                        lea     rsi, [nova]
                        call    SDL_RenderFillRect
                        mov     rdi, r12
                        call    SDL_RenderPresent
                        pop     r13
                        ret

                section '.data' writeable
                nova        dd 20, 30, JUG, JUG
                ;                x,   y, viva
                gemas       dd 260,  40, 1
                            dd 296, 200, 1
                            dd  40, 214, 1
                rect        dq 0                        ; x e y: se copian de la gema
                            dd GEMA, GEMA               ; ancho y alto: siempre los mismos
                juntadas    dd 0
                radio2      dd 196.0                    ; 14 x 14
                evento      rb 64
                texto       rb 64
                t_ventana   db 'Junta las gemas - 0', 0
                f_titulo    db 'Junta las gemas - %d', 0
                f_junte     db 'Una gema! Van %d', 10, 0
                t_ganaste   db 'Las juntaste todas!', 10, 0
                f_final     db 'Fin del juego: %d gemas', 10, 0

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
        ])->title($saved ? $saved->title : 'Practicar Ensamblador 32/64');
    }
}
