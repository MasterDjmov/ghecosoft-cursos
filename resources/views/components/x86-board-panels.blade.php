{{-- Los paneles del tablero de Nova (D139): qué hizo la última orden, registros y banderas, consola, memoria, pila,
     la bitácora del sistema y el camino. Se usan dos veces: en el tablero y en la ventana flotante (cada una con su pestaña). --}}
@props(['dock' => false])
@php
    $p = $dock ? 'asmDockPanel' : 'asmPanel';
    $t = $dock ? 'dock-' : '';
@endphp
{{-- Qué hizo la última orden, en criollo --}}
<div x-show="asm?.explain && {{ $p }} !== 'input'" x-cloak class="mb-3 rounded-md border border-cyan-400/40 bg-cyan-400/5 px-3 py-2 text-xs" data-test="{{ $t }}x86-explain">
    <div class="mb-1 flex flex-wrap items-start gap-2">
        <p class="text-ink-muted">La última orden: <code class="font-mono text-cyan-300" x-text="asm?.explain?.text"></code>
            <span x-show="asm?.explain?.library" class="text-ink-muted" x-text="` (adentro de ${asm?.explain?.library})`"></span></p>
        <button type="button" x-on:click="asmTech = ! asmTech" class="ms-auto shrink-0 cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-semibold transition"
            x-bind:class="asmTech ? 'border-secondary/50 bg-secondary/20 text-secondary-bright' : 'border-cyan-400/70 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20'" data-test="{{ $t }}x86-tech-toggle">
            <span x-text="asmTech ? 'Ocultar el código máquina' : 'Código máquina'">Código máquina</span>
        </button>
    </div>
    <p class="mb-1 flex items-start gap-1.5 text-ink" x-show="asm?.explain?.flow">
        <span class="font-mono" x-bind:class="asm?.explain?.flow?.jumped ? 'text-secondary-bright' : 'text-ink-muted'" x-text="asm?.explain?.flow?.jumped ? '↪' : '↓'"></span>
        <span x-text="asm?.explain?.flow?.text"></span>
    </p>
    <ul class="flex flex-col gap-0.5 font-mono text-[11px] text-ink">
        <template x-for="r in asm?.explain?.regs ?? []" :key="r.name">
            <li><span class="text-cyan-300" x-text="r.name"></span>: <span x-text="r.from"></span>h → <span class="font-semibold" x-text="r.to"></span>h</li>
        </template>
        <template x-for="v in asm?.explain?.vectors ?? []" :key="v.name">
            <li><span class="text-cyan-300" x-text="v.name"></span>: <span class="font-semibold break-words" x-text="v.text"></span></li>
        </template>
        <template x-for="c in asm?.explain?.writes ?? []" :key="'w' + c.address">
            <li class="text-yellow-300">escribió en <span x-text="c.name ?? c.address + 'h'"></span>: <span x-text="c.from"></span>h → <span class="font-semibold" x-text="c.value"></span>h</li>
        </template>
        <template x-for="(c, i) in asm?.explain?.calls ?? []" :key="'c' + i">
            <li class="text-success">le pidió al sistema: <span x-text="c"></span></li>
        </template>
        <li x-show="asm?.explain?.printed" class="text-success">escribió en la consola</li>
        <li x-show="asm?.explain?.flags?.length" class="text-ink-muted" x-text="'banderas: ' + (asm?.explain?.flags ?? []).join(' · ')"></li>
        <li x-show="asm?.explain && ! asm.explain.flow && ! asm.explain.regs.length && ! (asm.explain.vectors ?? []).length && ! asm.explain.writes.length && ! asm.explain.calls.length && ! asm.explain.printed && ! asm.explain.flags.length" class="text-ink-muted">no cambió nada a la vista (solo avanzó <span x-text="asm?.bits === 64 ? 'RIP' : 'EIP'"></span>)</li>
    </ul>
    <p x-show="asmTech && asm?.explain?.bytes" x-cloak class="mt-2 border-t border-cyan-400/20 pt-2 font-mono text-[11px] text-ink" data-test="{{ $t }}x86-bytes">
        en <span x-text="asm?.explain?.address"></span>h, el código máquina: <span class="rounded bg-surface-high px-1 text-yellow-300" x-text="asm?.explain?.bytes"></span>
        <span class="font-sans text-ink-muted">· los mismos bytes que arma fasm; los números van al final, con el byte bajo primero (little endian)</span>
    </p>
</div>

