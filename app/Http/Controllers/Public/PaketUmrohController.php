<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AlternatifPaket;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PaketUmrohController extends Controller
{
    private const RELASI = [
        'perencanaan.penerbangan.segmenPenerbangan',
        'detailHotel',
    ];

    /** Dipakai bergantian jika Admin belum memilih foto di studio brosur. */
    private const FOTO_BAWAAN = [
        'images/galeri/rombongan.jpeg',
        'images/galeri/makkah-jamaah.jpg',
        'images/galeri/tour.jpeg',
        'images/makkah-login.jpg',
    ];

    private function foto(AlternatifPaket $item): array
    {
        $brosur = $item->pengaturan_brosur ?? [];
        $pilihan = (string) ($brosur['foto'] ?? '');

        if (
            Str::startsWith($pilihan, 'images/')
            && !Str::contains($pilihan, '..')
            && is_file(public_path($pilihan))
        ) {
            return [
                'url' => asset($pilihan),
                'posisi' => ($brosur['fokus_x'] ?? 50) . '% ' . ($brosur['fokus_y'] ?? 50) . '%',
            ];
        }

        $urutan = (int) $item->id_perencanaan % count(self::FOTO_BAWAAN);

        return ['url' => asset(self::FOTO_BAWAAN[$urutan]), 'posisi' => '50% 60%'];
    }

    /**
     * Data yang boleh dilihat Pengunjung. Biaya, kurs, vendor, dan harga
     * hotel sengaja tidak dikirim karena bisa dibaca lewat browser.
     */
    private function dataPublik(AlternatifPaket $item): array
    {
        $perencanaan = $item->perencanaan;
        $penerbangan = $perencanaan?->penerbangan;

        return [
            'id' => $item->id,
            'nama_alternatif' => $item->nama_alternatif,
            'deskripsi' => $item->deskripsi,
            'harga_jual_quad' => $item->harga_jual_quad,
            'harga_jual_triple' => $item->harga_jual_triple,
            'harga_jual_double' => $item->harga_jual_double,
            'foto' => $this->foto($item),
            'brosur_url' => route('public.paket.brosur', [
                'id' => $item->id_perencanaan,
                'alternatif' => $item->id,
            ]),
            'detail_hotel' => $item->detailHotel
                ->map(fn ($hotel) => $hotel->only([
                    'id', 'jenis_lokasi', 'nama_hotel', 'lokasi_hotel', 'jumlah_malam',
                ]))
                ->values(),
            'perencanaan' => [
                'id' => $item->id_perencanaan,
                'nama_perencanaan' => $perencanaan?->nama_perencanaan,
                'tanggal_keberangkatan' => $perencanaan?->tanggal_keberangkatan,
                'penerbangan' => $penerbangan ? [
                    'nama_maskapai' => $penerbangan->nama_maskapai,
                    'durasi_hari' => $penerbangan->durasi_hari,
                    'segmen_penerbangan' => $penerbangan->segmenPenerbangan
                        ->map(fn ($segmen) => $segmen->only([
                            'jenis_perjalanan', 'urutan', 'bandara_asal', 'bandara_tujuan',
                        ]))
                        ->values(),
                ] : null,
            ],
        ];
    }

    /**
     * Menampilkan daftar paket umroh yang telah disetujui.
     */
    public function index()
    {
        return Inertia::render('Public/PaketUmroh', [
            'paket' => AlternatifPaket::with(self::RELASI)
                ->where('status_persetujuan', 'disetujui')
                ->latest()
                ->get()
                ->map(fn ($item) => $this->dataPublik($item)),
        ]);
    }

    /**
     * Menampilkan detail satu alternatif paket.
     */
    public function show($alternatif)
    {
        $item = AlternatifPaket::with(self::RELASI)
            ->where('status_persetujuan', 'disetujui')
            ->findOrFail($alternatif);

        return Inertia::render('Public/DetailPaketUmroh', [
            'item' => $this->dataPublik($item),
            // Pilihan lain pada jadwal yang sama, misalnya Hemat dan Premium.
            'pilihan' => AlternatifPaket::where('id_perencanaan', $item->id_perencanaan)
                ->where('status_persetujuan', 'disetujui')
                ->orderBy('harga_jual_quad')
                ->get(['id', 'nama_alternatif']),
        ]);
    }
}
