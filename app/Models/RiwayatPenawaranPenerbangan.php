<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatPenawaranPenerbangan extends Model
{
    protected $table = 'riwayat_penawaran_penerbangan';

    protected $fillable = [
        'id_penawaran_penerbangan',
        'versi',
        'data_penawaran',
        'alasan_perubahan',
        'id_pengguna',
    ];

    protected function casts(): array
    {
        return [
            'data_penawaran' => 'array',
        ];
    }

    // Riwayat terhubung dengan satu penawaran
    public function penawaranPenerbangan(): BelongsTo
    {
        return $this->belongsTo(
            PenawaranPenerbangan::class,
            'id_penawaran_penerbangan'
        );
    }

    // Riwayat dibuat oleh satu pengguna
    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }
}