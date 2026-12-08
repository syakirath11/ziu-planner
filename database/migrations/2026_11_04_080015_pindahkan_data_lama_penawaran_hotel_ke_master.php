
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function () {
            $penawaran = DB::table('penawaran_hotel')->get();

            foreach ($penawaran as $item) {
                // Cari atau buat master vendor
                $namaVendor = trim($item->nama_vendor);

                $vendor = DB::table('vendor_hotel')
                    ->where('nama_vendor', $namaVendor)
                    ->first();

                if (!$vendor) {
                    $idVendor = DB::table('vendor_hotel')
                        ->insertGetId([
                            'nama_vendor' => $namaVendor,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                } else {
                    $idVendor = $vendor->id;
                }

                // Cari atau buat master hotel
                $namaHotel = trim($item->nama_hotel);
                $lokasiHotel = trim($item->lokasi_hotel);

                $hotel = DB::table('hotel')
                    ->where('nama_hotel', $namaHotel)
                    ->where('lokasi_hotel', $lokasiHotel)
                    ->first();

                if (!$hotel) {
                    $idHotel = DB::table('hotel')
                        ->insertGetId([
                            'nama_hotel' => $namaHotel,
                            'lokasi_hotel' => $lokasiHotel,
                            'bintang' => null,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                } else {
                    $idHotel = $hotel->id;
                }

                // Hubungkan penawaran lama ke master
                DB::table('penawaran_hotel')
                    ->where('id', $item->id)
                    ->update([
                        'id_vendor' => $idVendor,
                        'id_hotel' => $idHotel,
                    ]);
            }
        });
    }

    public function down(): void
    {
        // Tidak menghapus data master maupun relasi
        // agar data lama tetap aman.
    }
};
