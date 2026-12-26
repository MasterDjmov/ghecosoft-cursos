<?php

namespace App\Console\Commands;

use App\Models\Course;
use App\Models\GlossaryTerm;
use App\Support\Glossary;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Carga de una vez los retratos de la compañía y del bestiario en el Diccionario general (lo mismo que
 * subirlos uno por uno en Admin → Diccionario). Reconoce los archivos por el nombre: personaje_mia.jpeg,
 * slime.png… Los cursos que usan el mismo personaje (el mismo nombre) toman ese retrato.
 * También los fondos 16:9 de los mundos: mundo_codigo (el Mundo del Código, world.name del General) y
 * mundo_<líder> (mundo_ofidia, mundo_maese_ferrum…: la región del curso de esa líder, world.region).
 * Con --figuras, los personajes de cuerpo entero (Mis Crónicas, D80): kira, mia, bron, zed, el profe, las
 * criaturas y las líderes por su nombre (ofidia, maese ferrum, tesla…), como segunda imagen del término.
 * Las criaturas propias de un curso también van por su nombre: liche_de_las_importaciones, hidra_vectorial…
 */
#[Signature('app:glossary-portraits {path : Carpeta con las imágenes} {--apply : Guardar (sin esto, solo muestra qué haría)} {--figuras : Son personajes de cuerpo entero}')]
#[Description('Carga los retratos de personajes y criaturas, y los fondos de los mundos, en el Diccionario')]
class GlossaryPortraits extends Command
{
    /** Nombre del archivo (sin extensión) → clave del Diccionario. */
    public const FILES = [
        'personaje_kira' => 'hero.name',
        'personaje_elprofe' => 'mentor.name',
        'personaje_mia' => 'companion.theory',
        'personaje_bron' => 'companion.uses',
        'personaje_zed' => 'companion.errors',
        'personaje_gremio' => 'companion.guild',
        'slime' => 'beast.slime',
        'goblin' => 'beast.goblin',
        'esqueleto' => 'beast.skeleton',
        'orco' => 'beast.orc',
        'ogro' => 'beast.ogre',
        'troll' => 'beast.troll',
        'dragon' => 'beast.dragon',
    ];

    /** Con --figuras: el nombre del archivo de cuerpo entero → clave (las líderes se buscan por su nombre). */
    public const FIGURES = [
        'kira' => 'hero.name', 'el_profe' => 'mentor.name', 'mia' => 'companion.theory', 'bron' => 'companion.uses',
        'zed' => 'companion.errors', 'gremio' => 'companion.guild', 'slime' => 'beast.slime', 'goblin' => 'beast.goblin',
        'esqueleto' => 'beast.skeleton', 'orco' => 'beast.orc', 'ogro' => 'beast.ogre', 'troll' => 'beast.troll', 'dragon' => 'beast.dragon',
    ];

    public function handle(Glossary $glossary): int
    {
        $folder = rtrim((string) $this->argument('path'), '/');
        $figures = (bool) $this->option('figuras');
        $column = $figures ? 'figure_path' : 'icon_path';
        $images = collect(glob($folder.'/*.{jpg,jpeg,png,webp}', GLOB_BRACE))
            ->keyBy(fn ($path) => Str::slug(pathinfo($path, PATHINFO_FILENAME), '_'));
        if ($images->isEmpty()) {
            $this->error("No hay imágenes en {$folder}.");

            return self::FAILURE;
        }

        // mundo_<líder> → la región del curso cuya líder (mentor.name) se llama así.
        $regions = GlossaryTerm::where('key', 'mentor.name')->whereNotNull('course_id')->get()
            ->mapWithKeys(fn (GlossaryTerm $mentor) => ['mundo_'.Str::slug($mentor->singular, '_') => $mentor->course_id]);

        $leaders = GlossaryTerm::where('key', 'mentor.name')->whereNotNull('course_id')->get()
            ->mapWithKeys(fn (GlossaryTerm $mentor) => [Str::slug($mentor->singular, '_') => $mentor->course_id]);

        // Las criaturas propias de un curso, por su nombre (liche_de_las_importaciones): las comunes van por FILES, al General.
        $beasts = GlossaryTerm::where('key', 'like', 'beast.%')->whereNotNull('course_id')->whereNotIn('key', self::FILES)->get()
            ->mapWithKeys(fn (GlossaryTerm $beast) => [Str::slug($beast->singular, '_') => [$beast->key, $beast->course_id]]);

        $rows = [];
        foreach ($images as $name => $path) {
            // Las líderes por su nombre («maesse ferrum» también vale por «maese ferrum»).
            $leader = $leaders[str_replace('maesse', 'maese', $name)] ?? null;
            [$key, $courseId] = match (true) {
                $figures && $leader !== null => ['mentor.name', $leader],
                isset($beasts[$name]) => $beasts[$name],
                $figures => [self::FIGURES[$name] ?? null, null],
                $name === 'mundo_codigo' => ['world.name', null],
                // D110: el retrato redondo de una líder también va por su nombre (axon.jpeg).
                $leader !== null => ['mentor.name', $leader],
                isset($regions[$name]) => ['world.region', $regions[$name]],
                default => [self::FILES[$name] ?? null, null],
            };
            if (! $key) {
                $rows[] = [basename($path), '—', str_starts_with($name, 'mundo_') ? 'fondo de un personaje: todavía no se usa, se saltea' : 'no lo reconozco: se saltea'];

                continue;
            }
            if (filesize($path) > config('uploads.image.max_kb') * 1024) {
                $rows[] = [basename($path), $key, 'pesa más de '.config('uploads.image.max_kb').' KB: se saltea'];

                continue;
            }

            $course = $courseId ? Course::find($courseId) : null;
            $term = GlossaryTerm::firstOrNew(['key' => $key, 'course_id' => $courseId]);
            $resolved = $glossary->resolve($key, $course);
            $what = $key.' ('.$resolved['singular'].($course ? ' · '.Str::before($course->title, ':') : '').')';
            $rows[] = [basename($path), $what, $term->{$column} ? 'reemplaza la imagen' : 'imagen nueva'];
            if (! $this->option('apply')) {
                continue;
            }

            if (! $term->exists) {
                $term->fill(['singular' => $resolved['singular'], 'plural' => $resolved['plural'], 'gender' => $resolved['gender']]);
            }
            if ($term->{$column}) {
                Storage::disk('public')->delete($term->{$column});
            }
            $extension = Str::lower(pathinfo($path, PATHINFO_EXTENSION)) === 'jpeg' ? 'jpg' : Str::lower(pathinfo($path, PATHINFO_EXTENSION));
            $term->{$column} = 'glossary/'.Str::uuid().'.'.$extension;
            Storage::disk('public')->put($term->{$column}, file_get_contents($path));
            $term->save();
            Glossary::flush($courseId);
        }

        $this->table(['Archivo', 'Personaje', ''], $rows);
        if ($this->option('apply')) {
            Glossary::flush(null);
            $this->info('Listo: imágenes cargadas en el Diccionario.');
        } else {
            $this->comment('Para guardar, repetí el comando con --apply.');
        }

        return self::SUCCESS;
    }
}
