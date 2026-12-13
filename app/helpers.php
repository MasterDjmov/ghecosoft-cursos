<?php

use App\Models\Course;
use App\Support\Glossary;

if (! function_exists('term')) {
    /** Nombre narrativo de una clave del diccionario: term('coin.course', $course, 3) → "escamas". */
    function term(string $key, ?Course $course = null, int $count = 1): string
    {
        return app(Glossary::class)->term($key, $course, $count);
    }
}

if (! function_exists('img_url')) {
    /**
     * La dirección de una imagen de public/ con su versión: img_url('img/personajes/gheco.webp') →
     * …/img/personajes/gheco.webp?v=1765500000 (la fecha del archivo). Producción está detrás de Cloudflare, que
     * guarda las imágenes 7 días: al reemplazar una con el mismo nombre, la versión cambia y se pide la nueva.
     */
    function img_url(string $path): string
    {
        $path = ltrim($path, '/');
        $time = @filemtime(public_path($path));

        return asset($path).($time ? '?v='.$time : '');
    }
}
