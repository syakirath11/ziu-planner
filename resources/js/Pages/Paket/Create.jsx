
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
    const tanggalBerangkat = String(
        selectedFlight?.tanggal_keberangkatan || ""
    ).substring(0, 10);
    const hotelDenganPeriodeSesuai = selectedFlight
        ? hotelTersedia
              .map((hotel) => ({
                  ...hotel,
                  periodeSesuai: (hotel.data_periode_harga || []).filter(
                      (periode) => {
                          const mulai = String(periode.mulai || "").substring(0, 10);
                          const akhir = String(periode.akhir || "").substring(0, 10);

                          return (
                              mulai &&
                              akhir &&
                              mulai <= tanggalBerangkat &&
                              tanggalBerangkat <= akhir
                          );
                      }
                  ),
              }))
              .filter((hotel) => hotel.periodeSesuai.length > 0)
        : [];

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

            <div className="mx-auto max-w-7xl space-y-4 pb-8">
                <header className="flex items-center gap-3">
                    <Link
                        href="/paket"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
                    >
                        <ArrowLeft size={13} />
                        Kembali
                    </Link>
                    <span className="h-6 border-l border-slate-200" />
                    <div className="min-w-0">
                        <p className="text-[9px] text-slate-400">
                            Perencanaan Paket
                        </p>
                        <h1 className="truncate text-sm font-bold text-slate-900">
                            Buat Paket Baru
                        </h1>
                    </div>
                </header>

                <form onSubmit={submit} className="space-y-5">

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                        <div className="space-y-5 lg:col-span-2">

                            {/* IDENTITAS PAKET */}
                            <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FA] text-[#17365D]">
                                        <FileText size={17} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#10243A]">
                                            Informasi Dasar Paket
                                        </h2>
                                        <p className="text-xs text-slate-400">
                                            Identitas dasar paket umroh
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-4 p-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                            Nama Paket <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={data.nama_perencanaan}
                                            onChange={(e) =>
                                                setData("nama_perencanaan", e.target.value)
                                            }
                                            placeholder="Contoh: Umroh Awal Tahun 2027"
                                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10"
                                        />
                                        <ErrorText>{errors.nama_perencanaan}</ErrorText>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                            Tanggal Keberangkatan
                                        </label>
                                        <input
                                            type="date"
                                            value={data.tanggal_keberangkatan || ""}
                                            disabled={!selectedFlight}
                                            readOnly
                                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-600 outline-none disabled:bg-slate-50"
                                        />
                                        <ErrorText>{errors.tanggal_keberangkatan}</ErrorText>
                                        {!selectedFlight && (
                                            <p className="mt-1 text-[10px] text-slate-400">
                                                Tanggal mengikuti penerbangan yang dipilih.
                                            </p>
                                        )}
                                    </div>

                                    <div>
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
                                                const max = Number(selectedFlight?.jumlah_seat || 0);

                                                if (
                                                    value === "" ||
                                                    (Number(value) >= 1 && Number(value) <= max)
                                                ) {
                                                    setData("jumlah_jamaah", value);
                                                }
                                            }}
                                            placeholder={
                                                selectedFlight
                                                    ? `Maksimal ${selectedFlight.jumlah_seat} jamaah`
                                                    : "Pilih penerbangan terlebih dahulu"
                                            }
                                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10 disabled:bg-slate-100"
                                        />
                                        <p className="mt-1 text-[10px] text-slate-400">
                                            Maksimal kapasitas: {selectedFlight?.jumlah_seat ?? 0} seat.
                                        </p>
                                        <ErrorText>{errors.jumlah_jamaah}</ErrorText>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                            Catatan Perencanaan <span className="font-normal text-slate-400">(Opsional)</span>
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={data.catatan}
                                            onChange={(e) => setData("catatan", e.target.value)}
                                            placeholder="Catatan tambahan untuk tim atau Owner..."
                                            className="w-full resize-none rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10"
                                        />
                                        <ErrorText>{errors.catatan}</ErrorText>
                                    </div>
                                </div>
                            </section>

                            {/* PILIH PENERBANGAN */}
                            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FA] text-[#17365D]">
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

                                <div className="grid gap-2.5 p-4 lg:grid-cols-2">
                                    {penerbangan.length > 0 ? (
                                        penerbangan.map((item) => {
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
                                                    className={`w-full rounded-lg border p-3.5 text-left transition ${
                                                        active
                                                            ? "border-[#17365D] bg-[#F3F7FC] ring-1 ring-[#17365D]/20"
                                                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div className="flex min-w-0 items-center gap-3">
                                                            <div
                                                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                                                    active
                                                                        ? "bg-[#17365D] text-white"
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
                                                                        <span className="flex items-center gap-1 rounded-full bg-[#17365D] px-2 py-0.5 text-[9px] font-bold text-white">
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
                                                    <div className="mt-3 border-t border-slate-200/70 pt-3">
                                                        <p className="text-[10px] text-slate-400">
                                                            Harga tiket
                                                        </p>
                                                        <p className="mt-1 text-sm font-bold text-[#10243A]">
                                                            {rupiah(item.harga_tiket)} / tiket
                                                        </p>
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
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FA] text-[#17365D]">
                                        <Hotel size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#10243A]">
                                            Periode Harga Hotel Tersedia
                                        </h2>
                                        <p className="text-xs text-slate-400">
                                            {selectedFlight
                                                ? `Penawaran hotel yang periodenya cocok dengan tanggal keberangkatan ${tanggal(tanggalBerangkat)}.`
                                                : "Pilih penerbangan untuk melihat periode harga hotel yang sesuai."}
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
                                    ) : hotelDenganPeriodeSesuai.length > 0 ? (
                                        <div className="divide-y divide-slate-100">
                                            {hotelDenganPeriodeSesuai.flatMap((hotel) =>
                                                hotel.periodeSesuai.map((periode, index) => (
                                                    <div
                                                        key={`${hotel.id}-${index}`}
                                                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                                    >
                                                        <div className="min-w-0">
                                                            <h3 className="text-xs font-semibold text-slate-800">
                                                                {hotel.nama_hotel}
                                                                <span className="font-normal text-slate-500">
                                                                    {" "}· {hotel.lokasi_hotel}
                                                                </span>
                                                            </h3>
                                                            <p className="mt-1 text-[10px] text-slate-500">
                                                                {tanggal(periode.mulai)} – {tanggal(periode.akhir)}
                                                                {" "}· Quad {hotel.mata_uang}{" "}
                                                                {Number(periode.quad || 0).toLocaleString("id-ID")}/malam
                                                            </p>
                                                        </div>
                                                        <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[9px] font-bold text-emerald-700">
                                                            SESUAI TANGGAL
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    ) : (
                                        <div className="rounded-lg border border-dashed border-slate-300 py-7 text-center">
                                            <Hotel
                                                className="mx-auto text-slate-400"
                                                size={24}
                                            />

                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                Tidak ada hotel dengan periode harga yang sesuai
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Periode harga hotel harus mencakup tanggal penerbangan yang dipilih.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>

                        </div>

                        {/* RINGKASAN */}
                        <aside className="self-start">
                            <div className="sticky top-16 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                                <div className="border-b border-slate-100 px-4 py-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-bold text-slate-800">
                                            Ringkasan Paket
                                        </p>

                                        <FileText size={17} className="text-[#17365D]" />
                                    </div>

                                    <h2 className="mt-2 break-words text-sm font-bold text-slate-800">
                                        {data.nama_perencanaan || "Paket Baru"}
                                    </h2>
                                </div>
                                <div className="divide-y divide-slate-100 px-4">
                                    {[
                                        ["Penerbangan", selectedFlight?.nama_maskapai || "-"],
                                        ["Harga Tiket", selectedFlight ? rupiah(selectedFlight.harga_tiket) : "-"],
                                        ["Keberangkatan", tanggal(data.tanggal_keberangkatan)],
                                        [
                                            "Jumlah Jamaah",
                                            data.jumlah_jamaah
                                                ? `${data.jumlah_jamaah} / ${selectedFlight?.jumlah_seat || 0} Seat`
                                                : `- / ${selectedFlight?.jumlah_seat || 0} Seat`,
                                        ],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex items-center justify-between gap-3 py-3 text-xs"
                                        >
                                            <span className="text-slate-500">{label}</span>
                                            <span className="text-right font-semibold text-slate-800">
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-2 border-t border-slate-100 p-4">
                                    <button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            !selectedFlight ||
                                            !data.nama_perencanaan.trim() ||
                                            !data.jumlah_jamaah
                                        }
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#17365D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244B78] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Save size={14} />
                                        {processing ? "Menyimpan..." : "Buat Paket Umroh"}
                                    </button>
                                    <Link
                                        href="/paket"
                                        className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                                    >
                                        Batal
                                    </Link>
                                </div>
                            </div>
                        </aside>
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
