<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penawaran_penerbangan', function (Blueprint $table) {
            $table->id();

            $table->foreignId('id_pengguna')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('nama_maskapai', 100);
            $table->string('kode_penawaran', 100)->nullable();

            $table->date('tanggal_keberangkatan');
            $table->date('tanggal_kepulangan');

            $table->unsignedInteger('durasi_hari');
            $table->unsignedInteger('jumlah_seat');

            $table->decimal('harga_tiket', 15, 2);

            $table->date('berlaku_sampai')->nullable();

            $table->enum('status_dp', [
                'belum_dp',
                'dp',
                'lunas',
            ])->default('belum_dp');

            $table->text('catatan')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penawaran_penerbangan');
    }
};