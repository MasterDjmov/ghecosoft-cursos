<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SettingsSeeder::class,
            LevelSeeder::class,
            UserSeeder::class,
            PythonCourseSeeder::class,
            CCourseSeeder::class,
            CppCourseSeeder::class,
            JavaCourseSeeder::class,
            PhpCourseSeeder::class,
            HtmlCourseSeeder::class,
            EnglishCoursesSeeder::class,
            AsmCourseSeeder::class,
            CsharpCourseSeeder::class,
            JavascriptCourseSeeder::class,
            TypescriptCourseSeeder::class,
            ReactCourseSeeder::class,
            ReactNativeCourseSeeder::class,
            X86CourseSeeder::class,
            GitCourseSeeder::class,
            NodeCourseSeeder::class,
            VideojuegosCourseSeeder::class,
            UpcomingCoursesSeeder::class,
            DemoEnrollmentSeeder::class,
            DemoTeacherSeeder::class,
            DemoHeroesSeeder::class,
        ]);

        // Los ítems de ejemplo del juego (D90), después de los cursos.
        Artisan::call('app:game-items');
    }
}
