
import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    ArrowLeft,
    CalendarDays,
    Users,
    Plane,
    Building2,
    Wallet,
    CheckCircle2,
    RotateCcw,
    XCircle,
    Clock3,
} from "lucide-react";

const rupiah = (nilai) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(nilai || 0));

const tanggal = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const statusStyle = {
    draft: "bg-slate-100 text-slate-600",
    diajukan: "bg-amber-50 text-amber-700",
    disetujui: "bg-emerald-50 text-emerald-700",
    perlu_revisi: "bg-orange-50 text-orange-700",
    ditolak: "bg-red-50 text-red-700",
};

const statusLabel = {
    draft: "Draft",
    diajukan: "Menunggu Evaluasi",
    disetujui: "Disetujui",
    perlu_revisi: "Perlu Revisi",
    ditolak: "Ditolak",
};

function formatNominal(nominal, mataUang) {
    const angka = Number(nominal || 0);

    if (mataUang === "SAR") {
        return `SAR ${angka.toLocaleString("id-ID")}`;
    }

    return rupiah(angka);
}

/* =====================================================
   KARTU KEPUTUSAN ALTERNATIF
===================================================== */

function KartuKeputusan({ perencanaan, alternatif }) {
    const [mode, setMode] = React.useState("");

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        catatan: "",
    });

    const kirimKeputusan = (aksi) => {
        const alamat = {
            setujui: `/paket/${perencanaan.id}/alternatif/${alternatif.id}/setujui`,
            revisi: `/paket/${perencanaan.id}/alternatif/${alternatif.id}/revisi`,
            tolak: `/paket/${perencanaan.id}/alternatif/${alternatif.id}/tolak`,
        };

        if (!alamat[aksi]) return;

        post(alamat[aksi], {
            preserveScroll: true,
            onSuccess: () => {
                setMode("");
                reset();
            },
        });
    };

    const daftarHarga = [
        {
            label: "Quad",
            biaya: alternatif.total_biaya_quad,
            harga: alternatif.harga_jual_quad,
        },
        {
            label: "Triple",
            biaya: alternatif.total_biaya_triple,
            harga: alternatif.harga_jual_triple,
        },
        {
            label: "Double",
            biaya: alternatif.total_biaya_double,
            harga: alternatif.harga_jual_double,
        },
    ];

    const hotelList = Array.isArray(alternatif.detail_hotel)
        ? alternatif.detail_hotel
        : [];

    const komponenList = Array.isArray(alternatif.detail_komponen)
        ? alternatif.detail_komponen
        : [];

    const riwayatList = Array.isArray(alternatif.riwayat_keputusan)
        ? alternatif.riwayat_keputusan
        : [];

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* HEADER ALTERNATIF */}

            <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-600">
                        Alternatif Paket
                    </p>

                    <h3 className="text-lg font-bold text-emerald-900">
                        {alternatif.nama_alternatif || "Alternatif Paket"}
                    </h3>

                    {alternatif.deskripsi && (
                        <p className="mt-1 text-sm text-slate-500">
                            {alternatif.deskripsi}
                        </p>
                    )}
                </div>

                <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyle[alternatif.status_persetujuan] ||
                        statusStyle.draft
                    }`}
                >
                    {statusLabel[alternatif.status_persetujuan] ||
                        alternatif.status_persetujuan ||
                        "Draft"}
                </span>
            </div>

            <div className="space-y-5 p-5">

                {/* HARGA ALTERNATIF */}

                <section>
                    <div className="mb-3 flex items-center gap-2">
                        <Wallet size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-emerald-900">
                            Rincian Biaya dan Harga Jual
                        </h4>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {daftarHarga.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                            >
                                <p className="text-xs font-semibold text-slate-500">
                                    Kamar {item.label}
                                </p>

                                <p className="mt-3 text-xs text-slate-400">
                                    Total biaya
                                </p>

                                <p className="mt-1 text-sm font-semibold text-slate-700">
                                    {rupiah(item.biaya)}
                                </p>

                                <div className="my-3 border-t border-slate-200" />

                                <p className="text-xs text-slate-400">
                                    Harga jual per jamaah
                                </p>

                                <p className="mt-1 text-base font-bold text-emerald-800">
                                    {rupiah(item.harga)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* HOTEL */}

                <section className="border-t border-slate-100 pt-5">
                    <div className="mb-3 flex items-center gap-2">
                        <Building2 size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-emerald-900">
                            Hotel yang Digunakan
                        </h4>
                    </div>

                    {hotelList.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {hotelList.map((hotel) => (
                                <div
                                    key={hotel.id}
                                    className="rounded-lg border border-slate-200 p-4"
                                >
                                    <p className="text-xs font-semibold text-amber-600">
                                        {hotel.jenis_lokasi || "Lokasi Hotel"}
                                    </p>

                                    <p className="mt-1 font-bold text-slate-800">
                                        {hotel.nama_hotel || "-"}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {hotel.nama_vendor || "-"} ·{" "}
                                        {hotel.lokasi_hotel || "-"}
                                    </p>

                                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                        <span className="text-xs text-slate-500">
                                            Lama menginap
                                        </span>

                                        <span className="text-sm font-semibold text-slate-700">
                                            {hotel.jumlah_malam || 0} malam
                                        </span>
                                    </div>

                                    <div className="mt-3 grid grid-cols-3 gap-2">
                                        {[
                                            ["Quad", hotel.harga_quad],
                                            ["Triple", hotel.harga_triple],
                                            ["Double", hotel.harga_double],
                                        ].map(([label, harga]) => (
                                            <div key={label}>
                                                <p className="text-xs text-slate-400">
                                                    {label}
                                                </p>

                                                <p className="mt-1 text-xs font-semibold text-slate-700">
                                                    {formatNominal(
                                                        harga,
                                                        hotel.mata_uang
                                                    )}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-400">
                            Belum ada detail hotel.
                        </p>
                    )}
                </section>

                {/* KOMPONEN BIAYA */}

                <section className="border-t border-slate-100 pt-5">
                    <div className="mb-3 flex items-center gap-2">
                        <Wallet size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-emerald-900">
                            Komponen Biaya
                        </h4>
                    </div>

                    {komponenList.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-emerald-50 text-xs text-emerald-800">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">
                                            Komponen
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Keterangan
                                        </th>
                                        <th className="px-4 py-3 text-right font-semibold">
                                            Nominal
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {komponenList.map((komponen) => (
                                        <tr key={komponen.id}>
                                            <td className="px-4 py-3 font-medium text-slate-700">
                                                {komponen.nama_komponen || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-slate-500">
                                                {komponen.keterangan || "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-700">
                                                {formatNominal(
                                                    komponen.nominal,
                                                    komponen.mata_uang
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-400">
                            Belum ada komponen biaya.
                        </p>
                    )}
                </section>

                {/* CATATAN REVISI */}

                {alternatif.catatan_revisi && (
                    <section className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                        <p className="text-xs font-bold text-orange-800">
                            Catatan Revisi Sebelumnya
                        </p>

                        <p className="mt-2 whitespace-pre-line text-sm text-orange-700">
                            {alternatif.catatan_revisi}
                        </p>
                    </section>
                )}

                {/* KEPUTUSAN OWNER */}

                {alternatif.status_persetujuan === "diajukan" && (
                    <section className="border-t border-slate-100 pt-5">
                        {!mode ? (
                            <>
                                <h4 className="mb-3 text-sm font-bold text-emerald-900">
                                    Keputusan Pemilik
                                </h4>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setMode("setujui")}
                                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
                                    >
                                        <CheckCircle2 size={16} />
                                        Setujui
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setMode("revisi")}
                                        className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-100"
                                    >
                                        <RotateCcw size={16} />
                                        Minta Revisi
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setMode("tolak")}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                    >
                                        <XCircle size={16} />
                                        Tolak
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                                <h4 className="font-bold text-emerald-900">
                                    {mode === "setujui"
                                        ? "Konfirmasi Persetujuan"
                                        : mode === "revisi"
                                        ? "Permintaan Revisi"
                                        : "Konfirmasi Penolakan"}
                                </h4>

                                <p className="mt-1 text-xs text-slate-500">
                                    {mode === "setujui"
                                        ? "Catatan persetujuan bersifat opsional."
                                        : "Tuliskan alasan atau bagian yang perlu diperbaiki."}
                                </p>

                                <textarea
                                    value={data.catatan}
                                    onChange={(e) =>
                                        setData("catatan", e.target.value)
                                    }
                                    rows={3}
                                    placeholder={
                                        mode === "setujui"
                                            ? "Catatan persetujuan (opsional)"
                                            : "Tuliskan catatan keputusan..."
                                    }
                                    className="mt-3 w-full rounded-lg border-slate-300 text-sm focus:border-emerald-700 focus:ring-emerald-700/10"
                                />

                                {errors.catatan && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.catatan}
                                    </p>
                                )}

                                <div className="mt-3 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        disabled={
                                            processing ||
                                            (mode !== "setujui" &&
                                                !data.catatan.trim())
                                        }
                                        onClick={() =>
                                            kirimKeputusan(mode)
                                        }
                                        className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {processing
                                            ? "Menyimpan..."
                                            : "Kirim Keputusan"}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() => {
                                            setMode("");
                                            reset();
                                        }}
                                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                                    >
                                        Batal
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* RIWAYAT KEPUTUSAN */}

                {riwayatList.length > 0 && (
                    <section className="border-t border-slate-100 pt-5">
                        <div className="mb-3 flex items-center gap-2">
                            <Clock3 size={17} className="text-emerald-700" />

                            <h4 className="text-sm font-bold text-emerald-900">
                                Riwayat Keputusan
                            </h4>
                        </div>

                        <div className="space-y-2">
                            {riwayatList.map((riwayat) => (
                                <div
                                    key={riwayat.id}
                                    className="rounded-lg bg-slate-50 p-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-semibold text-slate-700">
                                            {statusLabel[riwayat.keputusan] ||
                                                riwayat.keputusan}
                                        </span>

                                        <span className="text-xs text-slate-400">
                                            {tanggal(riwayat.created_at)}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Oleh:{" "}
                                        {riwayat.pengguna?.username || "-"}
                                    </p>

                                    {riwayat.catatan && (
                                        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
                                            {riwayat.catatan}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

/* =====================================================
   HALAMAN DETAIL EVALUASI
===================================================== */

export default function Show({ perencanaan = {} }) {
    const alternatif = Array.isArray(perencanaan.alternatif)
        ? perencanaan.alternatif
        : [];

    const menunggu = alternatif.filter(
        (item) => item.status_persetujuan === "diajukan"
    ).length;

    return (
        <AdminLayout>
            <Head title="Detail Evaluasi Paket" />

            <div className="mx-auto max-w-7xl space-y-6 pb-8">

                {/* HEADER */}

                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-800 p-5 shadow-md sm:p-7">
                    <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-[25px] border-white/5" />
                    <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />

                    <div className="relative">
                        <Link
                            href="/persetujuan-alternatif"
                            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-100 transition hover:text-white"
                        >
                            <ArrowLeft size={16} />
                            Kembali ke Evaluasi
                        </Link>

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-100">
                                    <CheckCircle2 size={14} />
                                    PANEL OWNER
                                </div>

                                <p className="text-sm font-semibold text-amber-200">
                                    {perencanaan.kode_perencanaan ||
                                        `PR-${perencanaan.id || ""}`}
                                </p>

                                <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                                    {perencanaan.nama_perencanaan ||
                                        "Detail Perencanaan Paket"}
                                </h1>

                                <p className="mt-2 text-sm text-emerald-100">
                                    Periksa rincian alternatif sebelum memberikan
                                    keputusan persetujuan.
                                </p>
                            </div>

                            <div className="flex w-fit items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D5A447] text-emerald-950">
                                    <Clock3 size={22} />
                                </div>

                                <div>
                                    <p className="text-[11px] text-emerald-100">
                                        Menunggu Keputusan
                                    </p>
                                    <p className="text-2xl font-bold text-white">
                                        {menunggu}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* INFORMASI PERENCANAAN */}

                <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                            <CalendarDays size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Tanggal Keberangkatan
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {tanggal(
                                    perencanaan.tanggal_keberangkatan
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                            <Users size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Jumlah Jamaah
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {perencanaan.jumlah_jamaah || 0} Jamaah
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                            <Plane size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Maskapai
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {perencanaan.penerbangan?.nama_maskapai ||
                                    "-"}
                            </p>

                            <p className="text-xs text-slate-400">
                                {perencanaan.penerbangan?.kode_penawaran || ""}
                            </p>
                        </div>
                    </div>
                </div>

                {/* DAFTAR ALTERNATIF */}

                <section>
                    <div className="mb-4">
                        <h2 className="font-bold text-emerald-900">
                            Rincian Alternatif Paket
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Periksa harga, hotel, dan komponen biaya setiap
                            alternatif. Keputusan diberikan secara terpisah
                            untuk setiap alternatif.
                        </p>
                    </div>

                    {alternatif.length > 0 ? (
                        <div className="space-y-5">
                            {alternatif.map((item) => (
                                <KartuKeputusan
                                    key={item.id}
                                    perencanaan={perencanaan}
                                    alternatif={item}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                <Building2 size={23} />
                            </div>

                            <p className="mt-3 text-sm font-semibold text-slate-600">
                                Belum ada alternatif paket.
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Alternatif yang diajukan akan muncul di sini.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
