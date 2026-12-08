
import React from "react";
import { Head, Link } from "@inertiajs/react";
import PublicLayout from "@/Layouts/PublicLayout";
import {
    HeartHandshake,
    ShieldCheck,
    Users,
    Plane,
    ArrowRight,
    CheckCircle2,
    Target,
    Eye,
    HandHeart,
    Wallet,
} from "lucide-react";

const nilaiPelayanan = [
    {
        icon: HeartHandshake,
        title: "Pelayanan Nyaman",
        description:
            "Mengutamakan pelayanan yang ramah dan memperhatikan kebutuhan jamaah.",
    },
    {
        icon: ShieldCheck,
        title: "Informasi Terpercaya",
        description:
            "Menyampaikan informasi perjalanan dan paket secara jelas dan bertanggung jawab.",
    },
    {
        icon: Wallet,
        title: "Harga Transparan",
        description:
            "Memberikan informasi biaya paket secara jelas agar jamaah dapat merencanakan perjalanan.",
    },
    {
        icon: Users,
        title: "Pendampingan Jamaah",
        description:
            "Membantu jamaah dalam mempersiapkan kebutuhan perjalanan ibadah.",
    },
];

const misi = [
    "Memberikan pelayanan perjalanan ibadah Umroh yang profesional dan bertanggung jawab.",
    "Menyediakan informasi paket dan biaya perjalanan secara jelas dan transparan.",
    "Mengutamakan kenyamanan dan kebutuhan jamaah dalam setiap proses perjalanan.",
    "Memberikan pendampingan dan pelayanan yang baik sejak persiapan hingga pelaksanaan ibadah.",
    "Meningkatkan kualitas pelayanan untuk membangun kepercayaan jamaah.",
];

