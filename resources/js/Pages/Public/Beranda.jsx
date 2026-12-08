import React, { useEffect, useRef, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import PublicLayout from "@/Layouts/PublicLayout";
import {
    ArrowRight,
    ArrowUpRight,
    CalendarCheck,
    CheckCircle2,
    ChevronDown,
    ClipboardList,
    Headset,
    HeartHandshake,
    Hotel,
    MessageCircle,
    Plane,
    ShieldCheck,
    Users,
    PackageCheck,
    BookOpenCheck,
} from "lucide-react";

const NAMA_PERUSAHAAN = "ZIU Tour & Travel";
const LAYANAN_PERUSAHAAN = "Haji & Umroh Service";
const WHATSAPP = "https://wa.me/6282186227662";

// Gambar cadangan (latar navy) kalau file foto tidak ditemukan
const FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='1000' height='700'><rect width='100%' height='100%' fill='#10243A'/></svg>"
    );

// ====== DATA (edit isi di sini) ======

// GANTI dengan data asli ZIU sebelum dipublikasikan
const STATISTIK = [
    { nilai: 7000, akhiran: "+", label: "Jamaah Diberangkatkan" },
    { nilai: 16, akhiran: "+", label: "Tahun Pengalaman" },
    { nilai: 40, akhiran: "", label: "Jamaah Setiap Bulan" },
    { nilai: 2010, akhiran: "", label: "Melayani Sejak" },
];

const KEUNGGULAN = [
    {
        icon: ShieldCheck,
        title: "Pelayanan Terpercaya",
        description:
            "Pendampingan dan pelayanan untuk membantu jamaah mempersiapkan perjalanan ibadah.",
    },
    {
        icon: CalendarCheck,
        title: "Perencanaan Terarah",
        description:
            "Informasi jadwal dan pilihan paket disiapkan agar perjalanan lebih terencana.",
    },
    {
        icon: Users,
        title: "Pendampingan Jamaah",
        description:
            "Tim kami siap membantu jamaah memperoleh informasi sebelum keberangkatan.",
    },
    {
        icon: HeartHandshake,
        title: "Mengutamakan Kenyamanan",
        description:
            "Memperhatikan kebutuhan jamaah dalam merencanakan perjalanan ibadah.",
    },
];

// Konten tab layanan
const LAYANAN = [
    {
        id: "penerbangan",
        icon: Plane,
        title: "Penerbangan",
        description:
            "Pilihan penerbangan yang disesuaikan dengan jadwal perjalanan umroh.",
        poin: [
            "Jadwal keberangkatan jelas sejak awal",
            "Pilihan rute sesuai paket",
            "Informasi bagasi dan ketentuan perjalanan",
        ],
        foto: "/images/galeri/tour.jpeg",
    },
    {
        id: "hotel",
        icon: Hotel,
        title: "Akomodasi Hotel",
        description:
            "Informasi pilihan hotel selama jamaah berada di Makkah dan Madinah.",
        poin: [
            "Pilihan hotel di Makkah dan Madinah",
            "Informasi jarak ke masjid",
            "Disesuaikan dengan kategori paket",
        ],
        foto: "/images/galeri/rombongan.jpeg",
    },
    {
        id: "konsultasi",
        icon: Headset,
        title: "Konsultasi Paket",
        description:
            "Bantuan informasi untuk memilih paket sesuai kebutuhan dan anggaran.",
        poin: [
            "Konsultasi langsung via WhatsApp",
            "Rekomendasi paket sesuai kebutuhan",
            "Pendampingan sampai keberangkatan",
        ],
        foto: "/images/galeri/pendamping.jpeg",
    },
];

const ALUR = [
    {
        icon: PackageCheck,
        title: "Pilih Paket",
        description: "Lihat katalog dan bandingkan pilihan paket umroh.",
    },
    {
        icon: MessageCircle,
        title: "Konsultasi",
        description: "Tanyakan jadwal dan kebutuhan Anda ke tim kami.",
    },
    {
        icon: ClipboardList,
        title: "Pendaftaran",
        description: "Lengkapi data dan dokumen dengan arahan dari tim.",
    },
    {
        icon: BookOpenCheck,
        title: "Persiapan & Berangkat",
        description: "Ikuti persiapan hingga hari keberangkatan.",
    },
];

