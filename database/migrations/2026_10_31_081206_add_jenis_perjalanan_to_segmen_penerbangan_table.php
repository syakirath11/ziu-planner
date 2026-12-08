
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            $table->enum('jenis_perjalanan', ['pergi', 'pulang'])
                ->default('pergi')
                ->after('id_penawaran_penerbangan');
        });
    }

    public function down(): void
    {
        Schema::table('segmen_penerbangan', function (Blueprint $table) {
            $table->dropColumn('jenis_perjalanan');
        });
    }
};
