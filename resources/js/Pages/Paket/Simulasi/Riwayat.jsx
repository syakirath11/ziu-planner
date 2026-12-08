
import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    ArrowLeft,
    History,
    FileText,
    CalendarDays,
    Users,
    Plane,
    Clock3,
    Package,
    Trash2,
    ClipboardList,
    Wallet,
} from "lucide-react";

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka || 0));

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const date = new Date(tanggal);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatWaktu = (tanggal) => {
    if (!tanggal) return "-";

    const date = new Date(tanggal);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export default function Index({ riwayat = [] }) {
    const daftarRiwayat = Array.isArray(riwayat) ? riwayat : [];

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

            <div className="space-y-5 pb-8">

                {/* HEADER */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <History size={21} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-[#10243A]">
                                Riwayat Simulasi
                            </h1>
                            <p className="text-xs text-slate-500">
                                {daftarRiwayat.length} riwayat tersimpan
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/paket/simulasi"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        <ArrowLeft size={16} />
                        Kembali
                    </Link>
                </div>

                {/* DAFTAR RIWAYAT */}
                {daftarRiwayat.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {daftarRiwayat.map((item) => {
                            const jumlahPerubahan =
                                item.daftar_perubahan?.length || 0;

                            return (
                                <article
                                    key={item.id}
                                    className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                                >
                             {/* IDENTITAS PAKET */}
<div className="mt-1">
    <p className="text-sm font-semibold text-amber-700">
        {item.judul_skenario || "Simulasi Paket Umroh"}
    </p>

    <h3 className="mt-1 text-lg font-bold leading-snug text-[#10243A]">
        {item.nama_paket || "Paket Umroh"}
    </h3>

    <p className="mt-1 text-xs text-slate-500">
        Perencanaan: {item.nama_perencanaan || "-"}
    </p>
</div>
                                    {/* INFORMASI */}
                                    <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">
                                        <div className="flex items-start gap-2">
                                            <CalendarDays
                                                size={16}
                                                className="mt-0.5 shrink-0 text-slate-400"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[11px] text-slate-400">
                                                    Keberangkatan
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-slate-700">
                                                    {formatTanggal(item.tanggal_keberangkatan)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2">
                                            <Users
                                                size={16}
                                                className="mt-0.5 shrink-0 text-slate-400"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Jumlah jamaah
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-slate-700">
                                                    {item.jumlah_jamaah || 0} orang
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2">
                                            <Plane
                                                size={16}
                                                className="mt-0.5 shrink-0 text-slate-400"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[11px] text-slate-400">
                                                    Maskapai
                                                </p>
                                                <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                                                    {item.maskapai || "-"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2">
                                            <Clock3
                                                size={16}
                                                className="mt-0.5 shrink-0 text-slate-400"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Waktu simulasi
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-slate-700">
                                                    {formatWaktu(item.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RINGKASAN PERUBAHAN */}
                                    {jumlahPerubahan > 0 && (
                                        <div className="mt-4 rounded-lg bg-amber-50/70 px-3 py-2.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs font-semibold text-amber-800">
                                                    Perubahan simulasi
                                                </p>
                                                <span className="text-[11px] font-semibold text-amber-700">
                                                    {jumlahPerubahan} perubahan
                                                </span>
                                            </div>

                                            <div className="mt-2 space-y-1.5">
                                                {item.daftar_perubahan.map(
                                                    (perubahan, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex items-start gap-2 text-xs"
                                                        >
                                                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                                                            <div className="min-w-0">
                                                                <p className="font-semibold text-slate-700">
                                                                    {perubahan.judul}
                                                                </p>
                                                                <p className="mt-0.5 text-slate-500">
                                                                    {perubahan.keterangan}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* HARGA */}
                                    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                                        <div className="mb-2 flex items-center gap-2">
                                            <Wallet
                                                size={15}
                                                className="text-amber-600"
                                            />
                                            <p className="text-xs font-bold text-slate-600">
                                                HARGA JUAL SIMULASI
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            {[
                                                ["Quad", item.harga_jual?.quad],
                                                ["Triple", item.harga_jual?.triple],
                                                ["Double", item.harga_jual?.double],
                                            ].map(([label, harga]) => (
                                                <div
                                                    key={label}
                                                    className="flex items-center justify-between gap-3"
                                                >
                                                    <span className="text-xs text-slate-500">
                                                        Kamar {label}
                                                    </span>
                                                    <span className="text-sm font-bold tabular-nums text-[#10243A]">
                                                        {formatRupiah(harga)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* AKSI */}
                                    <div className="mt-4 flex items-center gap-2">
                                        <Link
                                            href={`/paket/riwayat-simulasi/${item.id}/brosur`}
                                            target="_blank"
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#10243A] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#193956]"
                                        >
                                            <FileText size={15} />
                                            Lihat Brosur
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => hapusRiwayat(item)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                            title="Hapus riwayat"
                                        >
                                            <Trash2 size={15} />
                                            Hapus
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <ClipboardList size={27} />
                        </div>

                        <h3 className="mt-4 text-base font-bold text-[#10243A]">
                            Belum Ada Riwayat Simulasi
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                            Simulasi yang telah disimpan akan muncul di halaman ini.
                        </p>

                        <Link
                            href="/paket/simulasi"
                            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#10243A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#193956]"
                        >
                            <History size={16} />
                            Buka Simulasi
                        </Link>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
