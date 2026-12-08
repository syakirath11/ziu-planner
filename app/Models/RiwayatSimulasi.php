<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RiwayatSimulasi extends Model
{
    protected $table = 'riwayat_simulasi';

    protected $fillable = [
        'id_perencanaan',
        'id_alternatif',
        'id_pengguna',
        'nama_skenario',
        'data_snapshot',
    ];

    protected $casts = [
        'data_snapshot' => 'array',
    ];

    public function perencanaan()
    {
        return $this->belongsTo(
            PerencanaanPaket::class,
            'id_perencanaan'
        );
    }

    public function alternatif()
    {
        return $this->belongsTo(
            AlternatifPaket::class,
            'id_alternatif'
        );
    }

    public function pengguna()
    {
        return $this->belongsTo(
            User::class,
            'id_pengguna'
        );
    }
}
