
import React, { useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    Plus,
    Search,
    CalendarDays,
    Users,
    ArrowUpRight,
    ClipboardList,
    CheckCircle2,
    Clock3,
    Trash2,
    FileText,
    X,
} from "lucide-react";

export default function Index({ perencanaan = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";
    const isOwner = auth?.user?.role === "owner";

    // Tema berdasarkan role
    const tema = isOwner
        ? {
              header: "bg-[#064E3B]",
              headerText: "text-emerald-100",
              tombol: "bg-[#047857] hover:bg-[#065F46]",
              fokus: "focus:border-emerald-600 focus:ring-emerald-100",
              hoverCard: "hover:border-emerald-200",
              ikon: "text-emerald-600",
              reset: "text-emerald-700 hover:text-emerald-800",
          }
        : {
              header: "bg-[#10243A]",
              headerText: "text-slate-300",
              tombol: "bg-[#10243A] hover:bg-[#193954]",
              fokus: "focus:border-[#10243A] focus:ring-slate-200",
              hoverCard: "hover:border-slate-300",
              ikon: "text-slate-400",
              reset: "text-amber-700 hover:text-amber-800",
          };

    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("semua");

    const formatTanggal = (tanggal) => {
        if (!tanggal) return "-";

        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const getNama = (item) => {
        return item.nama_perencanaan || item.nama_paket || "Perencanaan Paket";
    };

    const getKode = (item) => {
        return (
            item.kode_perencanaan ||
            item.kode_paket ||
            item.kode ||
            `PKT-${String(item.id).padStart(3, "0")}`
        );
    };

    const getStatus = (item) => {
        return (
            item.status_perencanaan ||
            item.status_paket ||
            item.status ||
            "Proses"
        );
    };

    const normalisasiStatus = (status) => {
        const value = String(status || "").toLowerCase();

        if (
            value.includes("selesai") ||
            value.includes("disetujui") ||
            value.includes("terbit") ||
            value.includes("publish")
        ) {
            return "selesai";
        }

        return "proses";
    };

    const getBadge = (status) => {
        const selesai = normalisasiStatus(status) === "selesai";

        return selesai
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-amber-50 text-amber-700 border-amber-200";
    };

    const statistik = useMemo(() => {
        const total = perencanaan.length;

        const selesai = perencanaan.filter(
            (item) => normalisasiStatus(getStatus(item)) === "selesai"
        ).length;

        const proses = total - selesai;

        return { total, proses, selesai };
    }, [perencanaan]);

    const daftarPerencanaan = useMemo(() => {
        return perencanaan.filter((item) => {
            const nama = getNama(item).toLowerCase();
            const kode = getKode(item).toLowerCase();
            const keyword = search.toLowerCase();

            const cocokSearch =
                nama.includes(keyword) || kode.includes(keyword);

            const status = normalisasiStatus(getStatus(item));

            const cocokStatus =
                filterStatus === "semua" || status === filterStatus;

            return cocokSearch && cocokStatus;
        });
    }, [perencanaan, search, filterStatus]);

    const hapusPerencanaan = (id) => {
        if (confirm("Apakah Anda yakin ingin menghapus perencanaan ini?")) {
            router.delete(`/paket/${id}`);
        }
    };

    const kartuStatistik = [
        {
            label: "Total Perencanaan",
            value: statistik.total,
            icon: ClipboardList,
            warna: "bg-slate-100 text-slate-700",
        },
        {
            label: "Dalam Proses",
            value: statistik.proses,
            icon: Clock3,
            warna: "bg-amber-50 text-amber-700",
        },
        {
            label: "Selesai",
            value: statistik.selesai,
            icon: CheckCircle2,
            warna: "bg-emerald-50 text-emerald-700",
        },
    ];

    const konten = (
        <>
            <Head title="Perencanaan Paket" />

            <div className="space-y-3 pb-8">

                {/* HEADER */}
                <header
                    className={`flex flex-col gap-3 rounded-xl p-4 text-white sm:flex-row sm:items-center sm:justify-between ${tema.header}`}
                >
                    <div className="min-w-0">
                        <h1 className="text-lg font-bold sm:text-xl">
                            Perencanaan Paket
                        </h1>
                        <p className={`mt-1 text-xs ${tema.headerText}`}>
                            Kelola perencanaan dan alternatif paket umroh.
                        </p>
                    </div>

                    {isAdmin && (
                        <Link
                            href="/paket/tambah"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D5A447] px-3.5 py-2 text-xs font-bold text-[#10243A] transition hover:bg-[#e3b85e]"
                        >
                            <Plus size={15} />
                            Buat Perencanaan
                        </Link>
                    )}
                </header>

                {/* KPI */}
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {kartuStatistik.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm"
                            >
                                <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.warna}`}
                                >
                                    <Icon size={18} />
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-xs text-slate-500">
                                        {item.label}
                                    </p>
                                    <p className="mt-0.5 text-xl font-bold leading-tight text-slate-800">
                                        {item.value}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* DAFTAR */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-base font-bold text-slate-800">
                                Daftar Perencanaan
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {daftarPerencanaan.length} perencanaan ditemukan
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">

                            {/* SEARCH */}
                            <div className="relative">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau kode..."
                                    className={`w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:ring-2 sm:w-56 ${tema.fokus}`}
                                />
                            </div>

                            {/* FILTER */}
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className={`rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:ring-2 ${tema.fokus}`}
                            >
                                <option value="semua">Semua Status</option>
                                <option value="proses">Dalam Proses</option>
                                <option value="selesai">Selesai</option>
                            </select>
                        </div>
                    </div>

                    {/* GRID CARD */}
                    {daftarPerencanaan.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {daftarPerencanaan.map((item) => {
                                const status = getStatus(item);

                                const tanggal =
                                    item.tanggal_keberangkatan ||
                                    item.penerbangan?.tanggal_keberangkatan;

                                return (
                                    <div
                                        key={item.id}
                                        className={`group flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-3.5 transition duration-200 hover:shadow-md ${tema.hoverCard}`}
                                    >
                                        {/* NAMA DAN STATUS */}
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-semibold tracking-wide text-slate-400">
                                                    {getKode(item)}
                                                </p>

                                                <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-800">
                                                    {getNama(item)}
                                                </h3>
                                            </div>

                                            <span
                                                className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${getBadge(status)}`}
                                            >
                                                {status}
                                            </span>
                                        </div>

                                        {/* INFORMASI */}
                                        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                                <CalendarDays
                                                    size={14}
                                                    className={`shrink-0 ${tema.ikon}`}
                                                />
                                                <span>
                                                    Keberangkatan:{" "}
                                                    <span className="font-medium text-slate-700">
                                                        {formatTanggal(tanggal)}
                                                    </span>
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                                <Users
                                                    size={14}
                                                    className={`shrink-0 ${tema.ikon}`}
                                                />
                                                <span>
                                                    <span className="font-medium text-slate-700">
                                                        {item.jumlah_jamaah ?? 0}
                                                    </span>{" "}
                                                    Jamaah
                                                </span>
                                            </div>
                                        </div>

                                        {/* AKSI */}
                                        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                                            <Link
                                                href={`/paket/${item.id}`}
                                                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white transition ${tema.tombol}`}
                                            >
                                                Lihat Detail
                                                <ArrowUpRight size={14} />
                                            </Link>

                                            {isAdmin && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        hapusPerencanaan(item.id)
                                                    }
                                                    title="Hapus perencanaan"
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                {search || filterStatus !== "semua" ? (
                                    <Search size={22} />
                                ) : (
                                    <FileText size={22} />
                                )}
                            </div>

                            <h3 className="mt-3 text-sm font-semibold text-slate-700">
                                {search || filterStatus !== "semua"
                                    ? "Perencanaan tidak ditemukan"
                                    : "Belum ada perencanaan"}
                            </h3>

                            <p className="mt-1 max-w-xs text-xs text-slate-500">
                                {search || filterStatus !== "semua"
                                    ? "Coba ubah kata pencarian atau filter status."
                                    : "Mulai buat perencanaan paket umroh untuk menyusun alternatif biaya."}
                            </p>

                            {search || filterStatus !== "semua" ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setFilterStatus("semua");
                                    }}
                                    className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${tema.reset}`}
                                >
                                    <X size={14} />
                                    Reset pencarian
                                </button>
                            ) : isAdmin ? (
                                <Link
                                    href="/paket/tambah"
                                    className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white transition ${tema.tombol}`}
                                >
                                    <Plus size={14} />
                                    Buat Perencanaan
                                </Link>
                            ) : null}
                        </div>
                    )}
                </div>
            </div>
        </>
    );

    return konten;
}

// Layout otomatis berdasarkan role
Index.layout = (page) => (
    <AdminLayout title="Perencanaan Paket">{page}</AdminLayout>
);

