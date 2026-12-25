import React from "react";
import { Link } from "@inertiajs/react";
import { MessageCircle } from "lucide-react";
import { WA_LINK } from "@/Pages/Public/bantuan";

// Halaman publik hanya menampilkan informasi paket yang sudah disetujui
// Owner (BAB 1, batasan no. 4): tanpa pendaftaran, pemesanan, pembayaran.
const fokus =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69A4B] focus-visible:ring-offset-2";

export default function PublicLayout({ children, adaBilahBawah = false }) {
    return (
        <div className="flex min-h-screen flex-col bg-white font-publik text-[#10243A] antialiased">
            <header className="sticky top-0 z-50 border-b border-slate-100 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2.5">
                    <Link href="/paket-umroh" className={`flex items-center gap-3 rounded ${fokus}`}>
                        <img src="/images/logoziu.png" alt="ZIU Tour & Travel" className="h-10 w-auto" />
                        <span className="hidden text-sm font-bold leading-tight sm:block">
                            Zahra Ibadah Umat
                        </span>
                    </Link>

                    <div className="flex items-center gap-1 sm:gap-3">
                        <Link
                            href="/login"
                            className={`rounded-full px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-[#10243A] ${fokus}`}
                        >
                            Login
                        </Link>
                        <a
                            href={WA_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 rounded-full bg-[#10243A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D3E63] ${fokus}`}
                        >
                            <MessageCircle size={17} aria-hidden="true" />
                            WhatsApp
                        </a>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className={`bg-[#10243A] text-sm text-slate-300 ${adaBilahBawah ? "pb-20 lg:pb-0" : ""}`}>
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-bold text-white">PT Zahra Ibadah Umat</p>
                        <p className="mt-1">Palembang, Sumatera Selatan</p>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className={`rounded py-1 hover:text-white ${fokus}`}>
                            0821-8622-7662
                        </a>
                        <a
                            href="https://www.instagram.com/ziutourandtravel/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`rounded py-1 hover:text-white ${fokus}`}
                        >
                            Instagram
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
