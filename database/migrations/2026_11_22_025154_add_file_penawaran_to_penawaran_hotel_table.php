
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('penawaran_hotel', function (Blueprint $table) {
            $table->string('file_penawaran')->nullable()->after('data_periode_harga');
        });
    }

    public function down(): void
    {
        Schema::table('penawaran_hotel', function (Blueprint $table) {
            $table->dropColumn('file_penawaran');
        });
    }
};
