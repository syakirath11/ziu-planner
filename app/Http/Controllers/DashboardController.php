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
                        $jumlahRevisi = (int) $item->jumlah;
                        break;
                }
            }
        }


        // =============================================
        // ALTERNATIF MENUNGGU PERSETUJUAN
        // KHUSUS OWNER
        // =============================================

        $alternatifMenunggu = collect();

        if (
            $isOwner &&
            Schema::hasTable('alternatif_paket') &&
            Schema::hasColumn('alternatif_paket', 'status_persetujuan')
        ) {
            $query = AlternatifPaket::with('perencanaan')
                ->where('status_persetujuan', 'diajukan');

            if (Schema::hasColumn('alternatif_paket', 'created_at')) {
                $query->orderByDesc('created_at');
            } else {
                $query->orderByDesc('id');
            }

            $alternatifMenunggu = $query
                ->limit(8)
                ->get();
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
            $query = AlternatifPaket::with('perencanaan:id,nama_perencanaan')
                ->where('status_persetujuan', 'disetujui');

            if (Schema::hasColumn('alternatif_paket', 'created_at')) {
                $query->orderByDesc('created_at');
            } else {
                $query->orderByDesc('id');
            }

            $paketPilihan = $query
                ->limit(6)
                ->get(['id', 'id_perencanaan', 'nama_alternatif']);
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

            'paketPilihan' => $paketPilihan,

            'pengingat' => $pengingat,

            'aktivitas' => $aktivitas,
        ]);
    }
}
