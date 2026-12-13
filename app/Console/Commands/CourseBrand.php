<?php

namespace App\Console\Commands;

use App\Models\Course;
use App\Models\GlossaryTerm;
use App\Support\Glossary;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/**
 * Carga el logo del curso y el de su moneda desde una carpeta (logo.webp y moneda.webp), lo mismo que subirlos en
 * *Admin → Cursos* y en el diccionario: sirve para dejarlos iguales en local y en producción.
 */
class CourseBrand extends Command
{
    protected $signature = 'app:course-brand {slug : El slug del curso} {path : La carpeta con logo.webp y moneda.webp}';

    protected $description = 'Carga el logo del curso y el de su moneda desde una carpeta';

    public function handle(): int
    {
        $course = Course::where('slug', $this->argument('slug'))->first();
        $folder = rtrim((string) $this->argument('path'), '/');
        if (! $course || ! is_file("{$folder}/logo.webp") || ! is_file("{$folder}/moneda.webp")) {
            $this->error('Falta el curso, o logo.webp y moneda.webp en esa carpeta.');

            return self::FAILURE;
        }

        // El nombre lleva el contenido (sha1): Cloudflare guarda las imágenes 7 días, y uno nuevo se pide de nuevo.
        $disk = Storage::disk('public');
        $logo = "cursos/logos/{$course->slug}-".substr((string) sha1_file("{$folder}/logo.webp"), 0, 10).'.webp';
        $disk->put($logo, (string) file_get_contents("{$folder}/logo.webp"));
        if ($course->logo && $course->logo !== $logo) {
            $disk->delete($course->logo);
        }
        $course->update(['logo' => $logo]);

        $coin = "glossary/{$course->slug}-coin-".substr((string) sha1_file("{$folder}/moneda.webp"), 0, 10).'.webp';
        $disk->put($coin, (string) file_get_contents("{$folder}/moneda.webp"));
        $terms = GlossaryTerm::where('course_id', $course->id)->where('key', 'coin.course');
        foreach ($terms->pluck('icon_path')->filter(fn ($old) => $old !== $coin && str_starts_with($old, "glossary/{$course->slug}-coin")) as $old) {
            $disk->delete($old);
        }
        $terms->update(['icon_path' => $coin]);
        Glossary::flush($course->id);

        $this->info("Listo: logo y moneda de {$course->title}.");

        return self::SUCCESS;
    }
}
