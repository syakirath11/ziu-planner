import React from "react";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, BookOpen, MessageCircle, Plane } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";
import { TIPE_KAMAR, WA_LINK, formatTanggal, hargaTerendah, rupiah } from "./bantuan";

const fokus =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A4B] focus-visible:ring-offset-2";

// Kode yang belum terdaftar tetap tampil sebagai kode bandara.
const KOTA = {
    PLM: "Palembang",
    CGK: "Jakarta",
    BTH: "Batam",
    KNO: "Medan",
    SUB: "Surabaya",
    KUL: "Kuala Lumpur",
    SIN: "Singapura",
    JED: "Jeddah",
    MED: "Madinah",
    RUH: "Riyadh",
    DOH: "Doha",
    DXB: "Dubai",
    AUH: "Abu Dhabi",
    MCT: "Muscat",
};

const ambilRute = (segmen, jenis) => {
    const daftar = segmen
        .filter((s) => s.jenis_perjalanan === jenis)
        .sort((a, b) => Number(a.urutan) - Number(b.urutan));

    return daftar.length
        ? [daftar[0].bandara_asal, ...daftar.map((s) => s.bandara_tujuan)]
        : [];
};

function Rute({ judul, titik }) {
    if (!titik.length) return null;

    return (
        <div>
            <h2 className="text-sm font-semibold text-slate-600">{judul}</h2>
            <ol className="mt-3 flex">
                {titik.map((kode, index) => {
                    const terakhir = index === titik.length - 1;

                    return (
                        <li key={`${kode}-${index}`} className={`min-w-0 ${terakhir ? "" : "flex-1"}`}>
                            <div className="flex h-5 items-center" aria-hidden="true">
                                <span className="h-3 w-3 shrink-0 rounded-full border-[3px] border-[#C69A4B] bg-white" />
                                {!terakhir && (
                                    <>
                                        <span className="h-px flex-1 bg-slate-300" />
                                        <Plane size={16} className="mx-1.5 shrink-0 rotate-45 text-[#10243A]" />
                                        <span className="h-px flex-1 bg-slate-300" />
                                    </>
                                )}
                            </div>
                            <p className="mt-2 pr-2 font-bold leading-tight">{KOTA[kode] || kode}</p>
                            {KOTA[kode] && <p className="text-sm text-slate-600">{kode}</p>}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

export default function DetailPaketUmroh({ item, pilihan = [] }) {
    const { perencanaan } = item;
    const penerbangan = perencanaan.penerbangan || {};
    const segmen = penerbangan.segmen_penerbangan || [];
    const namaPaket = perencanaan.nama_perencanaan || "Paket Umroh";
    const tanggal = formatTanggal(perencanaan.tanggal_keberangkatan, {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const info = [
        tanggal,
        penerbangan.durasi_hari && `${penerbangan.durasi_hari} hari`,
        penerbangan.nama_maskapai,
    ].filter(Boolean);

    // Nama paket ikut terkirim supaya tim ZIU langsung tahu paketnya.
    const linkWa = `${WA_LINK}?text=${encodeURIComponent(
        `Assalamu'alaikum, saya ingin bertanya tentang ${namaPaket} ${item.nama_alternatif}` +
            `${tanggal ? ` (berangkat ${tanggal})` : ""}. Apakah masih tersedia?`
    )}`;

    return (
        <PublicLayout adaBilahBawah>
            <Head title={`${namaPaket} - ZIU Tour & Travel`} />

            <section className="relative isolate flex min-h-[380px] items-end overflow-hidden bg-[#10243A] sm:min-h-[440px]">
                <img
                    src={item.foto.url}
                    alt=""
                    style={{ objectPosition: item.foto.posisi }}
                    className="absolute inset-0 -z-10 h-full w-full object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10243A] via-[#10243A]/40 to-transparent" />

                <div className="mx-auto w-full max-w-6xl px-5 pb-9 pt-5">
                    <Link
                        href="/paket-umroh"
                        className={`mb-40 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#EEF3F8] sm:mb-52 ${fokus}`}
                    >
                        <ArrowLeft size={17} aria-hidden="true" />
                        Semua jadwal
                    </Link>
                    <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
                        {namaPaket}
                    </h1>
                    <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-lg font-medium text-white">
                        {info.map((teks) => (
                            <li key={teks}>{teks}</li>
                        ))}
                    </ul>
                </div>
            </section>

            <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16 lg:pb-16">
                <div className="space-y-10">
                    {pilihan.length > 1 && (
                        <nav aria-label="Pilihan paket" className="flex flex-wrap gap-2">
                            {pilihan.map((p) => (
                                <Link
                                    key={p.id}
                                    href={`/paket-umroh/${p.id}`}
                                    preserveScroll
                                    aria-current={p.id === item.id ? "page" : undefined}
                                    className={`rounded-full px-5 py-3 text-sm font-semibold transition-colors ${fokus} ${
                                        p.id === item.id
                                            ? "bg-[#10243A] text-white"
                                            : "bg-[#EEF3F8] hover:bg-[#DCE6F0]"
                                    }`}
                                >
                                    {p.nama_alternatif}
                                </Link>
                            ))}
                        </nav>
                    )}

                    {item.deskripsi && (
                        <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed text-slate-700">
                            {item.deskripsi}
                        </p>
                    )}

                    <Rute judul="Pergi" titik={ambilRute(segmen, "pergi")} />

                    {item.detail_hotel.length > 0 && (
                        <div>
                            <h2 className="text-sm font-semibold text-slate-600">Menginap</h2>
                            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                                {item.detail_hotel.map((hotel) => (
                                    <li key={hotel.id} className="flex items-center gap-4 rounded-2xl bg-[#EEF3F8] p-5">
                                        <p className="shrink-0 text-center">
                                            <span className="block text-4xl font-extrabold leading-none tabular-nums">
                                                {hotel.jumlah_malam}
                                            </span>
                                            <span className="mt-1 block text-sm text-slate-600">malam</span>
                                        </p>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-[#8A6420]">{hotel.jenis_lokasi}</p>
                                            <p className="font-bold leading-snug">{hotel.nama_hotel}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <Rute judul="Pulang" titik={ambilRute(segmen, "pulang")} />
                </div>

                <aside className="h-fit lg:sticky lg:top-24">
                    <h2 className="text-xl font-bold">
                        Harga {item.nama_alternatif} per orang
                    </h2>
                    <dl className="mt-3 divide-y divide-slate-200">
                        {TIPE_KAMAR.map(({ key, nama, isi }) => (
                            <div key={key} className="flex items-center justify-between gap-4 py-4">
                                <dt>
                                    <span className="block font-semibold">{nama}</span>
                                    <span className="block text-sm text-slate-600">{isi}</span>
                                </dt>
                                <dd className="text-xl font-extrabold tabular-nums">{rupiah(item[key])}</dd>
                            </div>
                        ))}
                    </dl>

                    <a
                        href={linkWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-4 hidden w-full items-center justify-center gap-2 rounded-full bg-[#10243A] px-5 py-4 font-semibold text-white hover:bg-[#1D3E63] lg:flex ${fokus}`}
                    >
                        <MessageCircle size={19} aria-hidden="true" />
                        Tanya paket ini
                    </a>
                    <a
                        href={item.brosur_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 px-5 py-4 font-semibold hover:border-[#10243A] ${fokus}`}
                    >
                        <BookOpen size={19} aria-hidden="true" />
                        Lihat brosur
                    </a>
                    <p className="mt-4 text-center text-sm text-slate-600">
                        Harga dan ketersediaan dapat berubah.
                    </p>
                </aside>
            </div>

            {/* HP: harga dan tombol tanya selalu terlihat */}
            <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-3 lg:hidden">
                <p className="leading-tight">
                    <span className="block text-xs text-slate-600">mulai</span>
                    <span className="block text-lg font-extrabold tabular-nums">{rupiah(hargaTerendah(item))}</span>
                </p>
                <a
                    href={linkWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full bg-[#10243A] px-5 py-3 text-sm font-semibold text-white ${fokus}`}
                >
                    <MessageCircle size={18} aria-hidden="true" />
                    Tanya paket ini
                </a>
            </div>
        </PublicLayout>
    );
}
