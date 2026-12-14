<?php

namespace App\Http\Controllers;

use App\Models\PenawaranHotel;
use App\Models\VendorHotel;
use App\Models\Hotel;
use App\Models\RiwayatPenawaranHotel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

class PenawaranHotelController extends Controller
{
    // =====================================================
    // INDEX
    // =====================================================

    public function index()
    {
        $penawaranHotel = Hotel::query()
            ->whereHas('penawaranHotel')
            ->withMax('penawaranHotel', 'created_at')
            ->with([
                'penawaranHotel' => function ($query) {
                    $query
                        ->with('vendor')
                        ->orderByDesc('tanggal_penawaran')
                        ->orderByDesc('id');
                },
            ])
            ->orderByDesc('penawaran_hotel_max_created_at')
            ->orderBy('nama_hotel')
            ->paginate(10);

        return Inertia::render('Hotel/Index', [
            'penawaranHotel' => $penawaranHotel,
        ]);
    }


    // =====================================================
    // CREATE
    // =====================================================

    public function create()
    {
        return Inertia::render('Hotel/Create', [
            'daftarVendor' => VendorHotel::orderBy('nama_vendor')->get(),
            'daftarHotel' => Hotel::orderBy('nama_hotel')->get(),
        ]);
    }


    // =====================================================
    // STORE
    // =====================================================

    public function store(Request $request)
    {
        $validated = $this->validasiPenawaran($request);

        // Form tidak lagi meminta tanggal penawaran: otomatis diisi hari ini
        // (kolom ini masih dipakai untuk pengurutan di index & detail).
        $tanggalPenawaran = $validated['tanggal_penawaran']
            ?? now()->toDateString();

        $fileBaru = null;

        try {
            // Simpan dokumen penawaran asli jika diunggah
            if ($request->hasFile('file_penawaran')) {
                $fileBaru = $request
                    ->file('file_penawaran')
                    ->store('penawaran-hotel', 'public');
            }

            DB::transaction(function () use ($validated, $fileBaru, $tanggalPenawaran) {
                $vendor = $this->cariAtauBuatVendor(
                    $validated['id_vendor'] ?? null,
                    $validated['nama_vendor'] ?? null
                );

                $hotelMaster = $this->cariAtauBuatHotel(
                    $validated['id_hotel'] ?? null,
                    $validated['nama_hotel'] ?? null,
                    $validated['lokasi_hotel'] ?? null,
                    $validated['bintang'] ?? null
                );

                PenawaranHotel::create([
                    'id_vendor' => $vendor->id,
                    'id_hotel' => $hotelMaster->id,

                    'nama_vendor' => $vendor->nama_vendor,
                    'nama_hotel' => $hotelMaster->nama_hotel,
                    'lokasi_hotel' => $hotelMaster->lokasi_hotel,

                    'tanggal_penawaran' => $tanggalPenawaran,
                    'mata_uang' => $validated['mata_uang'],
                    'data_periode_harga' => $validated['data_periode_harga'],

                    'berlaku_sampai' => $validated['berlaku_sampai'] ?? null,
                    'status_penawaran' => $validated['status_penawaran'],

                    'file_penawaran' => $fileBaru,
                    'id_pengguna' => auth()->id(),
                ]);
            });
        } catch (Throwable $e) {
            if ($fileBaru) {
                Storage::disk('public')->delete($fileBaru);
            }

            throw $e;
        }

        return redirect()
            ->route('penawaran-hotel.index')
            ->with('success', 'Penawaran hotel berhasil disimpan.');
    }


    // =====================================================
    // SHOW
    // =====================================================

    public function show($id)
    {
        $penawaran = PenawaranHotel::with([
            'hotel',
            'vendor',
            'riwayat',
        ])->findOrFail($id);

        $daftarPenawaran = PenawaranHotel::with([
            'vendor',
            'riwayat',
        ])
            ->where('id_hotel', $penawaran->id_hotel)
            ->orderByDesc('tanggal_penawaran')
            ->get();

        return Inertia::render('Hotel/Show', [
            'hotel' => $penawaran,
            'daftarPenawaran' => $daftarPenawaran,
        ]);
    }


    // =====================================================
    // EDIT
    // =====================================================

    public function edit($id)
    {
        $hotel = PenawaranHotel::with([
            'vendor',
            'hotel',
        ])->findOrFail($id);

        return Inertia::render('Hotel/Edit', [
            'hotel' => $hotel,
            'daftarHotel' => Hotel::orderBy('nama_hotel')->get(),
        ]);
    }


