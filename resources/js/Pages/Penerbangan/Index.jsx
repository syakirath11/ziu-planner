import React, { useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    Plane,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    CalendarDays,
    Clock,
    ArrowRight,
    Moon,
    Users,
    Ticket,
    MapPin,
} from "lucide-react";

// ==============================
// HELPER
// ==============================

const formatTanggal = (value) => {
    if (!value) return "-";

    const tanggal = String(value).split("T")[0];
    const [tahun, bulan, hari] = tanggal.split("-");

    if (!tahun || !bulan || !hari) return value;

    const namaBulan = [
        "Januari", "Februari", "Maret", "April",
        "Mei", "Juni", "Juli", "Agustus",
        "September", "Oktober", "November", "Desember",
    ];

    return `${parseInt(hari)} ${namaBulan[parseInt(bulan) - 1]} ${tahun}`;
};

const parseTanggalWaktu = (value) => {
    if (!value) return null;

    const match = String(value).match(
        /^(\d{4}-\d{2}-\d{2})[T\s]?(\d{2}:\d{2})?/
    );

    if (!match) return null;

    return {
        tanggal: match[1],
        waktu: match[2] || "",
    };
};

const formatTanggalWaktu = (value) => {
    const parsed = parseTanggalWaktu(value);

    if (!parsed) return "-";

    return `${formatTanggal(parsed.tanggal)}${parsed.waktu ? ` • ${parsed.waktu}` : ""
        }`;
};

const formatRupiah = (value) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};

const hitungJeda = (tiba, berangkat) => {
    if (!tiba || !berangkat) return null;

    const waktuTiba = new Date(tiba);
    const waktuBerangkat = new Date(berangkat);

    if (
        Number.isNaN(waktuTiba.getTime()) ||
        Number.isNaN(waktuBerangkat.getTime())
    ) {
        return null;
    }

    const selisih = waktuBerangkat - waktuTiba;

    if (selisih <= 0) return null;

    const totalMenit = Math.floor(selisih / 60000);
    const jam = Math.floor(totalMenit / 60);
    const menit = totalMenit % 60;

    const bedaTanggal =
        waktuTiba.toDateString() !== waktuBerangkat.toDateString();

    return {
        text: `${jam > 0 ? `${jam} jam ` : ""}${menit > 0 ? `${menit} menit` : ""}`.trim(),
        crossDate: bedaTanggal,
    };
};

const getSegments = (item, type) => {
    return (item.segmen_penerbangan || [])
        .filter((segment) => segment.jenis_perjalanan === type)
        .sort((a, b) => Number(a.urutan) - Number(b.urutan));
};

const getNamaLokasi = (segment, type) => {
    if (type === "asal") {
        return (
            segment.nama_bandara_asal ||
            segment.bandara_asal ||
            segment.kota_asal ||
            segment.lokasi_asal ||
            segment.asal ||
            "-"
        );
    }

    return (
        segment.nama_bandara_tujuan ||
        segment.bandara_tujuan ||
        segment.kota_tujuan ||
        segment.lokasi_tujuan ||
        segment.tujuan ||
        "-"
    );
};

const getRouteText = (segments) => {
    if (!segments.length) return "-";

    const rute = [
        getNamaLokasi(segments[0], "asal"),
        ...segments.map((segment) => getNamaLokasi(segment, "tujuan")),
    ];

    return rute.join(" → ");
};

