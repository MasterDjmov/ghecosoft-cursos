{{-- Ver una imagen en grande, entera: cualquier imagen con x-on:click="$dispatch('zoom-image', { src: '…' })". Va una sola vez por página.
     Con { gallery: 'nombre', src } recorre todas las imágenes de la página que tengan data-zoom-gallery="nombre"
     (data-zoom-src y data-zoom-caption): flechas en pantalla y ← → del teclado (Admin → Escenas, para revisarlas de a una). --}}
<div wire:ignore x-data="{
        src: null, caption: '', list: [], i: 0,
        open(detail) {
            this.list = detail.gallery
                ? [...document.querySelectorAll(`[data-zoom-gallery='${detail.gallery}']`)].map((el) => ({ src: el.dataset.zoomSrc, caption: el.dataset.zoomCaption ?? '' }))
                : [];
            this.i = Math.max(0, this.list.findIndex((item) => item.src === detail.src));
            this.show(this.list.length ? this.list[this.i] : { src: detail.src, caption: detail.caption ?? '' });
        },
        show(item) { this.src = item.src; this.caption = item.caption; },
        go(step) {
            if (this.list.length < 2) return;
            this.i = (this.i + step + this.list.length) % this.list.length;
            this.show(this.list[this.i]);
        },
    }"
    x-on:zoom-image.window="open($event.detail)" x-on:keydown.escape.window="src = null"
    x-on:keydown.arrow-right.window="src && go(1)" x-on:keydown.arrow-left.window="src && go(-1)"
    x-show="src" style="display: none" x-transition.opacity x-on:click="src = null" role="dialog" aria-modal="true" aria-label="Imagen en grande"
    class="fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center gap-3 bg-[#05070d]/90 p-4 sm:p-8" data-test="image-lightbox">
    <img :src="src" alt="" class="max-h-[calc(100%-3rem)] min-h-0 max-w-full rounded-xl border border-outline object-contain shadow-2xl">
    <p x-show="caption || list.length > 1" class="shrink-0 rounded-md bg-surface/80 px-3 py-1 text-center font-mono text-sm text-white" x-on:click.stop data-test="image-lightbox-caption">
        <span x-text="caption"></span>
        <span x-show="list.length > 1" class="text-ink-muted" x-text="` · ${i + 1} de ${list.length}`"></span>
    </p>
    <button type="button" class="absolute right-4 top-4 rounded-full bg-surface/80 p-2 text-white hover:bg-surface" aria-label="Cerrar">
        <flux:icon name="x-mark" />
    </button>
    <template x-if="list.length > 1">
        <div>
            <button type="button" x-on:click.stop="go(-1)" class="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-surface/80 p-3 text-white hover:bg-surface sm:left-4" aria-label="Anterior" data-test="image-lightbox-prev">
                <flux:icon name="chevron-left" />
            </button>
            <button type="button" x-on:click.stop="go(1)" class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-surface/80 p-3 text-white hover:bg-surface sm:right-4" aria-label="Siguiente" data-test="image-lightbox-next">
                <flux:icon name="chevron-right" />
            </button>
        </div>
    </template>
</div>
