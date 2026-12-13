
import React from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    AlertCircle,
    FileText,
    Hotel,
    Plane,
    Plus,
    Moon,
} from "lucide-react";

const kamar = [
    { key: "quad", label: "Quad" },
    { key: "triple", label: "Triple" },
    { key: "double", label: "Double" },
];

const rupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const angka = (value) =>
    new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const tanggal = (value) => {
    if (!value) return "-";

    const [y, m, d] = String(value).slice(0, 10).split("-");

    return new Date(Number(y), Number(m) - 1, Number(d))
        .toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
};

const status = {
    draft: {
        label: "Draft",
        cls: "bg-slate-100 text-slate-600",
        Icon: FileText,
    },
    diajukan: {
        label: "Menunggu Persetujuan",
        cls: "bg-blue-100 text-blue-700",
        Icon: Clock,
    },
    disetujui: {
        label: "Disetujui",
        cls: "bg-emerald-100 text-emerald-700",
        Icon: CheckCircle2,
    },
    ditolak: {
        label: "Perlu Revisi",
        cls: "bg-rose-100 text-rose-700",
        Icon: AlertCircle,
    },
    perlu_revisi: {
        label: "Perlu Revisi",
        cls: "bg-rose-100 text-rose-700",
        Icon: AlertCircle,
    },
};

const temaAlternatif = {
    hemat: {
        border: "border-emerald-200",
        header: "bg-emerald-700",
        label: "text-emerald-100",
        accent: "bg-emerald-50 text-emerald-700",
        harga: "text-emerald-700",
    },
    nyaman: {
        border: "border-blue-200",
        header: "bg-blue-700",
        label: "text-blue-100",
        accent: "bg-blue-50 text-blue-700",
        harga: "text-blue-700",
    },
    premium: {
        border: "border-amber-200",
        header: "bg-[#10243A]",
        label: "text-[#E5BD70]",
        accent: "bg-amber-50 text-amber-700",
        harga: "text-amber-700",
    },
};

