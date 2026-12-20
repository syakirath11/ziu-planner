<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pengaturan brosur yang diterbitkan ke website publik
     * (desain, warna, foto utama, teks promosi, waktu terbit).
     */
    public function up(): void
    {
        if (!Schema::hasColumn('alternatif_paket', 'pengaturan_brosur')) {
            Schema::table('alternatif_paket', function (Blueprint $table) {
                $table->json('pengaturan_brosur')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('alternatif_paket', 'pengaturan_brosur')) {
            Schema::table('alternatif_paket', function (Blueprint $table) {
                $table->dropColumn('pengaturan_brosur');
            });
        }
    }
};
