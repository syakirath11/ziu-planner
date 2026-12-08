<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_penawaran_penerbangan', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_penawaran_penerbangan')
                ->constrained('penawaran_penerbangan')
                ->cascadeOnDelete();

            $table->unsignedInteger('versi');

            $table->json('data_penawaran');

            $table->text('alasan_perubahan')->nullable();

            $table->foreignId('id_pengguna')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->timestamps();

            $table->unique(
            ['id_penawaran_penerbangan', 'versi'],
            'riwayat_penerbangan_versi_unique'
);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_penawaran_penerbangan');
    }
};