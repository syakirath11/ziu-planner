
import React, { useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import { ArrowLeft, Plus } from "lucide-react";

const kamar = [
    { key: "quad", label: "Quad", kapasitas: 4 },
    { key: "triple", label: "Triple", kapasitas: 3 },
    { key: "double", label: "Double", kapasitas: 2 },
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
        className: "bg-slate-100 text-slate-600",
    },
    diajukan: {
        label: "Menunggu Persetujuan",
        className: "bg-amber-100 text-amber-800",
    },
    disetujui: {
        label: "Disetujui",
        className: "bg-emerald-100 text-emerald-800",
    },
    ditolak: {
        label: "Perlu Revisi",
        className: "bg-amber-100 text-amber-800",
    },
    perlu_revisi: {
        label: "Perlu Revisi",
        className: "bg-amber-100 text-amber-800",
    },
};

function Status({ value }) {
    const item = status[value] || status.draft;

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold ${item.className}`}
        >
            {item.label}
        </span>
    );
}

function Panel({ children, className = "" }) {
    return (
        <section className={`rounded-lg border border-slate-200 bg-white p-4 sm:p-5 ${className}`}>
            {children}
        </section>
    );
}

function KartuHarga({
    item,
    alternatif,
    fokusKamar,
    hanyaPerbedaan,
}) {
    const hargaTampil = kamar.filter(({ key }) => {
        if (!hanyaPerbedaan) return true;

        const nilai = alternatif.map(
            (alternatifItem) =>
                `${alternatifItem[`total_biaya_${key}`]}|${alternatifItem[`harga_jual_${key}`]}`
        );

        return new Set(nilai).size > 1;
    });

    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-slate-700">
                    Harga Paket
                </h4>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-medium text-slate-500">
                    Per jamaah
                </span>
            </div>
            {hargaTampil.length > 0 ? (
                <div className="space-y-1.5 border-t border-slate-100 pt-2">
                    {hargaTampil.map(({ key, label, kapasitas }) => (
                        <div
                            key={key}
                            className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 ${
                                key === fokusKamar
                                    ? "bg-[var(--brand-50)]"
                                    : "bg-white"
                            }`}
                        >
                            <span
                                className={`text-[9px] font-bold ${
                                    key === fokusKamar
                                        ? "text-[var(--brand)]"
                                        : "text-slate-600"
                                }`}
                            >
                                {label}
                                <span className="ml-1 font-normal text-slate-400">
                                    ({kapasitas})
                                </span>
                            </span>
                            <span className="text-right">
                                <span className="block text-[9px] text-slate-500">
                                    Biaya {rupiah(item[`total_biaya_${key}`])}
                                </span>
                                <span className="block text-[10px] font-bold text-[var(--brand)]">
                                    Jual {rupiah(item[`harga_jual_${key}`])}
                                </span>
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="border-t border-slate-100 pt-2 text-[9px] text-slate-400">
                    Harga tipe kamar sama pada semua alternatif.
                </p>
            )}
        </div>
    );
}

