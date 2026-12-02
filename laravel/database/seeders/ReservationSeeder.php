<?php

namespace Database\Seeders;

use App\Models\Reservation;
use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Database\Seeder;

class ReservationSeeder extends Seeder
{
    public function run(): void
    {
        $tomorrow = (new DateTimeImmutable('tomorrow', new DateTimeZone('America/Lima')))->format('Y-m-d');

        $demo = [
            [
                'id' => 'demo-laravel-001',
                'name' => 'Valeria Mendoza',
                'phone' => '987654321',
                'date' => $tomorrow,
                'time' => '20:00',
                'duration' => 90,
                'guests' => 4,
                'table_id' => 3,
                'notes' => 'Aniversario · Mesa en salón',
                'status' => 'confirmed',
                'version' => 1,
            ],
            [
                'id' => 'demo-laravel-002',
                'name' => 'Carlos Rodríguez',
                'phone' => '999888777',
                'date' => $tomorrow,
                'time' => '13:30',
                'duration' => 60,
                'guests' => 2,
                'table_id' => 2,
                'notes' => 'Preferencia terraza',
                'status' => 'confirmed',
                'version' => 1,
            ],
        ];

        foreach ($demo as $row) {
            Reservation::updateOrCreate(['id' => $row['id']], $row);
        }
    }
}
