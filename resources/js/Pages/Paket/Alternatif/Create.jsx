
import React from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Layers3,
    Package,
    Save,
    CalendarDays,
    Users,
    Building2,
    MapPin,
    Wallet,
    BedDouble,
    Plus,
    Trash2,
    ShieldCheck,
    Info,
    CheckCircle2,
} from "lucide-react";

const komponenDefault = [
    "Visa",
    "Asuransi",
    "Service Arab",
    "Handling Palembang",
    "Biaya Ustad",
    "Thaif",
    "Perlengkapan",
    "Faedah ZIU",
    "Faedah Agen",
];

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka) || 0);

const formatAngka = (angka) =>
    new Intl.NumberFormat("id-ID").format(Number(angka) || 0);

const getPeriodeHotel = (hotel) => {
    if (!hotel?.data_periode_harga) return [];

    let periode = hotel.data_periode_harga;

    if (typeof periode === "string") {
        try {
            periode = JSON.parse(periode);
        } catch {
            return [];
        }
    }

    return Array.isArray(periode) ? periode : [];
};

const getHargaPeriode = (periode, tipe = "quad") =>
    Number(periode?.[tipe] ?? periode?.[tipe.toUpperCase()] ?? 0);

const parseTanggal = (tanggal) => {
    if (!tanggal) return null;

    const nilai = String(tanggal).trim();
    let normal = nilai;

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(nilai)) {
        const [hari, bulan, tahun] = nilai.split("/");
        normal = `${tahun}-${bulan}-${hari}`;
    }

    const hasil = new Date(`${normal.slice(0, 10)}T00:00:00`);
    return Number.isNaN(hasil.getTime()) ? null : hasil;
};

const getPeriodeTerurut = (hotel) =>
    getPeriodeHotel(hotel)
        .map((item, originalIndex) => ({ ...item, originalIndex }))
        .sort((a, b) => {
            const tanggalA = parseTanggal(a.mulai)?.getTime() ?? 0;
            const tanggalB = parseTanggal(b.mulai)?.getTime() ?? 0;
            return tanggalA - tanggalB;
        });

const cariPeriodeRekomendasi = (hotel, tanggal) => {
    const berangkat = parseTanggal(tanggal);
    if (!berangkat) return -1;

    return getPeriodeHotel(hotel).findIndex((item) => {
        const mulai = parseTanggal(item.mulai);
        const akhir = parseTanggal(item.akhir);

        return mulai && akhir && berangkat >= mulai && berangkat <= akhir;
    });
};

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const labelClass =
    "mb-2 block text-xs font-semibold text-slate-600";

const sectionClass =
    "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm";

const sectionTitleClass =
    "text-sm font-bold text-slate-800";

