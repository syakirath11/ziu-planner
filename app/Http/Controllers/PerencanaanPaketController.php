<?php

namespace App\Http\Controllers;

use App\Models\AlternatifPaket;
use App\Models\DetailHotelAlternatif;
use App\Models\DetailKomponenAlternatif;
use App\Models\KomponenBiaya;
use App\Models\PenawaranHotel;
use App\Models\PenawaranPenerbangan;
use App\Models\PerencanaanPaket;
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
            'tanggal_keberangkatan' => ['required', 'date'],
            'jumlah_jamaah' => ['required', 'integer', 'min:1'],
            'id_penawaran_penerbangan' => ['nullable', 'exists:penawaran_penerbangan,id'],
            'catatan' => ['nullable', 'string'],
        ], [
            'nama_perencanaan.required' => 'Nama perencanaan wajib diisi.',
            'tanggal_keberangkatan.required' => 'Tanggal keberangkatan wajib diisi.',
            'jumlah_jamaah.required' => 'Jumlah jamaah wajib diisi.',
            'jumlah_jamaah.min' => 'Jumlah jamaah minimal 1 orang.',
        ]);

        if (!empty($validated['id_penawaran_penerbangan'])) {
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
        ]);
    }

    public function perbandingan($id)
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan.segmenPenerbangan',
            'alternatif.detailHotel',
            'alternatif.detailKomponen',
        ])->findOrFail($id);

        return Inertia::render('Paket/Perbandingan', [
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
        $alternatifList = AlternatifPaket::with([
            'perencanaan.penerbangan',
            'detailHotel',
            'detailKomponen',
        ])
            ->where('status_persetujuan', 'disetujui')
            ->whereHas('perencanaan')
            ->orderByDesc('diputuskan_at')
            ->get();

        return Inertia::render('Katalog/Index', [
            'alternatifList' => $alternatifList,
        ]);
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

    private function simpanDetailHotel(
        AlternatifPaket $alternatif,
        array $item,
        array $idHotelTerpakai = []
    ): void {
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

        DetailHotelAlternatif::create([
            'id_alternatif' => $alternatif->id,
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
        $tiket = (float) ($perencanaan->penerbangan->harga_tiket ?? 0);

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
}
