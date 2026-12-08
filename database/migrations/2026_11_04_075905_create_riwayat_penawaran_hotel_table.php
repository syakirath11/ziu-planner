<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_penawaran_hotel', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_penawaran_hotel')
                ->constrained('penawaran_hotel')
                ->cascadeOnDelete();

            $table->json('data_sebelumnya');
            $table->json('data_perubahan')->nullable();

            $table->string('jenis_perubahan')->nullable();
            $table->foreignId('id_pengguna')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_penawaran_hotel');
    }
};