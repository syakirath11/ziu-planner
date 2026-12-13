
import React, { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    ClipboardCheck,
    Search,
    ArrowRight,
    CalendarDays,
    Plane,
    Users,
    Package,
    Clock3,
    FileSearch,
    Filter,
    CheckCircle2,
    Layers3,
} from "lucide-react";

/* =====================================================
   HELPER
===================================================== */

const formatRupiah = (value) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};

const formatTanggal = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const ambilNamaPerencanaan = (item) => {
    return (
        item.nama_perencanaan ||
        item.nama_paket ||
        item.nama ||
        `Perencanaan Paket #${item.id}`
    );
};

const ambilNamaPenerbangan = (item) => {
    const penerbangan = item.penerbangan;

    if (!penerbangan) return "Belum tersedia";

    return (
        penerbangan.nama_maskapai ||
        penerbangan.kode_penawaran ||
        "Penawaran penerbangan"
    );
};

const ambilTanggalKeberangkatan = (item) => {
    const penerbangan = item.penerbangan;

    return (
        penerbangan?.tanggal_keberangkatan ||
        penerbangan?.tanggal_berangkat ||
        penerbangan?.tanggal_pergi ||
        penerbangan?.tanggal_mulai ||
        null
    );
};

/* =====================================================
   HALAMAN INDEX
===================================================== */

