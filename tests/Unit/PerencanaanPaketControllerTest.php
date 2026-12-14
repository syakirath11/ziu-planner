<?php

namespace Tests\Unit;

use App\Http\Controllers\PerencanaanPaketController;
use App\Models\AlternatifPaket;
use App\Models\DetailHotelAlternatif;
use App\Models\DetailKomponenAlternatif;
use App\Models\PenawaranPenerbangan;
use App\Models\PerencanaanPaket;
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

    public function test_revised_ticket_price_is_used_and_original_price_is_fallback(): void
    {
        $buatData = function (?float $hargaTiket): array {
            $alternatif = new AlternatifPaket([
                'harga_tiket' => $hargaTiket,
                'kurs_sar' => 5000,
            ]);
            $alternatif->setRelation('detailHotel', collect([
                new DetailHotelAlternatif([
                    'jumlah_malam' => 2,
                    'mata_uang' => 'SAR',
                    'harga_quad' => 100,
                    'harga_triple' => 120,
                    'harga_double' => 150,
                ]),
                new DetailHotelAlternatif([
                    'jumlah_malam' => 1,
                    'mata_uang' => 'IDR',
                    'harga_quad' => 80000,
                    'harga_triple' => 100000,
                    'harga_double' => 120000,
                ]),
            ]));
            $alternatif->setRelation('detailKomponen', collect([
                new DetailKomponenAlternatif([
                    'mata_uang' => 'SAR',
                    'nominal' => 10,
                ]),
                new DetailKomponenAlternatif([
                    'mata_uang' => 'IDR',
                    'nominal' => 50000,
                ]),
            ]));

            $perencanaan = new PerencanaanPaket();
            $perencanaan->setRelation(
                'penerbangan',
                new PenawaranPenerbangan(['harga_tiket' => 1000000])
            );

            return [$alternatif, $perencanaan];
        };
        $hitung = new ReflectionMethod(
            PerencanaanPaketController::class,
            'hitungBiayaAlternatif'
        );
        $controller = new PerencanaanPaketController();

        [$alternatif, $perencanaan] = $buatData(1200000);
        $revisi = $hitung->invoke($controller, $alternatif, $perencanaan);

        $this->assertEquals(1570000, $revisi['biaya']['quad']);
        $this->assertEqualsWithDelta(1733333.33, $revisi['biaya']['triple'], 0.01);
        $this->assertEquals(2110000, $revisi['biaya']['double']);
        $this->assertSame(1600000, $revisi['jual']['quad']);

        [$alternatif, $perencanaan] = $buatData(null);
        $awal = $hitung->invoke($controller, $alternatif, $perencanaan);

        $this->assertEquals(1370000, $awal['biaya']['quad']);
        $this->assertEqualsWithDelta(1533333.33, $awal['biaya']['triple'], 0.01);
        $this->assertEquals(1910000, $awal['biaya']['double']);
        $this->assertSame(1400000, $awal['jual']['quad']);
    }
}