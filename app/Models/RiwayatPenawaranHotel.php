<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatPenawaranHotel extends Model
{
    protected $table = 'riwayat_penawaran_hotel';

    protected $fillable = [
        'id_penawaran_hotel',
        'data_sebelumnya',
        'data_perubahan',
        'jenis_perubahan',
        'id_pengguna',
    ];

    protected function casts(): array
    {
        return [
            'data_sebelumnya' => 'array',
            'data_perubahan' => 'array',
        ];
    }

    public function penawaranHotel(): BelongsTo
    {
        return $this->belongsTo(PenawaranHotel::class, 'id_penawaran_hotel');
    }

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }
}