export default function TentangKami() {
    return (
        <>
            <Head title="Tentang Kami - ZIU Travel" />

            <PublicLayout>
                {/* HERO */}
                <section className="relative overflow-hidden bg-[#10243A]">
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1800"
                            alt="Suasana Masjidil Haram"
                            className="h-full w-full object-cover opacity-30"
                        />
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-r from-[#10243A] via-[#10243A]/90 to-[#10243A]/45" />

                    <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
                        <p className="text-xs font-bold uppercase tracking-[3px] text-[#D6B36F]">
                            Mengenal Lebih Dekat
                        </p>

                        <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight text-white md:text-5xl">
                            Tentang
                            <span className="block text-[#D6B36F]">
                                ZIU Travel
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-200 md:text-base">
                            Mendampingi perjalanan ibadah dengan pelayanan
                            nyaman, informasi biaya yang transparan, dan
                            perhatian terhadap kebutuhan jamaah.
                        </p>

                        <Link
                            href="/paket-umroh"
                            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#C69A4B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD8339]"
                        >
                            Lihat Paket Umroh
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </section>

                {/* PROFIL PERUSAHAAN */}
                <section className="bg-white py-14 md:py-20">
                    <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
                        <div className="relative">
                            <div className="overflow-hidden rounded-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200"
                                    alt="Perjalanan ibadah Umroh"
                                    className="h-[300px] w-full object-cover sm:h-[400px]"
                                />
                            </div>

                            <div className="absolute -bottom-5 right-4 rounded-xl border border-slate-100 bg-white p-4 shadow-lg sm:right-8">
                                <p className="text-xs font-semibold text-[#C69A4B]">
                                    ZIU TRAVEL
                                </p>
                                <p className="mt-1 text-sm font-bold text-[#10243A]">
                                    Melayani dengan Sepenuh Hati
                                </p>
                            </div>
                        </div>

                        <div className="pt-3 lg:pt-0">
                            <p className="text-xs font-bold uppercase tracking-[2px] text-[#C69A4B]">
                                Profil Perusahaan
                            </p>

                            <h2 className="mt-3 text-2xl font-bold leading-snug text-[#10243A] md:text-3xl">
                                Mengenal PT Zahra Ibadah Umat
                            </h2>

                            <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
                                <p>
                                    PT Zahra Ibadah Umat (ZIU Travel)
                                    merupakan perusahaan yang bergerak di
                                    bidang layanan perjalanan ibadah Umroh.
                                    ZIU Travel berkomitmen membantu umat
                                    Muslim dalam merencanakan perjalanan
                                    ibadah dengan mengutamakan kenyamanan,
                                    keterbukaan informasi biaya, dan
                                    pendampingan kepada jamaah.
                                </p>

                                <p>
                                    Kami percaya bahwa perjalanan ibadah
                                    yang baik dimulai dari persiapan yang
                                    matang. Oleh karena itu, ZIU Travel
                                    berupaya memberikan informasi paket
                                    perjalanan yang jelas serta pelayanan
                                    yang memperhatikan kebutuhan setiap
                                    jamaah.
                                </p>
                            </div>

                            <div className="mt-6 flex items-center gap-3 border-l-4 border-[#C69A4B] bg-[#F8F9FB] p-4">
                                <HandHeart
                                    size={25}
                                    className="shrink-0 text-[#C69A4B]"
                                />
                                <p className="text-sm font-semibold leading-6 text-[#10243A]">
                                    Perjalanan ibadah yang dipersiapkan
                                    dengan baik, dimulai dari pelayanan
                                    yang penuh perhatian.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* VISI */}
                <section className="bg-[#F8F9FB] py-14 md:py-16">
                    <div className="mx-auto max-w-5xl px-5 sm:px-8">
                        <div className="rounded-2xl bg-[#10243A] p-7 text-center shadow-lg sm:p-12">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
                                <Eye
                                    size={27}
                                    className="text-[#D6B36F]"
                                />
                            </div>

                            <p className="mt-5 text-xs font-bold uppercase tracking-[3px] text-[#D6B36F]">
                                Visi Kami
                            </p>

                            <h2 className="mx-auto mt-4 max-w-3xl text-xl font-semibold leading-relaxed text-white md:text-2xl">
                                Menjadi penyedia layanan perjalanan ibadah
                                Umroh yang terpercaya dengan mengutamakan
                                pelayanan, kenyamanan, dan kepuasan jamaah.
                            </h2>

                            <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#C69A4B]" />
                        </div>
                    </div>
                </section>

                {/* MISI */}
                <section className="bg-white py-14 md:py-20">
                    <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                        <div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F3E9]">
                                <Target
                                    size={25}
                                    className="text-[#C69A4B]"
                                />
                            </div>

                            <p className="mt-5 text-xs font-bold uppercase tracking-[2px] text-[#C69A4B]">
                                Langkah Kami
                            </p>

                            <h2 className="mt-2 text-3xl font-bold text-[#10243A]">
                                Misi ZIU Travel
                            </h2>

                            <p className="mt-4 text-sm leading-7 text-slate-500">
                                Kami berupaya mewujudkan visi melalui
                                pelayanan dan komitmen yang berorientasi
                                pada kebutuhan jamaah.
                            </p>
                        </div>

                        <div className="space-y-3">
                            {misi.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex gap-4 rounded-xl border border-slate-100 bg-white p-4 transition hover:border-[#C69A4B]/50 hover:shadow-sm"
                                >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F3E9] text-sm font-bold text-[#B68B43]">
                                        {index + 1}
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <CheckCircle2
                                            size={17}
                                            className="mt-1 shrink-0 text-[#C69A4B]"
                                        />
                                        <p className="text-sm leading-6 text-slate-600">
                                            {item}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* NILAI PELAYANAN */}
                <section className="bg-[#F8F9FB] py-14 md:py-20">
                    <div className="mx-auto max-w-7xl px-5 sm:px-8">
                        <div className="mx-auto mb-9 max-w-2xl text-center">
                            <p className="text-xs font-bold uppercase tracking-[2px] text-[#C69A4B]">
                                Komitmen Kami
                            </p>

                            <h2 className="mt-2 text-2xl font-bold text-[#10243A] md:text-3xl">
                                Nilai Pelayanan ZIU Travel
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-slate-500">
                                Hal-hal yang menjadi perhatian kami dalam
                                membantu mempersiapkan perjalanan ibadah
                                jamaah.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {nilaiPelayanan.map((nilai, index) => {
                                const Icon = nilai.icon;

                                return (
                                    <div
                                        key={index}
                                        className="rounded-xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C69A4B]/50 hover:shadow-md"
                                    >
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F3E9]">
                                            <Icon
                                                size={22}
                                                className="text-[#C69A4B]"
                                            />
                                        </div>

                                        <h3 className="mt-4 text-base font-bold text-[#10243A]">
                                            {nilai.title}
                                        </h3>

                                        <p className="mt-2 text-xs leading-6 text-slate-500">
                                            {nilai.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="bg-white py-14">
                    <div className="mx-auto max-w-5xl px-5 sm:px-8">
                        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#10243A] p-7 text-center sm:p-10 md:flex-row md:text-left">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[2px] text-[#D6B36F]">
                                    Mulai Perjalanan Anda
                                </p>

                                <h2 className="mt-2 text-xl font-bold text-white md:text-2xl">
                                    Rencanakan Perjalanan Umroh Anda
                                </h2>

                                <p className="mt-2 text-sm text-slate-300">
                                    Temukan pilihan paket perjalanan
                                    bersama ZIU Travel.
                                </p>
                            </div>

                            <Link
                                href="/paket-umroh"
                                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C69A4B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD8339]"
                            >
                                Lihat Paket
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </section>
            </PublicLayout>
        </>
    );
}