{{-- Registros (las luces del guantelete) y banderas --}}
<div x-show="asm && {{ $p }} === 'registers'" x-cloak class="flex flex-col gap-3" data-test="{{ $t }}x86-registers">
    <p x-show="asm?.where" class="font-mono text-[11px] text-ink-muted">ahora adentro de <span class="text-secondary-bright" x-text="asm?.where"></span></p>
    <div class="grid grid-cols-1 gap-1.5 @md:grid-cols-2" x-bind:class="asm?.bits !== 64 && '@3xl:grid-cols-3'">
        <template x-for="r in asm?.registers ?? []" :key="r.name">
            <button type="button" x-on:click="asmReg = asmReg === r.name ? null : r.name" title="Tocá para verlo en decimal y en binario"
                class="flex items-center justify-between gap-2 rounded-md px-2 py-1 text-start font-mono text-xs transition-colors duration-300"
                x-bind:class="[r.changed ? 'bg-cyan-300 text-black' : 'bg-surface-high text-ink', asmReg === r.name ? 'ring-2 ring-secondary-bright' : '']">
                <span class="opacity-70" x-text="r.name"></span>
                <span class="truncate text-[10px] opacity-60" x-text="r.parts"></span>
                <span class="font-semibold" x-text="r.value"></span>
            </button>
        </template>
    </div>
    <template x-for="r in (asm?.registers ?? []).filter((r) => r.name === asmReg)" :key="r.name">
        <div class="rounded-md border border-secondary/40 bg-secondary/5 px-3 py-2 font-mono text-xs text-ink">
            <p><span class="text-secondary-bright" x-text="r.name"></span> = <span x-text="r.value"></span>h = <span x-text="r.dec"></span> en decimal<span x-show="r.signed" x-text="` (con signo: ${r.signed})`"></span></p>
            <p class="mt-1 break-all">binario: <span x-text="r.bin"></span></p>
            <p class="mt-0.5 text-[11px] text-ink-muted" x-text="r.more ?? r.parts"></p>
        </div>
    </template>
    {{-- Los registros anchos (D139, fase 7): cada casillero, como lo usó el programa --}}
    <div x-show="(asm?.vectors ?? []).length" class="flex flex-col gap-1.5" data-test="{{ $t }}x86-vectors">
        <p class="text-[11px] text-ink-muted">Los registros anchos que usó el programa. El primer casillero es el de más abajo: el que está primero en la memoria.</p>
        <template x-for="v in asm?.vectors ?? []" :key="v.n">
            <button type="button" x-on:click="asmReg = asmReg === v.name ? null : v.name" title="Tocá para ver sus bytes"
                class="rounded-md bg-surface-high px-2 py-1 text-start font-mono text-xs text-ink" x-bind:class="asmReg === v.name && 'ring-2 ring-secondary-bright'">
                <span class="flex justify-between gap-2"><span class="opacity-70" x-text="v.name"></span><span class="font-sans text-[10px] text-ink-muted" x-text="v.label"></span></span>
                <span class="mt-1 grid gap-0.5 text-center" x-bind:style="`grid-template-columns: repeat(${v.columns}, minmax(0, 1fr))`">
                    <template x-for="(c, i) in v.cells" :key="i">
                        <span class="rounded-sm px-0.5 transition-colors duration-300" x-bind:class="[c.changed ? 'bg-cyan-300 text-black' : 'bg-surface text-ink', v.columns > 8 ? 'text-[10px]' : '']" x-bind:title="`casillero ${i}`" x-text="c.v"></span>
                    </template>
                </span>
                <span x-show="asmReg === v.name" class="mt-1 block text-[10px] break-all text-ink-muted" x-text="'en hexadecimal: ' + v.hex"></span>
            </button>
        </template>
    </div>
    <div x-show="asm?.x87" class="rounded-md bg-surface-high px-2 py-1.5 font-mono text-xs text-ink" data-test="{{ $t }}x86-x87">
        <p class="mb-1 font-sans text-[11px] text-ink-muted">La pila del x87 (arriba, el tope: ST0)</p>
        <template x-for="s in asm?.x87?.items ?? []" :key="s.name">
            <p class="flex justify-between gap-2 rounded-sm px-1" x-bind:class="asm?.x87?.changed && s.name === 'ST0' && 'bg-cyan-300 text-black'"><span x-text="s.name"></span><span x-text="s.value"></span></p>
        </template>
        <p x-show="! (asm?.x87?.items ?? []).length" class="font-sans text-ink-muted">vacía</p>
    </div>
    <div class="flex flex-wrap gap-1.5">
        <template x-for="f in asm?.flags ?? []" :key="f.name">
            <button type="button" x-on:click="asmFlag = asmFlag === f.name ? null : f.name"
                class="rounded-md px-2 py-1 font-mono text-xs transition-colors duration-300"
                x-bind:class="[f.changed ? 'bg-yellow-400 text-black' : (f.value ? 'bg-primary/25 text-primary-bright' : 'bg-surface-high text-ink-muted'), asmFlag === f.name ? 'ring-2 ring-secondary-bright' : '']">
                <span x-text="f.name"></span> <span class="font-semibold" x-text="f.value"></span>
            </button>
        </template>
        <span class="self-center font-mono text-[11px] text-ink-muted" x-text="`${asm?.bits === 64 ? 'RFLAGS' : 'EFLAGS'} = ${asm?.eflags}h`"></span>
    </div>
    <template x-for="f in (asm?.flags ?? []).filter((f) => f.name === asmFlag)" :key="f.name">
        <p class="text-xs text-ink"><span class="font-mono text-secondary-bright" x-text="f.name"></span>: <span x-text="f.info"></span></p>
    </template>
