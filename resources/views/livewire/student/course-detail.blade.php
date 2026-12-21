@php
    $coin = fn (int $n) => term('coin.course', $course, $n);
    // Los días cuentan hasta el final de lo pagado (con la renovación ya aprobada, si la hay).
    $daysLeft = $paidUntil ? (int) ceil(now()->diffInDays($paidUntil, false)) : null;
    // Se puede pedir: sin solicitud pendiente y sin abono, o con el abono vencido o por vencer (7 días).
    $isRenewal = $kind === \App\Enums\RequestKind::Renewal;
    // D126: si el curso pide antes otro, la inscripción espera a que lo cumpla (renovar, no).
    // D143: el que viene incluido con cualquier abono no se pide ni se renueva.
    $included = $course->included_with_any;
    // D145: una solicitud vieja sin comprobante todavía lo puede recibir.
    $needsReceipt = $pending && ! $pending->receipt_path;
    $canRequest = ! $included && (! $pending || $needsReceipt) && (! $subscription || $daysLeft <= 7) && ($isRenewal || $missingPrerequisites === []);
    // D106: un curso de inglés se recorre como una biblioteca de episodios, sin monedas ni correcciones.
    // D110: el de Ensamblador también se comprueba solo, pero con el árbol de siempre.
    $selfChecked = $course->language->isSelfChecked();
    $library = $course->language->isLibrary();
    $treeLabel = $library ? 'la biblioteca' : 'el árbol';
@endphp

