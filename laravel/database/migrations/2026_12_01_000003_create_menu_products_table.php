<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('menu_products')) {
            return;
        }

        Schema::create('menu_products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('category', 50);
            $table->decimal('price', 8, 2);
            $table->string('status', 20)->default('disponible');
            $table->string('badge', 80)->default('');
            $table->string('description', 255)->default('');
            $table->string('image', 500)->default('');
            $table->unsignedInteger('orders')->default(0);
            $table->decimal('sales', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_products');
    }
};
