<div @class(['mx-auto flex w-full max-w-5xl flex-col gap-6', 'p-4 sm:p-8' => ! $inWindow, 'p-3' => $inWindow]) x-data="{ open: 'hola' }">
    @if ($saved)
        @include('livewire.student.partials.saved-header', ['toolLabel' => 'Practicar Ensamblador 32/64'])
        <x-code-runner :code="$saved->code" :stdin="(string) $saved->stdin" language="x86" name="main" autocomplete download data-test="x86-tool" wire:key="runner-{{ $saved->id }}">
            <x-slot:actions>
                @include('livewire.student.partials.saved-actions')
            </x-slot:actions>
            @if ($canConsult)
                <x-slot:footer>
                    @include('livewire.student.partials.saved-chat')
                </x-slot:footer>
            @endif
        </x-code-runner>
    @else
        <x-tool-header title="Practicar Ensamblador 32/64 · La Forja" :in-window="$inWindow">
            Ensamblador x86 de 32 y de 64 bits con la sintaxis de fasm, para practicar lo que quieras. Corre acá mismo, en tu navegador, en un Linux o un Windows de
            mentira: el mismo programa ensambla con <code>fasm2</code> en tu compu y da los mismos bytes. Lo que escribís queda en este navegador, por si
            volvés, y no cuenta para el curso. Con <strong class="text-ink">Guardar</strong> queda en
            <a href="{{ route('student.saved-practices') }}" wire:navigate class="text-primary-bright hover:underline">Mis prácticas</a>.
        </x-tool-header>

        <nav class="flex flex-wrap gap-2" aria-label="Ejemplos">
            @foreach ($examples as $key => $example)
                <button type="button" x-on:click="open = '{{ $key }}'" data-test="x86-example-{{ $key }}"
                    class="rounded-full border px-3 py-1 text-sm transition"
                    x-bind:class="open === '{{ $key }}' ? 'border-cyan-300 bg-cyan-400/15 text-white' : 'border-outline text-ink-muted hover:text-ink'">
                    {{ $example['title'] }}
                </button>
            @endforeach
        </nav>

        @foreach ($examples as $key => $example)
            <section x-show="open === '{{ $key }}'" @if (! $loop->first) x-cloak @endif class="flex flex-col gap-3">
                <p class="text-sm text-ink-muted">{{ $example['about'] }}</p>
                <x-code-runner :code="$example['code']" language="x86" name="main" :keep="'x86-'.$key" autocomplete download data-test="x86-tool">
                    <x-slot:actions>
                        @include('livewire.student.partials.saved-actions', ['extra' => ", 'x86', null"])
                    </x-slot:actions>
                    <x-slot:footer>
                        @include('livewire.student.partials.saved-chat-hint')
                    </x-slot:footer>
                </x-code-runner>
            </section>
        @endforeach
    @endif

    <section class="panel flex flex-col gap-2 p-5 text-sm text-ink">
        <h2 class="font-display text-base font-semibold text-white">Lo que hay en la Forja</h2>
        <ul class="list-disc space-y-1 ps-5 text-ink-muted">
            <li><strong class="text-ink">fasm de 32 y 64 bits:</strong> <code>format ELF executable 3</code>, <code>format PE console</code> y <code>format PE GUI</code> (y, en 64 bits, <code>format ELF64 executable 3</code> y <code>format PE64 console</code> o <code>GUI</code>), <code>entry</code>, <code>segment</code>, <code>db dw dd dq rb dup</code>, <code>=</code> y <code>equ</code>, <code>macro</code> / <code>end macro</code>, <code>if</code>, <code>repeat</code>, y <code>proc</code>, <code>stdcall</code> y <code>ccall</code> de <code>macro/proc32.inc</code> (<code>fastcall</code> y <code>frame</code> en 64 bits, con <code>win64a.inc</code>). Los bytes son los mismos que arma fasm.</li>
            <li><strong class="text-ink">Un Linux de mentira:</strong> <code>int 0x80</code> y, en 64 bits, <code>syscall</code>, con sus números de verdad (<code>read</code>, <code>write</code>, <code>open</code>, <code>close</code>, <code>exit</code>, <code>brk</code>, <code>time</code>…), con una carpeta en memoria que trae <code>muestras/</code> (seis archivos para revisar). La pestaña <strong class="text-ink">Sistema</strong> anota cada pedido, como <code>strace</code>.</li>
            <li><strong class="text-ink">Un Windows de mentira:</strong> <code>include 'win32a.inc'</code>, <code>library</code>, <code>import</code> e <code>invoke</code> como en fasm2, con las funciones de <code>KERNEL32.DLL</code> (la consola, los archivos, <code>GetLastError</code>…) y <code>MessageBox</code> de <code>USER32.DLL</code>, que muestra la ventana y espera el botón. El .exe sale igual al de fasm2, byte a byte.</li>
            <li><strong class="text-ink">Bibliotecas:</strong> la de C en los dos sistemas (<code>printf</code>, <code>scanf</code>, <code>strlen</code>, <code>malloc</code>…). En Linux, con <code>format ELF64</code>, <code>extrn</code> y un primer renglón <code>; enlazar: gcc -no-pie</code>; en Windows, con <code>import</code> de <code>MSVCRT.DLL</code>. También a mano, con <code>dlopen</code> y <code>dlsym</code> o <code>LoadLibraryA</code> y <code>GetProcAddress</code>. La pestaña <strong class="text-ink">Bibliotecas</strong> muestra qué se cargó y dónde quedó cada función.</li>
            <li><strong class="text-ink">Los registros anchos y los números con coma (64 bits):</strong> <code>XMM</code> e <code>YMM</code> con SSE, AVX y AVX2 (<code>paddusb</code>, <code>vpaddusb</code>, <code>addss</code>…) y la pila del x87. Aparecen abajo de los registros cuando el programa los usa. <code>rdtsc</code> cuenta órdenes, no ciclos de tu CPU.</li>
            <li><strong class="text-ink">El grimorio y la plataforma del curso</strong> ya están: <code>include '../../grimorio/linux32.inc'</code> (o <code>win32.inc</code>) y <code>include '../../plataforma/linux32.inc'</code> (o <code>windows32.inc</code>). Los de 64 bits se llaman igual, con 64: <code>linux64.inc</code>, <code>win64.inc</code> y <code>windows64.inc</code>.</li>
            <li><strong class="text-ink">Las fallas son las de verdad:</strong> leer donde no hay memoria, escribir en el código o dividir por cero (y, en Windows de 64 bits, llamar con la pila desalineada) cortan el programa como en Linux (o en Windows, con su excepción), con lo que quiere decir.</li>
            <li><strong class="text-ink">Juegos con SDL2:</strong> la ventana, los rectángulos, los eventos y el teclado de SDL2, igual en los dos sistemas (<code>-lSDL2</code> en Linux, <code>SDL2.DLL</code> en Windows). En la <strong class="text-ink">Entrada</strong>, <code>mantener derecha 500</code> deja apretada una tecla. No trae sonido, imágenes ni texto (SDL_mixer, SDL_image, SDL_ttf).</li>
            <li><strong class="text-ink">Una PC sin sistema:</strong> con <code>format binary</code>, lo que armás se graba en el disco de una PC recién encendida y arranca desde su primer sector, en 16 bits. Trae la BIOS (<code>int 10h</code>, <code>13h</code>, <code>16h</code>, <code>1Ah</code>), la pantalla de texto, el teclado, el reloj y los tres modos de la CPU; la pestaña <strong class="text-ink">Anillo 0</strong> muestra <code>CR0</code>, la GDT y la IDT. En la <strong class="text-ink">Entrada</strong> va lo que hace la persona: <code>escribir nova</code>, <code>tecla Enter</code>.</li>
            <li><strong class="text-ink">Una PC moderna, con UEFI:</strong> con <code>format PE64 efi</code>, lo que armás es el <code>BOOTX64.EFI</code> que carga el firmware, ya en 64 bits. Están el texto (<code>ConOut</code>), el teclado (<code>ConIn</code>), el tiempo y los eventos, la memoria, las variables que sobreviven al reinicio y la pantalla entera, punto por punto (GOP, 1280 × 800), con los offsets de verdad.</li>
            <li><strong class="text-ink">Tu propio Linux:</strong> con el renglón <code>; arrancar: /init</code>, tu ELF64 es el primer proceso de un Linux sin nada más: PID 1, <code>mount</code>, <code>mkdir</code>, <code>uname</code>, <code>reboot</code>. Si termina sin apagar, el kernel entra en pánico.</li>
            <li><strong class="text-ink">Paso a paso</strong> muestra qué cambió con cada orden y su código máquina; <strong class="text-ink">Saltar la rutina</strong> ejecuta un <code>call</code> entero. Si el programa tiene una etiqueta <code>fin:</code>, el estado se toma ahí.</li>
        </ul>
        @if ($course && ! $inWindow)
            <p class="text-xs text-ink-muted">Las explicaciones están en el curso <a href="{{ route('student.course', $course) }}" wire:navigate class="text-primary-bright hover:underline">{{ $course->title }}</a>.</p>
        @endif
    </section>
</div>
