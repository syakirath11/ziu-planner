<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SegmenPenerbangan extends Model
{
    protected $table = 'segmen_penerbangan';
    protected $fillable = [
    'id_penawaran_penerbangan',
    'jenis_perjalanan',
    'urutan',
    'bandara_asal',
    'bandara_tujuan',
    'nomor_penerbangan',
    'tanggal_berangkat',
    'tanggal_tiba',
];

    protected function casts(): array
    {
        return [
            'tanggal_berangkat' => 'datetime',
            'tanggal_tiba' => 'datetime',
        ];
    }

    public function penawaranPenerbangan(): BelongsTo
    {
        return $this->belongsTo(
            PenawaranPenerbangan::class,
            'id_penawaran_penerbangan'
        );
    }
}
