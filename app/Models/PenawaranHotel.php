<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PenawaranHotel extends Model
{
    protected $table = 'penawaran_hotel';

    protected $fillable = [
    'id_vendor',
    'id_hotel',
    'nama_hotel',
    'nama_vendor',
    'lokasi_hotel',
    'tanggal_penawaran',
    'mata_uang',
    'data_periode_harga',
    'file_penawaran',
    'berlaku_sampai',
    'status_penawaran',
    'id_pengguna',
];

    protected $casts = [
        'tanggal_penawaran' => 'date',
        'berlaku_sampai' => 'date',
        'data_periode_harga' => 'array',
    ];

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(VendorHotel::class, 'id_vendor');
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class, 'id_hotel');
    }

    public function riwayat(): HasMany
    {
        return $this->hasMany(
            RiwayatPenawaranHotel::class,
            'id_penawaran_hotel'
        );
    }
}