export default function Index({ perencanaan = [] }) {
    const [search, setSearch] = useState("");
    const [filterAlternatif, setFilterAlternatif] = useState("semua");

    const daftarPerencanaan = Array.isArray(perencanaan)
        ? perencanaan
        : [];

    const daftarAlternatif = daftarPerencanaan.flatMap((item) =>
        (item.alternatif || []).map((alternatif) => ({
            ...alternatif,
            perencanaan: item,
        }))
    );

    const totalPengajuan = daftarAlternatif.length;

    const jumlahHemat = daftarAlternatif.filter(
        (item) => item.nama_alternatif?.toLowerCase() === "hemat"
    ).length;

    const jumlahNyaman = daftarAlternatif.filter(
        (item) => item.nama_alternatif?.toLowerCase() === "nyaman"
    ).length;

    const jumlahPremium = daftarAlternatif.filter(
        (item) => item.nama_alternatif?.toLowerCase() === "premium"
    ).length;

    const hasilFilter = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return daftarPerencanaan
            .map((item) => {
                const alternatif = (item.alternatif || []).filter(
                    (alt) => {
                        if (filterAlternatif === "semua") return true;

                        return (
                            alt.nama_alternatif?.toLowerCase() ===
                            filterAlternatif
                        );
                    }
                );

                return {
                    ...item,
                    alternatif,
                };
            })
            .filter((item) => {
                if (item.alternatif.length === 0) return false;

                const nama = ambilNamaPerencanaan(item).toLowerCase();
                const maskapai = ambilNamaPenerbangan(item).toLowerCase();

                const namaAlternatif = item.alternatif
                    .map((alt) => alt.nama_alternatif || "")
                    .join(" ")
                    .toLowerCase();

                return (
                    !keyword ||
                    nama.includes(keyword) ||
                    maskapai.includes(keyword) ||
                    namaAlternatif.includes(keyword)
                );
            });
    }, [daftarPerencanaan, search, filterAlternatif]);

    const totalAlternatifTampil = hasilFilter.reduce(
        (total, item) => total + item.alternatif.length,
        0
    );

    return (
        <AdminLayout>
            <Head title="Evaluasi & Persetujuan" />

            <div className="mx-auto max-w-7xl space-y-6">

                {/* HEADER OWNER */}

                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-800 p-5 shadow-md sm:p-7">
                    <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-[25px] border-white/5" />
                    <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />

                    <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="max-w-2xl">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-100">
                                <ClipboardCheck size={14} />
                                PANEL OWNER
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Evaluasi & Persetujuan
                            </h1>

                            <p className="mt-2 max-w-xl text-xs leading-relaxed text-emerald-100 sm:text-sm">
                                Tinjau pengajuan alternatif paket umroh,
                                periksa rincian penawaran, dan tentukan
                                keputusan sebelum paket dipublikasikan.
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D5A447] text-emerald-950">
                                <Clock3 size={22} />
                            </div>

                            <div>
                                <p className="text-[11px] font-medium text-emerald-100">
                                    Total pengajuan
                                </p>
                                <p className="text-2xl font-bold leading-tight text-white">
                                    {totalPengajuan}
                                    <span className="ml-1.5 text-xs font-medium text-emerald-100">
                                        Alternatif
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RINGKASAN */}

                <div>
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">
                                Ringkasan Pengajuan
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Jumlah alternatif berdasarkan kategori paket.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {[
                            {
                                nama: "Alternatif Hemat",
                                jumlah: jumlahHemat,
                                deskripsi: "Kategori paket hemat",
                                warna: "bg-emerald-50 text-emerald-700",
                            },
                            {
                                nama: "Alternatif Nyaman",
                                jumlah: jumlahNyaman,
                                deskripsi: "Kategori paket nyaman",
                                warna: "bg-emerald-50 text-emerald-700",
                            },
                            {
                                nama: "Alternatif Premium",
                                jumlah: jumlahPremium,
                                deskripsi: "Kategori paket premium",
                                warna: "bg-amber-50 text-amber-700",
                            },
                        ].map((item) => (
                            <div
                                key={item.nama}
                                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-slate-500">
                                            {item.nama}
                                        </p>
                                        <p className="mt-2 text-2xl font-bold text-slate-800">
                                            {item.jumlah}
                                        </p>
                                        <p className="mt-1 text-[11px] text-slate-400">
                                            {item.deskripsi}
                                        </p>
                                    </div>

                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.warna}`}>
                                        <Package size={21} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* DAFTAR PENGAJUAN */}

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* TOOLBAR */}

                    <div className="border-b border-slate-100 p-4 sm:p-5">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div>
                                <div className="flex items-center gap-2">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                                        <Layers3 size={18} />
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-bold text-slate-800">
                                            Daftar Pengajuan Paket
                                        </h2>
                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            Perencanaan dan alternatif yang diajukan Admin.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative">
                                    <Search
                                        size={16}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Cari nama paket atau maskapai..."
                                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:w-64"
                                    />
                                </div>

                                <div className="relative">
                                    <Filter
                                        size={15}
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <select
                                        value={filterAlternatif}
                                        onChange={(e) => setFilterAlternatif(e.target.value)}
                                        className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-xs text-slate-600 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:w-44"
                                    >
                                        <option value="semua">Semua alternatif</option>
                                        <option value="hemat">Hemat</option>
                                        <option value="nyaman">Nyaman</option>
                                        <option value="premium">Premium</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* LIST PERENCANAAN */}

                    <div className="divide-y divide-slate-100">
                        {hasilFilter.length > 0 ? (
                            hasilFilter.map((item) => (
                                <div
                                    key={item.id}
                                    className="p-4 transition hover:bg-slate-50/50 sm:p-5"
                                >
                                    <div className="space-y-4">

                                        {/* INFORMASI UTAMA */}

                                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                            <div className="min-w-0 flex-1">
                                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-bold tracking-wide text-emerald-800">
                                                        PERENCANAAN #{item.id}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                                                        <Clock3 size={11} />
                                                        Menunggu evaluasi
                                                    </span>
                                                </div>

                                                <h3 className="text-base font-bold text-slate-800 sm:text-lg">
                                                    {ambilNamaPerencanaan(item)}
                                                </h3>

                                                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-slate-500">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Plane size={14} className="text-emerald-700" />
                                                        {ambilNamaPenerbangan(item)}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <CalendarDays size={14} className="text-emerald-700" />
                                                        {formatTanggal(ambilTanggalKeberangkatan(item))}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users size={14} className="text-emerald-700" />
                                                        {item.jumlah_jamaah ||
                                                            item.jumlah_peserta ||
                                                            item.penerbangan?.jumlah_seat ||
                                                            "-"}{" "}
                                                        Jamaah
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                                                <div className="rounded-lg bg-slate-50 px-3 py-2 text-center sm:min-w-[100px]">
                                                    <p className="text-[10px] text-slate-400">
                                                        Jumlah alternatif
                                                    </p>
                                                    <p className="mt-0.5 text-sm font-bold text-slate-700">
                                                        {item.alternatif.length}{" "}
                                                        <span className="text-[10px] font-medium text-slate-400">
                                                            Paket
                                                        </span>
                                                    </p>
                                                </div>

                                                <Link
                                                    href={`/persetujuan-alternatif/${item.id}`}
                                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D5A447] px-4 py-2.5 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-[#E3B85E]"
                                                >
                                                    Evaluasi Paket
                                                    <ArrowRight size={15} />
                                                </Link>
                                            </div>
                                        </div>

                                        {/* ALTERNATIF */}

                                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                                    Alternatif Paket
                                                </p>
                                                <span className="text-[10px] text-slate-400">
                                                    {item.alternatif.length} alternatif
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                                {item.alternatif.map((alt) => (
                                                    <div
                                                        key={alt.id}
                                                        className="rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-emerald-200"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div>
                                                                <p className="text-sm font-bold capitalize text-slate-800">
                                                                    {alt.nama_alternatif || "Alternatif Paket"}
                                                                </p>
                                                                <p className="mt-1 text-[10px] text-slate-400">
                                                                    Harga jual paket
                                                                </p>
                                                            </div>

                                                            <span className="shrink-0 rounded-md bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-700">
                                                                Diajukan
                                                            </span>
                                                        </div>

                                                        <p className="mt-2 text-lg font-bold tracking-tight text-emerald-800">
                                                            {formatRupiah(
                                                                alt.harga_jual_quad ||
                                                                alt.harga_jual ||
                                                                alt.harga_jual_double
                                                            )}
                                                        </p>

                                                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                                                            <span className="text-[10px] text-slate-400">
                                                                Tanggal pengajuan
                                                            </span>
                                                            <span className="text-[10px] font-medium text-slate-500">
                                                                {formatTanggal(alt.diajukan_at)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-5 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <FileSearch size={25} />
                                </div>

                                <h3 className="mt-4 text-sm font-bold text-slate-700">
                                    Tidak ada pengajuan ditemukan
                                </h3>

                                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                                    {search || filterAlternatif !== "semua"
                                        ? "Coba ubah kata kunci atau filter pencarian."
                                        : "Belum ada alternatif paket yang diajukan Admin untuk dievaluasi."}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* FOOTER */}

                    {hasilFilter.length > 0 && (
                        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                            <p className="text-[11px] text-slate-500">
                                Menampilkan{" "}
                                <span className="font-bold text-slate-700">
                                    {hasilFilter.length} perencanaan
                                </span>{" "}
                                dengan{" "}
                                <span className="font-bold text-slate-700">
                                    {totalAlternatifTampil} alternatif
                                </span>
                            </p>

                            <span className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-800">
                                <CheckCircle2 size={13} />
                                Keputusan dilakukan per alternatif
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