<div class="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-8">
    <flux:button variant="ghost" size="sm" icon="arrow-left" :href="route('student.worlds')" wire:navigate class="self-start">Mundos</flux:button>

    <header class="panel flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <x-course-logo :course="$course" size="size-24" />
        <div class="flex min-w-0 flex-1 flex-col gap-1">
            <p class="tech-label">{{ $course->language->label() }} · {{ $nodeCount }} {{ term('node', $course, $nodeCount) }}</p>
            <h1 class="font-display text-2xl font-semibold text-white sm:text-3xl">{{ $course->title }}</h1>
            @if ($course->short_description)
                <p class="text-ink-muted">{{ $course->short_description }}</p>
            @endif
        </div>
    </header>

    {{-- Estado del alumno en este curso --}}
    <section class="panel panel-active flex flex-col gap-4 p-5 sm:p-6" data-test="course-status">
        @if ($rootOpen && $subscription)
            <div class="flex flex-col gap-1">
                <x-subscription-countdown :until="$paidUntil" :total="$course->subscription_days" class="mb-2 self-start" />
                <p class="tech-label"><span class="live-dot me-2"></span>Estás cursando</p>
                <p class="text-ink">{{ $included ? 'Este curso viene incluido con tu abono, que' : 'Tu abono' }} vence el <strong class="text-white">{{ $paidUntil->format('d/m/Y') }}</strong> ({{ $daysLeft }} {{ $daysLeft === 1 ? 'día' : 'días' }}).</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <flux:button variant="primary" icon="share" :href="route('student.tree', $course)" wire:navigate>Ir a {{ $treeLabel }}</flux:button>
            </div>
        @elseif ($rootOpen)
            <div class="flex flex-col gap-1">
                <p class="tech-label text-warning!">Abono vencido</p>
                <p class="text-ink">Tu abono venció el {{ $lastSubscription?->ends_at->format('d/m/Y') }}. Podés repasar todo lo que abriste, pero para {{ $included ? 'seguir avanzando alcanza con renovar el de cualquiera de tus cursos' : 'abrir '.term('node', $course, 2).' nuevos y entregar tenés que renovarlo' }}.</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <flux:button icon="share" :href="route('student.tree', $course)" wire:navigate>Repasar {{ $treeLabel }}</flux:button>
            </div>
        @elseif ($subscription)
            <div class="flex flex-col gap-1">
                <p class="tech-label"><span class="live-dot me-2"></span>{{ $included ? 'Incluido con tu abono' : 'Inscripción aprobada' }}</p>
                @if ($selfChecked)
                    <p class="text-ink">{{ $included ? 'No tenés que pagar nada aparte.' : '' }} Ya podés empezar: abrí {{ $library ? 'el primer episodio' : 'la clase 0' }}, «{{ $course->rootNode?->title }}».</p>
                @else
                    <p class="text-ink">
                        Tenés <strong class="text-white">{{ $balance }} {{ $coin($balance) }}</strong>.
                        Abrir la {{ $course->rootNode?->title ?? 'clase 0' }} cuesta {{ $course->root_price }} {{ $coin($course->root_price) }}.
                    </p>
                @endif
            </div>
            <div class="flex flex-wrap gap-2">
                <flux:button variant="primary" icon="lock-open" wire:click="openCourse" :disabled="! $canOpen">Abrir el curso</flux:button>
            </div>
        @elseif ($pending)
            <div class="flex flex-col gap-1">
                <p class="tech-label text-warning!">Solicitud pendiente</p>
                <p class="text-ink">
                    Mandaste tu {{ $pending->kind === \App\Enums\RequestKind::Renewal ? 'pedido de renovación' : 'solicitud de inscripción' }}
                    el {{ $pending->created_at->format('d/m/Y') }}. {{ $needsReceipt ? 'Falta el comprobante del pago: subilo acá abajo. ' : '' }}Cuando el profe la apruebe, vas a poder {{ $pending->kind === \App\Enums\RequestKind::Renewal ? 'seguir avanzando' : 'abrir el curso' }}.
                </p>
            </div>
        @elseif ($included)
            <div class="flex flex-col gap-1" data-test="included-with-any">
                <p class="tech-label">Incluido con cualquier abono</p>
                <p class="text-ink">Este curso no se paga aparte: con el abono vigente de <strong class="text-white">cualquier otro curso</strong> se abre solo, completo.</p>
            </div>
            <div class="flex flex-wrap gap-2">
                <flux:button variant="primary" icon="globe-americas" :href="route('student.worlds')" wire:navigate>Elegir un curso</flux:button>
            </div>
        @else
            <div class="flex flex-col gap-1">
                <p class="tech-label">¿Cómo empiezo?</p>
                <ol class="list-decimal space-y-1 ps-5 text-ink">
                    <li>Pagás y subís el comprobante (foto o PDF) con el botón de acá abajo.{{ $whatsappUrl ? ' Si tenés dudas, antes le escribís al profe.' : '' }}</li>
                    @if ($selfChecked)
                        <li>Cuando lo aprueba, tenés {{ $course->subscription_days }} días de abono.</li>
                        <li>{{ $library ? 'Abrís el primer episodio y después elegís qué leer y practicar.' : 'Abrís la clase 0 y vas resolviendo micro-misiones: cada nodo superado abre los siguientes.' }}</li>
                    @else
                        <li>Cuando lo aprueba, recibís <strong class="text-white">{{ $course->root_price }} {{ $coin($course->root_price) }}</strong> y {{ $course->subscription_days }} días de abono.</li>
                        <li>Con esas {{ $coin(2) }} abrís la clase 0 y arranca tu árbol.</li>
                    @endif
                </ol>
            </div>
        @endif

        {{-- D126: requisitos entre cursos. La Clase 0 se prueba igual; para inscribirse o abrir el curso, antes el otro. --}}
        @if ($missingPrerequisites !== [])
            <div class="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4" data-test="course-prerequisites">
                <div class="flex flex-col gap-1">
                    <p class="flex items-center gap-2 font-medium text-white"><flux:icon name="link" variant="micro" class="text-warning" /> Este curso se apoya en otro</p>
                    <p class="text-sm text-ink">{{ \App\Support\UnlockMessages::prerequisites($missingPrerequisites) }}</p>
                    <p class="text-sm text-ink-muted">Cuando lo completes, vas a poder {{ $subscription ? 'abrir este curso' : 'pedir la inscripción' }}.{{ $canTry ? ' Mientras tanto, la clase 0 se puede probar igual.' : '' }}</p>
                </div>
                <div class="flex flex-wrap gap-2">
                    @foreach (collect($missingPrerequisites)->unique('course_id') as $required)
                        <flux:button variant="primary" icon="arrow-right" :href="route('student.course', $required->course)" wire:navigate>Ir a {{ $required->course->title }}</flux:button>
                    @endforeach
                </div>
            </div>
        @endif

        {{-- Clase 0 de prueba (D71): sin abono de este curso, se entra gratis a leer y practicar. --}}
        @if ($canTry)
            <div class="flex flex-col gap-3 rounded-lg border border-secondary/40 bg-secondary/10 p-4" data-test="trial-offer">
                <div class="flex flex-col gap-1">
                    <p class="flex items-center gap-2 font-medium text-white"><flux:icon name="sparkles" variant="micro" class="text-secondary-bright" /> Probalo gratis antes de pagar</p>
                    <p class="text-sm text-ink">
                        @if ($library)
                            Entrá al primer episodio, <strong class="text-white">{{ $course->rootNode->title }}</strong>: leelo, escuchalo y practicá sin pagar.
                        @else
                            Entrá a la <strong class="text-white">{{ $course->rootNode->title }}</strong>: leé la clase, mirá el ejemplo y practicá sin pagar.
                        @endif
                        {{ $library ? 'Para seguir con los otros episodios' : ($selfChecked ? 'Para seguir con el resto' : 'Para que el profe te corrija y seguir con el resto') }}, {{ $included ? 'alcanza con el abono de cualquier curso' : 'pedís el abono' }}; el mes empieza a correr recién cuando se aprueba.
                    </p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <flux:button variant="primary" icon="play" :href="route('student.node', [$course, $course->rootNode])" wire:navigate>{{ $library ? 'Probar el primer episodio gratis' : 'Probar la clase 0 gratis' }}</flux:button>
                    <flux:button variant="ghost" icon="share" :href="route('student.tree', $course)" wire:navigate>Ver {{ $treeLabel }}</flux:button>
                </div>
            </div>
        @endif

        @if ($pending && $subscription)
            <flux:callout icon="clock" color="amber">
                <flux:callout.text>Tu pedido de renovación está pendiente de aprobación.{{ $needsReceipt ? ' Falta el comprobante del pago: subilo acá abajo.' : '' }}</flux:callout.text>
            </flux:callout>
        @endif

        @if ($canRequest)
            <div class="flex flex-col gap-3 border-t border-outline pt-4">
                @if ($subscription && $isRenewal)
                    <flux:text>Tu abono vence pronto: podés pedir la renovación desde ahora. Los días nuevos se suman al final.</flux:text>
                @endif
                <div class="flex flex-wrap gap-2">
                    <flux:modal.trigger name="request">
                        <flux:button :variant="$subscription || $rootOpen ? 'primary' : 'primary'" icon="document-arrow-up" data-test="request-enrollment">
                            {{ $needsReceipt ? 'Subir el comprobante' : ($isRenewal ? 'Renovar abono' : 'Solicitar inscripción') }}
                        </flux:button>
                    </flux:modal.trigger>
                    @if ($whatsappUrl)
                        <flux:button icon="chat-bubble-left-right" :href="$whatsappUrl" target="_blank" rel="noopener" data-test="contact-teacher">Consultar al profe</flux:button>
                    @endif
                </div>
                <flux:text size="sm">Para {{ $isRenewal ? 'renovar' : 'inscribirte' }} hace falta el comprobante del pago.{{ $whatsappUrl ? ' Escribirle al profe es solo para consultar.' : '' }}</flux:text>
            </div>
        @endif
    </section>

    @if ($intro)
        <x-story-card :story="$intro" :course="$course" :scene="$scene" icon="book-open" data-test="course-intro" />
    @endif

    @if ($descriptionHtml)
        <section class="panel flex flex-col gap-3 p-5 sm:p-6">
            <h2 class="font-display text-lg font-semibold text-white">De qué se trata</h2>
            <div class="markdown">{!! $descriptionHtml !!}</div>
        </section>
    @endif

    @if ($history->isNotEmpty())
        <section class="panel flex flex-col gap-3 p-5 sm:p-6">
            <h2 class="font-display text-lg font-semibold text-white">Tus solicitudes</h2>
            <ul class="divide-y divide-outline text-sm">
                @foreach ($history as $item)
                    <li class="flex flex-col gap-1 py-2">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-ink">{{ $item->kind->label() }} · {{ $item->created_at->format('d/m/Y') }}</span>
                            <flux:badge size="sm" :color="$item->status === \App\Enums\RequestStatus::Approved ? 'green' : 'red'">{{ $item->status->label() }}</flux:badge>
                        </div>
                        @if ($item->admin_note)
                            <p class="text-ink-muted">Nota del profe: {{ $item->admin_note }}</p>
                        @endif
                    </li>
                @endforeach
            </ul>
        </section>
    @endif

    <flux:modal name="request" class="w-full max-w-lg">
        <form wire:submit="sendReceipt" class="flex flex-col gap-5">
            <div class="flex flex-col gap-1">
                <flux:heading size="lg">{{ $isRenewal ? 'Renovar abono' : 'Solicitar inscripción' }} · {{ $course->title }}</flux:heading>
                <flux:text>Subí el comprobante del pago (foto o PDF, hasta 5 MB). {{ $isRenewal ? 'La renovación suma '.$course->subscription_days.' días y no da '.$coin(2).'.' : '' }}</flux:text>
            </div>

            <div class="flex flex-col gap-2">
                <flux:label>Comprobante</flux:label>
                <input type="file" wire:model="receipt" accept="image/jpeg,image/png,application/pdf"
                    class="text-sm text-ink-muted file:me-3 file:rounded-md file:border-0 file:bg-surface-highest file:px-3 file:py-2 file:text-ink hover:file:bg-surface-high">
                <div wire:loading wire:target="receipt" class="text-xs text-ink-muted">Subiendo…</div>
                <flux:error name="receipt" />
            </div>

            @if ($cohorts->count() > 1)
                <flux:select wire:model="cohortId" label="Comisión (opcional)">
                    <flux:select.option value="">Sin comisión</flux:select.option>
                    @foreach ($cohorts as $cohort)
                        <flux:select.option :value="$cohort->id">{{ $cohort->name }}{{ $cohort->schedule_text ? ' · '.$cohort->schedule_text : '' }}</flux:select.option>
                    @endforeach
                </flux:select>
            @endif

            <x-emoji-field><flux:textarea class="pe-10" wire:model="message" label="Mensaje para el profe (opcional)" rows="3" /></x-emoji-field>

            {{-- D112: condiciones del abono junto al pago (Ley 24.240). --}}
            <div class="rounded-lg border border-outline bg-surface-high/50 p-3 text-xs text-ink-muted" data-test="payment-conditions">
                <p class="mb-1 font-medium text-ink">Antes de pagar</p>
                <ul class="list-disc space-y-0.5 ps-4">
                    <li>El profe te confirma el precio final en pesos.</li>
                    <li>El abono dura {{ $course->subscription_days }} días desde que se aprueba el pago y <strong class="text-ink">no se renueva solo</strong>.</li>
                    <li>Tenés {{ config('legal.withdrawal_days') }} días corridos para arrepentirte y te devolvemos todo: <a href="{{ route('legal.withdrawal') }}" target="_blank" class="text-primary-bright hover:underline">botón de arrepentimiento</a>.</li>
                </ul>
                <p class="mt-1">Al enviar aceptás los <a href="{{ route('legal.terms') }}" target="_blank" class="text-primary-bright hover:underline">Términos y condiciones</a>.</p>
            </div>

            <div class="flex flex-wrap justify-end gap-2">
                <flux:modal.close><flux:button variant="ghost">Cancelar</flux:button></flux:modal.close>
                <flux:button variant="primary" type="submit" wire:loading.attr="disabled" wire:target="receipt,sendReceipt">Enviar</flux:button>
            </div>
        </form>
    </flux:modal>
</div>
