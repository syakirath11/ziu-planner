
import React, { useEffect, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    History,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Search,
    Filter,
    CalendarDays,
    UserRound,
    FileText,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    ClipboardList,
} from "lucide-react";

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(tanggal));
};

const formatTanggalSingkat = (tanggal) => {
    if (!tanggal) return "-";

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(tanggal));
};

const statusConfig = {
    disetujui: {
        label: "Disetujui",
        icon: CheckCircle2,
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
    },
    perlu_revisi: {
        label: "Perlu Revisi",
        icon: AlertCircle,
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
    },
    ditolak: {
        label: "Ditolak",
        icon: XCircle,
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        dot: "bg-rose-500",
    },
};

function StatistikCard({ label, jumlah, icon: Icon, warna }) {
    const warnaStyle = {
        navy: "bg-[#10243A] text-white",
        green: "bg-emerald-50 text-emerald-700",
        amber: "bg-amber-50 text-amber-700",
        red: "bg-rose-50 text-rose-700",
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">
                        {jumlah ?? 0}
                    </p>
                </div>

                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${warnaStyle[warna]}`}>
                    <Icon size={21} />
                </div>
            </div>
        </div>
    );
}

function StatusBadge({ status }) {
    const config = statusConfig[status] || {
        label: status || "Tidak diketahui",
        badge: "bg-slate-100 text-slate-600 border-slate-200",
        icon: FileText,
    };

    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.badge}`}>
            <Icon size={13} />
            {config.label}
        </span>
    );
}