function Status({ value }) {
    const item = status[value] || status.draft;
    const Icon = item.Icon;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${item.cls}`}>
            <Icon size={11} />
            {item.label}
        </span>
    );
}

function Panel({ children }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            {children}
        </section>
    );
}

function JudulBagian({ icon: Icon, title, description, tema }) {
    return (
        <div className="mb-4 flex items-center gap-2.5">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tema.icon}`}>
                <Icon size={17} />
            </div>

            <div>
                <h2 className={`text-sm font-bold ${tema.text}`}>
                    {title}
                </h2>

                {description && (
                    <p className="mt-0.5 text-xs text-slate-400">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function KartuHarga({ item, tema }) {
    return (
        <div className="grid grid-cols-3 gap-2">
            {kamar.map(({ key, label }) => (
                <div
                    key={key}
                    className={`min-w-0 overflow-hidden rounded-lg border p-2 ${
                        key === "quad"
                            ? "border-[#D5A447]/50 bg-[#FFFBF2]"
                            : "border-slate-200 bg-white"
                    }`}
                >
                    <p className={`mb-2 text-center text-xs font-bold ${tema.text}`}>
                        {label}
                    </p>

                    <div className="min-w-0">
                        <p className="text-[9px] text-slate-400">
                            Total Biaya
                        </p>

                        <p className="mt-1 break-all text-[10px] font-semibold leading-relaxed text-slate-700">
                            {rupiah(item[`total_biaya_${key}`])}
                        </p>
                    </div>

                    <div className="my-2 border-t border-slate-200" />

                    <div className="min-w-0">
                        <p className="text-[9px] text-slate-400">
                            Harga Jual
                        </p>

                        <p className={`mt-1 break-all text-[10px] font-bold leading-relaxed ${tema.harga}`}>
                            {rupiah(item[`harga_jual_${key}`])}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function Perbandingan({ perencanaan }) {
    const { auth } = usePage().props;

    const role = String(auth?.user?.role || "").toLowerCase();
    const isAdmin = role === "admin";
    const isOwner = role === "owner";

    const tema = isOwner
        ? {
            header: "bg-[#064E3B]",
            text: "text-[#064E3B]",
            icon: "bg-emerald-50 text-emerald-800",
            tombol: "bg-[#D5A447] text-[#064E3B] hover:bg-[#E3B85E]",
        }
        : {
            header: "bg-[#10243A]",
            text: "text-[#10243A]",
            icon: "bg-[#10243A]/5 text-[#10243A]",
            tombol: "bg-[#D5A447] text-[#10243A] hover:bg-[#E3B85E]",
        };

    const baseUrl = `/paket/${perencanaan.id}`;
    const alternatif = perencanaan?.alternatif || [];
    const penerbangan = perencanaan?.penerbangan;

    const getTemaAlternatif = (nama) => {
        const value = String(nama || "").toLowerCase();

        if (value.includes("premium")) return temaAlternatif.premium;
        if (value.includes("nyaman")) return temaAlternatif.nyaman;
        if (value.includes("hemat")) return temaAlternatif.hemat;

        return temaAlternatif.hemat;
    };

    return (
        <AdminLayout title="Perbandingan Alternatif Paket">
            <Head title="Perbandingan Alternatif Paket" />

            <div className="mx-auto w-full max-w-7xl space-y-3 pb-8">

                {/* HEADER */}
                <header className={`flex flex-col gap-3 rounded-xl p-4 text-white sm:flex-row sm:items-center sm:justify-between ${tema.header}`}>
                    <div>
                        <Link
                            href={baseUrl}
                            className="mb-2 inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white"
                        >
                            <ArrowLeft size={14} />
                            Kembali ke Detail Paket
                        </Link>

                        <h1 className="text-lg font-bold sm:text-xl">
                            Perbandingan Alternatif
                        </h1>

                        <p className="mt-1 text-xs text-white/70">
                            {isOwner
                                ? "Lihat dan tinjau perbedaan setiap alternatif paket umroh."
                                : "Bandingkan pilihan paket umroh yang telah disusun."}
                        </p>
                    </div>

                    {isAdmin && (
                        <Link
                            href={`${baseUrl}/alternatif/create`}
                            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold ${tema.tombol}`}
                        >
                            <Plus size={15} />
                            Buat Alternatif
                        </Link>
                    )}
                </header>

                {/* INFORMASI PERENCANAAN */}
                <Panel>
                    <JudulBagian
                        icon={FileText}
                        title="Informasi Perencanaan"
                        description="Informasi dasar perencanaan paket umroh."
                        tema={tema}
                    />

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div>
                            <p className="text-[11px] text-slate-400">
                                Kode Perencanaan
                            </p>
                            <p className={`mt-1 text-sm font-bold ${tema.text}`}>
                                {perencanaan.kode_perencanaan || `PAKET-${perencanaan.id}`}
                            </p>
                        </div>

                        <div>
                            <p className="text-[11px] text-slate-400">
                                Nama Perencanaan
                            </p>
                            <p className={`mt-1 text-sm font-bold ${tema.text}`}>
                                {perencanaan.nama_perencanaan || "-"}
                            </p>
                        </div>

                        <div>
                            <p className="text-[11px] text-slate-400">
                                Keberangkatan
                            </p>
                            <p className={`mt-1 text-sm font-bold ${tema.text}`}>
                                {tanggal(perencanaan.tanggal_keberangkatan)}
                            </p>
                        </div>

                        <div>
                            <p className="text-[11px] text-slate-400">
                                Target Jamaah
                            </p>
                            <p className={`mt-1 text-sm font-bold ${tema.text}`}>
                                {angka(perencanaan.jumlah_jamaah)} orang
                            </p>
                        </div>
                    </div>
                </Panel>

                {/* PENERBANGAN */}
                <Panel>
                    <JudulBagian
                        icon={Plane}
                        title="Penawaran Penerbangan"
                        description="Maskapai dan harga tiket yang digunakan."
                        tema={tema}
                    />

                    {penerbangan ? (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[11px] text-slate-400">
                                    Maskapai
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-800">
                                    {penerbangan.nama_maskapai || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-[11px] text-slate-400">
                                    Harga Tiket
                                </p>
                                <p className={`mt-1 text-sm font-bold ${tema.text}`}>
                                    {rupiah(penerbangan.harga_tiket)}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                            Belum ada penawaran penerbangan yang dipilih.
                        </p>
                    )}
                </Panel>

                {/* RINCIAN ALTERNATIF */}
                <div>
                    <div className="mb-4">
                        <h2 className={`text-sm font-bold ${tema.text}`}>
                            Perbandingan Alternatif Paket
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            Perbandingan harga dan hotel dari setiap alternatif.
                        </p>
                    </div>

                    {alternatif.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
                            {alternatif.map((item, index) => {
                                const warna = getTemaAlternatif(item.nama_alternatif);
                                const detailHotel = item.detail_hotel || [];

                                return (
                                    <div
                                        key={item.id}
                                        className={`min-w-0 overflow-hidden rounded-xl border bg-white shadow-sm ${warna.border}`}
                                    >
                                        {/* HEADER KARTU */}
                                        <div className={`${warna.header} p-4`}>
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className={`text-[10px] font-bold uppercase tracking-wider ${warna.label}`}>
                                                        Alternatif {String(index + 1).padStart(2, "0")}
                                                    </p>

                                                    <h3 className="mt-1 text-lg font-bold text-white">
                                                        {item.nama_alternatif}
                                                    </h3>
                                                </div>

                                                <Status value={item.status_persetujuan} />
                                            </div>

                                            {item.deskripsi && (
                                                <p className="mt-2 text-xs leading-relaxed text-white/75">
                                                    {item.deskripsi}
                                                </p>
                                            )}

                                            {isAdmin &&
                                                ["draft", "ditolak", "perlu_revisi"].includes(item.status_persetujuan) && (
                                                    <Link
                                                        href={`${baseUrl}/alternatif/${item.id}/edit`}
                                                        className="mt-3 inline-flex rounded-lg border border-white/30 px-3 py-2 text-[11px] font-semibold text-white hover:bg-white/10"
                                                    >
                                                        Edit Alternatif
                                                    </Link>
                                                )}
                                        </div>

                                        <div className="space-y-5 p-4">

                                            {/* HARGA */}
                                            <div>
                                                <h4 className={`mb-3 text-xs font-bold ${tema.text}`}>
                                                    Perhitungan Harga
                                                </h4>

                                                <KartuHarga item={item} tema={tema} />
                                            </div>

                                            {/* HOTEL */}
                                            <div>
                                                <div className="mb-3 flex items-center gap-2">
                                                    <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${warna.accent}`}>
                                                        <Hotel size={14} />
                                                    </div>

                                                    <h4 className={`text-xs font-bold ${tema.text}`}>
                                                        Hotel yang Digunakan
                                                    </h4>
                                                </div>

                                                {detailHotel.length > 0 ? (
                                                    <div className="space-y-2">
                                                        {detailHotel.map((hotel, hotelIndex) => (
                                                            <div
                                                                key={hotel.id ?? hotelIndex}
                                                                className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3"
                                                            >
                                                                <div className="min-w-0">
                                                                    <p className="text-xs font-semibold text-slate-800">
                                                                        {hotel.nama_hotel || hotel.penawaran_hotel?.nama_hotel || "-"}
                                                                    </p>

                                                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                                                        {hotel.jenis_lokasi || "-"}
                                                                    </p>
                                                                </div>

                                                                <div className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-bold ${warna.accent}`}>
                                                                    <Moon size={12} />
                                                                    {angka(hotel.jumlah_malam)} malam
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                                                        Belum ada hotel yang dipilih.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <Panel>
                            <p className="text-center text-xs text-slate-500">
                                Belum ada alternatif untuk ditampilkan.
                            </p>
                        </Panel>
                    )}

                    <p className="mt-3 text-[10px] text-slate-400">
                        Halaman ini digunakan untuk melihat dan membandingkan
                        alternatif paket. Keputusan persetujuan atau revisi
                        dilakukan Owner melalui menu Evaluasi & Persetujuan.
                    </p>
                </div>
            </div>
        </AdminLayout>
    );
}
