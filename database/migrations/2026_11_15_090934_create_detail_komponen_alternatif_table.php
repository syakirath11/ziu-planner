<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('detail_komponen_alternatif', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_alternatif')
                ->constrained('alternatif_paket')
                ->cascadeOnDelete();

            $table->foreignId('id_komponen_biaya')
                ->nullable()
                ->constrained('komponen_biaya')
                ->nullOnDelete();

            $table->string('nama_komponen', 150);
            $table->string('kategori', 80)->nullable();

            $table->enum('satuan', ['per_jamaah', 'per_grup']);

            $table->enum('mata_uang', ['IDR', 'SAR', 'USD'])
                ->default('IDR');

            $table->decimal('nominal', 15, 2)->default(0);
            $table->text('keterangan')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detail_komponen_alternatif');
    }
};