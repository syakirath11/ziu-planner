<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),

            'auth' => [
                'user' => fn () => $user
                    ? $user->only([
                        'id',
                        'username',
                        'role',
                    ])
                    : null,
            ],

            // PESAN SETELAH AKSI (berhasil / ditolak sistem)
            'pesan' => fn () => [
                'sukses' => $request->session()->get('success'),
                'gagal' => $request->session()->get('error'),
            ],

            // DAFTAR NOTIFIKASI
            'notifikasi' => fn () => $user
                ? $user->notifications()
                    ->latest()
                    ->take(10)
                    ->get()
                    ->map(fn ($notification) => [
                        'id' => $notification->id,
                        'data' => $notification->data,
                        'created_at' => $notification->created_at,
                        'dibaca' => $notification->read_at !== null,
                    ])
                    ->values()
                : [],

            // JUMLAH NOTIFIKASI BELUM DIBACA
            'jumlahNotifikasiBelumDibaca' => fn () => $user
                ? $user->unreadNotifications()->count()
                : 0,
        ];
    }
}
