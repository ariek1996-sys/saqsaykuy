<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('table_blocks')) {
            return;
        }

        Schema::create('table_blocks', function (Blueprint $table) {
            $table->unsignedTinyInteger('table_id')->primary();
            $table->string('reason', 120)->default('Bloqueada por administración');
            $table->timestamp('blocked_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('table_blocks');
    }
};
