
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
    draft: "bg-gray-100 text-gray-600",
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
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            {/* Header alternatif */}
            <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-600">
                        Alternatif Paket
                    </p>

                    <h3 className="text-lg font-bold text-[#10243A]">
                        {alternatif.nama_alternatif || "Alternatif Paket"}
                    </h3>

                    {alternatif.deskripsi && (
                        <p className="mt-1 text-sm text-gray-500">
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

                {/* Harga alternatif */}
                <section>
                    <div className="mb-3 flex items-center gap-2">
                        <Wallet size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-[#10243A]">
                            Rincian Biaya dan Harga Jual
                        </h4>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {daftarHarga.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                            >
                                <p className="text-xs font-semibold text-gray-500">
                                    Kamar {item.label}
                                </p>

                                <p className="mt-3 text-xs text-gray-400">
                                    Total biaya
                                </p>

                                <p className="mt-1 text-sm font-semibold text-gray-700">
                                    {rupiah(item.biaya)}
                                </p>

                                <div className="my-3 border-t border-gray-200" />

                                <p className="text-xs text-gray-400">
                                    Harga jual per jamaah
                                </p>

                                <p className="mt-1 text-base font-bold text-[#10243A]">
                                    {rupiah(item.harga)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Hotel */}
                <section className="border-t border-gray-100 pt-5">
                    <div className="mb-3 flex items-center gap-2">
                        <Building2 size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-[#10243A]">
                            Hotel yang Digunakan
                        </h4>
                    </div>

                    {hotelList.length > 0 ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                            {hotelList.map((hotel) => (
                                <div
                                    key={hotel.id}
                                    className="rounded-lg border border-gray-200 p-4"
                                >
                                    <p className="text-xs font-semibold text-amber-600">
                                        {hotel.jenis_lokasi || "Lokasi Hotel"}
                                    </p>

                                    <p className="mt-1 font-bold text-gray-800">
                                        {hotel.nama_hotel || "-"}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {hotel.nama_vendor || "-"} ·{" "}
                                        {hotel.lokasi_hotel || "-"}
                                    </p>

                                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                                        <span className="text-xs text-gray-500">
                                            Lama menginap
                                        </span>

                                        <span className="text-sm font-semibold text-gray-700">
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
                                                <p className="text-xs text-gray-400">
                                                    {label}
                                                </p>

                                                <p className="mt-1 text-xs font-semibold text-gray-700">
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
                        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-400">
                            Belum ada detail hotel.
                        </p>
                    )}
                </section>

                {/* Komponen biaya */}
                <section className="border-t border-gray-100 pt-5">
                    <div className="mb-3 flex items-center gap-2">
                        <Wallet size={17} className="text-amber-600" />
                        <h4 className="text-sm font-bold text-[#10243A]">
                            Komponen Biaya
                        </h4>
                    </div>

                    {komponenList.length > 0 ? (
                        <div className="overflow-x-auto rounded-lg border border-gray-200">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs text-gray-500">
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

                                <tbody className="divide-y divide-gray-100">
                                    {komponenList.map((komponen) => (
                                        <tr key={komponen.id}>
                                            <td className="px-4 py-3 font-medium text-gray-700">
                                                {komponen.nama_komponen || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-500">
                                                {komponen.keterangan || "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-700">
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
                        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-400">
                            Belum ada komponen biaya.
                        </p>
                    )}
                </section>

                {/* Catatan revisi */}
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

                {/* Keputusan */}
                {alternatif.status_persetujuan === "diajukan" && (
                    <section className="border-t border-gray-100 pt-5">
                        {!mode ? (
                            <>
                                <h4 className="mb-3 text-sm font-bold text-[#10243A]">
                                    Keputusan Pemilik
                                </h4>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setMode("setujui")}
                                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                                    >
                                        <CheckCircle2 size={16} />
                                        Setujui
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setMode("revisi")}
                                        className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 hover:bg-orange-100"
                                    >
                                        <RotateCcw size={16} />
                                        Minta Revisi
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setMode("tolak")}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                                    >
                                        <XCircle size={16} />
                                        Tolak
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                                <h4 className="font-bold text-[#10243A]">
                                    {mode === "setujui"
                                        ? "Konfirmasi Persetujuan"
                                        : mode === "revisi"
                                        ? "Permintaan Revisi"
                                        : "Konfirmasi Penolakan"}
                                </h4>

                                <p className="mt-1 text-xs text-gray-500">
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
                                    className="mt-3 w-full rounded-lg border-gray-300 text-sm focus:border-[#10243A] focus:ring-[#10243A]"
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
                                        className="rounded-lg bg-[#10243A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b3855] disabled:cursor-not-allowed disabled:opacity-50"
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
                                        className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                                    >
                                        Batal
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* Riwayat keputusan */}
                {riwayatList.length > 0 && (
                    <section className="border-t border-gray-100 pt-5">
                        <div className="mb-3 flex items-center gap-2">
                            <Clock3 size={17} className="text-gray-500" />

                            <h4 className="text-sm font-bold text-[#10243A]">
                                Riwayat Keputusan
                            </h4>
                        </div>

                        <div className="space-y-2">
                            {riwayatList.map((riwayat) => (
                                <div
                                    key={riwayat.id}
                                    className="rounded-lg bg-gray-50 p-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-semibold text-gray-700">
                                            {statusLabel[riwayat.keputusan] ||
                                                riwayat.keputusan}
                                        </span>

                                        <span className="text-xs text-gray-400">
                                            {tanggal(riwayat.created_at)}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Oleh:{" "}
                                        {riwayat.pengguna?.username || "-"}
                                    </p>

                                    {riwayat.catatan && (
                                        <p className="mt-2 whitespace-pre-line text-sm text-gray-600">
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

            <div className="space-y-6 pb-8">

                {/* Header */}
                <div>
                    <Link
                        href="/persetujuan-alternatif"
                        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#10243A]"
                    >
                        <ArrowLeft size={16} />
                        Kembali ke Evaluasi
                    </Link>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <p className="text-sm font-semibold text-amber-600">
                                {perencanaan.kode_perencanaan ||
                                    `PR-${perencanaan.id || ""}`}
                            </p>

                            <h1 className="mt-1 text-2xl font-bold text-[#10243A]">
                                {perencanaan.nama_perencanaan ||
                                    "Detail Perencanaan Paket"}
                            </h1>

                            <p className="mt-1 text-sm text-gray-500">
                                Periksa rincian alternatif sebelum memberikan
                                keputusan persetujuan.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                            {menunggu} Menunggu Keputusan
                        </span>
                    </div>
                </div>

                {/* Informasi perencanaan */}
                <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:grid-cols-3">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                            <CalendarDays size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Tanggal Keberangkatan
                            </p>

                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {tanggal(
                                    perencanaan.tanggal_keberangkatan
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                            <Users size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Jumlah Jamaah
                            </p>

                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {perencanaan.jumlah_jamaah || 0} Jamaah
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                            <Plane size={20} />
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Maskapai
                            </p>

                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {perencanaan.penerbangan?.nama_maskapai ||
                                    "-" }
                            </p>

                            <p className="text-xs text-gray-400">
                                {perencanaan.penerbangan?.kode_penawaran || ""}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Daftar alternatif */}
                <section>
                    <div className="mb-4">
                        <h2 className="font-bold text-[#10243A]">
                            Rincian Alternatif Paket
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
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
                        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                            <p className="text-sm font-semibold text-gray-600">
                                Belum ada alternatif paket.
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Alternatif yang diajukan akan muncul di sini.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
