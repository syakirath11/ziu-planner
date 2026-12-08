
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Tambahkan kolom hanya jika belum tersedia
        if (!Schema::hasColumn('alternatif_paket', 'catatan_revisi')) {
            Schema::table('alternatif_paket', function (Blueprint $table) {
                $table->text('catatan_revisi')->nullable();
            });
        }

        if (!Schema::hasColumn('alternatif_paket', 'diajukan_at')) {
            Schema::table('alternatif_paket', function (Blueprint $table) {
                $table->timestamp('diajukan_at')->nullable();
            });
        }

        if (!Schema::hasColumn('alternatif_paket', 'diputuskan_at')) {
            Schema::table('alternatif_paket', function (Blueprint $table) {
                $table->timestamp('diputuskan_at')->nullable();
            });
        }

        // Tambahkan status perlu_revisi
        DB::statement("
            ALTER TABLE alternatif_paket
            MODIFY status_persetujuan
            ENUM('draft', 'diajukan', 'disetujui', 'ditolak', 'perlu_revisi')
            NOT NULL DEFAULT 'draft'
        ");

        // Buat tabel riwayat jika belum tersedia
        if (!Schema::hasTable('riwayat_keputusan_alternatif')) {
            Schema::create('riwayat_keputusan_alternatif', function (Blueprint $table) {
                $table->id();

                $table->foreignId('id_alternatif')
                    ->constrained('alternatif_paket')
                    ->cascadeOnDelete();

                $table->foreignId('id_pengguna')
                    ->nullable()
                    ->constrained('users')
                    ->nullOnDelete();

                $table->enum('keputusan', [
                    'disetujui',
                    'perlu_revisi',
                    'ditolak',
                ]);

                $table->text('catatan')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Tidak menghapus kolom atau tabel agar data yang sudah ada aman.
    }
};
