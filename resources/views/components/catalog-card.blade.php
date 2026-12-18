@props(['course', 'nodes' => 0, 'hero' => null, 'scenes' => null])

{{-- Tarjeta del catálogo (Mundos y landing). "Próximamente" lleva la portada y el temario, sin entrar.
     Con $hero (['name', 'title', 'image']), el protagonista del curso ocupa el lugar del logo grande.
     Con $scenes (la landing: hasta 5 escenas al azar, [['url', 'title']]), el visor pasa por las escenas al pararse encima
     (o al tocarlo), cada escena se agranda al tocarla, y la descripción y el temario quedan plegados. --}}
@php($upcoming = $course->isUpcoming())
@php($folded = $hero && $scenes !== null)
@php($inline = fn (string $text) => Str::inlineMarkdown($text, ['html_input' => 'escape', 'allow_unsafe_links' => false]))
<article {{ $attributes->class(['panel flex flex-col overflow-hidden', 'border-dashed' => $upcoming]) }} data-test="catalog-{{ $course->slug }}">
    @if ($upcoming && $course->coverUrl())
        <div class="relative h-32 overflow-hidden">
            <img src="{{ $course->coverUrl() }}" alt="" class="size-full object-cover opacity-80">
            <div class="absolute inset-0 bg-linear-to-t from-surface-low to-transparent"></div>
        </div>
    @endif

    <div class="flex flex-1 flex-col gap-4 p-5">
        @if ($hero)
            <div class="flex items-center gap-3">
                <x-course-logo :course="$course" size="size-14" />
                <div class="flex min-w-0 flex-col gap-0.5">
                    <h3 class="font-display text-lg leading-tight font-semibold text-white">{{ $course->title }}</h3>
                    <p class="font-mono text-[11px] text-ink-muted">
                        {{ $course->language->label() }} · {{ $course->level->label() }}@unless ($upcoming) · {{ $nodes }} {{ term('node', $course, $nodes) }}@endunless
                    </p>
                </div>
            </div>
            @if ($folded && $scenes)
                @include('components.catalog-card.scene-viewer')
            @else
                <div class="relative aspect-[4/3] overflow-hidden rounded-lg border border-outline bg-surface-lowest">
                    <img src="{{ $hero['image'] }}" alt="{{ $hero['name'] }}" class="size-full object-cover" loading="lazy" draggable="false">
                    <div class="absolute inset-0 bg-gradient-to-t from-surface-lowest via-transparent to-transparent"></div>
                    <div class="absolute inset-x-2 bottom-2 rounded-md border border-primary-bright/30 bg-surface-lowest/85 px-2.5 py-1.5 text-xs text-ink backdrop-blur">
                        <strong class="text-white">{{ $hero['name'] }}</strong> · {{ $hero['title'] }}
                    </div>
                    @if ($upcoming)
                        <span class="absolute top-2 right-2 rounded border border-secondary-bright/40 bg-surface-lowest/85 px-2 py-0.5 font-mono text-[11px] text-secondary-bright">Próximamente</span>
                    @endif
                </div>
            @endif
            @if ($course->short_description && ! $folded)
                <p class="text-sm text-ink-muted">{{ $course->short_description }}</p>
            @endif
        @else
            <div class="flex items-start justify-between gap-3">
                <x-course-logo :course="$course" size="size-50 max-w-full" />
                @if ($upcoming)
                    <span class="rounded border border-secondary-bright/40 px-2 py-0.5 font-mono text-[11px] text-secondary-bright">Próximamente</span>
                @endif
            </div>

            <div class="flex flex-col gap-1">
                <h3 class="font-display text-lg font-semibold text-white">{{ $course->title }}</h3>
                <p class="font-mono text-[11px] text-ink-muted">
                    {{ $course->language->label() }} · {{ $course->level->label() }}@unless ($upcoming) · {{ $nodes }} {{ term('node', $course, $nodes) }}@endunless
                </p>
                @if ($course->short_description)
                    <p class="text-sm text-ink-muted">{{ $course->short_description }}</p>
                @endif
            </div>
        @endif

        @php($items = $course->syllabusItems())
        @php($paths = $course->paths)
        @if ($items)
            <div class="flex flex-col gap-1" @if ($folded) x-data="{ open: false }" @endif>
                @if ($folded)
                    <button type="button" x-on:click="open = ! open" x-bind:aria-expanded="open"
                            class="tech-label flex items-center justify-between gap-2 rounded-md border border-outline px-3 py-2 transition hover:border-primary-bright/50 hover:text-primary-bright"
                            data-test="fold-{{ $course->slug }}">
                        <span>{{ $upcoming ? 'Qué se va a dar' : 'Temario' }} · {{ count($items) }} {{ count($items) === 1 ? 'tema' : 'temas' }}</span>
                        <flux:icon name="chevron-down" variant="micro" class="transition" x-bind:class="open && 'rotate-180'" />
                    </button>
                @else
                    <p class="tech-label">{{ $upcoming ? 'Qué se va a dar' : 'Temario' }}</p>
                @endif
                <div class="flex flex-col gap-1" @if ($folded) x-show="open" x-collapse x-cloak @endif>
                @if ($folded && $course->short_description)
                    <p class="pt-1 text-sm text-ink-muted">{{ $course->short_description }}</p>
                @endif
                <ul class="flex flex-col gap-0.5 text-sm text-ink">
                    @foreach (array_slice($items, 0, 5) as $item)
                        <li class="flex gap-2"><span class="text-primary-bright">›</span> <span class="syllabus-item">{!! $inline($item) !!}</span></li>
                    @endforeach
                </ul>
                <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                    @php($more = max(0, count($items) - 5))
                    @if ($more || $paths->isNotEmpty())
                        <span class="text-xs text-ink-muted">
                            {{ $more ? 'y '.$more.' '.($more === 1 ? 'tema' : 'temas').' más' : '' }}{{ $more && $paths->isNotEmpty() ? ' · ' : '' }}{{ $paths->isNotEmpty() ? '+ '.$paths->count().' '.($paths->count() === 1 ? 'Senda opcional' : 'Sendas opcionales') : '' }}
                        </span>
                    @endif
                    <flux:modal.trigger :name="'syllabus-'.$course->slug">
                        <flux:button size="xs" icon="list-bullet" class="ms-auto" data-test="syllabus-{{ $course->slug }}">Ver temario</flux:button>
                    </flux:modal.trigger>
                </div>
                </div>
            </div>

            <flux:modal :name="'syllabus-'.$course->slug" class="w-full max-w-lg">
                <div class="flex flex-col gap-5">
                    <div class="flex items-center gap-3">
                        <x-course-logo :course="$course" size="size-20" />
                        <div class="flex flex-col gap-0.5">
                            <flux:heading size="lg">{{ $course->title }}</flux:heading>
                            <p class="font-mono text-[11px] text-ink-muted">
                                {{ $course->language->label() }} · {{ $course->level->label() }}@unless ($upcoming) · {{ $nodes }} {{ term('node', $course, $nodes) }}@endunless
                            </p>
                        </div>
                    </div>

                    <div class="flex flex-col gap-2">
                        <p class="tech-label">{{ $upcoming ? 'Qué se va a dar' : 'Temario' }}</p>
                        <ol class="flex flex-col gap-1.5 text-sm text-ink">
                            @foreach ($items as $item)
                                <li class="flex gap-3"><span class="w-5 shrink-0 text-end font-mono text-xs leading-5 text-primary-bright">{{ $loop->iteration }}</span> <span class="syllabus-item">{!! $inline($item) !!}</span></li>
                            @endforeach
                        </ol>
                    </div>

                    @if ($paths->isNotEmpty())
                        <div class="flex flex-col gap-2 rounded-lg border border-dashed border-secondary-bright/40 p-4">
                            <p class="tech-label text-secondary-bright!">Opcionales · Sendas</p>
                            <p class="text-xs text-ink-muted">Especializaciones que se abren con {{ term('coin.wildcard', null, 2) }}, que se ganan con las tareas optativas. No hacen falta para terminar el curso.</p>
                            <ul class="flex flex-col gap-1.5 text-sm">
                                @foreach ($paths as $path)
                                    @php([$pathName, $pathTopic] = array_pad(explode(': ', $path->title, 2), 2, null))
                                    <li class="flex gap-2">
                                        <span class="text-secondary-bright">✦</span>
                                        <span><span class="font-medium text-white">{{ $pathName }}</span>@if ($pathTopic)<span class="text-ink-muted"> — {{ $pathTopic }}</span>@endif</span>
                                    </li>
                                @endforeach
                            </ul>
                        </div>
                    @endif

                    <div class="flex justify-end">
                        <flux:modal.close><flux:button variant="ghost" size="sm">Cerrar</flux:button></flux:modal.close>
                    </div>
                </div>
            </flux:modal>
        @endif

        <div class="mt-auto flex flex-wrap gap-2 pt-1">
            {{ $slot }}
        </div>
    </div>
</article>
