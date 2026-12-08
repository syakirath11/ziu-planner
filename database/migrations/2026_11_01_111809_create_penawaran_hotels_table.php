<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penawaran_hotel', function (Blueprint $table) {
            $table->id();

            $table->string('nama_hotel');
            $table->string('nama_vendor');
            $table->string('lokasi_hotel');

            $table->date('tanggal_penawaran');

            $table->string('mata_uang', 10)->default('SAR');

            $table->json('data_periode_harga');

            $table->date('berlaku_sampai')->nullable();

            $table->enum('status_penawaran', [
                'aktif',
                'tidak_aktif',
                'kedaluwarsa',
            ])->default('aktif');

            $table->foreignId('id_pengguna')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penawaran_hotel');
    }
};