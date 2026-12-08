
import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Plane,
    CalendarDays,
    Users,
    Ticket,
    Save,
    CheckCircle2,
    Clock3,
    ArrowRight,
    FileText,
    Hotel,
} from "lucide-react";

const tanggal = (value) => {
    if (!value) return "-";

    return new Date(
        value.substring(0, 10) + "T00:00:00"
    ).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const rupiah = (value) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value));
};

const ErrorText = ({ children }) =>
    children ? (
        <p className="mt-1 text-xs font-medium text-red-500">
            {children}
        </p>
    ) : null;

const aksen = [
    "border-l-blue-500",
    "border-l-violet-500",
    "border-l-emerald-500",
    "border-l-orange-500",
];

export default function Create({
    penerbangan = [],
    hotelTersedia = [],
}) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm({
        nama_perencanaan: "",
        tanggal_keberangkatan: "",
        jumlah_jamaah: "",
        id_penawaran_penerbangan: "",
        catatan: "",
    });

    const selectedFlight = penerbangan.find(
        (item) =>
            String(item.id) ===
            String(data.id_penawaran_penerbangan)
    );

    const pilihPenerbangan = (item) => {
        setData((current) => ({
            ...current,
            id_penawaran_penerbangan: String(item.id),
            tanggal_keberangkatan:
                item.tanggal_keberangkatan || "",
            jumlah_jamaah: current.jumlah_jamaah
                ? String(
                      Math.min(
                          Number(current.jumlah_jamaah),
                          Number(item.jumlah_seat || 0)
                      )
                  )
                : "",
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post("/paket");
    };

    return (
        <>
            <Head title="Buat Paket Umroh" />

            <div className="mx-auto max-w-6xl space-y-5 pb-8">

                {/* HEADER */}
                <div>
                    <Link
                        href="/paket"
                        className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#10243A]"
                    >
                        <ArrowLeft size={15} />
                        Kembali ke Daftar Paket
                    </Link>

                    <div className="mt-4">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600">
                            <span className="h-1 w-6 rounded-full bg-amber-500" />
                            Manajemen Paket Umroh
                        </div>

                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#10243A]">
                            Buat Paket Baru
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Tentukan nama paket dan penerbangan sebagai dasar penyusunan isi paket.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-5">

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                        <div className="space-y-5 lg:col-span-2">

                            {/* IDENTITAS PAKET */}
                            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10243A] text-amber-400">
                                        <FileText size={17} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#10243A]">
                                            Informasi Paket
                                        </h2>
                                        <p className="text-xs text-slate-400">
                                            Identitas dasar paket umroh
                                        </p>
                                    </div>
                                </div>

                                <div className="p-5">
                                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                                        Nama Paket <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={data.nama_perencanaan}
                                        onChange={(e) =>
                                            setData(
                                                "nama_perencanaan",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Contoh: Umroh Awal Tahun 2027"
                                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10"
                                    />

                                    <ErrorText>
                                        {errors.nama_perencanaan}
                                    </ErrorText>
                                </div>
                            </section>

                            {/* PILIH PENERBANGAN */}
                            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10243A] text-amber-400">
                                            <Plane size={18} />
                                        </div>

                                        <div>
                                            <h2 className="text-sm font-bold text-[#10243A]">
                                                Pilih Penerbangan
                                            </h2>
                                            <p className="text-xs text-slate-400">
                                                Pilih satu penawaran penerbangan
                                            </p>
                                        </div>
                                    </div>

                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                                        {penerbangan.length} Penawaran
                                    </span>
                                </div>

                                <div className="space-y-2.5 p-4">
                                    {penerbangan.length > 0 ? (
                                        penerbangan.map((item, index) => {
                                            const active =
                                                String(data.id_penawaran_penerbangan) ===
                                                String(item.id);

                                            return (
                                                <button
                                                    type="button"
                                                    key={item.id}
                                                    onClick={() =>
                                                        pilihPenerbangan(item)
                                                    }
                                                    className={`w-full rounded-lg border border-l-4 p-3.5 text-left transition ${
                                                        active
                                                            ? "border-amber-400 border-l-amber-500 bg-amber-50/70 ring-1 ring-amber-200"
                                                            : `border-slate-200 ${aksen[index % aksen.length]} hover:bg-slate-50`
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div
                                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                                                    active
                                                                        ? "bg-[#10243A] text-amber-400"
                                                                        : "bg-slate-100 text-slate-500"
                                                                }`}
                                                            >
                                                                <Plane size={18} />
                                                            </div>

                                                            <div className="min-w-0">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <h3 className="text-sm font-bold text-slate-800">
                                                                        {item.nama_maskapai}
                                                                    </h3>

                                                                    {active && (
                                                                        <span className="flex items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                                                                            <CheckCircle2 size={11} />
                                                                            DIPILIH
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <p className="mt-0.5 text-xs text-slate-400">
                                                                    {item.kode_penawaran || "Tanpa kode penawaran"}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="shrink-0 text-right">
                                                            <p className="text-[10px] text-slate-400">
                                                                Harga tiket
                                                            </p>
                                                            <p className="mt-0.5 text-sm font-bold text-[#10243A]">
                                                                {rupiah(item.harga_tiket)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3 sm:grid-cols-4">
                                                        <div>
                                                            <p className="text-[10px] text-slate-400">
                                                                Berangkat
                                                            </p>
                                                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                                                {tanggal(item.tanggal_keberangkatan)}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[10px] text-slate-400">
                                                                Kepulangan
                                                            </p>
                                                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                                                {tanggal(item.tanggal_kepulangan)}
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[10px] text-slate-400">
                                                                Durasi
                                                            </p>
                                                            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                                                                <Clock3 size={12} />
                                                                {item.durasi_hari || "-"} hari
                                                            </p>
                                                        </div>

                                                        <div>
                                                            <p className="text-[10px] text-slate-400">
                                                                Kapasitas
                                                            </p>
                                                            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                                                <Users size={12} />
                                                                {item.jumlah_seat ?? 0} seat
                                                            </p>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })
                                    ) : (
                                        <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center">
                                            <Plane className="mx-auto text-slate-400" size={25} />

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                Belum ada penawaran penerbangan
                                            </p>

                                            <Link
                                                href="/penerbangan"
                                                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                                            >
                                                Buka menu penerbangan
                                                <ArrowRight size={13} />
                                            </Link>
                                        </div>
                                    )}

                                    <ErrorText>
                                        {errors.id_penawaran_penerbangan}
                                    </ErrorText>
                                </div>
                            </section>

                            {/* PERIODE HARGA HOTEL */}
                            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10243A] text-amber-400">
                                        <Hotel size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#10243A]">
                                            Periode Harga Hotel
                                        </h2>
                                        <p className="text-xs text-slate-400">
                                            Periode harga berdasarkan tanggal keberangkatan
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4 p-5">

                                    {!selectedFlight ? (
                                        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                                            <CalendarDays
                                                className="mx-auto text-slate-400"
                                                size={23}
                                            />

                                            <p className="mt-2 text-sm font-semibold text-slate-600">
                                                Pilih penerbangan terlebih dahulu
                                            </p>

                                            <p className="mt-1 text-xs text-slate-400">
                                                Periode harga hotel akan dicocokkan dengan tanggal keberangkatan.
                                            </p>
                                        </div>
                                    ) : hotelTersedia.length > 0 ? (
                                        hotelTersedia.map((hotel) => {
                                            const tanggalBerangkat =
                                                selectedFlight.tanggal_keberangkatan?.substring(0, 10);

                                            const periodeHotel = [
                                                ...(hotel.data_periode_harga || []),
                                            ].sort((a, b) =>
                                                String(a.mulai || "").localeCompare(
                                                    String(b.mulai || "")
                                                )
                                            );

                                            const periodeSesuai =
                                                periodeHotel.filter((periode) => {
                                                    const mulai = String(
                                                        periode.mulai || ""
                                                    ).substring(0, 10);

                                                    const akhir = String(
                                                        periode.akhir || ""
                                                    ).substring(0, 10);

                                                    return (
                                                        tanggalBerangkat &&
                                                        mulai &&
                                                        akhir &&
                                                        mulai <= tanggalBerangkat &&
                                                        tanggalBerangkat <= akhir
                                                    );
                                                });

                                            return (
                                                <div
                                                    key={hotel.id}
                                                    className="overflow-hidden rounded-lg border border-slate-200"
                                                >
                                                    {/* IDENTITAS HOTEL */}
                                                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                                                        <div>
                                                            <h3 className="text-sm font-bold text-slate-800">
                                                                {hotel.nama_hotel}
                                                            </h3>

                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                {hotel.nama_vendor || "-"} · {hotel.lokasi_hotel}
                                                            </p>
                                                        </div>

                                                        <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                                            {hotel.mata_uang || "-"}
                                                        </span>
                                                    </div>

                                                    {/* DAFTAR PERIODE */}
                                                    <div className="space-y-2 p-3">
                                                        {periodeHotel.length > 0 ? (
                                                            periodeHotel.map((periode, index) => {
                                                                const mulai = String(
                                                                    periode.mulai || ""
                                                                ).substring(0, 10);

                                                                const akhir = String(
                                                                    periode.akhir || ""
                                                                ).substring(0, 10);

                                                                const sesuai =
                                                                    tanggalBerangkat &&
                                                                    mulai &&
                                                                    akhir &&
                                                                    mulai <= tanggalBerangkat &&
                                                                    tanggalBerangkat <= akhir;

                                                                return (
                                                                    <div
                                                                        key={index}
                                                                        className={`rounded-lg border p-3 transition ${
                                                                            sesuai
                                                                                ? "border-emerald-300 bg-emerald-50"
                                                                                : "border-slate-200 bg-white"
                                                                        }`}
                                                                    >
                                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                                            <div>
                                                                                <p className="text-xs font-bold text-slate-700">
                                                                                    {tanggal(mulai)} – {tanggal(akhir)}
                                                                                </p>

                                                                                <p className="mt-1 text-[10px] text-slate-500">
                                                                                    Periode harga {index + 1}
                                                                                </p>
                                                                            </div>

                                                                            {sesuai ? (
                                                                                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                                                                    SESUAI TANGGAL
                                                                                </span>
                                                                            ) : (
                                                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                                                                                    Pembanding
                                                                                </span>
                                                                            )}
                                                                        </div>

                                                                        <div className="mt-3 grid grid-cols-3 gap-2">
                                                                            {["quad", "triple", "double"].map((tipe) => (
                                                                                <div
                                                                                    key={tipe}
                                                                                    className={`rounded-md p-2 ${
                                                                                        sesuai
                                                                                            ? "bg-white/80"
                                                                                            : "bg-slate-50"
                                                                                    }`}
                                                                                >
                                                                                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                                                                                        {tipe}
                                                                                    </p>

                                                                                    <p className="mt-1 text-xs font-bold text-slate-700">
                                                                                        {Number(
                                                                                            periode[tipe] || 0
                                                                                        ).toLocaleString("id-ID")}
                                                                                    </p>

                                                                                    <p className="text-[9px] text-slate-400">
                                                                                        {hotel.mata_uang}
                                                                                    </p>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })
                                                        ) : (
                                                            <p className="py-4 text-center text-xs text-slate-400">
                                                                Belum ada periode harga untuk hotel ini.
                                                            </p>
                                                        )}

                                                        {periodeHotel.length > 0 &&
                                                            periodeSesuai.length === 0 && (
                                                                <div className="rounded-md bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                                                                    Belum ada periode harga yang mencakup tanggal keberangkatan{" "}
                                                                    <strong>
                                                                        {tanggal(tanggalBerangkat)}
                                                                    </strong>.
                                                                    Periode lain ditampilkan sebagai pembanding.
                                                                </div>
                                                            )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="rounded-lg border border-dashed border-slate-300 py-7 text-center">
                                            <Hotel
                                                className="mx-auto text-slate-400"
                                                size={24}
                                            />

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                Belum ada penawaran hotel aktif
                                            </p>

                                            <Link
                                                href="/hotel"
                                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                                            >
                                                Buka menu hotel
                                                <ArrowRight size={13} />
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* TARGET JAMAAH */}
                            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                                        <Users size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#10243A]">
                                            Target Jamaah
                                        </h2>

                                        <p className="text-xs text-slate-400">
                                            Tentukan jumlah jamaah paket
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">

                                    <div className="rounded-lg bg-slate-50 p-3.5">
                                        <p className="text-xs text-slate-500">
                                            Tanggal Keberangkatan
                                        </p>

                                        <p className="mt-1.5 text-sm font-bold text-slate-800">
                                            {selectedFlight
                                                ? tanggal(selectedFlight.tanggal_keberangkatan)
                                                : "-"}
                                        </p>
                                    </div>

                                    <div className="rounded-lg bg-slate-50 p-3.5">
                                        <p className="text-xs text-slate-500">
                                            Kapasitas Penerbangan
                                        </p>

                                        <p className="mt-1.5 text-sm font-bold text-emerald-700">
                                            {selectedFlight
                                                ? `${selectedFlight.jumlah_seat} seat`
                                                : "-"}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                            Jumlah Jamaah <span className="text-red-500">*</span>
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            max={selectedFlight?.jumlah_seat || undefined}
                                            disabled={!selectedFlight}
                                            value={data.jumlah_jamaah}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                const max = Number(
                                                    selectedFlight?.jumlah_seat || 0
                                                );

                                                if (
                                                    value === "" ||
                                                    (
                                                        Number(value) >= 1 &&
                                                        Number(value) <= max
                                                    )
                                                ) {
                                                    setData("jumlah_jamaah", value);
                                                }
                                            }}
                                            placeholder={
                                                selectedFlight
                                                    ? `Maksimal ${selectedFlight.jumlah_seat} jamaah`
                                                    : "Pilih penerbangan terlebih dahulu"
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 disabled:bg-slate-100"
                                        />

                                        <ErrorText>
                                            {errors.jumlah_jamaah}
                                        </ErrorText>
                                    </div>
                                </div>
                            </section>

                            {/* CATATAN */}
                            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                                <label className="mb-2 block text-xs font-semibold text-slate-600">
                                    Catatan{" "}
                                    <span className="font-normal text-slate-400">
                                        (Opsional)
                                    </span>
                                </label>

                                <textarea
                                    rows={2}
                                    value={data.catatan}
                                    onChange={(e) =>
                                        setData("catatan", e.target.value)
                                    }
                                    placeholder="Tambahkan keterangan paket jika diperlukan..."
                                    className="w-full resize-none rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10"
                                />

                                <ErrorText>
                                    {errors.catatan}
                                </ErrorText>
                            </section>
                        </div>

                        {/* RINGKASAN */}
                        <aside>
                            <div className="sticky top-5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="bg-[#10243A] p-5 text-white">
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                                            Ringkasan Paket
                                        </p>

                                        <FileText
                                            size={19}
                                            className="text-amber-400"
                                        />
                                    </div>

                                    <h2 className="mt-4 break-words text-lg font-bold">
                                        {data.nama_perencanaan || "Paket Baru"}
                                    </h2>

                                    <div className="mt-5 space-y-4">

                                        <div className="flex gap-3">
                                            <Plane
                                                size={16}
                                                className="mt-0.5 text-amber-400"
                                            />

                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Penerbangan
                                                </p>

                                                <p className="mt-1 text-sm font-semibold">
                                                    {selectedFlight?.nama_maskapai || "Belum dipilih"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <CalendarDays
                                                size={16}
                                                className="mt-0.5 text-amber-400"
                                            />

                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Keberangkatan
                                                </p>

                                                <p className="mt-1 text-sm font-semibold">
                                                    {tanggal(data.tanggal_keberangkatan)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <Users
                                                size={16}
                                                className="mt-0.5 text-amber-400"
                                            />

                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Target Jamaah
                                                </p>

                                                <p className="mt-1 text-sm font-semibold">
                                                    {data.jumlah_jamaah
                                                        ? `${data.jumlah_jamaah} orang`
                                                        : "-"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <Ticket
                                                size={16}
                                                className="mt-0.5 text-amber-400"
                                            />

                                            <div>
                                                <p className="text-[11px] text-slate-400">
                                                    Kapasitas Seat
                                                </p>

                                                <p className="mt-1 text-sm font-semibold">
                                                    {selectedFlight
                                                        ? `${selectedFlight.jumlah_seat} seat`
                                                        : "-"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {selectedFlight && (
                                    <div className="border-b border-slate-100 p-4">
                                        <p className="text-xs text-slate-500">
                                            Harga tiket per jamaah
                                        </p>

                                        <p className="mt-1 text-lg font-bold text-[#10243A]">
                                            {rupiah(selectedFlight.harga_tiket)}
                                        </p>
                                    </div>
                                )}

                                <div className="p-4">
                                    <div className="rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                                        Setelah paket dibuat, Anda dapat langsung menambahkan hotel dan komponen biaya untuk menghitung harga jual paket.
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>

                    {/* AKSI */}
                    <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">

                        <Link
                            href="/paket"
                            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={
                                processing ||
                                !selectedFlight ||
                                !data.nama_perencanaan.trim() ||
                                !data.jumlah_jamaah
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10243A] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1b3858] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={16} />

                            {processing ? "Menyimpan..." : "Buat Paket"}

                            {!processing && <ArrowRight size={15} />}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

Create.layout = (page) => (
    <AdminLayout title="Buat Paket Umroh">
        {page}
    </AdminLayout>
);
