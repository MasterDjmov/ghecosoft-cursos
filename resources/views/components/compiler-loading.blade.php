{{-- Mientras se baja el compilador la primera vez (el estado empieza con «Cargando»): Gheco avisa en una ventana grande,
     encima de todo, que hay que esperar; en una compu lenta nadie se queda mirando sin saber si anda. Se cierra sola cuando
     termina de bajar. Aparece a los 300 ms, para no parpadear cuando ya estaba guardado. Vive dentro de un
     x-data="codeRunner(...)" (usa running y status); x-teleport la saca al body para que ningún contenedor la recorte. --}}
<template x-teleport="body">
    <div x-data="{ shown: false, timer: null }"
        x-effect="const loading = running && /^Cargando/.test(status ?? '');
            if (loading && ! shown && ! timer) timer = setTimeout(() => { shown = true; timer = null }, 300);
            if (! loading) { clearTimeout(timer); timer = null; shown = false }"
        x-show="shown" x-cloak x-transition.opacity.duration.200ms
        class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        role="status" aria-live="polite" data-test="compiler-loading">
        <div class="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-primary/50 bg-surface p-6 text-center shadow-[0_0_40px_-6px] shadow-primary/50">
            <img src="{{ img_url('img/personajes/gheco.webp') }}" alt="Gheco" class="size-28 rounded-2xl object-contain motion-safe:animate-bounce">
            <div class="space-y-2">
                <p class="text-lg font-semibold text-ink">Aguardá un momento: estoy preparando todo para ejecutar tu código.</p>
                <p class="text-sm text-ink-muted">La primera vez tarda un poco porque se descarga (en una compu o una conexión lenta, puede ser más de un minuto). Después queda guardado y arranca enseguida. No hace falta tocar nada: esta ventana se cierra sola.</p>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-primary/15">
                <div class="h-full w-1/3 rounded-full bg-primary-bright motion-safe:animate-[loading-bar_1.4s_ease-in-out_infinite]"></div>
            </div>
            <p class="font-mono text-xs text-primary-bright" x-text="status"></p>
        </div>
    </div>
</template>
