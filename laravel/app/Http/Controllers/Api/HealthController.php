<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::connection()->getPdo();
            $dbDriver = DB::connection()->getDriverName();
            $dbName = DB::connection()->getDatabaseName();

            return response()->json([
                'ok' => true,
                'service' => 'Restaurante Saqsaykuy API',
                'framework' => 'Laravel '.app()->version(),
                'php' => PHP_VERSION,
                'timezone' => config('app.timezone'),
                'database' => [
                    'driver' => $dbDriver,
                    'name' => $dbName,
                    'connected' => true,
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'service' => 'Restaurante Saqsaykuy API',
                'framework' => 'Laravel '.app()->version(),
                'error' => 'No se pudo conectar a la base de datos. Verifica que MySQL esté iniciado en XAMPP.',
            ], 503);
        }
    }
}
