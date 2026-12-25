<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const RELASI = [
        'id_perencanaan' => 'perencanaan_paket',
        'id_alternatif' => 'alternatif_paket',
        'id_pengguna' => 'users',
    ];

    /**
     * Riwayat simulasi tetap ada walaupun induknya dihapus,
     * karena rinciannya sudah tersimpan di data_snapshot.
     */
    public function up(): void
    {
        // Sebagian database lama sudah punya foreign key di tabel ini.
        // Dilepas dulu supaya aturannya seragam.
        foreach (Schema::getForeignKeys('riwayat_simulasi') as $kunci) {
            if (array_intersect($kunci['columns'], array_keys(self::RELASI))) {
                Schema::table('riwayat_simulasi', fn (Blueprint $table) => $table->dropForeign($kunci['name']));
            }
        }

        Schema::table('riwayat_simulasi', function (Blueprint $table) {
            $table->unsignedBigInteger('id_perencanaan')->nullable()->change();
            $table->unsignedBigInteger('id_alternatif')->nullable()->change();
        });

        foreach (self::RELASI as $kolom => $tabel) {
            DB::table('riwayat_simulasi')
                ->whereNotNull($kolom)
                ->whereNotIn($kolom, DB::table($tabel)->select('id'))
                ->update([$kolom => null]);
        }

        Schema::table('riwayat_simulasi', function (Blueprint $table) {
            foreach (self::RELASI as $kolom => $tabel) {
                $table->foreign($kolom)->references('id')->on($tabel)->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('riwayat_simulasi', function (Blueprint $table) {
            foreach (array_keys(self::RELASI) as $kolom) {
                $table->dropForeign([$kolom]);
            }
        });
    }
};