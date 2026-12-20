import React, { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    ArrowLeft,
    CalendarDays,
    ClipboardList,
    Clock3,
    FileText,
    History,
    Plane,
    Trash2,
    Users,
    Wallet,
} from "lucide-react";

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka || 0));

const parseTanggal = (tanggal) => {
    if (!tanggal) return null;

    const value = String(tanggal);
    const date = new Date(
        /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value
    );

    return Number.isNaN(date.getTime()) ? null : date;
};

const formatTanggal = (tanggal) => {
    const date = parseTanggal(tanggal);

    return date
        ? date.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "-";
};

const formatWaktu = (tanggal) => {
    const date = parseTanggal(tanggal);

    return date
        ? date.toLocaleString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
          })
        : "-";
};

export default function Riwayat({ riwayat = [] }) {
    const [tampilkanTanpaPerubahan, setTampilkanTanpaPerubahan] =
        useState(true);
    const daftarRiwayat = Array.isArray(riwayat) ? riwayat : [];
    const adaTanpaPerubahan = daftarRiwayat.some(
        (item) => !(item.daftar_perubahan?.length > 0)
    );
    const daftarTampil = tampilkanTanpaPerubahan
        ? daftarRiwayat
        : daftarRiwayat.filter((item) => item.daftar_perubahan?.length > 0);

    // Owner hanya melihat riwayat dan brosurnya; menjalankan & menghapus khusus Admin.
    const { auth } = usePage().props;
    const isAdmin = String(auth?.user?.role || "").toLowerCase() === "admin";

    const hapusRiwayat = (item) => {
        const yakin = window.confirm(
            `Hapus riwayat simulasi "${item.nama_skenario || "Simulasi Paket Umroh"}"?\n\nData yang dihapus tidak dapat dikembalikan.`
        );

        if (!yakin) return;

        router.delete(`/paket/riwayat-simulasi/${item.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout>
            <Head title="Riwayat Simulasi" />

            <main className="mx-auto max-w-7xl space-y-4 pb-8">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        {isAdmin && (
                            <Link
                                href="/paket/simulasi"
                                aria-label="Kembali ke simulasi What-If"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                            >
                                <ArrowLeft size={16} />
                            </Link>
                        )}
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                                Simulasi What-If
                            </p>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                Riwayat Simulasi
                            </h1>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-50)] px-3 py-1.5 text-[10px] font-semibold text-[var(--brand)]">
                        <History size={13} />
                        {daftarRiwayat.length} riwayat tersimpan
                    </span>
                </header>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
                    <div>
                        <h2 className="text-xs font-bold text-slate-800">
                            Skenario simulasi tersimpan
                        </h2>
                        <p className="mt-0.5 text-[10px] text-slate-500">
                            {isAdmin
                                ? "Lihat hasil harga, buat brosur, atau hapus riwayat."
                                : "Lihat hasil harga simulasi dan brosurnya."}
                        </p>
                    </div>
                    {adaTanpaPerubahan && (
                        <button
                            type="button"
                            onClick={() =>
                                setTampilkanTanpaPerubahan((current) => !current)
                            }
                            className="shrink-0 text-right text-[10px] font-semibold text-[var(--brand)] hover:underline"
                        >
                            {tampilkanTanpaPerubahan
                                ? "Sembunyikan simulasi tanpa perubahan"
                                : "Tampilkan simulasi tanpa perubahan"}
                        </button>
                    )}
                </div>

                {daftarTampil.length > 0 ? (
                    <div className="grid gap-3 md:grid-cols-2">
                        {daftarTampil.map((item) => {
                            const perubahan = item.daftar_perubahan || [];
                            const tanpaPerubahan = perubahan.length === 0;

                            return (
                                <article
                                    key={item.id}
                                    className="flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-semibold text-[var(--brand)]">
                                                {item.nama_skenario ||
                                                    "Simulasi Paket Umroh"}
                                            </p>
                                            <h2 className="mt-1 truncate text-sm font-bold text-slate-900">
                                                {item.nama_paket || "Paket Umroh"}
                                            </h2>
                                            <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                                {item.nama_perencanaan || "-"}
                                            </p>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1 text-right text-[9px] text-slate-400">
                                            <Clock3 size={11} />
                                            {formatWaktu(item.created_at)}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDays size={12} />
                                            {formatTanggal(
                                                item.tanggal_keberangkatan
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Users size={12} />
                                            {item.jumlah_jamaah || 0} jamaah
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Plane size={12} />
                                            {item.maskapai || "-"}
                                        </span>
                                    </div>

                                    <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-[10px] font-bold text-slate-700">
                                                Ringkasan Perubahan
                                            </p>
                                            {!tanpaPerubahan && (
                                                <span className="text-[9px] font-semibold text-slate-400">
                                                    {perubahan.length} perubahan
                                                </span>
                                            )}
                                        </div>
                                        {tanpaPerubahan ? (
                                            <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                                                {item.ringkasan_perubahan ||
                                                    "Tidak ada perubahan dari kondisi awal."}
                                            </p>
                                        ) : (
                                            <div className="mt-1.5 space-y-1.5">
                                                {perubahan.map((itemPerubahan, index) => (
                                                    <p
                                                        key={`${item.id}-${index}`}
                                                        className="text-[10px] leading-relaxed text-slate-600"
                                                    >
                                                        <span className="font-semibold text-slate-700">
                                                            {itemPerubahan.judul}:
                                                        </span>{" "}
                                                        {itemPerubahan.keterangan}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-3">
                                        <div className="mb-1.5 flex items-center gap-1.5">
                                            <Wallet
                                                size={13}
                                                className="text-[var(--brand)]"
                                            />
                                            <p className="text-[10px] font-bold text-slate-700">
                                                Harga Jual Simulasi · per jamaah
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                ["Quad", item.harga_jual?.quad],
                                                ["Triple", item.harga_jual?.triple],
                                                ["Double", item.harga_jual?.double],
                                            ].map(([label, harga]) => (
                                                <div
                                                    key={label}
                                                    className="min-w-0 rounded-md border border-slate-100 bg-white px-2 py-2"
                                                >
                                                    <p className="text-[9px] text-slate-500">
                                                        {label}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-[10px] font-bold text-[var(--brand)]">
                                                        {formatRupiah(harga)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                                        {isAdmin && (
                                            <button
                                                type="button"
                                                onClick={() => hapusRiwayat(item)}
                                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-50"
                                            >
                                                <Trash2 size={13} />
                                                Hapus
                                            </button>
                                        )}
                                        <Link
                                            href={`/paket/riwayat-simulasi/${item.id}/brosur`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                        >
                                            <FileText size={13} />
                                            Lihat Brosur
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-lg border border-slate-200 bg-white px-5 py-14 text-center">
                        <span className="mx-auto flex items-center justify-center text-slate-300">
                            <ClipboardList size={23} />
                        </span>
                        <h2 className="mt-3 text-sm font-bold text-slate-900">
                            {daftarRiwayat.length > 0
                                ? "Tidak ada skenario yang ditampilkan"
                                : "Belum Ada Riwayat Simulasi"}
                        </h2>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                            {daftarRiwayat.length > 0
                                ? "Aktifkan tampilan simulasi tanpa perubahan untuk melihat seluruh riwayat."
                                : "Hasil yang sudah disimpan dari simulasi akan muncul di halaman ini."}
                        </p>
                        {isAdmin && (
                            <Link
                                href="/paket/simulasi"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)]"
                            >
                                <History size={14} />
                                Mulai Simulasi
                            </Link>
                        )}
                    </div>
                )}
            </main>
        </AdminLayout>
    );
}
