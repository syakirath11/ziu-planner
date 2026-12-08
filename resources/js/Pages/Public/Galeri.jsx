import React from "react";
import { Head, Link } from "@inertiajs/react";
import { ArrowRight, MapPin } from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";

// Gambar cadangan kalau file foto belum ada / gagal dimuat (SVG polos warna navy)
const FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='1000' height='700'><rect width='100%' height='100%' fill='#10243A'/></svg>"
    );

/// Foto jamaah sendiri di public/images/galeri/
// Nama file + ekstensi harus sama persis dengan yang ada di folder
// Layout 5 foto: 1 besar (2x2), 2 di kanan, lalu baris bawah 1 kecil + 1 lebar
const inspirasi = [
    {
        lokasi: "Makkah",
        judul: "Menghadap Baitullah",
        deskripsi:
            "Jamaah ZIU Travel di Masjidil Haram, tujuan utama perjalanan umroh.",
        gambar: "/images/galeri/makkah-jamaah.jpg", // .jpg
        alt: "Jamaah ZIU Travel di Masjidil Haram, Makkah",
        kelas: "md:col-span-2 md:row-span-2", // foto besar
    },
    {
        lokasi: "Ziarah",
        judul: "Menapaki Jejak Sejarah",
        deskripsi:
            "Ziarah ke tempat bersejarah dengan penjelasan dari mutawwif.",
        gambar: "/images/galeri/ziarah.jpeg",
        alt: "Rombongan jamaah ziarah bersama mutawwif",
        kelas: "",
    },
    {
        lokasi: "Perjalanan",
        judul: "Menikmati Setiap Perjalanan",
        deskripsi: "Kebersamaan jamaah ZIU Travel selama di Tanah Suci.",
        gambar: "/images/galeri/tour.jpeg",
        alt: "Jamaah ZIU Travel dalam perjalanan tour",
        kelas: "",
    },
    {
        lokasi: "Pelayanan",
        judul: "Saling Menguatkan di Perjalanan",
        deskripsi: "Pendampingan untuk kenyamanan seluruh jamaah.",
        gambar: "/images/galeri/pendamping.jpeg",
        alt: "Pembimbing mendampingi jamaah selama perjalanan",
        kelas: "",
    },
    {
        lokasi: "Kebersamaan",
        judul: "Satu Rombongan, Satu Keluarga",
        deskripsi: "Foto bersama rombongan jamaah ZIU Travel.",
        gambar: "/images/galeri/rombongan.jpeg",
        alt: "Foto bersama rombongan jamaah ZIU Travel",
        kelas: "md:col-span-2", // melebar supaya baris bawah penuh
    },
];
export default function Galeri() {
    return (
        <PublicLayout>
            <Head title="Galeri Jamaah | ZIU Travel" />

            {/* Hero */}
            <section className="bg-[#10243A] text-white">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
                    <p className="text-xs font-bold uppercase tracking-[3px] text-[#D6B36F]">
                        Galeri Jamaah
                    </p>
                    <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight md:text-5xl">
                        Gambaran perjalanan menuju Tanah Suci
                    </h1>
                    <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-200 md:text-base">
                        Momen nyata dari perjalanan jamaah ZIU Travel. Untuk
                        jadwal dan pilihan paket, silakan lihat katalog
                        perjalanan kami.
                    </p>
                </div>
            </section>

            {/* Grid foto */}
            <section className="bg-[#F7F7F5] py-12 md:py-16">
                <div className="mx-auto max-w-7xl px-5 sm:px-8">
                    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[2px] text-[#B58A3A]">
                                Makkah hingga Madinah
                            </p>
                            <h2 className="mt-2 text-2xl font-semibold text-[#10243A] md:text-3xl">
                                Dokumentasi perjalanan ibadah
                            </h2>
                        </div>
                        <p className="max-w-md text-xs leading-6 text-slate-500">
                            Foto pada halaman ini merupakan dokumentasi jamaah
                            ZIU Travel dan dipublikasikan atas izin yang
                            bersangkutan.
                        </p>
                    </div>

                    <div className="grid auto-rows-[230px] gap-4 md:auto-rows-[250px] md:grid-cols-3">
                        {inspirasi.map((item) => (
                            <article
                                key={item.judul}
                                className={`group relative overflow-hidden bg-[#10243A] ${item.kelas}`}
                            >
                                <img
                                    src={item.gambar}
                                    alt={item.alt}
                                    loading="lazy"
                                    // Kalau file tidak ditemukan, tampilkan latar navy (cegah ikon gambar rusak)
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK;
                                    }}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#081526]/90 via-[#081526]/15 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E4C47F]">
                                        <MapPin size={14} />
                                        {item.lokasi}
                                    </p>
                                    <h3 className="mt-2 text-xl font-semibold text-white md:text-2xl">
                                        {item.judul}
                                    </h3>
                                    <p className="mt-2 max-w-lg text-sm leading-6 text-slate-200">
                                        {item.deskripsi}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* CTA ke katalog paket */}
                    <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-7 sm:flex-row sm:items-center">
                        <p className="max-w-xl text-sm leading-6 text-slate-600">
                            Sedang merencanakan perjalanan? Temukan informasi
                            paket yang tersedia dan jadwal keberangkatannya.
                        </p>
                        <Link
                            href="/paket-umroh"
                            className="inline-flex items-center gap-2 bg-[#10243A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C69A4B]"
                        >
                            Lihat Paket Umroh
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}