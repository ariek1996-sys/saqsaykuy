<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('reservations')) {
            return;
        }

        Schema::create('reservations', function (Blueprint $table) {
            $table->string('id', 64)->primary();
            $table->string('name', 80);
            $table->string('phone', 20);
            $table->char('date', 10);
            $table->char('time', 5);
            $table->unsignedSmallInteger('duration');
            $table->unsignedTinyInteger('guests');
            $table->unsignedTinyInteger('table_id');
            $table->string('notes', 250)->default('');
            $table->string('status', 16)->default('confirmed');
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();

            $table->index(['date', 'table_id', 'status'], 'idx_reservation_day_table');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservations');
    }
};
