
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_simulasi', function (Blueprint $table) {
            $table->id();

            // Relasi ke perencanaan dan alternatif paket
            $table->unsignedBigInteger('id_perencanaan');
            $table->unsignedBigInteger('id_alternatif');

            // Pengguna yang menjalankan simulasi
            $table->unsignedBigInteger('id_pengguna')->nullable();

            // Nama skenario simulasi
            $table->string('nama_skenario', 150)->nullable();

            // Snapshot data paket dan hasil perhitungan
            $table->json('data_snapshot');

            // Waktu simulasi disimpan
            $table->timestamps();

            $table->index('id_perencanaan');
            $table->index('id_alternatif');
            $table->index('id_pengguna');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_simulasi');
    }
};
