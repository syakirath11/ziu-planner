
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perencanaan_paket', function (Blueprint $table) {
            $table->id();

            // Informasi perencanaan
            $table->string('kode_perencanaan', 30)->unique();
            $table->string('nama_perencanaan', 150);

            // Jadwal dan jumlah jamaah
            $table->date('tanggal_keberangkatan');
            $table->unsignedInteger('jumlah_jamaah');

            // Penerbangan yang dipilih
            $table->foreignId('id_penawaran_penerbangan')
                ->nullable()
                ->constrained('penawaran_penerbangan')
                ->nullOnDelete();

            // Status proses perencanaan
            $table->enum('status', [
                'draft',
                'proses',
                'selesai',
            ])->default('draft');

            $table->text('catatan')->nullable();

            // Pengguna yang membuat perencanaan
            $table->foreignId('id_pengguna')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('perencanaan_paket');
    }
};
