<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailHotelAlternatif extends Model
{
    protected $table = 'detail_hotel_alternatif';

    protected $fillable = [
        'id_alternatif',
        'id_penawaran_hotel',
        'jenis_lokasi',
        'nama_hotel',
        'nama_vendor',
        'lokasi_hotel',
        'periode_harga',
        'jumlah_malam',
        'mata_uang',
        'harga_quad',
        'harga_triple',
        'harga_double',
    ];

    protected $casts = [
        'jumlah_malam' => 'integer',
        'harga_quad' => 'decimal:2',
        'harga_triple' => 'decimal:2',
        'harga_double' => 'decimal:2',
    ];

    public function alternatif(): BelongsTo
    {
        return $this->belongsTo(
            AlternatifPaket::class,
            'id_alternatif'
        );
    }

    public function penawaranHotel(): BelongsTo
    {
        return $this->belongsTo(
            PenawaranHotel::class,
            'id_penawaran_hotel'
        );
    }
}
