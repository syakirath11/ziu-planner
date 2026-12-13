import { useState } from "react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    Building2,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    Clock3,
    History,
    Layers3,
    Package,
    PackageCheck,
    Plane,
    Plus,
    RotateCcw,
    Send,
    XCircle,
    ClipboardCheck,
} from "lucide-react";

const formatAngka = (value) =>
    new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatTanggal = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
};

function MetricLink({ label, value, href, icon: Icon, tone, hoverBorder }) {
    return (
        <Link
            href={href}
            className={`group rounded-lg border border-slate-200 bg-white p-4 transition hover:shadow-sm ${hoverBorder}`}
        >
            <div className="flex items-center justify-between">
                <span className={`flex h-9 w-9 items-center justify-center rounded-md ${tone}`}>
                    <Icon size={18} />
                </span>
                <ArrowUpRight
                    size={16}
                    className="text-slate-300 transition group-hover:text-slate-600"
                />
            </div>
            <p className="mt-4 text-2xl font-semibold tabular-nums text-slate-900">
                {formatAngka(value)}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">{label}</p>
        </Link>
    );
}

function StatusRow({ label, value, icon: Icon, color, barColor, total }) {
    const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0;

    return (
        <div className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-4 gap-y-2">
            <div className="flex min-w-0 items-center gap-2.5">
                <Icon size={16} className={color} />
                <span className="truncate text-sm text-slate-700">{label}</span>
            </div>
            <span className="text-right text-sm font-semibold tabular-nums text-slate-800">
                {formatAngka(value)}
            </span>
            <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

export default function Dashboard({
    role: roleDashboard,
    stats = {},
    statusAlternatif = [],
    aktivitas = [],
    alternatifMenunggu = [],
    paketPilihan = [],
}) {
    const role = String(roleDashboard || "").toLowerCase().trim();
    const isOwner = ["owner", "pemilik"].includes(role);
    const [actionsOpen, setActionsOpen] = useState(false);
    const theme = isOwner
        ? {
            header: "from-emerald-950 via-teal-900 to-emerald-800",
            eyebrow: "text-amber-200",
            buttonText: "text-emerald-950",
            buttonHover: "hover:bg-amber-50",
            menuHover: "hover:bg-amber-50",
            menuIcon: "text-amber-700",
            link: "text-emerald-800 hover:text-emerald-950",
            accentIcon: "text-amber-300",
            metricHover: "hover:border-emerald-200",
        }
        : {
            header: "from-slate-950 via-blue-950 to-cyan-900",
            eyebrow: "text-cyan-200",
            buttonText: "text-blue-950",
            buttonHover: "hover:bg-cyan-50",
            menuHover: "hover:bg-sky-50",
            menuIcon: "text-sky-700",
            link: "text-blue-800 hover:text-blue-950",
            accentIcon: "text-cyan-300",
            metricHover: "hover:border-blue-200",
        };
    const statusList = Array.isArray(statusAlternatif) ? statusAlternatif : [];
    const activities = Array.isArray(aktivitas) ? aktivitas : [];
    const pendingItems = Array.isArray(alternatifMenunggu)
        ? alternatifMenunggu
        : [];
    const featuredPackages = Array.isArray(paketPilihan) ? paketPilihan : [];

    const jumlahStatus = (...statuses) =>
        statusList.reduce((total, item) => {
            const status = String(item.status || "").toLowerCase().trim();
            return statuses.includes(status)
                ? total + Number(item.jumlah || 0)
                : total;
        }, 0);

    const ambilJumlahStatus = (stat, ...statuses) =>
        statusList.length ? jumlahStatus(...statuses) : Number(stats[stat] || 0);

    const menunggu = ambilJumlahStatus("menunggu", "diajukan");
    const disetujui = ambilJumlahStatus("disetujui", "disetujui");
    const revisi = ambilJumlahStatus("revisi", "revisi", "perlu_revisi");
    const ditolak = ambilJumlahStatus("ditolak", "ditolak");
    const tanggalHariIni = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());

    const quickActions = isOwner
        ? [
            {
                label: "Evaluasi paket",
                href: "/persetujuan-alternatif",
                icon: ClipboardCheck,
            },
            {
                label: "Riwayat keputusan",
                href: "/riwayat-persetujuan",
                icon: History,
            },
            {
                label: "Katalog paket umroh",
                href: "/katalog-paket",
                icon: PackageCheck,
            },
        ]
        : [
            {
                label: "Tambah penawaran penerbangan",
                href: "/penawaran-penerbangan/tambah",
                icon: Plane,
            },
            {
                label: "Tambah penawaran hotel",
                href: "/penawaran-hotel/tambah",
                icon: Building2,
            },
            {
                label: "Buat perencanaan",
                href: "/paket/tambah",
                icon: Package,
            },
        ];

    const ownerMetrics = [
        {
            label: "Menunggu keputusan",
            value: menunggu,
            href: "/persetujuan-alternatif",
            icon: Clock3,
            tone: "bg-amber-50 text-amber-700",
        },
        {
            label: "Disetujui",
            value: disetujui,
            href: "/riwayat-persetujuan",
            icon: CheckCircle2,
            tone: "bg-emerald-50 text-emerald-700",
        },
        {
            label: "Perlu revisi",
            value: revisi,
            href: "/riwayat-persetujuan",
            icon: RotateCcw,
            tone: "bg-orange-50 text-orange-700",
        },
        {
            label: "Ditolak",
            value: ditolak,
            href: "/riwayat-persetujuan",
            icon: XCircle,
            tone: "bg-rose-50 text-rose-700",
        },
    ];

    const adminMetrics = [
        {
            label: "Penawaran penerbangan",
            value: stats.penerbangan ?? stats.total_penerbangan,
            href: "/penawaran-penerbangan",
            icon: Plane,
            tone: "bg-sky-50 text-sky-700",
        },
        {
            label: "Penawaran hotel",
            value: stats.hotel ?? stats.total_hotel,
            href: "/penawaran-hotel",
            icon: Building2,
            tone: "bg-teal-50 text-teal-700",
        },
        {
            label: "Perencanaan paket",
            value: stats.perencanaan ?? stats.total_perencanaan,
            href: "/paket",
            icon: Package,
            tone: "bg-indigo-50 text-indigo-700",
        },
        {
            label: "Alternatif paket",
            value: stats.alternatif ?? stats.total_alternatif,
            href: "/paket",
            icon: Layers3,
            tone: "bg-emerald-50 text-emerald-700",
        },
    ];

    const statusRows = [
        { label: "Draft", value: jumlahStatus("draft"), icon: Package, color: "text-slate-500", barColor: "bg-slate-400" },
        { label: "Diajukan", value: jumlahStatus("diajukan"), icon: Send, color: "text-amber-600", barColor: "bg-amber-500" },
        { label: "Disetujui", value: disetujui, icon: CheckCircle2, color: "text-emerald-600", barColor: "bg-emerald-500" },
        { label: "Perlu revisi", value: revisi, icon: RotateCcw, color: "text-orange-600", barColor: "bg-orange-500" },
        { label: "Ditolak", value: ditolak, icon: XCircle, color: "text-rose-600", barColor: "bg-rose-500" },
    ];
    const totalStatus = statusRows.reduce((total, item) => total + item.value, 0);

    return (
        <AdminLayout>
            <Head title={isOwner ? "Dashboard Owner" : "Dashboard Admin"} />

            <div className="mx-auto max-w-7xl space-y-6">
                <header className={`relative overflow-visible rounded-lg bg-gradient-to-r ${theme.header} px-5 py-5 text-white shadow-sm sm:px-6`}>
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className={`text-xs font-semibold uppercase ${theme.eyebrow}`}>
                                {isOwner ? "Area keputusan" : "Area operasional"}
                            </p>
                            <h1 className="mt-1 text-2xl font-semibold">Dashboard</h1>
                            <p className="mt-1 text-sm text-white/75">
                                {isOwner
                                    ? "Prioritaskan pengajuan paket yang menunggu evaluasi."
                                    : "Pantau data utama dan progres penyusunan paket."}
                            </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <div className="inline-flex items-center gap-2 text-xs text-white/80 sm:text-sm">
                                <CalendarDays size={16} className="shrink-0" />
                                <span>{tanggalHariIni}</span>
                            </div>

                            <div
                                className="relative"
                                onKeyDown={(event) => {
                                    if (event.key === "Escape") setActionsOpen(false);
                                }}
                            >
                                <button
                                    type="button"
                                    aria-expanded={actionsOpen}
                                    aria-haspopup="menu"
                                    onClick={() => setActionsOpen((open) => !open)}
                                    className={`inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold shadow-sm transition ${theme.buttonText} ${theme.buttonHover}`}
                                >
                                    <Plus size={16} />
                                    Aksi Cepat
                                    <ChevronDown
                                        size={15}
                                        className={`transition-transform ${actionsOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {actionsOpen && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Tutup menu aksi cepat"
                                            onClick={() => setActionsOpen(false)}
                                            className="fixed inset-0 z-30 cursor-default"
                                        />
                                        <div
                                            role="menu"
                                            className="absolute right-0 top-full z-40 mt-2 w-72 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-slate-800 shadow-xl"
                                        >
                                            {quickActions.map(({ label, href, icon: Icon }) => (
                                                <Link
                                                    key={href}
                                                    href={href}
                                                    role="menuitem"
                                                    onClick={() => setActionsOpen(false)}
                                                    className={`flex items-center gap-3 px-4 py-3 text-sm transition ${theme.menuHover}`}
                                                >
                                                    <Icon size={17} className={theme.menuIcon} />
                                                    <span>{label}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <section
                    aria-label={isOwner ? "Ringkasan keputusan" : "Ringkasan data"}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
                >
                    {(isOwner ? ownerMetrics : adminMetrics).map((metric) => (
                        <MetricLink
                            key={metric.label}
                            {...metric}
                            hoverBorder={theme.metricHover}
                        />
                    ))}
                </section>

                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Paket Pilihan
                            </h2>
                            <p className="mt-0.5 text-sm text-slate-500">
                                Pilihan paket yang tersedia di katalog.
                            </p>
                        </div>
                        <Link
                            href="/katalog-paket"
                            className={`inline-flex items-center gap-1 self-start text-sm font-medium sm:self-auto ${theme.link}`}
                        >
                            Lihat semua paket <ArrowRight size={15} />
                        </Link>
                    </div>

                    {featuredPackages.length ? (
                        <div className="divide-y divide-slate-100">
                            {featuredPackages.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3 px-4 py-3.5 md:px-5"
                                >
                                    <PackageCheck
                                        size={18}
                                        className="shrink-0 text-emerald-600"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-800">
                                            {item.nama_alternatif || "Paket umroh"}
                                        </p>
                                        <p className="mt-0.5 truncate text-sm text-slate-500">
                                            {item.perencanaan?.nama_perencanaan || "Perencanaan paket"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center">
                            <p className="text-sm font-medium text-slate-600">
                                Belum ada paket untuk ditampilkan.
                            </p>
                        </div>
                    )}
                </section>

                {isOwner ? (
                    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Antrean evaluasi
                                </h2>
                            </div>
                            <Link
                                href="/persetujuan-alternatif"
                                className={`inline-flex items-center gap-1 self-start text-sm font-medium sm:self-auto ${theme.link}`}
                            >
                                Semua pengajuan <ArrowRight size={15} />
                            </Link>
                        </div>

                        {pendingItems.length ? (
                            <div className="divide-y divide-slate-100">
                                {pendingItems.slice(0, 6).map((item, index) => {
                                    const planningId =
                                        item.id_perencanaan || item.perencanaan?.id;
                                    const href = planningId
                                        ? `/persetujuan-alternatif/${planningId}`
                                        : "/persetujuan-alternatif";

                                    return (
                                        <div
                                            key={item.id || index}
                                            className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:px-5"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-800">
                                                    {item.nama_alternatif || "Alternatif paket"}
                                                </p>
                                                <p className="mt-0.5 truncate text-sm text-slate-500">
                                                    {item.perencanaan?.nama_perencanaan || "Perencanaan paket"}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                                    <CalendarDays size={14} />
                                                    {formatTanggal(item.diajukan_at || item.created_at)}
                                                </span>
                                                <Link
                                                    href={href}
                                                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                                >
                                                    Tinjau <ArrowRight size={14} />
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center px-4 py-12 text-center">
                                <CheckCircle2 size={26} className="text-emerald-600" />
                                <p className="mt-3 text-sm font-semibold text-slate-700">
                                    Tidak ada pengajuan menunggu
                                </p>
                                <p className="mt-1 text-sm text-slate-500">
                                    Antrean evaluasi sudah kosong.
                                </p>
                            </div>
                        )}
                    </section>
                ) : (
                    <div className="grid gap-5 lg:grid-cols-2">
                        <section className="rounded-lg border border-slate-200 bg-white p-4 md:p-5">
                            <div className="mb-5 flex items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">
                                        Status alternatif
                                    </h2>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Distribusi progres seluruh alternatif.
                                    </p>
                                </div>
                                <Link
                                    href="/paket"
                                    title="Buka perencanaan paket"
                                    aria-label="Buka perencanaan paket"
                                    className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                                >
                                    <ArrowUpRight size={17} />
                                </Link>
                            </div>
                            <div className="space-y-4">
                                {statusRows.map((item) => (
                                    <StatusRow key={item.label} {...item} total={totalStatus} />
                                ))}
                            </div>
                        </section>

                        <section className="rounded-lg border border-slate-200 bg-white p-4 md:p-5">
                            <div className="mb-4 flex items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900">
                                        Aktivitas terbaru
                                    </h2>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Data yang baru ditambahkan.
                                    </p>
                                </div>
                                <Activity size={18} className={`mt-1 ${theme.accentIcon}`} />
                            </div>

                            {activities.length ? (
                                <div className="divide-y divide-slate-100">
                                    {activities.slice(0, 6).map((item, index) => (
                                        <div
                                            key={`${item.id || index}-${item.tanggal || "aktivitas"}`}
                                            className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                                        >
                                            <p className="min-w-0 text-sm font-medium text-slate-700">
                                                {item.judul || "Pembaruan data"}
                                            </p>
                                            <time className="shrink-0 text-xs text-slate-500">
                                                {formatTanggal(item.tanggal || item.created_at)}
                                            </time>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center px-4 py-12 text-center">
                                    <Activity size={24} className="text-slate-300" />
                                    <p className="mt-3 text-sm font-medium text-slate-600">
                                        Belum ada aktivitas terbaru
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}