</div>

{{-- La consola (stdout y stderr, con sus colores) --}}
<div x-show="asm && {{ $p }} === 'screen'" x-cloak data-test="{{ $t }}x86-console">
    <pre class="min-h-16 overflow-x-auto rounded-md bg-black p-3 font-mono text-sm leading-snug whitespace-pre-wrap text-slate-200" x-html="asm?.consoleHtml || ''"></pre>
    <p class="mt-1 text-xs text-ink-muted" x-show="asm && ! asm.consoleHtml">Todavía no mostró nada.</p>
</div>

{{-- La memoria: los segmentos de datos, con los nombres de las variables --}}
<div x-show="asm && {{ $p }} === 'memory'" x-cloak class="flex flex-col gap-3" data-test="{{ $t }}x86-memory">
    <template x-for="seg in asm?.memory ?? []" :key="seg.name">
        <div class="flex flex-col gap-2">
            <p class="text-xs text-ink-muted" x-text="seg.name"></p>
            <div class="flex flex-wrap gap-1.5" x-show="seg.vars.length">
                <template x-for="v in seg.vars" :key="v.name">
                    <span class="rounded bg-surface-high px-1.5 py-0.5 font-mono text-[11px] text-ink"><span class="text-secondary-bright" x-text="v.name"></span> <span class="text-ink-muted" x-text="`(${v.addr}h, ${({ 1: 'byte', 2: 'word', 4: 'dword', 8: 'qword' })[v.size] || v.size + ' bytes'})`"></span> = <span x-text="v.value"></span></span>
                </template>
            </div>
            <div class="overflow-x-auto font-mono text-[11px] leading-5">
                <template x-for="row in seg.lines" :key="row.addr">
                    <div class="flex gap-2 whitespace-nowrap">
                        <span class="text-ink-muted" x-text="row.addr"></span>
                        <span class="flex gap-1">
                            <template x-for="(c, i) in row.cells" :key="i">
                                <span x-bind:class="c.changed ? 'rounded bg-yellow-400 text-black' : (c.start ? 'text-secondary-bright' : 'text-ink')" x-bind:title="c.start" x-text="c.v"></span>
                            </template>
                        </span>
                        <span class="text-ink-muted" x-text="row.ascii"></span>
                    </div>
                </template>
            </div>
        </div>
    </template>
    <p class="text-xs text-ink-muted" x-show="asm && ! (asm.memory ?? []).length"><span x-text="asm?.os === 'windows' ? 'El programa no tiene sección de datos (section \'.data\' data readable writeable).' : 'El programa no tiene segmento de datos (segment readable writeable).'"></span></p>
</div>

