<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;


class AlternatifPaket extends Model
{
    protected $table = 'alternatif_paket';

    protected $fillable = [
        'id_perencanaan',
        'nama_alternatif',
        'deskripsi',
        'kurs_sar',
        'harga_tiket',
        'status_persetujuan',
        'total_biaya_quad',
        'total_biaya_triple',
        'total_biaya_double',
        'harga_jual_quad',
        'harga_jual_triple',
        'harga_jual_double',
        'urutan',
        'catatan_revisi',
        'diajukan_at',
        'diputuskan_at',
        'pengaturan_brosur',
    ];

    protected $casts = [
        'kurs_sar' => 'decimal:2',
        'harga_tiket' => 'decimal:2',
        'total_biaya_quad' => 'decimal:2',
        'total_biaya_triple' => 'decimal:2',
        'total_biaya_double' => 'decimal:2',
        'harga_jual_quad' => 'decimal:2',
        'harga_jual_triple' => 'decimal:2',
        'harga_jual_double' => 'decimal:2',
        'diajukan_at' => 'datetime',
        'diputuskan_at' => 'datetime',
        'pengaturan_brosur' => 'array',
    ];

    /** Status perencanaan selalu mengikuti status alternatifnya. */
    protected static function booted(): void
    {
        static::saved(function (self $alternatif) {
            if ($alternatif->wasRecentlyCreated || $alternatif->wasChanged('status_persetujuan')) {
                PerencanaanPaket::find($alternatif->id_perencanaan)?->perbaruiStatus();
            }
        });
    }

    /** Harga jual tersimpan, satu-satunya sumber harga untuk brosur. */
    public function hargaJual(): array
    {
        return [
            'quad' => (int) $this->harga_jual_quad,
            'triple' => (int) $this->harga_jual_triple,
            'double' => (int) $this->harga_jual_double,
        ];
    }

    public function perencanaan(): BelongsTo
    {
        return $this->belongsTo(
            PerencanaanPaket::class,
            'id_perencanaan'
        );
    }

    public function detailHotel(): HasMany
    {
        return $this->hasMany(
            DetailHotelAlternatif::class,
            'id_alternatif'
        );
    }

    public function detailKomponen(): HasMany
    {
        return $this->hasMany(
            DetailKomponenAlternatif::class,
            'id_alternatif'
        );
    }
    public function riwayatKeputusan(): HasMany
    {
        return $this->hasMany(
            RiwayatKeputusanAlternatif::class,
            'id_alternatif'
        )->latest();
    }

    public function revisiHarga(): HasMany
    {
        return $this->hasMany(
            RevisiHargaPaket::class,
            'id_alternatif'
        )->orderByDesc('versi');
    }
}
