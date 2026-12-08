<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AlternatifPaket;
use Inertia\Inertia;

class PaketUmrohController extends Controller
{
    /**
     * Menampilkan daftar paket umroh yang telah disetujui.
     */
    public function index()
    {
        $paket = AlternatifPaket::with([
            'perencanaan.penerbangan.segmenPenerbangan',
            'detailHotel',
        ])
            ->where('status_persetujuan', 'disetujui')
            ->latest()
            ->get()
            ->map(function ($item) {
                $item->brosur_url = route('public.paket.brosur', [
                    'id' => $item->id_perencanaan,
                    'alternatif' => $item->id,
                ]);

                return $item;
            });

        return Inertia::render('Public/PaketUmroh', [
            'paket' => $paket,
        ]);
    }

    /**
     * Menampilkan detail satu alternatif paket.
     */
    public function show($alternatif)
    {
        $item = AlternatifPaket::with([
            'perencanaan.penerbangan.segmenPenerbangan',
            'detailHotel',
            'detailKomponen',
        ])
            ->where('status_persetujuan', 'disetujui')
            ->findOrFail($alternatif);

        $item->brosur_url = route('public.paket.brosur', [
            'id' => $item->id_perencanaan,
            'alternatif' => $item->id,
        ]);

        return Inertia::render('Public/DetailPaketUmroh', [
            'item' => $item,
        ]);
    }
}
