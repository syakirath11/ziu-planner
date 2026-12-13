
import React, { useEffect, useMemo, useState } from "react";
import { Head } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    PackageCheck,
    Search,
    CalendarDays,
    Users,
    Plane,
    Hotel,
    FileDown,
    CheckCircle2,
    X,
    Palette,
    ArrowUpRight,
    Sparkles,
    Plus,
    Trash2,
    Clock,
    Tag,
} from "lucide-react";

// ==========================================
// TEMA OWNER
// ==========================================

const WARNA = {
    utama: "#064E3B",
    sekunder: "#065F46",
    gold: "#D5A447",
};

// ==========================================
// HELPER
// ==========================================

const formatRupiah = (nilai) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(nilai || 0));

const formatJuta = (nilai) => {
    const n = Number(nilai || 0);

    if (n >= 1_000_000) {
        return `Rp ${(n / 1_000_000).toLocaleString("id-ID", {
            maximumFractionDigits: 1,
        })} jt`;
    }

    return formatRupiah(n);
};

const keTanggal = (value) => {
    if (!value) return null;

    const tanggal = new Date(`${String(value).slice(0, 10)}T00:00:00`);

    return isNaN(tanggal) ? null : tanggal;
};

const formatTanggal = (value) => {
    const tanggal = keTanggal(value);

    return tanggal
        ? tanggal.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          })
        : "-";
};

const hitungMundur = (value) => {
    const tanggal = keTanggal(value);

    if (!tanggal) return null;

    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);

    const selisih = Math.round(
        (tanggal - hariIni) / 86400000
    );

    if (selisih < 0) {
        return {
            teks: "Sudah berangkat",
            style: "bg-slate-100 text-slate-500",
        };
    }

    if (selisih === 0) {
        return {
            teks: "Hari ini",
            style: "bg-rose-50 text-rose-700",
        };
    }

    if (selisih <= 30) {
        return {
            teks: `H-${selisih}`,
            style: "bg-amber-50 text-amber-700",
        };
    }

    return {
        teks: `H-${selisih}`,
        style: "bg-emerald-50 text-emerald-700",
    };
};

const hargaTermurah = (item) => {
    const harga = [
        item.harga_jual_quad,
        item.harga_jual_triple,
        item.harga_jual_double,
    ]
        .map(Number)
        .filter((n) => n > 0);

    return harga.length ? Math.min(...harga) : 0;
};

const tanggalBerangkat = (item) =>
    item.perencanaan?.tanggal_keberangkatan ||
    item.perencanaan?.penerbangan?.tanggal_keberangkatan;

// ==========================================
// PILIHAN DESAIN BROSUR
// ==========================================

const pilihanDesain = [
    {
        value: "minimalis",
        nama: "Minimalis",
        deskripsi: "Sederhana, bersih, dan elegan.",
        warna: "bg-slate-100",
        aksen: "bg-slate-700",
    },
    {
        value: "editorial",
        nama: "Editorial",
        deskripsi: "Tampilan seperti majalah perjalanan.",
        warna: "bg-orange-50",
        aksen: "bg-orange-700",
    },
    {
        value: "luxury",
        nama: "Luxury",
        deskripsi: "Kesan eksklusif dengan nuansa premium.",
        warna: "bg-amber-50",
        aksen: "bg-amber-700",
    },
    {
        value: "modern",
        nama: "Modern",
        deskripsi: "Kontemporer, dinamis, dan profesional.",
        warna: "bg-blue-50",
        aksen: "bg-blue-700",
    },
    {
        value: "islamic",
        nama: "Islami",
        deskripsi: "Nuansa Islami yang hangat dan elegan.",
        warna: "bg-emerald-50",
        aksen: "bg-emerald-700",
    },
];

const JENIS_PROMO = [
    "Tagline",
    "Diskon",
    "Gratis",
    "Bonus",
    "Promo",
    "Informasi Khusus",
];

const PILIHAN_URUTAN = [
    { value: "terdekat", label: "Keberangkatan terdekat" },
    { value: "termurah", label: "Harga terendah" },
    { value: "termahal", label: "Harga tertinggi" },
    { value: "nama", label: "Nama paket (A-Z)" },
];

const PROMO_KOSONG = {
    jenis: "Tagline",
    teks: "",
};

// ==========================================
// HALAMAN KATALOG OWNER
// ==========================================

