<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('alternatif_paket', function (Blueprint $table) {
            $table->decimal('harga_tiket', 15, 2)->nullable()->after('kurs_sar');
        });

        Schema::create('revisi_harga_paket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_alternatif')
                ->constrained('alternatif_paket')
                ->cascadeOnDelete();
            $table->unsignedInteger('versi');
            $table->string('status', 20)->default('draft');
            $table->string('kategori_revisi', 100);
            $table->date('tanggal_berlaku');
            $table->text('alasan');
            $table->json('data_revisi');
            $table->decimal('total_biaya_quad', 15, 2)->default(0);
            $table->decimal('total_biaya_triple', 15, 2)->default(0);
            $table->decimal('total_biaya_double', 15, 2)->default(0);
            $table->decimal('harga_jual_quad', 15, 2)->default(0);
            $table->decimal('harga_jual_triple', 15, 2)->default(0);
            $table->decimal('harga_jual_double', 15, 2)->default(0);
            $table->foreignId('id_pengguna')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->foreignId('id_penyetuju')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->text('catatan_keputusan')->nullable();
            $table->timestamp('diajukan_at')->nullable();
            $table->timestamp('diputuskan_at')->nullable();
            $table->timestamps();

            $table->unique(['id_alternatif', 'versi']);
            $table->index(['id_alternatif', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('revisi_harga_paket');

        Schema::table('alternatif_paket', function (Blueprint $table) {
            $table->dropColumn('harga_tiket');
        });
    }
};
