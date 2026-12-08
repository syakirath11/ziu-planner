import React, { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    ArrowUpRight,
    Camera,
    MapPin,
    MessageCircle,
    Send,
} from "lucide-react";
import PublicLayout from "@/Layouts/PublicLayout";

const WHATSAPP = "https://wa.me/6282186227662";
const INSTAGRAM = "https://www.instagram.com/ziutourandtravel/";

export default function Kontak() {
    const [nama, setNama] = useState("");
    const [pesan, setPesan] = useState("");

    const kirimPesan = (event) => {
        event.preventDefault();
        const isiPesan = [
            `Assalamu'alaikum, saya ${nama.trim()}.`,
            pesan.trim(),
        ].join("\n\n");

        window.open(
            `${WHATSAPP}?text=${encodeURIComponent(isiPesan)}`,
            "_blank",
            "noopener,noreferrer"
        );
    };

    return (
        <PublicLayout>
            <Head title="Kontak | ZIU Travel" />

            <section className="bg-[#10243A] text-white">
                <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
                    <p className="text-xs font-bold uppercase tracking-[3px] text-[#D6B36F]">
                        Hubungi Kami
                    </p>
                    <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight md:text-5xl">
                        Mari bicarakan rencana perjalanan Anda
                    </h1>
                    <p className="mt-5 max-w-xl text-sm leading-7 text-slate-200 md:text-base">
                        Tim ZIU Travel siap membantu memberikan informasi
                        mengenai paket dan persiapan perjalanan umroh.
                    </p>
                </div>
            </section>

            <section className="bg-[#F7F7F5] py-12 md:py-16">
                <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[2px] text-[#B58A3A]">
                            Informasi Kontak
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold text-[#10243A] md:text-3xl">
                            Kami siap membantu
                        </h2>
                        <p className="mt-4 text-sm leading-7 text-slate-600">
                            Hubungi kami melalui WhatsApp untuk pertanyaan
                            seputar paket, jadwal, dan kebutuhan perjalanan.
                        </p>

                        <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200">
                            <a
                                href={WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-4 py-5 group"
                            >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#E8F2EC] text-[#287A4B]">
                                    <MessageCircle size={21} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-[#10243A]">
                                        WhatsApp
                                    </span>
                                    <span className="mt-1 block text-sm text-slate-500">
                                        Chat dengan tim ZIU Travel
                                    </span>
                                </span>
                                <ArrowUpRight
                                    size={18}
                                    className="text-slate-400 transition group-hover:text-[#B58A3A]"
                                />
                            </a>

                            <a
                                href={INSTAGRAM}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-4 py-5 group"
                            >
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5EFE3] text-[#A77B32]">
                                    <Camera size={21} />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-[#10243A]">
                                        Instagram
                                    </span>
                                    <span className="mt-1 block break-all text-sm text-slate-500">
                                        @ziutourandtravel
                                    </span>
                                </span>
                                <ArrowUpRight
                                    size={18}
                                    className="text-slate-400 transition group-hover:text-[#B58A3A]"
                                />
                            </a>

                            <div className="flex items-center gap-4 py-5">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F5EFE3] text-[#A77B32]">
                                    <MapPin size={21} />
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-[#10243A]">
                                        Area Layanan
                                    </span>
                                    <span className="mt-1 block text-sm text-slate-500">
                                        Palembang, Sumatera Selatan
                                    </span>
                                </span>
                            </div>
                        </div>

                        <Link
                            href="/paket-umroh"
                            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#10243A] transition hover:text-[#A77B32]"
                        >
                            Lihat paket umroh
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    <div className="bg-white p-6 sm:p-8">
                        <h2 className="text-xl font-semibold text-[#10243A]">
                            Kirim pertanyaan
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Pesan akan diteruskan ke WhatsApp ZIU Travel untuk
                            Anda kirim.
                        </p>

                        <form onSubmit={kirimPesan} className="mt-6 space-y-5">
                            <div>
                                <label
                                    htmlFor="nama"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Nama
                                </label>
                                <input
                                    id="nama"
                                    name="nama"
                                    autoComplete="name"
                                    required
                                    value={nama}
                                    onChange={(event) =>
                                        setNama(event.target.value)
                                    }
                                    className="w-full border border-slate-300 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-[#B58A3A] focus:ring-2 focus:ring-[#B58A3A]/20"
                                    placeholder="Nama Anda"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="pesan"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Pertanyaan
                                </label>
                                <textarea
                                    id="pesan"
                                    name="pesan"
                                    required
                                    rows={5}
                                    value={pesan}
                                    onChange={(event) =>
                                        setPesan(event.target.value)
                                    }
                                    className="w-full resize-y border border-slate-300 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-[#B58A3A] focus:ring-2 focus:ring-[#B58A3A]/20"
                                    placeholder="Ceritakan informasi yang ingin Anda tanyakan..."
                                />
                            </div>

                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 bg-[#10243A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C69A4B] sm:w-auto"
                            >
                                <Send size={16} />
                                Lanjutkan ke WhatsApp
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}