    // =====================================================
    // UPDATE
    // =====================================================

    public function update(Request $request, $id)
    {
        $hotel = PenawaranHotel::with([
            'vendor',
            'hotel',
        ])->findOrFail($id);

        $validated = $this->validasiPenawaran($request);

        // Jika form tidak mengirim tanggal, pertahankan tanggal yang sudah ada.
        $tanggalPenawaran = $validated['tanggal_penawaran']
            ?? $hotel->tanggal_penawaran;
        $berlakuSampai = \array_key_exists('berlaku_sampai', $validated)
            ? $validated['berlaku_sampai']
            : $hotel->berlaku_sampai;

        $fileLama = $hotel->file_penawaran;
        $fileBaru = null;

        try {
            if ($request->hasFile('file_penawaran')) {
                $fileBaru = $request
                    ->file('file_penawaran')
                    ->store('penawaran-hotel', 'public');
            }

            DB::transaction(function () use (
                $hotel,
                $validated,
                $fileBaru,
                $fileLama,
                $tanggalPenawaran,
                $berlakuSampai
            ) {
                // Data sebelum perubahan
                $dataSebelumnya = [
                    'id_vendor' => $hotel->id_vendor,
                    'id_hotel' => $hotel->id_hotel,
                    'nama_vendor' => $hotel->nama_vendor,
                    'nama_hotel' => $hotel->nama_hotel,
                    'lokasi_hotel' => $hotel->lokasi_hotel,
                    'bintang' => $hotel->hotel?->bintang,
                    'tanggal_penawaran' => $hotel->tanggal_penawaran,
                    'mata_uang' => $hotel->mata_uang,
                    'data_periode_harga' => $hotel->data_periode_harga,
                    'berlaku_sampai' => $hotel->berlaku_sampai,
                    'status_penawaran' => $hotel->status_penawaran,
                ];

                // Cari atau buat vendor
                $vendor = $this->cariAtauBuatVendor(
                    $validated['id_vendor'] ?? null,
                    $validated['nama_vendor'] ?? null
                );

                // Cari atau buat hotel
                $hotelMaster = $this->cariAtauBuatHotel(
                    $validated['id_hotel'] ?? null,
                    $validated['nama_hotel'] ?? null,
                    $validated['lokasi_hotel'] ?? null,
                    $validated['bintang'] ?? null
                );

                // Data setelah perubahan
                $dataBaru = [
                    'id_vendor' => $vendor->id,
                    'id_hotel' => $hotelMaster->id,
                    'nama_vendor' => $vendor->nama_vendor,
                    'nama_hotel' => $hotelMaster->nama_hotel,
                    'lokasi_hotel' => $hotelMaster->lokasi_hotel,
                    'bintang' => $hotelMaster->bintang,
                    'tanggal_penawaran' => $tanggalPenawaran,
                    'mata_uang' => $validated['mata_uang'],
                    'data_periode_harga' => $validated['data_periode_harga'],
                    'berlaku_sampai' => $berlakuSampai,
                    'status_penawaran' => $validated['status_penawaran'],
                ];

                // Update penawaran
                $hotel->update([
                    'id_vendor' => $vendor->id,
                    'id_hotel' => $hotelMaster->id,
                    'nama_vendor' => $vendor->nama_vendor,
                    'nama_hotel' => $hotelMaster->nama_hotel,
                    'lokasi_hotel' => $hotelMaster->lokasi_hotel,
                    'tanggal_penawaran' => $tanggalPenawaran,
                    'mata_uang' => $validated['mata_uang'],
                    'data_periode_harga' => $validated['data_periode_harga'],
                    'berlaku_sampai' => $berlakuSampai,
                    'status_penawaran' => $validated['status_penawaran'],
                    'file_penawaran' => $fileBaru ?? $fileLama,
                ]);

                // Catat riwayat jika ada perubahan data atau file
                if (
                    $dataSebelumnya != $dataBaru ||
                    $fileBaru !== null
                ) {
                    RiwayatPenawaranHotel::create([
                        'id_penawaran_hotel' => $hotel->id,
                        'data_sebelumnya' => $dataSebelumnya,
                        'data_perubahan' => $dataBaru,
                        'jenis_perubahan' => 'Perubahan penawaran hotel',
                        'id_pengguna' => auth()->id(),
                        'file_penawaran' => $fileBaru ?? $fileLama,
                    ]);
                }
            });

            // Pertahankan perilaku penghapusan file lama sesuai controller sebelumnya.
            if ($fileBaru && $fileLama) {
                Storage::disk('public')->delete($fileLama);
            }
        } catch (Throwable $e) {
            if ($fileBaru) {
                Storage::disk('public')->delete($fileBaru);
            }

            throw $e;
        }

        return redirect()
            ->route('penawaran-hotel.index')
            ->with('success', 'Penawaran hotel berhasil diperbarui.');
    }