{{-- La pila --}}
<div x-show="asm && {{ $p }} === 'stack'" x-cloak class="font-mono text-xs" data-test="{{ $t }}x86-stack">
    <p class="mb-2 font-sans text-xs text-ink-muted">Arriba de todo, lo último que se apiló (donde apunta <span x-text="asm?.bits === 64 ? 'RSP' : 'ESP'"></span>). La pila crece hacia las direcciones bajas<span x-show="asm?.bits === 64">, de a 8 bytes</span><span x-show="asm?.bits === 16">, de a 2 bytes en modo real</span>.</p>
    <p class="mb-2 font-sans text-xs" x-show="asm?.bits === 64 && ! asm?.pc" x-bind:class="asm?.aligned ? 'text-success' : 'text-warning'" data-test="{{ $t }}x86-aligned"
        x-text="asm?.aligned ? 'RSP es múltiplo de 16: la pila está alineada para un call.' : 'RSP no es múltiplo de 16 (le sobran 8): así es normal al entrar a una función; antes de un call hay que alinearla.'"></p>
    <template x-for="s in asm?.stack ?? []" :key="s.addr">
        <div class="flex items-center gap-3 rounded px-2 py-0.5" x-bind:class="s.esp ? 'bg-primary/15' : ''">
            <span class="min-w-20 text-ink-muted" x-text="s.addr"></span>
            <span class="text-ink" x-text="s.value"></span>
            <span class="text-[11px] text-primary-bright" x-show="s.esp" x-text="asm?.bits === 64 ? '← RSP' : asm?.bits === 16 ? '← SS:SP' : '← ESP'"></span>
            <span class="text-[11px] text-secondary-bright" x-show="s.ebp" x-text="asm?.bits === 64 ? '← RBP' : asm?.bits === 16 ? '← SS:BP' : '← EBP'"></span>
            <span class="text-[11px] text-ink-muted" x-show="s.note" x-text="s.note"></span>
        </div>
    </template>
</div>

{{-- La bitácora del sistema: cada pedido que cruzó al anillo 0, como lo muestra strace --}}
<div x-show="asm && {{ $p }} === 'system'" x-cloak data-test="{{ $t }}x86-system" x-effect="if ({{ $p }} === 'system') asmLogSeen()">
    <p class="mb-2 text-xs text-ink-muted" x-show="asm?.os === 'linux'">Cada vez que el programa le pide algo al sistema (<span x-text="asm?.bits === 64 ? 'syscall' : 'int 0x80'"></span>)<span x-show="asm?.libraries"> o a una biblioteca</span>, queda anotado acá: qué pidió y qué le contestó. Es lo que muestra <code>strace</code> en Linux<span x-show="asm?.libraries"> (y <code>ltrace</code>, con las bibliotecas)</span>.</p>
    <p class="mb-2 text-xs text-ink-muted" x-show="asm?.os === 'windows'" x-cloak>Cada vez que el programa le pide algo a Windows (una función de KERNEL32.DLL o USER32.DLL, con invoke), queda anotado acá: qué pidió y qué le contestó. Con FALSE, el número del error es el que da GetLastError.</p>
    <p class="mb-2 text-xs text-ink-muted" x-show="asm?.os === 'pc'" x-cloak>Acá no hay sistema: esto es lo que el programa le pide a la BIOS (con int) y lo que cambia en la PC misma (el modo de la CPU, las tablas, los puertos).</p>
    <ol class="flex flex-col gap-0.5 font-mono text-[11px]">
        <template x-for="(l, i) in asm?.log ?? []" :key="i">
            <li x-bind:class="l.fresh ? 'text-success' : 'text-ink'" x-text="l.text"></li>
        </template>
    </ol>
    <p class="text-xs text-ink-muted" x-show="asm && ! (asm.log ?? []).length">Todavía no le pidió nada al sistema.</p>
</div>

{{-- Las bibliotecas (D139, fase 6): quién está cargado y dónde, y los casilleros por donde el programa llega a cada función --}}
<div x-show="asm?.libraries && {{ $p }} === 'libraries'" x-cloak class="flex flex-col gap-3" data-test="{{ $t }}x86-libraries">
    <div>
        <p class="mb-1 text-xs text-ink-muted">Lo que está en la memoria: el programa y sus bibliotecas, cada una en su dirección.</p>
        <ul class="flex flex-col gap-0.5 font-mono text-[11px]">
            <template x-for="m in asm?.libraries?.modules ?? []" :key="m.name">
                <li class="flex gap-3"><span class="min-w-28 text-ink-muted" x-text="m.at"></span><span class="text-ink" x-text="m.name"></span><span class="font-sans text-ink-muted" x-text="m.kind"></span></li>
            </template>
        </ul>
    </div>
    <div x-show="(asm?.libraries?.slots ?? []).length">
        <p class="mb-1 text-xs text-ink-muted" x-show="asm?.libraries?.table === 'GOT'">La GOT: un casillero por función de afuera. La primera vez que se llama, ld-linux busca el nombre y anota acá la dirección; después se salta derecho.</p>
        <p class="mb-1 text-xs text-ink-muted" x-show="asm?.libraries?.table === 'IAT'">La IAT (tabla de importaciones): un casillero por función de afuera. Windows los completa todos antes de que arranque el programa.</p>
        <ul class="flex flex-col gap-0.5 font-mono text-[11px]">
            <template x-for="s in asm?.libraries?.slots ?? []" :key="s.addr">
                <li class="flex flex-wrap gap-x-3 rounded px-1" x-bind:class="s.changed && 'bg-yellow-400/20'">
                    <span class="min-w-28 text-ink-muted" x-text="s.addr"></span>
                    <span class="text-secondary-bright" x-text="s.name + (s.of ? ` (en ${s.of})` : '')"></span>
                    <span class="text-ink" x-text="'= ' + s.value"></span>
                    <span class="font-sans" x-bind:class="s.pending ? 'text-warning' : 'text-success'" x-text="s.pending ? 'todavía no se buscó' : '→ ' + s.to"></span>
                </li>
            </template>
        </ul>
    </div>
