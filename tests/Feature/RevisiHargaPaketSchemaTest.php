<?php

namespace Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RevisiHargaPaketSchemaTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('revisi_harga_paket');
        Schema::dropIfExists('alternatif_paket');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table) {
            $table->id();
        });
        Schema::create('alternatif_paket', function (Blueprint $table) {
            $table->id();
        });
    }

    public function test_price_revisions_have_persistent_storage(): void
    {
        $migration = require database_path(
            'migrations/2026_12_14_002500_create_revisi_harga_paket_table.php'
        );
        $migration->up();

        $this->assertTrue(Schema::hasColumn('alternatif_paket', 'harga_tiket'));
        $this->assertTrue(Schema::hasTable('revisi_harga_paket'));
        $this->assertTrue(Schema::hasColumns('revisi_harga_paket', [
            'id_alternatif',
            'versi',
            'status',
            'data_revisi',
            'harga_jual_quad',
            'harga_jual_triple',
            'harga_jual_double',
        ]));
    }
}
