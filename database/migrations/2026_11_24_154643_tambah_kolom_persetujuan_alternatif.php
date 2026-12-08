<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('alternatif_paket', function (Blueprint $table) {
            $table->text('catatan_revisi')->nullable();
            $table->timestamp('diajukan_at')->nullable();
            $table->timestamp('diputuskan_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('alternatif_paket', function (Blueprint $table) {
            $table->dropColumn([
                'catatan_revisi',
                'diajukan_at',
                'diputuskan_at',
            ]);
        });
    }
};