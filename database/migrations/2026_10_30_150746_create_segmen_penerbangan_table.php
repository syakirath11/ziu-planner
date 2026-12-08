<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('segmen_penerbangan', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_penawaran_penerbangan')
                ->constrained('penawaran_penerbangan')
                ->cascadeOnDelete();

            $table->unsignedInteger('urutan');

            $table->string('bandara_asal', 10);
            $table->string('bandara_tujuan', 10);

            $table->string('nomor_penerbangan', 50)->nullable();

            $table->dateTime('tanggal_berangkat')->nullable();
            $table->dateTime('tanggal_tiba')->nullable();

            $table->timestamps();

            $table->unique([
                'id_penawaran_penerbangan',
                'urutan',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('segmen_penerbangan');
    }
};