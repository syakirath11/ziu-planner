<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PerencanaanPaket extends Model
{
    protected $table = 'perencanaan_paket';

    protected $fillable = [
        'kode_perencanaan',
        'nama_perencanaan',
        'tanggal_keberangkatan',
        'jumlah_jamaah',
        'id_penawaran_penerbangan',
        'status',
        'catatan',
        'id_pengguna',
    ];

    protected $casts = [
        'tanggal_keberangkatan' => 'date',
        'jumlah_jamaah' => 'integer',
    ];

    public function penerbangan(): BelongsTo
    {
        return $this->belongsTo(
            PenawaranPenerbangan::class,
            'id_penawaran_penerbangan'
        );
    }

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }

    public function alternatif(): HasMany
    {
        return $this->hasMany(
            AlternatifPaket::class,
            'id_perencanaan'
        );
    }
}
