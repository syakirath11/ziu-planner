import React, { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import { ChevronRight, Search } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import { formatTanggal, hargaTerendah, kunciTanggal, rupiah } from "./bantuan";

const fokus =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A4B] focus-visible:ring-offset-2";

const URUTAN = [
    { nilai: "terdekat", label: "Terdekat" },
    { nilai: "termurah", label: "Termurah" },
    { nilai: "termahal", label: "Termahal" },
];

// Hemat, Nyaman, dan Premium pada perencanaan yang sama tampil sebagai
// satu jadwal keberangkatan.
const susunJadwal = (paket) => {
    const jadwal = new Map();

    paket.forEach((item) => {
        const { id } = item.perencanaan;
        if (!jadwal.has(id)) {
            jadwal.set(id, { id, foto: item.foto, ...item.perencanaan, pilihan: [] });
        }
        jadwal.get(id).pilihan.push(item);
    });

    return [...jadwal.values()].map((item) => {
        const pilihan = [...item.pilihan].sort(
            (a, b) => (hargaTerendah(a) ?? Infinity) - (hargaTerendah(b) ?? Infinity)
        );

        return {
            ...item,
            pilihan,
            tanggal: kunciTanggal(item.tanggal_keberangkatan),
            harga: hargaTerendah(pilihan[0]) ?? Infinity,
            kata: [
                item.nama_perencanaan,
                item.penerbangan?.nama_maskapai,
                ...pilihan.flatMap((p) => [
                    p.nama_alternatif,
                    ...p.detail_hotel.map((hotel) => hotel.nama_hotel),
                ]),
            ]
                .join(" ")
                .toLowerCase(),
        };
    });
};

function Jadwal({ item }) {
    const info = [
        item.penerbangan?.durasi_hari && `${item.penerbangan.durasi_hari} hari`,
        item.penerbangan?.nama_maskapai,
    ].filter(Boolean);

    return (
        <li className="grid gap-5 border-t border-slate-200 py-6 first:border-t-0 md:grid-cols-[240px_minmax(0,1fr)_320px] md:items-center md:gap-8 md:py-8">
            <img
                src={item.foto.url}
                alt=""
                loading="lazy"
                style={{ objectPosition: item.foto.posisi }}
                className="h-52 w-full rounded-2xl object-cover md:h-44"
            />

            <div className="flex items-center gap-5">
                <p className="w-20 shrink-0 text-center">
                    <span className="block text-5xl font-extrabold leading-none tracking-tight tabular-nums lg:text-6xl">
                        {formatTanggal(item.tanggal, { day: "numeric" })}
                    </span>
                    <span className="mt-1.5 block text-sm font-semibold text-[#8A6420]">
                        {formatTanggal(item.tanggal, { month: "short", year: "numeric" })}
                    </span>
                </p>
                <div className="min-w-0 border-l border-slate-200 pl-5">
                    <h2 className="text-xl font-bold leading-snug">{item.nama_perencanaan}</h2>
                    <p className="mt-1 text-slate-600">{info.join(", ")}</p>
                </div>
            </div>

            <ul className="space-y-2">
                {item.pilihan.map((pilihan) => (
                    <li key={pilihan.id}>
                        <Link
                            href={`/paket-umroh/${pilihan.id}`}
                            aria-label={`Lihat ${item.nama_perencanaan} ${pilihan.nama_alternatif}`}
                            className={`group flex items-center gap-3 rounded-xl bg-[#EEF3F8] px-4 py-3 transition-colors hover:bg-[#10243A] hover:text-white ${fokus}`}
                        >
                            <span className="min-w-0 flex-1 truncate font-semibold">
                                {pilihan.nama_alternatif}
                            </span>
                            <span className="text-right">
                                <span className="block text-xs text-slate-600 group-hover:text-slate-200">
                                    mulai
                                </span>
                                <span className="block font-bold tabular-nums">
                                    {rupiah(hargaTerendah(pilihan))}
                                </span>
                            </span>
                            <ChevronRight size={18} aria-hidden="true" className="shrink-0" />
                        </Link>
                    </li>
                ))}
            </ul>
        </li>
    );
}

