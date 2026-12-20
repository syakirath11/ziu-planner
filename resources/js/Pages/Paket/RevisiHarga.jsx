import React, { useMemo, useState } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    FileText,
    Hotel,
    Plane,
    Save,
    Send,
    Users,
    Wallet,
} from "lucide-react";

const KAMAR = [
    { key: "quad", label: "Quad", kapasitas: 4 },
    { key: "triple", label: "Triple", kapasitas: 3 },
    { key: "double", label: "Double", kapasitas: 2 },
];

const STATUS = {
    aktif: { label: "Aktif", className: "bg-emerald-100 text-emerald-700" },
    arsip: { label: "Arsip", className: "bg-slate-100 text-slate-600" },
    draft: { label: "Draft", className: "bg-[var(--brand-100)] text-[var(--brand)]" },
    diajukan: { label: "Diajukan", className: "bg-amber-100 text-amber-700" },
    ditolak: { label: "Ditolak", className: "bg-rose-100 text-rose-700" },
};

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const formatAngka = (value) =>
    new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 2,
    }).format(Number(value) || 0);

const formatTanggal = (value) => {
    if (!value) return "-";

    const [year, month, day] = String(value).slice(0, 10).split("-");
    const date = new Date(Number(year), Number(month) - 1, Number(day));

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          });
};

const lokasiSesuai = (lokasiHotel, lokasiTujuan) => {
    const lokasi = String(lokasiHotel || "").toLowerCase();

    return lokasiTujuan === "Makkah"
        ? ["makkah", "mekkah", "mekah"].some((kata) => lokasi.includes(kata))
        : ["madinah", "medina"].some((kata) => lokasi.includes(kata));
};

const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[var(--brand)] focus:ring-4 focus:ring-[var(--brand)]/10";

