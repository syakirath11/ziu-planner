import React from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    Activity,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Hotel,
    Plane,
    Search,
    SlidersHorizontal,
    Users,
    Wallet,
    Sparkles,
} from "lucide-react";

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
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
    const [search, setSearch] = React.useState("");

    const keyword = search.trim().toLowerCase();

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
            <Head title="What-If Analysis" />

            <div>
                <div className="mx-auto max-w-7xl space-y-3 pb-8">
                    {/* HEADER */}
                    <header className="flex flex-col gap-3 rounded-xl bg-[#10243A] p-4 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-lg font-bold sm:text-xl">
                            What-If Analysis
                        </h1>
                        <p className="mt-1 text-xs text-slate-300">
                            Uji perubahan biaya pada alternatif yang telah disetujui Owner dan lihat dampaknya pada biaya dan harga jual.
                        </p>
                    </div>
                </header>

                
                    {/* RINGKASAN */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Perencanaan Siap Simulasi
                                    </p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                        {perencanaan.length}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                                    <ClipboardList size={22} />
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-400">
                                Perencanaan yang memiliki alternatif disetujui
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        Alternatif Siap Simulasi
                                    </p>
                                    <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-700">
                                        {totalAlternatif}
                                    </p>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <CheckCircle2 size={22} />
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-400">
                                Alternatif yang telah disetujui Owner
                            </p>
                        </div>
                    </div>

                    {/* DAFTAR DAN PENCARIAN */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Daftar Perencanaan Paket
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Pilih alternatif yang ingin diuji melalui
                                    simulasi biaya.
                                </p>
                            </div>

                            <div className="relative w-full md:max-w-sm">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari paket, maskapai, atau alternatif..."
                                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
                                />
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {daftarPerencanaan.length > 0 ? (
                                daftarPerencanaan.map((item) => {
                                    const alternatif = item.alternatif || [];

                                    return (
                                        <div key={item.id} className="p-5">
                                            {/* INFORMASI PAKET */}
                                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                                <div className="min-w-0">
                                                    <div className="mb-2 flex flex-wrap items-center gap-2">
                                                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                                                            {item.kode_perencanaan ||
                                                                `Paket #${item.id}`}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                                                            <CheckCircle2 size={12} />
                                                            Siap disimulasikan
                                                        </span>
                                                    </div>

                                                    <h3 className="text-lg font-bold text-slate-900">
                                                        {item.nama_perencanaan ||
                                                            `Perencanaan #${item.id}`}
                                                    </h3>

                                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                                                        <span className="inline-flex items-center gap-2">
                                                            <Plane size={15} className="text-slate-400" />
                                                            {item.maskapai || "Maskapai belum tersedia"}
                                                        </span>

                                                        <span className="inline-flex items-center gap-2">
                                                            <CalendarDays size={15} className="text-slate-400" />
                                                            {formatTanggal(item.tanggal_keberangkatan)}
                                                        </span>

                                                        <span className="inline-flex items-center gap-2">
                                                            <Users size={15} className="text-slate-400" />
                                                            {item.jumlah_jamaah || "-"} Jamaah
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex w-fit items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-amber-600 shadow-sm">
                                                        <SlidersHorizontal size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-slate-500">
                                                            Alternatif tersedia
                                                        </p>
                                                        <p className="text-sm font-bold text-slate-800">
                                                            {alternatif.length} alternatif
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* ALTERNATIF */}
                                            <div className="mt-5">
                                                <div className="mb-3 flex items-center gap-2">
                                                    <div className="h-4 w-1 rounded-full bg-amber-500" />
                                                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                                        Pilih alternatif
                                                    </p>
                                                </div>

                                                <div className="grid gap-3 lg:grid-cols-2">
                                                    {alternatif.map((alt) => (
                                                        <div
                                                            key={alt.id}
                                                            className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-amber-300 hover:shadow-sm"
                                                        >
                                                            <div className="flex flex-col gap-4">
                                                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                                                    <div className="min-w-0">
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            <h4 className="font-bold text-slate-800">
                                                                                {alt.nama_alternatif ||
                                                                                    `Alternatif #${alt.id}`}
                                                                            </h4>
                                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                                                                                <CheckCircle2 size={11} />
                                                                                Disetujui
                                                                            </span>
                                                                        </div>

                                                                        {alt.deskripsi && (
                                                                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                                                                                {alt.deskripsi}
                                                                            </p>
                                                                        )}

                                                                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                                                                            <span className="inline-flex items-center gap-1.5">
                                                                                <Hotel size={13} />
                                                                                {alt.jumlah_hotel || 0} Hotel
                                                                            </span>
                                                                            <span className="inline-flex items-center gap-1.5">
                                                                                <Wallet size={13} />
                                                                                {alt.jumlah_komponen || 0} Komponen
                                                                            </span>
                                                                        </div>
                                                                    </div>

                                                                    <Link
                                                                        href={`/paket/${item.id}/alternatif/${alt.id}/simulasi`}
                                                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#10243A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600"
                                                                    >
                                                                        Mulai Simulasi
                                                                        <ArrowRight
                                                                            size={16}
                                                                            className="transition group-hover:translate-x-0.5"
                                                                        />
                                                                    </Link>
                                                                </div>

                                                                {/* HARGA JUAL AWAL */}
                                                                {alt.harga_jual && (
                                                                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                                                                        {tipeHarga.map((t) => (
                                                                            <div
                                                                                key={t.key}
                                                                                className="rounded-lg bg-slate-50 px-3 py-2"
                                                                            >
                                                                                <p className="text-[11px] font-medium text-slate-500">
                                                                                    {t.label}
                                                                                </p>
                                                                                <p className="mt-0.5 text-sm font-bold text-slate-800">
                                                                                    {formatRupiah(alt.harga_jual[t.key])}
                                                                                </p>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="px-5 py-16 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                        {search ? <Search size={25} /> : <ClipboardList size={25} />}
                                    </div>

                                    <h3 className="mt-4 font-bold text-slate-800">
                                        {search
                                            ? "Data tidak ditemukan"
                                            : "Belum Ada Alternatif Siap Simulasi"}
                                    </h3>

                                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                        {search
                                            ? "Coba gunakan kata kunci lain untuk mencari perencanaan atau alternatif."
                                            : "Alternatif paket akan ditampilkan di sini setelah mendapatkan persetujuan Owner."}
                                    </p>

                                    {search && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            className="mt-4 text-sm font-semibold text-amber-700 hover:text-amber-800"
                                        >
                                            Hapus pencarian
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* INFORMASI */}
                    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                        <Sparkles size={18} className="mt-0.5 shrink-0 text-amber-600" />
                        <div>
                            <p className="text-sm font-semibold text-amber-900">
                                Tentang What-If Analysis
                            </p>
                            <p className="mt-1 text-xs leading-5 text-amber-800">
                                Simulasi digunakan untuk menguji perubahan
                                harga tiket, kurs SAR, harga hotel, dan
                                komponen biaya. Hasilnya tidak mengubah data
                                alternatif yang telah disetujui.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}