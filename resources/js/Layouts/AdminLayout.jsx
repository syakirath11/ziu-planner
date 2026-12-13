import React, { useState } from "react";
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

export default function AdminLayout({ children }) {
    const {
        auth,
        url,
        notifikasi = [],
        jumlahNotifikasiBelumDibaca = 0,
    } = usePage().props;

    const user = auth?.user;

    const role = String(user?.role || "")
        .toLowerCase()
        .trim();

    const isOwner = ["owner", "pemilik"].includes(role);
    const menu = isOwner ? MENU.owner : MENU.admin;
    const appearance = isOwner
        ? {
            page: "bg-[#F3F8F6]",
            sidebar: "bg-[#123B39]",
            section: "text-emerald-200/55",
            active: "border-amber-300 bg-amber-300/10 font-semibold text-white",
            inactive: "border-transparent font-medium text-emerald-100/65 hover:bg-white/[0.06] hover:text-white",
            hover: "hover:bg-white/[0.08]",
            avatar: "bg-emerald-800 text-emerald-50",
            topbar: "border-b-2 border-b-emerald-600",
            marker: "bg-amber-400",
            notification: "text-emerald-800 hover:bg-emerald-50",
        }
        : {
            page: "bg-[#F4F7FB]",
            sidebar: "bg-[#172338]",
            section: "text-slate-500",
            active: "border-sky-300 bg-sky-300/10 font-semibold text-white",
            inactive: "border-transparent font-medium text-slate-400 hover:bg-white/[0.05] hover:text-slate-100",
            hover: "hover:bg-white/[0.06]",
            avatar: "bg-blue-900 text-sky-50",
            topbar: "border-b-2 border-b-sky-600",
            marker: "bg-sky-400",
            notification: "text-slate-500 hover:bg-sky-50 hover:text-slate-800",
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
                className={`flex items-center gap-3 rounded-md border-l-[3px] py-2.5 text-[13px] transition-colors ${collapsed ? "justify-center px-2" : "px-3"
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
        <div className={`min-h-screen ${appearance.page}`}>

            {/* OVERLAY MOBILE */}

            {sidebarOpen && (
                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
                />
            )}

            {/* SIDEBAR */}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex flex-col text-white transition-all duration-300 ${appearance.sidebar} ${sidebarOpen
                    ? "translate-x-0"
                    : "-translate-x-full lg:translate-x-0"
                    } ${collapsed ? "w-[76px]" : "w-[250px]"
                    }`}
            >

                {/* LOGO */}

                <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.08] px-5">
                    <Link
                        href="/dashboard"
                        className="flex min-w-0 items-center gap-3"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1.5">
                            <img
                                src="/images/logoziu.png"
                                alt="ZIU"
                                className="h-full w-full object-contain"
                            />
                        </div>

                        {!collapsed && (
                            <div>
                                <p className="text-sm font-bold tracking-wide">
                                    ZIU PLANNER
                                </p>

                            </div>
                        )}
                    </Link>

                    <button
                        type="button"
                        aria-label="Tutup sidebar"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* NAVIGASI */}

                <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {menu.map((group) =>
                        group.items ? (
                            <div key={group.section}>
                                {!collapsed && (
                                    <p className={`mb-2 px-3 text-[10px] font-semibold tracking-wider ${appearance.section}`}>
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

                {/* CIUTKAN MENU */}

                <div className="hidden border-t border-white/[0.08] p-3 lg:block">
                    <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        className={`flex w-full items-center justify-center gap-2 rounded-md py-2 text-xs text-slate-400 transition-colors ${appearance.hover} hover:text-white`}
                    >
                        {collapsed ? (
                            <ChevronRight size={17} />
                        ) : (
                            <>
                                <ChevronLeft size={17} />
                                <span>Ciutkan menu</span>
                            </>
                        )}
                    </button>
                </div>

                {/* PROFIL */}

                <div className="border-t border-white/[0.08] p-3">
                    <div
                        className={`flex items-center gap-3 rounded-md p-2 ${collapsed ? "justify-center" : ""
                            }`}
                    >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${appearance.avatar}`}>
                            {user?.username?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        {!collapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-white">
                                    {user?.username || "Pengguna"}
                                </p>

                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    {isOwner ? "Owner" : "Administrator"}
                                </p>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => router.post("/logout")}
                            title="Keluar"
                            aria-label="Keluar"
                            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* KONTEN UTAMA */}

            <div
                className={`min-h-screen transition-all duration-300 ${collapsed
                    ? "lg:ml-[76px]"
                    : "lg:ml-[250px]"
                    }`}
            >

                {/* TOPBAR */}

                <header className={`sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-4 md:px-7 ${appearance.topbar}`}>

                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <button
                            type="button"
                            aria-label="Buka sidebar"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-md border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
                        >
                            <Menu size={19} />
                        </button>
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className={`h-2 w-2 rounded-full ${appearance.marker}`} />
                            <span className="truncate text-sm font-semibold text-slate-700">
                                {activeMenuItem?.label || "Ruang Kerja"}
                            </span>
                        </div>
                    </div>

                    {/* NOTIFIKASI */}

                    <div className="relative">
                        <button
                            type="button"
                            aria-label="Notifikasi"
                            onClick={toggleNotifikasi}
                            className={`relative flex h-9 w-9 items-center justify-center rounded-md transition-colors ${appearance.notification}`}
                        >
                            <Bell size={19} />

                            {belumDibaca > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[9px] font-bold leading-none text-white">
                                    {belumDibaca > 99
                                        ? "99+"
                                        : belumDibaca}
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

                                <div className="absolute right-0 top-12 z-40 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">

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
                                                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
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
                </header>

                {/* HALAMAN */}

                <main
                    className="min-h-[calc(100vh-72px)] px-5 py-6 sm:px-7 lg:px-8"
                    style={{ "--banner": isOwner ? "#123B39" : "#10243A" }}
                >
                    {children}
                </main>
            </div>
        </div>
    );
}