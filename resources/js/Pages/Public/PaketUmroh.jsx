import React, { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import PublicLayout from "@/Layouts/PublicLayout";
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    Clock,
    Hotel,
    MapPin,
    MessageCircle,
    Search,
    SlidersHorizontal,
    X,
} from "lucide-react";

/* ============================================================
   KONSTANTA & FUNGSI BANTU
============================================================ */

const WA_LINK = "https://wa.me/6282186227662";

const formatRupiah = (angka) => {
    if (angka === null || angka === undefined || angka === "") {
        return "Belum tersedia";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka));
};

const kunciTanggal = (tanggal) =>
    tanggal ? String(tanggal).slice(0, 10) : "";

const parseTanggal = (tanggal) => {
    if (!tanggal) return null;

    // Menghindari pergeseran tanggal akibat zona waktu.
    const date = new Date(`${kunciTanggal(tanggal)}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
};

const formatTanggal = (tanggal) => {
    if (!tanggal) return "Jadwal belum ditentukan";

    const date = parseTanggal(tanggal);

    if (!date) return tanggal;

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
};

const formatBulan = (kunci) => {
    const date = parseTanggal(`${kunci}-01`);

    if (!date) return kunci;

    return new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
    }).format(date);
};

const getDurasi = (penerbangan) => {
    if (!penerbangan?.durasi_hari) {
        return "Menyesuaikan program";
    }

    return `${penerbangan.durasi_hari} hari`;
};

const getHotel = (daftarHotel) => {
    if (!daftarHotel || daftarHotel.length === 0) {
        return "Informasi hotel menyusul";
    }

    const lokasi = [
        ...new Set(
            daftarHotel
                .map((hotel) => hotel.jenis_lokasi || hotel.lokasi_hotel)
                .filter(Boolean)
        ),
    ];

    return lokasi.length > 0 ? lokasi.join(" • ") : "Hotel Makkah & Madinah";
};

const getHargaTerendah = (item) => {
    const daftar = [
        item.harga_jual_quad,
        item.harga_jual_triple,
        item.harga_jual_double,
    ]
        .map(Number)
        .filter((n) => n > 0);

    return daftar.length > 0 ? Math.min(...daftar) : null;
};

const URUTAN = [
    { nilai: "terdekat", label: "Keberangkatan terdekat" },
    { nilai: "termurah", label: "Harga terendah" },
    { nilai: "termahal", label: "Harga tertinggi" },
];

function KartuPaket({ item }) {
    const perencanaan = item.perencanaan || {};
    const penerbangan = perencanaan.penerbangan || {};
    const hotel = item.detail_hotel || [];
    const hargaTerendah = getHargaTerendah(item);

    return (
        <Link
            href={`/paket-umroh/${item.id}`}
            className="group flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A4B] focus-visible:ring-offset-2"
        >
            <div className="relative h-56 overflow-hidden bg-slate-200 sm:h-60">
                {item.brosur_url ? (
                    <iframe
                        src={`${item.brosur_url}?preview=1&thumbnail=1`}
                        title={`Foto brosur ${perencanaan.nama_perencanaan || "paket umroh"}`}
                        loading="lazy"
                        tabIndex={-1}
                        className="pointer-events-none absolute inset-0 h-full w-full border-0"
                    />
                ) : (
                    <img
                        src="images/makkah-login.jpg"
                        alt={`Suasana Masjidil Haram untuk ${perencanaan.nama_perencanaan || "paket umroh"}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                )}
                <span className="absolute left-5 top-5 max-w-[calc(100%-2.5rem)] truncate rounded-full bg-white/95 px-3.5 py-2 text-[11px] font-semibold text-emerald-800 shadow-sm">
                    {item.nama_alternatif || "Paket Umroh"}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <h3 className="line-clamp-2 min-h-[3rem] text-lg font-semibold leading-7 text-[#10243A]">
                    {perencanaan.nama_perencanaan || "Paket Umroh ZIU"}
                </h3>

                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-slate-500">
                    <div className="flex min-w-0 items-center gap-2">
                        <CalendarDays size={19} className="shrink-0 text-[#71827E]" />
                        <span className="truncate">
                            {formatTanggal(perencanaan.tanggal_keberangkatan)}
                        </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        <Clock size={15} className="text-[#71827E]" />
                        {getDurasi(penerbangan)}
                    </div>
                </div>

                <div className="mt-3 flex min-h-10 items-center gap-2.5 text-sm leading-5 text-slate-500">
                    <Hotel size={19} className="shrink-0 text-[#71827E]" />
                    <span className="line-clamp-2">{getHotel(hotel)}</span>
                </div>

                <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#DCE5E1] pt-4">
                    <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                            Mulai dari
                        </p>
                        <p className="mt-1 truncate text-lg font-bold tracking-tight text-emerald-800 sm:text-xl">
                            {hargaTerendah
                                ? formatRupiah(hargaTerendah)
                                : "Hubungi kami"}
                        </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#DCE5E1] px-3.5 py-2.5 text-sm font-semibold text-emerald-800 transition group-hover:border-emerald-700 group-hover:bg-emerald-800 group-hover:text-white">
                        Lihat Detail
                    </span>
                </div>
            </div>
        </Link>
    );
}

