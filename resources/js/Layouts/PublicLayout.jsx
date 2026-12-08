
import React, { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import {
    Menu,
    X,
    Phone,
    MapPin,
    Mail,
    ArrowRight,
    ChevronRight,
} from "lucide-react";

export default function PublicLayout({ children }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { url } = usePage();

    const navigation = [
        { label: "Beranda", href: "/" },
        { label: "Paket Umroh", href: "/paket-umroh" },
        { label: "Tentang Kami", href: "/tentang-kami" },
        { label: "Galeri", href: "/galeri" },
        { label: "Kontak", href: "/kontak" },
    ];

    const isActive = (href) => {
        if (href === "/") return url === "/";
        return url.startsWith(href);
    };

    return (
        <div className="min-h-screen bg-white text-slate-800">
            {/* NAVBAR */}
           
<header className="sticky top-0 z-50 bg-white shadow-sm">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3">
            <img
                src="/images/logoziu.png"
                alt="ZIU Travel"
                className="h-12 w-auto object-contain"
            />
            <div className="hidden sm:block">
                <p className="text-lg font-bold text-[#10243A]">
                    ZIU TRAVEL
                </p>
                <p className="text-[10px] tracking-[2px] text-[#C69A4B]">
                    ZAHRA IBADAH UMAT
                </p>
            </div>
        </Link>

        {/* MENU DESKTOP */}
        <nav className="hidden items-center gap-6 lg:flex">
            {navigation.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition hover:text-[#C69A4B] ${
                        isActive(item.href)
                            ? "text-[#C69A4B]"
                            : "text-[#10243A]"
                    }`}
                >
                    {item.label}
                </Link>
            ))}
        </nav>

        {/* TOMBOL DESKTOP */}
        <div className="hidden items-center gap-3 lg:flex">
            <Link
                href="/login"
                className="rounded-full border border-[#10243A] px-5 py-2.5 text-sm font-semibold text-[#10243A] hover:bg-[#10243A] hover:text-white"
            >
                Login
            </Link>

            <Link
                href="/kontak"
                className="rounded-full bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C69A4B]"
            >
                Konsultasi Umroh
            </Link>
        </div>

        {/* TOMBOL MENU HP */}
        <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-[#10243A] lg:hidden"
            aria-label="Buka menu"
        >
            {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
    </div>

    {/* MENU MOBILE */}
    {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-4 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-1">
                {navigation.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="border-b border-slate-100 py-3 text-sm font-medium text-[#10243A]"
                    >
                        {item.label}
                    </Link>
                ))}

                <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-3 rounded-full border border-[#10243A] px-5 py-3 text-center text-sm font-semibold text-[#10243A]"
                >
                    Login
                </Link>

                <Link
                    href="/kontak"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-2 rounded-full bg-[#10243A] px-5 py-3 text-center text-sm font-semibold text-white"
                >
                    Konsultasi Umroh
                </Link>
            </nav>
        </div>
    )}
</header>


            {/* MAIN CONTENT */}
            <main>{children}</main>

            {/* FOOTER */}
            <footer className="bg-[#10243A] text-white">
                {/* FOOTER CONTENT */}
                <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
                    {/* COMPANY */}
                    <div>
                        <div className="mb-5 flex items-center gap-3">
                            <img
                                src="/images/logoziu.png"
                                alt="ZIU Travel"
                                className="h-12 w-auto rounded bg-white p-1 object-contain"
                            />
                            <div>
                                <h3 className="text-lg font-bold">
                                    ZIU TRAVEL
                                </h3>
                                <p className="text-[10px] tracking-[2px] text-[#C69A4B]">
                                    ZAHRA IBADAH UMAT
                                </p>
                            </div>
                        </div>

                        <p className="text-sm leading-7 text-slate-300">
                            PT Zahra Ibadah Umat hadir untuk membantu
                            perjalanan ibadah umroh Anda dengan pelayanan
                            yang aman, nyaman, dan penuh makna.
                        </p>

                        {/* SOCIAL MEDIA */}
                        <div className="mt-6 flex items-center gap-3">
                            {/* INSTAGRAM */}
                            <a
                                href="https://www.instagram.com/ziutourandtravel/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram ZIU"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-[#C69A4B] hover:bg-[#C69A4B]"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="h-5 w-5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                >
                                    <rect
                                        x="3"
                                        y="3"
                                        width="18"
                                        height="18"
                                        rx="5"
                                    />
                                    <circle cx="12" cy="12" r="4" />
                                    <circle
                                        cx="17.5"
                                        cy="6.5"
                                        r="1"
                                        fill="currentColor"
                                        stroke="none"
                                    />
                                </svg>
                            </a>

                            {/* FACEBOOK */}
                            <a
                                href="#"
                                aria-label="Facebook ZIU"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-[#C69A4B] hover:bg-[#C69A4B]"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="h-5 w-5"
                                >
                                    <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.2v3h2.8v8h3.5Z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* NAVIGATION */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Navigasi
                        </h3>

                        <ul className="space-y-3 text-sm text-slate-300">
                            {navigation.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="transition hover:text-[#C69A4B]"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* SERVICES */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Layanan Kami
                        </h3>

                        <ul className="space-y-3 text-sm text-slate-300">
                            <li>Program Perjalanan Umroh</li>
                            <li>Paket Umroh Keluarga</li>
                            <li>Konsultasi Perjalanan</li>
                            <li>Informasi Paket Umroh</li>
                        </ul>
                    </div>

                    {/* CONTACT */}
                    <div>
                        <h3 className="mb-5 text-base font-bold">
                            Hubungi Kami
                        </h3>

                        <div className="space-y-4 text-sm text-slate-300">
                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={18}
                                    className="mt-1 shrink-0 text-[#C69A4B]"
                                />
                                <p>
                                    Palembang, Sumatera Selatan, Indonesia
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Phone
                                    size={18}
                                    className="shrink-0 text-[#C69A4B]"
                                />
                                <p>Hubungi tim ZIU Travel</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Mail
                                    size={18}
                                    className="shrink-0 text-[#C69A4B]"
                                />
                                <p>Informasi melalui kontak resmi ZIU</p>
                            </div>
                        </div>

                        <Link
                            href="/kontak"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#C69A4B] hover:text-white"
                        >
                            Hubungi Kami
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>

                {/* COPYRIGHT */}
                <div className="border-t border-white/10">
                    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-xs text-slate-400 sm:flex-row lg:px-8">
                        <p>
                            © {new Date().getFullYear()} PT Zahra Ibadah
                            Umat. Seluruh hak cipta dilindungi.
                        </p>
                        <p>ZIU Travel — Sahabat Perjalanan Ibadah Anda</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
