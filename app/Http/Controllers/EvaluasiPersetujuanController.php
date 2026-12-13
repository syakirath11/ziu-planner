<?php

namespace App\Http\Controllers;

use App\Models\PerencanaanPaket;
use App\Models\AlternatifPaket;
use App\Models\RiwayatKeputusanAlternatif;
use App\Models\User;
use App\Notifications\NotifikasiSistem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;

class EvaluasiPersetujuanController extends Controller
{
    /**
     * Daftar perencanaan yang memiliki alternatif
     * dengan status menunggu evaluasi.
     */
    public function index()
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan',
            'alternatif' => function ($query) {
                $query->with([
                    'detailHotel',
                    'detailKomponen',
                ])
                ->where('status_persetujuan', 'diajukan')
                ->orderBy('urutan');
            },
        ])
        ->whereHas('alternatif', function ($query) {
            $query->where('status_persetujuan', 'diajukan');
        })
        ->latest()
        ->get();

        return Inertia::render('EvaluasiPersetujuan/Index', [
            'perencanaan' => $perencanaan,
        ]);
    }

    /**
     * Detail evaluasi perencanaan.
     */
    public function show($id)
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan.segmenPenerbangan',
            'alternatif.detailHotel',
            'alternatif.detailKomponen',
            'alternatif.riwayatKeputusan.pengguna',
        ])->findOrFail($id);

        return Inertia::render('EvaluasiPersetujuan/Show', [
            'perencanaan' => $perencanaan,
        ]);
    }

    /**
     * Menyetujui alternatif.
     */
    public function setujui(Request $request, $id, $alternatif)
    {
        $validated = $request->validate([
            'catatan' => ['nullable', 'string', 'max:2000'],
        ]);

        return $this->prosesKeputusan(
            $id,
            $alternatif,
            'disetujui',
            $validated['catatan'] ?? null
        );
    }

    /**
     * Meminta revisi alternatif.
     */
    public function revisi(Request $request, $id, $alternatif)
    {
        $validated = $request->validate([
            'catatan' => ['required', 'string', 'max:2000'],
        ], [
            'catatan.required' => 'Catatan revisi wajib diisi.',
        ]);

        return $this->prosesKeputusan(
            $id,
            $alternatif,
            'perlu_revisi',
            $validated['catatan']
        );
    }

    /**
     * Menolak alternatif.
     */
    public function tolak(Request $request, $id, $alternatif)
    {
        $validated = $request->validate([
            'catatan' => ['required', 'string', 'max:2000'],
        ], [
            'catatan.required' => 'Alasan penolakan wajib diisi.',
        ]);

        return $this->prosesKeputusan(
            $id,
            $alternatif,
            'ditolak',
            $validated['catatan']
        );
    }

    /**
     * Memproses keputusan Owner.
     *
     * Status alternatif dan riwayat keputusan
     * disimpan dalam satu transaksi.
     */
    private function prosesKeputusan(
        $id,
        $alternatifId,
        $keputusan,
        $catatan = null
    ) {
        // Pastikan perencanaan tersedia.
        $perencanaan = PerencanaanPaket::findOrFail($id);

        // Proses keputusan dalam transaksi database.
        $hasil = DB::transaction(function () use (
            $perencanaan,
            $alternatifId,
            $keputusan,
            $catatan
        ) {
            // Kunci data alternatif agar tidak diputuskan
            // oleh dua proses secara bersamaan.
            $alternatif = AlternatifPaket::where(
                'id_perencanaan',
                $perencanaan->id
            )
            ->whereKey($alternatifId)
            ->lockForUpdate()
            ->firstOrFail();

            // Pastikan alternatif masih menunggu evaluasi.
            if ($alternatif->status_persetujuan !== 'diajukan') {
                return false;
            }

            // Perbarui status alternatif.
            $alternatif->update([
                'status_persetujuan' => $keputusan,

                'catatan_revisi' => in_array(
                    $keputusan,
                    ['perlu_revisi', 'ditolak']
                ) ? $catatan : null,

                'diputuskan_at' => now(),
            ]);

            // Simpan rekaman keputusan Owner.
            RiwayatKeputusanAlternatif::create([
                'id_alternatif' => $alternatif->id,
                'id_pengguna' => Auth::id(),
                'keputusan' => $keputusan,
                'catatan' => $catatan,
            ]);

            return $alternatif;
        });

        // Jika alternatif sudah diproses sebelumnya.
        if ($hasil === false) {
            return back()->with(
                'error',
                'Alternatif ini tidak sedang menunggu evaluasi. Silakan periksa kembali statusnya.'
            );
        }

        $alternatif = $hasil;

        // Buat notifikasi untuk Admin.
        [$judul, $isi] = match ($keputusan) {
            'disetujui' => [
                'Alternatif Disetujui Owner',
                "Alternatif {$alternatif->nama_alternatif} pada perencanaan {$perencanaan->nama_perencanaan} telah disetujui.",
            ],

            'perlu_revisi' => [
                'Alternatif Perlu Revisi',
                "Alternatif {$alternatif->nama_alternatif} pada perencanaan {$perencanaan->nama_perencanaan} perlu direvisi.",
            ],

            'ditolak' => [
                'Alternatif Ditolak Owner',
                "Alternatif {$alternatif->nama_alternatif} pada perencanaan {$perencanaan->nama_perencanaan} ditolak.",
            ],

            default => [
                'Keputusan Owner',
                "Keputusan Owner untuk alternatif {$alternatif->nama_alternatif} telah diproses.",
            ],
        };

        Notification::send(
            User::where('role', 'admin')->get(),
            new NotifikasiSistem([
                'judul' => $judul,
                'pesan' => $catatan
                    ? "{$isi} Catatan: {$catatan}"
                    : $isi,
                'jenis' => $keputusan,
                'url' => route('paket.show', $perencanaan->id),
                'alternatif_id' => $alternatif->id,
            ])
        );

        // Pesan hasil proses.
        $pesan = match ($keputusan) {
            'disetujui' => 'Alternatif berhasil disetujui.',
            'perlu_revisi' => 'Permintaan revisi berhasil dikirim kepada Admin.',
            'ditolak' => 'Alternatif berhasil ditolak.',
            default => 'Keputusan berhasil disimpan.',
        };

        return back()->with('success', $pesan);
    }

    /**
     * Menampilkan seluruh riwayat keputusan Owner.
     */
    public function riwayat(Request $request)
    {
        $query = RiwayatKeputusanAlternatif::with([
            'alternatif.perencanaan',
            'pengguna',
        ]);

        // Filter berdasarkan keputusan.
        if ($request->filled('keputusan')) {
            $query->where(
                'keputusan',
                $request->keputusan
            );
        }

        // Pencarian nama perencanaan atau alternatif.
        if ($request->filled('cari')) {
            $cari = $request->cari;

            $query->whereHas('alternatif', function ($alternatif) use ($cari) {
                $alternatif->where(
                    'nama_alternatif',
                    'like',
                    "%{$cari}%"
                )
                ->orWhereHas('perencanaan', function ($perencanaan) use ($cari) {
                    $perencanaan->where(
                        'nama_perencanaan',
                        'like',
                        "%{$cari}%"
                    );
                });
            });
        }

        // Ambil riwayat terbaru.
        $riwayat = $query
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        // Statistik seluruh keputusan,
        // tidak terpengaruh filter pencarian.
        $statistik = [
            'total' => RiwayatKeputusanAlternatif::count(),

            'disetujui' => RiwayatKeputusanAlternatif::where(
                'keputusan',
                'disetujui'
            )->count(),

            'perlu_revisi' => RiwayatKeputusanAlternatif::where(
                'keputusan',
                'perlu_revisi'
            )->count(),

            'ditolak' => RiwayatKeputusanAlternatif::where(
                'keputusan',
                'ditolak'
            )->count(),
        ];

        return Inertia::render('EvaluasiPersetujuan/Riwayat', [
            'riwayat' => $riwayat,

            'statistik' => $statistik,

            'filter' => [
                'cari' => $request->cari ?? '',
                'keputusan' => $request->keputusan ?? '',
            ],
        ]);
    }
}