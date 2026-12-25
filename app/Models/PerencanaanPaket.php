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

    /** Total malam hotel paling banyak = durasi perjalanan dikurangi 1 hari. */
    public function batasMalam(): ?int
    {
        $durasi = (int) ($this->penerbangan?->durasi_hari ?? 0);

        return $durasi > 1 ? $durasi - 1 : null;
    }

    /** Apakah periode harga hotel bersinggungan dengan tanggal perjalanan. */
    public function periodeSesuai(?string $mulai, ?string $akhir): bool
    {
        if (!$mulai || !$akhir || !$this->tanggal_keberangkatan) {
            return true;
        }

        $berangkat = $this->tanggal_keberangkatan->copy()->startOfDay();
        $pulang = ($this->penerbangan?->tanggal_kepulangan ?? $berangkat)->copy()->startOfDay();

        return \Carbon\Carbon::parse($mulai)->startOfDay()->lte($pulang)
            && \Carbon\Carbon::parse($akhir)->startOfDay()->gte($berangkat);
    }

    /**
     * draft   : belum ada alternatif yang diajukan
     * proses  : ada alternatif yang masih diproses
     * selesai : semua alternatif sudah disetujui atau ditolak
     */
    public function perbaruiStatus(): void
    {
        $status = $this->alternatif()->pluck('status_persetujuan');

        $baru = match (true) {
            $status->isEmpty() || $status->every(fn ($s) => $s === 'draft') => 'draft',
            $status->every(fn ($s) => in_array($s, ['disetujui', 'ditolak'], true)) => 'selesai',
            default => 'proses',
        };

        if ($this->status !== $baru) {
            $this->update(['status' => $baru]);
        }
    }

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
