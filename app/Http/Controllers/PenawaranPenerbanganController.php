<?php

namespace App\Http\Controllers;

use App\Models\PenawaranPenerbangan;
use App\Models\PerencanaanPaket;
use App\Models\RiwayatPenawaranPenerbangan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class PenawaranPenerbanganController extends Controller
{
    /**
     * INDEX
     */
    public function index()
    {
        $penawaran = PenawaranPenerbangan::with([
            'segmenPenerbangan' => function ($query) {
                $query->orderBy('jenis_perjalanan')
                    ->orderBy('urutan');
            }
        ])
            ->latest()
            ->get();

        return inertia('Penerbangan/Index', [
            'penawaran' => $penawaran,
        ]);
    }

    /**
     * CREATE
     */
    public function create()
    {
        return inertia('Penerbangan/Create');
    }

    /**
     * VALIDATOR
     */
    private function buatValidator(Request $request)
    {
        return Validator::make($request->all(), [
            'nama_maskapai' => 'required|string|max:100',
            'kode_penawaran' => 'nullable|string|max:100',

            'tanggal_keberangkatan' => 'required|date',
            'tanggal_kepulangan' => 'required|date|after_or_equal:tanggal_keberangkatan',

            'durasi_hari' => 'nullable|integer|min:1',

            'jumlah_seat' => 'required|integer|min:1',
            'harga_tiket' => 'required|numeric|min:0',

            'berlaku_sampai' => 'nullable|date',
            'status_dp' => 'required|in:belum_dp,dp,lunas',
            'catatan' => 'nullable|string',

            'segmen' => 'required|array|min:2',

            'segmen.*.jenis_perjalanan' => 'required|in:pergi,pulang',
            'segmen.*.urutan' => 'required|integer|min:1',

            'segmen.*.bandara_asal' => 'required|string|max:10',
            'segmen.*.bandara_tujuan' => 'required|string|max:10',

            'segmen.*.nomor_penerbangan' => 'nullable|string|max:50',
            'segmen.*.tanggal_berangkat' => 'nullable|date',
            'segmen.*.tanggal_tiba' => 'nullable|date',

        ], [
            'nama_maskapai.required' => 'Nama maskapai wajib diisi.',
            'tanggal_keberangkatan.required' => 'Tanggal keberangkatan wajib diisi.',
            'tanggal_kepulangan.required' => 'Tanggal kepulangan wajib diisi.',
            'tanggal_kepulangan.after_or_equal' => 'Tanggal kepulangan tidak boleh sebelum tanggal keberangkatan.',

            'jumlah_seat.required' => 'Jumlah seat wajib diisi.',
            'jumlah_seat.min' => 'Jumlah seat minimal 1.',

            'harga_tiket.required' => 'Harga tiket wajib diisi.',
            'harga_tiket.numeric' => 'Harga tiket harus berupa angka.',

            'status_dp.required' => 'Status DP wajib dipilih.',
            'status_dp.in' => 'Status DP tidak valid.',

            'segmen.required' => 'Segmen penerbangan wajib diisi.',
            'segmen.min' => 'Minimal harus terdapat segmen pergi dan pulang.',

            'segmen.*.jenis_perjalanan.required' => 'Jenis perjalanan wajib diisi.',
            'segmen.*.bandara_asal.required' => 'Bandara asal wajib diisi.',
            'segmen.*.bandara_tujuan.required' => 'Bandara tujuan wajib diisi.',
        ]);
    }

    /**
     * VALIDASI TAMBAHAN SEGMEN
     */
    private function validasiSegmenTambahan($validator)
    {
        $validator->after(function ($validator) {
            $segmen = $validator->getData()['segmen'] ?? [];

            if (!is_array($segmen)) {
                return;
            }

            $pergi = collect($segmen)
                ->where('jenis_perjalanan', 'pergi')
                ->sortBy('urutan')
                ->values();

            $pulang = collect($segmen)
                ->where('jenis_perjalanan', 'pulang')
                ->sortBy('urutan')
                ->values();

            if ($pergi->isEmpty()) {
                $validator->errors()->add(
                    'segmen',
                    'Minimal harus terdapat satu segmen perjalanan pergi.'
                );
            }

            if ($pulang->isEmpty()) {
                $validator->errors()->add(
                    'segmen',
                    'Minimal harus terdapat satu segmen perjalanan pulang.'
                );
            }

            foreach ([
                'pergi' => $pergi,
                'pulang' => $pulang,
            ] as $jenis => $daftar) {

                $urutan = $daftar->pluck('urutan');

                if ($urutan->count() !== $urutan->unique()->count()) {
                    $validator->errors()->add(
                        'segmen',
                        "Urutan segmen perjalanan {$jenis} tidak boleh sama."
                    );
                }

                foreach ($daftar as $index => $current) {

                    if (
                        !empty($current['bandara_asal']) &&
                        !empty($current['bandara_tujuan']) &&
                        strtoupper($current['bandara_asal']) ===
                        strtoupper($current['bandara_tujuan'])
                    ) {
                        $validator->errors()->add(
                            'segmen',
                            "Bandara asal dan tujuan segmen perjalanan {$jenis} tidak boleh sama."
                        );
                    }

                    if (
                        !empty($current['tanggal_berangkat']) &&
                        !empty($current['tanggal_tiba'])
                    ) {
                        try {
                            $berangkat = Carbon::parse(
                                $current['tanggal_berangkat']
                            );

                            $tiba = Carbon::parse(
                                $current['tanggal_tiba']
                            );

                            if ($tiba->lessThan($berangkat)) {
                                $validator->errors()->add(
                                    'segmen',
                                    'Waktu tiba tidak boleh lebih awal dari waktu berangkat.'
                                );
                            }
                        } catch (\Throwable $e) {
                            // Format tanggal ditangani validator utama.
                        }
                    }

                    if ($index < $daftar->count() - 1) {
                        $next = $daftar[$index + 1];

                        if (
                            !empty($current['bandara_tujuan']) &&
                            !empty($next['bandara_asal']) &&
                            strtoupper($current['bandara_tujuan']) !==
                            strtoupper($next['bandara_asal'])
                        ) {
                            $validator->errors()->add(
                                'segmen',
                                "Bandara asal segmen berikutnya harus sama dengan bandara tujuan sebelumnya pada perjalanan {$jenis}."
                            );
                        }

                        if (
                            !empty($current['tanggal_tiba']) &&
                            !empty($next['tanggal_berangkat'])
                        ) {
                            try {
                                $waktuTiba = Carbon::parse(
                                    $current['tanggal_tiba']
                                );

                                $waktuBerangkatBerikutnya = Carbon::parse(
                                    $next['tanggal_berangkat']
                                );

                                if (
                                    $waktuBerangkatBerikutnya->lessThan($waktuTiba)
                                ) {
                                    $validator->errors()->add(
                                        'segmen',
                                        'Waktu keberangkatan segmen berikutnya tidak boleh sebelum waktu tiba segmen sebelumnya.'
                                    );
                                }
                            } catch (\Throwable $e) {
                                // Format tanggal ditangani validator utama.
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * HITUNG DURASI
     */
    private function hitungDurasi($tanggalKeberangkatan, $tanggalKepulangan)
    {
        return Carbon::parse($tanggalKeberangkatan)
            ->diffInDays(Carbon::parse($tanggalKepulangan)) + 1;
    }

    /**
     * SIMPAN SEGMEN
     */
    private function simpanSegmen($penawaran, array $segmen)
    {
        foreach ($segmen as $item) {
            $penawaran->segmenPenerbangan()->create([
                'jenis_perjalanan' => $item['jenis_perjalanan'],
                'urutan' => $item['urutan'],

                'bandara_asal' => strtoupper($item['bandara_asal']),
                'bandara_tujuan' => strtoupper($item['bandara_tujuan']),

                'nomor_penerbangan' => $item['nomor_penerbangan'] ?? null,

                'tanggal_berangkat' => !empty($item['tanggal_berangkat'])
                    ? $item['tanggal_berangkat']
                    : null,

                'tanggal_tiba' => !empty($item['tanggal_tiba'])
                    ? $item['tanggal_tiba']
                    : null,
            ]);
        }
    }

    /**
     * AMBIL SNAPSHOT DATA LAMA UNTUK RIWAYAT
     */
    private function ambilDataRiwayat($penawaran)
    {
        return [
            'nama_maskapai' => $penawaran->nama_maskapai,
            'kode_penawaran' => $penawaran->kode_penawaran,

            'tanggal_keberangkatan' => $penawaran->tanggal_keberangkatan,
            'tanggal_kepulangan' => $penawaran->tanggal_kepulangan,
            'durasi_hari' => $penawaran->durasi_hari,

            'jumlah_seat' => $penawaran->jumlah_seat,
            'harga_tiket' => $penawaran->harga_tiket,

            'berlaku_sampai' => $penawaran->berlaku_sampai,
            'status_dp' => $penawaran->status_dp,
            'catatan' => $penawaran->catatan,

            'segmen_penerbangan' => $penawaran->segmenPenerbangan
                ->map(function ($segmen) {
                    return $segmen->toArray();
                })
                ->values()
                ->toArray(),
        ];
    }

    /**
     * STORE
     */
    public function store(Request $request)
    {
        $validator = $this->buatValidator($request);

        $this->validasiSegmenTambahan($validator);

        $data = $validator->validate();

        DB::transaction(function () use ($data) {
            $penawaran = PenawaranPenerbangan::create([
                'id_pengguna' => Auth::id(),

                'nama_maskapai' => $data['nama_maskapai'],
                'kode_penawaran' => $data['kode_penawaran'] ?? null,

                'tanggal_keberangkatan' => $data['tanggal_keberangkatan'],
                'tanggal_kepulangan' => $data['tanggal_kepulangan'],

                'durasi_hari' => $this->hitungDurasi(
                    $data['tanggal_keberangkatan'],
                    $data['tanggal_kepulangan']
                ),

                'jumlah_seat' => $data['jumlah_seat'],
                'harga_tiket' => $data['harga_tiket'],

                'berlaku_sampai' => $data['berlaku_sampai'] ?? null,
                'status_dp' => $data['status_dp'],
                'catatan' => $data['catatan'] ?? null,
            ]);

            $this->simpanSegmen($penawaran, $data['segmen']);
        });

        return redirect()
            ->route('penawaran-penerbangan.index')
            ->with('success', 'Penawaran penerbangan berhasil ditambahkan.');
    }

    /**
     * SHOW
     */
    public function show($id)
    {
        $penawaran = PenawaranPenerbangan::with([
            'segmenPenerbangan' => function ($query) {
                $query->orderBy('jenis_perjalanan')
                    ->orderBy('urutan');
            }
        ])->findOrFail($id);

        return inertia('Penerbangan/Show', [
            'penawaran' => $penawaran,
        ]);
    }

    /**
     * EDIT
     */
    public function edit($id)
    {
        $penawaran = PenawaranPenerbangan::with([
            'segmenPenerbangan' => function ($query) {
                $query->orderBy('jenis_perjalanan')
                    ->orderBy('urutan');
            }
        ])->findOrFail($id);

        return inertia('Penerbangan/Edit', [
            'penawaran' => $penawaran,
        ]);
    }

    /**
     * UPDATE
     */
    public function update(Request $request, $id)
    {
        $penawaran = PenawaranPenerbangan::with('segmenPenerbangan')
            ->findOrFail($id);

        $validator = $this->buatValidator($request);

        $this->validasiSegmenTambahan($validator);

        $data = $validator->validate();

        $this->cekPerubahanJadwal($penawaran, $data);

        $terkunci = DB::transaction(function () use ($penawaran, $data, $request) {

            // Tentukan versi berikutnya untuk penawaran ini.
            $versiTerakhir = RiwayatPenawaranPenerbangan::where(
                'id_penawaran_penerbangan',
                $penawaran->id
            )
                ->lockForUpdate()
                ->max('versi') ?? 0;

            // Simpan seluruh kondisi lama sebelum diperbarui.
            RiwayatPenawaranPenerbangan::create([
                'id_penawaran_penerbangan' => $penawaran->id,
                'versi' => $versiTerakhir + 1,

                'data_penawaran' => $this->ambilDataRiwayat($penawaran),

                'alasan_perubahan' => $request->input('alasan_perubahan'),
                'id_pengguna' => Auth::id(),
            ]);

            // Perbarui data utama.
            $penawaran->update([
                'nama_maskapai' => $data['nama_maskapai'],

                'tanggal_keberangkatan' => $data['tanggal_keberangkatan'],
                'tanggal_kepulangan' => $data['tanggal_kepulangan'],

                'durasi_hari' => $this->hitungDurasi(
                    $data['tanggal_keberangkatan'],
                    $data['tanggal_kepulangan']
                ),

                'jumlah_seat' => $data['jumlah_seat'],
                'harga_tiket' => $data['harga_tiket'],

                'berlaku_sampai' => $data['berlaku_sampai'] ?? null,
                'status_dp' => $data['status_dp'],
                'catatan' => $data['catatan'] ?? null,
            ]);

            // Ganti segmen lama dengan segmen terbaru.
            $penawaran->segmenPenerbangan()->delete();

            $this->simpanSegmen($penawaran, $data['segmen']);

            // Tanggal perencanaan selalu mengikuti jadwal penerbangannya.
            PerencanaanPaket::where('id_penawaran_penerbangan', $penawaran->id)
                ->update(['tanggal_keberangkatan' => $penawaran->tanggal_keberangkatan->toDateString()]);

            return $penawaran->wasChanged('harga_tiket')
                ? app(PerencanaanPaketController::class)->segarkanHargaTiket($penawaran)
                : 0;
        });

        return redirect()
            ->route('penawaran-penerbangan.index')
            ->with('success', 'Penawaran penerbangan berhasil diperbarui.' . ($terkunci
                ? " Harga {$terkunci} alternatif yang sudah diajukan atau disetujui tidak ikut berubah. Gunakan Revisi Harga untuk memperbaruinya."
                : ''));
    }

    /** Jadwal paket yang sudah diajukan/disetujui tidak boleh bergeser. */
    private function cekPerubahanJadwal(PenawaranPenerbangan $penawaran, array $data): void
    {
        $perencanaan = PerencanaanPaket::where('id_penawaran_penerbangan', $penawaran->id)
            ->withExists(['alternatif as terkunci' => fn ($q) => $q
                ->whereIn('status_persetujuan', ['diajukan', 'disetujui'])])
            ->get();

        if ($perencanaan->max('jumlah_jamaah') > (int) $data['jumlah_seat']) {
            throw ValidationException::withMessages([
                'jumlah_seat' => 'Jumlah seat lebih kecil dari jumlah jamaah pada perencanaan yang memakai penerbangan ini.',
            ]);
        }

        $jadwalBerubah = !$penawaran->tanggal_keberangkatan->isSameDay(Carbon::parse($data['tanggal_keberangkatan']))
            || !$penawaran->tanggal_kepulangan->isSameDay(Carbon::parse($data['tanggal_kepulangan']));

        if ($jadwalBerubah && $perencanaan->contains('terkunci', true)) {
            throw ValidationException::withMessages([
                'tanggal_keberangkatan' => 'Jadwal tidak dapat diubah karena sudah dipakai paket yang diajukan atau disetujui.',
            ]);
        }
    }

    /**
     * DESTROY
     */
    public function destroy($id)
    {
        $penawaran = PenawaranPenerbangan::findOrFail($id);

        if (PerencanaanPaket::where('id_penawaran_penerbangan', $penawaran->id)->exists()) {
            return back()->with(
                'error',
                'Penerbangan tidak dapat dihapus karena sudah dipakai pada perencanaan paket.'
            );
        }

        DB::transaction(function () use ($penawaran) {
            $penawaran->segmenPenerbangan()->delete();

            $penawaran->delete();
        });

        return redirect()
            ->route('penawaran-penerbangan.index')
            ->with('success', 'Penawaran penerbangan berhasil dihapus.');
    }
}
