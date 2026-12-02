<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'service' => 'Restaurante Saqsaykuy · Backend API REST',
        'framework' => 'Laravel '.app()->version(),
        'timezone' => config('app.timezone'),
        'endpoints' => [
            'GET /api/health',
            'GET /api/reservations',
            'GET /api/reservations/lookup/{code}',
            'POST /api/reservations',
            'PUT /api/reservations',
            'PATCH /api/reservations (bloquear/desbloquear mesa)',
            'DELETE /api/reservations (cancelación por id+version o code)',
            'GET /api/menu',
            'POST /api/menu',
            'PUT /api/menu/{id}',
            'PATCH /api/menu/{id}/toggle-status',
        ],
    ]);
});
