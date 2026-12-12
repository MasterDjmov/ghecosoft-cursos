@props(['character'])

{{-- La cara de un personaje en la portada. Protagonistas, líderes y el jugador, con su medallón entero (redondo, con
     su anillo); el resto, cuadrado. Con `bust`, la imagen es de cuerpo entero (Enciclopedia) y se muestra solo la
     cabeza y los hombros. --}}
@php($medallion = $character['medallion'] ?? false)
<div {{ $attributes->class(['relative size-28 shrink-0 overflow-hidden bg-surface-lowest transition hover:scale-105', 'rounded-full' => $medallion, 'rounded-xl ring-2' => ! $medallion]) }}>
    <img src="{{ $character['image'] }}" alt="{{ $character['name'] }}" loading="lazy"
        @class([
            'absolute top-[-11%] left-[-95%] w-[290%] max-w-none' => $character['bust'],
            'size-full object-cover' => ! $character['bust'],
        ])>
</div>
