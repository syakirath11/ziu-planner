<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PenawaranPenerbanganController;
use App\Http\Controllers\PenawaranHotelController;
use App\Http\Controllers\PerencanaanPaketController;
use App\Http\Controllers\SimulasiController;
use App\Http\Controllers\EvaluasiPersetujuanController;
use App\Http\Controllers\Public\PaketUmrohController;

use Inertia\Inertia;

// =====================================================
// LOGIN
// =====================================================

Route::middleware('guest')->group(function () {

    Route::get('/login', [AuthController::class, 'showLogin'])
        ->name('login');

    Route::post('/login', [AuthController::class, 'login'])
        ->name('login.process');

});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::get(
    '/paket/{id}/alternatif/{alternatif}/brosur',
    [SimulasiController::class, 'brosurKatalog']
)
    ->whereNumber('id')
    ->whereNumber('alternatif')
    ->name('public.paket.brosur');
// =====================================================
// WEBSITE PUBLIK ZIU
// =====================================================

// Alamat utama langsung menampilkan daftar paket yang sudah disetujui Owner.
Route::redirect('/', '/paket-umroh')->name('beranda');

Route::get('/paket-umroh', [PaketUmrohController::class, 'index'])
    ->name('public.paket');

    Route::get('/paket-umroh/{alternatif}', [PaketUmrohController::class, 'show'])
    ->whereNumber('alternatif')
    ->name('public.paket.detail');

// =====================================================
// MODUL INTERNAL
// =====================================================

