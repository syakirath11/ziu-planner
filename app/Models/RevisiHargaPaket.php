<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RevisiHargaPaket extends Model
{
    protected $table = 'revisi_harga_paket';

    protected $fillable = [
        'id_alternatif',
        'versi',
        'status',
        'kategori_revisi',
        'tanggal_berlaku',
        'alasan',
        'data_revisi',
        'total_biaya_quad',
        'total_biaya_triple',
        'total_biaya_double',
        'harga_jual_quad',
        'harga_jual_triple',
        'harga_jual_double',
        'id_pengguna',
        'id_penyetuju',
        'catatan_keputusan',
        'diajukan_at',
        'diputuskan_at',
    ];

    protected $casts = [
        'tanggal_berlaku' => 'date',
        'data_revisi' => 'array',
        'total_biaya_quad' => 'decimal:2',
        'total_biaya_triple' => 'decimal:2',
        'total_biaya_double' => 'decimal:2',
        'harga_jual_quad' => 'decimal:2',
        'harga_jual_triple' => 'decimal:2',
        'harga_jual_double' => 'decimal:2',
        'diajukan_at' => 'datetime',
        'diputuskan_at' => 'datetime',
    ];

    public function alternatif(): BelongsTo
    {
        return $this->belongsTo(AlternatifPaket::class, 'id_alternatif');
    }

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }

    public function penyetuju(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_penyetuju');
    }
}
