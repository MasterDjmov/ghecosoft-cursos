{{-- Visor de la tarjeta de la landing (<x-catalog-card :scenes>): primero el protagonista; al pararse encima (o al
     tocarlo) da una vuelta por las escenas, que recién ahí se bajan, y vuelve al rostro (también al sacar el mouse, al
     cambiar de tarjeta en el carrusel o al cerrar la grande). Tocar una escena la agranda (se saca al body: adentro del
     carrusel 3D un `fixed` quedaría atrapado en la tarjeta). Necesita $hero, $scenes, $upcoming y $course. --}}
@php($slides = array_merge([['url' => $hero['image'], 'title' => '']], $scenes))
<div class="relative aspect-[5/4] overflow-hidden rounded-lg border border-outline bg-surface-lowest"
     data-test="scenes-{{ $course->slug }}"
     x-data="{
        slides: @js($slides), i: 0, seen: false, timer: null, big: false,
        calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        init() { if (this.active !== undefined) this.$watch('active', () => this.reset()) },
        play() {
            this.seen = true;
            if (this.i === 0) this.i = 1;
            clearInterval(this.timer);
            // Una vuelta por las escenas y vuelve al rostro.
            if (! this.calm) this.timer = setInterval(() => { if (this.big) return; if (this.i >= this.slides.length - 1) this.reset(); else this.i++ }, 2800);
        },
        stop() { clearInterval(this.timer) },
        reset() { this.stop(); this.i = 0; this.big = false },
        go(k) { this.seen = true; this.i = k },
        step(d) { const n = this.slides.length - 1; this.i = ((this.i - 1 + d + n) % n) + 1 },
        tap() { if (this.i === 0) { this.play() } else { this.stop(); this.big = true; this.$nextTick(() => this.$refs.box.focus()) } },
     }"
     x-on:mouseenter="play()" x-on:mouseleave="if (! big) reset()">
    <button type="button" class="absolute inset-0 cursor-zoom-in" x-on:click="tap()" aria-label="Ver las escenas de {{ $course->title }}">
        @foreach ($slides as $k => $slide)
            <img @if ($k === 0) src="{{ $slide['url'] }}" alt="{{ $hero['name'] }}" @else x-bind:src="seen ? slides[{{ $k }}].url : null" alt="" @endif
                 class="absolute inset-0 size-full object-cover transition-opacity duration-700"
                 x-bind:class="i === {{ $k }} ? 'opacity-100' : 'opacity-0'"
                 loading="lazy" draggable="false">
        @endforeach
    </button>
    <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface-lowest via-transparent to-transparent"></div>

    {{-- Abajo: el protagonista en la primera; en las escenas, los puntitos. --}}
    <div class="pointer-events-none absolute inset-x-2 bottom-2 rounded-md border border-primary-bright/30 bg-surface-lowest/85 px-2.5 py-1.5 text-xs text-ink backdrop-blur"
         x-show="i === 0" x-transition.opacity>
        <strong class="text-white">{{ $hero['name'] }}</strong> · {{ $hero['title'] }}
    </div>
    <div class="absolute inset-x-0 bottom-2 flex justify-center gap-1.5" x-show="i > 0" x-cloak x-transition.opacity>
        @foreach ($scenes as $k => $scene)
            <button type="button" x-on:click="go({{ $k + 1 }})" aria-label="Escena {{ $k + 1 }}"
                    class="h-1.5 rounded-full transition-all"
                    x-bind:class="i === {{ $k + 1 }} ? 'w-5 bg-primary-bright shadow-[0_0_8px_rgb(6_182_212/0.8)]' : 'w-1.5 bg-white/50 hover:bg-white'"></button>
        @endforeach
    </div>

    <span class="pointer-events-none absolute top-2 left-2 flex items-center gap-1 rounded border border-primary-bright/40 bg-surface-lowest/85 px-2 py-0.5 font-mono text-[11px] text-primary-bright"
          x-show="i === 0" x-transition.opacity>
        <flux:icon name="photo" variant="micro" /> {{ count($scenes) }} {{ count($scenes) === 1 ? 'escena' : 'escenas' }}
    </span>
    @if ($upcoming)
        <span class="pointer-events-none absolute top-2 right-2 rounded border border-secondary-bright/40 bg-surface-lowest/85 px-2 py-0.5 font-mono text-[11px] text-secondary-bright">Próximamente</span>
    @endif

    {{-- La escena en grande. --}}
    <template x-teleport="body">
        <div x-show="big" x-cloak x-transition.opacity x-ref="box" tabindex="-1" role="dialog" aria-modal="true" aria-label="Escenas de {{ $course->title }}"
             class="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-black/85 p-4 outline-none backdrop-blur-sm"
             x-on:click.self="reset()" x-on:keydown.escape.stop="reset()"
             x-on:keydown.left.stop.prevent="step(-1)" x-on:keydown.right.stop.prevent="step(1)">
            <div class="relative w-full max-w-5xl">
                <img x-bind:src="big ? slides[i].url : null" alt="" class="w-full rounded-lg border border-primary-bright/40 shadow-[0_0_40px_-6px_rgb(6_182_212/0.5)]">
                @if (count($scenes) > 1)
                    <button type="button" x-on:click="step(-1)" aria-label="Anterior"
                            class="absolute top-1/2 left-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-primary-bright/40 bg-surface-low/90 text-primary-bright hover:bg-primary-bright/15">
                        <flux:icon name="chevron-left" class="size-6" />
                    </button>
                    <button type="button" x-on:click="step(1)" aria-label="Siguiente"
                            class="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-primary-bright/40 bg-surface-low/90 text-primary-bright hover:bg-primary-bright/15">
                        <flux:icon name="chevron-right" class="size-6" />
                    </button>
                @endif
            </div>
            <div class="flex w-full max-w-5xl items-center justify-between gap-3 text-sm">
                <p class="text-ink"><span class="text-ink-muted">{{ Str::before($course->title, ':') }} ·</span> <span x-text="slides[i].title"></span></p>
                <flux:button size="sm" icon="x-mark" x-on:click="reset()">Cerrar</flux:button>
            </div>
        </div>
    </template>
</div>
