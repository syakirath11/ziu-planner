<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('penawaran_hotel', function (Blueprint $table) {
            $table->foreignId('id_vendor')
                ->nullable()
                ->after('id')
                ->constrained('vendor_hotel')
                ->nullOnDelete();

            $table->foreignId('id_hotel')
                ->nullable()
                ->after('id_vendor')
                ->constrained('hotel')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('penawaran_hotel', function (Blueprint $table) {
            $table->dropForeign(['id_vendor']);
            $table->dropForeign(['id_hotel']);

            $table->dropColumn(['id_vendor', 'id_hotel']);
        });
    }
};