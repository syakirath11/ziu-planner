<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PenawaranPenerbangan extends Model
{
    protected $table = 'penawaran_penerbangan';

    protected $fillable = [
        'id_pengguna',
        'nama_maskapai',
        'kode_penawaran',
        'tanggal_keberangkatan',
        'tanggal_kepulangan',
        'durasi_hari',
        'jumlah_seat',
        'harga_tiket',
        'berlaku_sampai',
        'status_dp',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_keberangkatan' => 'date',
            'tanggal_kepulangan' => 'date',
            'berlaku_sampai' => 'date',
            'harga_tiket' => 'decimal:2',
        ];
    }

    // Penawaran dimiliki oleh satu pengguna
    public function pengguna(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_pengguna');
    }

    // Penawaran memiliki banyak segmen penerbangan
    public function segmenPenerbangan(): HasMany
    {
        return $this->hasMany(
            SegmenPenerbangan::class,
            'id_penawaran_penerbangan'
        )->orderBy('urutan');
    }

    // Penawaran memiliki banyak riwayat perubahan
    public function riwayat(): HasMany
    {
        return $this->hasMany(
            RiwayatPenawaranPenerbangan::class,
            'id_penawaran_penerbangan'
        )->orderByDesc('versi');
    }
}