
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('komponen_biaya', function (Blueprint $table) {
            $table->id();
            $table->string('nama_komponen', 150);
            $table->string('kategori', 80);
            $table->enum('satuan', ['per_jamaah', 'per_grup']);
            $table->enum('mata_uang', ['IDR', 'SAR', 'USD'])->default('IDR');
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');
            $table->text('keterangan')->nullable();
            $table->foreignId('id_pengguna')->nullable()
                ->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['kategori', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('komponen_biaya');
    }
};