// Foto galeri (pakai foto jamaah di public/images/galeri/)
const GALERI = [
    { src: "/images/galeri/makkah-jamaah.jpg", alt: "Jamaah di Masjidil Haram", besar: true },
    { src: "/images/galeri/ziarah.jpeg", alt: "Rombongan ziarah" },
    { src: "/images/galeri/rombongan.jpeg", alt: "Foto bersama rombongan" },
];

const FAQ = [
    {
        q: "Bagaimana cara memilih paket yang sesuai?",
        a: "Lihat katalog paket umroh kami, lalu konsultasikan kebutuhan dan anggaran Anda dengan tim. Kami bantu menyesuaikan pilihan yang paling cocok.",
    },
    {
        q: "Apakah boleh konsultasi sebelum mendaftar?",
        a: "Tentu. Anda bisa bertanya seputar paket, jadwal, dan persiapan melalui WhatsApp tanpa komitmen apa pun.",
    },
    {
        q: "Dokumen apa saja yang perlu disiapkan?",
        a: "Kelengkapan dokumen akan diinformasikan oleh tim saat pendaftaran, sesuai paket dan jadwal keberangkatan yang Anda pilih.",
    },
    {
        q: "Apakah ada persiapan sebelum berangkat?",
        a: "Ya. Tim kami memberikan informasi dan pendampingan persiapan sebelum keberangkatan, termasuk bimbingan manasik.",
    },
];

// ====== KOMPONEN BANTU ======

// Foto dengan fallback kalau file belum ada
function Foto({ src, alt, className = "" }) {
    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK;
            }}
            className={className}
        />
    );
}

// Hook: true saat elemen masuk layar (sekali saja)
function useMuncul(threshold = 0.2) {
    const ref = useRef(null);
    const [muncul, setMuncul] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setMuncul(true);
                    obs.disconnect();
                }
            },
            { threshold }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, [threshold]);

    return [ref, muncul];
}

