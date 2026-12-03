@php($isAdmin = auth()->user()->isAdmin())
<div class="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
    <x-admin.page-header label="Alumnos" :title="$user->fullName()" :subtitle="'@'.$user->username.($user->email ? ' · '.$user->email : ' · sin email').($user->phone ? ' · '.$user->phone : '').($user->dni ? ' · DNI '.$user->dni : '')">
        <x-slot:actions>
            @if ($isAdmin)
                {{-- Rol docente (D72): la cuenta pasa a corregir y atender a los alumnos de sus comisiones. --}}
                <flux:button icon="academic-cap" wire:click="promote" data-test="promote"
                    wire:confirm="¿Hacer docente a {{ $user->fullName() }}? Va a poder crear comisiones, corregir las entregas y responder las consultas de sus alumnos. Deja de ser alumno (su progreso queda guardado).">Hacer docente</flux:button>
            @endif
            <flux:button variant="ghost" icon="arrow-left" :href="route('admin.students.index')" wire:navigate>Alumnos</flux:button>
        </x-slot:actions>
    </x-admin.page-header>

    @unless ($isAdmin)
        <div class="panel flex flex-wrap items-center justify-between gap-2 p-4" data-test="teacher-account-actions">
            <p class="text-sm text-ink-muted">Si {{ $user->name }} se olvidó la clave, le podés dar una provisoria.</p>
            <div class="flex flex-wrap gap-2">
                @if ($user->whatsappUrl())
                    <flux:button size="sm" icon="chat-bubble-left-right" :href="$user->whatsappUrl()" target="_blank" rel="noopener">WhatsApp</flux:button>
                @endif
                <flux:modal.trigger name="confirm-reset">
                    <flux:button size="sm" icon="key">Resetear clave</flux:button>
                </flux:modal.trigger>
            </div>
        </div>
    @endunless

    {{-- D123: el modo enfoque de las micro-misiones (sin motivo); el alumno también lo maneja desde su perfil. --}}
    <div class="panel flex flex-wrap items-center justify-between gap-3 p-4" data-test="student-focus-mode">
        <div class="flex min-w-0 flex-col">
            <span class="font-medium text-white">Modo enfoque: {{ $user->focus_mode ? 'prendido' : 'apagado' }}</span>
            <span class="text-sm text-ink-muted">En las micro-misiones ve primero el desafío y sus pasos, con letra más grande; la imagen y la historia, plegadas.</span>
        </div>
        <flux:button size="sm" :icon="$user->focus_mode ? 'eye' : 'viewfinder-circle'" wire:click="toggleFocusMode" data-test="toggle-focus-mode">{{ $user->focus_mode ? 'Apagar' : 'Prender' }}</flux:button>
    </div>

    @if ($isAdmin)
    <div class="grid gap-4 lg:grid-cols-2">
        <form wire:submit="saveAccount" class="panel flex flex-col gap-4 p-4" data-test="account-form">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="font-display font-semibold text-white">Cuenta y contacto</h2>
                <div class="flex flex-wrap gap-2">
                    @if ($user->whatsappUrl())
                        <flux:button size="sm" icon="chat-bubble-left-right" :href="$user->whatsappUrl()" target="_blank" rel="noopener">WhatsApp</flux:button>
                    @endif
                    <flux:modal.trigger name="confirm-reset">
                        <flux:button size="sm" icon="key">Resetear clave</flux:button>
                    </flux:modal.trigger>
                </div>
            </div>
            @if ($user->must_change_password)
                <p class="flex items-center gap-2 text-xs text-warning"><flux:icon name="clock" variant="micro" /> Todavía no cambió la clave provisoria.</p>
            @endif
            <flux:input wire:model="username" label="Usuario" size="sm" />
            <div class="grid gap-4 sm:grid-cols-2">
                <flux:input wire:model="email" type="email" label="Email" size="sm" placeholder="Sin email" />
                <flux:input wire:model="phone" type="tel" label="Teléfono" size="sm" placeholder="+54 9 380 412-3456" />
            </div>
            <div class="flex justify-end">
                <flux:button type="submit" size="sm" icon="check">Guardar cuenta</flux:button>
            </div>
        </form>

        <form wire:submit="saveHero" class="panel flex flex-col gap-3 p-4" data-test="hero-moderation">
            <h2 class="font-display font-semibold text-white">Héroe</h2>
            <flux:input wire:model="heroName" :placeholder="term('hero.name').' (sin elegir)'" maxlength="20" size="sm"
                description="Público y único. Cambialo si el nombre no es apropiado; vacío = vuelve al héroe por defecto." />
            <div class="flex justify-end">
                <flux:button type="submit" size="sm" icon="check">Guardar héroe</flux:button>
            </div>
        </form>
    </div>
    @endif

    {{-- Sus protagonistas (D89): reiniciar para corregir; se devuelve el oro de los atributos. --}}
    @if ($heroes->isNotEmpty())
        <section class="panel flex flex-col gap-3 p-4" data-test="student-heroes">
            <h2 class="font-display font-semibold text-white">Protagonistas</h2>
            @foreach ($heroes as $item)
                <div class="flex flex-wrap items-center gap-3 rounded-lg border border-outline/70 p-3" wire:key="hero-{{ $item['hero']->id }}">
                    <div class="flex min-w-0 flex-1 flex-col">
                        <span class="font-medium text-white">{{ $item['name'] }} <span class="text-sm text-ink-muted">· {{ $item['hero']->course->title }}</span></span>
                        <span class="font-mono text-xs text-ink-muted">
                            @foreach (\App\Models\Hero::STATS as $stat){{ \App\Models\Hero::statShort($stat) }} {{ $item['hero']->{$stat} }}@if (! $loop->last) · @endif @endforeach
                            · oro gastado en atributos: {{ $item['spent'] }}
                        </span>
                    </div>
                    <flux:button size="sm" variant="danger" icon="arrow-path" wire:click="resetHero({{ $item['hero']->id }})" data-test="reset-hero"
                        wire:confirm="¿Reiniciar a {{ $item['name'] }}? Se le devuelven {{ $item['spent'] }} de oro y la próxima vez vuelve a «Tomá el control» (aspecto y puntos).">
                        Reiniciar
                    </flux:button>
                </div>
            @endforeach
        </section>
    @endif

    <flux:modal name="confirm-reset" class="max-w-md">
        <div class="flex flex-col gap-4">
            <flux:heading size="lg">¿Resetear la clave de {{ $user->name }}?</flux:heading>
            <flux:text>Se genera una clave provisoria nueva y la actual deja de andar. Al entrar, tiene que elegir una propia.</flux:text>
            <div class="flex justify-end gap-2">
                <flux:modal.close><flux:button variant="ghost">Cancelar</flux:button></flux:modal.close>
                <flux:button variant="danger" icon="key" wire:click="resetPassword" x-on:click="$flux.modal('confirm-reset').close()" data-test="reset-password-button">Resetear</flux:button>
            </div>
        </div>
    </flux:modal>

    <flux:modal name="credentials" class="max-w-lg">
        <div class="flex flex-col gap-4">
            <flux:heading size="lg">Clave nueva de {{ $user->name }}</flux:heading>
            @if ($credentials)
                @include('livewire.admin.students.partials.credentials', ['credentials' => $credentials])
            @endif
        </div>
    </flux:modal>

    <div class="grid gap-4 sm:grid-cols-3">
        <div class="panel flex flex-col gap-1 p-4">
            <span class="tech-label">{{ ucfirst(term('xp')) }}</span>
            <span class="font-display text-2xl font-semibold text-white">{{ $user->xp_total }} <span class="text-sm text-ink-muted">{{ \App\Models\Level::forXp($user->xp_total)?->name() }}</span></span>
        </div>
        <div class="panel flex flex-col gap-2 p-4 sm:col-span-2">
            <span class="tech-label">Saldos</span>
            <div class="flex flex-wrap gap-2">
                @forelse ($balances as $currencyId => $amount)
                    @php($currency = $currencies->firstWhere('id', $currencyId))
                    <flux:badge>{{ $amount }} {{ $currency?->label($amount) }}{{ $currency?->course ? ' ('.$currency->course->title.')' : '' }}</flux:badge>
                @empty
                    <span class="text-sm text-ink-muted">Sin saldo.</span>
                @endforelse
            </div>
        </div>
    </div>

    @if ($newcomer)
        {{-- D129: qué viene probando (solo el administrador: la prueba puede ser de cursos que no son del docente). --}}
        <section class="panel flex flex-col gap-2 p-5" data-test="student-newcomer">
            <h2 class="font-display font-semibold text-white">Qué viene probando</h2>
            <div class="text-sm">@include('partials.newcomer-activity', ['summary' => $newcomer])</div>
        </section>
    @endif

    <div class="grid gap-6 lg:grid-cols-2">
        <section class="panel flex flex-col gap-3 p-5">
            <h2 class="font-display font-semibold text-white">Cursos y abonos</h2>
            <ul class="divide-y divide-outline text-sm">
                @forelse ($subscriptions as $subscription)
                    @php($active = $subscription->starts_at->isPast() && $subscription->ends_at->isFuture())
                    <li class="flex flex-wrap items-center gap-2 py-2">
                        <span class="text-ink">{{ $subscription->course->title }}</span>
                        <span class="text-ink-muted">{{ $subscription->starts_at->format('d/m/Y') }} → {{ $subscription->ends_at->format('d/m/Y') }}</span>
                        @if ($subscription->cohort) <span class="text-ink-muted">· {{ $subscription->cohort->name }}</span> @endif
                        <flux:badge size="sm" :color="$active ? 'green' : ($subscription->starts_at->isFuture() ? 'cyan' : 'zinc')">{{ $active ? 'Vigente' : ($subscription->starts_at->isFuture() ? 'Programado' : 'Vencido') }}</flux:badge>
                        {{-- Un botón por curso (con renovaciones hay varios abonos del mismo). --}}
                        @if (! in_array($subscription->course_id, $treeShown ??= [], true) && auth()->user()->can('viewProgress', [$user, $subscription->course]))
                            @php($treeShown[] = $subscription->course_id)
                            <flux:button size="xs" variant="ghost" icon="share" class="ms-auto" :href="route('admin.students.tree', [$user, $subscription->course])" wire:navigate>Ver árbol</flux:button>
                        @endif
                    </li>
                @empty
                    <li class="py-2 text-ink-muted">Sin abonos.</li>
                @endforelse
            </ul>
            @if ($isAdmin && $courseCohorts->isNotEmpty())
                <div class="flex flex-col gap-3 border-t border-outline pt-3">
                    <span class="tech-label">Comisión</span>
                    @foreach ($courseCohorts as $subscription)
                        <flux:select size="sm" :label="$subscription->course->title" wire:key="cohort-course-{{ $subscription->course_id }}"
                            x-on:change="$wire.changeCohort({{ $subscription->course_id }}, $event.target.value)">
                            <flux:select.option value="" :selected="! $subscription->cohort_id">Sin comisión</flux:select.option>
                            @foreach ($subscription->course->cohorts->sortBy('name') as $cohort)
                                <flux:select.option :value="(string) $cohort->id" :selected="$subscription->cohort_id === $cohort->id">{{ $cohort->name }}{{ $cohort->is_open_for_enrollment ? '' : ' (cerrada)' }}</flux:select.option>
                            @endforeach
                        </flux:select>
                    @endforeach
                </div>
            @endif
            @if ($badges->isNotEmpty())
                <div class="flex flex-wrap gap-2 border-t border-outline pt-3">
                    @foreach ($badges as $badge)
                        <flux:badge color="amber" icon="trophy">{{ $badge->name }}</flux:badge>
                    @endforeach
                </div>
            @endif
        </section>

        @if ($isAdmin)
        <form wire:submit="adjust" class="panel flex flex-col gap-4 p-5">
            <h2 class="font-display font-semibold text-white">Ajuste manual</h2>
            <div class="grid gap-4 sm:grid-cols-2">
                <flux:select wire:model="target" label="Qué">
                    <flux:select.option value="xp">{{ ucfirst(term('xp')) }} ({{ term('xp.short') }})</flux:select.option>
                    @foreach ($currencies as $currency)
                        <flux:select.option :value="(string) $currency->id">
                            {{ ucfirst($currency->label()) }}{{ $currency->course ? ' · '.$currency->course->title : '' }}
                        </flux:select.option>
                    @endforeach
                </flux:select>
                <flux:input wire:model="amount" type="number" label="Monto" description:trailing="Negativo para quitar." />
            </div>
            <flux:input wire:model="reason" label="Motivo" placeholder="Participación destacada en clase" />
            <div class="flex justify-end">
                <flux:button type="submit" variant="primary">Registrar</flux:button>
            </div>
        </form>
        @endif
    </div>

    <section class="panel flex flex-col gap-3 p-5">
        <h2 class="font-display font-semibold text-white">Últimas entregas</h2>
        <ul class="divide-y divide-outline text-sm">
            @forelse ($submissions as $submission)
                <li class="flex flex-wrap items-center gap-2 py-2">
                    <a href="{{ route('admin.submissions.show', $submission) }}" wire:navigate class="text-primary-bright hover:underline">{{ $submission->practice->title }}</a>
                    <span class="text-ink-muted">{{ $submission->practice->node->title }} · intento {{ $submission->attempt }} · {{ $submission->submitted_at->format('d/m/Y') }}</span>
                    <flux:badge size="sm" :color="['submitted' => 'amber', 'approved' => 'green', 'redo' => 'red'][$submission->status->value]">{{ $submission->status->label() }}</flux:badge>
                </li>
            @empty
                <li class="py-2 text-ink-muted">Sin entregas.</li>
            @endforelse
        </ul>
    </section>

    {{-- D128: sus Mis prácticas (lo que guardó en Herramientas), para leer cómo avanza. Solo lectura. --}}
    <section id="practicas" class="panel flex flex-col gap-3 p-5" data-test="student-saved-practices">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="font-display font-semibold text-white">Sus prácticas <span class="text-sm font-normal text-ink-muted">({{ $savedPractices->count() }})</span></h2>
            <p class="text-xs text-ink-muted">Lo que guardó en Practicar, el Gólem 8086 o la caja de la Feria. Tocá una para leer el código.</p>
        </div>
        <ul class="divide-y divide-outline text-sm">
            @forelse ($savedPractices as $practice)
                <li class="flex flex-col gap-2 py-2" wire:key="saved-{{ $practice->id }}" data-test="student-saved-practice-{{ $practice->id }}">
                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button" wire:click="showPractice({{ $practice->id }})" class="flex min-w-0 flex-1 items-center gap-2 text-left text-primary-bright hover:underline" aria-expanded="{{ $practiceShown === $practice->id ? 'true' : 'false' }}">
                            <flux:icon :name="$practiceShown === $practice->id ? 'chevron-down' : 'chevron-right'" variant="micro" />
                            <span class="truncate">{{ $practice->title }}</span>
                        </button>
                        <span class="rounded border border-outline px-1.5 py-px font-mono text-[11px] text-ink-muted">{{ $practice->languageLabel() }}</span>
                        <span class="text-xs text-ink-muted" title="Creada el {{ $practice->created_at->format('d/m/Y H:i') }}">cambiada {{ $practice->updated_at->diffForHumans() }}</span>
                        @if ($practice->messages_count)
                            <span class="flex items-center gap-1 text-xs text-ink-muted"><flux:icon name="chat-bubble-left-right" variant="micro" /> con consulta</span>
                        @endif
                        <flux:button size="xs" variant="ghost" icon="arrow-down-tray" wire:click="downloadPractice({{ $practice->id }})" aria-label="Bajar «{{ $practice->title }}»" />
                    </div>
                    @if ($practiceOpen && $practiceOpen->id === $practice->id)
                        <pre class="max-h-[28rem] overflow-auto rounded-lg border border-outline bg-surface-lowest p-3 font-mono text-xs leading-relaxed text-ink" data-test="student-saved-practice-code">{{ $practiceOpen->code }}</pre>
                        @if (filled($practiceOpen->stdin))
                            <p class="text-xs text-ink-muted">Entrada que dejó escrita:</p>
                            <pre class="max-h-40 overflow-auto rounded-lg border border-outline bg-surface-lowest p-3 font-mono text-xs text-ink">{{ $practiceOpen->stdin }}</pre>
                        @endif
                    @endif
                </li>
            @empty
                <li class="py-2 text-ink-muted">Todavía no guardó prácticas.</li>
            @endforelse
        </ul>
    </section>

    @if ($isAdmin)
    <section @class(['panel flex flex-col gap-3 p-5', 'border-warning/60' => $user->blocked_at]) data-test="account-security">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-display font-semibold text-white">Seguridad de la cuenta</h2>
            @if ($user->blocked_at)
                <flux:button size="sm" variant="primary" icon="lock-open" wire:click="unblock" data-test="unblock">Reactivar</flux:button>
            @else
                <flux:button size="sm" variant="danger" icon="lock-closed" wire:click="block" wire:confirm="¿Pausar la cuenta de {{ $user->name }}? Se cierran sus sesiones y no puede entrar hasta que la reactives." data-test="block">Pausar cuenta</flux:button>
            @endif
        </div>
        @if ($user->blocked_at)
            <p class="flex items-center gap-2 text-sm text-warning"><flux:icon name="lock-closed" variant="micro" /> Pausada desde el {{ $user->blocked_at->format('d/m/Y H:i') }}. Para devolverle el acceso: Reactivar y, si hace falta, Resetear clave.</p>
        @endif
        <p class="text-sm text-ink-muted">
            La cuenta solo puede estar abierta en un lugar a la vez: si entra desde otro, se cierra la sesión anterior.
            Si pasa {{ \App\Services\SingleSession::EVICTIONS_TO_WARN }} veces en 24 horas te llega un aviso.
        </p>
        <ul class="divide-y divide-outline text-sm">
            @forelse ($evictions as $eviction)
                <li class="flex flex-wrap items-center gap-2 py-2">
                    <span class="font-mono text-xs text-ink">{{ \Illuminate\Support\Carbon::parse($eviction->created_at)->format('d/m/Y H:i') }}</span>
                    <span class="text-ink-muted">sesión cerrada en {{ $eviction->ip ?? 'IP desconocida' }}</span>
                    <span class="truncate text-xs text-ink-muted">{{ \Illuminate\Support\Str::limit($eviction->user_agent, 80) }}</span>
                </li>
            @empty
                <li class="py-2 text-ink-muted">En los últimos 30 días no hubo sesiones cerradas por entrar desde otro lugar.</li>
            @endforelse
        </ul>
    </section>
    @endif

    <section class="panel flex flex-col gap-3 p-5" data-test="student-messages">
        <div class="flex items-center justify-between gap-2">
            <h2 class="font-display font-semibold text-white">Consultas</h2>
            @if ($messageThreads->isNotEmpty())
                <a href="{{ route('admin.messages', ['alumno' => $user->id]) }}" wire:navigate class="text-sm text-primary-bright hover:underline">Ver todas en Mensajes</a>
            @endif
        </div>
        <ul class="divide-y divide-outline text-sm">
            @forelse ($messageThreads as $row)
                @php($messageSubject = $row->practice ?? $row->nodeStep)
                @continue(! $messageSubject)
                <li class="flex flex-wrap items-center gap-2 py-2">
                    <a href="{{ route('admin.messages', ['hilo' => \App\Models\PracticeMessage::threadKey($messageSubject, $user)]) }}" wire:navigate class="text-primary-bright hover:underline">{{ $row->practice ? $messageSubject->title : 'Micro-misión «'.$messageSubject->title.'»' }}</a>
                    <span class="text-ink-muted">{{ $messageSubject->node->title }} · {{ $row->total }} {{ $row->total == 1 ? 'mensaje' : 'mensajes' }}</span>
                    @if ($row->unread)
                        <flux:badge size="sm" color="red">{{ $row->unread }} sin leer</flux:badge>
                    @endif
                </li>
            @empty
                <li class="py-2 text-ink-muted">No mandó consultas.</li>
            @endforelse
        </ul>
    </section>

    @if ($isAdmin)
        <livewire:movement-feed :user="$user" show-author />
    @endif

    @if ($isAdmin && $user->role === \App\Enums\Role::Student)
        {{-- Reiniciar la cuenta: como recién creada, sin cursos ni progreso, pero con su usuario y su clave. --}}
        <section class="panel flex flex-wrap items-center justify-between gap-3 border-warning/40 p-5" data-test="reset-account">
            <div class="flex flex-col gap-1">
                <h2 class="font-display font-semibold text-white">Reiniciar la cuenta</h2>
                <p class="text-sm text-ink-muted">Queda como recién creada: sale de todos los cursos y se borra todo lo que hizo (abonos, progreso, entregas, comprobantes, monedas, XP, oro, héroes, mochila, insignias y consultas). Conserva su usuario, su nombre y su clave, así después lo habilitás y empieza de cero. No se puede deshacer.</p>
            </div>
            <flux:modal.trigger name="reset-account">
                <flux:button icon="arrow-path" class="border-warning/60! text-warning!" data-test="reset-account-button">Reiniciar cuenta</flux:button>
            </flux:modal.trigger>
        </section>

        <flux:modal name="reset-account" class="max-w-md">
            <form wire:submit="resetAccount" class="flex flex-col gap-4">
                <flux:heading size="lg">¿Reiniciar la cuenta de {{ $user->fullName() }}?</flux:heading>
                <flux:text>Sale de todos los cursos y se borra todo lo que hizo. Conserva su usuario y su clave. No se puede deshacer.</flux:text>
                <flux:input wire:model="resetConfirm" :label="'Escribí «'.$user->username.'» para confirmar'" autocomplete="off" data-test="reset-account-confirm" />
                <div class="flex justify-end gap-2">
                    <flux:modal.close><flux:button variant="ghost">Cancelar</flux:button></flux:modal.close>
                    <flux:button variant="danger" type="submit" data-test="reset-account-submit">Reiniciar</flux:button>
                </div>
            </form>
        </flux:modal>

        {{-- Eliminar la cuenta (D87): con todo lo suyo, confirmando con su usuario. --}}
        <section class="panel flex flex-wrap items-center justify-between gap-3 border-danger/40 p-5" data-test="delete-account">
            <div class="flex flex-col gap-1">
                <h2 class="font-display font-semibold text-white">Eliminar la cuenta</h2>
                <p class="text-sm text-ink-muted">Se borra la cuenta con todo lo suyo: abonos, progreso, entregas, comprobantes, monedas, XP y consultas. No se puede deshacer. Para que no entre por un tiempo, mejor pausala.</p>
            </div>
            <flux:modal.trigger name="delete-account">
                <flux:button variant="danger" icon="trash" data-test="delete-account-button">Eliminar cuenta</flux:button>
            </flux:modal.trigger>
        </section>

        <flux:modal name="delete-account" class="max-w-md">
            <form wire:submit="deleteAccount" class="flex flex-col gap-4">
                <flux:heading size="lg">¿Eliminar la cuenta de {{ $user->fullName() }}?</flux:heading>
                <flux:text>Se pierde todo lo suyo y no se puede deshacer.</flux:text>
                <flux:input wire:model="deleteConfirm" :label="'Escribí «'.$user->username.'» para confirmar'" autocomplete="off" data-test="delete-account-confirm" />
                <div class="flex justify-end gap-2">
                    <flux:modal.close><flux:button variant="ghost">Cancelar</flux:button></flux:modal.close>
                    <flux:button variant="danger" type="submit">Eliminar</flux:button>
                </div>
            </form>
        </flux:modal>
    @endif
</div>