// Halaman Tinjau Alternatif: sistem hanya menampilkan data alternatif secara
// berdampingan (urutan sesuai susunan Admin, tanpa skor atau peringkat).
// Admin dan Owner yang meninjau; keputusan diberikan Owner.
export default function TinjauAlternatif({ perencanaan }) {
    const { auth } = usePage().props;
    const isAdmin = String(auth?.user?.role || "").toLowerCase() === "admin";
    const baseUrl = `/paket/${perencanaan?.id}`;
    const alternatif = Array.isArray(perencanaan?.alternatif)
        ? perencanaan.alternatif
        : [];
    const penerbangan = perencanaan?.penerbangan;
    const [fokusKamar, setFokusKamar] = useState("quad");
    const [hanyaPerbedaan, setHanyaPerbedaan] = useState(false);

    const biayaHotelPerJamaah = (item, hotel) => {
        const totalKamar =
            Number(hotel[`harga_${fokusKamar}`] || 0) *
            Number(hotel.jumlah_malam || 0);
        const totalRupiah =
            String(hotel.mata_uang || "IDR").toUpperCase() === "SAR"
                ? totalKamar * Number(item.kurs_sar || 0)
                : totalKamar;
        const kapasitas =
            kamar.find((tipe) => tipe.key === fokusKamar)?.kapasitas || 1;

        return totalRupiah / kapasitas;
    };

    const hotelBerbeda = (hotel) => {
        const nilai = alternatif.map((item) => {
            const hotelAlt = (item.detail_hotel || []).find(
                (detail) => detail.jenis_lokasi === hotel.jenis_lokasi
            );

            return hotelAlt
                ? [
                      hotelAlt.nama_hotel,
                      hotelAlt[`harga_${fokusKamar}`],
                      hotelAlt.jumlah_malam,
                  ].join("|")
                : "tidak-ada";
        });

        return new Set(nilai).size > 1;
    };

    const komponenBerbeda = (komponen) => {
        const nama = String(komponen.nama_komponen || "").toLowerCase();
        const nilai = alternatif.map((item) => {
            const komponenAlt = (item.detail_komponen || []).find(
                (detail) =>
                    String(detail.nama_komponen || "").toLowerCase() === nama
            );

            return komponenAlt
                ? `${komponenAlt.nominal}|${komponenAlt.mata_uang}|${komponenAlt.satuan}`
                : "tidak-ada";
        });

        return new Set(nilai).size > 1;
    };

    // Selisih harga dihitung terhadap alternatif pertama sesuai susunan Admin,
    // bukan terhadap yang termurah, supaya tidak ada kesan peringkat.
    const altAcuan = alternatif[0];
    const hargaAcuan = Number(altAcuan?.[`harga_jual_${fokusKamar}`] || 0);

    return (
        <AdminLayout title="Tinjau Alternatif">
            <Head title="Tinjau Alternatif" />
            <div className="mx-auto w-full max-w-7xl space-y-3 pb-8">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={baseUrl}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"
                            aria-label="Kembali ke detail paket"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">
                                Tinjau Alternatif
                            </h1>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Data hotel, komponen biaya, dan harga setiap alternatif ditampilkan berdampingan.
                            </p>
                        </div>
                    </div>

                    {isAdmin && (
                        <Link
                            href={`${baseUrl}/alternatif/create`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--brand-600)]"
                        >
                            <Plus size={15} />
                            Buat Alternatif
                        </Link>
                    )}
                </header>

                <section className="rounded-lg border border-slate-200 border-l-4 border-l-[#D5A447] bg-white p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                {perencanaan.kode_perencanaan ||
                                    `PAKET-${perencanaan.id}`}
                            </p>
                            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                                {perencanaan.nama_perencanaan || "Perencanaan Paket"}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {tanggal(
                                    penerbangan?.tanggal_keberangkatan ||
                                        perencanaan.tanggal_keberangkatan
                                )}
                                {penerbangan?.tanggal_kepulangan
                                    ? ` – ${tanggal(penerbangan.tanggal_kepulangan)}`
                                    : ""}
                                {" · "}
                                {angka(perencanaan.jumlah_jamaah)} Jamaah
                                {" · "}
                                {penerbangan?.nama_maskapai || "Belum ada penerbangan"}
                                {penerbangan?.kode_penawaran
                                    ? ` (${penerbangan.kode_penawaran})`
                                    : ""}
                            </p>
                        </div>
                        {penerbangan && (
                            <div className="shrink-0 rounded-lg bg-slate-50 px-3 py-2 sm:text-right">
                                <p className="text-[10px] text-slate-400">
                                    Harga Tiket
                                </p>
                                <p className="mt-1 text-base font-bold text-[var(--brand)]">
                                    {rupiah(penerbangan.harga_tiket)} / jamaah
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-[10px] font-semibold text-slate-600">
                            Fokus Tipe Kamar:
                        </span>
                        {kamar.map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setFokusKamar(key)}
                                className={`rounded-md px-3 py-1.5 text-[10px] font-semibold transition ${
                                    fokusKamar === key
                                        ? "bg-[var(--brand)] text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-semibold text-slate-600">
                        <input
                            type="checkbox"
                            checked={hanyaPerbedaan}
                            onChange={(event) =>
                                setHanyaPerbedaan(event.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300 text-[var(--brand)] focus:ring-[var(--brand)]"
                        />
                        Tampilkan Perbedaan Saja
                    </label>
                </section>

                <section>
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-bold text-slate-800">
                                Rincian per Alternatif
                            </h2>
                            <p className="mt-1 text-[10px] text-slate-400">
                                Hotel dan harga per jamaah untuk setiap tipe kamar.
                            </p>
                        </div>
                        <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                            {alternatif.length} Alternatif
                        </span>
                    </div>

                    {alternatif.length > 0 ? (
                        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {alternatif.map((item) => {
                                const semuaHotel = Array.isArray(item.detail_hotel)
                                    ? item.detail_hotel
                                    : [];
                                const detailHotel = hanyaPerbedaan
                                    ? semuaHotel.filter(hotelBerbeda)
                                    : semuaHotel;
                                const semuaKomponen = Array.isArray(
                                    item.detail_komponen
                                )
                                    ? item.detail_komponen
                                    : [];
                                const detailKomponen = hanyaPerbedaan
                                    ? semuaKomponen.filter(komponenBerbeda)
                                    : semuaKomponen;
                                const bisaEdit =
                                    isAdmin &&
                                    ["draft", "ditolak", "perlu_revisi"].includes(
                                        item.status_persetujuan
                                    );
                                const hargaJual = Number(
                                    item[`harga_jual_${fokusKamar}`] || 0
                                );

                                return (
                                    <div
                                        key={item.id}
                                        className="flex h-full min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300"
                                    >
                                        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                                            <div className="min-w-0">
                                                <h3 className="text-sm font-bold text-slate-900">
                                                    {item.nama_alternatif}
                                                </h3>
                                                <p className="mt-0.5 text-[10px] text-slate-500">
                                                    Kurs SAR:{" "}
                                                    {rupiah(item.kurs_sar || 0)}
                                                </p>
                                            </div>
                                            <Status value={item.status_persetujuan} />
                                        </div>

                                        {item.deskripsi && (
                                            <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                                                {item.deskripsi}
                                            </p>
                                        )}

                                        {detailHotel.length > 0 ? (
                                            <div className="mt-3 space-y-2">
                                                {detailHotel.map((hotel, hotelIndex) => (
                                                    <div
                                                        key={hotel.id ?? hotelIndex}
                                                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-100 bg-[#FFFBF2] px-2.5 py-2"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-[9px] font-semibold text-slate-500">
                                                                Hotel {hotel.jenis_lokasi} ({angka(hotel.jumlah_malam)} Malam)
                                                            </p>
                                                            <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-800">
                                                                {hotel.nama_hotel ||
                                                                    hotel.penawaran_hotel?.nama_hotel ||
                                                                    "-"}
                                                            </p>
                                                        </div>
                                                        <p className="shrink-0 text-[9px] font-bold text-slate-700">
                                                            {rupiah(
                                                                biayaHotelPerJamaah(
                                                                    item,
                                                                    hotel
                                                                )
                                                            )}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="mt-3 rounded-lg bg-slate-50 p-3 text-[10px] text-slate-500">
                                                {hanyaPerbedaan
                                                    ? "Tidak ada perbedaan hotel untuk tipe kamar ini."
                                                    : "Belum ada hotel yang dipilih."}
                                            </p>
                                        )}

                                        <div className="mt-3">
                                            <h4 className="mb-1.5 text-[10px] font-bold text-slate-700">
                                                Komponen Biaya
                                            </h4>
                                            {detailKomponen.length > 0 ? (
                                                <div className="space-y-1">
                                                    {detailKomponen.map(
                                                        (komponen, index) => (
                                                            <div
                                                                key={
                                                                    komponen.id ??
                                                                    `${komponen.nama_komponen}-${index}`
                                                                }
                                                                className="flex items-start justify-between gap-2 text-[9px]"
                                                            >
                                                                <span className="min-w-0 text-slate-600">
                                                                    {komponen.nama_komponen}
                                                                    {komponen.satuan === "per_grup" ? " (per grup)" : ""}
                                                                </span>
                                                                <span className="shrink-0 font-semibold text-slate-700">
                                                                    {angka(
                                                                        komponen.nominal
                                                                    )}{" "}
                                                                    {komponen.mata_uang ||
                                                                        "IDR"}
                                                                </span>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-[9px] text-slate-400">
                                                    {hanyaPerbedaan
                                                        ? "Tidak ada perbedaan komponen biaya."
                                                        : "Belum ada komponen biaya."}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mt-3">
                                            <KartuHarga
                                                item={item}
                                                alternatif={alternatif}
                                                fokusKamar={fokusKamar}
                                                hanyaPerbedaan={hanyaPerbedaan}
                                            />
                                        </div>

                                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                                            <span className="text-[10px] text-slate-500">
                                                {item.id === altAcuan?.id || !hargaAcuan || !hargaJual
                                                    ? ""
                                                    : `Selisih dari ${altAcuan.nama_alternatif}: ${hargaJual - hargaAcuan >= 0 ? "+" : "−"} ${rupiah(Math.abs(hargaJual - hargaAcuan))}`}
                                            </span>
                                            <div className="flex gap-1.5">
                                                {bisaEdit && (
                                                    <Link
                                                        href={`${baseUrl}/alternatif/${item.id}/edit`}
                                                        className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[9px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                                    >
                                                        Edit
                                                    </Link>
                                                )}
                                                <Link
                                                    href={baseUrl}
                                                    className="rounded-md border border-[var(--brand)]/30 px-2.5 py-1.5 text-[9px] font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-50)]"
                                                >
                                                    Lihat Detail
                                                </Link>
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

                    <p className="mt-3 text-[11px] text-slate-500">
                        Data ditampilkan sesuai urutan susunan Admin, tanpa skor atau peringkat.
                        Keputusan atas setiap alternatif diberikan oleh Owner.
                    </p>
                </section>
            </div>
        </AdminLayout>
    );
}
