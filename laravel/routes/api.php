<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\MenuProductController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::prefix('reservations')->group(function (): void {
    Route::get('/', [ReservationController::class, 'index']);
    Route::get('/lookup/{code}', [ReservationController::class, 'lookup']);
    Route::post('/', [ReservationController::class, 'store']);
    Route::put('/', [ReservationController::class, 'update']);
    Route::patch('/', [ReservationController::class, 'toggleTableBlock']);
    Route::delete('/', [ReservationController::class, 'destroy']);
});

Route::prefix('menu')->group(function (): void {
    Route::get('/', [MenuProductController::class, 'index']);
    Route::post('/', [MenuProductController::class, 'store']);
    Route::put('/{id}', [MenuProductController::class, 'update']);
    Route::patch('/{id}/toggle-status', [MenuProductController::class, 'toggleStatus']);
});
