
import React from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Layers3,
    Save,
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

const tanggal = (nilai) => {
    const date = parseTanggal(nilai);
    if (!date) return "-";

    return date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// Nomor periode mengikuti data asli (periode_index), bukan urutan tampil.
const getPeriodeTerurut = (hotel) =>
    getPeriodeHotel(hotel).map((item, index) => ({
        ...item,
        nomor: item.periode_index ?? index,
    }));

const cariPeriode = (hotel, nomor) =>
    nomor === "" || nomor == null
        ? null
        : getPeriodeTerurut(hotel).find(
              (item) => String(item.nomor) === String(nomor)
          ) || null;

// Periode harus bersinggungan dengan tanggal berangkat sampai pulang.
const periodeSesuaiPerjalanan = (item, berangkat, pulang) => {
    const awal = parseTanggal(berangkat);
    const akhir = parseTanggal(pulang) || awal;
    const mulai = parseTanggal(item.mulai);
    const selesai = parseTanggal(item.akhir);

    return !awal || !mulai || !selesai || (mulai <= akhir && selesai >= awal);
};

const cariPeriodeSesuaiTanggal = (hotel, berangkat, pulang) => {
    const daftar = getPeriodeTerurut(hotel).filter((item) =>
        periodeSesuaiPerjalanan(item, berangkat, pulang)
    );
    const tepat = daftar.find((item) =>
        periodeSesuaiPerjalanan(item, berangkat, berangkat)
    );

    return (tepat || daftar[0])?.nomor ?? null;
};

const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[var(--brand-500)] focus:ring-4 focus:ring-[var(--brand-50)] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const labelClass =
    "mb-2 block text-xs font-semibold text-slate-600";

const sectionClass =
    "overflow-hidden rounded-lg border border-slate-200 bg-white";

const sectionTitleClass =
    "text-sm font-bold text-slate-800";

function SectionHeader({ icon: Icon, title, description }) {
    return (
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
            <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-50)] text-[var(--brand)]"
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

    const tanggalPulang = perencanaan.penerbangan?.tanggal_kepulangan;
    const batasMalam = Math.max(
        0,
        Number(perencanaan.penerbangan?.durasi_hari || 0) - 1
    );
    const malamMakkah = batasMalam ? Math.max(1, Math.min(5, Math.ceil(batasMalam / 2))) : 5;
    const malamMadinah = batasMalam
        ? Math.max(1, Math.min(4, batasMalam - malamMakkah))
        : 4;

    // Semua komponen aktif dari master. Nama bawaan hanya dipakai
    // kalau master masih kosong.
    const komponenAwal = (
        komponenMaster.length
            ? komponenMaster
            : komponenDefault.map((nama_komponen) => ({ nama_komponen }))
    ).map((item) => ({
        id_komponen_biaya: item.id_komponen_biaya ?? null,
        nama_komponen: item.nama_komponen,
        kategori: item.kategori ?? "",
        satuan: item.satuan ?? "per_jamaah",
        mata_uang: item.mata_uang ?? "IDR",
        nominal: item.nominal ?? 0,
        keterangan: item.keterangan ?? "",
        dipilih: true,
        is_custom: false,
    }));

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
                jumlah_malam: malamMakkah,
            },
            {
                id_penawaran_hotel: "",
                jenis_lokasi: "Madinah",
                periode_index: "",
                jumlah_malam: malamMadinah,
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

            const periodeSesuai = cariPeriodeSesuaiTanggal(
                hotel,
                perencanaan.tanggal_keberangkatan,
                tanggalPulang
            );

            baru[index].periode_index =
                periodeSesuai !== null ? String(periodeSesuai) : "";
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

    const periodeTerpilih = (index) =>
        cariPeriode(hotelTerpilih(index), data.hotel[index]?.periode_index);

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
                satuan: "per_jamaah",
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
                periode_index:
                    hotel.periode_index === "" ? null : Number(hotel.periode_index),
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
                    satuan: item.satuan,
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

    const hargaJualRingkas = [
        { key: "quad", label: "Quad", kapasitas: 4 },
        { key: "triple", label: "Triple", kapasitas: 3 },
        { key: "double", label: "Double", kapasitas: 2 },
    ].map(({ key, label, kapasitas }) => {
        let total = Number(perencanaan.penerbangan?.harga_tiket || 0);

        data.hotel.forEach((item, index) => {
            const hotel = hotelTerpilih(index);
            const periode = periodeTerpilih(index);
            const hargaKamar =
                getHargaPeriode(periode, key) *
                Number(item.jumlah_malam || 0);
            const biayaKamar =
                String(hotel?.mata_uang || "IDR").toUpperCase() === "SAR"
                    ? hargaKamar * Number(data.kurs_sar || 0)
                    : hargaKamar;

            total += biayaKamar / kapasitas;
        });

        data.komponen
            .filter((item) => item.dipilih)
            .forEach((item) => {
                const nominal =
                    (Number(item.nominal) || 0) /
                    (item.satuan === "per_grup"
                        ? Math.max(1, Number(perencanaan.jumlah_jamaah) || 1)
                        : 1);
                total +=
                    String(item.mata_uang || "IDR").toUpperCase() === "SAR"
                        ? nominal * Number(data.kurs_sar || 0)
                        : nominal;
            });

        return {
            key,
            label,
            kapasitas,
            harga: Math.ceil(total / 100000) * 100000,
        };
    });

    return (
        <AdminLayout>
            <Head title="Buat Alternatif Paket" />

            <div className="mx-auto max-w-7xl space-y-4 pb-8">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={`/paket/${perencanaan.id}`}
                            aria-label="Kembali ke perencanaan"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            <ArrowLeft size={16} />
                        </Link>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                                    Buat Alternatif Paket
                                </h1>

                                <span
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-50)] px-2.5 py-1 text-[9px] font-bold text-[var(--brand)]"
                                >
                                    <ShieldCheck size={12} />
                                    {namaRole}
                                </span>
                            </div>

                            <p className="mt-1 text-[11px] text-slate-500">
                                Pilih hotel dan biaya untuk menghitung estimasi harga paket.
                            </p>
                        </div>
                    </div>
                </div>

                {/* INFORMASI PERENCANAAN */}
                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
                        <div>
                            <h2 className="text-xs font-bold text-slate-800">
                                Informasi Perencanaan
                            </h2>
                            <p className="mt-0.5 text-[10px] text-slate-400">
                                Data paket sebagai dasar penyusunan alternatif
                            </p>
                        </div>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">
                            {perencanaan.kode_perencanaan || `PKT-${perencanaan.id}`}
                        </span>
                    </div>

                    <div className="grid gap-3 px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ["Nama Paket", perencanaan.nama_perencanaan || "-"],
                            [
                                "Keberangkatan",
                                tanggal(perencanaan.tanggal_keberangkatan),
                            ],
                            [
                                "Jumlah Jamaah",
                                `${perencanaan.jumlah_jamaah || 0} Jamaah`,
                            ],
                            [
                                "Penerbangan",
                                [
                                    perencanaan.penerbangan?.nama_maskapai,
                                    perencanaan.penerbangan?.kode_penawaran,
                                ]
                                    .filter(Boolean)
                                    .join(" · ") || "-",
                            ],
                        ].map(([label, value]) => (
                            <div key={label} className="min-w-0">
                                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
                                    {label}
                                </p>
                                <p className="mt-1 truncate text-xs font-semibold text-slate-800">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* AKSES OWNER */}
                {isOwner ? (
                    <section className="overflow-hidden rounded-lg border border-[var(--brand-200)] bg-white">
                        <div className="flex items-start gap-3 bg-[var(--brand-50)]/70 p-5">
                            <div className="flex shrink-0 items-center justify-center text-[var(--brand-600)]">
                                <Info size={20} />
                            </div>

                            <div>
                                <h2 className="text-sm font-bold text-[var(--brand-dark)]">
                                    Akses Penyusunan Alternatif
                                </h2>
                                <p className="mt-1 text-xs leading-relaxed text-[var(--brand)]">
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
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand-600)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand)]"
                            >
                                <ArrowLeft size={15} />
                                Kembali ke Perencanaan
                            </Link>
                        </div>
                    </section>
                ) : !isAdmin ? (
                    <section className="rounded-lg border border-amber-200 bg-amber-50 p-5">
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
                        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
                            <div className="space-y-5">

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
                                        Pilihan Paket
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
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Pilih kategori untuk membedakan tingkat fasilitas paket.
                                    </p>

                                    {errors.nama_alternatif && (
                                        <p className="mt-1.5 text-xs text-red-500">
                                            {errors.nama_alternatif}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Nilai Tukar SAR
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
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Digunakan untuk mengonversi biaya berdenominasi SAR ke Rupiah.
                                    </p>

                                    {errors.kurs_sar && (
                                        <p className="mt-1.5 text-xs text-red-500">
                                            {errors.kurs_sar}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-2">
                                    <label className={labelClass}>
                                        Catatan Paket
                                        <span className="ml-1 font-normal text-slate-400">
                                            (Opsional)
                                        </span>
                                    </label>
                                    <textarea
                                        rows="3"
                                        className={inputClass}
                                        placeholder="Contoh: Hotel bintang 4, dekat area Masjidil Haram..."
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
                            />

                            <div className="grid gap-4 p-5 lg:grid-cols-2">
                                {["Makkah", "Madinah"].map((lokasi, index) => {
                                    const hotel = hotelTerpilih(index);
                                    const periode = getPeriodeTerurut(hotel);
                                    const periodeSesuai = cariPeriodeSesuaiTanggal(
                                        hotel,
                                        perencanaan.tanggal_keberangkatan,
                                        tanggalPulang
                                    );
                                    const aktif = periodeTerpilih(index);

                                    return (
                                        <div
                                            key={lokasi}
                                            className="overflow-hidden rounded-lg border border-slate-200"
                                        >
                                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
                                                <div className="flex items-center gap-2.5">
                                                    <MapPin
                                                        size={17}
                                                        className="text-[var(--brand)]"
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

                                                <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-slate-600 ring-1 ring-slate-200">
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
                                                    <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                                                        <div className="flex shrink-0 items-center justify-center text-slate-500">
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
                                                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center">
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
                                                                key={item.nomor}
                                                                value={item.nomor}
                                                                disabled={
                                                                    !periodeSesuaiPerjalanan(
                                                                        item,
                                                                        perencanaan.tanggal_keberangkatan,
                                                                        tanggalPulang
                                                                    )
                                                                }
                                                            >
                                                                {item.mulai || "-"} s.d. {item.akhir || "-"}
                                                                {item.nomor === periodeSesuai
                                                                    ? " — Sesuai tanggal perjalanan"
                                                                    : ""}
                                                            </option>
                                                        ))}
                                                    </select>

                                                    {hotel && (
                                                        <p className={`mt-1.5 text-[10px] ${
                                                            periodeSesuai !== null
                                                                ? "text-emerald-600"
                                                                : "text-amber-600"
                                                        }`}>
                                                            {periodeSesuai !== null
                                                                ? "Periode sesuai tanggal perjalanan."
                                                                : "Hotel ini belum punya harga untuk tanggal perjalanan."}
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
                                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div>
                                                                <p className="text-[10px] font-medium text-slate-500">
                                                                            Harga Quad per Malam
                                                                </p>
                                                                <p className="mt-1 text-base font-bold text-slate-800">
                                                                    {hotel?.mata_uang || "SAR"}{" "}
                                                                    {formatAngka(
                                                                        getHargaPeriode(aktif)
                                                                    )}
                                                                </p>
                                                            </div>

                                                            <div className="flex items-center justify-center text-slate-500">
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
                                                                    Estimasi Quad / jamaah
                                                                </span>
                                                                <span className="font-bold text-[var(--brand)]">
                                                                    {formatRupiah(
                                                                        (hitungHargaHotel(index) *
                                                                            (String(hotel?.mata_uang).toUpperCase() === "IDR"
                                                                                ? 1
                                                                                : Number(data.kurs_sar || 0))) /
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

                            {batasMalam > 0 && (
                                <p className="px-5 pb-4 text-[11px] text-slate-500">
                                    Total malam Makkah dan Madinah maksimal {batasMalam} malam
                                    (perjalanan {perencanaan.penerbangan?.durasi_hari} hari).
                                </p>
                            )}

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
                            />

                            <div className="p-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-lg bg-[var(--brand-50)] px-3 py-1.5 text-xs font-bold text-[var(--brand)]">
                                            {jumlahAktif} Komponen Aktif
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                            dari {data.komponen.length} tersedia
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={tambahKomponen}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        <Plus size={15} />
                                        Tambah Komponen
                                    </button>
                                </div>

                                <div className="overflow-hidden rounded-lg border border-slate-200">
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
                                                    <th className="w-32 px-3 py-3">
                                                        Satuan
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
                                                                className="h-4 w-4 cursor-pointer rounded border-slate-300 text-[var(--brand)] focus:ring-[var(--brand)]"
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
                                                                        Biaya bawaan paket
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            <select
                                                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs outline-none focus:border-[var(--brand)] disabled:bg-slate-50"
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
                                                            <select
                                                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs outline-none focus:border-[var(--brand)] disabled:bg-slate-50"
                                                                value={item.satuan}
                                                                disabled={!item.dipilih}
                                                                aria-label={`Satuan ${item.nama_komponen}`}
                                                                onChange={(e) =>
                                                                    updateKomponen(
                                                                        index,
                                                                        "satuan",
                                                                        e.target.value
                                                                    )
                                                                }
                                                            >
                                                                <option value="per_jamaah">Per jamaah</option>
                                                                <option value="per_grup">Per grup</option>
                                                            </select>
                                                        </td>

                                                        <td className="px-3 py-3">
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-[var(--brand)] disabled:bg-slate-50"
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
                                                            colSpan="6"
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

                                <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3.5 py-3">
                                    <Info
                                        size={15}
                                        className="mt-0.5 shrink-0 text-slate-400"
                                    />
                                    <p className="text-[10px] leading-relaxed text-slate-500">
                                        Centang biaya yang ingin dimasukkan ke harga paket. Biaya per grup dibagi jumlah jamaah. Nilai SAR dikonversi ke Rupiah memakai nilai tukar di bagian Identitas Alternatif.
                                    </p>
                                </div>

                                {errors.komponen && (
                                    <p className="mt-2 text-xs text-red-500">
                                        {errors.komponen}
                                    </p>
                                )}
                            </div>
                        </section>

                            </div>

                            <aside className="lg:sticky lg:top-5">
                                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                                    <div className="bg-[var(--brand)] p-4 text-white">
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                                                Ringkasan Harga
                                            </p>
                                            <Wallet size={17} className="text-amber-300" />
                                        </div>
                                        <p className="mt-1 text-[10px] text-slate-300">
                                            Perkiraan harga jual untuk setiap tipe kamar.
                                        </p>
                                    </div>

                                    <div className="space-y-3 p-4">
                                        <div>
                                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                                                Paket Induk
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-800">
                                                {perencanaan.nama_perencanaan || "-"}
                                            </p>
                                            <p className="mt-1 text-[10px] text-slate-500">
                                                {perencanaan.kode_perencanaan ||
                                                    `PKT-${perencanaan.id}`}
                                                {" · "}
                                                {tanggal(
                                                    perencanaan.tanggal_keberangkatan
                                                )}
                                                {" · "}
                                                {formatAngka(
                                                    perencanaan.jumlah_jamaah
                                                )}{" "}
                                                jamaah
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                                            <span className="text-slate-500">Penerbangan</span>
                                            <span className="text-right font-semibold text-slate-700">
                                                {perencanaan.penerbangan?.nama_maskapai || "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="text-slate-500">Tiket / jamaah</span>
                                            <span className="font-semibold text-slate-700">
                                                {formatRupiah(perencanaan.penerbangan?.harga_tiket)}
                                            </span>
                                        </div>
                                        <div className="space-y-2 border-t border-slate-100 pt-3">
                                            {hargaJualRingkas.map((item) => (
                                                <div
                                                    key={item.key}
                                                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 ${
                                                        item.key === "quad"
                                                            ? "border-[var(--brand)]/20 bg-[var(--brand-50)]"
                                                            : "border-slate-200 bg-white"
                                                    }`}
                                                >
                                                    <div>
                                                        <span className="block text-xs font-semibold text-slate-700">
                                                            {item.label}
                                                        </span>
                                                        <span className="text-[9px] text-slate-400">
                                                            {item.kapasitas} orang / kamar
                                                        </span>
                                                    </div>
                                                    <span className="text-right text-xs font-bold text-[var(--brand)]">
                                                        {formatRupiah(item.harga)}
                                                        <span className="block text-[9px] font-normal text-slate-400">
                                                            per jamaah
                                                        </span>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
                                            Harga sudah termasuk tiket, hotel, dan{" "}
                                            {jumlahAktif} komponen biaya. Kurs SAR: Rp{" "}
                                            {formatAngka(data.kurs_sar)}.
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="hidden w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--brand-600)] disabled:cursor-not-allowed disabled:opacity-60 lg:inline-flex"
                                        >
                                            <Save size={15} />
                                            {processing
                                                ? "Menyimpan..."
                                                : "Simpan Alternatif"}
                                        </button>
                                        <Link
                                            href={`/paket/${perencanaan.id}`}
                                            className="hidden w-full items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 lg:inline-flex"
                                        >
                                            Batal
                                        </Link>
                                    </div>
                                </section>
                            </aside>
                        </div>

                        <div className="sticky bottom-0 z-10 border-t border-slate-200 bg-white/95 py-3 backdrop-blur lg:hidden">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-6 py-3 text-xs font-bold text-white transition hover:bg-[var(--brand-600)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={16} />
                                {processing ? "Menyimpan..." : "Simpan Alternatif"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </AdminLayout>
    );
}
