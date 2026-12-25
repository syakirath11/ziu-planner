
import React, { useMemo, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Hotel,
    Package,
    Wallet,
    Save,
    MapPin,
    CheckCircle2,
    Circle,
    Plus,
    Trash2,
} from "lucide-react";

const formatAngka = (value) =>
    new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const tanggal = (value) => {
    if (!value) return "-";

    const [year, month, day] = String(value).substring(0, 10).split("-");

    if (!year || !month || !day) return value;

    return new Date(Number(year), Number(month) - 1, Number(day))
        .toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
};

const lokasiSama = (lokasi, tujuan) => {
    const value = String(lokasi || "").toLowerCase();

    if (tujuan === "Makkah") {
        return (
            value.includes("makkah") ||
            value.includes("mekkah") ||
            value.includes("mekah")
        );
    }

    return value.includes("madinah") || value.includes("medina");
};

const normalisasiNama = (nama) =>
    String(nama || "").trim().toLowerCase();

// Komponen yang sudah tersimpan tampil lebih dulu, lalu komponen master
// yang belum dipakai supaya bisa ditambahkan.
const buatDataKomponen = (tersimpan = [], master = []) => {
    const dipakai = tersimpan.map((item) => ({
        kode: `tersimpan-${item.id}`,
        id_komponen_biaya: item.id_komponen_biaya ?? null,
        nama_komponen: item.nama_komponen || "",
        kategori: item.kategori ?? null,
        satuan: item.satuan || "per_jamaah",
        mata_uang: item.mata_uang || "IDR",
        nominal: item.nominal ?? "0",
        keterangan: item.keterangan ?? null,
        dipilih: true,
        standar: Boolean(item.id_komponen_biaya),
    }));

    const belumDipakai = master
        .filter(
            (item) =>
                !tersimpan.some(
                    (detail) =>
                        detail.id_komponen_biaya === item.id_komponen_biaya ||
                        normalisasiNama(detail.nama_komponen) ===
                            normalisasiNama(item.nama_komponen)
                )
        )
        .map((item) => ({
            kode: `master-${item.id_komponen_biaya}`,
            id_komponen_biaya: item.id_komponen_biaya,
            nama_komponen: item.nama_komponen,
            kategori: item.kategori ?? null,
            satuan: item.satuan || "per_jamaah",
            mata_uang: item.mata_uang || "IDR",
            nominal: item.nominal ?? "0",
            keterangan: item.keterangan ?? null,
            dipilih: false,
            standar: true,
        }));

    return [...dipakai, ...belumDipakai];
};

const periodeSesuaiPerjalanan = (item, perencanaan) => {
    const potong = (nilai) => String(nilai || "").slice(0, 10);
    const berangkat = potong(perencanaan?.tanggal_keberangkatan);
    const pulang = potong(perencanaan?.penerbangan?.tanggal_kepulangan) || berangkat;

    return (
        !berangkat ||
        (potong(item.mulai) <= pulang && potong(item.akhir) >= berangkat)
    );
};

const buatDataHotel = (alternatif, hotelTersedia) => {
    return ["Makkah", "Madinah"].map((jenis) => {
        const detail = alternatif.detail_hotel?.find(
            (item) => item.jenis_lokasi === jenis
        );

        const hotel = hotelTersedia.find(
            (item) =>
                String(item.id) ===
                String(detail?.id_penawaran_hotel)
        );

        const daftar = hotel?.data_periode_harga || [];
        const bagian = String(detail?.periode_harga || "").split(" - ");

        const mulai = (bagian[0] || "").trim().substring(0, 10);
        const akhir = (bagian[1] || "").trim().substring(0, 10);

        // Nomor periode memakai data asli (periode_index), bukan urutan tampil.
        const periode = daftar.find(
            (item) =>
                String(item.mulai || "").substring(0, 10) === mulai &&
                String(item.akhir || "").substring(0, 10) === akhir
        );

        return {
            id_penawaran_hotel: detail?.id_penawaran_hotel
                ? String(detail.id_penawaran_hotel)
                : "",
            jenis_lokasi: jenis,
            periode_index: periode ? String(periode.periode_index) : "",
            jumlah_malam: String(
                detail?.jumlah_malam || (jenis === "Makkah" ? 5 : 4)
            ),
        };
    });
};

const fieldClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:bg-slate-100 disabled:text-slate-400";

function Label({ children }) {
    return (
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {children}
        </label>
    );
}

function ErrorText({ children }) {
    return children ? (
        <p className="mt-1 text-xs text-red-600">{children}</p>
    ) : null;
}

function HotelField({ jenis, hotelTersedia, perencanaan, value, onChange, errors }) {
    const pilihanHotel = hotelTersedia.filter((hotel) =>
        lokasiSama(hotel.lokasi_hotel, jenis)
    );

    const hotelTerpilih = hotelTersedia.find(
        (hotel) =>
            String(hotel.id) === String(value.id_penawaran_hotel)
    );

    const daftarPeriode = hotelTerpilih?.data_periode_harga || [];
    const periode = daftarPeriode.find(
        (item) => String(item.periode_index) === String(value.periode_index)
    );

    return (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
            <div className="mb-3 flex items-center gap-2">
                <div className="flex items-center justify-center text-amber-700">
                    <MapPin size={16} />
                </div>
                <h3 className="text-sm font-bold text-[var(--brand-dark)]">
                    Hotel {jenis}
                </h3>
            </div>

            <div className="space-y-3">
                <div>
                    <Label>Pilih penawaran hotel</Label>
                    <select
                        value={value.id_penawaran_hotel}
                        onChange={(e) => {
                            const cocok = hotelTersedia
                                .find((item) => String(item.id) === e.target.value)
                                ?.data_periode_harga?.find((item) =>
                                    periodeSesuaiPerjalanan(item, perencanaan)
                                );

                            onChange({
                                ...value,
                                id_penawaran_hotel: e.target.value,
                                periode_index: cocok ? String(cocok.periode_index) : "",
                            });
                        }}
                        className={fieldClass}
                    >
                        <option value="">Pilih hotel {jenis}</option>
                        {pilihanHotel.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.nama_hotel} — {item.nama_vendor}
                            </option>
                        ))}
                    </select>
                    <ErrorText>{errors?.id_penawaran_hotel}</ErrorText>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <Label>Periode harga</Label>
                        <select
                            value={value.periode_index}
                            onChange={(e) =>
                                onChange({
                                    ...value,
                                    periode_index: e.target.value,
                                })
                            }
                            disabled={!hotelTerpilih || !daftarPeriode.length}
                            className={fieldClass}
                        >
                            <option value="">
                                {daftarPeriode.length ? "Pilih periode" : "Tidak ada periode harga"}
                            </option>
                            {daftarPeriode.map((item) => (
                                <option
                                    key={item.periode_index}
                                    value={item.periode_index}
                                    disabled={!periodeSesuaiPerjalanan(item, perencanaan)}
                                >
                                    {tanggal(item.mulai)} - {tanggal(item.akhir)}
                                </option>
                            ))}
                        </select>
                        <ErrorText>{errors?.periode_index}</ErrorText>
                    </div>

                    <div>
                        <Label>Jumlah malam</Label>
                        <input
                            type="number"
                            min="1"
                            value={value.jumlah_malam}
                            onChange={(e) =>
                                onChange({
                                    ...value,
                                    jumlah_malam: e.target.value,
                                })
                            }
                            className={fieldClass}
                        />
                        <ErrorText>{errors?.jumlah_malam}</ErrorText>
                    </div>
                </div>
            </div>

            {periode && (
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white p-3">
                    {["quad", "triple", "double"].map((tipe) => (
                        <div key={tipe}>
                            <p className="text-[11px] capitalize text-slate-500">
                                {tipe}
                            </p>
                            <p className="mt-1 text-sm font-bold text-slate-800">
                                {formatAngka(periode[tipe])}
                            </p>
                            <p className="text-[10px] text-slate-400">
                                {hotelTerpilih.mata_uang}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Edit({
    perencanaan,
    alternatif,
    hotel = [],
    komponen = [],
    komponenMaster = [],
}) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
        transform,
    } = useForm({
        nama_alternatif: alternatif.nama_alternatif || "",
        deskripsi: alternatif.deskripsi || "",
        kurs_sar: String(alternatif.kurs_sar || 4900),
        hotel: buatDataHotel(alternatif, hotel),
        komponen: buatDataKomponen(komponen, komponenMaster),
    });

    const [filterTerpilih, setFilterTerpilih] = useState(true);

    const komponenAktif = useMemo(
        () => data.komponen.filter((item) => item.dipilih),
        [data.komponen]
    );

    const daftarTampilan = filterTerpilih
        ? data.komponen.filter((item) => item.dipilih)
        : data.komponen;

    const ubahHotel = (index, value) => {
        const baru = [...data.hotel];
        baru[index] = value;
        setData("hotel", baru);
    };

    const ubahKomponen = (index, field, value) => {
        const baru = [...data.komponen];
        baru[index] = {
            ...baru[index],
            [field]: value,
        };
        setData("komponen", baru);
    };

    const pilihSemua = (status) => {
        setData(
            "komponen",
            data.komponen.map((item) => ({
                ...item,
                dipilih: status,
            }))
        );
    };

    const tambahKomponen = () => {
        setData("komponen", [
            ...data.komponen,
            {
                kode: `tambahan-${Date.now()}`,
                id_komponen_biaya: null,
                nama_komponen: "",
                kategori: null,
                satuan: "per_jamaah",
                mata_uang: "IDR",
                nominal: "0",
                dipilih: true,
                standar: false,
            },
        ]);
    };

    const hapusKomponen = (index) => {
        const baru = [...data.komponen];
        baru.splice(index, 1);
        setData("komponen", baru);
    };

    const simpanPerubahan = (e) => {
        e.preventDefault();

        transform((form) => ({
            ...form,
            komponen: form.komponen
                .filter((item) => item.dipilih)
                .map(({ kode, standar, dipilih, ...item }) => item),
        }));

        put(
            `/paket/${perencanaan.id}/alternatif/${alternatif.id}`,
            {
                preserveScroll: true,
                onFinish: () => transform((form) => form),
            }
        );
    };

    return (
        <AdminLayout title="Edit Alternatif Paket">
            <Head title={`Edit ${alternatif.nama_alternatif}`} />

            <main className="mx-auto w-full max-w-6xl min-w-0 space-y-4 pb-8">
                {/* HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={`/paket/${perencanaan.id}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={17} />
                        </Link>

                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-[var(--brand-dark)]">
                                Edit Alternatif Paket
                            </h1>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Atur hotel dan komponen biaya alternatif.
                            </p>
                        </div>
                    </div>

                    <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                        {alternatif.nama_alternatif}
                    </span>
                </div>

                {/* INFORMASI PERENCANAAN */}
                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex items-center gap-2 bg-[var(--brand-dark)] px-4 py-3 text-white">
                        <Package size={16} className="text-amber-400" />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                            Perencanaan Induk
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div>
                            <h2 className="text-sm font-bold text-[var(--brand-dark)]">
                                {perencanaan.nama_perencanaan}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {perencanaan.kode_perencanaan || "-"}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                                {formatAngka(perencanaan.jumlah_jamaah)} Jamaah
                            </span>
                            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                                Kurs awal: Rp {formatAngka(data.kurs_sar)}/SAR
                            </span>
                        </div>
                    </div>
                </section>

                <form onSubmit={simpanPerubahan} className="space-y-4">
                    {/* INFORMASI ALTERNATIF */}
                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                            <div className="flex items-center justify-center text-[var(--brand)]">
                                <Package size={16} />
                            </div>
                            <h2 className="text-sm font-bold text-[var(--brand-dark)]">
                                Informasi Alternatif
                            </h2>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            <div>
                                <Label>Nama alternatif *</Label>
                                <input
                                    value={data.nama_alternatif}
                                    onChange={(e) =>
                                        setData("nama_alternatif", e.target.value)
                                    }
                                    className={fieldClass}
                                    placeholder="Contoh: Hemat"
                                />
                                <ErrorText>{errors.nama_alternatif}</ErrorText>
                            </div>

                            <div>
                                <Label>Kurs SAR ke Rupiah *</Label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.kurs_sar}
                                    onChange={(e) =>
                                        setData("kurs_sar", e.target.value)
                                    }
                                    className={fieldClass}
                                />
                                <ErrorText>{errors.kurs_sar}</ErrorText>
                            </div>

                            <div className="md:col-span-2">
                                <Label>Deskripsi alternatif</Label>
                                <textarea
                                    rows={2}
                                    value={data.deskripsi}
                                    onChange={(e) =>
                                        setData("deskripsi", e.target.value)
                                    }
                                    className={fieldClass}
                                    placeholder="Keterangan singkat alternatif paket..."
                                />
                                <ErrorText>{errors.deskripsi}</ErrorText>
                            </div>
                        </div>
                    </section>

                    {/* HOTEL */}
                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                            <div className="flex items-center justify-center text-amber-700">
                                <Hotel size={17} />
                            </div>
                            <h2 className="text-sm font-bold text-[var(--brand-dark)]">
                                Pilihan Hotel
                            </h2>
                        </div>

                        <div className="grid gap-3 xl:grid-cols-2">
                            {data.hotel.map((item, index) => (
                                <HotelField
                                    key={item.jenis_lokasi}
                                    jenis={item.jenis_lokasi}
                                    hotelTersedia={hotel}
                                    perencanaan={perencanaan}
                                    value={item}
                                    onChange={(value) =>
                                        ubahHotel(index, value)
                                    }
                                    errors={{
                                        id_penawaran_hotel:
                                            errors[`hotel.${index}.id_penawaran_hotel`],
                                        periode_index:
                                            errors[`hotel.${index}.periode_index`],
                                        jumlah_malam:
                                            errors[`hotel.${index}.jumlah_malam`],
                                    }}
                                />
                            ))}
                        </div>
                        <ErrorText>{errors.hotel}</ErrorText>
                    </section>

                    {/* KOMPONEN BIAYA */}
                    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
                            <div className="flex items-center gap-2">
                                <div className="flex items-center justify-center text-amber-700">
                                    <Wallet size={16} />
                                </div>
                                <h2 className="text-sm font-bold text-[var(--brand-dark)]">
                                    Komponen Biaya
                                </h2>
                                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                                    {komponenAktif.length} digunakan
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setFilterTerpilih(!filterTerpilih)}
                                    className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    {filterTerpilih
                                        ? `Komponen lainnya (${data.komponen.length - komponenAktif.length})`
                                        : "Sembunyikan yang tidak dipakai"}
                                </button>
                                <button
                                    type="button"
                                    onClick={tambahKomponen}
                                    className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-dark)] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1b3856]"
                                >
                                    <Plus size={13} />
                                    Tambah Komponen
                                </button>
                            </div>
                        </div>

                        <div className="space-y-1.5 p-2.5">
                            <ErrorText>{errors.komponen}</ErrorText>

                            <div className="hidden grid-cols-[minmax(0,1fr)_112px_104px_76px_26px] items-center gap-2 px-2 text-[10px] font-semibold text-slate-500 sm:grid">
                                <span>Komponen</span>
                                <span>Nominal</span>
                                <span>Satuan</span>
                                <span>Mata Uang</span>
                                <span></span>
                            </div>

                            <div className="space-y-1.5">
                                {daftarTampilan.map((item) => {
                                    const index = data.komponen.indexOf(item);

                                    return (
                                        <div
                                            key={item.kode}
                                            className={`rounded-lg border px-2 py-1.5 transition ${
                                                item.dipilih
                                                    ? "border-slate-200 bg-white"
                                                    : "border-slate-100 bg-slate-50"
                                            }`}
                                        >
                                            <div className="grid gap-1.5 sm:grid-cols-[minmax(0,1fr)_112px_104px_76px_26px] sm:items-center sm:gap-2">
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            ubahKomponen(
                                                                index,
                                                                "dipilih",
                                                                !item.dipilih
                                                            )
                                                        }
                                                        className={`shrink-0 ${
                                                            item.dipilih
                                                                ? "text-amber-600"
                                                                : "text-slate-300 hover:text-slate-500"
                                                        }`}
                                                        aria-label={
                                                            item.dipilih
                                                                ? "Keluarkan komponen"
                                                                : "Gunakan komponen"
                                                        }
                                                        title={
                                                            item.dipilih
                                                                ? "Keluarkan dari alternatif"
                                                                : "Gunakan komponen"
                                                        }
                                                    >
                                                        {item.dipilih ? (
                                                            <CheckCircle2 size={16} />
                                                        ) : (
                                                            <Circle size={16} />
                                                        )}
                                                    </button>

                                                    <div className="min-w-0 flex-1">
                                                        {item.standar ? (
                                                            <p
                                                                className="truncate px-1 py-1 text-xs font-medium text-slate-700"
                                                                title={item.nama_komponen}
                                                            >
                                                                {item.nama_komponen}
                                                            </p>
                                                        ) : (
                                                            <input
                                                                value={item.nama_komponen}
                                                                disabled={!item.dipilih}
                                                                onChange={(e) =>
                                                                    ubahKomponen(
                                                                        index,
                                                                        "nama_komponen",
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 disabled:bg-slate-50 disabled:text-slate-400"
                                                                placeholder="Nama komponen"
                                                            />
                                                        )}
                                                        <ErrorText>
                                                            {errors[`komponen.${index}.nama_komponen`]}
                                                        </ErrorText>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="mb-0.5 block text-[10px] text-slate-400 sm:hidden">
                                                        Nominal
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={item.nominal}
                                                        disabled={!item.dipilih}
                                                        onChange={(e) =>
                                                            ubahKomponen(
                                                                index,
                                                                "nominal",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs tabular-nums text-slate-700 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 disabled:bg-slate-50 disabled:text-slate-400"
                                                        placeholder="0"
                                                    />
                                                    <ErrorText>
                                                        {errors[`komponen.${index}.nominal`]}
                                                    </ErrorText>
                                                </div>

                                                <div>
                                                    <label className="mb-0.5 block text-[10px] text-slate-400 sm:hidden">
                                                        Satuan
                                                    </label>
                                                    <select
                                                        value={item.satuan}
                                                        disabled={!item.dipilih}
                                                        aria-label={`Satuan ${item.nama_komponen}`}
                                                        onChange={(e) =>
                                                            ubahKomponen(
                                                                index,
                                                                "satuan",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-xs text-slate-700 outline-none focus:border-amber-400 disabled:bg-slate-50 disabled:text-slate-400"
                                                    >
                                                        <option value="per_jamaah">Per jamaah</option>
                                                        <option value="per_grup">Per grup</option>
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="mb-0.5 block text-[10px] text-slate-400 sm:hidden">
                                                        Mata uang
                                                    </label>
                                                    <select
                                                        value={item.mata_uang}
                                                        disabled={!item.dipilih}
                                                        onChange={(e) =>
                                                            ubahKomponen(
                                                                index,
                                                                "mata_uang",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="w-full rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-xs text-slate-700 outline-none focus:border-amber-400 disabled:bg-slate-50 disabled:text-slate-400"
                                                    >
                                                        <option value="IDR">IDR</option>
                                                        <option value="SAR">SAR</option>
                                                    </select>
                                                </div>

                                                <div className="flex justify-end">
                                                    {!item.standar && (
                                                        <button
                                                            type="button"
                                                            onClick={() => hapusKomponen(index)}
                                                            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                            title="Hapus komponen"
                                                        >
                                                            <Trash2 size={13} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {daftarTampilan.length === 0 && (
                                    <div className="rounded-lg border border-dashed border-slate-200 px-3 py-5 text-center">
                                        <p className="text-xs text-slate-500">
                                            Belum ada komponen yang digunakan.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setFilterTerpilih(false)}
                                            className="mt-1 text-[11px] font-semibold text-amber-700 hover:underline"
                                        >
                                            Pilih komponen dari master
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* TOMBOL */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                        <Link
                            href={`/paket/${perencanaan.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={14} />
                            Kembali
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-dark)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1b3856] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={15} />
                            {processing ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </div>
                </form>
            </main>
        </AdminLayout>
    );
}