export default function PaketUmroh({ paket = [] }) {
    const [kata, setKata] = useState("");
    const [bulan, setBulan] = useState("");
    const [urutan, setUrutan] = useState("terdekat");

    const jadwal = useMemo(() => susunJadwal(paket), [paket]);
    const daftarBulan = [...new Set(jadwal.map((j) => j.tanggal.slice(0, 7)))]
        .filter(Boolean)
        .sort();

    const hasil = jadwal
        .filter((j) => !bulan || j.tanggal.startsWith(bulan))
        .filter((j) => j.kata.includes(kata.trim().toLowerCase()))
        .sort((a, b) =>
            urutan === "terdekat"
                ? a.tanggal.localeCompare(b.tanggal)
                : (a.harga - b.harga) * (urutan === "termurah" ? 1 : -1)
        );

    return (
        <PublicLayout>
            <Head title="Paket Umroh - ZIU Tour & Travel" />

            <section className="relative isolate flex min-h-[540px] items-end overflow-hidden bg-[#10243A] sm:min-h-[620px]">
                <img
                    src="/images/makkah-login.jpg"
                    alt="Jamaah tawaf mengelilingi Ka'bah saat matahari terbenam"
                    className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom"
                />
                <div className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-gradient-to-t from-[#10243A] via-[#10243A]/80 to-transparent" />

                <div className="mx-auto w-full max-w-6xl px-5 pb-10 pt-40">
                    <h1 className="text-[1.75rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
                        Kapan Anda ingin umroh?
                    </h1>

                    {daftarBulan.length > 0 && (
                        <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Bulan keberangkatan">
                            {["", ...daftarBulan].map((nilai) => (
                                <button
                                    key={nilai || "semua"}
                                    type="button"
                                    aria-pressed={bulan === nilai}
                                    onClick={() => setBulan(nilai)}
                                    className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${fokus} ${
                                        bulan === nilai
                                            ? "bg-[#E9BC62] text-[#10243A]"
                                            : "bg-white text-[#10243A] hover:bg-[#EEF3F8]"
                                    }`}
                                >
                                    {nilai
                                        ? formatTanggal(`${nilai}-01`, { month: "long", year: "numeric" })
                                        : "Semua"}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="mx-auto max-w-6xl px-5 pb-16 pt-8">
                {jadwal.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 pb-2">
                        <p aria-live="polite" className="w-full font-semibold sm:mr-auto sm:w-auto">
                            {hasil.length} jadwal
                        </p>
                        <label className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
                            <span className="sr-only">Cari paket, hotel, atau maskapai</span>
                            <Search
                                size={17}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                            />
                            <input
                                type="search"
                                value={kata}
                                onChange={(e) => setKata(e.target.value)}
                                placeholder="Cari"
                                className={`h-11 w-full rounded-full border border-slate-300 bg-white pl-11 pr-4 text-base placeholder:text-slate-500 sm:text-sm ${fokus}`}
                            />
                        </label>
                        <label>
                            <span className="sr-only">Urutkan</span>
                            <select
                                value={urutan}
                                onChange={(e) => setUrutan(e.target.value)}
                                className={`h-11 rounded-full border border-slate-300 bg-white px-4 text-base sm:text-sm ${fokus}`}
                            >
                                {URUTAN.map((u) => (
                                    <option key={u.nilai} value={u.nilai}>
                                        {u.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                )}

                {hasil.length > 0 ? (
                    <ul>
                        {hasil.map((item) => (
                            <Jadwal key={item.id} item={item} />
                        ))}
                    </ul>
                ) : (
                    <div className="py-20 text-center">
                        <p className="text-lg font-bold">
                            {jadwal.length ? "Tidak ada jadwal yang cocok" : "Jadwal baru segera hadir"}
                        </p>
                        {jadwal.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setKata("");
                                    setBulan("");
                                }}
                                className={`mt-4 rounded-full bg-[#10243A] px-5 py-3 text-sm font-semibold text-white ${fokus}`}
                            >
                                Tampilkan semua
                            </button>
                        )}
                    </div>
                )}

                {hasil.length > 0 && (
                    <p className="border-t border-slate-200 pt-5 text-sm text-slate-600">
                        Harga per orang. Harga dan ketersediaan dapat berubah.
                    </p>
                )}
            </section>
        </PublicLayout>
    );
}