export default function Riwayat({
    riwayat = {},
    statistik = {},
    filter = {},
}) {
    const daftarRiwayat = riwayat.data || [];

    const [cari, setCari] = useState(filter.cari || "");
    const [keputusan, setKeputusan] = useState(filter.keputusan || "");

    useEffect(() => {
        setCari(filter.cari || "");
        setKeputusan(filter.keputusan || "");
    }, [filter.cari, filter.keputusan]);

    const terapkanFilter = (e) => {
        e.preventDefault();

        router.get(
            "/riwayat-persetujuan",
            {
                cari,
                keputusan,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const resetFilter = () => {
        setCari("");
        setKeputusan("");

        router.get(
            "/riwayat-persetujuan",
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    return (
        <AdminLayout>
            <Head title="Riwayat Keputusan" />

            <div className="space-y-6 pb-8">

                {/* HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                            <span>Evaluasi</span>
                            <span>/</span>
                            <span className="text-[#10243A] font-medium">
                                Riwayat Keputusan
                            </span>
                        </div>

                        <h1 className="text-2xl font-bold text-[#10243A] flex items-center gap-2">
                            <History size={25} />
                            Riwayat Keputusan
                        </h1>

                        <p className="text-sm text-slate-500 mt-1">
                            Rekaman keputusan Owner terhadap alternatif paket umroh.
                        </p>
                    </div>

                    <Link
                        href="/persetujuan-alternatif"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#10243A] text-white text-sm font-semibold hover:bg-[#193954] transition"
                    >
                        <ClipboardList size={17} />
                        Evaluasi Alternatif
                    </Link>
                </div>

                {/* STATISTIK */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <StatistikCard
                        label="Total Keputusan"
                        jumlah={statistik.total}
                        icon={History}
                        warna="navy"
                    />

                    <StatistikCard
                        label="Disetujui"
                        jumlah={statistik.disetujui}
                        icon={CheckCircle2}
                        warna="green"
                    />

                    <StatistikCard
                        label="Perlu Revisi"
                        jumlah={statistik.perlu_revisi}
                        icon={AlertCircle}
                        warna="amber"
                    />

                    <StatistikCard
                        label="Ditolak"
                        jumlah={statistik.ditolak}
                        icon={XCircle}
                        warna="red"
                    />
                </div>

                {/* FILTER */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                    <form
                        onSubmit={terapkanFilter}
                        className="flex flex-col lg:flex-row gap-3"
                    >
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={cari}
                                onChange={(e) => setCari(e.target.value)}
                                placeholder="Cari nama perencanaan atau alternatif..."
                                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none"
                            />
                        </div>

                        <div className="relative lg:w-56">
                            <Filter
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />

                            <select
                                value={keputusan}
                                onChange={(e) => setKeputusan(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                            >
                                <option value="">Semua Keputusan</option>
                                <option value="disetujui">Disetujui</option>
                                <option value="perlu_revisi">Perlu Revisi</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="px-5 py-2.5 rounded-lg bg-[#10243A] text-white text-sm font-semibold hover:bg-[#193954] transition"
                        >
                            Terapkan
                        </button>

                        <button
                            type="button"
                            onClick={resetFilter}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
                        >
                            <RotateCcw size={15} />
                            Reset
                        </button>
                    </form>
                </div>

                {/* TABEL RIWAYAT */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                    <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h2 className="font-bold text-[#10243A]">
                                Daftar Riwayat Keputusan
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Riwayat keputusan tersimpan berdasarkan waktu pemrosesan.
                            </p>
                        </div>

                        <span className="text-xs font-medium text-slate-500">
                            {riwayat.total ?? 0} data riwayat
                        </span>
                    </div>

                    {daftarRiwayat.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
                                            <th className="px-5 py-3 text-left font-semibold">No.</th>
                                            <th className="px-5 py-3 text-left font-semibold">Perencanaan & Alternatif</th>
                                            <th className="px-5 py-3 text-left font-semibold">Keputusan</th>
                                            <th className="px-5 py-3 text-left font-semibold">Catatan Owner</th>
                                            <th className="px-5 py-3 text-left font-semibold">Diputuskan Oleh</th>
                                            <th className="px-5 py-3 text-left font-semibold">Tanggal</th>
                                            <th className="px-5 py-3 text-center font-semibold">Detail</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {daftarRiwayat.map((item, index) => {
                                            const alternatif = item.alternatif;
                                            const perencanaan = alternatif?.perencanaan;

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className="hover:bg-slate-50/70 transition"
                                                >
                                                    <td className="px-5 py-4 text-slate-500">
                                                        {(riwayat.from || 1) + index}
                                                    </td>

                                                    <td className="px-5 py-4 min-w-[220px]">
                                                        <p className="font-semibold text-slate-800">
                                                            {perencanaan?.nama_perencanaan || "Perencanaan tidak tersedia"}
                                                        </p>

                                                        <p className="text-xs text-slate-500 mt-1">
                                                            Alternatif: {alternatif?.nama_alternatif || "-"}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <StatusBadge status={item.keputusan} />
                                                    </td>

                                                    <td className="px-5 py-4 min-w-[220px] max-w-[300px]">
                                                        <p className="text-slate-600 text-xs leading-relaxed">
                                                            {item.catatan || (
                                                                <span className="italic text-slate-400">
                                                                    Tidak ada catatan
                                                                </span>
                                                            )}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                                <UserRound size={15} />
                                                            </div>

                                                            <span className="text-slate-700 text-xs font-medium">
                                                                {item.pengguna?.username || item.pengguna?.name || "Owner"}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-5 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                            <CalendarDays size={14} className="text-slate-400" />
                                                            {formatTanggalSingkat(item.created_at)}
                                                        </div>

                                                        <p className="text-[11px] text-slate-400 mt-1">
                                                            {new Date(item.created_at).toLocaleTimeString("id-ID", {
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                            })}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 text-center">
                                                        {perencanaan?.id ? (
                                                            <Link
                                                                href={`/persetujuan-alternatif/${perencanaan.id}`}
                                                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-[#10243A] hover:bg-slate-100 transition"
                                                                title="Lihat detail"
                                                            >
                                                                <ArrowRight size={17} />
                                                            </Link>
                                                        ) : (
                                                            <span className="text-slate-300">-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* PAGINATION */}
                            <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                <p className="text-xs text-slate-500">
                                    Menampilkan {riwayat.from || 0}–{riwayat.to || 0} dari {riwayat.total || 0} data
                                </p>

                                <div className="flex items-center gap-1">
                                    {(riwayat.links || []).map((link, index) => {
                                        const label = link.label
                                            .replace("&laquo;", "")
                                            .replace("&raquo;", "");

                                        return (
                                            <button
                                                key={index}
                                                disabled={!link.url}
                                                onClick={() => {
                                                    if (link.url) {
                                                        router.visit(link.url, {
                                                            preserveScroll: true,
                                                            preserveState: true,
                                                        });
                                                    }
                                                }}
                                                className={`min-w-9 h-9 px-2 rounded-lg text-xs font-medium transition ${
                                                    link.active
                                                        ? "bg-[#10243A] text-white"
                                                        : link.url
                                                            ? "text-slate-600 hover:bg-slate-100"
                                                            : "text-slate-300 cursor-not-allowed"
                                                }`}
                                            >
                                                {label === "Previous" ? (
                                                    <ChevronLeft size={16} />
                                                ) : label === "Next" ? (
                                                    <ChevronRight size={16} />
                                                ) : (
                                                    label
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="px-5 py-16 text-center">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                                <History size={30} />
                            </div>

                            <h3 className="text-base font-bold text-slate-700 mt-4">
                                Belum Ada Riwayat Keputusan
                            </h3>

                            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                                Riwayat keputusan akan muncul setelah Owner menyetujui,
                                meminta revisi, atau menolak alternatif paket.
                            </p>

                            <Link
                                href="/persetujuan-alternatif"
                                className="inline-flex items-center gap-2 mt-5 px-4 py-2.5 rounded-lg bg-[#10243A] text-white text-sm font-semibold hover:bg-[#193954] transition"
                            >
                                Lihat Evaluasi
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    )}
                </div>

            </div>
        </AdminLayout>
    );
}
