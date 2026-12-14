
import React, { useEffect, useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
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
        preview: "bg-white",
        previewAccent: "bg-slate-800",
    },
    {
        value: "editorial",
        nama: "Editorial",
        deskripsi: "Tampilan seperti majalah perjalanan.",
        preview: "bg-[#F7F1E7]",
        previewAccent: "bg-[#17365D]",
    },
    {
        value: "luxury",
        nama: "Luxury",
        deskripsi: "Kesan eksklusif dengan nuansa premium.",
        preview: "bg-[#151715]",
        previewAccent: "bg-[#D5A447]",
    },
    {
        value: "modern",
        nama: "Modern",
        deskripsi: "Kontemporer, dinamis, dan profesional.",
        preview: "bg-slate-100",
        previewAccent: "bg-sky-700",
    },
    {
        value: "islamic",
        nama: "Islami",
        deskripsi: "Nuansa Islami yang hangat dan elegan.",
        preview: "bg-[#F7F2E6]",
        previewAccent: "bg-emerald-800",
    },
];

const PILIHAN_WARNA = [
    { value: "navy", nama: "Navy Elegance", swatch: "#17365D" },
    { value: "zamzam", nama: "Zamzam", swatch: "#0F684F" },
    { value: "emas", nama: "Emas", swatch: "#8A6335" },
    { value: "teal", nama: "Teal", swatch: "#087E8B" },
    { value: "mono", nama: "Mono", swatch: "#292D32" },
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

export default function Index({ alternatifList = [], fotoKatalog = [] }) {
    const [search, setSearch] = useState("");
    const [urutan, setUrutan] = useState("terdekat");

    const [paketTerpilih, setPaketTerpilih] = useState(null);
    const [elemenPromosi, setElemenPromosi] = useState([]);
    const [promosiBaru, setPromosiBaru] = useState(PROMO_KOSONG);
    const [errorPromosi, setErrorPromosi] = useState("");
    const [desainTerpilih, setDesainTerpilih] = useState("editorial");
    const [warnaTerpilih, setWarnaTerpilih] = useState("navy");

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
    // MODAL
    // ==========================================

    const bukaModal = (item) => {
        setPaketTerpilih(item);
        setElemenPromosi([]);
        setPromosiBaru(PROMO_KOSONG);
        setErrorPromosi("");
        setDesainTerpilih("editorial");
        setWarnaTerpilih("navy");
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

    const bukaBrosur = () => {
        if (!paketTerpilih) return;

        const params = new URLSearchParams({
            tema_brosur: desainTerpilih,
            warna_brosur: warnaTerpilih,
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

            <div className="mx-auto max-w-7xl space-y-4 pb-8">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                            Publikasi
                        </p>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            Katalog Paket Umroh
                        </h1>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Pilih paket yang sudah disetujui untuk melihat detail
                            atau menyiapkan brosur.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => bukaModal(daftar[0] || alternatifList[0])}
                        disabled={alternatifList.length === 0}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#17365D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#17365D] shadow-sm transition hover:bg-[#EEF4FA] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Palette size={14} />
                        Atur Desain Brosur
                    </button>
                </header>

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
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10"
                        />
                    </div>

                    <select
                        value={urutan}
                        onChange={(e) => setUrutan(e.target.value)}
                        aria-label="Urutkan paket"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none transition focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10"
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
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        {daftar.map((item) => {
                            const perencanaan = item.perencanaan || {};
                            const penerbangan =
                                perencanaan.penerbangan || {};

                            const hotel = item.detail_hotel || [];
                            const foto = fotoKatalog.length
                                ? fotoKatalog[
                                      Number(item.id || 0) % fotoKatalog.length
                                  ]
                                : null;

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
                                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#17365D]/30 hover:shadow-md"
                                >
                                    <div className="relative h-36 overflow-hidden bg-slate-100">
                                        {foto && (
                                            <img
                                                src={foto}
                                                alt={`Foto perjalanan umroh untuk ${perencanaan.nama_perencanaan || "paket"}`}
                                                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                                            />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15" />
                                        <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-1 text-[9px] font-semibold text-slate-700">
                                            {perencanaan.kode_perencanaan ||
                                                "Perencanaan Paket"}
                                        </span>
                                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                                            <CheckCircle2 size={11} />
                                            Disetujui
                                        </span>
                                    </div>

                                    <div className="flex-1 p-3.5">

                                        {/* IDENTITAS + STATUS */}
                                        <div className="min-w-0">
                                            <h2 className="truncate text-sm font-bold text-slate-900">
                                                {perencanaan.nama_perencanaan ||
                                                    "-"}
                                            </h2>
                                            <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                                {item.nama_alternatif ||
                                                    "Alternatif paket"}
                                            </p>
                                        </div>

                                        {/* JADWAL, JAMAAH, MASKAPAI */}
                                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] text-slate-600">

                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays
                                                    size={13}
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
                                                    size={13}
                                                    className="text-slate-400"
                                                />

                                                {perencanaan.jumlah_jamaah || 0} jamaah
                                            </span>

                                            {penerbangan.nama_maskapai && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Plane
                                                        size={13}
                                                        className="text-slate-400"
                                                    />

                                                    {penerbangan.nama_maskapai}
                                                </span>
                                            )}
                                        </div>

                                        {/* HOTEL */}
                                        <div className="mt-2.5 border-t border-slate-100 pt-2.5">

                                            <p className="mb-1.5 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                                                <Hotel size={12} />
                                                Akomodasi
                                            </p>

                                            {hotel.length > 0 ? (
                                                <ul className="space-y-1">
                                                    {hotel.slice(0, 2).map((h, index) => (
                                                        <li
                                                            key={h.id || index}
                                                            className="flex items-baseline justify-between gap-2 text-[10px]"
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
                                        <div className="mt-2.5 rounded-lg border border-[#17365D]/10 bg-[#EEF4FA] p-2.5">

                                            <div className="flex items-end justify-between gap-3">
                                                <div>
                                                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                                        <Tag size={11} />
                                                        Mulai dari
                                                    </p>

                                                    <p className="mt-0.5 text-base font-bold text-[#17365D]">
                                                        {termurah
                                                            ? formatRupiah(termurah)
                                                            : "-"}
                                                    </p>
                                                </div>

                                                <p className="pb-0.5 text-[9px] text-slate-400">
                                                    per jamaah
                                                </p>
                                            </div>

                                            <div className="mt-2 grid grid-cols-3 divide-x divide-[#17365D]/10 border-t border-[#17365D]/10 pt-2">
                                                {hargaKamar.map(([label, harga]) => {
                                                    const termurahIni =
                                                        Number(harga) > 0 &&
                                                        Number(harga) === termurah;

                                                    return (
                                                        <div
                                                            key={label}
                                                            className="min-w-0 px-2 first:pl-0 last:pr-0"
                                                        >
                                                            <p className="text-[9px] font-medium uppercase tracking-wide text-slate-400">
                                                                {label}
                                                            </p>

                                                            <p
                                                                className={`mt-0.5 truncate text-[10px] font-bold tabular-nums ${
                                                                    termurahIni
                                                                        ? "text-[#17365D]"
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
                                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/70 px-3 py-2.5">
                                        <Link
                                            href={`/paket/${perencanaan.id}`}
                                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                        >
                                            Lihat Detail
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => bukaModal(item)}
                                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#17365D] px-2 py-2 text-[10px] font-semibold text-white transition hover:bg-[#244B78]"
                                        >
                                            <FileDown size={13} />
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
                    className="fixed inset-0 z-[100] flex justify-end bg-slate-950/40 backdrop-blur-sm"
                    onClick={tutupModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pilih desain brosur"
                        className="flex h-full max-h-[100dvh] w-full max-w-[420px] flex-col overflow-hidden bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* HEADER MODAL */}
                        <div className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-4">

                            <div className="min-w-0">
                                <h2 className="text-sm font-bold text-slate-900">
                                    Atur dan Pilih Desain Brosur
                                </h2>
                                <p className="mt-1 truncate text-[10px] text-slate-500">
                                    {paketTerpilih.perencanaan?.nama_perencanaan ||
                                        "Paket Umroh"}
                                    {" · "}
                                    {paketTerpilih.nama_alternatif}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={tutupModal}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                aria-label="Tutup"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {/* ISI MODAL */}
                        <div className="flex-1 overflow-y-auto">

                            {/* LANGKAH 1: PROMOSI */}
                            <div className="border-b border-slate-100 p-4">

                                <div className="flex items-center gap-2">
                                    <h3 className="text-xs font-bold text-slate-900">
                                        Elemen Promosi
                                    </h3>

                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] text-slate-500">
                                        Opsional
                                    </span>
                                </div>

                                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                                    Tambahkan promo yang akan ditampilkan pada brosur.
                                </p>

                                <div className="mt-2.5 flex flex-wrap gap-1">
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
                                            className={`rounded-full px-2.5 py-1 text-[9px] font-semibold transition ${
                                                promosiBaru.jenis === jenis
                                                    ? "bg-[#17365D] text-white"
                                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            {jenis}
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-2.5 flex gap-2">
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
                                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] outline-none transition focus:border-[#17365D] focus:ring-2 focus:ring-[#17365D]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={tambahPromosi}
                                        className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg bg-[#17365D] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[#244B78]"
                                    >
                                        <Plus size={13} />
                                        Tambah
                                    </button>
                                </div>

                                {errorPromosi && (
                                    <p className="mt-2 text-[10px] font-medium text-rose-600">
                                        {errorPromosi}
                                    </p>
                                )}

                                {/* DAFTAR PROMOSI */}
                                {elemenPromosi.length > 0 && (
                                    <ul className="mt-3 space-y-1.5">
                                        {elemenPromosi.map((item) => (
                                            <li
                                                key={item.id}
                                                className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-white p-2 sm:flex-row sm:items-center"
                                            >
                                                <select
                                                    value={item.jenis}
                                                    onChange={(e) =>
                                                        ubahPromosi(item.id, {
                                                            jenis: e.target.value,
                                                        })
                                                    }
                                                    aria-label="Jenis promosi"
                                                    className="w-fit shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[9px] font-bold text-slate-700 outline-none focus:border-[#17365D]"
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
                                                    className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] text-slate-700 outline-none focus:border-[#17365D]"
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
                            <div className="border-b border-slate-100 p-4">
                                <div className="mb-3">
                                    <h3 className="text-xs font-bold text-slate-900">
                                        Pilih Desain Brosur
                                    </h3>
                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                        Pilih layout untuk pratinjau unduhan gambar 3:4.
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    {pilihanDesain.map((desain) => (
                                        <button
                                            key={desain.value}
                                            type="button"
                                            onClick={() =>
                                                setDesainTerpilih(desain.value)
                                            }
                                            aria-pressed={
                                                desainTerpilih === desain.value
                                            }
                                            className={`rounded-lg border p-2 text-left transition ${
                                                desainTerpilih === desain.value
                                                    ? "border-[#17365D] bg-[#EEF4FA] ring-1 ring-[#17365D]"
                                                    : "border-slate-200 hover:border-slate-300"
                                            }`}
                                        >
                                            <div
                                                className={`relative h-16 overflow-hidden rounded-md border border-black/5 p-2 ${desain.preview}`}
                                            >
                                                <div className="flex h-full gap-1">
                                                    <div className="flex flex-1 flex-col justify-center">
                                                        <span
                                                            className={`mb-1 h-1 w-4/5 rounded ${desain.previewAccent}`}
                                                        />
                                                        <span className="h-1 w-3/5 rounded bg-slate-300" />
                                                        <span className="mt-1.5 h-1 w-full rounded bg-slate-200" />
                                                        <span className="mt-1 h-1 w-4/5 rounded bg-slate-200" />
                                                    </div>
                                                    <div
                                                        className={`w-2/5 rounded-sm ${
                                                            desain.value === "luxury"
                                                                ? "bg-[linear-gradient(145deg,#4b4d45,#171817)]"
                                                                : "bg-[linear-gradient(145deg,#d9e3ec,#9eafbf)]"
                                                        }`}
                                                    />
                                                </div>
                                            </div>
                                            <div className="mt-1.5">
                                                <p className="text-[10px] font-bold text-slate-800">
                                                    {desain.nama}
                                                </p>
                                                <p className="mt-0.5 line-clamp-1 text-[9px] text-slate-500">
                                                    {desain.deskripsi}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="p-4">
                                <div className="mb-2">
                                    <h3 className="text-xs font-bold text-slate-900">
                                        Pilih Warna Tema Brosur
                                    </h3>
                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                        Warna aksen bisa dipilih untuk semua desain.
                                    </p>
                                </div>
                                <div className="grid grid-cols-5 gap-1.5">
                                    {PILIHAN_WARNA.map((warna) => (
                                        <button
                                            key={warna.value}
                                            type="button"
                                            onClick={() =>
                                                setWarnaTerpilih(warna.value)
                                            }
                                            aria-pressed={
                                                warnaTerpilih === warna.value
                                            }
                                            aria-label={warna.nama}
                                            className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-1.5 transition ${
                                                warnaTerpilih === warna.value
                                                    ? "border-[#17365D] bg-[#EEF4FA]"
                                                    : "border-transparent hover:bg-slate-50"
                                            }`}
                                        >
                                            <span
                                                className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10 text-[10px] font-bold text-white"
                                                style={{
                                                    backgroundColor: warna.swatch,
                                                }}
                                            >
                                                {warnaTerpilih === warna.value
                                                    ? "✓"
                                                    : ""}
                                            </span>
                                            <span className="text-center text-[8px] font-medium leading-tight text-slate-600">
                                                {warna.nama}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* FOOTER MODAL */}
                        <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3">
                            <p className="mb-2 text-center text-[9px] text-slate-500">
                                Desain:{" "}
                                <span className="font-semibold text-slate-700">
                                    {pilihanDesain.find(
                                        (item) => item.value === desainTerpilih
                                    )?.nama}
                                </span>
                                {" · "}
                                Warna:{" "}
                                <span className="font-semibold text-slate-700">
                                    {PILIHAN_WARNA.find(
                                        (item) => item.value === warnaTerpilih
                                    )?.nama}
                                </span>
                                {elemenPromosi.length > 0 &&
                                    ` · ${elemenPromosi.length} promo`}
                            </p>
                            <button
                                type="button"
                                onClick={bukaBrosur}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#17365D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244B78]"
                            >
                                <FileDown size={14} />
                                Unduh Brosur Gambar 3:4
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
