import React from "react";
import { Head, Link } from "@inertiajs/react";
import PublicLayout from "@/Layouts/PublicLayout";
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CalendarDays,
    Clock,
    Hotel,
    MapPin,
    MessageCircle,
    Plane,
} from "lucide-react";

const WA_LINK = "https://wa.me/6282186227662";

const formatRupiah = (nominal) => {
    if (nominal === null || nominal === undefined || nominal === "") {
        return "Hubungi kami";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(nominal));
};

const formatTanggal = (tanggal) => {
    if (!tanggal) return "Jadwal belum ditentukan";

    const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? String(tanggal)
        : new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(date);
};

const getSegmenPerjalanan = (segments, jenis) =>
    segments
        .filter((item) => item.jenis_perjalanan === jenis)
        .sort((a, b) => Number(a.urutan) - Number(b.urutan));

const getRute = (segments, jenis) => {
    const segmen = getSegmenPerjalanan(segments, jenis);

    if (!segmen.length) return null;

    return [
        segmen[0].bandara_asal,
        ...segmen.map((item) => item.bandara_tujuan),
    ]
        .filter(Boolean)
        .join(" → ");
};

const getRuteUmroh = (segments) => {
    const pergi = getSegmenPerjalanan(segments, "pergi");
    const pulang = getSegmenPerjalanan(segments, "pulang");
    const tujuanPergi = pergi[pergi.length - 1]?.bandara_tujuan;
    const asalPulang = pulang[0]?.bandara_asal;

    return [tujuanPergi, asalPulang].filter(Boolean).join(" → ");
};