Route::middleware('auth')->group(function () {

    // =================================================
    // DASHBOARD
    // =================================================

    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');


    // =================================================
    // KATALOG PAKET UMROH
    // HANYA ALTERNATIF YANG DISETUJUI
    // =================================================

    Route::get('/katalog-paket', [
        PerencanaanPaketController::class,
        'katalog',
    ])->name('katalog.index');

    Route::post('/katalog-paket/foto', [
        PerencanaanPaketController::class,
        'unggahFotoKatalog',
    ])->middleware('role:admin')->name('katalog.foto.store');

    Route::post('/katalog-paket/{alternatif}/terbitkan', [
        PerencanaanPaketController::class,
        'terbitkanBrosur',
    ])->whereNumber('alternatif')->middleware('role:admin')->name('katalog.terbitkan');

    Route::delete('/katalog-paket/foto', [
        PerencanaanPaketController::class,
        'hapusFotoKatalog',
    ])->middleware('role:admin')->name('katalog.foto.destroy');


    // =================================================
    // NOTIFIKASI
    // =================================================

    Route::post('/notifikasi/baca-semua', function () {

        auth()->user()->unreadNotifications()->update([
            'read_at' => now(),
        ]);

        return back();

    })->name('notifikasi.baca-semua');


    // =================================================
    // PENAWARAN PENERBANGAN
    // =================================================

    Route::prefix('penawaran-penerbangan')
        ->name('penawaran-penerbangan.')
        ->controller(PenawaranPenerbanganController::class)
        ->group(function () {

            // KHUSUS ADMIN
            Route::middleware('role:admin')->group(function () {

                Route::get('/tambah', 'create')
                    ->name('create');

                Route::post('/', 'store')
                    ->name('store');

                Route::get('/{id}/edit', 'edit')
                    ->whereNumber('id')
                    ->name('edit');

                Route::put('/{id}', 'update')
                    ->whereNumber('id')
                    ->name('update');

                Route::delete('/{id}', 'destroy')
                    ->whereNumber('id')
                    ->name('destroy');

            });

            Route::get('/', 'index')
                ->name('index');

            Route::get('/{id}/riwayat', 'riwayat')
                ->whereNumber('id')
                ->name('riwayat');

            Route::get('/{id}', 'show')
                ->whereNumber('id')
                ->name('show');

        });


    // =================================================
    // PENAWARAN HOTEL
    // =================================================

    Route::prefix('penawaran-hotel')
        ->name('penawaran-hotel.')
        ->controller(PenawaranHotelController::class)
        ->group(function () {

            // KHUSUS ADMIN
            Route::middleware('role:admin')->group(function () {

                Route::get('/tambah', 'create')
                    ->name('create');

                Route::post('/', 'store')
                    ->name('store');

                Route::get('/{id}/edit', 'edit')
                    ->whereNumber('id')
                    ->name('edit');

                Route::put('/{id}', 'update')
                    ->whereNumber('id')
                    ->name('update');

                Route::delete('/{id}', 'destroy')
                    ->whereNumber('id')
                    ->name('destroy');

            });

            Route::get('/', 'index')
                ->name('index');

            Route::get('/{id}/riwayat', 'riwayat')
                ->whereNumber('id')
                ->name('riwayat');

            Route::get('/{id}', 'show')
                ->whereNumber('id')
                ->name('show');

        });


    // =================================================
    // EVALUASI DAN PERSETUJUAN ALTERNATIF
    // KHUSUS OWNER
    // =================================================

    Route::middleware('role:owner')->group(function () {

        // DAFTAR EVALUASI
        Route::get('/persetujuan-alternatif', [
            EvaluasiPersetujuanController::class,
            'index'
        ])->name('evaluasi.index');


        // DETAIL EVALUASI
        Route::get('/persetujuan-alternatif/{id}', [
            EvaluasiPersetujuanController::class,
            'show'
        ])
            ->whereNumber('id')
            ->name('evaluasi.show');


        // SETUJUI ALTERNATIF
        Route::post('/paket/{id}/alternatif/{alternatif}/setujui', [
            EvaluasiPersetujuanController::class,
            'setujui'
        ])
            ->whereNumber('id')
            ->whereNumber('alternatif')
            ->name('evaluasi.setujui');


        // MINTA REVISI ALTERNATIF
        Route::post('/paket/{id}/alternatif/{alternatif}/revisi', [
            EvaluasiPersetujuanController::class,
            'revisi'
        ])
            ->whereNumber('id')
            ->whereNumber('alternatif')
            ->name('evaluasi.revisi');


        // TOLAK ALTERNATIF
        Route::post('/paket/{id}/alternatif/{alternatif}/tolak', [
            EvaluasiPersetujuanController::class,
            'tolak'
        ])
            ->whereNumber('id')
            ->whereNumber('alternatif')
            ->name('evaluasi.tolak');


        // RIWAYAT KEPUTUSAN
        Route::get('/riwayat-persetujuan', [
            EvaluasiPersetujuanController::class,
            'riwayat'
        ])->name('evaluasi.riwayat');

    });


    // =================================================
    // PERENCANAAN PAKET UMROH
    // ADMIN & OWNER
    // =================================================

    Route::prefix('paket')
        ->name('paket.')
        ->group(function () {

            // =========================================
            // DAFTAR SIMULASI WHAT-IF
            // =========================================

            Route::get('/simulasi', [
                SimulasiController::class,
                'indexSimulasi'
            ])->middleware('role:admin')->name('simulasi.index');


            // =========================================
            // DAFTAR PERENCANAAN
            // =========================================

            Route::get('/', [
                PerencanaanPaketController::class,
                'index'
            ])->name('index');


            // =========================================
            // TAMBAH PERENCANAAN
            // =========================================

            Route::get('/tambah', [
                PerencanaanPaketController::class,
                'create'
            ])->middleware('role:admin')->name('create');

            Route::post('/', [
                PerencanaanPaketController::class,
                'store'
            ])->middleware('role:admin')->name('store');


            // =========================================
            // TAMBAH ALTERNATIF
            // =========================================

            Route::get('/{id}/alternatif/create', [
                PerencanaanPaketController::class,
                'createAlternatif'
            ])
                ->whereNumber('id')
                ->middleware('role:admin')
                ->name('alternatif.create');

            Route::post('/{id}/alternatif', [
                PerencanaanPaketController::class,
                'storeAlternatif'
            ])
                ->whereNumber('id')
                ->middleware('role:admin')
                ->name('alternatif.store');


            // =========================================
            // EDIT ALTERNATIF
            // =========================================

            Route::get('/{id}/alternatif/{alternatif}/edit', [
                PerencanaanPaketController::class,
                'editAlternatif'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.edit');

            Route::put('/{id}/alternatif/{alternatif}', [
                PerencanaanPaketController::class,
                'updateAlternatif'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.update');

            // =========================================
            // SALIN ALTERNATIF & AJUKAN SEKALIGUS
            // KHUSUS ADMIN
            // =========================================

            Route::post('/{id}/alternatif/{alternatif}/salin', [
                PerencanaanPaketController::class,
                'salinAlternatif'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.salin');

            Route::post('/{id}/ajukan-semua', [
                PerencanaanPaketController::class,
                'ajukanSemua'
            ])
                ->whereNumber('id')
                ->middleware('role:admin')
                ->name('ajukan-semua');

            // =========================================
            // REVISI HARGA ALTERNATIF
            // =========================================

            Route::get('/{id}/alternatif/{alternatif}/revisi-harga', [
                PerencanaanPaketController::class,
                'revisiHarga'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->name('alternatif.revisi-harga');

            Route::post('/{id}/alternatif/{alternatif}/revisi-harga', [
                PerencanaanPaketController::class,
                'simpanRevisiHarga'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.revisi-harga.simpan');

            // =========================================
            // AJUKAN ALTERNATIF KE OWNER
            // KHUSUS ADMIN
            // =========================================

            Route::post('/{id}/alternatif/{alternatif}/ajukan', [
                PerencanaanPaketController::class,
                'ajukanAlternatif'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.ajukan');


            // =========================================
            // SIMULASI WHAT-IF
            // =========================================

            Route::get('/{id}/alternatif/{alternatif}/simulasi', [
                SimulasiController::class,
                'halamanSimulasi'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.simulasi');

            Route::post('/{id}/alternatif/{alternatif}/simulasi', [
                SimulasiController::class,
                'hitungSimulasi'
            ])
                ->whereNumber('id')
                ->whereNumber('alternatif')
                ->middleware('role:admin')
                ->name('alternatif.simulasi.hitung');

Route::delete('/riwayat-simulasi/{id}', [SimulasiController::class, 'hapusRiwayatSimulasi'])
    ->middleware('role:admin')
    ->name('riwayat-simulasi.destroy');

           
            // =========================================
            // RIWAYAT SIMULASI
            // =========================================

            Route::get(
                '/riwayat-simulasi',
                [SimulasiController::class, 'indexRiwayatSimulasi']
            )->middleware('role:admin,owner')->name('riwayat-simulasi.index'); // Owner: lihat saja


            // =========================================
            // BROSUR DARI RIWAYAT SIMULASI
            // =========================================

            Route::get(
                '/riwayat-simulasi/{id}/brosur',
                [SimulasiController::class, 'brosurRiwayat']
            )
                ->whereNumber('id')
                ->middleware('role:admin,owner') // Owner: lihat & unduh brosur
                ->name('riwayat-simulasi.brosur');

            // =========================================
            // TINJAU ALTERNATIF (sistem menampilkan data
            // berdampingan; Admin/Owner yang meninjau)
            // =========================================

            Route::get('/{id}/tinjau-alternatif', [
                PerencanaanPaketController::class,
                'tinjauAlternatif'
            ])
                ->whereNumber('id')
                ->name('tinjau-alternatif');


            // =========================================
            // DETAIL PERENCANAAN
            // =========================================

            Route::get('/{id}', [
                PerencanaanPaketController::class,
                'show'
            ])
                ->whereNumber('id')
                ->name('show');


            // =========================================
            // KHUSUS ADMIN
            // =========================================

            Route::middleware('role:admin')->group(function () {

                Route::delete('/{id}', [
                    PerencanaanPaketController::class,
                    'destroy'
                ])
                    ->whereNumber('id')
                    ->name('destroy');

                Route::post('/{id}/komponen-biaya', [
                    PerencanaanPaketController::class,
                    'storeKomponen'
                ])
                    ->whereNumber('id')
                    ->name('komponen.store');

                Route::put('/{id}/komponen-biaya/{komponen}', [
                    PerencanaanPaketController::class,
                    'updateKomponen'
                ])
                    ->whereNumber('id')
                    ->whereNumber('komponen')
                    ->name('komponen.update');

                Route::delete('/{id}/komponen-biaya/{komponen}', [
                    PerencanaanPaketController::class,
                    'destroyKomponen'
                ])
                    ->whereNumber('id')
                    ->name('komponen.destroy');

            });

        });

});