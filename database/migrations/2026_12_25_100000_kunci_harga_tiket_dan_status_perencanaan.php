<?php

use App\Models\PerencanaanPaket;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Mengisi data lama:
     * 1. harga_tiket alternatif diambil dari total biaya yang sudah tersimpan,
     *    supaya harga yang pernah disetujui Owner tidak berubah.
     * 2. status perencanaan disesuaikan dengan status alternatifnya.
     */
    public function up(): void
    {
        foreach (DB::table('alternatif_paket')->whereNull('harga_tiket')->get() as $alt) {
            $kurs = (float) $alt->kurs_sar;
            $rupiah = fn ($nominal, $mataUang) => (float) $nominal
                * (strtoupper($mataUang) === 'SAR' ? $kurs : 1);

            $hotel = DB::table('detail_hotel_alternatif')
                ->where('id_alternatif', $alt->id)
                ->get()
                ->sum(fn ($h) => $rupiah($h->harga_quad * $h->jumlah_malam, $h->mata_uang) / 4);

            // Sebelum perbaikan ini semua komponen dihitung per jamaah.
            $komponen = DB::table('detail_komponen_alternatif')
                ->where('id_alternatif', $alt->id)
                ->get()
                ->sum(fn ($k) => $rupiah($k->nominal, $k->mata_uang));

            $tiket = round((float) $alt->total_biaya_quad - $hotel - $komponen);

            if ($tiket <= 0) {
                $tiket = DB::table('perencanaan_paket')
                    ->join('penawaran_penerbangan', 'penawaran_penerbangan.id', '=', 'perencanaan_paket.id_penawaran_penerbangan')
                    ->where('perencanaan_paket.id', $alt->id_perencanaan)
                    ->value('penawaran_penerbangan.harga_tiket');
            }

            DB::table('alternatif_paket')
                ->where('id', $alt->id)
                ->update(['harga_tiket' => $tiket]);
        }

        PerencanaanPaket::with('alternatif')->get()->each->perbaruiStatus();
    }

    public function down(): void
    {
        // Pengisian data tidak perlu dibatalkan.
    }
};