    // =====================================================
    // DELETE
    // =====================================================

    public function destroy($id)
    {
        $hotel = PenawaranHotel::findOrFail($id);

        DB::transaction(function () use ($hotel) {
            RiwayatPenawaranHotel::where(
                'id_penawaran_hotel',
                $hotel->id
            )->delete();

            $hotel->delete();
        });

        return redirect()
            ->route('penawaran-hotel.index')
            ->with('success', 'Penawaran hotel berhasil dihapus.');
    }


    // =====================================================
    // VALIDASI
    // =====================================================

    private function validasiPenawaran(Request $request)
    {
        return $request->validate([
            'id_vendor' => [
                'nullable',
                'integer',
                Rule::exists('vendor_hotel', 'id'),
            ],

            'id_hotel' => [
                'nullable',
                'integer',
                Rule::exists('hotel', 'id'),
            ],

            'nama_vendor' => [
                'required_without:id_vendor',
                'nullable',
                'string',
                'max:255',
            ],

            'nama_hotel' => [
                'required_without:id_hotel',
                'nullable',
                'string',
                'max:255',
            ],

            'lokasi_hotel' => [
                'required_without:id_hotel',
                'nullable',
                'string',
                'max:255',
            ],

            'bintang' => [
                'nullable',
                'integer',
                'between:1,5',
            ],

            // Opsional: form tambah tidak lagi mengirim tanggal ini.
            // Store mengisi hari ini; update mempertahankan tanggal lama.
            'tanggal_penawaran' => [
                'nullable',
                'date',
            ],

            'mata_uang' => [
                'required',
                'in:SAR,IDR',
            ],

            'data_periode_harga' => [
                'required',
                'array',
                'min:1',
            ],

            'data_periode_harga.*.mulai' => [
                'required',
                'date',
            ],

            'data_periode_harga.*.akhir' => [
                'required',
                'date',
            ],

            'data_periode_harga.*.double' => [
                'required',
                'numeric',
                'min:0',
            ],

            'data_periode_harga.*.triple' => [
                'required',
                'numeric',
                'min:0',
            ],

            'data_periode_harga.*.quad' => [
                'required',
                'numeric',
                'min:0',
            ],

            'berlaku_sampai' => [
                'nullable',
                'date',
            ],

            'status_penawaran' => [
                'required',
                Rule::in([
                    'aktif',
                    'tidak_aktif',
                    'kedaluwarsa',
                ]),
            ],

            'file_penawaran' => [
                'nullable',
                'file',
                'mimes:pdf,jpg,jpeg,png',
                'max:30720',
            ],
        ]);
    }


    // =====================================================
    // CARI ATAU BUAT VENDOR
    // =====================================================

    private function cariAtauBuatVendor($idVendor, $namaVendor)
    {
        if ($idVendor) {
            return VendorHotel::findOrFail($idVendor);
        }

        return VendorHotel::firstOrCreate([
            'nama_vendor' => trim($namaVendor),
        ]);
    }


    // =====================================================
    // CARI ATAU BUAT HOTEL
    // =====================================================

    private function cariAtauBuatHotel(
        $idHotel,
        $namaHotel,
        $lokasiHotel,
        $bintang = null
    ) {
        // Jika memilih hotel yang sudah terdaftar
        if ($idHotel) {
            $hotel = Hotel::findOrFail($idHotel);
        } else {
            // Cari atau buat hotel berdasarkan nama dan lokasi
            $hotel = Hotel::firstOrCreate(
                [
                    'nama_hotel' => trim($namaHotel),
                    'lokasi_hotel' => trim($lokasiHotel),
                ],
                [
                    'bintang' => $bintang,
                ]
            );
        }

        // Perbarui rating jika ada nilai yang dikirim
        if ($bintang !== null && $bintang !== '') {
            $hotel->update([
                'bintang' => $bintang,
            ]);
        }

        return $hotel->fresh();
    }
}