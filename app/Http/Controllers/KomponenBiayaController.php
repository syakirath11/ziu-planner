<?php

namespace App\Http\Controllers;

use App\Models\KomponenBiaya;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class KomponenBiayaController extends Controller
{
    public function index(Request $request)
    {
        $komponen = KomponenBiaya::query()
            ->when($request->filled('q'), function ($query) use ($request) {
                $keyword = $request->q;

                $query->where(function ($sub) use ($keyword) {
                    $sub->where('nama_komponen', 'like', "%{$keyword}%")
                        ->orWhere('kategori', 'like', "%{$keyword}%");
                });
            })
            ->when(
                $request->filled('status') && $request->status !== 'semua',
                fn ($query) => $query->where('status', $request->status)
            )
            ->orderBy('kategori')
            ->orderBy('nama_komponen')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('KomponenBiaya/Index', [
            'komponenBiaya' => $komponen,
            'filters' => $request->only('q', 'status'),
            'statistik' => [
                'total' => KomponenBiaya::count(),
                'aktif' => KomponenBiaya::where('status', 'aktif')->count(),
                'nonaktif' => KomponenBiaya::where('status', 'nonaktif')->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $data = $this->validasi($request);
        $data['id_pengguna'] = $request->user()?->id;

        KomponenBiaya::create($data);

        return back()->with('success', 'Komponen biaya berhasil ditambahkan.');
    }

    public function update(Request $request, KomponenBiaya $komponenBiaya)
    {
        $komponenBiaya->update($this->validasi($request));

        return back()->with('success', 'Komponen biaya berhasil diperbarui.');
    }

    
public function destroy(KomponenBiaya $komponenBiaya)
{
    $komponenBiaya->update([
        'status' => 'nonaktif',
    ]);

    return back()->with('success', 'Komponen biaya berhasil dinonaktifkan.');
}


    private function validasi(Request $request): array
{
    return $request->validate([
        'nama_komponen' => ['required', 'string', 'max:150'],
        'kategori' => ['required', 'string', 'max:80'],
        'satuan' => ['required', Rule::in(['per_jamaah', 'per_grup'])],
        'nominal_default' => ['nullable', 'numeric', 'min:0'],
        'mata_uang' => ['required', Rule::in(['IDR', 'SAR', 'USD'])],
        'status' => ['required', Rule::in(['aktif', 'nonaktif'])],
        'keterangan' => ['nullable', 'string', 'max:2000'],
    ]);
}
}

