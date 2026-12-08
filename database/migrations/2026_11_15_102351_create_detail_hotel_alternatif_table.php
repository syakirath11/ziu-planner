
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('detail_hotel_alternatif', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_alternatif')
                ->constrained('alternatif_paket')
                ->cascadeOnDelete();

            $table->foreignId('id_penawaran_hotel')
                ->nullable()
                ->constrained('penawaran_hotel')
                ->nullOnDelete();

            // Snapshot informasi hotel
            $table->string('jenis_lokasi', 50);
            $table->string('nama_hotel', 150);
            $table->string('nama_vendor', 150)->nullable();
            $table->string('lokasi_hotel', 100)->nullable();

            // Periode harga yang digunakan
            $table->string('periode_harga', 100)->nullable();

            $table->unsignedInteger('jumlah_malam')->default(1);

            $table->string('mata_uang', 10)->default('SAR');

            // Harga per kamar per malam
            $table->decimal('harga_quad', 15, 2)->default(0);
            $table->decimal('harga_triple', 15, 2)->default(0);
            $table->decimal('harga_double', 15, 2)->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detail_hotel_alternatif');
    }
};
