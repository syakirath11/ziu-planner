
import React, { useMemo, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import BrosurStudio from "@/Components/BrosurStudio";
import {
    PackageCheck,
    Search,
    CalendarDays,
    Users,
    Plane,
    Hotel,
    FileDown,
    CheckCircle2,
    Palette,
    Clock,
    Tag,
    AlertTriangle,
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

// true kalau harga hasil hitung ulang (yang tercetak di brosur) tidak sama
// dengan harga jual yang disetujui owner.
const hargaPerluDicek = (item) =>
    ["quad", "triple", "double"].some((tipe) => {
        const disetujui = Number(item[`harga_jual_${tipe}`]) || 0;
        const brosur = Number(item.harga_brosur?.[tipe]) || 0;
        return disetujui > 0 && brosur !== disetujui;
    });

const tanggalBerangkat = (item) =>
    item.perencanaan?.tanggal_keberangkatan ||
    item.perencanaan?.penerbangan?.tanggal_keberangkatan;

const PILIHAN_URUTAN = [
    { value: "terdekat", label: "Keberangkatan terdekat" },
    { value: "termurah", label: "Harga terendah" },
    { value: "termahal", label: "Harga tertinggi" },
    { value: "nama", label: "Nama paket (A-Z)" },
];

// ==========================================
// HALAMAN KATALOG OWNER
// ==========================================

export default function Index({ alternatifList = [], fotoKatalog = [], bankFoto = [] }) {
    const [search, setSearch] = useState("");
    const [urutan, setUrutan] = useState("terdekat");

    const [paketTerpilih, setPaketTerpilih] = useState(null);
    const { auth } = usePage().props;
    const isAdmin = String(auth?.user?.role || "").toLowerCase() === "admin";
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

    const bukaModal = (item) => setPaketTerpilih(item);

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
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--brand)]/20 bg-white px-3 py-2 text-xs font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-50)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Palette size={14} />
                        Atur Desain Brosur
                    </button>
                </header>

                {/* TOOLBAR */}
                <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">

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
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
                        />
                    </div>

                    <select
                        value={urutan}
                        onChange={(e) => setUrutan(e.target.value)}
                        aria-label="Urutkan paket"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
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
                                    className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:border-[var(--brand)]/30"
                                >
                                    <div className="relative h-36 overflow-hidden bg-slate-100">
                                        {/* Foto utama brosur, sama persis dengan kartu di website
                                            (foto, posisi, dan desain yang disimpan dari studio). */}
                                        <iframe
                                            src={`/paket/${perencanaan.id}/alternatif/${item.id}/brosur?preview=1&thumbnail=1&v=${encodeURIComponent(item.pengaturan_brosur?.diterbitkan_at || "")}`}
                                            title={`Foto brosur ${perencanaan.nama_perencanaan || "paket"}`}
                                            loading="lazy"
                                            tabIndex={-1}
                                            className="pointer-events-none absolute inset-0 h-full w-full border-0"
                                        />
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
                                        <div className="mt-2.5 rounded-lg border border-[var(--brand)]/10 bg-[var(--brand-50)] p-2.5">

                                            <div className="flex items-end justify-between gap-3">
                                                <div>
                                                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                                        <Tag size={11} />
                                                        Mulai dari
                                                    </p>

                                                    <p className="mt-0.5 text-base font-bold text-[var(--brand)]">
                                                        {termurah
                                                            ? formatRupiah(termurah)
                                                            : "-"}
                                                    </p>
                                                </div>

                                                <p className="pb-0.5 text-[9px] text-slate-400">
                                                    per jamaah
                                                </p>
                                            </div>

                                            <div className="mt-2 grid grid-cols-3 divide-x divide-[var(--brand)]/10 border-t border-[var(--brand)]/10 pt-2">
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
                                                                        ? "text-[var(--brand)]"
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

                                    {item.pengaturan_brosur?.diterbitkan_at && (
                                        <p className="border-t border-slate-100 px-3 py-1.5 text-[11px] text-emerald-700">
                                            Desain brosur website diperbarui{" "}
                                            {new Date(item.pengaturan_brosur.diterbitkan_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                                        </p>
                                    )}

                                    {hargaPerluDicek(item) && (
                                        <p className="flex items-center gap-1.5 border-t border-amber-100 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800">
                                            <AlertTriangle size={12} />
                                            Harga di brosur berbeda dari harga disetujui
                                        </p>
                                    )}

                                    {/* AKSI BROSUR */}
                                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/70 px-3 py-2.5">
                                        <Link
                                            href={`/paket/${perencanaan.id}`}
                                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                        >
                                            Lihat Detail
                                        </Link>
                                        {isAdmin ? (
                                            <button
                                                type="button"
                                                onClick={() => bukaModal(item)}
                                                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--brand)] px-2 py-2 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                            >
                                                <FileDown size={13} />
                                                Buat Brosur
                                            </button>
                                        ) : (
                                            // Owner hanya mengunduh brosur yang sudah disiapkan Admin.
                                            <a
                                                href={`/paket/${perencanaan.id}/alternatif/${item.id}/brosur`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--brand)] px-2 py-2 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                            >
                                                <FileDown size={13} />
                                                Unduh Brosur
                                            </a>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

                        <div className="mx-auto flex items-center justify-center text-slate-300">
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

            {paketTerpilih && isAdmin && (
                <BrosurStudio
                    paket={paketTerpilih}
                    bankFoto={bankFoto}
                    bisaKelola={isAdmin}
                    onClose={() => setPaketTerpilih(null)}
                />
            )}
        </AdminLayout>
    );
}
