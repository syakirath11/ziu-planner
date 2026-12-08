import { useState } from "react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Save,
    Building2,
    Star,
    MapPin,
    CalendarDays,
    Wallet,
    ChevronDown,
} from "lucide-react";

/* =====================================================
   STYLE & KOMPONEN KECIL (di luar komponen utama)
===================================================== */

const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#D9A441] focus:ring-2 focus:ring-[#D9A441]/15";

const labelClass =
    "mb-1.5 block text-xs font-semibold text-slate-600";

// Judul kecil pembagi kelompok input di dalam satu kartu.
const SubTitle = ({ children }) => (
    <p className="mb-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {children}
    </p>
);

// Select dengan gaya seragam: panah di kanan, ikon opsional di kiri.
function SelectBox({ icon: Icon, children, ...props }) {
    return (
        <div className="relative">
            {Icon && (
                <Icon
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
            )}

            <select
                {...props}
                className={`${inputClass} appearance-none pr-9 ${
                    Icon ? "pl-9" : ""
                }`}
            >
                {children}
            </select>

            <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
        </div>
    );
}

export default function Create({ daftarVendor = [], daftarHotel = [] }) {
    const {
        data,
        setData,
        post,
        transform,
        processing,
        errors,
    } = useForm({
        id_vendor: "",
        id_hotel: "",
        nama_vendor: "",
        nama_hotel: "",
        lokasi_hotel: "",
        bintang: "",
        mata_uang: "SAR",
        data_periode_harga: [
            {
                mulai: "",
                akhir: "",
                double: "",
                triple: "",
                quad: "",
            },
        ],
        berlaku_sampai: "",
        status_penawaran: "aktif",
    });

    // FILTER LOKASI HOTEL
    const [filterLokasi, setFilterLokasi] = useState("");

    const vendorBaru = data.id_vendor === "baru";
    const hotelBaru = data.id_hotel === "baru";

    // FILTER DAFTAR HOTEL BERDASARKAN LOKASI
    const hotelTerfilter = daftarHotel.filter((hotel) => {
        if (!filterLokasi) return true;

        return hotel.lokasi_hotel === filterLokasi;
    });

    const errorText = (field) =>
        errors[field] ? (
            <p className="mt-1 text-xs text-red-500">
                {errors[field]}
            </p>
        ) : null;

    // PILIH VENDOR
    const pilihVendor = (value) => {
        const selected = daftarVendor.find(
            (vendor) => String(vendor.id) === value
        );

        setData({
            ...data,
            id_vendor: value,
            nama_vendor: value === "baru" ? "" : selected?.nama_vendor ?? "",
        });
    };

    // PILIH HOTEL
    const pilihHotel = (value) => {
        if (value === "baru") {
            setData({
                ...data,
                id_hotel: "baru",
                nama_hotel: "",
                lokasi_hotel: filterLokasi || "",
                bintang: "",
            });
            return;
        }

        const selected = daftarHotel.find(
            (hotel) => String(hotel.id) === value
        );

        setData({
            ...data,
            id_hotel: value,
            nama_hotel: selected?.nama_hotel ?? "",
            lokasi_hotel: selected?.lokasi_hotel ?? "",
            bintang: selected?.bintang
                ? String(selected.bintang)
                : "",
        });

        if (selected?.lokasi_hotel) {
            setFilterLokasi(selected.lokasi_hotel);
        }
    };

    // UBAH FILTER LOKASI
    const ubahFilterLokasi = (lokasi) => {
        setFilterLokasi(lokasi);

        if (data.id_hotel === "baru") {
            setData("lokasi_hotel", lokasi);
            return;
        }

        setData({
            ...data,
            id_hotel: "",
            nama_hotel: "",
            lokasi_hotel: "",
            bintang: "",
        });
    };

    // TAMBAH PERIODE DI POSISI PALING ATAS
    const tambahPeriode = () => {
        setData("data_periode_harga", [
            {
                mulai: "",
                akhir: "",
                double: "",
                triple: "",
                quad: "",
            },
            ...data.data_periode_harga,
        ]);
    };

    // URUTKAN PERIODE BERDASARKAN TANGGAL MULAI
    const urutkanPeriode = (periode) => {
        return [...periode].sort((a, b) => {
            const tanggalA = a.mulai || "9999-12-31";
            const tanggalB = b.mulai || "9999-12-31";

            return tanggalA.localeCompare(tanggalB);
        });
    };

    // HAPUS PERIODE
    const hapusPeriode = (index) => {
        if (data.data_periode_harga.length === 1) {
            alert("Minimal harus ada satu periode harga.");
            return;
        }

        setData(
            "data_periode_harga",
            data.data_periode_harga.filter((_, i) => i !== index)
        );
    };

    // UBAH DATA PERIODE
    const ubahPeriode = (index, field, value) => {
        const periodeBaru = [...data.data_periode_harga];

        periodeBaru[index] = {
            ...periodeBaru[index],
            [field]: value,
        };

        setData("data_periode_harga", periodeBaru);
    };

    // SIMPAN DATA
    const submit = (e) => {
        e.preventDefault();

        transform((formData) => ({
            ...formData,
            id_vendor:
                formData.id_vendor === "baru" || formData.id_vendor === ""
                    ? null
                    : formData.id_vendor,

            id_hotel:
                formData.id_hotel === "baru" ||
                    formData.id_hotel === ""
                    ? null
                    : formData.id_hotel,

            bintang:
                formData.id_hotel === "baru"
                    ? formData.bintang || null
                    : null,

            data_periode_harga: urutkanPeriode(
                formData.data_periode_harga
            ),
        }));

        post("/penawaran-hotel", {
            preserveScroll: true,
            preserveState: true,
        });
    };

    // HEADER SETIAP BAGIAN
    const SectionHeader = ({
        icon: Icon,
        title,
        description,
        action,
    }) => (
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#061B49]/[0.07] text-[#061B49]">
                    <Icon size={18} />
                </div>

                <div>
                    <h2 className="text-sm font-bold text-[#061B49]">
                        {title}
                    </h2>
                    {description && (
                        <p className="mt-0.5 text-xs text-slate-500">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            {action}
        </div>
    );

    return (
        <AdminLayout title="Tambah Penawaran Hotel">
            <Head title="Tambah Penawaran Hotel" />

            <div className="min-h-screen bg-slate-50/70 px-4 py-5 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl space-y-5">

                    {/* HEADER */}
                    <div className="space-y-3">
                        <Link
                            href="/penawaran-hotel"
                            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-[#061B49] focus:outline-none focus:ring-2 focus:ring-[#D9A441]/40"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke Penawaran Hotel
                        </Link>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-[#061B49] sm:text-2xl">
                                Tambah Penawaran Hotel
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Lengkapi informasi vendor, hotel, dan harga penawaran.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="space-y-5">

                        {/* =====================================================
                            INFORMASI VENDOR DAN HOTEL
                            Dibagi dua kelompok: (1) vendor & hotel,
                            (2) tanggal & mata uang. Tiap baris sejajar.
                        ===================================================== */}
                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <SectionHeader
                                icon={Building2}
                                title="Informasi Penawaran"
                                description="Vendor, hotel, serta tanggal dan mata uang penawaran."
                            />

                            {/* KELOMPOK 1: VENDOR & HOTEL */}
                            <div className="p-5">
                                <SubTitle>Vendor &amp; Hotel</SubTitle>

                                <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">

                                    {/* Vendor */}
                                    <div>
                                        <label className={labelClass}>
                                            Vendor <span className="text-red-500">*</span>
                                        </label>

                                        <SelectBox
                                            value={data.id_vendor}
                                            onChange={(e) =>
                                                pilihVendor(e.target.value)
                                            }
                                            required
                                        >
                                            <option value="">Pilih Vendor</option>
                                            {daftarVendor.map((vendor) => (
                                                <option
                                                    key={vendor.id}
                                                    value={vendor.id}
                                                >
                                                    {vendor.nama_vendor}
                                                </option>
                                            ))}
                                            <option value="baru">
                                                + Tambah Vendor Baru
                                            </option>
                                        </SelectBox>

                                        {errorText("id_vendor")}
                                    </div>

                                    {/* Filter lokasi */}
                                    <div>
                                        <label className={labelClass}>
                                            Filter Lokasi
                                        </label>

                                        <SelectBox
                                            icon={MapPin}
                                            value={filterLokasi}
                                            onChange={(e) =>
                                                ubahFilterLokasi(e.target.value)
                                            }
                                        >
                                            <option value="">Semua Lokasi</option>
                                            <option value="Makkah">Makkah</option>
                                            <option value="Madinah">Madinah</option>
                                            <option value="Transit Domestik">
                                                Transit Domestik
                                            </option>
                                        </SelectBox>
                                    </div>

                                    {/* Nama hotel (lebar penuh di layar sedang, 1 kolom di layar besar) */}
                                    <div className="md:col-span-2 xl:col-span-1">
                                        <label className={labelClass}>
                                            Nama Hotel <span className="text-red-500">*</span>
                                        </label>

                                        <SelectBox
                                            value={data.id_hotel}
                                            onChange={(e) =>
                                                pilihHotel(e.target.value)
                                            }
                                        >
                                            <option value="">Pilih Hotel</option>

                                            {hotelTerfilter.map((hotel) => (
                                                <option
                                                    key={hotel.id}
                                                    value={hotel.id}
                                                >
                                                    {hotel.nama_hotel} - {hotel.lokasi_hotel}
                                                </option>
                                            ))}

                                            <option value="baru">
                                                + Tambah Hotel Baru
                                            </option>
                                        </SelectBox>

                                        {errorText("id_hotel")}
                                        {!hotelBaru && errorText("nama_hotel")}
                                    </div>

                                    {/* VENDOR BARU: baris sendiri, lebar penuh */}
                                    {vendorBaru && (
                                        <div className="col-span-full rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <Building2
                                                    size={16}
                                                    className="text-[#A87920]"
                                                />
                                                <p className="text-xs font-bold text-[#061B49]">
                                                    Tambah Vendor Baru
                                                </p>
                                            </div>

                                            <div className="max-w-md">
                                                <label className={labelClass}>
                                                    Nama Vendor <span className="text-red-500">*</span>
                                                </label>

                                                <input
                                                    type="text"
                                                    value={data.nama_vendor}
                                                    onChange={(e) =>
                                                        setData("nama_vendor", e.target.value)
                                                    }
                                                    placeholder="Masukkan nama vendor"
                                                    className={inputClass}
                                                    maxLength={255}
                                                    required
                                                />

                                                {errorText("nama_vendor")}
                                            </div>
                                        </div>
                                    )}

                                    {/* HOTEL BARU: baris sendiri, 3 kolom sejajar */}
                                    {hotelBaru && (
                                        <div className="col-span-full rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <Building2
                                                    size={16}
                                                    className="text-[#A87920]"
                                                />
                                                <p className="text-xs font-bold text-[#061B49]">
                                                    Tambah Hotel Baru
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-3">
                                                <div>
                                                    <label className={labelClass}>
                                                        Nama Hotel Baru <span className="text-red-500">*</span>
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={data.nama_hotel}
                                                        onChange={(e) =>
                                                            setData("nama_hotel", e.target.value)
                                                        }
                                                        placeholder="Contoh: Anjum Hotel"
                                                        className={inputClass}
                                                        required
                                                    />

                                                    {errorText("nama_hotel")}
                                                </div>

                                                <div>
                                                    <label className={labelClass}>
                                                        Lokasi Hotel <span className="text-red-500">*</span>
                                                    </label>

                                                    <SelectBox
                                                        value={data.lokasi_hotel}
                                                        onChange={(e) =>
                                                            setData("lokasi_hotel", e.target.value)
                                                        }
                                                        required
                                                    >
                                                        <option value="">
                                                            Pilih Lokasi Hotel
                                                        </option>
                                                        <option value="Makkah">Makkah</option>
                                                        <option value="Madinah">Madinah</option>
                                                        <option value="Transit Domestik">
                                                            Transit Domestik
                                                        </option>
                                                    </SelectBox>

                                                    {errorText("lokasi_hotel")}
                                                </div>

                                                <div>
                                                    <label className={labelClass}>
                                                        Rating Hotel
                                                    </label>

                                                    <div className="flex h-[42px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5">
                                                        {[1, 2, 3, 4, 5].map((jumlah) => (
                                                            <button
                                                                key={jumlah}
                                                                type="button"
                                                                onClick={() =>
                                                                    setData("bintang", String(jumlah))
                                                                }
                                                                className="rounded p-0.5 transition hover:scale-110"
                                                                title={`${jumlah} Bintang`}
                                                            >
                                                                <Star
                                                                    size={21}
                                                                    className={
                                                                        Number(data.bintang) >= jumlah
                                                                            ? "fill-[#D9A441] text-[#D9A441]"
                                                                            : "text-slate-300"
                                                                    }
                                                                />
                                                            </button>
                                                        ))}

                                                        <span className="ml-auto text-xs font-semibold text-[#061B49]">
                                                            {data.bintang
                                                                ? `${data.bintang} Bintang`
                                                                : "Belum dipilih"}
                                                        </span>

                                                        {data.bintang && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setData("bintang", "")
                                                                }
                                                                className="text-xs text-red-500 hover:text-red-700"
                                                            >
                                                                Reset
                                                            </button>
                                                        )}
                                                    </div>

                                                    {errorText("bintang")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* HOTEL TERPILIH: ringkasan satu baris */}
                                    {!hotelBaru && data.id_hotel && (
                                        <div className="col-span-full flex flex-wrap items-center gap-x-8 gap-y-2 rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3">
                                            <p className="text-xs font-bold text-[#061B49]">
                                                Hotel Terpilih
                                            </p>

                                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                                <MapPin size={13} className="text-slate-400" />
                                                {data.lokasi_hotel || "-"}
                                            </span>

                                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                                <Star size={13} className="fill-[#D9A441] text-[#D9A441]" />
                                                {data.bintang ? (
                                                    `${data.bintang} Bintang`
                                                ) : (
                                                    <span className="font-normal text-slate-400">
                                                        Rating belum ditentukan
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* KELOMPOK 2: DETAIL PENAWARAN */}
                            <div className="border-t border-slate-100 p-5">
                                <SubTitle>Tanggal &amp; Mata Uang</SubTitle>

                                <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">

                                    {/* Berlaku sampai */}
                                    <div>
                                        <label className={labelClass}>
                                            Berlaku Sampai
                                        </label>

                                        <div className="relative">
                                            <CalendarDays
                                                size={16}
                                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type="date"
                                                value={data.berlaku_sampai}
                                                onChange={(e) =>
                                                    setData("berlaku_sampai", e.target.value)
                                                }
                                                className={`${inputClass} pl-9`}
                                            />
                                        </div>

                                        {errorText("berlaku_sampai")}
                                    </div>

                                    {/* Mata uang */}
                                    <div>
                                        <label className={labelClass}>
                                            Mata Uang <span className="text-red-500">*</span>
                                        </label>

                                        <SelectBox
                                            icon={Wallet}
                                            value={data.mata_uang}
                                            onChange={(e) =>
                                                setData("mata_uang", e.target.value)
                                            }
                                        >
                                            <option value="SAR">
                                                SAR (Riyal Saudi)
                                            </option>
                                            <option value="IDR">
                                                IDR (Rupiah)
                                            </option>
                                        </SelectBox>

                                        {errorText("mata_uang")}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* PERIODE DAN HARGA KAMAR */}
                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <SectionHeader
                                icon={CalendarDays}
                                title="Periode dan Harga Kamar"
                                description="Masukkan harga berdasarkan periode dan tipe kamar."
                                action={
                                    <button
                                        type="button"
                                        onClick={tambahPeriode}
                                        className="flex items-center justify-center gap-2 rounded-lg border border-[#D9A441]/70 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-[#061B49] transition hover:bg-amber-100"
                                    >
                                        <Plus size={15} />
                                        Tambah Periode
                                    </button>
                                }
                            />

                            <div className="space-y-4 p-5">
                                {data.data_periode_harga.map((periode, index) => (
                                    <div
                                        key={index}
                                        className={`overflow-hidden rounded-lg border transition ${index === 0
                                            ? "border-amber-300 bg-amber-50/40 shadow-sm ring-1 ring-amber-200"
                                            : "border-slate-200 bg-white"
                                            }`}
                                    >
                                        <div
                                            className={`flex items-center justify-between border-b px-4 py-3 ${index === 0
                                                ? "border-amber-200 bg-amber-100/70"
                                                : "border-slate-100 bg-slate-50/80"
                                                }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span
                                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${index === 0
                                                        ? "bg-amber-500 text-white"
                                                        : "bg-[#061B49]/[0.08] text-[#061B49]"
                                                        }`}
                                                >
                                                    {String(index + 1).padStart(2, "0")}
                                                </span>

                                                <div className="min-w-0">
                                                    <h3 className="text-xs font-bold text-[#061B49]">
                                                        Periode Harga
                                                    </h3>

                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => hapusPeriode(index)}
                                                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-red-500 transition hover:bg-red-50"
                                            >
                                                <Trash2 size={14} />
                                                Hapus
                                            </button>
                                        </div>

                                        <div className="space-y-4 p-4">
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label className={labelClass}>
                                                        Tanggal Mulai <span className="text-red-500">*</span>
                                                    </label>

                                                    <input
                                                        type="date"
                                                        value={periode.mulai}
                                                        onChange={(e) =>
                                                            ubahPeriode(index, "mulai", e.target.value)
                                                        }
                                                        className={`${inputClass} ${index === 0
                                                            ? "border-amber-200 focus:border-amber-500"
                                                            : ""
                                                            }`}
                                                        required
                                                    />

                                                    {errorText(`data_periode_harga.${index}.mulai`)}
                                                </div>

                                                <div>
                                                    <label className={labelClass}>
                                                        Tanggal Akhir <span className="text-red-500">*</span>
                                                    </label>

                                                    <input
                                                        type="date"
                                                        value={periode.akhir}
                                                        onChange={(e) =>
                                                            ubahPeriode(index, "akhir", e.target.value)
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    {errorText(`data_periode_harga.${index}.akhir`)}
                                                </div>
                                            </div>

                                            <div className="border-t border-slate-100 pt-4">
                                                <div className="mb-3 flex items-center justify-between">
                                                    <p className="text-xs font-bold text-[#061B49]">
                                                        Harga per Malam
                                                    </p>
                                                </div>

                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                    {[
                                                        ["double", "Double"],
                                                        ["triple", "Triple"],
                                                        ["quad", "Quad"],
                                                    ].map(([field, title]) => (
                                                        <div key={field}>
                                                            <label className={labelClass}>
                                                                {title}
                                                            </label>

                                                            <div className="relative">
                                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                                                                    {data.mata_uang}
                                                                </span>

                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="any"
                                                                    value={periode[field]}
                                                                    onChange={(e) =>
                                                                        ubahPeriode(
                                                                            index,
                                                                            field,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    placeholder="0"
                                                                    className={`${inputClass} pl-14`}
                                                                    required
                                                                />
                                                            </div>

                                                            {errorText(
                                                                `data_periode_harga.${index}.${field}`
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {errorText("data_periode_harga")}
                            </div>
                        </section>

                        {/* STATUS PENAWARAN */}
                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                            <SectionHeader
                                icon={Building2}
                                title="Status Penawaran"
                            />

                            <div className="p-5">
                                <div className="max-w-sm">
                                    <select
                                        aria-label="Status penawaran"
                                        value={data.status_penawaran}
                                        onChange={(e) =>
                                            setData("status_penawaran", e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="aktif">
                                            Aktif
                                        </option>
                                        <option value="tidak_aktif">
                                            Tidak Aktif
                                        </option>
                                        <option value="kedaluwarsa">
                                            Kedaluwarsa
                                        </option>
                                    </select>

                                    {errorText("status_penawaran")}
                                </div>
                            </div>
                        </section>

                        {/* TOMBOL AKSI */}
                        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
                            <Link
                                href="/penawaran-hotel"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#061B49] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0A2865] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={16} />
                                {processing
                                    ? "Menyimpan..."
                                    : "Simpan Penawaran"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}