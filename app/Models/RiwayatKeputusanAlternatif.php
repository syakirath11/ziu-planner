<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatKeputusanAlternatif extends Model
{
    protected $table = 'riwayat_keputusan_alternatif';

    protected $fillable = [
        'id_alternatif',
        'id_pengguna',
        'keputusan',
        'catatan',
    ];

    public function alternatif(): BelongsTo
    {
        return $this->belongsTo(
            AlternatifPaket::class,
            'id_alternatif'
        );
    }

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }
}
