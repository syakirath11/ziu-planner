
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
    CheckCircle2,
    Filter,
    ChevronRight,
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

    const totalPengajuan = daftarPerencanaan.reduce(
        (total, item) => total + (item.alternatif?.length || 0),
        0
    );

    const daftarAlternatif = daftarPerencanaan.flatMap((item) =>
        (item.alternatif || []).map((alternatif) => ({
            ...alternatif,
            perencanaan: item,
        }))
    );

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

    /* =================================================
       RENDER
    ================================================= */

    return (
        <AdminLayout>
            <Head title="Evaluasi & Persetujuan" />

            <div className="mx-auto max-w-7xl space-y-6">

                {/* HEADER */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-600">
                            <ClipboardCheck size={15} />
                            <span>Evaluasi dan Keputusan</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                            Evaluasi & Persetujuan
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Tinjau alternatif paket yang diajukan Admin
                            sebelum disetujui untuk dipublikasikan.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                            <ClipboardCheck size={19} />
                        </div>

                        <div>
                            <p className="text-[11px] font-medium text-violet-600">
                                Menunggu evaluasi
                            </p>
                            <p className="text-lg font-bold leading-tight text-violet-800">
                                {totalPengajuan} alternatif
                            </p>
                        </div>
                    </div>
                </div>

                {/* RINGKASAN */}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Alternatif Hemat
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-800">
                                    {jumlahHemat}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <Package size={20} />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Pengajuan kategori Hemat
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Alternatif Nyaman
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-800">
                                    {jumlahNyaman}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Package size={20} />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Pengajuan kategori Nyaman
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-slate-500">
                                    Alternatif Premium
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-800">
                                    {jumlahPremium}
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <Package size={20} />
                            </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                            Pengajuan kategori Premium
                        </p>
                    </div>
                </div>

                {/* DAFTAR PENGAJUAN */}

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    {/* TOOLBAR */}

                    <div className="border-b border-slate-100 p-4 sm:p-5">
                        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                            <div>
                                <h2 className="text-sm font-bold text-slate-800">
                                    Daftar Pengajuan Paket
                                </h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Pilih perencanaan untuk melihat rincian
                                    dan memberikan keputusan.
                                </p>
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
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari perencanaan..."
                                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 sm:w-56"
                                    />
                                </div>

                                <div className="relative">
                                    <Filter
                                        size={15}
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <select
                                        value={filterAlternatif}
                                        onChange={(e) =>
                                            setFilterAlternatif(e.target.value)
                                        }
                                        className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-xs text-slate-600 outline-none focus:border-violet-400 sm:w-40"
                                    >
                                        <option value="semua">
                                            Semua alternatif
                                        </option>
                                        <option value="hemat">Hemat</option>
                                        <option value="nyaman">Nyaman</option>
                                        <option value="premium">Premium</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* LIST */}

                    <div className="divide-y divide-slate-100">
                        {hasilFilter.length > 0 ? (
                            hasilFilter.map((item) => (
                                <div
                                    key={item.id}
                                    className="p-4 transition hover:bg-slate-50/60 sm:p-5"
                                >
                                    <div className="flex flex-col gap-4">

                                        {/* INFORMASI PERENCANAAN */}

                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                            <div className="min-w-0">
                                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                                                        PERENCANAAN #{item.id}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">
                                                        <Clock3 size={11} />
                                                        Menunggu evaluasi
                                                    </span>
                                                </div>

                                                <h3 className="text-base font-bold text-slate-800">
                                                    {ambilNamaPerencanaan(item)}
                                                </h3>

                                                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                                                    <span className="flex items-center gap-1.5">
                                                        <Plane
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        {ambilNamaPenerbangan(item)}
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <CalendarDays
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        {formatTanggal(
                                                            ambilTanggalKeberangkatan(item)
                                                        )}
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <Users
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        {item.jumlah_jamaah ||
                                                            item.jumlah_peserta ||
                                                            item.penerbangan?.jumlah_seat ||
                                                            "-"}{" "}
                                                        Jamaah
                                                    </span>
                                                </div>
                                            </div>

                                            <Link
                                                href={`/persetujuan-alternatif/${item.id}`}
                                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#17263D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-700"
                                            >
                                                Evaluasi Paket
                                                <ArrowRight size={15} />
                                            </Link>
                                        </div>

                                        {/* ALTERNATIF */}

                                        <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-3">
                                            {item.alternatif.map((alt) => (
                                                <div
                                                    key={alt.id}
                                                    className="rounded-lg border border-slate-200 bg-white p-3"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-xs font-bold text-slate-700">
                                                            {alt.nama_alternatif ||
                                                                "Alternatif Paket"}
                                                        </p>

                                                        <span className="rounded-md bg-amber-50 px-2 py-1 text-[9px] font-semibold text-amber-700">
                                                            Diajukan
                                                        </span>
                                                    </div>

                                                    <p className="mt-2 text-[10px] text-slate-400">
                                                        Harga jual
                                                    </p>

                                                    <p className="mt-0.5 text-sm font-bold text-slate-800">
                                                        {formatRupiah(
                                                            alt.harga_jual_quad ||
                                                            alt.harga_jual ||
                                                            alt.harga_jual_double
                                                        )}
                                                    </p>

                                                    <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
                                                        <span className="text-[10px] text-slate-400">
                                                            Diajukan
                                                        </span>
                                                        <span className="text-[10px] font-medium text-slate-500">
                                                            {formatTanggal(
                                                                alt.diajukan_at
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="px-5 py-16 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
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
                            <p className="text-[11px] text-slate-400">
                                Menampilkan {hasilFilter.length} perencanaan
                                dengan {hasilFilter.reduce(
                                    (total, item) =>
                                        total + item.alternatif.length,
                                    0
                                )}{" "}
                                alternatif diajukan
                            </p>

                            <span className="flex items-center gap-1 text-[10px] font-medium text-violet-600">
                                <CheckCircle2 size={12} />
                                Keputusan dilakukan per alternatif
                            </span>
                        </div>
                    )}
                </div>

                {/* INFORMASI ALUR */}

                <div className="flex gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">
                        <ClipboardCheck size={18} />
                    </div>

                    <div>
                        <p className="text-xs font-bold text-violet-900">
                            Informasi Evaluasi
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-violet-700">
                            Setiap alternatif dapat memiliki keputusan
                            berbeda. Pemilik dapat menyetujui, meminta revisi,
                            atau menolak alternatif berdasarkan hasil
                            pemeriksaan biaya dan fasilitas paket.
                        </p>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
