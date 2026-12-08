<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hotel', function (Blueprint $table) {
            $table->id();
            $table->string('nama_hotel');
            $table->string('lokasi_hotel');
            $table->unsignedTinyInteger('bintang')->nullable();
            $table->timestamps();

            $table->unique(
                ['nama_hotel', 'lokasi_hotel'],
                'hotel_nama_lokasi_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotel');
    }
};