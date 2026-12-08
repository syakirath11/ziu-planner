<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alternatif_paket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_perencanaan')
                ->constrained('perencanaan_paket')
                ->cascadeOnDelete();
            $table->string('nama_alternatif');
            $table->text('deskripsi')->nullable();
            $table->decimal('kurs_sar', 15, 2)->default(0);

            // Nilai 'perlu_revisi' ditambahkan oleh migration 2026_11_29_094711.
            $table->enum('status_persetujuan', [
                'draft', 'diajukan', 'disetujui', 'ditolak',
            ])->default('draft');

            $table->decimal('total_biaya_quad', 15, 2)->default(0);
            $table->decimal('total_biaya_triple', 15, 2)->default(0);
            $table->decimal('total_biaya_double', 15, 2)->default(0);
            $table->decimal('harga_jual_quad', 15, 2)->default(0);
            $table->decimal('harga_jual_triple', 15, 2)->default(0);
            $table->decimal('harga_jual_double', 15, 2)->default(0);
            $table->unsignedInteger('urutan')->default(1);

            // catatan_revisi, diajukan_at, diputuskan_at ditambahkan
            // oleh migration 2026_11_24 dan 2026_11_29.
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alternatif_paket');
    }
};