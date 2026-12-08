<?php

namespace Tests\Unit;

use App\Http\Controllers\PerencanaanPaketController;
use App\Models\AlternatifPaket;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

class PerencanaanPaketControllerTest extends TestCase
{
    public function test_alternatif_perlu_revisi_can_be_edited(): void
    {
        $alternatif = new AlternatifPaket();
        $alternatif->status_persetujuan = 'perlu_revisi';

        $guard = new ReflectionMethod(
            PerencanaanPaketController::class,
            'pastikanBisaDiubah'
        );

        $this->assertNull(
            $guard->invoke(new PerencanaanPaketController(), $alternatif)
        );
    }
}