function SectionHeader({ icon: Icon, title, description, color = "blue" }) {
    const warna = {
        blue: "bg-blue-50 text-blue-600",
        emerald: "bg-emerald-50 text-emerald-600",
        violet: "bg-violet-50 text-violet-600",
    };

    return (
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
            <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${warna[color]}`}
            >
                <Icon size={19} />
            </div>

            <div className="min-w-0">
                <h2 className={sectionTitleClass}>{title}</h2>
                {description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function InfoItem({ icon: Icon, label, value, color }) {
    return (
        <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
                <Icon size={18} />
            </div>

            <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                    {label}
                </p>
                <p className="mt-1 truncate text-sm font-bold text-slate-700">
                    {value}
                </p>
            </div>
        </div>
    );
}

export default function Create({
    perencanaan = {},
    hotelTersedia = [],
    komponenMaster = [],
    role: rolePage = null,
}) {
    const { auth } = usePage().props;

    const roleLogin = String(
        rolePage || auth?.user?.role || auth?.user?.peran || ""
    )
        .trim()
        .toLowerCase();

    const isOwner = ["owner", "pemilik"].includes(roleLogin);
    const isAdmin = roleLogin === "admin";

    const namaRole = isOwner
        ? "Owner"
        : isAdmin
            ? "Administrator"
            : "Pengguna";

    const komponenAwal = komponenDefault.map((nama) => {
        const item = komponenMaster.find(
            (data) =>
                String(data.nama_komponen).trim().toLowerCase() ===
                nama.toLowerCase()
        );

        return {
            id_komponen_biaya: item?.id ?? null,
            nama_komponen: item?.nama_komponen ?? nama,
            kategori: item?.kategori ?? "",
            mata_uang: item?.mata_uang ?? "IDR",
            nominal: item?.nominal ?? 0,
            keterangan: item?.keterangan ?? "",
            dipilih: true,
            is_custom: false,
        };
    });

    const {
        data,
        setData,
        post,
        transform,
        processing,
        errors,
    } = useForm({
        nama_alternatif: "Hemat",
        deskripsi: "",
        kurs_sar: 4900,
        hotel: [
            {
                id_penawaran_hotel: "",
                jenis_lokasi: "Makkah",
                periode_index: "",
                jumlah_malam: 5,
            },
            {
                id_penawaran_hotel: "",
                jenis_lokasi: "Madinah",
                periode_index: "",
                jumlah_malam: 4,
            },
        ],
        komponen: komponenAwal,
    });

    // HOTEL
    const updateHotel = (index, field, value) => {
        const baru = [...data.hotel];

        baru[index] = {
            ...baru[index],
            [field]: value,
        };

        if (field === "id_penawaran_hotel") {
            const hotel = hotelTersedia.find(
                (item) => String(item.id) === String(value)
            );

            const rekomendasi = cariPeriodeRekomendasi(
                hotel,
                perencanaan.tanggal_keberangkatan
            );

            baru[index].periode_index =
                rekomendasi >= 0 ? String(rekomendasi) : "";
        }

        setData("hotel", baru);
    };

    const daftarHotel = (lokasi) =>
        hotelTersedia.filter((hotel) => {
            const nama = String(hotel.lokasi_hotel || "").toLowerCase();

            return lokasi === "Makkah"
                ? nama.includes("makkah") ||
                    nama.includes("mekkah") ||
                    nama.includes("mekah")
                : nama.includes("madinah") || nama.includes("medina");
        });

    const hotelTerpilih = (index) =>
        hotelTersedia.find(
            (hotel) =>
                String(hotel.id) ===
                String(data.hotel[index]?.id_penawaran_hotel)
        );

    const periodeTerpilih = (index) => {
        const hotel = hotelTerpilih(index);
        const pilihan = data.hotel[index]?.periode_index;

        return pilihan === "" || pilihan == null
            ? null
            : getPeriodeHotel(hotel)[Number(pilihan)] || null;
    };

    const hitungHargaHotel = (index) =>
        getHargaPeriode(periodeTerpilih(index), "quad") *
        Number(data.hotel[index]?.jumlah_malam || 0);

    // KOMPONEN BIAYA
    const updateKomponen = (index, field, value) => {
        const baru = [...data.komponen];

        baru[index] = {
            ...baru[index],
            [field]: value,
        };

        setData("komponen", baru);
    };

    const tambahKomponen = () => {
        setData("komponen", [
            ...data.komponen,
            {
                id_komponen_biaya: null,
                nama_komponen: "",
                kategori: "",
                mata_uang: "IDR",
                nominal: 0,
                keterangan: "",
                dipilih: true,
                is_custom: true,
            },
        ]);
    };

    const hapusKomponen = (index) => {
        setData(
            "komponen",
            data.komponen.filter((_, i) => i !== index)
        );
    };

    // SIMPAN
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isAdmin) return;

        transform((form) => ({
            ...form,
            kurs_sar: Number(form.kurs_sar),

            hotel: form.hotel.map((hotel) => ({
                ...hotel,
                id_penawaran_hotel: Number(hotel.id_penawaran_hotel),
                periode_index: Number(hotel.periode_index),
                jumlah_malam: Number(hotel.jumlah_malam),
            })),

            komponen: form.komponen
                .filter(
                    (item) =>
                        item.dipilih &&
                        String(item.nama_komponen).trim() !== ""
                )
                .map((item) => ({
                    id_komponen_biaya: item.id_komponen_biaya || null,
                    nama_komponen: item.nama_komponen.trim(),
                    kategori: item.kategori || null,
                    mata_uang: item.mata_uang,
                    nominal: Number(item.nominal) || 0,
                    keterangan: item.keterangan || null,
                    dipilih: true,
                })),
        }));

        post(`/paket/${perencanaan.id}/alternatif`, {
            preserveScroll: true,
        });
    };

    const jumlahAktif = data.komponen.filter(
        (item) => item.dipilih
    ).length;

    return (
        <AdminLayout>
            <Head title="Buat Alternatif Paket" />

            <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={`/paket/${perencanaan.id}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            <ArrowLeft size={18} />
                        </Link>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-bold tracking-tight text-slate-800">
                                    Buat Alternatif Paket
                                </h1>

                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                        isOwner
                                            ? "bg-violet-50 text-violet-700"
                                            : "bg-blue-50 text-blue-700"
                                    }`}
                                >
                                    <ShieldCheck size={12} />
                                    {namaRole}
                                </span>
                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                                Susun dan tentukan kombinasi paket perjalanan Umroh.
                            </p>
                        </div>
                    </div>
                </div>

                {/* INFORMASI PERENCANAAN */}
                <section className={sectionClass}>
                    <SectionHeader
                        icon={Package}
                        title="Informasi Perencanaan"
                        description="Ringkasan data perencanaan yang menjadi dasar penyusunan alternatif."
                    />

                    <div className="grid gap-3 p-5 sm:grid-cols-3">
                        <InfoItem
                            icon={Package}
                            label="Nama Perencanaan"
                            value={perencanaan.nama_perencanaan || "-"}
                            color="bg-blue-50 text-blue-600"
                        />

                        <InfoItem
                            icon={CalendarDays}
                            label="Tanggal Keberangkatan"
                            value={perencanaan.tanggal_keberangkatan || "-"}
                            color="bg-emerald-50 text-emerald-600"
                        />

                        <InfoItem
                            icon={Users}
                            label="Jumlah Jamaah"
                            value={`${perencanaan.jumlah_jamaah || 0} orang`}
                            color="bg-violet-50 text-violet-600"
                        />
                    </div>
                </section>

                {/* AKSES OWNER */}
                {isOwner ? (
                    <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
                        <div className="flex items-start gap-3 bg-violet-50/70 p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                                <Info size={20} />
                            </div>

                            <div>
                                <h2 className="text-sm font-bold text-violet-900">
                                    Akses Penyusunan Alternatif
                                </h2>
                                <p className="mt-1 text-xs leading-relaxed text-violet-800">
                                    Akun Owner memiliki akses untuk meninjau,
                                    menyetujui, atau menolak alternatif paket
                                    yang diajukan oleh Admin. Penyusunan
                                    alternatif dilakukan melalui akun Admin.
                                </p>
                            </div>
                        </div>

                        <div className="p-5">
                            <Link
                                href={`/paket/${perencanaan.id}`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-700"
                            >
                                <ArrowLeft size={15} />
                                Kembali ke Perencanaan
                            </Link>
                        </div>
                    </section>
                ) : !isAdmin ? (
                    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div className="flex items-center gap-2 text-amber-800">
                            <Info size={18} />
                            <p className="text-sm font-bold">
                                Role akun tidak dikenali
                            </p>
                        </div>
                        <p className="mt-1 text-xs text-amber-700">
                            Halaman penyusunan alternatif hanya dapat digunakan
                            oleh Admin.
                        </p>
                    </section>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* IDENTITAS ALTERNATIF */}
                        <section className={sectionClass}>
                            <SectionHeader
                                icon={Layers3}
                                title="Identitas Alternatif"
                                description="Tentukan kategori dan informasi dasar alternatif paket."
                            />

                            <div className="grid gap-4 p-5 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Nama Alternatif
                                    </label>
                                    <select
                                        className={inputClass}
                                        value={data.nama_alternatif}
                                        onChange={(e) =>
                                            setData("nama_alternatif", e.target.value)
                                        }
                                    >
                                        <option value="Hemat">Hemat</option>
                                        <option value="Nyaman">Nyaman</option>
                                        <option value="Premium">Premium</option>
                                    </select>

                                    {errors.nama_alternatif && (
                                        <p className="mt-1.5 text-xs text-red-500">
                                            {errors.nama_alternatif}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Kurs SAR ke Rupiah
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            min="1"
                                            className={`${inputClass} pl-9`}
                                            value={data.kurs_sar}
                                            onChange={(e) =>
                                                setData("kurs_sar", e.target.value)
                                            }
                                        />
                                    </div>

                                    {errors.kurs_sar && (
                                        <p className="mt-1.5 text-xs text-red-500">
                                            {errors.kurs_sar}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        Deskripsi Alternatif
                                        <span className="ml-1 font-normal text-slate-400">
                                            (Opsional)
                                        </span>
                                    </label>
                                    <textarea
                                        rows="3"
                                        className={inputClass}
                                        placeholder="Tambahkan keterangan mengenai alternatif paket ini..."
                                        value={data.deskripsi}
                                        onChange={(e) =>
                                            setData("deskripsi", e.target.value)
                                        }
                                    />
                                </div>
                            </div>
                        </section>

                        {/* HOTEL */}
                        <section className={sectionClass}>
                            <SectionHeader
                                icon={Building2}
                                title="Hotel yang Digunakan"
                                description="Pilih penawaran hotel, periode harga, dan jumlah malam untuk setiap lokasi."
                                color="emerald"
                            />

                            <div className="grid gap-4 p-5 lg:grid-cols-2">
                                {["Makkah", "Madinah"].map((lokasi, index) => {
                                    const hotel = hotelTerpilih(index);
                                    const periode = getPeriodeTerurut(hotel);
                                    const rekomendasi = cariPeriodeRekomendasi(
                                        hotel,
                                        perencanaan.tanggal_keberangkatan
                                    );
                                    const aktif = periodeTerpilih(index);

                                    const warnaLokasi =
                                        lokasi === "Makkah"
                                            ? {
                                                header: "bg-emerald-50",
                                                icon: "text-emerald-600",
                                                badge: "bg-emerald-100 text-emerald-700",
                                                harga: "border-emerald-100 bg-emerald-50/60",
                                            }
                                            : {
                                                header: "bg-blue-50",
                                                icon: "text-blue-600",
                                                badge: "bg-blue-100 text-blue-700",
                                                harga: "border-blue-100 bg-blue-50/60",
                                            };

                                    return (
                                        <div
                                            key={lokasi}
                                            className="overflow-hidden rounded-2xl border border-slate-200"
                                        >
                                            <div className={`flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 ${warnaLokasi.header}`}>
                                                <div className="flex items-center gap-2.5">
                                                    <MapPin
                                                        size={17}
                                                        className={warnaLokasi.icon}
                                                    />
                                                    <div>
                                                        <h3 className="text-sm font-bold text-slate-800">
                                                            Hotel {lokasi}
                                                        </h3>
                                                        <p className="text-[10px] text-slate-500">
                                                            Pilihan akomodasi
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${warnaLokasi.badge}`}>
                                                    {lokasi}
                                                </span>
                                            </div>

                                            <div className="space-y-4 p-4">
                                                <div>
                                                    <label className={labelClass}>
                                                        Penawaran Hotel
                                                    </label>
                                                    <select
                                                        className={inputClass}
                                                        value={
                                                            data.hotel[index]
                                                                .id_penawaran_hotel
                                                        }
                                                        onChange={(e) =>
                                                            updateHotel(
                                                                index,
                                                                "id_penawaran_hotel",
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="">
                                                            -- Pilih Hotel --
                                                        </option>

                                                        {daftarHotel(lokasi).map(
                                                            (item) => (
                                                                <option
                                                                    key={item.id}
                                                                    value={item.id}
                                                                >
                                                                    {item.nama_hotel} - {item.nama_vendor}
                                                                </option>
                                                            )
                                                        )}
                                                    </select>
                                                </div>

                                                {hotel ? (
                                                    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                                                            <Building2 size={18} />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-bold text-slate-700">
                                                                {hotel.nama_hotel}
                                                            </p>
                                                            <p className="mt-1 text-[10px] text-slate-500">
                                                                Vendor: {hotel.nama_vendor || "-"}
                                                            </p>
                                                        </div>
                                                        <CheckCircle2
                                                            size={17}
                                                            className="ml-auto shrink-0 text-emerald-500"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center">
                                                        <Building2
                                                            size={20}
                                                            className="mx-auto text-slate-300"
                                                        />
                                                        <p className="mt-1 text-[11px] text-slate-400">
                                                            Belum ada hotel dipilih
                                                        </p>
                                                    </div>
                                                )}

                                                <div>
                                                    <label className={labelClass}>
                                                        Periode Harga
                                                    </label>
                                                    <select
                                                        className={inputClass}
                                                        value={
                                                            data.hotel[index]
                                                                .periode_index
                                                        }
                                                        disabled={!hotel}
                                                        onChange={(e) =>
                                                            updateHotel(
                                                                index,
                                                                "periode_index",
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="">
                                                            -- Pilih Periode --
                                                        </option>

                                                        {periode.map((item) => (
                                                            <option
                                                                key={item.originalIndex}
                                                                value={item.originalIndex}
                                                            >
                                                                {item.mulai || "-"} s.d. {item.akhir || "-"}
                                                                {item.originalIndex === rekomendasi
                                                                    ? " — Direkomendasikan"
                                                                    : ""}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    {hotel && (
                                                        <p className={`mt-1.5 text-[10px] ${
                                                            rekomendasi >= 0
                                                                ? "text-emerald-600"
                                                                : "text-amber-600"
                                                        }`}>
                                                            {rekomendasi >= 0
                                                                ? "Periode sesuai tanggal keberangkatan."
                                                                : "Pilih periode harga acuan secara manual."}
                                                        </p>
                                                    )}
                                                </div>

                                                <div>
                                                    <label className={labelClass}>
                                                        Jumlah Malam
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            className={inputClass}
                                                            value={
                                                                data.hotel[index]
                                                                    .jumlah_malam
                                                            }
                                                            onChange={(e) =>
                                                                updateHotel(
                                                                    index,
                                                                    "jumlah_malam",
                                                                    e.target.value
                                                                )
                                                            }
                                                        />
                                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                                                            Malam
                                                        </span>
                                                    </div>
                                                </div>

                                                {aktif && (
                                                    <div className={`rounded-xl border p-4 ${warnaLokasi.harga}`}>
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div>
                                                                <p className="text-[10px] font-medium text-slate-500">
                                                                    Harga Quad / Malam
                                                                </p>
                                                                <p className="mt-1 text-base font-bold text-slate-800">
                                                                    {hotel?.mata_uang || "SAR"}{" "}
                                                                    {formatAngka(
                                                                        getHargaPeriode(aktif)
                                                                    )}
                                                                </p>
                                                            </div>

                                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                                                                <BedDouble size={19} />
                                                            </div>
                                                        </div>

                                                        <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3">
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-slate-500">
                                                                    Total harga kamar
                                                                </span>
                                                                <span className="font-semibold text-slate-700">
                                                                    {hotel?.mata_uang || "SAR"}{" "}
                                                                    {formatAngka(
                                                                        hitungHargaHotel(index)
                                                                    )}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="text-slate-500">
                                                                    Estimasi / jamaah
                                                                </span>
                                                                <span className="font-bold text-blue-700">
                                                                    {formatRupiah(
                                                                        (hitungHargaHotel(index) *
                                                                            Number(data.kurs_sar || 0)) /
                                                                            4
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {errors.hotel && (
                                <p className="px-5 pb-4 text-xs text-red-500">
                                    {errors.hotel}
                                </p>
                            )}
                        </section>

                        {/* KOMPONEN BIAYA */}
                        <section className={sectionClass}>
                            <SectionHeader
                                icon={Wallet}
                                title="Komponen Biaya"
                                description="Pilih komponen yang digunakan dan sesuaikan nominalnya."
                                color="violet"
                            />

                            <div className="p-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                                            {jumlahAktif} Komponen Aktif
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                            dari {data.komponen.length} komponen
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={tambahKomponen}
                                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                                    >
                                        <Plus size={15} />
                                        Tambah Komponen
                                    </button>
                                </div>

                                <div className="overflow-hidden rounded-xl border border-slate-200">
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[650px] text-left">
                                            <thead className="bg-slate-50">
                                                <tr className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                                    <th className="w-14 px-3 py-3 text-center">
                                                        Pilih
                                                    </th>
                                                    <th className="px-3 py-3">
                                                        Nama Komponen
                                                    </th>
                                                    <th className="w-28 px-3 py-3">
                                                        Mata Uang
                                                    </th>
                                                    <th className="w-44 px-3 py-3">
                                                        Nominal
                                                    </th>
                                                    <th className="w-16 px-3 py-3 text-center">
                                                        Aksi
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody className="divide-y divide-slate-100">
                                                {data.komponen.map((item, index) => (
                                                    <tr
                                                        key={`${item.id_komponen_biaya || "custom"}-${index}`}
                                                        className={`transition ${
                                                            item.dipilih
                                                                ? "bg-white"
                                                                : "bg-slate-50/70"
                                                        }`}
                                                    >
                                                        <td className="px-3 py-3 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={Boolean(item.dipilih)}
                                                                onChange={(e) =>
                                                                    updateKomponen(
                                                                        index,
                                                                        "dipilih",
                                                                        e.target.checked
                                                                    )
                                                                }
                                                                className="h-4 w-4 cursor-pointer rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                            />
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            {item.is_custom ? (
                                                                <input
                                                                    type="text"
                                                                    className={inputClass}
                                                                    value={item.nama_komponen}
                                                                    disabled={!item.dipilih}
                                                                    onChange={(e) =>
                                                                        updateKomponen(
                                                                            index,
                                                                            "nama_komponen",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    placeholder="Nama komponen"
                                                                />
                                                            ) : (
                                                                <div>
                                                                    <p className={`text-xs font-semibold ${
                                                                        item.dipilih
                                                                            ? "text-slate-700"
                                                                            : "text-slate-400"
                                                                    }`}>
                                                                        {item.nama_komponen}
                                                                    </p>
                                                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                                                        Komponen default
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            <select
                                                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs outline-none focus:border-blue-400 disabled:bg-slate-50"
                                                                value={item.mata_uang}
                                                                disabled={!item.dipilih}
                                                                onChange={(e) =>
                                                                    updateKomponen(
                                                                        index,
                                                                        "mata_uang",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            >
                                                                <option value="IDR">
                                                                    IDR
                                                                </option>
                                                                <option value="SAR">
                                                                    SAR
                                                                </option>
                                                            </select>
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400 disabled:bg-slate-50"
                                                                value={item.nominal}
                                                                disabled={!item.dipilih}
                                                                onChange={(e) =>
                                                                    updateKomponen(
                                                                        index,
                                                                        "nominal",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="0"
                                                            />
                                                        </td>

                                                        <td className="px-3 py-3 text-center">
                                                            {item.is_custom ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        hapusKomponen(index)
                                                                    }
                                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50"
                                                                    title="Hapus komponen"
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            ) : (
                                                                <span className="text-slate-300">
                                                                    -
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}

                                                {data.komponen.length === 0 && (
                                                    <tr>
                                                        <td
                                                            colSpan="5"
                                                            className="px-3 py-10 text-center text-xs text-slate-400"
                                                        >
                                                            Belum ada komponen biaya.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-3">
                                    <Info
                                        size={15}
                                        className="mt-0.5 shrink-0 text-slate-400"
                                    />
                                    <p className="text-[10px] leading-relaxed text-slate-500">
                                        Komponen yang dicentang akan dimasukkan
                                        ke perhitungan alternatif. Komponen yang
                                        tidak dicentang tidak akan dihitung.
                                    </p>
                                </div>

                                {errors.komponen && (
                                    <p className="mt-2 text-xs text-red-500">
                                        {errors.komponen}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* TOMBOL SIMPAN */}
                        <div className="sticky bottom-0 z-10 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                            <div className="mx-auto flex max-w-6xl flex-col-reverse justify-between gap-3 sm:flex-row">
                                <Link
                                    href={`/paket/${perencanaan.id}`}
                                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Batal
                                </Link>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Save size={16} />
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Alternatif"}
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </AdminLayout>
    );
}
