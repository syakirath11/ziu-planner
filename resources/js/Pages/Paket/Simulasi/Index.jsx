
import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Hotel,
    Plane,
    Search,
    Users,
    Wallet,
    SlidersHorizontal,
} from "lucide-react";

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const dateOnly = String(tanggal).split("T")[0];
    const [year, month, day] = dateOnly.split("-").map(Number);

    const date =
        year && month && day
            ? new Date(year, month - 1, day)
            : new Date(tanggal);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka || 0));

const tipeHarga = [
    { key: "quad", label: "Quad" },
    { key: "triple", label: "Triple" },
    { key: "double", label: "Double" },
];

export default function Index({ perencanaan = [] }) {
    const { auth } = usePage().props;

    const [search, setSearch] = React.useState("");
    const keyword = search.trim().toLowerCase();

    // Tema Owner mengikuti Dashboard Owner
    const tema = {
        header:
            "bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-800",

        primary: "text-emerald-800",
        primaryBg: "bg-emerald-800",
        primaryHover: "hover:bg-emerald-900",

        iconBg: "bg-emerald-50",
        iconText: "text-emerald-700",

        badgeBg: "bg-emerald-50",
        badgeText: "text-emerald-800",

        borderHover: "hover:border-emerald-200",

        accent: "bg-[#D5A447]",
        gold: "bg-[#D5A447]",
        goldHover: "hover:bg-[#E3B85E]",

        focus:
            "focus:border-emerald-700 focus:ring-emerald-700/10",
    };

    const daftarPerencanaan = perencanaan.filter((item) => {
        if (!keyword) return true;

        const nama = (item.nama_perencanaan || "").toLowerCase();
        const kode = (item.kode_perencanaan || "").toLowerCase();
        const maskapai = (item.maskapai || "").toLowerCase();

        const alternatifCocok = (item.alternatif || []).some((alt) =>
            (alt.nama_alternatif || "").toLowerCase().includes(keyword)
        );

        return (
            nama.includes(keyword) ||
            kode.includes(keyword) ||
            maskapai.includes(keyword) ||
            alternatifCocok
        );
    });

    const totalAlternatif = perencanaan.reduce(
        (total, item) => total + (item.alternatif?.length || 0),
        0
    );

    return (
        <AdminLayout>
            <Head title="Simulasi Paket" />

            <div className="mx-auto max-w-7xl space-y-3 pb-5">

                {/* HEADER */}
                <header
                    className={`rounded-xl ${tema.header} px-5 py-3.5 text-white shadow-sm`}
                >
                    <div className="flex items-center gap-3">
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 sm:flex">
                            <ClipboardList size={21} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold sm:text-xl">
                                Simulasi Paket Umroh
                            </h1>
                            <p className="mt-0.5 text-xs text-white/75">
                                Perhitungan biaya dari alternatif paket yang telah disetujui Owner.
                            </p>
                        </div>
                    </div>
                </header>

                {/* RINGKASAN */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Perencanaan Tersedia
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {perencanaan.length}
                            </p>
                        </div>

                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tema.iconBg} ${tema.iconText}`}>
                            <ClipboardList size={20} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Alternatif Tersedia
                            </p>
                            <p className={`mt-1 text-2xl font-bold ${tema.primary}`}>
                                {totalAlternatif}
                            </p>
                        </div>

                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tema.iconBg} ${tema.iconText}`}>
                            <CheckCircle2 size={20} />
                        </div>
                    </div>
                </div>

                {/* DAFTAR PERENCANAAN */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    {/* JUDUL DAN PENCARIAN */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Daftar Perencanaan Paket
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Pilih alternatif untuk melihat hasil simulasi biaya.
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari paket atau alternatif..."
                                className={`w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:bg-white focus:ring-2 ${tema.focus}`}
                            />
                        </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {daftarPerencanaan.length > 0 ? (
                            daftarPerencanaan.map((item) => {
                                const alternatif = item.alternatif || [];

                                return (
                                    <div key={item.id} className="p-4">

                                        {/* INFORMASI PERENCANAAN */}
                                        <div className="grid gap-3 lg:grid-cols-[1fr_270px]">

                                            {/* KOLOM KIRI */}
                                            <div className="flex min-w-0 flex-col justify-center rounded-lg border border-slate-200 px-4 py-3">
                                                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                                                    <span className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${tema.badgeBg} ${tema.badgeText}`}>
                                                        {item.kode_perencanaan || `Paket #${item.id}`}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                                                        <CheckCircle2 size={11} />
                                                        Disetujui Owner
                                                    </span>
                                                </div>

                                                <h3 className="text-base font-bold text-slate-900">
                                                    {item.nama_perencanaan || `Perencanaan #${item.id}`}
                                                </h3>

                                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                                    Perencanaan paket umroh dengan alternatif yang telah melalui proses persetujuan Owner.
                                                </p>

                                                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Plane size={14} className={tema.iconText} />
                                                        {item.maskapai || "Maskapai belum tersedia"}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <CalendarDays size={14} className={tema.iconText} />
                                                        {formatTanggal(item.tanggal_keberangkatan)}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users size={14} className={tema.iconText} />
                                                        {item.jumlah_jamaah || "-"} Jamaah
                                                    </span>
                                                </div>
                                            </div>

                                            {/* KOLOM KANAN */}
                                            <div className={`flex flex-col justify-between rounded-lg ${tema.iconBg} p-3`}>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white ${tema.iconText}`}>
                                                            <SlidersHorizontal size={16} />
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] text-slate-500">
                                                                Ringkasan Perencanaan
                                                            </p>
                                                            <p className={`text-xs font-bold ${tema.primary}`}>
                                                                Informasi Paket
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-3 space-y-2">
                                                        <div className="flex items-center justify-between border-b border-black/5 pb-2">
                                                            <span className="text-xs text-slate-500">
                                                                Maskapai
                                                            </span>
                                                            <span className="max-w-[135px] truncate text-right text-xs font-semibold text-slate-800">
                                                                {item.maskapai || "-"}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center justify-between border-b border-black/5 pb-2">
                                                            <span className="text-xs text-slate-500">
                                                                Jumlah Jamaah
                                                            </span>
                                                            <span className="text-xs font-semibold text-slate-800">
                                                                {item.jumlah_jamaah || "-"} Orang
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-slate-500">
                                                                Alternatif
                                                            </span>
                                                            <span className="text-xs font-bold text-slate-800">
                                                                {alternatif.length} Alternatif
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-3 rounded-md bg-white/70 px-3 py-2">
                                                    <p className="text-[10px] text-slate-500">
                                                        Tanggal Keberangkatan
                                                    </p>
                                                    <p className={`mt-0.5 text-xs font-bold ${tema.primary}`}>
                                                        {formatTanggal(item.tanggal_keberangkatan)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* ALTERNATIF PAKET */}
                                        <div className="mt-4">
                                            <div className="mb-2 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className={`h-3.5 w-1 rounded-full ${tema.accent}`} />
                                                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                                        Alternatif Paket
                                                    </p>
                                                </div>

                                                <span className="text-[10px] font-medium text-slate-400">
                                                    {alternatif.length} alternatif tersedia
                                                </span>
                                            </div>

                                            {alternatif.length > 0 ? (
                                                <div className="grid gap-3 lg:grid-cols-2">
                                                    {alternatif.map((alt) => (
                                                        <div
                                                            key={alt.id}
                                                            className={`rounded-lg border border-slate-200 p-3 transition ${tema.borderHover} hover:shadow-sm`}
                                                        >
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        <h4 className="text-sm font-bold text-slate-800">
                                                                            {alt.nama_alternatif || `Alternatif #${alt.id}`}
                                                                        </h4>

                                                                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                                                                            Disetujui
                                                                        </span>
                                                                    </div>

                                                                    {alt.deskripsi && (
                                                                        <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500">
                                                                            {alt.deskripsi}
                                                                        </p>
                                                                    )}
                                                                </div>

                                                                <Link
                                                                    href={`/paket/${item.id}/alternatif/${alt.id}/simulasi`}
                                                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg ${tema.gold} px-3 py-2 text-[11px] font-bold text-emerald-950 transition ${tema.goldHover}`}
                                                                >
                                                                    Lihat Simulasi
                                                                    <ArrowRight size={13} />
                                                                </Link>
                                                            </div>

                                                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                                                                <span className="inline-flex items-center gap-1">
                                                                    <Hotel size={12} />
                                                                    {alt.jumlah_hotel || 0} Hotel
                                                                </span>

                                                                <span className="inline-flex items-center gap-1">
                                                                    <Wallet size={12} />
                                                                    {alt.jumlah_komponen || 0} Komponen
                                                                </span>
                                                            </div>

                                                            {alt.harga_jual && (
                                                                <div className="mt-2 grid grid-cols-3 gap-2">
                                                                    {tipeHarga.map((t) => (
                                                                        <div
                                                                            key={t.key}
                                                                            className="rounded-md bg-slate-50 px-2 py-1.5"
                                                                        >
                                                                            <p className="text-[10px] font-medium text-slate-500">
                                                                                {t.label}
                                                                            </p>
                                                                            <p className="mt-0.5 break-words text-xs font-bold text-slate-800">
                                                                                {formatRupiah(alt.harga_jual[t.key])}
                                                                            </p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-5 text-center">
                                                    <p className="text-xs font-medium text-slate-600">
                                                        Belum ada alternatif tersedia
                                                    </p>
                                                    <p className="mt-1 text-[11px] text-slate-400">
                                                        Alternatif yang disetujui Owner akan ditampilkan di sini.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="px-4 py-10 text-center">
                                <div className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl ${tema.iconBg} ${tema.iconText}`}>
                                    {search ? <Search size={21} /> : <ClipboardList size={21} />}
                                </div>

                                <h3 className="mt-3 text-sm font-bold text-slate-800">
                                    {search
                                        ? "Data tidak ditemukan"
                                        : "Belum Ada Perencanaan Tersedia"}
                                </h3>

                                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
                                    {search
                                        ? "Coba gunakan kata kunci lain untuk mencari perencanaan atau alternatif."
                                        : "Perencanaan paket akan ditampilkan di sini setelah alternatif mendapatkan persetujuan Owner."}
                                </p>

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        className={`mt-3 text-xs font-semibold ${tema.primary} hover:underline`}
                                    >
                                        Hapus pencarian
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
