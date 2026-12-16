{{-- Debajo del editor (o de la terminal de Git, D143) de una micro-misión: avisa al superarla o al fallar, la ayuda y la
     consulta al profe. Va adentro de codeRunner o de gitBoard: ve code, output, matches, running, error y mismatch. --}}
{{-- Al coincidir la salida, se avisa una sola vez. --}}
<div x-data="{ sent: false }" x-effect="if (matches === true && ! sent) { sent = true; $wire.completeStep({{ $step->id }}, output, code).then((r) => { result = r; if (! r.ok) sent = false }) }">
    <p x-show="matches === false" x-cloak class="flex items-center gap-2 text-sm text-warning" data-test="step-mismatch">
        <flux:icon name="exclamation-triangle" variant="micro" /> {{ $stepLanguage === \App\Enums\Language::Asm ? 'Todavía no: el Gólem no quedó como se esperaba. Probá con Paso a paso y mirá qué cambia.' : ($stepLanguage === \App\Enums\Language::Git ? 'Todavía no: falta algo de la lista. Escribí git status y fijate dónde quedó cada archivo.' : ($stepLanguage === \App\Enums\Language::X86 ? 'Todavía no: Nova no quedó como se esperaba. Probá con Paso a paso y mirá qué cambia en el tablero.' : ($stepGame ? 'Todavía no: el robot de Arcadia no vio lo que se espera. Mirá los renglones en ámbar, cambiá el código y volvé a tocar Comprobar.' : (filled($step->checks) && $stepLanguage !== \App\Enums\Language::Node ? 'Todavía no: el inspector no encontró lo que se espera. Mirá los renglones en ámbar.' : 'Todavía no: tu salida no es igual a la esperada. Comparalas línea por línea.')))) }}
    </p>
    <p x-show="matches === false && mismatch" x-cloak class="mt-1 text-xs text-ink-muted" x-text="mismatch" data-test="step-mismatch-detail"></p>
    <p x-show="result && ! result.ok" x-cloak class="flex items-center gap-2 text-sm text-danger" x-text="result?.error"></p>
</div>
{{-- D107: los fallos se avisan para las estadísticas (el mismo fallo seguido, una vez), con el código
     para que el docente lo vea en el Recorrido. --}}
@include('livewire.partials.step-help', ['step' => $step, 'stepLanguage' => $stepLanguage, 'guide' => $focus ? null : ($stepTexts[$step->id]['guide'] ?? null)])
<div x-data="{ lastFail: '', fail(kind) { const out = this.output ?? ''; const src = this.code ?? ''; if (this.lastFail === kind + out + src) return; this.lastFail = kind + out + src; this.$wire.failStep({{ $step->id }}, kind, out.slice(0, 500), src.slice(0, 20000)).catch(() => {}) } }"
    x-effect="if (! running && matches === false) fail('{{ filled($step->checks) ? 'checks' : 'output' }}'); else if (! running && error) fail('error')"></div>
{{-- Java (D85) sin el ejecutor abierto, o C y C++ (D98, D100) si el compilador del navegador no carga: se corre
     en la compu o el IDE y se pega la salida. --}}
@if (! $stepGame && ($stepLanguage->runsOnLocalRunner() || in_array($stepLanguage, [\App\Enums\Language::C, \App\Enums\Language::Cpp], true)))
    <details class="mt-2 rounded-lg border border-outline/70 px-3 py-2 text-sm" x-show="! result?.ok" x-data="{ pasted: '', checking: false, wrong: false }" data-test="step-paste">
        <summary class="cursor-pointer text-ink-muted hover:text-white">{{ $stepLanguage->runsOnLocalRunner()
            ? '¿No tenés el ejecutor abierto? Corré el programa en tu compu y pegá acá lo que mostró'
            : '¿No carga el compilador? Compilalo en tu compu (ZinjaI, Code::Blocks, VS Code o Qt Creator) y pegá acá lo que mostró' }}</summary>
        <div class="mt-2 flex flex-col gap-2">
            <textarea x-model="pasted" rows="4" class="w-full rounded-md border border-outline bg-surface-lowest p-2 font-mono text-sm text-ink" placeholder="La salida de tu programa, tal cual" data-test="step-paste-output"></textarea>
            <div class="flex items-center gap-3">
                <flux:button size="sm" variant="primary" x-bind:disabled="checking || pasted.trim() === ''" data-test="step-paste-check"
                    x-on:click="checking = true; wrong = false; $wire.completeStep({{ $step->id }}, pasted, code).then((r) => { checking = false; if (r.ok) { result = r } else { wrong = true } })">Comprobar</flux:button>
                <span x-show="wrong" x-cloak class="text-warning">Todavía no: esa salida no es igual a la esperada. Comparalas línea por línea.</span>
            </div>
        </div>
    </details>
@endif
{{-- D110: la consulta al profe desde la micro-misión; adentro del editor, se lleva el código y la salida. --}}
@if (! auth()->user()->isStaff() && auth()->user()->can('viewThread', [\App\Models\PracticeMessage::class, $step, auth()->user()]))
    @php($unreadForStep = \App\Models\PracticeMessage::thread($step, auth()->user())->unreadFor(auth()->user())->count())
    <details class="mt-3 rounded-lg border border-outline/70 px-3 py-2 text-sm" data-test="step-chat"
        x-data x-init="if ({{ (int) request()->query('consulta') === $step->id ? 'true' : 'false' }}) $el.open = true">
        <summary class="flex cursor-pointer items-center gap-2 text-ink-muted hover:text-white">
            {{-- Un círculo que late, para que se vea que se puede preguntar (rojo si el profe ya respondió). Late 3 veces y
                 se queda: con una animación sin fin por micro-misión la página calentaba la compu (2026-11-30).
                 Si el profe respondió y no se leyó, sigue latiendo. --}}
            <span class="relative grid size-6 place-items-center" data-test="step-chat-pulse">
                <span @class(['absolute inset-0 animate-ping rounded-full motion-reduce:animate-none', 'bg-danger/50' => $unreadForStep, 'bg-primary-bright/40 [animation-iteration-count:3]' => ! $unreadForStep])></span>
                <span @class(['relative grid size-6 place-items-center rounded-full border', 'border-danger/60 bg-danger/20 text-white' => $unreadForStep, 'border-primary-bright/50 bg-primary-bright/15 text-primary-bright' => ! $unreadForStep])>
                    <flux:icon name="chat-bubble-left-right" variant="micro" class="size-3.5" />
                </span>
            </span>
            Preguntale al profe
            @if ($unreadForStep)
                <span class="grid min-w-5 place-items-center rounded-full bg-danger px-1.5 font-mono text-[11px] font-bold text-white">{{ $unreadForStep }}</span>
            @endif
        </summary>
        <div class="mt-3">
            <livewire:practice-chat :step="$step" :student="auth()->user()" :key="'step-chat-'.$step->id" lazy />
        </div>
    </details>
@endif