</div>

{{-- El anillo 0 (D139, fase 8): la PC sin sistema por dentro --}}
<div x-show="asm?.pc && {{ $p }} === 'machine'" x-cloak class="flex flex-col gap-3 text-xs" data-test="{{ $t }}x86-machine">
    <p class="text-ink">La CPU está en modo <strong class="text-cyan-300" x-text="asm?.pc?.mode"></strong>, con órdenes de <span x-text="asm?.pc?.bits"></span> bits<span x-show="asm?.pc?.halted">, y duerme (hlt)</span>.</p>
    <ul class="flex flex-col gap-1">
        <template x-for="c in asm?.pc?.controls ?? []" :key="c.name">
            <li class="flex flex-wrap gap-x-2"><span class="font-mono"><span class="text-cyan-300" x-text="c.name"></span> = <span class="text-ink" x-text="c.value"></span>h</span><span class="text-ink-muted" x-text="c.text"></span></li>
        </template>
        <li><span class="text-ink-muted">Línea A20:</span> <span class="text-ink" x-text="asm?.pc?.a20 ? 'destrabada, se ve toda la memoria' : 'trabada, la memoria da la vuelta en 1 MB'"></span></li>
        <li class="text-ink-muted" x-text="asm?.pc?.pic"></li>
        <li class="text-ink-muted" x-text="asm?.pc?.idt"></li>
    </ul>
    <div class="grid grid-cols-2 gap-1 font-mono text-[11px] @md:grid-cols-3">
        <template x-for="s in asm?.pc?.segments ?? []" :key="s.name">
            <span class="rounded bg-surface-high px-2 py-1 text-ink"><span class="opacity-70" x-text="s.name"></span> <span class="font-semibold" x-text="s.sel"></span> <span class="text-ink-muted" x-text="'→ ' + s.base"></span></span>
        </template>
    </div>
    <div x-show="asm?.pc?.gdt">
        <p class="mb-1 text-ink-muted">La GDT, en <span class="font-mono" x-text="asm?.pc?.gdt?.at"></span>: una fila de 8 bytes por segmento.</p>
        <ul class="flex flex-col gap-1">
            <template x-for="r in asm?.pc?.gdt?.rows ?? []" :key="r.sel">
                <li class="flex flex-wrap gap-x-2 rounded px-1" x-bind:class="r.used && 'bg-cyan-400/10'">
                    <span class="font-mono text-cyan-300" x-text="r.sel"></span><span class="font-mono text-ink" x-text="r.raw + 'h'"></span><span class="text-ink-muted" x-text="r.text"></span><span class="text-success" x-show="r.used" x-text="'← ' + r.used"></span>
                </li>
            </template>
        </ul>
    </div>
</div>

{{-- El camino: las últimas órdenes del paso a paso --}}
<div x-show="asm && {{ $p }} === 'flow'" x-cloak class="font-mono text-[11px]" data-test="{{ $t }}x86-flow">
    <template x-for="s in asm?.trail ?? []" :key="s.n">
        <div class="flex gap-2">
            <span class="w-8 text-end text-ink-muted" x-text="s.n"></span>
            <span class="w-12 text-ink-muted" x-text="s.line ? `L${s.line}` : '·'"></span>
            <span class="text-ink" x-text="s.text"></span>
            <span class="text-ink-muted" x-show="s.where" x-text="`(${s.where})`"></span>
            <span class="text-secondary-bright" x-show="s.jump" x-text="`↪ ${s.jump}`"></span>
        </div>
    </template>
    <p class="font-sans text-xs text-ink-muted" x-show="asm && ! (asm.trail ?? []).length">Con Paso a paso, acá queda el camino que hizo el programa.</p>
</div>
