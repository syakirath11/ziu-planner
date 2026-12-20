<?php

namespace App\Http\Controllers;

use App\Models\AlternatifPaket;
use App\Models\PenawaranHotel;
use App\Models\PenawaranPenerbangan;
use App\Models\PerencanaanPaket;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // =============================================
        // IDENTITAS PENGGUNA DAN ROLE
        // =============================================

        $user = Auth::user();

        $role = strtolower(trim((string) ($user->role ?? '')));

        $isOwner = in_array($role, ['owner', 'pemilik'], true);
        $isAdmin = $role === 'admin';


        // =============================================
        // STATISTIK DASAR
        // =============================================

        $jumlahPenerbangan = Schema::hasTable('penawaran_penerbangan')
            ? PenawaranPenerbangan::count()
            : 0;

        $jumlahHotel = Schema::hasTable('penawaran_hotel')
            ? PenawaranHotel::count()
            : 0;

        $jumlahPerencanaan = Schema::hasTable('perencanaan_paket')
            ? PerencanaanPaket::count()
            : 0;

        $jumlahAlternatif = Schema::hasTable('alternatif_paket')
            ? AlternatifPaket::count()
            : 0;


        // =============================================
        // STATISTIK STATUS ALTERNATIF
        // =============================================

        $statusAlternatif = [];

        $jumlahDraft = 0;
        $jumlahMenunggu = 0;
        $jumlahDisetujui = 0;
        $jumlahDitolak = 0;
        $jumlahRevisi = 0;

        if (
            Schema::hasTable('alternatif_paket') &&
            Schema::hasColumn('alternatif_paket', 'status_persetujuan')
        ) {
            $dataStatus = DB::table('alternatif_paket')
                ->select(
                    'status_persetujuan',
                    DB::raw('COUNT(*) as jumlah')
                )
                ->groupBy('status_persetujuan')
                ->get();

            $statusAlternatif = $dataStatus->map(function ($item) {
                return [
                    'status' => $item->status_persetujuan ?: 'Belum diatur',
                    'jumlah' => (int) $item->jumlah,
                ];
            })->values();

            foreach ($dataStatus as $item) {
                $status = strtolower(trim(
                    (string) $item->status_persetujuan
                ));

                switch ($status) {
                    case 'draft':
                        $jumlahDraft = (int) $item->jumlah;
                        break;

                    case 'diajukan':
                        $jumlahMenunggu = (int) $item->jumlah;
                        break;

                    case 'disetujui':
                        $jumlahDisetujui = (int) $item->jumlah;
                        break;

                    case 'ditolak':
                        $jumlahDitolak = (int) $item->jumlah;
                        break;

                    case 'revisi':
                    case 'perlu_revisi':
                        $jumlahRevisi = (int) $item->jumlah;
                        break;
                }
            }
        }


        // =============================================
        // ALTERNATIF MENUNGGU PERSETUJUAN
        // UNTUK ADMIN DAN OWNER
        // =============================================

        $alternatifMenunggu = collect();
        $alternatifTindakLanjut = collect();

        if (
            ($isOwner || $isAdmin) &&
            Schema::hasTable('alternatif_paket') &&
            Schema::hasColumn('alternatif_paket', 'status_persetujuan')
        ) {
            $query = AlternatifPaket::with([
                'perencanaan:id,nama_perencanaan,tanggal_keberangkatan,id_penawaran_penerbangan',
                'perencanaan.penerbangan:id,nama_maskapai',
            ])
                ->where('status_persetujuan', 'diajukan');

            if (Schema::hasColumn('alternatif_paket', 'created_at')) {
                $query->orderByDesc('created_at');
            } else {
                $query->orderByDesc('id');
            }

            $alternatifMenunggu = $query
                ->limit(4)
                ->get();
        }

        if (
            $isAdmin &&
            Schema::hasTable('alternatif_paket') &&
            Schema::hasColumn('alternatif_paket', 'status_persetujuan')
        ) {
            $kolomTindakLanjut = [
                'id',
                'id_perencanaan',
                'nama_alternatif',
                'status_persetujuan',
            ];

            if (Schema::hasColumn('alternatif_paket', 'catatan_revisi')) {
                $kolomTindakLanjut[] = 'catatan_revisi';
            }

            $query = AlternatifPaket::with([
                'perencanaan:id,nama_perencanaan',
            ])
                ->whereIn('status_persetujuan', ['perlu_revisi', 'ditolak']);

            if (Schema::hasColumn('alternatif_paket', 'updated_at')) {
                $query->orderByDesc('updated_at');
            } else {
                $query->orderByDesc('id');
            }

            $alternatifTindakLanjut = $query
                ->limit(4)
                ->get($kolomTindakLanjut);
        }

        // =============================================
        // PAKET PILIHAN
        // =============================================

        $paketPilihan = collect();

        if (
            Schema::hasTable('alternatif_paket') &&
            Schema::hasTable('perencanaan_paket') &&
            Schema::hasColumn('alternatif_paket', 'status_persetujuan')
        ) {
            $query = AlternatifPaket::with([
                'perencanaan:id,nama_perencanaan,tanggal_keberangkatan,id_penawaran_penerbangan',
                'perencanaan.penerbangan:id,nama_maskapai',
                'detailHotel:id,id_alternatif,jenis_lokasi,nama_hotel,jumlah_malam',
            ])
                ->where('status_persetujuan', 'disetujui');

            if (Schema::hasColumn('alternatif_paket', 'created_at')) {
                $query->orderByDesc('created_at');
            } else {
                $query->orderByDesc('id');
            }

            $paketPilihan = $query
                ->limit(6)
                ->get([
                    'id',
                    'id_perencanaan',
                    'nama_alternatif',
                    'harga_jual_quad',
                    'status_persetujuan',
                ]);
        }


        // =============================================
        // AKTIVITAS TERBARU
        // KHUSUS ADMIN
        // =============================================

        $aktivitas = [];

        if ($isAdmin) {
            $daftarTabelAktivitas = [
                'penawaran_penerbangan' => 'Penawaran penerbangan',
                'penawaran_hotel' => 'Penawaran hotel',
                'perencanaan_paket' => 'Perencanaan paket',
            ];

            foreach ($daftarTabelAktivitas as $tabel => $nama) {

                if (
                    Schema::hasTable($tabel) &&
                    Schema::hasColumn($tabel, 'created_at')
                ) {
                    $data = DB::table($tabel)
                        ->select('id', 'created_at')
                        ->whereNotNull('created_at')
                        ->orderByDesc('created_at')
                        ->limit(5)
                        ->get();

                    foreach ($data as $item) {
                        $aktivitas[] = [
                            'judul' => $nama . ' ditambahkan',
                            'tanggal' => $item->created_at,
                            'id' => $item->id,
                        ];
                    }
                }
            }

            usort($aktivitas, function ($a, $b) {
                return strtotime($b['tanggal'])
                    <=> strtotime($a['tanggal']);
            });

            $aktivitas = array_slice($aktivitas, 0, 5);
        } elseif (
            $isOwner &&
            Schema::hasTable('riwayat_keputusan_alternatif')
        ) {
            $aktivitas = \App\Models\RiwayatKeputusanAlternatif::with([
                'alternatif:id,id_perencanaan,nama_alternatif',
                'alternatif.perencanaan:id,nama_perencanaan',
                'pengguna:id,username',
            ])
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    $namaKeputusan = [
                        'disetujui' => 'menyetujui',
                        'perlu_revisi' => 'meminta revisi untuk',
                        'ditolak' => 'menolak',
                    ][$item->keputusan] ?? 'memperbarui';

                    return [
                        'judul' => $namaKeputusan . ' ' . ($item->alternatif?->nama_alternatif ?: 'alternatif paket'),
                        'detail' => $item->alternatif?->perencanaan?->nama_perencanaan,
                        'pengguna' => $item->pengguna?->username,
                        'tanggal' => $item->created_at,
                        'id' => $item->id,
                    ];
                })
                ->all();
        }


        // =============================================
        // DATA PENGINGAT
        // =============================================

        $pengingat = [];

        // =============================================
        // STATISTIK ADMIN
        // =============================================

        $statsAdmin = [
            'penerbangan' => $jumlahPenerbangan,
            'hotel' => $jumlahHotel,
            'perencanaan' => $jumlahPerencanaan,
            'alternatif' => $jumlahAlternatif,
            'menunggu' => $jumlahMenunggu,
            'draft' => $jumlahDraft,
            'disetujui' => $jumlahDisetujui,
            'revisi' => $jumlahRevisi,
            'ditolak' => $jumlahDitolak,
        ];


        // =============================================
        // STATISTIK OWNER
        // =============================================

        $statsOwner = [
            'perencanaan' => $jumlahPerencanaan,
            'alternatif' => $jumlahAlternatif,
            'menunggu' => $jumlahMenunggu,
            'disetujui' => $jumlahDisetujui,
            'ditolak' => $jumlahDitolak,
            'revisi' => $jumlahRevisi,
        ];


        // =============================================
        // KIRIM DATA KE DASHBOARD
        // =============================================

        return Inertia::render('dashboard', [
            'role' => $role,

            'stats' => $isOwner
                ? $statsOwner
                : $statsAdmin,

            'statusAlternatif' => $statusAlternatif,

            'alternatifMenunggu' => $alternatifMenunggu,

            'alternatifTindakLanjut' => $alternatifTindakLanjut,

            'paketPilihan' => $paketPilihan,

            'pengingat' => $pengingat,

            'aktivitas' => $aktivitas,

            'owner' => $isOwner ? $this->ringkasanOwner() : null,
        ]);
    }

    /**
     * Data dashboard owner: fokus pada keputusan yang harus diambil,
     * nilai bisnis tiap pengajuan, dan hal yang segera jatuh tempo.
     */
    private function ringkasanOwner(): array
    {
        $hariIni = now()->startOfDay();

        $antrean = AlternatifPaket::with([
            'perencanaan:id,nama_perencanaan,tanggal_keberangkatan,jumlah_jamaah,id_penawaran_penerbangan',
            'perencanaan.penerbangan:id,nama_maskapai',
        ])
            ->where('status_persetujuan', 'diajukan')
            ->get()
            ->map(function ($alt) use ($hariIni) {
                $p = $alt->perencanaan;
                $jual = (float) ($alt->harga_jual_quad ?? 0);
                $jamaah = (int) ($p?->jumlah_jamaah ?? 0);
                $berangkat = $p?->tanggal_keberangkatan
                    ? \Carbon\Carbon::parse($p->tanggal_keberangkatan)->startOfDay()
                    : null;
                $sisaHari = $berangkat ? (int) $hariIni->diffInDays($berangkat, false) : null;
                $menungguHari = $alt->diajukan_at
                    ? (int) $alt->diajukan_at->copy()->startOfDay()->diffInDays($hariIni)
                    : null;

                return [
                    'id' => $alt->id,
                    'id_perencanaan' => $alt->id_perencanaan,
                    'nama_alternatif' => $alt->nama_alternatif,
                    'nama_perencanaan' => $p?->nama_perencanaan,
                    'maskapai' => $p?->penerbangan?->nama_maskapai,
                    'tanggal_keberangkatan' => $p?->tanggal_keberangkatan,
                    'jumlah_jamaah' => $jamaah,
                    'harga_jual' => $jual,
                    'sisa_hari' => $sisaHari,
                    'menunggu_hari' => $menungguHari,
                    // "Mendesak" murni soal waktu (berangkat ≤ 45 hari), bukan penilaian alternatif.
                    'mendesak' => $sisaHari !== null && $sisaHari <= 45,
                ];
            })
            ->sortBy(fn ($r) => $r['sisa_hari'] ?? 9999)
            ->values();


        $keputusan30 = Schema::hasTable('riwayat_keputusan_alternatif')
            ? \App\Models\RiwayatKeputusanAlternatif::where('created_at', '>=', now()->subDays(30))
                ->selectRaw('keputusan, count(*) as jumlah')
                ->groupBy('keputusan')
                ->pluck('jumlah', 'keputusan')
            : collect();

        $keberangkatan = PerencanaanPaket::with([
            'alternatif:id,id_perencanaan,status_persetujuan',
            'penerbangan:id,nama_maskapai',
        ])
            ->whereDate('tanggal_keberangkatan', '>=', $hariIni)
            ->orderBy('tanggal_keberangkatan')
            ->limit(5)
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'nama' => $p->nama_perencanaan,
                'tanggal' => $p->tanggal_keberangkatan,
                'maskapai' => $p->penerbangan?->nama_maskapai,
                'jumlah_jamaah' => (int) $p->jumlah_jamaah,
                'sisa_hari' => (int) $hariIni->diffInDays(\Carbon\Carbon::parse($p->tanggal_keberangkatan)->startOfDay(), false),
                'disetujui' => $p->alternatif->where('status_persetujuan', 'disetujui')->count(),
                'menunggu' => $p->alternatif->where('status_persetujuan', 'diajukan')->count(),
            ]);

        $batas = $hariIni->copy()->addDays(14);
        $kedaluwarsa = collect();

        if (Schema::hasColumn('penawaran_hotel', 'berlaku_sampai')) {
            $kedaluwarsa = $kedaluwarsa->merge(
                PenawaranHotel::whereBetween('berlaku_sampai', [$hariIni, $batas])
                    ->get(['id', 'nama_hotel', 'nama_vendor', 'berlaku_sampai'])
                    ->map(fn ($h) => [
                        'jenis' => 'Hotel',
                        'nama' => $h->nama_hotel,
                        'detail' => $h->nama_vendor,
                        'berlaku_sampai' => $h->berlaku_sampai,
                        'href' => '/penawaran-hotel/' . $h->id,
                    ])
            );
        }

        if (Schema::hasColumn('penawaran_penerbangan', 'berlaku_sampai')) {
            $kedaluwarsa = $kedaluwarsa->merge(
                PenawaranPenerbangan::whereBetween('berlaku_sampai', [$hariIni, $batas])
                    ->get(['id', 'nama_maskapai', 'kode_penawaran', 'berlaku_sampai'])
                    ->map(fn ($f) => [
                        'jenis' => 'Penerbangan',
                        'nama' => $f->nama_maskapai,
                        'detail' => $f->kode_penawaran,
                        'berlaku_sampai' => $f->berlaku_sampai,
                        'href' => '/penawaran-penerbangan/' . $f->id,
                    ])
            );
        }

        // Rencana yang berangkat dalam 45 hari, dan berapa yang belum punya
        // alternatif disetujui (perlu perhatian Owner).
        $rencana45 = PerencanaanPaket::with('alternatif:id,id_perencanaan,status_persetujuan')
            ->whereBetween('tanggal_keberangkatan', [$hariIni, $hariIni->copy()->addDays(45)])
            ->get(['id', 'tanggal_keberangkatan']);

        return [
            'berangkat45' => [
                'jumlah' => $rencana45->count(),
                'belumSiap' => $rencana45->filter(
                    fn ($p) => $p->alternatif->where('status_persetujuan', 'disetujui')->isEmpty()
                )->count(),
            ],
            'antrean' => $antrean->take(6)->all(),
            'jumlahAntrean' => $antrean->count(),
            'jumlahMendesak' => $antrean->where('mendesak', true)->count(),
            'keputusan30' => [
                'disetujui' => (int) ($keputusan30['disetujui'] ?? 0),
                'revisi' => (int) ($keputusan30['perlu_revisi'] ?? 0),
                'ditolak' => (int) ($keputusan30['ditolak'] ?? 0),
            ],
            'keberangkatan' => $keberangkatan->all(),
            'kedaluwarsa' => $kedaluwarsa->sortBy('berlaku_sampai')->values()->take(5)->all(),
        ];
    }
}
