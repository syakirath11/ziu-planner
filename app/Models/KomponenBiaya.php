<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KomponenBiaya extends Model
{
    protected $table = 'komponen_biaya';

    protected $fillable = [
        'nama_komponen',
        'kategori',
        'satuan',
        'nominal_default',
        'mata_uang',
        'status',
        'keterangan',
        'id_pengguna',
    ];

    protected $casts = [
        'nominal_default' => 'decimal:2',
    ];

    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }

    public function detailAlternatif(): HasMany
    {
        return $this->hasMany(
            DetailKomponenAlternatif::class,
            'id_komponen_biaya'
        );
    }
}
