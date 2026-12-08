
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            // Tambahkan index biasa agar foreign key tetap didukung
            $table->index(
                'id_penawaran_penerbangan',
                'segmen_penerbangan_penawaran_index'
            );
        });

        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            // Hapus unique index lama
            $table->dropUnique(
                'segmen_penerbangan_id_penawaran_penerbangan_urutan_unique'
            );
        });

        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            // Unique index baru: penawaran + perjalanan + urutan
            $table->unique(
                [
                    'id_penawaran_penerbangan',
                    'jenis_perjalanan',
                    'urutan',
                ],
                'segmen_penawaran_perjalanan_urutan_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            $table->dropUnique(
                'segmen_penawaran_perjalanan_urutan_unique'
            );
        });

        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            $table->unique(
                [
                    'id_penawaran_penerbangan',
                    'urutan',
                ],
                'segmen_penerbangan_id_penawaran_penerbangan_urutan_unique'
            );
        });

        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            $table->dropIndex(
                'segmen_penerbangan_penawaran_index'
            );
        });
    }
};