// Animasi fade + naik saat di-scroll
function Reveal({ children, className = "", delay = 0 }) {
    const [ref, muncul] = useMuncul(0.15);
    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-700 ${
                muncul ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            } ${className}`}
        >
            {children}
        </div>
    );
}

// Angka yang berhitung naik saat terlihat
function Counter({ nilai, akhiran = "" }) {
    const [ref, muncul] = useMuncul(0.4);
    const [tampil, setTampil] = useState(0);

    useEffect(() => {
        if (!muncul) return;
        const durasi = 1400;
        const mulai = performance.now();
        let frame;
        const jalan = (now) => {
            const p = Math.min((now - mulai) / durasi, 1);
            setTampil(Math.round(nilai * (1 - Math.pow(1 - p, 3)))); // ease-out
            if (p < 1) frame = requestAnimationFrame(jalan);
        };
        frame = requestAnimationFrame(jalan);
        return () => cancelAnimationFrame(frame);
    }, [muncul, nilai]);

        return (
        <span ref={ref}>
            {/* Format Indonesia: 7000 -> 7.000. Tahun (2010) tidak diformat */}
            {nilai >= 2000 && nilai <= 2100
                ? tampil
                : tampil.toLocaleString("id-ID")}
            {akhiran}
        </span>
    );
}

// Judul section (dipakai berulang)
function JudulSection({ label, judul, deskripsi, tengah = false }) {
    return (
        <div className={`max-w-2xl ${tengah ? "mx-auto text-center" : ""}`}>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#B58A3A]">
                {label}
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#10243A] md:text-4xl">
                {judul}
            </h2>
            {deskripsi && (
                <p className="mt-4 leading-7 text-slate-500">{deskripsi}</p>
            )}
        </div>
    );
}

// ====== HALAMAN ======

export default function Beranda() {
    const [tabAktif, setTabAktif] = useState(LAYANAN[0].id);
    const [faqBuka, setFaqBuka] = useState(0);

    const layananAktif = LAYANAN.find((l) => l.id === tabAktif);
    const IconAktif = layananAktif.icon;

    return (
        <PublicLayout>
            <Head
                title={`Beranda | ${NAMA_PERUSAHAAN} ${LAYANAN_PERUSAHAAN}`}
            />

            {/* HERO */}
            <section className="relative flex min-h-[600px] items-center overflow-hidden bg-[#10243A] lg:min-h-[680px]">
                <div className="absolute inset-0">
                    <Foto
                        src="/images/galeri/makkah-jamaah.jpg"
                        alt="Jamaah ZIU Travel di Masjidil Haram"
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0B1C30]/95 via-[#10243A]/80 to-[#10243A]/25" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1C30]/70 via-transparent to-transparent" />
                </div>

                <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-32 pt-24 md:px-6">
                    <div className="max-w-2xl">
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-4 py-2 backdrop-blur-sm">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                            <span className="text-xs uppercase tracking-wide text-amber-200 md:text-sm">
                                {NAMA_PERUSAHAAN} · {LAYANAN_PERUSAHAAN}
                            </span>
                        </div>

                        <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
                            Perjalanan Ibadah
                            <span className="block text-amber-300">
                                Penuh Makna
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-200 md:text-lg">
                            Wujudkan perjalanan umroh yang lebih terencana.
                            Temukan informasi paket perjalanan dan persiapkan
                            ibadah Anda bersama {NAMA_PERUSAHAAN}.
                        </p>

                        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/paket-umroh"
                                className="inline-flex items-center justify-center gap-3 rounded-md bg-[#C69A4B] px-7 py-4 font-semibold text-[#10243A] transition hover:bg-[#D5AA5C]"
                            >
                                Lihat Paket Umroh
                                <ArrowRight size={18} />
                            </Link>
                            <a
                                href={WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-3 rounded-md border border-white/50 px-7 py-4 font-medium text-white transition hover:bg-white/10"
                            >
                                <MessageCircle size={18} />
                                Konsultasi via WhatsApp
                            </a>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-0 right-0 h-1 w-1/3 bg-[#C69A4B]" />
            </section>

            {/* ANGKA PENCAPAIAN (menumpuk di bawah hero) */}
            <section className="relative z-20 -mt-16 px-5 md:px-6">
                <div className="mx-auto grid max-w-6xl grid-cols-2 divide-slate-100 bg-white shadow-xl shadow-slate-900/10 md:grid-cols-4 md:divide-x">
                    {STATISTIK.map((s) => (
                        <div key={s.label} className="px-4 py-8 text-center">
                            <p className="text-3xl font-semibold text-[#10243A] md:text-4xl">
                                <Counter nilai={s.nilai} akhiran={s.akhiran} />
                            </p>
                            <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-500">
                                {s.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* KEUNGGULAN */}
            <section className="py-20 md:py-24">
                <div className="mx-auto max-w-7xl px-5 md:px-6">
                    <Reveal>
                        <JudulSection
                            tengah
                            label="Mengapa Memilih Kami"
                            judul="Persiapan Ibadah Lebih Terarah"
                            deskripsi="Kami berupaya memberikan informasi dan pelayanan yang membantu jamaah mempersiapkan perjalanan umroh."
                        />
                    </Reveal>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {KEUNGGULAN.map((item, i) => {
                            const Icon = item.icon;
                            return (
                                <Reveal key={item.title} delay={i * 100}>
                                    <div className="group h-full border border-slate-100 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C69A4B]/60 hover:shadow-lg">
                                        <div className="flex h-12 w-12 items-center justify-center bg-[#F5EFE3] text-[#A77B32] transition group-hover:bg-[#10243A] group-hover:text-amber-300">
                                            <Icon size={23} strokeWidth={1.7} />
                                        </div>
                                        <h3 className="mt-6 text-lg font-semibold text-[#10243A]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-3 text-sm leading-7 text-slate-500">
                                            {item.description}
                                        </p>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* LAYANAN: TAB INTERAKTIF */}
            <section className="bg-[#F7F7F5] py-20 md:py-24">
                <div className="mx-auto max-w-7xl px-5 md:px-6">
                    <Reveal>
                        <JudulSection
                            label="Layanan Kami"
                            judul="Mendampingi Persiapan Perjalanan Anda"
                        />
                    </Reveal>

                    <Reveal className="mt-10">
                        {/* Tombol tab */}
                        <div className="flex flex-wrap gap-2">
                            {LAYANAN.map((l) => {
                                const Icon = l.icon;
                                const aktif = l.id === tabAktif;
                                return (
                                    <button
                                        key={l.id}
                                        type="button"
                                        onClick={() => setTabAktif(l.id)}
                                        className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold transition ${
                                            aktif
                                                ? "bg-[#10243A] text-white"
                                                : "bg-white text-[#10243A] hover:bg-[#F5EFE3]"
                                        }`}
                                    >
                                        <Icon
                                            size={17}
                                            className={aktif ? "text-amber-300" : ""}
                                        />
                                        {l.title}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Isi tab (key memicu animasi ulang saat ganti) */}
                        <div
                            key={layananAktif.id}
                            className="mt-4 grid animate-[fadeIn_.4s_ease] overflow-hidden bg-white md:grid-cols-2"
                        >
                            <Foto
                                src={layananAktif.foto}
                                alt={layananAktif.title}
                                className="h-64 w-full object-cover md:h-full md:min-h-[340px]"
                            />
                            <div className="p-7 md:p-10">
                                <div className="flex h-14 w-14 items-center justify-center bg-[#10243A] text-amber-300">
                                    <IconAktif size={26} strokeWidth={1.6} />
                                </div>
                                <h3 className="mt-6 text-2xl font-semibold text-[#10243A]">
                                    {layananAktif.title}
                                </h3>
                                <p className="mt-3 leading-7 text-slate-500">
                                    {layananAktif.description}
                                </p>
                                <ul className="mt-6 space-y-3">
                                    {layananAktif.poin.map((p) => (
                                        <li
                                            key={p}
                                            className="flex items-start gap-3 text-sm text-slate-700"
                                        >
                                            <CheckCircle2
                                                size={18}
                                                className="mt-0.5 shrink-0 text-[#B58A3A]"
                                            />
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/paket-umroh"
                                    className="mt-8 inline-flex items-center gap-2 border-b-2 border-[#C69A4B] pb-1 text-sm font-semibold text-[#10243A] transition-all hover:gap-4"
                                >
                                    Lihat paket yang tersedia
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ALUR MENDAFTAR */}
            <section className="py-20 md:py-24">
                <div className="mx-auto max-w-7xl px-5 md:px-6">
                    <Reveal>
                        <JudulSection
                            tengah
                            label="Alur Pendaftaran"
                            judul="Mulai Perjalanan dalam 4 Langkah"
                            deskripsi="Proses yang sederhana dan didampingi tim kami di setiap tahapnya."
                        />
                    </Reveal>

                    <div className="relative mt-14 grid gap-8 md:grid-cols-4">
                        {/* Garis penghubung (desktop) */}
                        <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-slate-200 md:block" />

                        {ALUR.map((a, i) => {
                            const Icon = a.icon;
                            return (
                                <Reveal key={a.title} delay={i * 120}>
                                    <div className="relative text-center">
                                        <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#10243A] text-amber-300 shadow-lg">
                                            <Icon size={24} strokeWidth={1.6} />
                                            <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#C69A4B] text-xs font-bold text-[#10243A]">
                                                {i + 1}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-semibold text-[#10243A]">
                                            {a.title}
                                        </h3>
                                        <p className="mx-auto mt-2 max-w-[220px] text-sm leading-6 text-slate-500">
                                            {a.description}
                                        </p>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* GALERI JAMAAH */}
            <section className="bg-[#10243A] py-20 md:py-24">
                <div className="mx-auto max-w-7xl px-5 md:px-6">
                    <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">
                                Galeri Jamaah
                            </p>
                            <h2 className="mt-3 text-3xl font-semibold leading-tight text-white md:text-4xl">
                                Momen Nyata Perjalanan Jamaah Kami
                            </h2>
                        </div>
                        <Link
                            href="/galeri"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 transition hover:gap-4"
                        >
                            Lihat semua foto
                            <ArrowRight size={16} />
                        </Link>
                    </Reveal>

                    <Reveal className="mt-10">
                        <div className="grid auto-rows-[200px] gap-3 md:auto-rows-[230px] md:grid-cols-3">
                            {GALERI.map((g) => (
                                <div
                                    key={g.src}
                                    className={`group relative overflow-hidden ${
                                        g.besar ? "md:col-span-2 md:row-span-2" : ""
                                    }`}
                                >
                                    <Foto
                                        src={g.src}
                                        alt={g.alt}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#081526]/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                                </div>
                            ))}
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 md:py-24">
                <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                    <Reveal>
                        <JudulSection
                            label="Pertanyaan Umum"
                            judul="Masih Ada yang Ingin Ditanyakan?"
                            deskripsi="Berikut jawaban singkat untuk pertanyaan yang sering diajukan calon jamaah."
                        />
                        <a
                            href={WHATSAPP}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#10243A] transition hover:text-[#A77B32]"
                        >
                            Tanya langsung via WhatsApp
                            <ArrowUpRight size={16} />
                        </a>
                    </Reveal>

                    {/* Accordion: hanya satu terbuka */}
                    <Reveal>
                        <div className="divide-y divide-slate-200 border-y border-slate-200">
                            {FAQ.map((item, i) => {
                                const buka = faqBuka === i;
                                return (
                                    <div key={item.q}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFaqBuka(buka ? -1 : i)
                                            }
                                            aria-expanded={buka}
                                            className="flex w-full items-center justify-between gap-4 py-5 text-left"
                                        >
                                            <span className="font-semibold text-[#10243A]">
                                                {item.q}
                                            </span>
                                            <ChevronDown
                                                size={20}
                                                className={`shrink-0 text-[#B58A3A] transition-transform duration-300 ${
                                                    buka ? "rotate-180" : ""
                                                }`}
                                            />
                                        </button>
                                        {/* Animasi tinggi pakai grid-rows */}
                                        <div
                                            className={`grid transition-all duration-300 ${
                                                buka
                                                    ? "grid-rows-[1fr] pb-5 opacity-100"
                                                    : "grid-rows-[0fr] opacity-0"
                                            }`}
                                        >
                                            <p className="overflow-hidden text-sm leading-7 text-slate-500">
                                                {item.a}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* CTA AKHIR */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#10243A] to-[#0B1C30]">
                <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/10" />
                <div className="absolute -right-5 -top-16 h-64 w-64 rounded-full border border-white/10" />

                <Reveal className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-5 py-16 md:px-6 md:py-20 lg:flex-row">
                    <div className="max-w-2xl">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">
                            Rencanakan Perjalanan Anda
                        </p>
                        <h2 className="mt-4 text-3xl font-semibold leading-tight text-white md:text-4xl">
                            Sudah Siap Memulai Perjalanan Menuju Baitullah?
                        </h2>
                        <p className="mt-4 leading-7 text-slate-300">
                            Hubungi tim {NAMA_PERUSAHAAN} untuk mendapatkan
                            informasi mengenai pilihan paket dan persiapan
                            perjalanan umroh.
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                        <a
                            href={WHATSAPP}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-3 rounded-sm bg-[#C69A4B] px-7 py-4 font-semibold text-[#10243A] transition hover:bg-[#D5AA5C]"
                        >
                            <MessageCircle size={18} />
                            Chat WhatsApp
                        </a>
                        <Link
                            href="/paket-umroh"
                            className="inline-flex items-center justify-center gap-3 rounded-sm border border-white/40 px-7 py-4 font-medium text-white transition hover:bg-white/10"
                        >
                            Lihat Paket
                            <ArrowUpRight size={18} />
                        </Link>
                    </div>
                </Reveal>
            </section>

            {/* TOMBOL WHATSAPP MELAYANG */}
            <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat WhatsApp"
                className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25A244] text-white shadow-lg shadow-black/20 transition hover:scale-110"
            >
                <MessageCircle size={26} />
            </a>

            {/* Keyframes untuk animasi tab */}
            <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
        </PublicLayout>
    );
}