/* ============================================================
   HALAMAN
============================================================ */

export default function PaketUmroh({ paket = [] }) {
    const [kata, setKata] = useState("");
    const [bulan, setBulan] = useState("semua");
    const [urutan, setUrutan] = useState("terdekat");

    // Daftar bulan keberangkatan yang tersedia, untuk filter.
    const daftarBulan = useMemo(() => {
        const kunci = paket
            .map((item) =>
                kunciTanggal(item.perencanaan?.tanggal_keberangkatan).slice(0, 7)
            )
            .filter(Boolean);

        return [...new Set(kunci)].sort();
    }, [paket]);

    const hasil = useMemo(() => {
        const cari = kata.trim().toLowerCase();

        const tersaring = paket.filter((item) => {
            const perencanaan = item.perencanaan || {};
            const penerbangan = perencanaan.penerbangan || {};

            if (bulan !== "semua") {
                const bulanItem = kunciTanggal(
                    perencanaan.tanggal_keberangkatan
                ).slice(0, 7);

                if (bulanItem !== bulan) return false;
            }

            if (!cari) return true;

            const teks = [
                perencanaan.nama_perencanaan,
                item.nama_alternatif,
                penerbangan.nama_maskapai,
                getHotel(item.detail_hotel),
                ...(item.detail_hotel || []).map((h) => h.nama_hotel),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return teks.includes(cari);
        });

        const urut = [...tersaring];

        if (urutan === "terdekat") {
            urut.sort((a, b) => {
                const ta = kunciTanggal(a.perencanaan?.tanggal_keberangkatan);
                const tb = kunciTanggal(b.perencanaan?.tanggal_keberangkatan);

                if (!ta && !tb) return 0;
                if (!ta) return 1;
                if (!tb) return -1;

                return ta.localeCompare(tb);
            });
        } else {
            const arah = urutan === "termurah" ? 1 : -1;

            urut.sort((a, b) => {
                const ha = getHargaTerendah(a);
                const hb = getHargaTerendah(b);

                if (ha === null && hb === null) return 0;
                if (ha === null) return 1;
                if (hb === null) return -1;

                return (ha - hb) * arah;
            });
        }

        return urut;
    }, [paket, kata, bulan, urutan]);

    const adaFilter = kata.trim() !== "" || bulan !== "semua";

    const resetFilter = () => {
        setKata("");
        setBulan("semua");
    };

    return (
        <>
            <Head title="Paket Umroh - ZIU Tour & Travel" />

            <PublicLayout>
                {/* HERO */}
                <section className="relative overflow-hidden bg-[#10243A]">
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1800"
                            alt=""
                            className="h-full w-full object-cover opacity-25"
                        />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-r from-[#10243A] via-[#10243A]/90 to-[#10243A]/40" />

                    <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#C69A4B]">
                            ZIU Tour & Travel
                        </p>

                        <h1 className="max-w-2xl text-3xl font-bold leading-tight text-white md:text-4xl">
                            Temukan Paket Umroh
                            <span className="block text-[#D6B36F]">
                                Pilihan Anda
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">
                            Pilih perjalanan ibadah yang sesuai dengan
                            kebutuhan dan rencana Anda bersama ZIU Tour & Travel
                            Haji & Umroh Service.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-100">
                            <span className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 backdrop-blur">
                                <BookOpen size={14} className="text-[#D6B36F]" />
                                Brosur lengkap tiap paket
                            </span>

                            <span className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 backdrop-blur">
                                <MapPin size={14} className="text-[#D6B36F]" />
                                {paket.length} paket tersedia
                            </span>
                        </div>
                    </div>
                </section>

                {/* DAFTAR PAKET */}
                <section className="bg-[#F8F9FB] py-10">
                    <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
                        <div className="mb-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-[#C69A4B]">
                                Pilihan Perjalanan
                            </p>

                            <h2 className="mt-1 text-2xl font-bold text-[#10243A]">
                                Paket Umroh Kami
                            </h2>

                            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                                Pilihan perjalanan umroh dari ZIU Tour & Travel.
                                Pilih paket untuk melihat informasi lengkap.
                            </p>
                        </div>

                        {paket.length > 0 && (
                            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                                <div className="grid gap-3 md:grid-cols-[1fr_220px_220px]">
                                    {/* Pencarian */}
                                    <label className="relative block">
                                        <span className="sr-only">
                                            Cari paket
                                        </span>
                                        <Search
                                            size={16}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            type="search"
                                            value={kata}
                                            onChange={(e) =>
                                                setKata(e.target.value)
                                            }
                                            placeholder="Cari nama paket, maskapai, atau hotel"
                                            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F8F9FB] pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#C69A4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69A4B]/30"
                                        />
                                    </label>

                                    {/* Bulan keberangkatan */}
                                    <label className="relative block">
                                        <span className="sr-only">
                                            Bulan keberangkatan
                                        </span>
                                        <CalendarDays
                                            size={16}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <select
                                            value={bulan}
                                            onChange={(e) =>
                                                setBulan(e.target.value)
                                            }
                                            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-[#F8F9FB] pl-10 pr-3 text-sm text-slate-700 focus:border-[#C69A4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69A4B]/30"
                                        >
                                            <option value="semua">
                                                Semua bulan
                                            </option>
                                            {daftarBulan.map((b) => (
                                                <option key={b} value={b}>
                                                    {formatBulan(b)}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    {/* Urutan */}
                                    <label className="relative block">
                                        <span className="sr-only">
                                            Urutkan
                                        </span>
                                        <SlidersHorizontal
                                            size={16}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <select
                                            value={urutan}
                                            onChange={(e) =>
                                                setUrutan(e.target.value)
                                            }
                                            className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-[#F8F9FB] pl-10 pr-3 text-sm text-slate-700 focus:border-[#C69A4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69A4B]/30"
                                        >
                                            {URUTAN.map((u) => (
                                                <option
                                                    key={u.nilai}
                                                    value={u.nilai}
                                                >
                                                    {u.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                    <p aria-live="polite">
                                        Menampilkan{" "}
                                        <strong className="text-[#10243A]">
                                            {hasil.length}
                                        </strong>{" "}
                                        dari {paket.length} paket
                                    </p>

                                    {adaFilter && (
                                        <button
                                            type="button"
                                            onClick={resetFilter}
                                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-600 transition hover:bg-slate-200"
                                        >
                                            <X size={12} />
                                            Hapus filter
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {paket.length > 0 && (
                            <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-4 text-sm leading-6 text-amber-800">
                                Informasi paket dan harga dapat berubah. Silakan
                                hubungi tim ZIU untuk konfirmasi jadwal dan
                                ketersediaan.
                            </p>
                        )}

                        {paket.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F3E9]">
                                    <MapPin
                                        size={22}
                                        className="text-[#C69A4B]"
                                    />
                                </div>

                                <h3 className="mt-4 text-base font-bold text-[#10243A]">
                                    Paket Umroh Belum Tersedia
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                    Saat ini belum ada paket umroh yang bisa
                                    ditampilkan. Silakan hubungi tim ZIU Tour &
                                    Travel untuk informasi perjalanan.
                                </p>

                                <Link
                                    href="/kontak"
                                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C69A4B]"
                                >
                                    Hubungi Kami
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        ) : hasil.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F3E9]">
                                    <Search
                                        size={22}
                                        className="text-[#C69A4B]"
                                    />
                                </div>

                                <h3 className="mt-4 text-base font-bold text-[#10243A]">
                                    Tidak ada paket yang cocok
                                </h3>

                                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                    Coba ubah kata kunci atau pilih bulan
                                    keberangkatan yang lain.
                                </p>

                                <button
                                    type="button"
                                    onClick={resetFilter}
                                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C69A4B]"
                                >
                                    Hapus filter
                                </button>
                            </div>
                        ) : (
                            <div
                                className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                                    hasil.length > 2 ? "lg:grid-cols-3" : "lg:grid-cols-2"
                                }`}
                            >
                                {hasil.map((item) => (
                                    <KartuPaket key={item.id} item={item} />
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* CTA */}
                <section className="bg-white py-12">
                    <div className="mx-auto max-w-5xl px-5">
                        <div className="rounded-3xl bg-[#10243A] px-6 py-10 text-center sm:px-10">
                            <MapPin
                                size={26}
                                className="mx-auto text-[#D6B36F]"
                            />

                            <h2 className="mt-3 text-xl font-bold text-white md:text-2xl">
                                Masih Bingung Memilih Paket Umroh?
                            </h2>

                            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
                                Tim ZIU Tour & Travel siap membantu memberikan
                                informasi dan konsultasi perjalanan sesuai
                                kebutuhan Anda.
                            </p>

                            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                                <a
                                    href={WA_LINK}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#C69A4B] px-6 py-3 text-sm font-semibold text-[#10243A] transition hover:bg-[#D6B36F]"
                                >
                                    <MessageCircle size={16} />
                                    Chat WhatsApp
                                </a>

                                <Link
                                    href="/kontak"
                                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                                >
                                    Hubungi Kami
                                    <ArrowRight size={15} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </PublicLayout>
        </>
    );
}