const statusConfig = {
    belum_dp: {
        label: "Belum DP",
        className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    dp: {
        label: "Sudah DP",
        className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    lunas: {
        label: "Lunas",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
};

const statusText = (status) => {
    return statusConfig[status]?.label || status || "Tidak diketahui";
};

// ==============================
// HALAMAN INDEX
// ==============================

export default function Index({ penawaran = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("semua");

    // KPI
    const totalPenawaran = penawaran.length;

    const totalSeat = penawaran.reduce(
        (total, item) => total + (Number(item.jumlah_seat) || 0),
        0
    );

    // FILTER DATA
    const filteredPenawaran = useMemo(() => {
        return penawaran.filter((item) => {
            const pergi = getSegments(item, "pergi");
            const pulang = getSegments(item, "pulang");

            const keyword = search.toLowerCase();

            const cocokSearch =
                !keyword ||
                (item.kode_penawaran || "").toLowerCase().includes(keyword) ||
                (item.nama_maskapai || "").toLowerCase().includes(keyword) ||
                getRouteText(pergi).toLowerCase().includes(keyword) ||
                getRouteText(pulang).toLowerCase().includes(keyword);

            const cocokStatus =
                status === "semua" || item.status_dp === status;

            return cocokSearch && cocokStatus;
        });
    }, [penawaran, search, status]);

    const handleDelete = (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus penawaran ini?")) {
            router.delete(`/penawaran-penerbangan/${id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AdminLayout title="Penawaran Penerbangan">
            <Head title="Penawaran Penerbangan" />

            <div className="space-y-3 pb-8">

                {/* HEADER */}
                <header className="rounded-xl bg-[var(--banner,#10243A)] p-4 text-white">
                    <div className=" flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-lg font-bold sm:text-xl">
                                Penawaran Penerbangan
                            </h1>
                            <p className="mt-1 text-xs text-slate-300">
                                Kelola dan pantau penawaran penerbangan maskapai.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
{isAdmin && (
                        <Link
                            href="/penawaran-penerbangan/tambah"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D5A447] px-3.5 py-2 text-xs font-bold text-[#10243A] transition hover:bg-[#e3b85e]"
                        >
                            <Plus size={18} />
                            Tambah Penawaran
                        </Link>
                    )}
                        </div>
                    </div>
                </header>

                {/* KPI */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    {/* TOTAL PENAWARAN */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    Total Penawaran
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-800">
                                    {totalPenawaran}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Seluruh data penawaran penerbangan
                                </p>
                            </div>

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1F8] text-[#1E3A5F]">
                                <Plane size={22} />
                            </div>
                        </div>
                    </div>

                    {/* TOTAL SEAT */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">
                                    Total Seat
                                </p>
                                <p className="mt-2 text-2xl font-bold text-slate-800">
                                    {totalSeat.toLocaleString("id-ID")}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Akumulasi kapasitas seat penawaran
                                </p>
                            </div>

                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1F8] text-[#1E3A5F]">
                                <Users size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* DAFTAR PENAWARAN */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    {/* SEARCH DAN FILTER */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Daftar Penawaran
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {filteredPenawaran.length} penawaran ditemukan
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
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari maskapai atau rute..."
                                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/10 sm:w-64"
                                />
                            </div>

                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-[#1E3A5F]"
                            >
                                <option value="semua">Semua Status</option>
                                <option value="belum_dp">Belum DP</option>
                                <option value="dp">Sudah DP</option>
                                <option value="lunas">Lunas</option>
                            </select>
                        </div>
                    </div>

                    {/* KARTU PENAWARAN */}
                    <div className="space-y-3 bg-slate-50/70 p-3 sm:p-4">
                        {filteredPenawaran.length > 0 ? (
                            filteredPenawaran.map((item) => (
                                <PenawaranItem
                                    key={item.id}
                                    item={item}
                                    onDelete={handleDelete}
                                    isAdmin={isAdmin}
                                />
                            ))
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                    <Plane size={23} />
                                </div>
                                <h3 className="mt-3 text-sm font-semibold text-slate-700">
                                    Penawaran tidak ditemukan
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                    Coba gunakan kata kunci pencarian yang lain.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

// ==============================
// KARTU PENAWARAN
// ==============================

function PenawaranItem({ item, onDelete, isAdmin }) {
    const pergi = getSegments(item, "pergi");
    const pulang = getSegments(item, "pulang");

    const status = statusConfig[item.status_dp] || {
        label: statusText(item.status_dp),
        className: "bg-slate-50 text-slate-600 border-slate-200",
    };

    const tanggalPergi =
        pergi.length > 0 ? pergi[0].tanggal_berangkat : item.tanggal_berangkat;

    const tanggalPulang =
        pulang.length > 0
            ? pulang[pulang.length - 1].tanggal_tiba
            : item.tanggal_pulang;

    return (
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md">

            {/* HEADER KARTU */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF1F8] text-[#1E3A5F]">
                        <Plane size={20} />
                    </div>

                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                            {item.nama_maskapai || "Nama Maskapai"}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Kode Penawaran:{" "}
                            <span className="font-semibold text-slate-700">
                                {item.kode_penawaran || "-"}
                            </span>
                        </p>
                    </div>
                </div>

                <span className={`w-fit shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${status.className}`}>
                    {status.label}
                </span>
            </div>

            {/* RINGKASAN TANGGAL */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-slate-50 px-3 py-2.5">
                <div className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-[#1E3A5F]" />
                    <div>
                        <p className="text-[10px] text-slate-400">
                            Keberangkatan
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                            {formatTanggal(tanggalPergi)}
                        </p>
                    </div>
                </div>

                <div className="hidden h-7 w-px bg-slate-200 sm:block" />

                <div className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-[#1E3A5F]" />
                    <div>
                        <p className="text-[10px] text-slate-400">
                            Kepulangan
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                            {formatTanggal(tanggalPulang)}
                        </p>
                    </div>
                </div>
            </div>

            {/* RUTE PERGI DAN PULANG */}
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <RouteBlock
                    title="Penerbangan Pergi"
                    segments={pergi}
                />

                <RouteBlock
                    title="Penerbangan Pulang"
                    segments={pulang}
                />
            </div>

            {/* FOOTER INFORMASI */}
            <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">

                    <div className="flex items-center gap-2">
                        <Users size={15} className="text-slate-400" />
                        <div>
                            <p className="text-[10px] text-slate-400">
                                Kapasitas
                            </p>
                            <p className="text-xs font-semibold text-slate-700">
                                {item.jumlah_seat || 0} Seat
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Clock size={15} className="text-slate-400" />
                        <div>
                            <p className="text-[10px] text-slate-400">
                                Durasi
                            </p>
                            <p className="text-xs font-semibold text-slate-700">
                                {item.durasi_hari
                                    ? `${item.durasi_hari} Hari`
                                    : "-"}
                            </p>
                        </div>
                    </div>

                    <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                        <Ticket size={15} className="text-slate-400" />
                        <div>
                            <p className="text-[10px] text-slate-400">
                                Harga Tiket
                            </p>
                            <p className="text-xs font-bold text-[#1E3A5F]">
                                {formatRupiah(item.harga_tiket)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* AKSI */}
                <div className="flex items-center justify-end gap-1 border-t border-slate-100 pt-2 sm:border-0 sm:pt-0">
                    <ActionLink
                        href={`/penawaran-penerbangan/${item.id}`}
                        icon={Eye}
                        label="Detail"
                    />

                    {isAdmin && (
                        <>
                            <ActionLink
                                href={`/penawaran-penerbangan/${item.id}/edit`}
                                icon={Pencil}
                                label="Edit"
                            />

                            <button
                                type="button"
                                onClick={() => onDelete(item.id)}
                                title="Hapus"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                                <Trash2 size={16} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </article>
    );
}

// ==============================
// BLOK RUTE
// ==============================

function RouteBlock({ title, segments }) {
    return (
        <div className="rounded-lg border border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {title}
                </span>

                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                    {segments.length > 0
                        ? `${segments.length} Segmen`
                        : "Belum ada rute"}
                </span>
            </div>

            {segments.length > 0 ? (
                <>
                    <div className="flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-[#1E3A5F]" />
                        <p className="min-w-0 text-xs font-semibold text-slate-700">
                            {getRouteText(segments)}
                        </p>
                    </div>

                    <div className="mt-3 space-y-2.5">
                        {segments.map((segment, index) => {
                            const nextSegment = segments[index + 1];

                            const jeda = nextSegment
                                ? hitungJeda(
                                    segment.tanggal_tiba,
                                    nextSegment.tanggal_berangkat
                                )
                                : null;

                            return (
                                <React.Fragment key={segment.id || index}>
                                    <div className="relative flex gap-2.5">
                                        <div className="flex w-3 shrink-0 flex-col items-center">
                                            <span className="mt-1 h-2.5 w-2.5 rounded-full border-2 border-[#1E3A5F] bg-white" />
                                            {index !== segments.length - 1 && (
                                                <span className="mt-1 h-full w-px bg-slate-200" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1 pb-1">
                                            <div className="flex flex-wrap items-center justify-between gap-1">
                                                <p className="text-[11px] font-semibold text-slate-700">
                                                    {getNamaLokasi(segment, "asal")}
                                                    {" "}
                                                    <ArrowRight
                                                        size={11}
                                                        className="mx-0.5 inline text-slate-400"
                                                    />
                                                    {" "}
                                                    {getNamaLokasi(segment, "tujuan")}
                                                </p>

                                                {segment.nomor_penerbangan && (
                                                    <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500">
                                                        {segment.nomor_penerbangan}
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-1 text-[10px] text-slate-400">
                                                {formatTanggalWaktu(
                                                    segment.tanggal_berangkat
                                                )}
                                                {" — "}
                                                {formatTanggalWaktu(
                                                    segment.tanggal_tiba
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {jeda && nextSegment && (
                                        <div className="ml-3 flex items-center gap-2 border-l border-dashed border-slate-300 py-1 pl-3">
                                            <Clock
                                                size={12}
                                                className="shrink-0 text-amber-500"
                                            />

                                            <span className="text-[10px] text-slate-500">
                                                Transit {jeda.text}
                                            </span>

                                            {jeda.crossDate && (
                                                <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-medium text-amber-700">
                                                    <Moon size={10} />
                                                    Lintas tanggal
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </>
            ) : (
                <p className="py-3 text-center text-xs text-slate-400">
                    Informasi rute belum tersedia.
                </p>
            )}
        </div>
    );
}

// ==============================
// TOMBOL AKSI
// ==============================

function ActionLink({ href, icon: Icon, label }) {
    return (
        <Link
            href={href}
            title={label}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 transition hover:bg-[#EAF1F8] hover:text-[#1E3A5F]"
        >
            <Icon size={15} />
            <span className="hidden sm:inline">{label}</span>
        </Link>
    );
}