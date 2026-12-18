<?php

namespace App\Http\Controllers;

use App\Services\SecurityWatch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Recibe lo que la caja de un ejecutor del navegador bloqueó (resources/js/security-report.js) y lo registra con
 * SecurityWatch, que avisa al administrador. Lo manda el navegador de quien ejecutaba, con su sesión.
 */
class SecurityReportController extends Controller
{
    public function __invoke(Request $request, SecurityWatch $watch): JsonResponse
    {
        $data = $request->validate([
            'language' => ['required', 'string', 'max:30'],
            'api' => ['required', 'string', 'max:60'],
            'page' => ['nullable', 'string', 'max:1000'],
            'code' => ['nullable', 'string', 'max:20000'],
        ]);
        $watch->blocked($request->user(), $data['language'], $data['api'], $data['page'] ?? null, $data['code'] ?? null);

        return response()->json(['ok' => true]);
    }
}
