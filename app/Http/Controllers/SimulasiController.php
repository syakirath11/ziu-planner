<?php

namespace App\Http\Controllers;

use App\Models\AlternatifPaket;
use App\Models\KomponenBiaya;
use App\Models\PenawaranHotel;
use App\Models\PerencanaanPaket;
use App\Models\RiwayatSimulasi;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SimulasiController extends Controller
{
    private const KAPASITAS = ['quad' => 4, 'triple' => 3, 'double' => 2];
    private const DISETUJUI = 'disetujui';
    private const TEMA = ['minimalis', 'editorial', 'luxury', 'modern', 'islamic'];

    /* ===================== HELPER UMUM ===================== */

    private function cariAlternatif($id, $alternatif): AlternatifPaket
    {
        return AlternatifPaket::with(['detailHotel', 'detailKomponen'])
            ->where('id_perencanaan', $id)
            ->where('status_persetujuan', self::DISETUJUI)
            ->findOrFail($alternatif);
    }

    private function atribut($model, string $key, $default = null)
    {
        return $model && array_key_exists($key, $model->getAttributes())
            ? ($model->getAttribute($key) ?? $default)
            : $default;
    }

    private function keRupiah(float $nominal, string $mataUang, float $kurs, string $bagian): float
    {
        return match (strtoupper(trim($mataUang))) {
            'IDR' => $nominal,
            'SAR' => $nominal * $kurs,
            default => throw ValidationException::withMessages([
                $bagian => "Mata uang {$mataUang} belum didukung. Gunakan IDR atau SAR.",
            ]),
        };
    }

    /** Satu rumus biaya untuk alternatif awal maupun simulasi. */
    private function hitungBiaya(array $hotel, array $komponen, float $kurs, float $tiket, int $jamaah): array
    {
        $biaya = $jual = [];

        foreach (self::KAPASITAS as $tipe => $kapasitas) {
            $total = $tiket;

            foreach ($hotel as $h) {
                $total += $this->keRupiah(
                    (float) $h['harga_' . $tipe] * (int) $h['jumlah_malam'],
                    (string) $h['mata_uang'],
                    $kurs,
                    'hotel'
                ) / $kapasitas;
            }

            foreach ($komponen as $k) {
                $rp = $this->keRupiah(
                    (float) $k['nominal'],
                    (string) ($k['mata_uang'] ?: 'IDR'),
                    $kurs,
                    'komponen'
                );

                if (strtolower(trim((string) ($k['satuan'] ?? ''))) === 'per_grup') {
                    if ($jamaah < 1) {
                        throw ValidationException::withMessages([
                            'komponen' => 'Jumlah jamaah harus lebih dari 0 untuk menghitung komponen biaya per grup.',
                        ]);
                    }
                    $rp /= $jamaah;
                }

                $total += $rp;
            }

            $biaya[$tipe] = round($total, 2);
            $jual[$tipe] = (int) (ceil($total / 100000) * 100000);
        }

        return ['biaya' => $biaya, 'jual' => $jual];
    }

    public function hitungAwal(AlternatifPaket $alt, PerencanaanPaket $p): array
    {
        return $this->hitungBiaya(
            $alt->detailHotel->toArray(),
            $alt->detailKomponen->toArray(),
            (float) ($alt->kurs_sar ?: 4900),
            (float) (
                $alt->harga_tiket
                ?? $p->penerbangan?->harga_tiket
                ?? 0
            ),
            (int) ($p->jumlah_jamaah ?? 0)
        );
    }

    private function bandingkan(array $awal, array $sim): array
    {
        $hasil = [];

        foreach (self::KAPASITAS as $tipe => $_) {
            $hasil[$tipe] = [
                'biaya_awal' => $awal['biaya'][$tipe],
                'biaya_simulasi' => $sim['biaya'][$tipe],
                'selisih_biaya' => round($sim['biaya'][$tipe] - $awal['biaya'][$tipe], 2),
                'harga_jual_awal' => $awal['jual'][$tipe],
                'harga_jual_simulasi' => $sim['jual'][$tipe],
                'selisih_harga_jual' => $sim['jual'][$tipe] - $awal['jual'][$tipe],
            ];
        }

        return $hasil;
    }

    private function normalisasiLokasi(?string $lokasi): string
    {
        $v = mb_strtolower(trim((string) $lokasi));

        return match (true) {
            Str::contains($v, ['makkah', 'mekkah', 'mekah', 'mecca']) => 'makkah',
            Str::contains($v, ['madinah', 'madina', 'medina']) => 'madinah',
            Str::contains($v, 'transit') => 'transit domestik',
            default => $v,
        };
    }

    private function labelLokasi(?string $lokasi): string
    {
        return match ($this->normalisasiLokasi($lokasi)) {
            'makkah' => 'Makkah',
            'madinah' => 'Madinah',
            'transit domestik' => 'Transit Domestik',
            default => (string) ($lokasi ?: '-'),
        };
    }

    private function normalisasiPeriode($data): array
    {
        if (is_string($data)) {
            $data = json_decode($data, true);
        } elseif (is_object($data)) {
            $data = (array) $data;
        }

        if (!is_array($data)) {
            return [];
        }

        if (isset($data['mulai']) || isset($data['akhir'])) {
            $data = [$data];
        }

        $hasil = [];

        foreach ($data as $i => $p) {
            if (is_object($p)) {
                $p = (array) $p;
            }
            if (!is_array($p)) {
                continue;
            }

            $mulai = $p['mulai'] ?? null;
            $akhir = $p['akhir'] ?? null;

            $hasil[] = [
                'index' => (int) $i,
                'label' => trim(($mulai ?: '-') . ' s.d. ' . ($akhir ?: '-')),
                'mulai' => $mulai,
                'akhir' => $akhir,
                'quad' => (float) ($p['quad'] ?? 0),
                'triple' => (float) ($p['triple'] ?? 0),
                'double' => (float) ($p['double'] ?? 0),
            ];
        }

        usort($hasil, fn ($a, $b) => strcmp((string) $a['mulai'], (string) $b['mulai']));

        return array_values($hasil);
    }

    private function namaHotel(PenawaranHotel $p): string
    {
        return $p->nama_hotel ?: $p->hotel?->nama_hotel ?: '-';
    }

    private function namaVendor(PenawaranHotel $p): string
    {
        return $p->nama_vendor ?: $p->vendor?->nama_vendor ?: '-';
    }

    /* ===================== DATA HALAMAN ===================== */

    private function daftarPilihanHotel(PerencanaanPaket $perencanaan): array
    {
        return PenawaranHotel::query()
            ->tersedia()
            ->orderBy('nama_hotel')
            ->get()
            ->map(function ($h) use ($perencanaan) {
                $sampai = $h->berlaku_sampai;

                if ($sampai && method_exists($sampai, 'format')) {
                    $sampai = $sampai->format('Y-m-d');
                } elseif ($sampai) {
                    $sampai = date('Y-m-d', strtotime((string) $sampai));
                }

                return [
                    'id' => (int) $h->id,
                    'nama_hotel' => $this->namaHotel($h),
                    'nama_vendor' => $this->namaVendor($h),
                    'lokasi_hotel' => $h->lokasi_hotel,
                    'mata_uang' => strtoupper($h->mata_uang ?: 'SAR'),
                    'status_penawaran' => $h->status_penawaran,
                    'berlaku_sampai' => $sampai,
                    'periode' => array_values(array_filter(
                        $this->normalisasiPeriode($h->data_periode_harga),
                        fn ($p) => $perencanaan->periodeSesuai($p['mulai'], $p['akhir'])
                    )),
                ];
            })
            ->values()
            ->all();
    }

    private function daftarPilihanKomponen(): array
    {
        return KomponenBiaya::query()
            ->where('status', 'aktif')
            ->whereIn('mata_uang', ['IDR', 'SAR'])
            ->orderBy('nama_komponen')
            ->get()
            ->map(fn ($i) => [
                'id' => (int) $i->id,
                'nama_komponen' => $i->nama_komponen,
                'kategori' => $i->kategori,
                'satuan' => $i->satuan ?: 'per_jamaah',
                'mata_uang' => strtoupper($i->mata_uang ?: 'IDR'),
                'nominal_default' => (float) ($i->nominal_default ?? 0),
                'keterangan' => $i->keterangan,
            ])
            ->values()
            ->all();
    }

    private function formatAlternatif(AlternatifPaket $d, PerencanaanPaket $p): array
    {
        return [
            'id' => $d->id,
            'nama_alternatif' => $d->nama_alternatif,
            'deskripsi' => $d->deskripsi,
            'status_persetujuan' => $d->status_persetujuan,
            'kurs_sar' => (float) ($d->kurs_sar ?: 4900),
            'harga_tiket' => (float) (
                $d->harga_tiket
                ?? $p->penerbangan?->harga_tiket
                ?? 0
            ),

            'hotel' => $d->detailHotel->map(fn ($h) => [
                'id' => $h->id,
                'id_penawaran_hotel' => $h->id_penawaran_hotel,
                'jenis_lokasi' => $h->jenis_lokasi,
                'nama_hotel' => $h->nama_hotel,
                'nama_vendor' => $h->nama_vendor,
                'lokasi_hotel' => $h->lokasi_hotel,
                'bintang' => $this->atribut($h, 'bintang'),
                'periode_harga' => $h->periode_harga,
                'jumlah_malam' => (int) $h->jumlah_malam,
                'mata_uang' => strtoupper($h->mata_uang ?: 'SAR'),
                'harga_quad' => (float) $h->harga_quad,
                'harga_triple' => (float) $h->harga_triple,
                'harga_double' => (float) $h->harga_double,
            ])->values()->all(),

            'komponen' => $d->detailKomponen->map(fn ($i) => [
                'id' => (int) $i->id,
                'id_komponen_biaya' => $this->atribut($i, 'id_komponen_biaya')
                    ?? $this->atribut($i, 'komponen_biaya_id'),
                'nama_komponen' => $i->nama_komponen,
                'kategori' => $i->kategori,
                'satuan' => $i->satuan ?: 'per_jamaah',
                'mata_uang' => strtoupper($i->mata_uang ?: 'IDR'),
                'nominal' => (float) $i->nominal,
                'keterangan' => $i->keterangan,
            ])->values()->all(),
        ];
    }

    private function dataHalaman(PerencanaanPaket $p, AlternatifPaket $a): array
    {
        return [
            'perencanaan' => $p,
            'alternatif' => $this->formatAlternatif($a, $p),
            'daftarHotel' => $this->daftarPilihanHotel($p),
            'daftarKomponen' => $this->daftarPilihanKomponen(),
            'csrfToken' => csrf_token(),
        ];
    }

    /* ===================== INDEX & HALAMAN SIMULASI ===================== */

    public function indexSimulasi()
    {
        $perencanaan = PerencanaanPaket::with([
            'penerbangan',
            'alternatif' => fn ($q) => $q
                ->where('status_persetujuan', self::DISETUJUI)
                ->with(['detailHotel', 'detailKomponen']),
        ])
            ->whereHas('alternatif', fn ($q) => $q->where('status_persetujuan', self::DISETUJUI))
            ->latest()
            ->get()
            ->map(function ($item) {
                $pb = $item->penerbangan;

                return [
                    'id' => $item->id,
                    'kode_perencanaan' => $item->kode_perencanaan ?? null,
                    'nama_perencanaan' => $item->nama_perencanaan ?? $item->nama_paket ?? null,
                    'tanggal_keberangkatan' => $item->tanggal_keberangkatan ?? $pb?->tanggal_keberangkatan ?? null,
                    'jumlah_jamaah' => $item->jumlah_jamaah ?? $pb?->jumlah_seat ?? null,
                    'maskapai' => $pb?->nama_maskapai ?? $pb?->maskapai ?? null,

                    'alternatif' => $item->alternatif->map(function ($alt) use ($item) {
                        try {
                            $harga = $this->hitungAwal($alt, $item)['jual'];
                        } catch (ValidationException) {
                            $harga = null;
                        }

                        return [
                            'id' => $alt->id,
                            'nama_alternatif' => $alt->nama_alternatif,
                            'deskripsi' => $alt->deskripsi,
                            'jumlah_hotel' => $alt->detailHotel->count(),
                            'jumlah_komponen' => $alt->detailKomponen->count(),
                            'harga_jual' => $harga,
                        ];
                    })->values()->all(),
                ];
            })
            ->values()
            ->all();

        return Inertia::render('Paket/Simulasi/Index', ['perencanaan' => $perencanaan]);
    }

    public function halamanSimulasi($id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')->findOrFail($id);
        $data = $this->cariAlternatif($id, $alternatif);
        $format = $this->formatAlternatif($data, $perencanaan);
        $hasilAwal = $this->hitungAwal($data, $perencanaan);

        return Inertia::render('Paket/Simulasi/Show', array_merge(
            $this->dataHalaman($perencanaan, $data),
            [
                'hasilAwal' => $hasilAwal,
                'hasilSimulasi' => $hasilAwal,
                'perbandingan' => $this->bandingkan($hasilAwal, $hasilAwal),

                'inputSimulasi' => [
                    'judul_skenario' => 'Paket Request Jamaah',
                    'nama_paket' => '',
                    'elemen_promosi' => [],
                    'kurs_sar' => $format['kurs_sar'],
                    'harga_tiket' => $format['harga_tiket'],

                    'hotel' => collect($format['hotel'])->map(fn ($h) => [
                        'id' => (int) $h['id'],
                        'id_penawaran_hotel' => '',
                        'periode_index' => '',
                        'jumlah_malam' => $h['jumlah_malam'],
                        'mata_uang' => $h['mata_uang'],
                        'harga_quad' => $h['harga_quad'],
                        'harga_triple' => $h['harga_triple'],
                        'harga_double' => $h['harga_double'],
                    ])->values()->all(),

                    'komponen' => collect($format['komponen'])->map(fn ($i) => [
                        'id' => $i['id'],
                        'id_komponen_biaya' => $i['id_komponen_biaya'],
                        'jenis_input' => 'alternatif',
                        'nama_komponen' => $i['nama_komponen'],
                        'kategori' => $i['kategori'],
                        'satuan' => $i['satuan'],
                        'mata_uang' => $i['mata_uang'],
                        'nominal' => $i['nominal'],
                    ])->values()->all(),
                ],
            ]
        ));
    }

    /* ===================== VALIDASI & PENYUSUNAN SIMULASI ===================== */

    private function aturanSimulasi(): array
    {
        return [
            'judul_skenario' => 'required|string|max:150',
            // Hitung boleh berkali-kali; nama paket baru wajib saat disimpan.
            'simpan' => 'sometimes|boolean',
            'nama_paket' => 'nullable|required_if_accepted:simpan|string|max:150',

            'elemen_promosi' => 'nullable|array|max:10',
            'elemen_promosi.*.jenis' => 'required|in:tagline,diskon,gratis,bonus,promo,informasi',
            'elemen_promosi.*.teks' => 'required|string|max:250',

            'kurs_sar' => 'required|numeric|gt:0',
            'harga_tiket' => 'required|numeric|min:0',

            'hotel' => 'nullable|array',
            'hotel.*.id' => 'required|integer',
            'hotel.*.id_penawaran_hotel' => 'nullable|integer|exists:penawaran_hotel,id',
            'hotel.*.periode_index' => 'nullable|integer|min:0',
            'hotel.*.jumlah_malam' => 'required|integer|min:1',
            'hotel.*.harga_quad' => 'required|numeric|min:0',
            'hotel.*.harga_triple' => 'required|numeric|min:0',
            'hotel.*.harga_double' => 'required|numeric|min:0',
            'hotel.*.mata_uang' => 'required|in:IDR,SAR',

            'komponen' => 'nullable|array',
            'komponen.*.id' => 'nullable|integer',
            'komponen.*.id_komponen_biaya' => 'nullable|integer|exists:komponen_biaya,id',
            'komponen.*.jenis_input' => 'nullable|in:alternatif,master,manual',
            'komponen.*.nama_komponen' => 'nullable|string|max:150',
            'komponen.*.kategori' => 'nullable|string|max:100',
            'komponen.*.satuan' => 'nullable|in:per_jamaah,per_grup',
            'komponen.*.mata_uang' => 'nullable|in:IDR,SAR',
            'komponen.*.nominal' => 'required|numeric|min:0',
        ];
    }

    private function gagal(string $bagian, string $pesan): never
    {
        throw ValidationException::withMessages([$bagian => $pesan]);
    }

    private function susunSimulasi(array $v, PerencanaanPaket $perencanaan, AlternatifPaket $data): array
    {
        /* HOTEL */
        $hotelInput = collect($v['hotel'] ?? [])->keyBy(fn ($i) => (int) $i['id']);
        $idValid = $data->detailHotel->pluck('id')->map(fn ($x) => (int) $x)->all();

        if ($hotelInput->keys()->diff($idValid)->isNotEmpty()) {
            $this->gagal('hotel', 'Data hotel simulasi tidak sesuai dengan alternatif.');
        }

        $batasMalam = $perencanaan->batasMalam();
        $totalMalam = $data->detailHotel->sum(
            fn ($h) => (int) ($hotelInput->get((int) $h->id)['jumlah_malam'] ?? $h->jumlah_malam)
        );
        $malamAwal = (int) $data->detailHotel->sum('jumlah_malam');

        if ($batasMalam && $totalMalam > max($batasMalam, $malamAwal)) {
            $this->gagal('hotel', "Total {$totalMalam} malam melebihi perjalanan. Maksimal {$batasMalam} malam.");
        }

        $hotelSimulasi = $hotelBrosur = [];

        foreach ($data->detailHotel as $h) {
            $in = $hotelInput->get((int) $h->id, []);
            $idPen = $in['id_penawaran_hotel'] ?? null;
            $pIndex = $in['periode_index'] ?? null;
            $mataUang = strtoupper($h->mata_uang ?: 'SAR');
            $malam = (int) ($in['jumlah_malam'] ?? $h->jumlah_malam);
            $nama = $h->nama_hotel ?: '-';
            $bintang = $this->atribut($h, 'bintang');

            $harga = [];
            foreach (array_keys(self::KAPASITAS) as $t) {
                $harga['harga_' . $t] = (float) ($in['harga_' . $t] ?? $h->{'harga_' . $t});
            }

            if ($idPen) {
                $pen = PenawaranHotel::findOrFail($idPen);

                if (!$pen->masihTersedia()) {
                    $this->gagal('hotel', "Penawaran {$pen->nama_hotel} sudah tidak aktif atau masa berlakunya habis.");
                }

                if ($this->normalisasiLokasi($pen->lokasi_hotel) !== $this->normalisasiLokasi($h->jenis_lokasi)) {
                    $this->gagal('hotel', 'Hotel pengganti harus memiliki lokasi yang sama dengan hotel awal.');
                }

                if ($pIndex === null || $pIndex === '') {
                    $this->gagal('hotel', 'Silakan pilih periode harga hotel pengganti.');
                }

                $periode = collect($this->normalisasiPeriode($pen->data_periode_harga))
                    ->firstWhere('index', (int) $pIndex);

                if (!$periode) {
                    $this->gagal('hotel', 'Periode harga hotel yang dipilih tidak tersedia.');
                }

                if (!$perencanaan->periodeSesuai($periode['mulai'], $periode['akhir'])) {
                    $this->gagal('hotel', "Periode harga {$pen->nama_hotel} tidak mencakup tanggal perjalanan.");
                }

                $mataUang = strtoupper($pen->mata_uang ?: 'SAR');

                if (!in_array($mataUang, ['IDR', 'SAR'], true)) {
                    $this->gagal('hotel', 'Mata uang penawaran hotel harus IDR atau SAR.');
                }

                foreach (array_keys(self::KAPASITAS) as $t) {
                    $harga['harga_' . $t] = (float) ($in['harga_' . $t] ?? $periode[$t]);
                }

                $nama = $this->namaHotel($pen);
                $bintang = $this->atribut($pen, 'bintang') ?? $bintang;
            }

            $hotelSimulasi[] = [
                'id' => (int) $h->id,
                'id_penawaran_hotel' => $idPen ? (int) $idPen : '',
                'periode_index' => ($pIndex !== null && $pIndex !== '') ? (int) $pIndex : '',
                'jumlah_malam' => $malam,
                'mata_uang' => $mataUang,
            ] + $harga;

            $hotelBrosur[] = [
                'id_detail_hotel' => (int) $h->id,
                'id_penawaran_hotel' => $idPen ? (int) $idPen : null,
                'lokasi' => $this->labelLokasi($h->jenis_lokasi),
                'nama_hotel' => $nama,
                'bintang' => $bintang ? (int) $bintang : null,
                'jumlah_malam' => $malam,
                'mata_uang' => $mataUang,
            ] + $harga;
        }

        /* KOMPONEN */
        $detailKomponen = $data->detailKomponen->keyBy(fn ($i) => (int) $i->id);
        $komponenSimulasi = [];

        foreach ($v['komponen'] ?? [] as $item) {
            $detailId = !empty($item['id']) ? (int) $item['id'] : null;
            $masterId = !empty($item['id_komponen_biaya']) ? (int) $item['id_komponen_biaya'] : null;
            $nominal = (float) $item['nominal'];

            if ($detailId) { // bawaan alternatif
                $d = $detailKomponen->get($detailId)
                    ?? $this->gagal('komponen', 'Komponen simulasi tidak sesuai dengan alternatif.');

                $komponenSimulasi[] = [
                    'id' => $detailId,
                    'id_komponen_biaya' => $this->atribut($d, 'id_komponen_biaya')
                        ?? $this->atribut($d, 'komponen_biaya_id'),
                    'jenis_input' => 'alternatif',
                    'nama_komponen' => $d->nama_komponen,
                    'kategori' => $d->kategori,
                    'satuan' => $d->satuan ?: 'per_jamaah',
                    'mata_uang' => strtoupper($d->mata_uang ?: 'IDR'),
                    'nominal' => $nominal,
                ];
            } elseif (!$masterId) { // manual
                $nama = trim((string) ($item['nama_komponen'] ?? ''));

                if ($nama === '') {
                    $this->gagal('komponen', 'Nama komponen manual wajib diisi.');
                }

                $komponenSimulasi[] = [
                    'id' => null,
                    'id_komponen_biaya' => null,
                    'jenis_input' => 'manual',
                    'nama_komponen' => $nama,
                    'kategori' => trim((string) ($item['kategori'] ?? '')) ?: 'Komponen tambahan',
                    'satuan' => $item['satuan'] ?? 'per_jamaah',
                    'mata_uang' => strtoupper($item['mata_uang'] ?? 'IDR'),
                    'nominal' => $nominal,
                ];
            } else { // dari master
                $m = KomponenBiaya::where('status', 'aktif')->find($masterId)
                    ?? $this->gagal('komponen', 'Komponen master tidak ditemukan atau sudah nonaktif.');

                $mu = strtoupper($m->mata_uang ?: 'IDR');

                if (!in_array($mu, ['IDR', 'SAR'], true)) {
                    $this->gagal('komponen', 'Komponen tambahan hanya mendukung mata uang IDR atau SAR.');
                }

                $komponenSimulasi[] = [
                    'id' => null,
                    'id_komponen_biaya' => (int) $m->id,
                    'jenis_input' => 'master',
                    'nama_komponen' => $m->nama_komponen,
                    'kategori' => $m->kategori,
                    'satuan' => $m->satuan ?: 'per_jamaah',
                    'mata_uang' => $mu,
                    'nominal' => $nominal,
                ];
            }
        }

        $masterIds = collect($komponenSimulasi)->pluck('id_komponen_biaya')->filter()->values();

        if ($masterIds->count() !== $masterIds->unique()->count()) {
            $this->gagal('komponen', 'Komponen yang sama tidak boleh ditambahkan lebih dari satu kali.');
        }

        /* HITUNG & BANDINGKAN */
        $kurs = (float) $v['kurs_sar'];
        $tiket = (float) $v['harga_tiket'];

        $hasilAwal = $this->hitungAwal($data, $perencanaan);
        $hasilSimulasi = $this->hitungBiaya(
            $hotelSimulasi,
            $komponenSimulasi,
            $kurs,
            $tiket,
            (int) ($perencanaan->jumlah_jamaah ?? 0)
        );

        return [
            'kurs' => $kurs,
            'tiket' => $tiket,
            'hotel' => $hotelSimulasi,
            'komponen' => $komponenSimulasi,
            'hotelBrosur' => $hotelBrosur,
            'hasilAwal' => $hasilAwal,
            'hasilSimulasi' => $hasilSimulasi,
            'perbandingan' => $this->bandingkan($hasilAwal, $hasilSimulasi),
        ];
    }

    /* ===================== RINGKASAN PERUBAHAN ===================== */

    private function buatRingkasanSkenario(AlternatifPaket $alt, PerencanaanPaket $p, array $hasil): array
    {
        $rp = fn ($n) => number_format($n, 0, ',', '.');
        $daftar = [];

        // Kurs
        $kursAwal = (float) ($alt->kurs_sar ?: 4900);
        if ($kursAwal != $hasil['kurs']) {
            $daftar[] = [
                'jenis' => 'kurs',
                'judul' => 'Perubahan kurs SAR',
                'sebelum' => $kursAwal,
                'sesudah' => $hasil['kurs'],
                'keterangan' => 'Kurs SAR diubah dari Rp ' . $rp($kursAwal) . ' menjadi Rp ' . $rp($hasil['kurs']),
            ];
        }

        // Tiket
        $tiketAwal = (float) (
            $alt->harga_tiket
            ?? $p->penerbangan?->harga_tiket
            ?? 0
        );
        if ($tiketAwal != $hasil['tiket']) {
            $daftar[] = [
                'jenis' => 'tiket',
                'judul' => 'Perubahan harga tiket',
                'sebelum' => $tiketAwal,
                'sesudah' => $hasil['tiket'],
                'keterangan' => 'Harga tiket berubah dari Rp ' . $rp($tiketAwal) . ' menjadi Rp ' . $rp($hasil['tiket']),
            ];
        }

        // Hotel
        foreach ($alt->detailHotel as $awal) {
            $sim = collect($hasil['hotelBrosur'] ?? [])->firstWhere('id_detail_hotel', (int) $awal->id);

            if (!$sim) {
                continue;
            }

            $namaAwal = $awal->nama_hotel ?: '-';
            $namaBaru = $sim['nama_hotel'] ?? '-';
            $namaBerubah = $namaAwal !== $namaBaru;

            $berubah = $namaBerubah
                || (int) $awal->jumlah_malam !== (int) ($sim['jumlah_malam'] ?? 0)
                || strtoupper($awal->mata_uang ?: 'SAR') !== strtoupper($sim['mata_uang'] ?? 'SAR');

            foreach (array_keys(self::KAPASITAS) as $t) {
                $berubah = $berubah || (float) $awal->{'harga_' . $t} !== (float) ($sim['harga_' . $t] ?? 0);
            }

            if ($berubah) {
                $daftar[] = [
                    'jenis' => 'hotel',
                    'judul' => 'Perubahan hotel',
                    'sebelum' => $namaAwal,
                    'sesudah' => $namaBaru,
                    'keterangan' => $this->labelLokasi($awal->jenis_lokasi) . ': ' . $namaAwal
                        . ($namaBerubah ? ' diganti menjadi ' . $namaBaru : ' mengalami perubahan data'),
                ];
            }
        }

        // Komponen
        $awalMap = $alt->detailKomponen->keyBy(fn ($i) => (int) $i->id);
        $simulasi = collect($hasil['komponen'] ?? []);
        $idSim = $simulasi->pluck('id')->filter()->map(fn ($i) => (int) $i)->all();

        foreach ($awalMap as $id => $awal) {
            $sim = $simulasi->first(fn ($i) => (int) ($i['id'] ?? 0) === (int) $id);

            if ($sim && (float) $awal->nominal != (float) $sim['nominal']) {
                $daftar[] = [
                    'jenis' => 'komponen',
                    'judul' => 'Perubahan nominal komponen',
                    'nama_komponen' => $awal->nama_komponen,
                    'sebelum' => (float) $awal->nominal,
                    'sesudah' => (float) $sim['nominal'],
                    'keterangan' => $awal->nama_komponen . ' berubah dari '
                        . $rp((float) $awal->nominal) . ' menjadi ' . $rp((float) $sim['nominal']),
                ];
            }
        }

        foreach ($simulasi as $item) {
            if (empty($item['id'])) {
                $nama = $item['nama_komponen'] ?? 'Komponen tambahan';
                $daftar[] = [
                    'jenis' => 'komponen',
                    'judul' => 'Penambahan komponen',
                    'nama_komponen' => $nama,
                    'sebelum' => null,
                    'sesudah' => (float) ($item['nominal'] ?? 0),
                    'keterangan' => 'Menambahkan komponen ' . $nama,
                ];
            }
        }

        foreach ($awalMap as $id => $awal) {
            if (!in_array((int) $id, $idSim, true)) {
                $daftar[] = [
                    'jenis' => 'komponen',
                    'judul' => 'Penghapusan komponen',
                    'nama_komponen' => $awal->nama_komponen,
                    'sebelum' => (float) $awal->nominal,
                    'sesudah' => null,
                    'keterangan' => 'Menghapus komponen ' . $awal->nama_komponen,
                ];
            }
        }

        $jumlah = count($daftar);

        return [
            'ringkasan_perubahan' => $jumlah === 0
                ? 'Tidak ada perubahan pada komponen biaya, hotel, tiket, maupun kurs.'
                : $jumlah . ' perubahan dilakukan pada skenario simulasi.',
            'jumlah_perubahan' => $jumlah,
            'daftar_perubahan' => $daftar,
        ];
    }

    /* ===================== HITUNG & SIMPAN SIMULASI ===================== */

    public function hitungSimulasi(Request $request, $id, $alternatif)
    {
        $perencanaan = PerencanaanPaket::with('penerbangan')->findOrFail($id);
        $data = $this->cariAlternatif($id, $alternatif);
        $validated = $request->validate($this->aturanSimulasi(), [
            'nama_paket.required_if_accepted' => 'Isi nama paket sebelum menyimpan simulasi.',
            'judul_skenario.required' => 'Nama skenario wajib diisi.',
        ]);
        $simpan = $request->boolean('simpan');

        $hasil = $this->susunSimulasi($validated, $perencanaan, $data);
        $ringkasan = $this->buatRingkasanSkenario($data, $perencanaan, $hasil);

        if ($simpan && $ringkasan['jumlah_perubahan'] === 0) {
            $this->gagal('simpan', 'Belum ada perubahan dari harga dasar, jadi simulasi tidak perlu disimpan.');
        }

        $pb = $perencanaan->penerbangan;
        $berangkat = $perencanaan->tanggal_keberangkatan ?? $pb?->tanggal_keberangkatan;
        $pulang = $pb?->tanggal_kepulangan;

        $judulSkenario = trim($validated['judul_skenario']);
        $namaPaket = trim((string) ($validated['nama_paket'] ?? ''));

        $elemenPromosi = collect($validated['elemen_promosi'] ?? [])
            ->map(fn ($i) => ['jenis' => $i['jenis'], 'teks' => trim($i['teks'])])
            ->filter(fn ($i) => $i['teks'] !== '')
            ->values()
            ->all();

        $snapshot = [
            'nama_perencanaan' => $perencanaan->nama_perencanaan
                ?? $perencanaan->nama_paket
                ?? 'Perencanaan Paket Umroh',
            'nama_alternatif' => $data->nama_alternatif,
            'judul_skenario' => $judulSkenario,
            'nama_paket' => $namaPaket,
            'elemen_promosi' => $elemenPromosi,
            'tanggal_keberangkatan' => $berangkat,
            'tanggal_pulang' => $pulang,
            'durasi_hari' => $this->hitungDurasiBrosur($perencanaan, $pb, $berangkat, $pulang),
            'jumlah_jamaah' => (int) ($perencanaan->jumlah_jamaah ?? $pb?->jumlah_seat ?? 0),
            'maskapai' => $pb?->nama_maskapai ?? $pb?->maskapai ?? '-',
            'kurs_sar' => $hasil['kurs'],
            'harga_tiket' => $hasil['tiket'],
            'hotel' => $hasil['hotel'],
            'hotel_brosur' => $hasil['hotelBrosur'],
            'komponen' => $hasil['komponen'],
            'hasil_awal' => $hasil['hasilAwal'],
            'hasil_simulasi' => $hasil['hasilSimulasi'],
            'perbandingan' => $hasil['perbandingan'],
            'harga_jual' => $hasil['hasilSimulasi']['jual'],
            'ringkasan_perubahan' => $ringkasan['ringkasan_perubahan'],
            'jumlah_perubahan' => $ringkasan['jumlah_perubahan'],
            'daftar_perubahan' => $ringkasan['daftar_perubahan'],
            'input_simulasi' => [
                'kurs_sar' => $hasil['kurs'],
                'harga_tiket' => $hasil['tiket'],
                'hotel' => $hasil['hotel'],
                'komponen' => $hasil['komponen'],
                'elemen_promosi' => $elemenPromosi,
            ],
        ];

        $riwayat = $simpan
            ? RiwayatSimulasi::create([
                'id_perencanaan' => $perencanaan->id,
                'id_alternatif' => $data->id,
                'id_pengguna' => Auth::id(),
                'nama_skenario' => $judulSkenario,
                'data_snapshot' => $snapshot,
            ])
            : null;

        return Inertia::render('Paket/Simulasi/Show', array_merge(
            $this->dataHalaman($perencanaan, $data),
            [
                'hasilAwal' => $hasil['hasilAwal'],
                'hasilSimulasi' => $hasil['hasilSimulasi'],
                'perbandingan' => $hasil['perbandingan'],
                'inputSimulasi' => [
                    'judul_skenario' => $judulSkenario,
                    'nama_paket' => $namaPaket,
                    'elemen_promosi' => $elemenPromosi,
                    'kurs_sar' => $hasil['kurs'],
                    'harga_tiket' => $hasil['tiket'],
                    'hotel' => $hasil['hotel'],
                    'komponen' => $hasil['komponen'],
                ],
                'riwayatId' => $riwayat?->id,
                'sudahDihitung' => true,
            ]
        ));
    }

    /* ===================== RIWAYAT ===================== */

    public function indexRiwayatSimulasi()
    {
        $riwayat = RiwayatSimulasi::with(['perencanaan', 'alternatif', 'pengguna'])
            ->latest()
            ->get()
            ->map(function ($item) {
                $s = $item->data_snapshot ?? [];

                return [
                    'id' => $item->id,
                    'nama_skenario' => $item->nama_skenario,
                    'judul_skenario' => $s['judul_skenario'] ?? $item->nama_skenario ?? 'Simulasi',
                    'nama_paket' => $s['nama_paket'] ?? $s['nama_perencanaan'] ?? 'Paket Umroh',
                    'ringkasan_perubahan' => $s['ringkasan_perubahan'] ?? 'Ringkasan perubahan belum tersedia.',
                    'jumlah_perubahan' => $s['jumlah_perubahan'] ?? 0,
                    'daftar_perubahan' => $s['daftar_perubahan'] ?? [],
                    'nama_perencanaan' => $s['nama_perencanaan']
                        ?? $item->perencanaan?->nama_perencanaan
                        ?? $item->perencanaan?->nama_paket
                        ?? '-',
                    'nama_alternatif' => $s['nama_alternatif'] ?? $item->alternatif?->nama_alternatif ?? '-',
                    'tanggal_keberangkatan' => $s['tanggal_keberangkatan'] ?? null,
                    'tanggal_pulang' => $s['tanggal_pulang'] ?? null,
                    'jumlah_jamaah' => $s['jumlah_jamaah'] ?? 0,
                    'maskapai' => $s['maskapai'] ?? '-',
                    'harga_jual' => $s['harga_jual'] ?? [],
                    'nama_pengguna' => $item->pengguna?->username ?? '-',
                    'created_at' => $item->created_at,
                ];
            })
            ->values();

        return Inertia::render('Paket/Simulasi/Riwayat', ['riwayat' => $riwayat]);
    }

    public function hapusRiwayatSimulasi($id)
    {
        RiwayatSimulasi::findOrFail($id)->delete();

        return redirect()
            ->route('paket.riwayat-simulasi.index')
            ->with('success', 'Riwayat simulasi berhasil dihapus.');
    }

    /* ===================== BROSUR ===================== */

    private function formatTanggalBrosur($tanggal): ?string
    {
        if (!$tanggal) {
            return null;
        }

        try {
            return Carbon::parse($tanggal)->locale('id')->translatedFormat('j F Y');
        } catch (\Throwable) {
            return null;
        }
    }

    private function hitungDurasiBrosur(PerencanaanPaket $perencanaan, $penerbangan, $berangkat, $pulang): int
    {
        foreach ([$penerbangan?->getAttribute('durasi_hari'), $perencanaan->getAttribute('durasi_hari')] as $d) {
            if ((int) $d > 0) {
                return (int) $d;
            }
        }

        if (!$berangkat || !$pulang) {
            return 0;
        }

        try {
            $a = Carbon::parse($berangkat)->startOfDay();
            $b = Carbon::parse($pulang)->startOfDay();

            return $b->lt($a) ? 0 : (int) $a->diffInDays($b) + 1;
        } catch (\Throwable) {
            return 0;
        }
    }

    /** Render view brosur; nilai default dipakai bila tidak diisi pemanggil. */
    private function viewBrosur(array $data)
    {
        $malam = collect($data['hotelBrosur'])
            ->groupBy('lokasi')
            ->map(fn ($rows) => (int) $rows->sum('jumlah_malam'));

        return view('paket.brosur-simulasi', $data + [
            'ribbon' => '',
            'catatan' => '',
            'desain' => 'minimalis',
            'warnaUtama' => null,
            'warnaAksen' => null,
            'warnaLatar' => null,
            'bonus' => [],
            'infoRute' => [],
            'elemenPromosi' => [],
            'batasPromo' => null,
            'sisaSeat' => null,
            'malamMakkah' => $malam->get('Makkah', 0),
            'malamMadinah' => $malam->get('Madinah', 0),
            'tanggalCetak' => now(),
            'fotoUtama' => null,
            'fokusFoto' => null,
        ]);
    }

    private function tampilkanBrosur(
        PerencanaanPaket $perencanaan,
        AlternatifPaket $alternatif,
        array $hotelBrosur,
        array $hargaJual,
        string $jenis,
        array $extra = []
    ) {
        $pb = $perencanaan->penerbangan;
        $namaPerencanaan = $perencanaan->nama_perencanaan ?? $perencanaan->nama_paket ?? 'Perencanaan Paket Umroh';
        $namaAlternatif = $alternatif->nama_alternatif ?? 'Alternatif Paket';
        $berangkat = $perencanaan->tanggal_keberangkatan ?? $pb?->tanggal_keberangkatan;
        $pulang = $pb?->tanggal_kepulangan;

        $bersih = fn ($list) => collect($list)
            ->map(fn ($v) => trim((string) $v))
            ->filter()
            ->values();

        $bonus = $bersih(preg_split('/\r\n|\r|\n/', (string) ($extra['bonus_brosur'] ?? '')))
            ->take(8)->all();

        $infoRute = $bersih(explode('|', (string) ($extra['info_rute'] ?? '')))
            ->take(4)->all();

        $elemenPromosi = collect($extra['elemen_promosi'] ?? [])
            ->filter(fn ($i) => !empty($i['teks']))
            ->values()
            ->all();

        $judul = trim((string) ($extra['judul_brosur'] ?? '')) ?: $namaPerencanaan;
        $desain = $extra['tema_brosur'] ?? 'minimalis';

        return $this->viewBrosur([
            'jenis' => $jenis,
            'namaPerencanaan' => $namaPerencanaan,
            'namaAlternatif' => $namaAlternatif,
            'judul' => $judul,
            'judulBrosur' => $judul,
            'badge' => trim((string) ($extra['badge_brosur'] ?? '')) ?: $namaAlternatif,
            'ribbon' => trim((string) ($extra['ribbon_brosur'] ?? '')),
            'catatan' => trim((string) ($extra['catatan_brosur'] ?? '')),
            'desain' => in_array($desain, self::TEMA, true) ? $desain : 'minimalis',
            'warnaUtama' => $extra['warna_utama'] ?? null,
            'warnaAksen' => $extra['warna_aksen'] ?? null,
            'warnaLatar' => $extra['warna_latar'] ?? null,
            'bonus' => $bonus,
            'infoRute' => $infoRute,
            'elemenPromosi' => $elemenPromosi,
            'batasPromo' => $this->formatTanggalBrosur($extra['batas_promo'] ?? null),
            'sisaSeat' => $extra['sisa_seat'] ?? null,
            'maskapai' => $pb?->nama_maskapai ?? $pb?->maskapai ?? null,
            'tanggalBerangkat' => $this->formatTanggalBrosur($berangkat),
            'tanggalPulang' => $this->formatTanggalBrosur($pulang),
            'jumlahHari' => $this->hitungDurasiBrosur($perencanaan, $pb, $berangkat, $pulang),
            'hotelBrosur' => $hotelBrosur,
            'hargaJual' => $hargaJual,
            'fotoUtama' => $extra['foto_utama'] ?? null,
            'fokusFoto' => $extra['fokus_foto'] ?? null,
        ]);
    }

    /**
     * Titik fokus (persen) dan zoom foto utama yang diatur admin di studio.
     * null berarti memakai posisi bawaan desain.
     */
    private function fokusFotoAman(array $v): ?array
    {
        if (!isset($v['fokus_x'], $v['fokus_y']) || $v['fokus_x'] === '' || $v['fokus_y'] === '') {
            return null;
        }

        return [
            'x' => round(max(0, min(100, (float) $v['fokus_x'])), 1),
            'y' => round(max(0, min(100, (float) $v['fokus_y'])), 1),
            'zoom' => round(max(1, min(3, (float) ($v['zoom'] ?? 1))), 2),
        ];
    }

    /** Foto pilihan dari bank foto; hanya file di folder gambar yang diizinkan. */
    private function fotoBrosurAman(?string $path): ?string
    {
        $path = ltrim(trim((string) $path), '/');

        if (
            $path === ''
            || Str::contains($path, '..')
            || !preg_match('#^images/[A-Za-z0-9 _./-]+\.(jpe?g|png|webp)$#i', $path)
            || !is_file(public_path($path))
        ) {
            return null;
        }

        return asset($path);
    }

    /** Ubah JSON promosi dari katalog ("Tagline", "Informasi Khusus", dst.) ke format baku blade. */
    private function bacaPromosiKatalog(?string $json): array
    {
        $daftar = json_decode((string) $json, true);

        if (!is_array($daftar)) {
            return [];
        }

        $valid = ['tagline', 'diskon', 'gratis', 'bonus', 'promo', 'informasi'];

        return collect($daftar)
            ->filter(fn ($i) => is_array($i))
            ->map(function ($i) {
                $jenis = Str::lower(trim((string) ($i['jenis'] ?? '')));

                return [
                    'jenis' => $jenis === 'informasi khusus' ? 'informasi' : $jenis,
                    'teks' => Str::limit(trim((string) ($i['teks'] ?? '')), 250, ''),
                ];
            })
            ->filter(fn ($i) => in_array($i['jenis'], $valid, true) && $i['teks'] !== '')
            ->take(10)
            ->values()
            ->all();
    }

    public function brosurKatalog(Request $request, $id, $alternatif)
    {
        $validated = $request->validate([
            'tema_brosur' => 'nullable|in:' . implode(',', self::TEMA),
            'warna_brosur' => 'nullable|in:navy,zamzam,emas,teal,mono',
            'elemen_promosi' => 'nullable|string|max:8000',
            'foto' => 'nullable|string|max:255',
            'fokus_x' => 'nullable|numeric|between:0,100',
            'fokus_y' => 'nullable|numeric|between:0,100',
            'zoom' => 'nullable|numeric|between:1,3',
        ]);

        $paletWarna = [
            'navy' => ['utama' => '#17365D', 'aksen' => '#D5A447'],
            'zamzam' => ['utama' => '#0F684F', 'aksen' => '#D5A447'],
            'emas' => ['utama' => '#8A6335', 'aksen' => '#E5BD70'],
            'teal' => ['utama' => '#087E8B', 'aksen' => '#63D2D1'],
            'mono' => ['utama' => '#292D32', 'aksen' => '#8B9299'],
        ];
        $perencanaan = PerencanaanPaket::with('penerbangan')->findOrFail($id);
        $data = $this->cariAlternatif($id, $alternatif);

        // Pengunjung (belum login) hanya boleh melihat brosur paket yang
        // sudah disetujui Owner.
        if (!Auth::check() && $data->status_persetujuan !== 'disetujui') {
            abort(404);
        }

        // Tanpa parameter (mis. dari website publik) brosur memakai pengaturan
        // yang diterbitkan admin dari studio brosur. Studio selalu mengirim
        // parameter sendiri supaya pratinjau mengikuti pilihan terbaru.
        if (!$request->has('tema_brosur') && is_array($data->pengaturan_brosur)) {
            $tersimpan = $data->pengaturan_brosur;
            $validated = [
                'tema_brosur' => in_array($tersimpan['tema_brosur'] ?? null, self::TEMA, true) ? $tersimpan['tema_brosur'] : null,
                'warna_brosur' => array_key_exists($tersimpan['warna_brosur'] ?? '', $paletWarna) ? $tersimpan['warna_brosur'] : null,
                'foto' => $tersimpan['foto'] ?? null,
                'elemen_promosi' => json_encode($tersimpan['elemen_promosi'] ?? []),
                'fokus_x' => $tersimpan['fokus_x'] ?? null,
                'fokus_y' => $tersimpan['fokus_y'] ?? null,
                'zoom' => $tersimpan['zoom'] ?? null,
            ];
        }

        $warna = $paletWarna[$validated['warna_brosur'] ?? 'navy'];
        $format = $this->formatAlternatif($data, $perencanaan);

        $hotelBrosur = collect($format['hotel'])->map(fn ($h) => [
            'lokasi' => $this->labelLokasi($h['jenis_lokasi']),
            'nama_hotel' => $h['nama_hotel'] ?: '-',
            'bintang' => $h['bintang'] ? (int) $h['bintang'] : null,
            'jumlah_malam' => (int) $h['jumlah_malam'],
        ])->values()->all();

        return $this->tampilkanBrosur(
            $perencanaan,
            $data,
            $hotelBrosur,
            $data->hargaJual(),
            'reguler',
            [
                'tema_brosur' => $validated['tema_brosur'] ?? 'minimalis',
                'warna_utama' => $warna['utama'],
                'warna_aksen' => $warna['aksen'],
                'elemen_promosi' => $this->bacaPromosiKatalog($validated['elemen_promosi'] ?? null),
                'foto_utama' => $this->fotoBrosurAman($validated['foto'] ?? null),
                'fokus_foto' => $this->fokusFotoAman($validated),
            ]
        );
    }

    public function brosurRiwayat($id)
    {
        $s = RiwayatSimulasi::findOrFail($id)->data_snapshot ?? [];

        if (empty($s) || !isset($s['harga_jual']) || !isset($s['hotel_brosur'])) {
            abort(404, 'Data snapshot simulasi tidak lengkap.');
        }

        $nama = $s['nama_perencanaan'] ?? 'Paket Umroh';

        return $this->viewBrosur([
            'jenis' => 'khusus',
            'namaPerencanaan' => $nama,
            'namaAlternatif' => $s['nama_alternatif'] ?? 'Alternatif Paket',
            'judul' => $nama,
            'judulBrosur' => $nama,
            'badge' => $s['nama_alternatif'] ?? 'Penawaran Khusus',
            'ribbon' => 'PENAWARAN KHUSUS',
            'elemenPromosi' => $s['elemen_promosi'] ?? [],
            'maskapai' => $s['maskapai'] ?? '-',
            'tanggalBerangkat' => $this->formatTanggalBrosur($s['tanggal_keberangkatan'] ?? null),
            'tanggalPulang' => $this->formatTanggalBrosur($s['tanggal_pulang'] ?? null),
            'jumlahHari' => (int) ($s['durasi_hari'] ?? 0),
            'hotelBrosur' => $s['hotel_brosur'],
            'hargaJual' => $s['harga_jual'],
        ]);
    }
}