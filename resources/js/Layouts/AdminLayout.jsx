import React, { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    LayoutDashboard,
    Plane,
    Building2,
    Package,
    PackageCheck,
    Calculator,
    History,
    Globe,
    ClipboardCheck,
    Bell,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

/* =====================================================
   MENU NAVIGASI
===================================================== */


/* =====================================================
   MENU NAVIGASI ZIU PLANNER
===================================================== */

// DASHBOARD
const DASHBOARD = {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
};

// DATA PENAWARAN
const PENAWARAN = [
    {
        label: "Penawaran Hotel",
        href: "/penawaran-hotel",
        icon: Building2,
    },
    {
        label: "Penawaran Penerbangan",
        href: "/penawaran-penerbangan",
        icon: Plane,
    },
];

// PERENCANAAN PAKET
const PERENCANAAN_PAKET = {
    label: "Perencanaan Paket",
    href: "/paket",
    icon: Package,
};

// SIMULASI PAKET
const SIMULASI_PAKET = [
    {
        label: "Simulasi Paket",
        href: "/paket/simulasi",
        icon: Calculator,
    },
    {
        label: "Riwayat Simulasi",
        href: "/paket/riwayat-simulasi",
        icon: History,
    },
];

// EVALUASI DAN KEPUTUSAN
const EVALUASI_OWNER = [
    {
        label: "Evaluasi dan Keputusan",
        href: "/persetujuan-alternatif",
        icon: ClipboardCheck,
    },
    {
        label: "Riwayat Keputusan",
        href: "/riwayat-persetujuan",
        icon: History,
    },
];

// PUBLIKASI
const KATALOG = {
    label: "Katalog Paket Umroh",
    href: "/katalog-paket",
    icon: PackageCheck,
};

/* =====================================================
   MENU ADMIN DAN OWNER
===================================================== */

const MENU = {
    admin: [
        DASHBOARD,

        {
            section: "DATA PENAWARAN",
            items: [...PENAWARAN],
        },

        {
            section: "PERENCANAAN PAKET",
            items: [
                PERENCANAAN_PAKET,
                ...SIMULASI_PAKET,
            ],
        },

        {
            section: "PUBLIKASI",
            items: [
                KATALOG,
            ],
        },
    ],

    owner: [
        DASHBOARD,

        {
            section: "EVALUASI DAN KEPUTUSAN",
            items: [...EVALUASI_OWNER],
        },

        {
            section: "PERENCANAAN PAKET",
            items: [
                PERENCANAAN_PAKET,
                // Owner hanya melihat riwayat simulasi (tanpa menjalankan/menghapus).
                SIMULASI_PAKET[1],
            ],
        },

        {
            section: "DATA PENAWARAN",
            items: [...PENAWARAN],
        },

        {
            section: "PUBLIKASI",
            items: [
                KATALOG,
            ],
        },
    ],
};


/* =====================================================
   HELPER
===================================================== */

const normalisasiPath = (path = "") =>
    path.replace(/\/+$/, "") || "/";

const formatTanggal = (value) => {
    const date = value ? new Date(value) : null;

    return date && !isNaN(date)
        ? date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "";
};

/* =====================================================
   LAYOUT
===================================================== */

// Pesan singkat setelah aksi. Penolakan tetap tampil sampai ditutup.
function PesanAksi({ pesan }) {
    const [tutup, setTutup] = useState(false);
    const gagal = pesan?.gagal;
    const teks = gagal || pesan?.sukses;

    useEffect(() => {
        setTutup(false);

        if (!teks || gagal) return undefined;

        const timer = setTimeout(() => setTutup(true), 6000);
        return () => clearTimeout(timer);
    }, [pesan]);

    if (!teks || tutup) return null;

    return (
        <div
            role={gagal ? "alert" : "status"}
            className={`fixed bottom-5 right-5 z-[120] flex max-w-sm items-start gap-3 rounded-lg px-4 py-3 text-sm text-white ${
                gagal ? "bg-rose-700" : "bg-slate-900"
            }`}
        >
            <span className="leading-relaxed">{teks}</span>
            <button
                type="button"
                onClick={() => setTutup(true)}
                aria-label="Tutup pesan"
                className="mt-0.5 shrink-0 opacity-70 hover:opacity-100"
            >
                <X size={16} />
            </button>
        </div>
    );
}

export default function AdminLayout({ children }) {
    const {
        auth,
        url,
        notifikasi = [],
        jumlahNotifikasiBelumDibaca = 0,
        pesan,
    } = usePage().props;

    const user = auth?.user;

    const role = String(user?.role || "")
        .toLowerCase()
        .trim();

    const isOwner = ["owner", "pemilik"].includes(role);
    const menu = isOwner ? MENU.owner : MENU.admin;
    const displayName = isOwner ? "Ir. H. Hifzullah" : "Puput";
    // Admin: navy (warna logo). Owner: hijau tua + emas, supaya ruang
    // keputusan owner terasa berbeda tanpa mengubah bentuk kartu.
    const theme = isOwner
        ? {
              "--brand": "#1F4D3A",
              "--brand-dark": "#143528",
              "--brand-darker": "#0D2419",
              "--brand-600": "#2D6A50",
              "--brand-500": "#4F8069",
              "--brand-400": "#7FA492",
              "--brand-300": "#A9C4B6",
              "--brand-200": "#C7DBD0",
              "--brand-100": "#E0ECE5",
              "--brand-50": "#F0F6F2",
          }
        : {
              "--brand": "#17365D",
              "--brand-dark": "#10243A",
              "--brand-darker": "#0B1C30",
              "--brand-600": "#244B78",
              "--brand-500": "#57749A",
              "--brand-400": "#7F98B8",
              "--brand-300": "#A9BDD6",
              "--brand-200": "#C9D6E6",
              "--brand-100": "#E3EBF5",
              "--brand-50": "#EEF4FA",
          };

    const appearance = {
        page: "bg-slate-50",
        sidebar: "bg-[var(--brand-dark)]",
        section: "text-slate-400",
        active: "border-[#C69A4B] bg-white/[0.08] font-semibold text-white",
        inactive: "border-transparent font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white",
    };

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    const currentPath = normalisasiPath(
        typeof window !== "undefined"
            ? window.location.pathname
            : url?.split("?")[0] || "/"
    );

    /* =================================================
       STATUS MENU AKTIF
    ================================================= */

    const activeMenuItem = menu
        .flatMap((group) => group.items || [group])
        .filter(({ href }) =>
            href === "/"
                ? currentPath === "/"
                : currentPath === href || currentPath.startsWith(`${href}/`)
        )
        .sort((a, b) => b.href.length - a.href.length)[0];

    const activeMenuHref = activeMenuItem?.href;

    const isActive = (href) => href === activeMenuHref;

    /* =================================================
       NOTIFIKASI
    ================================================= */

    const daftarNotifikasi = Array.isArray(notifikasi)
        ? notifikasi
        : notifikasi?.daftar || [];

    const belumDibaca =
        Number(jumlahNotifikasiBelumDibaca) || 0;

    const toggleNotifikasi = () => {
        const akanDibuka = !notifOpen;

        setNotifOpen(akanDibuka);

        if (akanDibuka && belumDibaca > 0) {
            router.post(
                "/notifikasi/baca-semua",
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                }
            );
        }
    };

    /* =================================================
       ITEM MENU
    ================================================= */

    const renderMenuItem = ({ label, href, icon: Icon }) => {
        if (!label || !href || !Icon) return null;

        const active = isActive(href);

        return (
            <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-2 rounded-md border-l-[3px] py-1.5 text-[12px] transition-colors ${collapsed ? "justify-center px-2" : "px-2"
                    } ${active
                        ? appearance.active
                        : appearance.inactive
                    }`}
            >
                <Icon
                    size={18}
                    strokeWidth={active ? 2 : 1.8}
                    className="shrink-0"
                />

                {!collapsed && (
                    <span className="min-w-0 flex-1 truncate">
                        {label}
                    </span>
                )}
            </Link>
        );
    };

    /* =================================================
       RENDER
    ================================================= */

    return (
        <div className={`min-h-screen ${appearance.page}`} style={theme}>

            {/* OVERLAY MOBILE */}

            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/50 md:hidden"
                />
            )}

            {/* SIDEBAR */}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col text-white transition-all duration-300 ${appearance.sidebar} ${sidebarOpen
                    ? "translate-x-0"
                    : "-translate-x-full md:translate-x-0"
                    } ${collapsed ? "w-[76px]" : "w-[250px] md:w-[clamp(176px,18vw,250px)]"
                    }`}
            >

                {/* LOGO */}

                <div className={`flex shrink-0 items-center justify-between border-b border-white/[0.08] px-3 ${collapsed ? "h-11" : "h-14"}`}>
                    <Link
                        href="/dashboard"
                        className="group flex min-w-0 items-center gap-2 transition-opacity hover:opacity-85"
                    >
                        <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-transparent transition-transform duration-200 ${collapsed ? "h-7 w-7" : "h-10 w-10"}`}>
                            <img
                                src="/images/logoziu.png"
                                alt="ZIU"
                                className="h-full w-full object-contain"
                            />
                        </div>

                        {!collapsed && (
                            <div className="min-w-0 leading-tight">
                                <p className="text-[11px] font-bold">
                                    ZIU PLANNER
                                </p>
                            </div>
                        )}
                    </Link>

                    <button
                        type="button"
                        aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
                        onClick={() => setCollapsed((value) => !value)}
                        className="hidden rounded p-1 text-slate-300 transition hover:bg-white/10 hover:text-white md:block"
                    >
                        {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
                    </button>

                    <button
                        type="button"
                        aria-label="Tutup sidebar"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 md:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* NAVIGASI */}

                <nav className="flex-1 space-y-3 overflow-y-auto px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {menu.map((group) =>
                        group.items ? (
                            <div key={group.section}>
                                {!collapsed && (
                                    <p className={`mb-1.5 px-2 text-[10px] font-medium uppercase tracking-wide ${appearance.section}`}>
                                        {group.section}
                                    </p>
                                )}

                                <div className="space-y-1">
                                    {group.items.map(renderMenuItem)}
                                </div>
                            </div>
                        ) : (
                            <div key={group.href}>
                                {renderMenuItem(group)}
                            </div>
                        )
                    )}
                </nav>

                <div className="border-t border-white/[0.1] p-2.5">
                    <div className={`flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.07] ${collapsed ? "justify-center" : ""}`}>
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold bg-white/10 text-white`}>
                            {displayName.charAt(0)}
                        </div>
                        {!collapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-semibold text-white">
                                    {displayName}
                                </p>
                                <p className="mt-0.5 text-[9px] text-slate-400">
                                    {isOwner ? "Owner" : "Admin"}
                                </p>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => router.post("/logout")}
                            title="Keluar"
                            aria-label="Keluar"
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-error/15 hover:text-red-300"
                        >
                            <LogOut size={15} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* KONTEN UTAMA */}

            <div
                className={`min-h-screen transition-all duration-300 ${collapsed
                    ? "md:ml-[76px]"
                    : "md:ml-[clamp(176px,18vw,250px)]"
                    }`}
            >

                {/* TOPBAR */}

                <header className="sticky top-0 z-30 flex h-11 items-center justify-between border-b border-slate-200 bg-white px-3 sm:px-5">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <button
                            type="button"
                            aria-label="Buka sidebar"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50 md:hidden"
                        >
                            <Menu size={16} />
                        </button>
                        <div className="min-w-0 leading-tight">
                            <p className="truncate text-sm font-semibold text-slate-800">
                                {activeMenuItem?.label || "Ruang Kerja"}
                            </p>
                        </div>
                    </div>

                    <div className="flex h-full shrink-0 items-center">
                        {/* NOTIFIKASI */}
                        <div className="relative border-r border-slate-200 pr-2 sm:pr-3">
                            <button
                                type="button"
                                aria-label="Notifikasi"
                                onClick={toggleNotifikasi}
                                className="relative flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900"
                            >
                                <Bell size={16} />

                                {belumDibaca > 0 && (
                                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[9px] font-bold leading-none text-white">
                                        {belumDibaca > 99 ? "99+" : belumDibaca}
                                    </span>
                                )}
                            </button>

                            {notifOpen && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Tutup notifikasi"
                                        onClick={() => setNotifOpen(false)}
                                        className="fixed inset-0 z-30 cursor-default"
                                    />

                                    <div className="absolute right-0 top-11 z-40 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">

                                    <div className="border-b border-slate-100 px-4 py-3">
                                        <p className="text-sm font-semibold text-slate-800">
                                            Notifikasi
                                        </p>

                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            {daftarNotifikasi.length} notifikasi
                                        </p>
                                    </div>

                                    <div className="max-h-[340px] overflow-y-auto p-2">
                                        {daftarNotifikasi.length > 0 ? (
                                            daftarNotifikasi
                                                .slice(0, 6)
                                                .map((item, i) => (
                                                    <Link
                                                        key={item.id || i}
                                                        href={
                                                            item.data?.url ||
                                                            "/dashboard"
                                                        }
                                                        onClick={() =>
                                                            setNotifOpen(false)
                                                        }
                                                        className={`flex gap-3 rounded-md p-3 transition-colors hover:bg-slate-50 ${item.dibaca
                                                            ? ""
                                                            : "bg-slate-50"
                                                            }`}
                                                    >
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                                                            <Bell size={15} />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-semibold text-slate-700">
                                                                {item.data?.judul ||
                                                                    "Notifikasi"}
                                                            </p>

                                                            <p className="mt-1 line-clamp-2 text-[11px] text-slate-500">
                                                                {item.data?.pesan ||
                                                                    "-"}
                                                            </p>

                                                            <p className="mt-1 text-[10px] text-slate-400">
                                                                {formatTanggal(
                                                                    item.created_at
                                                                )}
                                                            </p>
                                                        </div>

                                                        {!item.dibaca && (
                                                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--brand)]" />
                                                        )}
                                                    </Link>
                                                ))
                                        ) : (
                                            <p className="px-3 py-8 text-center text-xs text-slate-400">
                                                Belum ada notifikasi
                                            </p>
                                        )}
                                    </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* HALAMAN */}

                <main
                    className="min-h-[calc(100vh-2.75rem)] px-4 py-4 sm:px-5 sm:py-5"
                    style={{ "--banner": "var(--brand)" }}
                >
                    {children}
                </main>
            </div>

            <PesanAksi pesan={pesan} />
        </div>
    );
}