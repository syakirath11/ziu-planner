<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailKomponenAlternatif extends Model
{
    protected $table = 'detail_komponen_alternatif';

    protected $fillable = [
        'id_alternatif',
        'id_komponen_biaya',
        'nama_komponen',
        'kategori',
        'satuan',
        'mata_uang',
        'nominal',
        'keterangan',
    ];

    protected $casts = [
        'nominal' => 'decimal:2',
    ];

    public function alternatif(): BelongsTo
    {
        return $this->belongsTo(
            AlternatifPaket::class,
            'id_alternatif'
        );
    }

    public function komponenBiaya(): BelongsTo
    {
        return $this->belongsTo(
            KomponenBiaya::class,
            'id_komponen_biaya'
        );
    }
}
