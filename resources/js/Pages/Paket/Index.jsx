
import React, { useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    Plus,
    Search,
    ArrowUpRight,
    Trash2,
    FileText,
    X,
    History,
} from "lucide-react";

export default function Index({ perencanaan = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";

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
        const status = String(
            item.status_perencanaan || item.status_paket || item.status || ""
        ).toLowerCase();
        const alternatives = item.alternatif || [];
        const approved = alternatives.filter(
            (alternative) => alternative.status_persetujuan === "disetujui"
        ).length;
        const sudahDitinjau = alternatives.length > 0 &&
            alternatives.every((alternative) =>
                ["disetujui", "ditolak"].includes(
                    alternative.status_persetujuan
                )
            );

        if (
            status.includes("selesai") ||
            status.includes("disetujui") ||
            status.includes("terbit") ||
            status.includes("publish") ||
            sudahDitinjau
        ) {
            return "selesai";
        }

        if (
            status.includes("proses") ||
            status.includes("aktif") ||
            alternatives.some((alternative) =>
                ["diajukan", "ditolak", "perlu_revisi"].includes(
                    alternative.status_persetujuan
                )
            ) ||
            approved > 0
        ) {
            return "proses";
        }

        return "draft";
    };

    const badgeStatus = {
        draft: "bg-slate-100 text-slate-600",
        proses: "bg-amber-100 text-amber-800",
        selesai: "bg-emerald-100 text-emerald-800",
    };

    const daftarPerencanaan = useMemo(() => {
        return perencanaan.filter((item) => {
            const nama = getNama(item).toLowerCase();
            const kode = getKode(item).toLowerCase();
            const maskapai = String(item.penerbangan?.nama_maskapai || "").toLowerCase();
            const keyword = search.toLowerCase();

            const cocokSearch =
                nama.includes(keyword) ||
                kode.includes(keyword) ||
                maskapai.includes(keyword);

            const cocokStatus =
                filterStatus === "semua" || getStatus(item) === filterStatus;

            return cocokSearch && cocokStatus;
        });
    }, [perencanaan, search, filterStatus]);

    const hapusPerencanaan = (id) => {
        if (confirm("Apakah Anda yakin ingin menghapus perencanaan ini?")) {
            router.delete(`/paket/${id}`);
        }
    };

    const konten = (
        <>
            <Head title="Perencanaan Paket" />

            <div className="space-y-4 pb-8">
                <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 lg:flex-row lg:items-center">
                    <div className="relative min-w-0 flex-1">
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode atau nama paket..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand-100)]"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                        {[
                            ["semua", "Semua"],
                            ["draft", "Draft"],
                            ["proses", "Dalam Proses"],
                            ["selesai", "Selesai"],
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setFilterStatus(value)}
                                className={`rounded-md px-3 py-2 text-[10px] font-semibold transition ${
                                    filterStatus === value
                                        ? "bg-[var(--brand)] text-white"
                                        : "text-slate-600 hover:bg-white"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {isAdmin && (
                        <Link
                            href="/paket/tambah"
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--brand-600)]"
                        >
                            <Plus size={15} />
                            Buat Perencanaan
                        </Link>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-bold text-slate-800">
                            Daftar Perencanaan
                        </h2>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                            {daftarPerencanaan.length} perencanaan ditemukan
                        </p>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                        {perencanaan.length} Paket
                    </span>
                </div>

                {daftarPerencanaan.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {daftarPerencanaan.map((item) => {
                            const status = getStatus(item);
                            const alternatives = item.alternatif || [];
                            const approved = alternatives.filter(
                                (alternative) =>
                                    alternative.status_persetujuan === "disetujui"
                            );
                            const flight = item.penerbangan;
                            const airline = flight?.nama_maskapai || "Penerbangan belum dipilih";
                            const flightCode = flight?.kode_penawaran;
                            const labelStatus = {
                                draft: "Draft",
                                proses: "Dalam Proses",
                                selesai: "Selesai",
                            }[status];

                            return (
                                <article
                                    key={item.id}
                                    className="flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-[9px] font-semibold tracking-wide text-slate-400">
                                            {getKode(item)}
                                        </p>
                                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${badgeStatus[status]}`}>
                                            {labelStatus}
                                        </span>
                                    </div>

                                    <h3 className="mt-2 line-clamp-1 text-sm font-bold text-slate-900">
                                        {getNama(item)}
                                    </h3>
                                    <p className="mt-1 truncate text-[10px] text-slate-500">
                                        {airline}
                                        {flightCode ? ` (${flightCode})` : ""}
                                    </p>

                                    <div className="mt-3 grid grid-cols-2 gap-3 border-y border-slate-100 py-3">
                                        <div>
                                            <p className="text-[9px] text-slate-400">Keberangkatan</p>
                                            <p className="mt-1 text-[10px] font-semibold text-slate-700">
                                                {formatTanggal(
                                                    item.tanggal_keberangkatan ||
                                                        flight?.tanggal_keberangkatan
                                                )}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-slate-400">Jumlah Jamaah</p>
                                            <p className="mt-1 text-[10px] font-semibold text-slate-700">
                                                {item.jumlah_jamaah ?? 0} Jamaah
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-slate-400">Alternatif</p>
                                            <p className="mt-1 text-[10px] font-semibold text-slate-700">
                                                {alternatives.length} Alternatif
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-slate-400">Disetujui</p>
                                            <p className="mt-1 text-[10px] font-semibold text-emerald-700">
                                                {approved.length} dari {alternatives.length}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                                        {approved[0] && (
                                            <Link
                                                href={`/paket/${item.id}/alternatif/${approved[0].id}/revisi-harga`}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                            >
                                                <History size={12} />
                                                Revisi &amp; Harga
                                            </Link>
                                        )}
                                        <Link
                                            href={`/paket/${item.id}`}
                                            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--brand)]/30 px-3 py-2 text-[10px] font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-50)]"
                                        >
                                            Lihat Detail
                                            <ArrowUpRight size={13} />
                                        </Link>
                                        {isAdmin && (
                                            <button
                                                type="button"
                                                onClick={() => hapusPerencanaan(item.id)}
                                                title="Hapus perencanaan"
                                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white py-12 text-center">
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
                                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:text-[var(--brand-600)]"
                            >
                                <X size={14} />
                                Reset pencarian
                            </button>
                        ) : isAdmin ? (
                            <Link
                                href="/paket/tambah"
                                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)]"
                            >
                                <Plus size={14} />
                                Buat Perencanaan
                            </Link>
                        ) : null}
                    </div>
                )}
            </div>
        </>
    );

    return konten;
}

// Layout otomatis berdasarkan role
Index.layout = (page) => (
    <AdminLayout title="Perencanaan Paket">{page}</AdminLayout>
);

