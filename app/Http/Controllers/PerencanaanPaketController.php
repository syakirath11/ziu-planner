<?php

namespace App\Http\Controllers;

use App\Models\AlternatifPaket;
use App\Models\DetailHotelAlternatif;
use App\Models\DetailKomponenAlternatif;
use App\Models\KomponenBiaya;
use App\Models\PenawaranHotel;
use App\Models\PenawaranPenerbangan;
use App\Models\PerencanaanPaket;
use App\Models\RevisiHargaPaket;
use App\Models\RiwayatKeputusanAlternatif;
use App\Models\User;
use App\Notifications\NotifikasiSistem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PerencanaanPaketController extends Controller
{
    private const KAPASITAS_KAMAR = [
        'quad' => 4,
        'triple' => 3,
        'double' => 2,
    ];

    /* =====================================================
       HELPER DATA
    ===================================================== */

    private function siapkanPeriodeHotel($data): array
    {
        if (is_string($data)) {
            $data = json_decode($data, true);
        }

        return collect($data ?? [])
            ->map(fn($item, $i) => array_merge(
                (array) $item,
                ['periode_index' => (int) $i]
            ))
            ->sortBy(fn($item) => $item['mulai'] ?? '9999-12-31')
            ->values()
            ->all();
    }

    private function formatHotel(PenawaranHotel $hotel): array
    {
        return [
            'id' => $hotel->id,
            'nama_hotel' => $hotel->nama_hotel,
            'nama_vendor' => $hotel->nama_vendor,
            'lokasi_hotel' => $hotel->lokasi_hotel,
            'mata_uang' => $hotel->mata_uang,
            'data_periode_harga' => $this->siapkanPeriodeHotel(
                $hotel->data_periode_harga
            ),
        ];
    }

    private function ambilHotelTersedia(array $idTambahan = [])
    {
        return PenawaranHotel::where(
            fn($q) => $q->where('status_penawaran', 'aktif')
                ->orWhereIn('id', $idTambahan)
        )
            ->orderBy('nama_hotel')
            ->get()
            ->map(fn($hotel) => $this->formatHotel($hotel));
    }

    private function ambilKomponenMaster()
    {
        return KomponenBiaya::where('status', 'aktif')
            ->orderBy('id')
            ->get()
            ->map(fn($item) => [
                'id_komponen_biaya' => $item->id,
                'nama_komponen' => $item->nama_komponen,
                'kategori' => $item->kategori,
                'satuan' => 'per_jamaah',
                'mata_uang' => $item->mata_uang,
                'nominal' => (float) $item->nominal_default,
                'keterangan' => $item->keterangan,
                'dipilih' => true,
                'is_custom' => false,
            ])
            ->values();
    }

    private function cariAlternatif(
        $id,
        $alternatif,
        array $with = [],
        ?string $status = null
    ): AlternatifPaket {
        return AlternatifPaket::with($with)
            ->where('id_perencanaan', $id)
            ->when(
                $status,
                fn($q) => $q->where('status_persetujuan', $status)
            )
            ->findOrFail($alternatif);
    }

    private function pastikanBisaDiubah(AlternatifPaket $alternatif): void
    {
        abort_unless(
            in_array(
                $alternatif->status_persetujuan,
                ['draft', 'ditolak', 'perlu_revisi'],
                true
            ),
            403,
            'Alternatif yang sedang diajukan atau sudah disetujui tidak dapat diubah.'
        );
    }

    private function kirimNotifikasi(
        string $role,
        AlternatifPaket $alternatif,
        PerencanaanPaket $perencanaan,
        string $judul,
        string $pesan,
        string $jenis
    ): void {
        Notification::send(
            User::where('role', $role)->get(),
            new NotifikasiSistem([
                'judul' => $judul,
                'pesan' => $pesan,
                'jenis' => $jenis,
                'url' => route('paket.show', $perencanaan->id),
                'alternatif_id' => $alternatif->id,
            ])
        );
    }

    /* =====================================================
       PERENCANAAN
    ===================================================== */

    public function index()
    {
        return Inertia::render('Paket/Index', [
            'perencanaan' => PerencanaanPaket::with([
                'penerbangan',
                'alternatif',
            ])->latest()->get(),
        ]);
    }

    public function create()
    {
        $penerbangan = PenawaranPenerbangan::with('segmenPenerbangan')
            ->latest()
            ->get()
            ->map(fn($item) => [
                'id' => $item->id,
                'kode_penawaran' => $item->kode_penawaran,
                'nama_maskapai' => $item->nama_maskapai,
                'tanggal_keberangkatan' => $item->tanggal_keberangkatan?->format('Y-m-d'),
                'tanggal_kepulangan' => $item->tanggal_kepulangan?->format('Y-m-d'),
                'durasi_hari' => $item->durasi_hari,
                'jumlah_seat' => $item->jumlah_seat,
                'harga_tiket' => $item->harga_tiket,
                'status_dp' => $item->status_dp,
                'segmen' => $item->segmenPenerbangan,
            ]);

        return Inertia::render('Paket/Create', [
            'penerbangan' => $penerbangan,
            'hotelTersedia' => $this->ambilHotelTersedia(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_perencanaan' => ['required', 'string', 'max:150'],
            'tanggal_keberangkatan' => ['required', 'date_format:Y-m-d'],
            'jumlah_jamaah' => ['required', 'integer', 'min:1'],
            'id_penawaran_penerbangan' => ['required', 'exists:penawaran_penerbangan,id'],
            'catatan' => ['nullable', 'string'],
        ], [
            'nama_perencanaan.required' => 'Nama perencanaan wajib diisi.',
            'tanggal_keberangkatan.required' => 'Tanggal keberangkatan wajib diisi.',
            'tanggal_keberangkatan.date_format' => 'Tanggal keberangkatan harus sesuai dengan jadwal penerbangan.',
            'jumlah_jamaah.required' => 'Jumlah jamaah wajib diisi.',
            'jumlah_jamaah.min' => 'Jumlah jamaah minimal 1 orang.',
            'id_penawaran_penerbangan.required' => 'Pilih salah satu penawaran penerbangan.',
        ]);

        $penerbangan = PenawaranPenerbangan::findOrFail(
            $validated['id_penawaran_penerbangan']
        );

        if (
            (int) $validated['jumlah_jamaah']
            > (int) $penerbangan->jumlah_seat
        ) {
            throw ValidationException::withMessages([
                'jumlah_jamaah' => 'Jumlah jamaah melebihi jumlah seat pada penawaran penerbangan.',
            ]);
        }

        $tanggalPenerbangan = $penerbangan->tanggal_keberangkatan?->toDateString();
        if (
            !$tanggalPenerbangan ||
            $validated['tanggal_keberangkatan'] !== $tanggalPenerbangan
        ) {
            throw ValidationException::withMessages([
                'tanggal_keberangkatan' => 'Tanggal keberangkatan harus sesuai dengan penerbangan yang dipilih.',
            ]);
        }

        $perencanaan = PerencanaanPaket::create([
            'kode_perencanaan' => 'PKT-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
            'nama_perencanaan' => $validated['nama_perencanaan'],
            'tanggal_keberangkatan' => $validated['tanggal_keberangkatan'],
            'jumlah_jamaah' => $validated['jumlah_jamaah'],
            'id_penawaran_penerbangan' => $validated['id_penawaran_penerbangan'] ?? null,
            'status' => 'draft',
            'catatan' => $validated['catatan'] ?? null,
            'id_pengguna' => Auth::id(),
        ]);

        return redirect()
            ->route('paket.show', $perencanaan->id)
            ->with('success', 'Perencanaan paket berhasil dibuat.');
    }

    public function show($id)
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan.segmenPenerbangan',
            'alternatif.detailHotel',
            'alternatif.detailKomponen',
        ])->findOrFail($id);

        return Inertia::render('Paket/Show', [
            'perencanaan' => $perencanaan,
            'hotelTersedia' => $this->ambilHotelTersedia(),
            'komponenMaster' => KomponenBiaya::orderBy('nama_komponen')
                ->get([
                    'id',
                    'nama_komponen',
                    'kategori',
                    'satuan',
                    'nominal_default',
                    'mata_uang',
                    'status',
                    'keterangan',
                ]),
        ]);
    }

    /**
     * Tinjau Alternatif: menampilkan data semua alternatif secara berdampingan
     * untuk ditinjau Admin dan Owner. Tidak ada penilaian atau peringkat.
     */
    public function tinjauAlternatif($id)
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan.segmenPenerbangan',
            'alternatif.detailHotel',
            'alternatif.detailKomponen',
        ])->findOrFail($id);

        return Inertia::render('Paket/TinjauAlternatif', [
            'perencanaan' => $perencanaan,
        ]);
    }

    public function destroy($id)
    {
        PerencanaanPaket::findOrFail($id)->delete();

        return redirect()
            ->route('paket.index')
            ->with('success', 'Perencanaan paket berhasil dihapus.');
    }

    /* =====================================================
       MASTER KOMPONEN BIAYA
    ===================================================== */

    private function validasiKomponen(Request $request): array
    {
        return array_merge(['keterangan' => null], $request->validate([
            'nama_komponen' => ['required', 'string', 'max:150'],
            'kategori' => ['required', 'string', 'max:80'],
            'satuan' => ['required', 'in:per_jamaah,per_grup'],
            'nominal_default' => ['required', 'numeric', 'min:0'],
            'mata_uang' => ['required', 'in:IDR,SAR,USD'],
            'keterangan' => ['nullable', 'string'],
        ]));
    }

    public function storeKomponen(Request $request, $id)
    {
        PerencanaanPaket::findOrFail($id);

        KomponenBiaya::create(
            $this->validasiKomponen($request) + ['status' => 'aktif']
        );

        return redirect()
            ->route('paket.show', $id)
            ->with('success', 'Komponen biaya berhasil ditambahkan.');
    }

    public function updateKomponen(Request $request, $id, $komponen)
    {
        PerencanaanPaket::findOrFail($id);

        KomponenBiaya::findOrFail($komponen)
            ->update($this->validasiKomponen($request));

        return redirect()
            ->route('paket.show', $id)
            ->with('success', 'Komponen biaya berhasil diperbarui.');
    }

    public function destroyKomponen($id, $komponen)
    {
        PerencanaanPaket::findOrFail($id);

        KomponenBiaya::findOrFail($komponen)
            ->update(['status' => 'nonaktif']);

        return redirect()
            ->route('paket.show', $id)
            ->with('success', 'Komponen biaya berhasil dinonaktifkan.');
    }
    public function katalog()
    {
        $simulasi = app(SimulasiController::class);

        $alternatifList = AlternatifPaket::with([
            'perencanaan.penerbangan',
            'detailHotel',
            'detailKomponen',
        ])
            ->where('status_persetujuan', 'disetujui')
            ->whereHas('perencanaan')
            ->orderByDesc('diputuskan_at')
            ->get()
            ->each(function ($alt) use ($simulasi) {
                // Harga yang akan tercetak di brosur dihitung ulang dari rincian
                // biaya. Dikirim ke halaman supaya admin bisa mencocokkan dengan
                // harga yang disetujui owner sebelum brosur diunduh.
                $alt->setAttribute(
                    'harga_brosur',
                    $simulasi->hitungAwal($alt, $alt->perencanaan)['jual']
                );
            });

        return Inertia::render('Katalog/Index', [
            'alternatifList' => $alternatifList,
            'fotoKatalog' => collect($this->bankFoto())->pluck('url')->take(3)->values(),
            'bankFoto' => $this->bankFoto(),
        ]);
    }

    /** Folder foto yang boleh dipakai brosur, relatif ke public/. */
    private const FOLDER_FOTO = ['images/brosur', 'images/galeri', 'images/bank-foto'];
    private const FOLDER_UNGGAHAN = 'images/bank-foto';

    private function bankFoto(): array
    {
        $daftar = [[
            'path' => 'images/makkah-login.jpg',
            'url' => asset('images/makkah-login.jpg'),
            'nama' => 'Ka\'bah',
            'unggahan' => false,
        ]];

        foreach (self::FOLDER_FOTO as $folder) {
            $dir = public_path($folder);
            if (!is_dir($dir)) {
                continue;
            }

            $file = collect(glob($dir . '/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', GLOB_BRACE) ?: [])
                ->sortByDesc(fn ($f) => filemtime($f));

            foreach ($file as $f) {
                $path = $folder . '/' . basename($f);
                $daftar[] = [
                    'path' => $path,
                    'url' => asset($path),
                    'nama' => Str::of(pathinfo($f, PATHINFO_FILENAME))
                        ->replaceMatches('/^\d{10,}-/', '')
                        ->replace(['-', '_'], ' ')
                        ->title()
                        ->toString(),
                    'unggahan' => $folder === self::FOLDER_UNGGAHAN,
                ];
            }
        }

        return $daftar;
    }

    public function unggahFotoKatalog(Request $request)
    {
        $request->validate([
            'foto' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
        ], [
            'foto.required' => 'Pilih foto terlebih dahulu.',
            'foto.image' => 'File harus berupa gambar.',
            'foto.mimes' => 'Format foto harus JPG, PNG, atau WEBP.',
            'foto.max' => 'Ukuran foto maksimal 5 MB.',
        ]);

        $file = $request->file('foto');
        $nama = now()->timestamp . '-' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME) ?: 'foto')
            . '.' . strtolower($file->getClientOriginalExtension());

        if (!is_dir(public_path(self::FOLDER_UNGGAHAN))) {
            mkdir(public_path(self::FOLDER_UNGGAHAN), 0755, true);
        }

        $file->move(public_path(self::FOLDER_UNGGAHAN), $nama);

        return back()->with([
            'success' => 'Foto ditambahkan ke bank foto.',
            'fotoBaru' => self::FOLDER_UNGGAHAN . '/' . $nama,
        ]);
    }

    /**
     * Menyimpan desain brosur yang dipakai halaman publik (pembaruan brosur).
     * Paket yang disetujui Owner tetap langsung tampil di halaman publik;
     * tanpa pengaturan ini, brosur memakai desain bawaan.
     */
    public function terbitkanBrosur(Request $request, $alternatif)
    {
        $alt = AlternatifPaket::where('status_persetujuan', 'disetujui')->findOrFail($alternatif);

        $validated = $request->validate([
            'tema_brosur' => 'required|in:minimalis,editorial,luxury,modern,islamic',
            'warna_brosur' => 'required|in:navy,zamzam,emas,teal,mono',
            'foto' => 'nullable|string|max:255',
            'elemen_promosi' => 'nullable|array|max:10',
            'elemen_promosi.*.jenis' => 'required|string|max:30',
            'elemen_promosi.*.teks' => 'required|string|max:150',
            'fokus_x' => 'nullable|numeric|between:0,100',
            'fokus_y' => 'nullable|numeric|between:0,100',
            'zoom' => 'nullable|numeric|between:1,3',
        ]);

        $foto = $validated['foto'] ?? null;
        if ($foto && (!Str::startsWith($foto, 'images/') || Str::contains($foto, '..') || !is_file(public_path($foto)))) {
            $foto = null;
        }

        $alt->update([
            'pengaturan_brosur' => [
                'tema_brosur' => $validated['tema_brosur'],
                'warna_brosur' => $validated['warna_brosur'],
                'foto' => $foto,
                'elemen_promosi' => array_values($validated['elemen_promosi'] ?? []),
                'fokus_x' => isset($validated['fokus_x']) ? (float) $validated['fokus_x'] : null,
                'fokus_y' => isset($validated['fokus_y']) ? (float) $validated['fokus_y'] : null,
                'zoom' => isset($validated['fokus_x']) ? (float) ($validated['zoom'] ?? 1) : null,
                'diterbitkan_at' => now()->toIso8601String(),
                'diterbitkan_oleh' => Auth::user()?->username,
            ],
        ]);

        return back()->with('success', 'Desain brosur website disimpan.');
    }

    public function hapusFotoKatalog(Request $request)
    {
        $path = (string) $request->input('path');

        // Hanya foto unggahan yang boleh dihapus; foto bawaan tetap aman.
        if (!Str::startsWith($path, self::FOLDER_UNGGAHAN . '/') || Str::contains($path, '..')) {
            abort(403);
        }

        $lokasi = public_path($path);
        if (is_file($lokasi)) {
            unlink($lokasi);
        }

        return back()->with('success', 'Foto dihapus dari bank foto.');
    }

    /* =====================================================
       ALTERNATIF: VALIDASI
    ===================================================== */

    private function siapkanInputAlternatif(Request $request): array
    {
        $validated = $request->validate([
            'nama_alternatif' => 'required|string|max:100',
            'deskripsi' => 'nullable|string',
            'kurs_sar' => 'required|numeric|gt:0',

            'hotel' => 'required|array|size:2',
            'hotel.*.id_penawaran_hotel' => 'required|exists:penawaran_hotel,id',
            'hotel.*.jenis_lokasi' => 'required|in:Makkah,Madinah',
            'hotel.*.periode_index' => 'required|integer|min:0',
            'hotel.*.jumlah_malam' => 'required|integer|min:1',

            'komponen' => 'nullable|array',
            'komponen.*.id_komponen_biaya' => 'nullable|integer|exists:komponen_biaya,id',
            'komponen.*.nama_komponen' => 'required|string|max:150',
            'komponen.*.kategori' => 'nullable|string|max:80',
            'komponen.*.mata_uang' => 'required|in:IDR,SAR',
            'komponen.*.nominal' => 'required|numeric|min:0',
            'komponen.*.keterangan' => 'nullable|string',
            'komponen.*.dipilih' => 'sometimes|boolean',
        ], [
            'nama_alternatif.required' => 'Nama alternatif wajib diisi.',
            'kurs_sar.required' => 'Kurs SAR wajib diisi.',
            'kurs_sar.gt' => 'Kurs SAR harus lebih dari 0.',
            'hotel.size' => 'Pilih tepat satu hotel Makkah dan satu hotel Madinah.',
            'hotel.*.jumlah_malam.min' => 'Jumlah malam minimal 1.',
            'komponen.*.nama_komponen.required' => 'Nama komponen biaya wajib diisi.',
            'komponen.*.nominal.required' => 'Nominal komponen biaya wajib diisi.',
        ]);

        $lokasi = collect($validated['hotel'])
            ->pluck('jenis_lokasi')
            ->countBy();

        if (
            $lokasi->get('Makkah', 0) !== 1 ||
            $lokasi->get('Madinah', 0) !== 1
        ) {
            throw ValidationException::withMessages([
                'hotel' => 'Pilih tepat satu hotel Makkah dan satu hotel Madinah.',
            ]);
        }

        $komponenTerpilih = collect($validated['komponen'] ?? [])
            ->filter(fn($item) => ($item['dipilih'] ?? true) == true)
            ->values();

        return [$validated, $komponenTerpilih];
    }

    /* =====================================================
       ALTERNATIF: SIMPAN DETAIL & HITUNG
    ===================================================== */

    private function siapkanDataDetailHotel(
        array $item,
        array $idHotelTerpakai = []
    ): array {
        $penawaran = PenawaranHotel::where(
            fn($q) => $q->where('status_penawaran', 'aktif')
                ->orWhereIn('id', $idHotelTerpakai)
        )->findOrFail($item['id_penawaran_hotel']);

        $mataUang = strtoupper($penawaran->mata_uang);

        if (!in_array($mataUang, ['IDR', 'SAR'], true)) {
            throw ValidationException::withMessages([
                'hotel' => 'Hotel hanya mendukung mata uang IDR dan SAR.',
            ]);
        }

        $kataLokasi = $item['jenis_lokasi'] === 'Makkah'
            ? ['makkah', 'mekkah', 'mekah']
            : ['madinah', 'medina'];

        if (
            !Str::contains(
                mb_strtolower($penawaran->lokasi_hotel ?? ''),
                $kataLokasi
            )
        ) {
            throw ValidationException::withMessages([
                'hotel' => 'Lokasi hotel yang dipilih tidak sesuai dengan kota tujuan.',
            ]);
        }

        $periode = $this->siapkanPeriodeHotel(
            $penawaran->data_periode_harga
        );

        $periode = collect($periode)->firstWhere(
            'periode_index',
            (int) $item['periode_index']
        );

        if (!$periode) {
            throw ValidationException::withMessages([
                'hotel' => 'Periode harga hotel yang dipilih tidak tersedia.',
            ]);
        }

        foreach (array_keys(self::KAPASITAS_KAMAR) as $tipe) {
            if (!isset($periode[$tipe]) || !is_numeric($periode[$tipe])) {
                throw ValidationException::withMessages([
                    'hotel' => "Harga {$tipe} pada periode hotel belum lengkap.",
                ]);
            }
        }

        return [
            'id_penawaran_hotel' => $penawaran->id,
            'jenis_lokasi' => $item['jenis_lokasi'],
            'nama_hotel' => $penawaran->nama_hotel,
            'nama_vendor' => $penawaran->nama_vendor,
            'lokasi_hotel' => $penawaran->lokasi_hotel,
            'periode_harga' => ($periode['mulai'] ?? '-') . ' - ' . ($periode['akhir'] ?? '-'),
            'jumlah_malam' => $item['jumlah_malam'],
            'mata_uang' => $mataUang,
            'harga_quad' => $periode['quad'],
            'harga_triple' => $periode['triple'],
            'harga_double' => $periode['double'],
        ];
    }

    private function simpanDetailHotel(
        AlternatifPaket $alternatif,
        array $item,
        array $idHotelTerpakai = []
    ): void {
        DetailHotelAlternatif::create([
            'id_alternatif' => $alternatif->id,
            ...$this->siapkanDataDetailHotel($item, $idHotelTerpakai),
        ]);
    }

    private function simpanDetailKomponen(
        AlternatifPaket $alternatif,
        $komponenTerpilih
    ): void {
        foreach ($komponenTerpilih as $item) {
            $idKomponen = $item['id_komponen_biaya'] ?? null;

            if (
                $idKomponen &&
                !KomponenBiaya::where('status', 'aktif')
                    ->whereKey($idKomponen)
                    ->exists()
            ) {
                throw ValidationException::withMessages([
                    'komponen' => 'Salah satu komponen master sudah tidak aktif. Silakan muat ulang halaman.',
                ]);
            }

            DetailKomponenAlternatif::create([
                'id_alternatif' => $alternatif->id,
                'id_komponen_biaya' => $idKomponen,
                'nama_komponen' => $item['nama_komponen'],
                'kategori' => $item['kategori'] ?? null,
                'satuan' => 'per_jamaah',
                'mata_uang' => strtoupper($item['mata_uang']),
                'nominal' => $item['nominal'],
                'keterangan' => $item['keterangan'] ?? null,
            ]);
        }
    }

    private function keRupiah(
        float $nominal,
        string $mataUang,
        float $kurs,
        string $bagian
    ): float {
        return match (strtoupper($mataUang)) {
            'IDR' => $nominal,
            'SAR' => $nominal * $kurs,
            default => throw ValidationException::withMessages([
                $bagian => "Mata uang {$bagian} belum didukung.",
            ]),
        };
    }

    private function hitungBiayaAlternatif(
        AlternatifPaket $alternatif,
        PerencanaanPaket $perencanaan
    ): array {
        $kurs = (float) $alternatif->kurs_sar;
        $tiket = (float) (
            $alternatif->harga_tiket
            ?? $perencanaan->penerbangan?->harga_tiket
            ?? 0
        );

        $biaya = [];
        $jual = [];

        foreach (self::KAPASITAS_KAMAR as $tipe => $kapasitas) {
            $total = $tiket;

            foreach ($alternatif->detailHotel as $hotel) {
                $hargaKamar = (float) $hotel->{'harga_' . $tipe}
                    * (int) $hotel->jumlah_malam;

                $total += $this->keRupiah(
                    $hargaKamar,
                    $hotel->mata_uang,
                    $kurs,
                    'hotel'
                ) / $kapasitas;
            }

            foreach ($alternatif->detailKomponen as $komponen) {
                $total += $this->keRupiah(
                    (float) $komponen->nominal,
                    $komponen->mata_uang,
                    $kurs,
                    'komponen'
                );
            }

            $biaya[$tipe] = round($total, 2);

            $jual[$tipe] = (int) (
                ceil($total / 100000) * 100000
            );
        }

        return compact('biaya', 'jual');
    }

    private function isiDetailDanHitung(
        AlternatifPaket $alternatif,
        PerencanaanPaket $perencanaan,
        array $validated,
        $komponenTerpilih,
        array $idHotelTerpakai = []
    ): void {
        foreach ($validated['hotel'] as $item) {
            $this->simpanDetailHotel(
                $alternatif,
                $item,
                $idHotelTerpakai
            );
        }

        $this->simpanDetailKomponen(
            $alternatif,
            $komponenTerpilih
        );

        $alternatif->load([
            'detailHotel',
            'detailKomponen',
        ]);

        $hasil = $this->hitungBiayaAlternatif(
            $alternatif,
            $perencanaan
        );

        $alternatif->update([
            'total_biaya_quad' => $hasil['biaya']['quad'],
            'total_biaya_triple' => $hasil['biaya']['triple'],
            'total_biaya_double' => $hasil['biaya']['double'],

            'harga_jual_quad' => $hasil['jual']['quad'],
            'harga_jual_triple' => $hasil['jual']['triple'],
            'harga_jual_double' => $hasil['jual']['double'],
        ]);
    }

    /* =====================================================
       ALTERNATIF: CRUD
    ===================================================== */

    public function createAlternatif($id)
    {
        return Inertia::render('Paket/Alternatif/Create', [
            'perencanaan' => PerencanaanPaket::with(
                'penerbangan.segmenPenerbangan'
            )->findOrFail($id),

            'hotelTersedia' => $this->ambilHotelTersedia(),
            'komponenMaster' => $this->ambilKomponenMaster(),
        ]);
    }

    public function storeAlternatif(Request $request, $id)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')
            ->findOrFail($id);

        [$validated, $komponenTerpilih] =
            $this->siapkanInputAlternatif($request);

        DB::transaction(function () use ($validated, $komponenTerpilih, $perencanaan) {
            $alternatif = AlternatifPaket::create([
                'id_perencanaan' => $perencanaan->id,
                'nama_alternatif' => $validated['nama_alternatif'],
                'deskripsi' => $validated['deskripsi'] ?? null,
                'kurs_sar' => $validated['kurs_sar'],
                'status_persetujuan' => 'draft',

                'urutan' => (
                    AlternatifPaket::where(
                        'id_perencanaan',
                        $perencanaan->id
                    )->max('urutan') ?? 0
                ) + 1,
            ]);

            $this->isiDetailDanHitung(
                $alternatif,
                $perencanaan,
                $validated,
                $komponenTerpilih
            );
        });

        return redirect()
            ->route('paket.show', $perencanaan->id)
            ->with(
                'success',
                'Alternatif berhasil disimpan. Harga Quad, Triple, dan Double sudah dihitung.'
            );
    }

    public function editAlternatif($id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')
            ->findOrFail($id);

        $data = $this->cariAlternatif(
            $id,
            $alternatif,
            ['detailHotel', 'detailKomponen']
        );

        $this->pastikanBisaDiubah($data);

        $idHotelTerpakai = $data->detailHotel
            ->pluck('id_penawaran_hotel')
            ->filter()
            ->values()
            ->all();

        return Inertia::render('Paket/Alternatif/Edit', [
            'perencanaan' => $perencanaan,
            'alternatif' => $data,
            'hotel' => $this->ambilHotelTersedia($idHotelTerpakai),
            'komponen' => $data->detailKomponen,
        ]);
    }

    public function updateAlternatif(Request $request, $id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')
            ->findOrFail($id);

        $data = $this->cariAlternatif(
            $id,
            $alternatif,
            ['detailHotel']
        );

        $this->pastikanBisaDiubah($data);

        [$validated, $komponenTerpilih] =
            $this->siapkanInputAlternatif($request);

        $idHotelTerpakai = $data->detailHotel
            ->pluck('id_penawaran_hotel')
            ->filter()
            ->values()
            ->all();

        DB::transaction(function () use ($validated, $komponenTerpilih, $perencanaan, $data, $idHotelTerpakai) {
            $data->update([
                'nama_alternatif' => $validated['nama_alternatif'],
                'deskripsi' => $validated['deskripsi'] ?? null,
                'kurs_sar' => $validated['kurs_sar'],
                'status_persetujuan' => 'draft',
                'catatan_revisi' => null,
                'diajukan_at' => null,
                'diputuskan_at' => null,
            ]);

            DetailHotelAlternatif::where(
                'id_alternatif',
                $data->id
            )->delete();

            DetailKomponenAlternatif::where(
                'id_alternatif',
                $data->id
            )->delete();

            $this->isiDetailDanHitung(
                $data,
                $perencanaan,
                $validated,
                $komponenTerpilih,
                $idHotelTerpakai
            );
        });

        return redirect()
            ->route('paket.show', $perencanaan->id)
            ->with(
                'success',
                'Alternatif berhasil diperbarui dan harga jual sudah dihitung ulang.'
            );
    }

    /* =====================================================
       ALUR PERSETUJUAN ALTERNATIF
    ===================================================== */

    public function ajukanAlternatif($id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::findOrFail($id);

        $data = $this->cariAlternatif($id, $alternatif);

        $this->pastikanBisaDiubah($data);

        $data->update([
            'status_persetujuan' => 'diajukan',
            'catatan_revisi' => null,
            'diajukan_at' => now(),
            'diputuskan_at' => null,
        ]);

        $this->kirimNotifikasi(
            'owner',
            $data,
            $perencanaan,
            'Alternatif Menunggu Persetujuan',
            "Alternatif {$data->nama_alternatif} dari perencanaan {$perencanaan->nama_perencanaan} perlu diperiksa.",
            'pengajuan'
        );

        return redirect()
            ->route('paket.show', $id)
            ->with('success', 'Alternatif berhasil diajukan kepada Owner.');
    }


    public function setujuiAlternatif($id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::findOrFail($id);

        // Owner dapat menyetujui alternatif berstatus draft
        // maupun alternatif yang sudah diajukan Admin.
        $data = AlternatifPaket::where('id_perencanaan', $id)
            ->whereIn('status_persetujuan', ['draft', 'diajukan'])
            ->findOrFail($alternatif);

        $data->update([
            'status_persetujuan' => 'disetujui',
            'catatan_revisi' => null,
            'diputuskan_at' => now(),
        ]);

        $this->kirimNotifikasi(
            'admin',
            $data,
            $perencanaan,
            'Alternatif Disetujui Owner',
            "Alternatif {$data->nama_alternatif} pada perencanaan {$perencanaan->nama_perencanaan} telah disetujui dan siap diproses untuk publikasi.",
            'disetujui'
        );

        return back()->with(
            'success',
            'Alternatif berhasil disetujui.'
        );
    }
    public function tolakAlternatif(Request $request, $id, $alternatif)
    {
        $validated = $request->validate([
            'catatan_revisi' => ['required', 'string', 'max:2000'],
        ], [
            'catatan_revisi.required' => 'Alasan penolakan wajib diisi.',
        ]);

        $perencanaan = PerencanaanPaket::findOrFail($id);

        $dataAlternatif = AlternatifPaket::where(
            'id_perencanaan',
            $perencanaan->id
        )->findOrFail($alternatif);

        if ($dataAlternatif->status_persetujuan !== 'diajukan') {
            return back()->with(
                'error',
                'Alternatif ini tidak sedang menunggu evaluasi.'
            );
        }

        DB::transaction(function () use ($dataAlternatif, $validated) {
            $dataAlternatif->update([
                'status_persetujuan' => 'ditolak',
                'catatan_revisi' => $validated['catatan_revisi'],
                'diputuskan_at' => now(),
            ]);

            RiwayatKeputusanAlternatif::create([
                'id_alternatif' => $dataAlternatif->id,
                'id_pengguna' => Auth::id(),
                'keputusan' => 'ditolak',
                'catatan' => $validated['catatan_revisi'],
            ]);
        });

        return back()->with(
            'success',
            'Alternatif berhasil ditolak.'
        );
    }

    private function snapshotHargaAlternatif(
        AlternatifPaket $alternatif,
        PerencanaanPaket $perencanaan,
        array $metadata = []
    ): array {
        $alternatif->loadMissing(['detailHotel', 'detailKomponen']);
        $hasil = $this->hitungBiayaAlternatif($alternatif, $perencanaan);

        return array_merge([
            'kategori_revisi' => 'Versi awal',
            'tanggal_berlaku' => $alternatif->created_at?->toDateString()
                ?? now()->toDateString(),
            'alasan' => 'Harga awal alternatif paket.',
            'harga_tiket' => (float) (
                $alternatif->harga_tiket
                ?? $perencanaan->penerbangan?->harga_tiket
                ?? 0
            ),
            'kurs_sar' => (float) $alternatif->kurs_sar,
            'hotel' => $alternatif->detailHotel
                ->map(fn($hotel) => [
                    'id_penawaran_hotel' => $hotel->id_penawaran_hotel,
                    'jenis_lokasi' => $hotel->jenis_lokasi,
                    'nama_hotel' => $hotel->nama_hotel,
                    'nama_vendor' => $hotel->nama_vendor,
                    'lokasi_hotel' => $hotel->lokasi_hotel,
                    'periode_harga' => $hotel->periode_harga,
                    'jumlah_malam' => (int) $hotel->jumlah_malam,
                    'mata_uang' => $hotel->mata_uang,
                    'harga_quad' => (float) $hotel->harga_quad,
                    'harga_triple' => (float) $hotel->harga_triple,
                    'harga_double' => (float) $hotel->harga_double,
                ])
                ->values()
                ->all(),
            'komponen' => $alternatif->detailKomponen
                ->map(fn($komponen) => [
                    'nama_komponen' => $komponen->nama_komponen,
                    'kategori' => $komponen->kategori,
                    'mata_uang' => $komponen->mata_uang,
                    'nominal' => (float) $komponen->nominal,
                    'keterangan' => $komponen->keterangan,
                ])
                ->values()
                ->all(),
            'total_biaya' => $hasil['biaya'],
            'harga_jual' => $hasil['jual'],
        ], $metadata);
    }

    private function formHotelAlternatif(AlternatifPaket $alternatif, $hotelTersedia): array
    {
        return $alternatif->detailHotel
            ->map(function ($detail) use ($hotelTersedia) {
                $hotel = collect($hotelTersedia)->firstWhere(
                    'id',
                    $detail->id_penawaran_hotel
                );

                $periodeIndex = collect($hotel['data_periode_harga'] ?? [])
                    ->search(function ($periode) use ($detail) {
                        $label = ($periode['mulai'] ?? '-') . ' - '
                            . ($periode['akhir'] ?? '-');

                        return $label === $detail->periode_harga;
                    });

                $periode = $periodeIndex === false
                    ? null
                    : ($hotel['data_periode_harga'][$periodeIndex] ?? null);

                return [
                    'id_penawaran_hotel' => $detail->id_penawaran_hotel ?? '',
                    'jenis_lokasi' => $detail->jenis_lokasi,
                    'periode_index' => $periode['periode_index'] ?? '',
                    'jumlah_malam' => (int) $detail->jumlah_malam,
                ];
            })
            ->values()
            ->all();
    }

    public function revisiHarga($id, $alternatif)
    {
        abort_unless(
            in_array(Auth::user()->role, ['admin', 'owner'], true),
            403
        );

        $perencanaan = PerencanaanPaket::with('penerbangan')
            ->findOrFail($id);
        $data = $this->cariAlternatif(
            $id,
            $alternatif,
            ['detailHotel', 'detailKomponen', 'revisiHarga.pengguna', 'revisiHarga.penyetuju']
        );

        abort_unless(
            $data->status_persetujuan === 'disetujui',
            403,
            'Revisi harga hanya tersedia untuk alternatif yang sudah disetujui.'
        );

        $revisi = $data->revisiHarga;
        $idHotelTerpakai = $data->detailHotel
            ->pluck('id_penawaran_hotel')
            ->filter()
            ->all();

        foreach ($revisi as $item) {
            $idHotelTerpakai = array_merge(
                $idHotelTerpakai,
                collect($item->data_revisi['hotel'] ?? [])
                    ->pluck('id_penawaran_hotel')
                    ->filter()
                    ->all()
            );
        }

        $hotelTersedia = $this->ambilHotelTersedia(
            array_values(array_unique($idHotelTerpakai))
        );
        $aktif = $revisi->firstWhere('status', 'aktif');
        $snapshotAwal = $this->snapshotHargaAlternatif($data, $perencanaan);
        $snapshotAktif = $aktif?->data_revisi ?? $snapshotAwal;
        $draft = $revisi->firstWhere('status', 'draft');
        $diajukan = $revisi->firstWhere('status', 'diajukan');

        $riwayat = $revisi
            ->map(fn($item) => [
                'id' => $item->id,
                'versi' => $item->versi,
                'status' => $item->status,
                'kategori_revisi' => $item->kategori_revisi,
                'tanggal_berlaku' => $item->tanggal_berlaku?->toDateString(),
                'alasan' => $item->alasan,
                'harga_jual_quad' => (float) $item->harga_jual_quad,
                'harga_jual_triple' => (float) $item->harga_jual_triple,
                'harga_jual_double' => (float) $item->harga_jual_double,
                'data_revisi' => $item->data_revisi,
                'catatan_keputusan' => $item->catatan_keputusan,
                'pengguna' => $item->pengguna?->name,
                'penyetuju' => $item->penyetuju?->name,
                'created_at' => $item->created_at?->toDateTimeString(),
            ])
            ->values()
            ->all();

        if (!collect($riwayat)->contains('versi', 1)) {
            array_unshift($riwayat, [
                'id' => null,
                'versi' => 1,
                'status' => $aktif ? 'arsip' : 'aktif',
                'kategori_revisi' => 'Versi awal',
                'tanggal_berlaku' => $snapshotAwal['tanggal_berlaku'],
                'alasan' => $snapshotAwal['alasan'],
                'harga_jual_quad' => $snapshotAwal['harga_jual']['quad'],
                'harga_jual_triple' => $snapshotAwal['harga_jual']['triple'],
                'harga_jual_double' => $snapshotAwal['harga_jual']['double'],
                'data_revisi' => $snapshotAwal,
                'catatan_keputusan' => null,
                'pengguna' => null,
                'penyetuju' => null,
                'created_at' => null,
            ]);
        }

        $riwayat = collect($riwayat)
            ->sortByDesc('versi')
            ->values()
            ->all();

        return Inertia::render('Paket/RevisiHarga', [
            'perencanaan' => $perencanaan,
            'alternatif' => $data,
            'snapshotAktif' => $snapshotAktif,
            'riwayat' => $riwayat,
            'draft' => $draft,
            'diajukan' => $diajukan,
            'hotelTersedia' => $hotelTersedia,
            'hotelFormAwal' => $this->formHotelAlternatif($data, $hotelTersedia),
        ]);
    }

    public function simpanRevisiHarga(Request $request, $id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')
            ->findOrFail($id);
        $data = $this->cariAlternatif(
            $id,
            $alternatif,
            ['detailHotel', 'detailKomponen']
        );

        abort_unless($data->status_persetujuan === 'disetujui', 403);

        $validated = $request->validate([
            'aksi' => ['required', 'in:draft,terapkan'],
            'kategori_revisi' => ['required', 'string', 'max:100'],
            'tanggal_berlaku' => ['required', 'date'],
            'alasan' => ['required', 'string', 'max:2000'],
            'harga_tiket' => ['required', 'numeric', 'gt:0'],
            'kurs_sar' => ['required', 'numeric', 'gt:0'],
            'hotel' => ['required', 'array', 'size:2'],
            'hotel.*.id_penawaran_hotel' => ['required', 'integer', 'exists:penawaran_hotel,id'],
            'hotel.*.jenis_lokasi' => ['required', 'in:Makkah,Madinah'],
            'hotel.*.periode_index' => ['required', 'integer', 'min:0'],
            'hotel.*.jumlah_malam' => ['required', 'integer', 'min:1'],
        ], [
            'kategori_revisi.required' => 'Kategori revisi wajib dipilih.',
            'tanggal_berlaku.required' => 'Tanggal berlaku wajib diisi.',
            'alasan.required' => 'Alasan revisi wajib diisi.',
            'hotel.size' => 'Pilih tepat satu hotel Makkah dan satu hotel Madinah.',
        ]);

        $lokasi = collect($validated['hotel'])
            ->pluck('jenis_lokasi')
            ->countBy();

        if (
            $lokasi->get('Makkah', 0) !== 1 ||
            $lokasi->get('Madinah', 0) !== 1
        ) {
            throw ValidationException::withMessages([
                'hotel' => 'Pilih tepat satu hotel Makkah dan satu hotel Madinah.',
            ]);
        }

        $idHotelTerpakai = $data->detailHotel
            ->pluck('id_penawaran_hotel')
            ->filter()
            ->all();
        $detailHotel = collect($validated['hotel'])
            ->map(fn($item) => $this->siapkanDataDetailHotel($item, $idHotelTerpakai))
            ->values()
            ->all();

        $alternatifSimulasi = new AlternatifPaket([
            'harga_tiket' => $validated['harga_tiket'],
            'kurs_sar' => $validated['kurs_sar'],
        ]);
        $alternatifSimulasi->setRelation(
            'detailHotel',
            collect($detailHotel)->map(fn($item) => new DetailHotelAlternatif($item))
        );
        $alternatifSimulasi->setRelation('detailKomponen', $data->detailKomponen);
        $hasil = $this->hitungBiayaAlternatif($alternatifSimulasi, $perencanaan);
        $komponen = $data->detailKomponen
            ->map(fn($item) => [
                'nama_komponen' => $item->nama_komponen,
                'kategori' => $item->kategori,
                'mata_uang' => $item->mata_uang,
                'nominal' => (float) $item->nominal,
                'keterangan' => $item->keterangan,
            ])
            ->values()
            ->all();
        $payload = array_merge($validated, [
            'hotel_form' => $validated['hotel'],
            'hotel' => $detailHotel,
            'komponen' => $komponen,
            'total_biaya' => $hasil['biaya'],
            'harga_jual' => $hasil['jual'],
        ]);
        $aksi = $validated['aksi'];

        $revisi = DB::transaction(function () use ($id, $data, $payload, $aksi, $perencanaan) {
            $alternatifTerkunci = AlternatifPaket::where('id_perencanaan', $id)
                ->whereKey($data->id)
                ->lockForUpdate()
                ->with(['detailHotel', 'detailKomponen'])
                ->firstOrFail();

            $draft = RevisiHargaPaket::where('id_alternatif', $data->id)
                ->where('status', 'draft')
                ->lockForUpdate()
                ->first();

            if ($draft && (int) $draft->id_pengguna !== (int) Auth::id()) {
                abort(403, 'Draft revisi ini dibuat oleh pengguna lain.');
            }

            $revisi = $draft ?? new RevisiHargaPaket([
                'id_alternatif' => $data->id,
                'versi' => max(
                    1,
                    (int) RevisiHargaPaket::where('id_alternatif', $data->id)->max('versi')
                ) + 1,
                'id_pengguna' => Auth::id(),
            ]);

            $revisi->fill([
                'status' => 'draft',
                'kategori_revisi' => $payload['kategori_revisi'],
                'tanggal_berlaku' => $payload['tanggal_berlaku'],
                'alasan' => $payload['alasan'],
                'data_revisi' => $payload,
                'total_biaya_quad' => $payload['total_biaya']['quad'],
                'total_biaya_triple' => $payload['total_biaya']['triple'],
                'total_biaya_double' => $payload['total_biaya']['double'],
                'harga_jual_quad' => $payload['harga_jual']['quad'],
                'harga_jual_triple' => $payload['harga_jual']['triple'],
                'harga_jual_double' => $payload['harga_jual']['double'],
                'diajukan_at' => null,
                'diputuskan_at' => null,
                'id_penyetuju' => null,
                'catatan_keputusan' => null,
            ]);
            $revisi->save();

            if ($aksi === 'terapkan') {
                // Revisi harga langsung berlaku tanpa persetujuan Owner.
                $this->aktifkanRevisiHarga($alternatifTerkunci, $revisi, $perencanaan);

                // Pengajuan lama (dari alur sebelumnya) tidak lagi relevan.
                RevisiHargaPaket::where('id_alternatif', $data->id)
                    ->where('status', 'diajukan')
                    ->update([
                        'status' => 'ditolak',
                        'catatan_keputusan' => "Dibatalkan, digantikan revisi v{$revisi->versi}.",
                        'diputuskan_at' => now(),
                    ]);
            }

            return $revisi->fresh();
        });

        if ($aksi === 'terapkan') {
            Notification::send(
                User::where('role', 'owner')->get(),
                new NotifikasiSistem([
                    'judul' => 'Harga Paket Diperbarui',
                    'pesan' => "Harga {$data->nama_alternatif} ({$perencanaan->nama_perencanaan}) diperbarui ke revisi v{$revisi->versi}: {$revisi->kategori_revisi}.",
                    'jenis' => 'revisi',
                    'url' => route('paket.alternatif.revisi-harga', [$id, $alternatif]),
                    'alternatif_id' => $data->id,
                ])
            );
        }

        return redirect()
            ->route('paket.alternatif.revisi-harga', [$id, $alternatif])
            ->with(
                'success',
                $aksi === 'terapkan'
                    ? "Revisi v{$revisi->versi} diterapkan. Harga jual paket sudah diperbarui."
                    : 'Draft revisi harga berhasil disimpan.'
            );
    }

    /**
     * Menjadikan revisi sebagai versi aktif: versi lama diarsipkan,
     * hotel/tiket/kurs alternatif diganti, lalu harga jual dihitung ulang.
     */
    private function aktifkanRevisiHarga(
        AlternatifPaket $data,
        RevisiHargaPaket $item,
        PerencanaanPaket $perencanaan
    ): void {
        $aktif = RevisiHargaPaket::where('id_alternatif', $data->id)
            ->where('status', 'aktif')
            ->lockForUpdate()
            ->first();

        if (!$aktif) {
            $awal = $this->snapshotHargaAlternatif($data, $perencanaan);
            RevisiHargaPaket::firstOrCreate(
                [
                    'id_alternatif' => $data->id,
                    'versi' => 1,
                ],
                [
                    'status' => 'arsip',
                    'kategori_revisi' => 'Versi awal',
                    'tanggal_berlaku' => $awal['tanggal_berlaku'],
                    'alasan' => $awal['alasan'],
                    'data_revisi' => $awal,
                    'total_biaya_quad' => $awal['total_biaya']['quad'],
                    'total_biaya_triple' => $awal['total_biaya']['triple'],
                    'total_biaya_double' => $awal['total_biaya']['double'],
                    'harga_jual_quad' => $awal['harga_jual']['quad'],
                    'harga_jual_triple' => $awal['harga_jual']['triple'],
                    'harga_jual_double' => $awal['harga_jual']['double'],
                    'id_pengguna' => $perencanaan->id_pengguna,
                    'id_penyetuju' => Auth::id(),
                    'diputuskan_at' => now(),
                ]
            );
        } else {
            $aktif->update(['status' => 'arsip']);
        }

        $payload = $item->data_revisi;
        $data->update([
            'harga_tiket' => $payload['harga_tiket'],
            'kurs_sar' => $payload['kurs_sar'],
        ]);
        $data->detailHotel()->delete();

        foreach ($payload['hotel'] as $hotel) {
            $hotelSnapshot = collect($hotel)
                ->only([
                    'jenis_lokasi',
                    'nama_hotel',
                    'nama_vendor',
                    'lokasi_hotel',
                    'periode_harga',
                    'jumlah_malam',
                    'mata_uang',
                    'harga_quad',
                    'harga_triple',
                    'harga_double',
                ])
                ->all();
            $idHotel = $hotel['id_penawaran_hotel'] ?? null;
            $hotelSnapshot['id_penawaran_hotel'] = $idHotel
                && PenawaranHotel::whereKey($idHotel)->exists()
                ? $idHotel
                : null;

            $data->detailHotel()->create($hotelSnapshot);
        }

        $data->load(['detailHotel', 'detailKomponen']);
        $hasil = $this->hitungBiayaAlternatif($data, $perencanaan);
        $data->update([
            'total_biaya_quad' => $hasil['biaya']['quad'],
            'total_biaya_triple' => $hasil['biaya']['triple'],
            'total_biaya_double' => $hasil['biaya']['double'],
            'harga_jual_quad' => $hasil['jual']['quad'],
            'harga_jual_triple' => $hasil['jual']['triple'],
            'harga_jual_double' => $hasil['jual']['double'],
        ]);

        $snapshot = $this->snapshotHargaAlternatif(
            $data,
            $perencanaan,
            [
                'kategori_revisi' => $item->kategori_revisi,
                'tanggal_berlaku' => $item->tanggal_berlaku->toDateString(),
                'alasan' => $item->alasan,
                'hotel_form' => $payload['hotel_form'] ?? [],
            ]
        );

        $item->update([
            'status' => 'aktif',
            'data_revisi' => $snapshot,
            'total_biaya_quad' => $hasil['biaya']['quad'],
            'total_biaya_triple' => $hasil['biaya']['triple'],
            'total_biaya_double' => $hasil['biaya']['double'],
            'harga_jual_quad' => $hasil['jual']['quad'],
            'harga_jual_triple' => $hasil['jual']['triple'],
            'harga_jual_double' => $hasil['jual']['double'],
            'id_penyetuju' => Auth::id(),
            'diputuskan_at' => now(),
            'catatan_keputusan' => null,
        ]);
    }
}
