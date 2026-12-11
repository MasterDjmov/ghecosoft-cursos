<?php

namespace App\Console\Commands;

use App\Models\Course;
use App\Support\CourseScope;
use Illuminate\Console\Command;

/**
 * Los códigos de las micro-misiones que van de muestra en el alcance del curso (D136), uno por renglón: los usa
 * scripts/alcance/salidas.mjs para sacar solo esas capturas. Con --faltan, solo las que todavía no tienen captura.
 */
class CourseScopeSamples extends Command
{
    protected $signature = 'app:course-scope {slug : El slug del curso} {--faltan : Solo las que no tienen captura}';

    protected $description = 'Lista las micro-misiones de muestra del alcance de un curso (D136)';

    public function handle(): int
    {
        $course = Course::where('slug', $this->argument('slug'))->first();
        if (! $course) {
            $this->error('No hay un curso con ese slug.');

            return self::FAILURE;
        }

        foreach (CourseScope::build($course)['units'] as $unit) {
            foreach ($unit['samples'] as $sample) {
                if ($sample['code'] && (! $this->option('faltan') || ($sample['result']['type'] ?? null) !== 'capture')) {
                    $this->line($sample['code']);
                }
            }
        }

        return self::SUCCESS;
    }
}