function StatusBadge({ status }) {
    const item = STATUS[status] || STATUS.draft;

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${item.className}`}>
            {item.label}
        </span>
    );
}

function HargaCards({ harga, aktif }) {
    return (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {KAMAR.map(({ key, label, kapasitas }) => {
                const delta = Number(harga?.[key] || 0) - Number(aktif?.[key] || 0);

                return (
                    <div
                        key={key}
                        className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                                {label} · {kapasitas} orang/kamar
                            </p>
                            <span className="text-[8px] text-slate-400">
                                per jamaah
                            </span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-[var(--brand)]">
                            {formatRupiah(harga?.[key])}
                        </p>
                        {aktif && (
                            <p
                                className={`mt-1 text-[9px] font-semibold ${
                                    delta > 0
                                        ? "text-rose-600"
                                        : delta < 0
                                          ? "text-emerald-700"
                                          : "text-slate-400"
                                }`}
                            >
                                {delta === 0
                                ? "Tidak berubah dari versi aktif"
                                : `${delta > 0 ? "+" : ""}${formatRupiah(delta)} dari versi aktif`}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function SectionTitle({ icon: Icon, title, description }) {
    return (
        <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-50)] text-[var(--brand)]">
                <Icon size={17} />
            </span>
            <div>
                <h2 className="text-sm font-bold text-[var(--brand-dark)]">{title}</h2>
                {description && (
                    <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                )}
            </div>
        </div>
    );
}

export default function RevisiHarga({
    perencanaan,
    alternatif,
    snapshotAktif,
    riwayat = [],
    draft,
    hotelTersedia = [],
    hotelFormAwal = [],
}) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";
    const isOwner = auth?.user?.role === "owner";
    const baseUrl = `/paket/${perencanaan.id}/alternatif/${alternatif.id}/revisi-harga`;
    const existing = draft?.data_revisi || {};
    const initialHotels = existing.hotel_form || hotelFormAwal;
    const hotelAwal = ["Makkah", "Madinah"].map(
        (lokasi) =>
            initialHotels.find((hotel) => hotel.jenis_lokasi === lokasi) || {
                id_penawaran_hotel: "",
                jenis_lokasi: lokasi,
                periode_index: "",
                jumlah_malam: lokasi === "Makkah" ? 5 : 4,
            }
    );
    const form = useForm({
        kategori_revisi: existing.kategori_revisi || "Kenaikan Harga Tiket Pesawat",
        tanggal_berlaku:
            existing.tanggal_berlaku ||
            new Date(
                Date.now() - new Date().getTimezoneOffset() * 60000
            )
                .toISOString()
                .slice(0, 10),
        alasan: existing.alasan || "",
        harga_tiket:
            existing.harga_tiket ??
            snapshotAktif?.harga_tiket ??
            perencanaan.penerbangan?.harga_tiket ??
            "",
        kurs_sar: existing.kurs_sar ?? snapshotAktif?.kurs_sar ?? 4900,
        hotel: hotelAwal,
    });
    const [filterRiwayat, setFilterRiwayat] = useState("semua");

    const hitungHarga = (tipe, kapasitas) => {
        let total = Number(form.data.harga_tiket) || 0;

        form.data.hotel.forEach((pilihan) => {
            const hotel = hotelTersedia.find(
                (item) => String(item.id) === String(pilihan.id_penawaran_hotel)
            );
            const periode = hotel?.data_periode_harga?.find(
                (item, index) =>
                    String(item.periode_index ?? index) ===
                    String(pilihan.periode_index)
            );

            if (!hotel || !periode) return;

            const biayaKamar =
                Number(periode[tipe] || 0) * Number(pilihan.jumlah_malam || 0);
            total +=
                (String(hotel.mata_uang || "SAR").toUpperCase() === "SAR"
                    ? biayaKamar * (Number(form.data.kurs_sar) || 0)
                    : biayaKamar) / kapasitas;
        });

        (snapshotAktif?.komponen || []).forEach((komponen) => {
            const nominal = Number(komponen.nominal) || 0;
            total +=
                String(komponen.mata_uang || "IDR").toUpperCase() === "SAR"
                    ? nominal * (Number(form.data.kurs_sar) || 0)
                    : nominal;
        });

        return Math.ceil(total / 100000) * 100000;
    };

    const hargaUsulan = useMemo(
        () =>
            Object.fromEntries(
                KAMAR.map(({ key, kapasitas }) => [
                    key,
                    hitungHarga(key, kapasitas),
                ])
            ),
        [
            form.data.harga_tiket,
            form.data.kurs_sar,
            form.data.hotel,
            hotelTersedia,
            snapshotAktif,
        ]
    );

    const submit = (aksi) => {
        if (
            aksi === "terapkan" &&
            !window.confirm(
                `Terapkan revisi v${versiForm}? Harga jual paket langsung diganti dengan harga baru, versi lama disimpan di riwayat.`
            )
        ) {
            return;
        }

        form.transform((data) => ({ ...data, aksi }));
        form.post(baseUrl, { preserveScroll: true });
    };

    const ubahHotel = (index, field, value) => {
        const hotel = [...form.data.hotel];
        hotel[index] = { ...hotel[index], [field]: value };

        if (field === "id_penawaran_hotel") {
            const pilihan = hotelTersedia.find(
                (item) => String(item.id) === String(value)
            );
            const departure = String(perencanaan.tanggal_keberangkatan || "").slice(
                0,
                10
            );
            const cocok = pilihan?.data_periode_harga?.find(
                (periode) =>
                    periode.mulai <= departure && departure <= periode.akhir
            );
            hotel[index].periode_index =
                cocok?.periode_index ?? pilihan?.data_periode_harga?.[0]?.periode_index ?? "";
        }

        form.setData("hotel", hotel);
    };

    const versiAktif =
        riwayat.find((item) => item.status === "aktif") ||
        riwayat.find((item) => item.versi === 1);
    const versiTertinggi = Math.max(
        1,
        ...riwayat.map((item) => Number(item.versi) || 1)
    );
    const versiForm = draft?.versi || versiTertinggi + 1;
    const hargaAktif = snapshotAktif?.harga_jual || {};
    const historyChart = [...riwayat]
        .filter((item) => item.status === "aktif" || item.status === "arsip")
        .sort((a, b) => a.versi - b.versi)
        .slice(-3);
    const riwayatTampil = riwayat.filter((item) => {
        if (filterRiwayat === "disetujui") {
            return item.status === "aktif" || item.status === "arsip";
        }

        if (filterRiwayat === "draft") {
            return ["draft", "diajukan", "ditolak"].includes(item.status);
        }

        return true;
    });
    const hargaMaksimum = Math.max(
        1,
        ...historyChart.map((item) => Number(item.harga_jual_quad) || 0)
    );

    return (
        <AdminLayout title="Revisi Paket & Riwayat Harga">
            <Head title="Revisi Paket & Riwayat Harga" />

            <main className="mx-auto max-w-7xl space-y-4 pb-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={`/paket/${perencanaan.id}`}
                            aria-label="Kembali ke detail paket"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div>
                            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                                Perencanaan Paket
                            </p>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                Revisi Paket &amp; Riwayat Harga
                            </h1>
                        </div>
                    </div>
                    <StatusBadge status={versiAktif?.status || "aktif"} />
                </div>

                <section className="overflow-hidden rounded-lg border border-slate-200 border-l-4 border-l-[#D5A447] bg-white">
                    <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:items-center">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">
                                    {perencanaan.kode_perencanaan || `PKT-${perencanaan.id}`}
                                </span>
                                <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700">
                                    Aktif · v{versiAktif?.versi || 1}
                                </span>
                            </div>
                            <h2 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
                                {perencanaan.nama_perencanaan} — {alternatif.nama_alternatif}
                            </h2>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-slate-500">
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarDays size={13} />
                                    {formatTanggal(perencanaan.tanggal_keberangkatan)}
                                    {perencanaan.penerbangan?.tanggal_kepulangan
                                        ? ` – ${formatTanggal(perencanaan.penerbangan.tanggal_kepulangan)}`
                                        : ""}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Plane size={13} />
                                    {perencanaan.penerbangan?.nama_maskapai || "-"}
                                    {perencanaan.penerbangan?.kode_penawaran
                                        ? ` (${perencanaan.penerbangan.kode_penawaran})`
                                        : ""}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Users size={13} />
                                    {formatAngka(perencanaan.jumlah_jamaah)} Jamaah
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Wallet size={13} />
                                    Tiket{" "}
                                    {formatRupiah(
                                        snapshotAktif?.harga_tiket ??
                                            perencanaan.penerbangan?.harga_tiket
                                    )}{" "}
                                    / jamaah
                                </span>
                            </div>
                            <p className="mt-2 text-[9px] text-slate-400">
                                Berlaku sejak {formatTanggal(versiAktif?.tanggal_berlaku)}
                            </p>
                        </div>
                        <div className="min-w-0 rounded-lg bg-slate-50 p-3">
                            <p className="mb-2 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                                Harga Jual Versi Aktif · per jamaah
                            </p>
                            <HargaCards harga={hargaAktif} />
                        </div>
                    </div>
                </section>

                {isAdmin && (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            submit("terapkan");
                        }}
                        className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]"
                    >
                        <div className="space-y-4">
                            <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                                <SectionTitle
                                    icon={FileText}
                                    title={`Buat Revisi Paket (v${versiForm})`}
                                    description="Isi perubahan dan alasannya. Setelah diterapkan, harga jual paket langsung diperbarui."
                                />
                                <div className="mb-4 flex items-center gap-2 rounded-lg bg-[var(--brand-50)] px-3 py-2 text-[10px] text-[var(--brand)]">
                                    <FileText size={13} className="shrink-0" />
                                    Revisi disimpan sebagai versi baru; versi sebelumnya tetap tercatat di riwayat.
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                                            Kategori Revisi
                                        </label>
                                        <select
                                            value={form.data.kategori_revisi}
                                            onChange={(event) =>
                                                form.setData(
                                                    "kategori_revisi",
                                                    event.target.value
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option>Kenaikan Harga Tiket Pesawat</option>
                                            <option>Perubahan Kurs SAR</option>
                                            <option>Perubahan Harga Hotel</option>
                                            <option>Penyesuaian Biaya Lainnya</option>
                                        </select>
                                        <p className="mt-1 text-[9px] text-slate-400">
                                            Pilih penyebab utama perubahan harga.
                                        </p>
                                        {form.errors.kategori_revisi && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {form.errors.kategori_revisi}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                                            Tanggal Berlaku
                                        </label>
                                        <input
                                            type="date"
                                            value={form.data.tanggal_berlaku}
                                            onChange={(event) =>
                                                form.setData(
                                                    "tanggal_berlaku",
                                                    event.target.value
                                                )
                                            }
                                            className={inputClass}
                                        />
                                        <p className="mt-1 text-[9px] text-slate-400">
                                            Tanggal mulai berlakunya harga baru jika disetujui.
                                        </p>
                                        {form.errors.tanggal_berlaku && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {form.errors.tanggal_berlaku}
                                            </p>
                                        )}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                                            Alasan Perubahan <span className="text-rose-600">*</span>
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.data.alasan}
                                            onChange={(event) =>
                                                form.setData("alasan", event.target.value)
                                            }
                                            placeholder="Jelaskan alasan perubahan harga..."
                                            className={inputClass}
                                        />
                                        {form.errors.alasan && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {form.errors.alasan}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                                <SectionTitle
                                    icon={Wallet}
                                    title="Parameter Harga yang Direvisi"
                                    description="Perubahan tiket, kurs, dan hotel akan menghitung ulang estimasi harga jual."
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                                            Harga Tiket / Jamaah (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={form.data.harga_tiket}
                                            onChange={(event) =>
                                                form.setData(
                                                    "harga_tiket",
                                                    event.target.value
                                                )
                                            }
                                            className={inputClass}
                                        />
                                        <p className="mt-1 text-[9px] text-slate-400">
                                            Harga tiket untuk satu orang.
                                        </p>
                                        {form.errors.harga_tiket && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {form.errors.harga_tiket}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                                            Nilai Tukar SAR
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={form.data.kurs_sar}
                                                onChange={(event) =>
                                                    form.setData(
                                                        "kurs_sar",
                                                        event.target.value
                                                    )
                                                }
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>
                                        <p className="mt-1 text-[9px] text-slate-400">
                                            Nilai Rupiah untuk 1 SAR.
                                        </p>
                                        {form.errors.kurs_sar && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {form.errors.kurs_sar}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                                <SectionTitle
                                    icon={Hotel}
                                    title="Akomodasi Hotel"
                                    description="Pilih hotel, periode tarif, dan jumlah malam untuk versi revisi."
                                />
                                <div className="grid gap-3 xl:grid-cols-2">
                                    {["Makkah", "Madinah"].map((lokasi, index) => {
                                        const pilihan = form.data.hotel[index];
                                        const daftarHotel = hotelTersedia.filter(
                                            (hotel) =>
                                                lokasiSesuai(hotel.lokasi_hotel, lokasi)
                                        );
                                        const hotelTerpilih = hotelTersedia.find(
                                            (hotel) =>
                                                String(hotel.id) ===
                                                String(pilihan.id_penawaran_hotel)
                                        );

                                        return (
                                            <div
                                                key={lokasi}
                                                className="rounded-lg border border-slate-200 bg-white p-3.5"
                                            >
                                                <div className="mb-3 flex items-center justify-between">
                                                    <h3 className="text-xs font-bold text-[var(--brand-dark)]">
                                                        Hotel {lokasi}
                                                    </h3>
                                                    <span className="rounded-full bg-[var(--brand-50)] px-2.5 py-1 text-[9px] font-semibold text-[var(--brand)]">
                                                        {lokasi}
                                                    </span>
                                                </div>
                                                <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                                                    Penawaran Hotel
                                                </label>
                                                <select
                                                    value={pilihan.id_penawaran_hotel}
                                                    onChange={(event) =>
                                                        ubahHotel(
                                                            index,
                                                            "id_penawaran_hotel",
                                                            event.target.value
                                                        )
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="">
                                                        Pilih hotel {lokasi}
                                                    </option>
                                                    {daftarHotel.map((hotel) => (
                                                        <option
                                                            key={hotel.id}
                                                            value={hotel.id}
                                                        >
                                                            {hotel.nama_hotel} ·{" "}
                                                            {hotel.nama_vendor}
                                                        </option>
                                                    ))}
                                                </select>
                                                {form.errors[`hotel.${index}.id_penawaran_hotel`] && (
                                                    <p className="mt-1 text-xs text-rose-600">
                                                        {form.errors[`hotel.${index}.id_penawaran_hotel`]}
                                                    </p>
                                                )}
                                                <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px]">
                                                    <div>
                                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                                                            Periode Harga
                                                        </label>
                                                        <select
                                                            value={pilihan.periode_index}
                                                            onChange={(event) =>
                                                                ubahHotel(
                                                                    index,
                                                                    "periode_index",
                                                                    event.target.value
                                                                )
                                                            }
                                                            disabled={!hotelTerpilih}
                                                            className={inputClass}
                                                        >
                                                            <option value="">
                                                                Pilih periode
                                                            </option>
                                                            {(
                                                                hotelTerpilih?.data_periode_harga ||
                                                                []
                                                            ).map((periode, periodeIndex) => (
                                                                <option
                                                                    key={periode.periode_index ?? periodeIndex}
                                                                    value={periode.periode_index ?? periodeIndex}
                                                                >
                                                                    {formatTanggal(periode.mulai)} –{" "}
                                                                    {formatTanggal(periode.akhir)} · Quad{" "}
                                                                    {hotelTerpilih.mata_uang}{" "}
                                                                    {formatAngka(periode.quad)} / malam
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {form.errors[`hotel.${index}.periode_index`] && (
                                                            <p className="mt-1 text-xs text-rose-600">
                                                                {form.errors[`hotel.${index}.periode_index`]}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                                                            Jumlah Malam
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            value={pilihan.jumlah_malam}
                                                            onChange={(event) =>
                                                                ubahHotel(
                                                                    index,
                                                                    "jumlah_malam",
                                                                    event.target.value
                                                                )
                                                            }
                                                            className={inputClass}
                                                        />
                                                    </div>
                                                </div>
                                                {hotelTerpilih && (
                                                    <p className="mt-2 text-[10px] text-slate-500">
                                                        {hotelTerpilih.nama_hotel} ·{" "}
                                                        {hotelTerpilih.mata_uang}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {form.errors.hotel && (
                                    <p className="mt-3 text-xs text-rose-600">
                                        {form.errors.hotel}
                                    </p>
                                )}
                            </section>
                        </div>

                        <aside className="lg:sticky lg:top-5">
                            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                                <div className="bg-[var(--brand)] p-4 text-white">
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs font-bold uppercase tracking-wider text-white">
                                            Estimasi Harga Baru
                                        </p>
                                        <Wallet size={17} className="text-[var(--brand-200)]" />
                                    </div>
                                    <p className="mt-1 text-[10px] text-slate-300">
                                        Per jamaah, dibulatkan ke atas setiap Rp 100.000.
                                    </p>
                                </div>
                                <div className="space-y-2 p-4">
                                    {KAMAR.map(({ key, label, kapasitas }) => {
                                        const difference =
                                            hargaUsulan[key] -
                                            Number(hargaAktif[key] || 0);

                                        return (
                                            <div
                                                key={key}
                                                className={`rounded-lg border p-3 ${
                                                    key === "quad"
                                                        ? "border-[var(--brand)]/20 bg-[var(--brand-50)]"
                                                        : "border-slate-200 bg-white"
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span>
                                                        <span className="block text-xs font-semibold text-slate-700">
                                                            {label}
                                                        </span>
                                                        <span className="text-[9px] text-slate-400">
                                                            {kapasitas} orang per kamar
                                                        </span>
                                                    </span>
                                                    <span className="text-right">
                                                        <span className="block text-sm font-bold text-[var(--brand)]">
                                                            {formatRupiah(hargaUsulan[key])}
                                                        </span>
                                                        <span className="text-[9px] text-slate-400">
                                                            per jamaah
                                                        </span>
                                                    </span>
                                                </div>
                                                <p
                                                    className={`mt-1 text-right text-[10px] font-semibold ${
                                                        difference > 0
                                                            ? "text-rose-600"
                                                            : difference < 0
                                                              ? "text-emerald-700"
                                                              : "text-slate-400"
                                                    }`}
                                                >
                                                    {difference > 0 ? "+" : ""}
                                                    {formatRupiah(difference)}{" "}
                                                    {difference === 0
                                                        ? "tidak berubah"
                                                        : `dibanding v${versiAktif?.versi || 1}`}
                                                </p>
                                            </div>
                                        );
                                    })}
                                    <div className="rounded-lg bg-slate-50 p-3 text-[10px] leading-relaxed text-slate-500">
                                        Estimasi menghitung tiket, hotel, kurs SAR, dan komponen biaya versi aktif.
                                    </div>
                                    {isOwner ? null : (
                                        <>
                                            <button
                                                type="button"
                                                disabled={form.processing}
                                                onClick={() => submit("draft")}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                            >
                                                <Save size={14} />
                                                Simpan Draft
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={form.processing}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)] disabled:opacity-50"
                                            >
                                                <Send size={14} />
                                                {form.processing
                                                    ? "Menyimpan..."
                                                    : "Simpan & Terapkan Harga"}
                                            </button>
                                            {form.errors.aksi && (
                                                <p className="text-xs text-rose-600">
                                                    {form.errors.aksi}
                                                </p>
                                            )}
                                        </>
                                    )}
                                    <Link
                                        href={`/paket/${perencanaan.id}`}
                                        className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                                    >
                                        Batal
                                    </Link>
                                </div>
                            </section>
                        </aside>
                    </form>
                )}

                {isOwner && (
                    <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-500">
                        <AlertCircle size={15} className="mt-0.5 shrink-0" />
                        Revisi harga diterapkan langsung oleh Admin. Anda menerima notifikasi setiap kali harga paket berubah, dan semua perubahan tercatat di riwayat di bawah.
                    </div>
                )}

                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Riwayat Harga &amp; Versi Paket
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Catatan perubahan harga dan keputusan persetujuan.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                            {[
                                ["semua", "Semua"],
                                ["disetujui", "Pernah Berlaku"],
                                ["draft", "Belum Aktif"],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setFilterRiwayat(value)}
                                    className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition ${
                                        filterRiwayat === value
                                            ? "bg-[var(--brand)] text-white"
                                            : "text-slate-500 hover:bg-white"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-xs">
                            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Versi &amp; Tanggal</th>
                                    <th className="px-4 py-3">Alasan Perubahan</th>
                                    <th className="px-4 py-3">Quad / Jamaah</th>
                                    <th className="px-4 py-3">Triple / Jamaah</th>
                                    <th className="px-4 py-3">Double / Jamaah</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {riwayatTampil.map((item) => {
                                    const versiSebelumnya = riwayat.find(
                                        (versi) => versi.versi === item.versi - 1
                                    );

                                    return (
                                    <tr key={item.id || `versi-${item.versi}`}>
                                        <td className="px-4 py-3">
                                            <p className="font-bold text-slate-700">
                                                v{item.versi}
                                            </p>
                                            <p className="mt-0.5 text-[10px] text-slate-400">
                                                {formatTanggal(item.tanggal_berlaku)}
                                            </p>
                                        </td>
                                        <td className="max-w-[260px] px-4 py-3">
                                            <p className="font-medium text-slate-700">
                                                {item.kategori_revisi}
                                            </p>
                                            <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                                {item.alasan}
                                            </p>
                                            <p className="mt-1 text-[9px] text-slate-400">
                                                Oleh {item.pengguna || "—"}
                                                {item.penyetuju
                                                    ? ` · Diterapkan ${item.penyetuju}`
                                                    : ""}
                                            </p>
                                            {item.catatan_keputusan && (
                                                <p className="mt-1 text-[10px] text-rose-600">
                                                    Catatan: {item.catatan_keputusan}
                                                </p>
                                            )}
                                        </td>
                                        {KAMAR.map(({ key }) => {
                                            const harga = Number(item[`harga_jual_${key}`] || 0);
                                            const hargaSebelumnya = Number(
                                                versiSebelumnya?.[`harga_jual_${key}`] || 0
                                            );
                                            const perubahan = harga - hargaSebelumnya;

                                            return (
                                                <td
                                                    key={key}
                                                    className="px-4 py-3 font-semibold text-slate-700"
                                                >
                                                    <p>{formatRupiah(harga)}</p>
                                                    {versiSebelumnya && (
                                                        <p
                                                            className={`mt-0.5 text-[9px] ${
                                                                perubahan > 0
                                                                    ? "text-rose-600"
                                                                    : perubahan < 0
                                                                      ? "text-emerald-700"
                                                                      : "text-slate-400"
                                                            }`}
                                                        >
                                                            {perubahan > 0 ? "+" : ""}
                                                            {formatRupiah(perubahan)}
                                                        </p>
                                                    )}
                                                </td>
                                            );
                                        })}
                                        <td className="px-4 py-3">
                                            <StatusBadge status={item.status} />
                                        </td>
                                    </tr>
                                    );
                                })}
                                {riwayatTampil.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-xs text-slate-500"
                                        >
                                            Tidak ada riwayat pada filter ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Pergerakan Harga Quad · per jamaah
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Perubahan harga jual dari versi ke versi.
                            </p>
                        </div>
                        {historyChart.length > 1 && (
                            <span className="text-[10px] font-semibold text-slate-500">
                                {formatRupiah(
                                    Number(historyChart.at(-1).harga_jual_quad) -
                                        Number(historyChart[0].harga_jual_quad)
                                )}{" "}
                                sejak v{historyChart[0].versi}
                            </span>
                        )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {historyChart.map((item) => (
                            <div
                                key={item.id || `chart-${item.versi}`}
                                className={`rounded-lg border p-3 ${
                                    item.status === "aktif"
                                        ? "border-[var(--brand)]/20 bg-[var(--brand-50)]"
                                        : "border-slate-200 bg-slate-50/60"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[10px] font-semibold text-slate-500">
                                        v{item.versi} · {formatTanggal(item.tanggal_berlaku)}
                                    </p>
                                    <StatusBadge status={item.status} />
                                </div>
                                <p className="mt-2 text-sm font-bold text-[var(--brand)]">
                                    {formatRupiah(item.harga_jual_quad)}
                                </p>
                                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full rounded-full bg-[var(--brand)]"
                                        style={{
                                            width: `${Math.min(
                                                100,
                                                (Number(item.harga_jual_quad || 0) /
                                                    hargaMaksimum) *
                                                    100
                                            )}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </AdminLayout>
    );
}