export default function Index({ alternatifList = [] }) {
    const [search, setSearch] = useState("");
    const [urutan, setUrutan] = useState("terdekat");

    const [paketTerpilih, setPaketTerpilih] = useState(null);
    const [elemenPromosi, setElemenPromosi] = useState([]);
    const [promosiBaru, setPromosiBaru] = useState(PROMO_KOSONG);
    const [errorPromosi, setErrorPromosi] = useState("");

    // ==========================================
    // PENCARIAN DAN PENGURUTAN
    // ==========================================

    const daftar = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        const hasil = alternatifList.filter((item) => {
            const perencanaan = item.perencanaan || {};

            return [
                perencanaan.nama_perencanaan,
                perencanaan.kode_perencanaan,
                item.nama_alternatif,
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(keyword)
                );
        });

        return [...hasil].sort((a, b) => {
            if (urutan === "termurah") {
                return hargaTermurah(a) - hargaTermurah(b);
            }

            if (urutan === "termahal") {
                return hargaTermurah(b) - hargaTermurah(a);
            }

            if (urutan === "nama") {
                return String(
                    a.perencanaan?.nama_perencanaan || ""
                ).localeCompare(
                    String(b.perencanaan?.nama_perencanaan || "")
                );
            }

            const ta =
                keTanggal(tanggalBerangkat(a))?.getTime() ?? Infinity;

            const tb =
                keTanggal(tanggalBerangkat(b))?.getTime() ?? Infinity;

            const hariIni = new Date().setHours(0, 0, 0, 0);

            const na = ta < hariIni ? Infinity : ta;
            const nb = tb < hariIni ? Infinity : tb;

            return na - nb;
        });
    }, [alternatifList, search, urutan]);

    // ==========================================
    // RINGKASAN KATALOG
    // ==========================================

    const ringkasan = useMemo(() => {
        const hariIni = new Date().setHours(0, 0, 0, 0);

        const mendatang = alternatifList
            .map((item) => keTanggal(tanggalBerangkat(item)))
            .filter((t) => t && t.getTime() >= hariIni)
            .sort((a, b) => a - b);

        const termurah = alternatifList
            .map(hargaTermurah)
            .filter((n) => n > 0);

        return {
            terdekat: mendatang[0]
                ? formatTanggal(mendatang[0])
                : "-",

            hargaMulai: termurah.length
                ? Math.min(...termurah)
                : 0,
        };
    }, [alternatifList]);

    // ==========================================
    // MODAL
    // ==========================================

    const bukaModal = (item) => {
        setPaketTerpilih(item);
        setElemenPromosi([]);
        setPromosiBaru(PROMO_KOSONG);
        setErrorPromosi("");
    };

    const tutupModal = () => {
        setPaketTerpilih(null);
        setElemenPromosi([]);
        setPromosiBaru(PROMO_KOSONG);
        setErrorPromosi("");
    };

    useEffect(() => {
        if (!paketTerpilih) return;

        const onKey = (e) => {
            if (e.key === "Escape") {
                tutupModal();
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    }, [paketTerpilih]);

    // ==========================================
    // ELEMEN PROMOSI
    // ==========================================

    const tambahPromosi = () => {
        const teks = promosiBaru.teks.trim();

        if (!teks) {
            setErrorPromosi(
                "Isi teks promosi terlebih dahulu."
            );
            return;
        }

        setElemenPromosi((prev) => [
            ...prev,
            {
                id: Date.now(),
                jenis: promosiBaru.jenis,
                teks,
            },
        ]);

        setPromosiBaru(PROMO_KOSONG);
        setErrorPromosi("");
    };

    const ubahPromosi = (id, perubahan) =>
        setElemenPromosi((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, ...perubahan }
                    : item
            )
        );

    const hapusPromosi = (id) =>
        setElemenPromosi((prev) =>
            prev.filter((item) => item.id !== id)
        );

    // ==========================================
    // BUKA BROSUR
    // ==========================================

    const bukaBrosur = (tema) => {
        if (!paketTerpilih) return;

        const params = new URLSearchParams({
            tema_brosur: tema,
        });

        if (elemenPromosi.length > 0) {
            params.set(
                "elemen_promosi",
                JSON.stringify(
                    elemenPromosi.map(({ jenis, teks }) => ({
                        jenis,
                        teks,
                    }))
                )
            );
        }

        const url =
            `/paket/${paketTerpilih.perencanaan.id}` +
            `/alternatif/${paketTerpilih.id}/brosur?${params.toString()}`;

        window.open(
            url,
            "_blank",
            "noopener,noreferrer"
        );

        tutupModal();
    };

    // ==========================================
    // TAMPILAN
    // ==========================================

    return (
        <AdminLayout>
            <Head title="Katalog Paket Umroh" />

            <div className="mx-auto max-w-7xl space-y-6 pb-10">

                {/* HEADER OWNER */}
                <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] text-white shadow-sm">
                    <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">

                        <div className="max-w-xl">
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                                <PackageCheck size={14} />
                                Area Owner
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                Katalog Paket Umroh
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-emerald-100/80">
                                Daftar alternatif paket yang telah disetujui
                                dan siap ditawarkan kepada calon jamaah.
                            </p>
                        </div>

                        {/* RINGKASAN */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-3">

                            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
                                <p className="text-xl font-bold leading-none">
                                    {alternatifList.length}
                                </p>

                                <p className="mt-1.5 text-[11px] text-emerald-100/80">
                                    Paket disetujui
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
                                <p className="text-sm font-bold leading-none sm:text-base">
                                    {ringkasan.terdekat}
                                </p>

                                <p className="mt-1.5 text-[11px] text-emerald-100/80">
                                    Berangkat terdekat
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
                                <p className="text-sm font-bold leading-none text-amber-300 sm:text-base">
                                    {ringkasan.hargaMulai
                                        ? formatJuta(ringkasan.hargaMulai)
                                        : "-"}
                                </p>

                                <p className="mt-1.5 text-[11px] text-emerald-100/80">
                                    Harga mulai dari
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">

                    <div className="relative flex-1">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama paket, kode, atau alternatif..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                        />
                    </div>

                    <select
                        value={urutan}
                        onChange={(e) => setUrutan(e.target.value)}
                        aria-label="Urutkan paket"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                    >
                        {PILIHAN_URUTAN.map((p) => (
                            <option key={p.value} value={p.value}>
                                {p.label}
                            </option>
                        ))}
                    </select>

                    <p className="shrink-0 px-1 text-xs text-slate-500">
                        {daftar.length} dari {alternatifList.length} paket
                    </p>
                </div>

                {/* DAFTAR PAKET */}
                {daftar.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                        {daftar.map((item) => {
                            const perencanaan = item.perencanaan || {};
                            const penerbangan =
                                perencanaan.penerbangan || {};

                            const hotel = item.detail_hotel || [];

                            const mundur = hitungMundur(
                                tanggalBerangkat(item)
                            );

                            const termurah = hargaTermurah(item);

                            const hargaKamar = [
                                ["Quad", item.harga_jual_quad],
                                ["Triple", item.harga_jual_triple],
                                ["Double", item.harga_jual_double],
                            ];

                            return (
                                <article
                                    key={item.id}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg"
                                >
                                    <div className="flex-1 p-5 sm:p-6">

                                        {/* IDENTITAS + STATUS */}
                                        <div className="flex items-start justify-between gap-3">

                                            <div className="min-w-0">
                                                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                    {perencanaan.kode_perencanaan ||
                                                        "Perencanaan Paket"}
                                                </p>

                                                <h2 className="mt-1 text-lg font-bold leading-snug text-[#064E3B]">
                                                    {perencanaan.nama_perencanaan ||
                                                        "-"}
                                                </h2>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Alternatif {item.nama_alternatif}
                                                </p>
                                            </div>

                                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                                                <CheckCircle2 size={12} />
                                                Disetujui
                                            </span>
                                        </div>

                                        {/* JADWAL, JAMAAH, MASKAPAI */}
                                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-slate-600">

                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays
                                                    size={15}
                                                    className="text-slate-400"
                                                />

                                                <span className="font-semibold text-slate-700">
                                                    {formatTanggal(
                                                        tanggalBerangkat(item)
                                                    )}
                                                </span>

                                                {mundur && (
                                                    <span
                                                        className={`ml-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${mundur.style}`}
                                                    >
                                                        <Clock size={10} />
                                                        {mundur.teks}
                                                    </span>
                                                )}
                                            </span>

                                            <span className="inline-flex items-center gap-1.5">
                                                <Users
                                                    size={15}
                                                    className="text-slate-400"
                                                />

                                                {perencanaan.jumlah_jamaah || 0} jamaah
                                            </span>

                                            {penerbangan.nama_maskapai && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Plane
                                                        size={15}
                                                        className="text-slate-400"
                                                    />

                                                    {penerbangan.nama_maskapai}
                                                </span>
                                            )}
                                        </div>

                                        {/* HOTEL */}
                                        <div className="mt-5 border-t border-slate-100 pt-4">

                                            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                <Hotel size={13} />
                                                Akomodasi
                                            </p>

                                            {hotel.length > 0 ? (
                                                <ul className="space-y-2">
                                                    {hotel.map((h, index) => (
                                                        <li
                                                            key={h.id || index}
                                                            className="flex items-baseline justify-between gap-3 text-xs"
                                                        >
                                                            <span className="shrink-0 text-slate-400">
                                                                {h.jenis_lokasi ||
                                                                    h.lokasi_hotel ||
                                                                    "Hotel"}
                                                            </span>

                                                            <span className="truncate text-right font-semibold text-slate-700">
                                                                {h.nama_hotel || "-"}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-xs text-slate-400">
                                                    Informasi hotel tidak tersedia.
                                                </p>
                                            )}
                                        </div>

                                        {/* HARGA */}
                                        <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">

                                            <div className="flex items-end justify-between gap-3">
                                                <div>
                                                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                                        <Tag size={12} />
                                                        Mulai dari
                                                    </p>

                                                    <p className="mt-1 text-xl font-bold text-[#064E3B] sm:text-2xl">
                                                        {termurah
                                                            ? formatRupiah(termurah)
                                                            : "-"}
                                                    </p>
                                                </div>

                                                <p className="pb-1 text-[11px] text-slate-400">
                                                    per jamaah
                                                </p>
                                            </div>

                                            <div className="mt-3 grid grid-cols-3 divide-x divide-emerald-100 border-t border-emerald-100 pt-3">
                                                {hargaKamar.map(([label, harga]) => {
                                                    const termurahIni =
                                                        Number(harga) > 0 &&
                                                        Number(harga) === termurah;

                                                    return (
                                                        <div
                                                            key={label}
                                                            className="min-w-0 px-3 first:pl-0 last:pr-0"
                                                        >
                                                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                                                                {label}
                                                            </p>

                                                            <p
                                                                className={`mt-1 break-words text-xs font-bold tabular-nums ${
                                                                    termurahIni
                                                                        ? "text-emerald-700"
                                                                        : "text-slate-700"
                                                                }`}
                                                            >
                                                                {formatRupiah(harga)}
                                                            </p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* AKSI BROSUR */}
                                    <div className="flex justify-end border-t border-slate-100 bg-emerald-50/30 px-5 py-3 sm:px-6">
                                        <button
                                            type="button"
                                            onClick={() => bukaModal(item)}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#D5A447] px-4 py-2.5 text-xs font-bold text-[#064E3B] transition hover:bg-[#E3B85E]"
                                        >
                                            <FileDown size={15} />
                                            Unduh Brosur
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                            <PackageCheck size={27} />
                        </div>

                        <h3 className="mt-4 text-sm font-bold text-slate-700">
                            {search
                                ? "Paket tidak ditemukan"
                                : "Belum ada paket yang disetujui"}
                        </h3>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
                            {search
                                ? "Coba gunakan kata kunci nama perencanaan atau alternatif yang berbeda."
                                : "Alternatif paket akan muncul di sini setelah mendapatkan persetujuan dari Owner."}
                        </p>

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="mt-4 text-xs font-semibold text-emerald-700 hover:underline"
                            >
                                Hapus pencarian
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* ======================================
                MODAL PROMOSI DAN DESAIN BROSUR
            ====================================== */}

            {paketTerpilih && (
                <div
                    className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                    onClick={tutupModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pilih desain brosur"
                        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* HEADER MODAL */}
                        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-6 py-5">

                            <div className="min-w-0">
                                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                    <Palette size={15} />
                                    Brosur Paket
                                </div>

                                <h2 className="text-lg font-bold text-[#064E3B]">
                                    Atur dan Pilih Desain Brosur
                                </h2>

                                <p className="mt-1 truncate text-sm text-slate-500">
                                    {paketTerpilih.perencanaan?.nama_perencanaan ||
                                        "Paket Umroh"}
                                    {" · "}
                                    {paketTerpilih.nama_alternatif}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={tutupModal}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                aria-label="Tutup"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* ISI MODAL */}
                        <div className="flex-1 overflow-y-auto">

                            {/* LANGKAH 1: PROMOSI */}
                            <div className="border-b border-slate-100 bg-emerald-50/30 p-6">

                                <div className="flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#064E3B] text-[10px] font-bold text-white">
                                        1
                                    </span>

                                    <h3 className="text-sm font-bold text-[#064E3B]">
                                        Elemen Promosi
                                    </h3>

                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] text-slate-600">
                                        Opsional
                                    </span>
                                </div>

                                <p className="mt-1.5 text-xs text-slate-500">
                                    Tambahkan tagline, diskon, atau bonus
                                    yang ingin tampil di brosur. Dikosongkan
                                    untuk menggunakan tampilan standar.
                                </p>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {JENIS_PROMO.map((jenis) => (
                                        <button
                                            key={jenis}
                                            type="button"
                                            onClick={() =>
                                                setPromosiBaru((p) => ({
                                                    ...p,
                                                    jenis,
                                                }))
                                            }
                                            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                                                promosiBaru.jenis === jenis
                                                    ? "bg-[#064E3B] text-white"
                                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            {jenis}
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-3 flex gap-2">
                                    <input
                                        type="text"
                                        value={promosiBaru.teks}
                                        onChange={(e) => {
                                            setPromosiBaru((p) => ({
                                                ...p,
                                                teks: e.target.value,
                                            }));

                                            setErrorPromosi("");
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                tambahPromosi();
                                            }
                                        }}
                                        maxLength={150}
                                        placeholder="Contoh: Gratis Perlengkapan Umroh"
                                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={tambahPromosi}
                                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#065F46]"
                                    >
                                        <Plus size={14} />
                                        Tambah
                                    </button>
                                </div>

                                {errorPromosi && (
                                    <p className="mt-2 text-xs font-medium text-rose-600">
                                        {errorPromosi}
                                    </p>
                                )}

                                {/* DAFTAR PROMOSI */}
                                {elemenPromosi.length > 0 && (
                                    <ul className="mt-4 space-y-2">
                                        {elemenPromosi.map((item) => (
                                            <li
                                                key={item.id}
                                                className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-white p-3 sm:flex-row sm:items-center"
                                            >
                                                <select
                                                    value={item.jenis}
                                                    onChange={(e) =>
                                                        ubahPromosi(item.id, {
                                                            jenis: e.target.value,
                                                        })
                                                    }
                                                    aria-label="Jenis promosi"
                                                    className="w-fit shrink-0 rounded-md border border-emerald-200 bg-white px-2 py-2 text-[11px] font-bold text-emerald-800 outline-none focus:border-emerald-400"
                                                >
                                                    {JENIS_PROMO.map((j) => (
                                                        <option key={j} value={j}>
                                                            {j}
                                                        </option>
                                                    ))}
                                                </select>

                                                <input
                                                    type="text"
                                                    value={item.teks}
                                                    maxLength={150}
                                                    onChange={(e) =>
                                                        ubahPromosi(item.id, {
                                                            teks: e.target.value,
                                                        })
                                                    }
                                                    className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-emerald-400"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        hapusPromosi(item.id)
                                                    }
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center self-end rounded-lg text-rose-500 transition hover:bg-rose-100 sm:self-auto"
                                                    title="Hapus promosi"
                                                    aria-label="Hapus promosi"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {/* LANGKAH 2: PILIH DESAIN */}
                            <div className="p-6">

                                <div className="mb-4 flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#064E3B] text-[10px] font-bold text-white">
                                        2
                                    </span>

                                    <h3 className="text-sm font-bold text-[#064E3B]">
                                        Pilih Desain
                                    </h3>

                                    <span className="text-[11px] text-slate-400">
                                        Klik untuk membuka brosur
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {pilihanDesain.map((desain) => (
                                        <button
                                            key={desain.value}
                                            type="button"
                                            onClick={() =>
                                                bukaBrosur(desain.value)
                                            }
                                            className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-emerald-400 hover:bg-emerald-50/30"
                                        >
                                            <div
                                                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${desain.warna}`}
                                            >
                                                <div
                                                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${desain.aksen}`}
                                                >
                                                    <FileDown size={17} />
                                                </div>
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold text-[#064E3B]">
                                                    {desain.nama}
                                                </p>

                                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                                    {desain.deskripsi}
                                                </p>
                                            </div>

                                            <ArrowUpRight
                                                size={17}
                                                className="shrink-0 text-slate-300 transition group-hover:text-emerald-700"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* FOOTER MODAL */}
                        <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-xs text-slate-500">
                            <Sparkles
                                size={15}
                                className="shrink-0 text-amber-600"
                            />

                            {elemenPromosi.length > 0
                                ? `${elemenPromosi.length} elemen promosi akan ditampilkan di brosur.`
                                : "Brosur akan memakai tampilan standar tanpa elemen promosi."}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