function InfoBaris({ ikon: Icon, judul, children }) {
    return (
        <div className="flex items-start gap-3">
            <Icon size={19} className="mt-0.5 shrink-0 text-[#17365D]" />
            <div className="min-w-0">
                <p className="text-xs text-slate-500">{judul}</p>
                <div className="mt-0.5 text-sm font-medium text-slate-800">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default function DetailPaketUmroh({ item = {} }) {
    const perencanaan = item.perencanaan || {};
    const penerbangan = perencanaan.penerbangan || {};
    const flightSegments = Array.isArray(penerbangan.segmen_penerbangan)
        ? penerbangan.segmen_penerbangan
        : [];
    const hotels = Array.isArray(item.detail_hotel) ? item.detail_hotel : [];
    const namaPaket = perencanaan.nama_perencanaan || "Paket Umroh ZIU";
    const ruteUmroh = getRuteUmroh(flightSegments);
    const rutePergi = getRute(flightSegments, "pergi");
    const rutePulang = getRute(flightSegments, "pulang");
    // Pesan WhatsApp sudah berisi nama paket, supaya tim langsung tahu
    // paket mana yang ditanyakan calon jamaah.
    const tglBerangkat = perencanaan.tanggal_keberangkatan
        ? new Date(perencanaan.tanggal_keberangkatan).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
        : null;
    const pesanWa =
        `Assalamu'alaikum, saya ingin bertanya tentang paket *${namaPaket}` +
        `${item.nama_alternatif ? ` – ${item.nama_alternatif}` : ""}*` +
        `${tglBerangkat ? ` (berangkat ${tglBerangkat})` : ""}. Apakah masih tersedia?`;
    const linkWaPaket = `${WA_LINK}?text=${encodeURIComponent(pesanWa)}`;
    const urlBrosur = item.brosur_url
        ? `${item.brosur_url}?preview=1&thumbnail=1`
        : null;

    return (
        <>
            <Head title={`${namaPaket} - ZIU Travel`} />

            <PublicLayout>
                <main className="min-h-screen bg-[#F8F9FB] py-8 sm:py-12">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/paket-umroh"
                            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-[#17365D]"
                        >
                            <ArrowLeft size={17} />
                            Kembali ke daftar paket
                        </Link>

                        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]">
                            <div className="space-y-6">
                                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                                        {urlBrosur ? (
                                            <iframe
                                                src={urlBrosur}
                                                title={`Foto brosur ${namaPaket}`}
                                                className="pointer-events-none absolute inset-0 h-full w-full border-0"
                                            />
                                        ) : (
                                            <img
                                                src="images/makkah-login.jpg"
                                                alt={`Suasana Masjidil Haram untuk ${namaPaket}`}
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>

                                    <div className="p-5 sm:p-7">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-[#17365D]">
                                            {item.nama_alternatif || "Paket Umroh"}
                                        </p>
                                        <h1 className="mt-2 text-2xl font-bold text-[#10243A] sm:text-3xl">
                                            {namaPaket}
                                        </h1>
                                        {item.deskripsi && (
                                            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                                                {item.deskripsi}
                                            </p>
                                        )}
                                    </div>
                                </section>

                                <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-7">
                                    <h2 className="text-lg font-semibold text-[#10243A]">
                                        Rute Perjalanan
                                    </h2>
                                    {ruteUmroh || rutePergi || rutePulang ? (
                                        <div className="mt-4 space-y-3">
                                            {ruteUmroh && (
                                                <div className="rounded-lg bg-[#EEF4FA] p-4">
                                                    <p className="text-xs font-medium text-[#17365D]">
                                                        Rute kota tujuan
                                                    </p>
                                                    <p className="mt-2 flex items-center gap-2 text-lg font-bold tracking-wide text-[#10243A]">
                                                        <Plane
                                                            size={18}
                                                            className="shrink-0 text-[#17365D]"
                                                        />
                                                        {ruteUmroh}
                                                    </p>
                                                </div>
                                            )}
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {[
                                                    ["Penerbangan pergi", rutePergi],
                                                    ["Penerbangan pulang", rutePulang],
                                                ]
                                                    .filter(([, rute]) => rute)
                                                    .map(([label, rute]) => (
                                                        <div
                                                            key={label}
                                                            className="rounded-lg bg-slate-50 p-4"
                                                        >
                                                            <p className="text-xs font-medium text-slate-500">
                                                                {label}
                                                            </p>
                                                            <p className="mt-2 text-sm font-semibold tracking-wide text-[#10243A]">
                                                                {rute}
                                                            </p>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-sm text-slate-500">
                                            Informasi rute penerbangan belum tersedia.
                                        </p>
                                    )}
                                </section>

                                <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-7">
                                    <h2 className="text-lg font-semibold text-[#10243A]">
                                        Informasi Perjalanan
                                    </h2>
                                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                        <InfoBaris ikon={CalendarDays} judul="Tanggal keberangkatan">
                                            {formatTanggal(perencanaan.tanggal_keberangkatan)}
                                        </InfoBaris>
                                        <InfoBaris ikon={Clock} judul="Durasi perjalanan">
                                            {penerbangan.durasi_hari
                                                ? `${penerbangan.durasi_hari} hari`
                                                : "Menyesuaikan program"}
                                        </InfoBaris>
                                        <InfoBaris ikon={Plane} judul="Maskapai">
                                            {penerbangan.nama_maskapai || "Informasi menyusul"}
                                        </InfoBaris>
                                        <InfoBaris ikon={MapPin} judul="Jumlah jamaah">
                                            {perencanaan.jumlah_jamaah
                                                ? `${perencanaan.jumlah_jamaah} jamaah`
                                                : "Informasi menyusul"}
                                        </InfoBaris>
                                    </div>
                                </section>

                                <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-7">
                                    <h2 className="text-lg font-semibold text-[#10243A]">
                                        Hotel
                                    </h2>
                                    {hotels.length ? (
                                        <div className="mt-4 divide-y divide-slate-100">
                                            {hotels.map((hotel, index) => (
                                                <div
                                                    key={hotel.id || `${hotel.nama_hotel || "hotel"}-${index}`}
                                                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                                                >
                                                    <Hotel
                                                        size={19}
                                                        className="mt-0.5 shrink-0 text-[#17365D]"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {hotel.nama_hotel || hotel.lokasi_hotel || "Hotel"}
                                                        </p>
                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {[hotel.jenis_lokasi || hotel.lokasi_hotel, hotel.jumlah_malam ? `${hotel.jumlah_malam} malam` : null]
                                                                .filter(Boolean)
                                                                .join(" · ") || "Detail hotel"}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-sm text-slate-500">
                                            Informasi hotel menyusul.
                                        </p>
                                    )}
                                </section>
                            </div>

                            <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 sm:p-7 lg:sticky lg:top-24">
                                <h2 className="text-lg font-semibold text-[#10243A]">
                                    Harga per Jamaah
                                </h2>
                                <div className="mt-4 divide-y divide-slate-100">
                                    {[
                                        ["Quad", item.harga_jual_quad],
                                        ["Triple", item.harga_jual_triple],
                                        ["Double", item.harga_jual_double],
                                    ].map(([label, price]) => (
                                        <div
                                            key={label}
                                            className="flex items-center justify-between gap-4 py-3"
                                        >
                                            <span className="text-sm text-slate-600">
                                                {label}
                                            </span>
                                            <span className="text-right text-sm font-semibold text-[#10243A]">
                                                {formatRupiah(price)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {item.brosur_url && (
                                    <a
                                        href={item.brosur_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#17365D] px-4 py-3 text-sm font-semibold text-[#17365D] transition hover:bg-[#EEF4FA]"
                                    >
                                        <BookOpen size={17} />
                                        Lihat Brosur Lengkap
                                    </a>
                                )}

                                <a
                                    href={linkWaPaket}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#10243A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#17365D]"
                                >
                                    <MessageCircle size={17} />
                                    Tanya Paket Ini
                                    <ArrowRight size={15} />
                                </a>

                                <p className="mt-4 text-center text-xs leading-5 text-slate-500">
                                    Hubungi tim ZIU untuk konfirmasi jadwal dan
                                    ketersediaan paket.
                                </p>
                            </aside>
                        </div>
                    </div>
                </main>
            </PublicLayout>
        </>
    );
}
