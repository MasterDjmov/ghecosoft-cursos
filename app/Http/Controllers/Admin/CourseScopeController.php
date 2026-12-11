<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Language;
use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Support\CourseScope;
use Illuminate\View\View;

/** El alcance del curso en imágenes, listo para «Guardar como PDF» desde el navegador (D136); los de inglés no. */
class CourseScopeController extends Controller
{
    public function __invoke(Course $course): View
    {
        abort_if($course->language === Language::English, 404); // Las Crónicas en Inglés no llevan alcance (D136).

        return view('admin.course-scope', CourseScope::build($course));
    }
}
