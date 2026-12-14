import { useState } from "react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link } from "@inertiajs/react";
import {
    Activity,
    ArrowRight,
    BookOpen,
    Building2,
    CheckCircle2,
    ChevronDown,
    ClipboardCheck,
    Hourglass,
    History,
    Package,
    PackageCheck,
    Plane,
    Zap,
} from "lucide-react";

const formatAngka = (value) =>
    new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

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

function StatusRow({ label, value, total, dot, bar }) {
    const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0;

    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-2 text-slate-700">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
                    {label}
                </span>
                <span className="shrink-0 tabular-nums text-slate-600">
                    {formatAngka(value)} ({Math.round(percentage)}%)
                </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                    className={`h-full rounded-full ${bar}`}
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
    alternatifTindakLanjut = [],
    paketPilihan = [],
}) {
    const role = String(roleDashboard || "").toLowerCase().trim();
    const isOwner = ["owner", "pemilik"].includes(role);
    const [actionsOpen, setActionsOpen] = useState(false);
    const statusList = Array.isArray(statusAlternatif) ? statusAlternatif : [];
    const activities = Array.isArray(aktivitas) ? aktivitas : [];
    const pendingItems = Array.isArray(alternatifMenunggu)
        ? alternatifMenunggu
        : [];
    const followUpItems = Array.isArray(alternatifTindakLanjut)
        ? alternatifTindakLanjut
        : [];
    const featuredPackages = Array.isArray(paketPilihan) ? paketPilihan : [];
    const userName = isOwner ? "Ir. H. Hifzullah" : "Puput";
    const actionColor = isOwner ? "bg-primary hover:bg-success" : "bg-admin-primary hover:bg-admin-dark";
    const linkColor = isOwner ? "text-primary hover:text-success" : "text-admin-primary hover:text-admin-dark";

    const jumlahStatus = (...statuses) =>
        statusList.reduce((total, item) => {
            const status = String(item.status || "").toLowerCase().trim();
            return statuses.includes(status)
                ? total + Number(item.jumlah || 0)
                : total;
        }, 0);

    const statusRows = [
        { label: "Draft", value: jumlahStatus("draft"), dot: "bg-outline", bar: "bg-outline" },
        { label: "Diajukan", value: jumlahStatus("diajukan"), dot: "bg-warning", bar: "bg-warning" },
        { label: "Disetujui", value: jumlahStatus("disetujui"), dot: "bg-success", bar: "bg-success" },
        { label: "Ditolak", value: jumlahStatus("ditolak"), dot: "bg-error", bar: "bg-error" },
    ];
    const totalStatus = statusList.reduce((total, item) => total + Number(item.jumlah || 0), 0);
    const jumlahMenunggu = Number(stats.menunggu ?? jumlahStatus("diajukan"));
    const jumlahDraft = Number(stats.draft ?? jumlahStatus("draft"));
    const jumlahTindakLanjut =
        Number(stats.revisi || 0) + Number(stats.ditolak || 0);

    const adminMetrics = [
        {
            label: "Penawaran Aktif",
            value: Number(stats.penerbangan || 0) + Number(stats.hotel || 0),
            note: `${formatAngka(stats.penerbangan)} Penerbangan • ${formatAngka(stats.hotel)} Hotel`,
            icon: Plane,
            tone: "text-admin-primary",
            iconBg: "bg-admin",
        },
        {
            label: "Dalam Penyusunan",
            value: stats.perencanaan,
            note: `${formatAngka(jumlahDraft)} Alternatif masih Draft`,
            icon: Package,
            tone: "text-admin-primary",
            iconBg: "bg-admin",
        },
        {
            label: "Menunggu Owner",
            value: jumlahMenunggu,
            note: "Alternatif sedang dievaluasi",
            icon: Hourglass,
            tone: "text-warning",
            iconBg: "bg-accent-container",
        },
        {
            label: "Tayang di Katalog",
            value: stats.disetujui,
            note: "Alternatif Disetujui",
            icon: BookOpen,
            tone: "text-success",
            iconBg: "bg-primary-container",
        },
    ];

    const quickActions = isOwner
        ? [
            { label: "Evaluasi paket", href: "/persetujuan-alternatif", icon: ClipboardCheck },
            { label: "Riwayat keputusan", href: "/riwayat-persetujuan", icon: History },
            { label: "Katalog paket umroh", href: "/katalog-paket", icon: PackageCheck },
        ]
        : [
            { label: "Penawaran penerbangan", href: "/penawaran-penerbangan/tambah", icon: Plane },
            { label: "Penawaran hotel", href: "/penawaran-hotel/tambah", icon: Building2 },
            { label: "Buat perencanaan paket", href: "/paket/tambah", icon: Package },
        ];

    return (
        <AdminLayout>
            <Head title={isOwner ? "Dashboard Owner" : "Dashboard Admin"} />

            <div className="mx-auto max-w-7xl space-y-3 pb-8">
                <header className="rounded-xl bg-[var(--banner,#10243A)] p-4 text-white shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
                                Dashboard
                            </p>
                            <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                Assalamu&apos;alaikum, {userName}
                            </h1>
                            <p className="mt-1 text-xs text-white/75 sm:text-sm">
                                {isOwner
                                    ? "Pantau pengajuan alternatif paket umrah yang menunggu persetujuan Anda."
                                    : "Ringkasan perencanaan paket umrah, antrean evaluasi, dan pembaruan penawaran terbaru."}
                            </p>
                        </div>

                        <div
                            className="relative shrink-0 self-start sm:self-auto"
                            onKeyDown={(event) => {
                                if (event.key === "Escape") setActionsOpen(false);
                            }}
                        >
                            <button
                                type="button"
                                aria-expanded={actionsOpen}
                                aria-haspopup="menu"
                                onClick={() => setActionsOpen((open) => !open)}
                                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-admin-dark shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D8AF32] hover:shadow-lg active:translate-y-0 active:scale-[0.98]"
                            >
                                <Zap size={16} fill="currentColor" />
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
                                        className="absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-slate-800 shadow-xl"
                                    >
                                        {quickActions.map(({ label, href, icon: Icon }) => (
                                            <Link
                                                key={href}
                                                href={href}
                                                role="menuitem"
                                                onClick={() => setActionsOpen(false)}
                                                className="flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-slate-50"
                                            >
                                                <Icon size={16} className={linkColor.split(" ")[0]} />
                                                {label}
                                            </Link>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {!isOwner && (
                    <section
                        aria-label="Ringkasan operasional"
                        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
                    >
                        {adminMetrics.map(({ label, value, note, icon: Icon, tone, iconBg }) => (
                            <article
                                key={label}
                                className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-medium text-slate-700 sm:text-xs">
                                        {label}
                                    </p>
                                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                                        <Icon size={20} className={tone} />
                                    </span>
                                </div>
                                <p className="mt-1 text-xl font-semibold leading-none text-slate-900 transition-transform group-hover:translate-x-0.5">
                                    {formatAngka(value)}
                                </p>
                                <p className="mt-1.5 truncate text-[10px] text-slate-500 sm:text-[11px]">
                                    {note}
                                </p>
                            </article>
                        ))}
                    </section>
                )}

                <div className="grid gap-4 md:grid-cols-[0.85fr_1.35fr]">
                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-slate-900">
                                Status Alternatif
                            </h2>
                            <span className="text-xs text-slate-600">
                                Total: {formatAngka(totalStatus)} Alternatif
                            </span>
                        </div>
                        <div className="space-y-3">
                            {statusRows.map((item) => (
                                <StatusRow key={item.label} {...item} total={totalStatus} />
                            ))}
                        </div>
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-semibold text-slate-900">
                                    {isOwner
                                        ? "Antrean Evaluasi"
                                        : "Perlu Revisi & Tindak Lanjut"}
                                </h2>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${isOwner ? "bg-accent-container text-warning" : "bg-error-container text-error"}`}>
                                    {isOwner
                                        ? `${formatAngka(jumlahMenunggu)} Menunggu`
                                        : `${formatAngka(jumlahTindakLanjut)} Perlu Aksi`}
                                </span>
                            </div>
                            <Link
                                href={isOwner ? "/persetujuan-alternatif" : "/paket"}
                                className={`text-xs font-medium ${linkColor}`}
                            >
                                {isOwner ? "Semua pengajuan" : "Buka Perencanaan"}
                            </Link>
                        </div>

                        {isOwner ? (
                            pendingItems.length ? (
                                <div className="divide-y divide-slate-100">
                                    {pendingItems.slice(0, 4).map((item, index) => {
                                        const planning = item.perencanaan || {};
                                        const href = planning.id
                                            ? `/persetujuan-alternatif/${planning.id}`
                                            : "/persetujuan-alternatif";
                                        const details = [
                                            planning.penerbangan?.nama_maskapai,
                                            Number(item.harga_jual_quad) > 0
                                                ? `Quad ${formatRupiah(item.harga_jual_quad)}`
                                                : null,
                                        ].filter(Boolean);

                                        return (
                                            <div
                                                key={item.id || index}
                                                className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-slate-50/80"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {item.nama_alternatif || "Alternatif paket"}
                                                        {planning.nama_perencanaan
                                                            ? ` — ${planning.nama_perencanaan}`
                                                            : ""}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-xs text-slate-500">
                                                        {details.join(" • ") || formatTanggal(item.diajukan_at || item.created_at)}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={href}
                                                    className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold text-white transition ${actionColor}`}
                                                >
                                                    Tinjau
                                                </Link>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex min-h-32 flex-col items-center justify-center text-center">
                                    <CheckCircle2 size={24} className="text-success" />
                                    <p className="mt-2 text-sm font-medium text-slate-700">
                                        Belum ada pengajuan menunggu
                                    </p>
                                </div>
                            )
                        ) : (
                            followUpItems.length ? (
                                <div className="divide-y divide-slate-100">
                                    {followUpItems.slice(0, 3).map((item) => {
                                        const needsRevision = item.status_persetujuan === "perlu_revisi";
                                        const href = item.id_perencanaan
                                            ? `/paket/${item.id_perencanaan}/alternatif/${item.id}/edit`
                                            : "/paket";

                                        return (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-slate-50/80"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                                                        {item.perencanaan?.nama_perencanaan || item.nama_alternatif}
                                                        {" — "}
                                                        {item.nama_alternatif}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-[10px] text-slate-500 sm:text-xs">
                                                        {item.catatan_revisi
                                                            ? `Catatan Owner: ${item.catatan_revisi}`
                                                            : needsRevision
                                                                ? "Mohon sesuaikan paket sesuai catatan Owner."
                                                                : "Periksa kembali paket sebelum diajukan."}
                                                    </p>
                                                </div>
                                                <span className={`hidden shrink-0 rounded-full px-2 py-1 text-[9px] font-medium sm:inline-flex ${needsRevision ? "bg-accent-container text-warning" : "bg-error-container text-error"}`}>
                                                    {needsRevision ? "Perlu Revisi" : "Ditolak"}
                                                </span>
                                                <Link
                                                    href={href}
                                                    className="shrink-0 rounded-md border border-admin-primary px-2.5 py-1.5 text-[10px] font-semibold text-admin-primary transition hover:bg-admin-primary hover:text-white sm:text-xs"
                                                >
                                                    Perbaiki
                                                </Link>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex min-h-32 flex-col items-center justify-center text-center">
                                    <CheckCircle2 size={24} className="text-success" />
                                    <p className="mt-2 text-sm font-medium text-slate-700">
                                        Tidak ada tindak lanjut yang tertunda
                                    </p>
                                </div>
                            )
                        )}
                    </section>
                </div>

                <div className="grid items-start gap-4 md:grid-cols-[1.7fr_0.85fr]">
                    <section>
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="text-base font-semibold text-slate-900">
                                {isOwner
                                    ? "Paket Pilihan (Katalog Aktif)"
                                    : "Paket Pilihan (Disetujui Owner)"}
                            </h2>
                            <Link
                                href="/katalog-paket"
                                className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium ${linkColor}`}
                            >
                                Lihat Katalog <ArrowRight size={14} />
                            </Link>
                        </div>

                        {featuredPackages.length ? (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {featuredPackages.slice(0, 2).map((item) => {
                                    const planning = item.perencanaan || {};
                                    const price = Number(item.harga_jual_quad) || 0;
                                    const hotelDetails = item.detail_hotel || item.detailHotel || [];

                                    return (
                                        <article
                                            key={item.id}
                                            className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isOwner ? "hover:border-primary/30" : "hover:border-admin-primary/30"}`}
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="rounded-full bg-primary-container px-2.5 py-1 text-[10px] font-semibold text-success">
                                                    Disetujui
                                                </span>
                                            </div>
                                            <h3 className="mt-2 text-sm font-semibold leading-5 text-slate-900">
                                                {item.nama_alternatif || "Paket umrah"}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatTanggal(planning.tanggal_keberangkatan)}
                                                {planning.penerbangan?.nama_maskapai
                                                    ? ` • ${planning.penerbangan.nama_maskapai}`
                                                    : ""}
                                            </p>
                                            {hotelDetails.slice(0, 2).map((hotel) => (
                                                <p
                                                    key={hotel.id}
                                                    className="mt-1 truncate text-[11px] text-slate-600"
                                                >
                                                    {hotel.jenis_lokasi}: {hotel.nama_hotel}
                                                    {hotel.jumlah_malam
                                                        ? ` (${hotel.jumlah_malam} Malam)`
                                                        : ""}
                                                </p>
                                            ))}
                                            {price > 0 && (
                                                <p className="mt-3 text-sm font-semibold text-primary">
                                                    Mulai {formatRupiah(price)} / jamaah
                                                </p>
                                            )}
                                            <Link
                                                href="/katalog-paket"
                                                className={`mt-3 flex items-center justify-end gap-1 border-t border-slate-100 pt-2.5 text-xs font-medium ${linkColor}`}
                                            >
                                                Buka di Katalog <ArrowRight size={13} />
                                            </Link>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center shadow-sm">
                                <PackageCheck size={24} className="mx-auto text-slate-300" />
                                <p className="mt-2 text-sm font-medium text-slate-600">
                                    Belum ada paket yang disetujui.
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <h2 className="text-base font-semibold text-slate-900">
                                Aktivitas Terbaru
                            </h2>
                            <Activity size={16} className={isOwner ? "text-accent" : "text-admin-primary"} />
                        </div>

                        {activities.length ? (
                            <div className="relative space-y-0 before:absolute before:bottom-2 before:left-[4px] before:top-2 before:w-px before:bg-slate-200">
                                {activities.slice(0, 5).map((item, index) => (
                                    <div
                                        key={`${item.id || index}-${item.tanggal || "aktivitas"}`}
                                        className="relative pl-5 py-2 first:pt-1 last:pb-1"
                                    >
                                        <span className={`absolute left-0 top-3 h-2 w-2 rounded-full border border-white ${index === 0 ? "bg-accent" : "bg-outline"}`} />
                                        <p className="text-xs leading-5 text-slate-700">
                                            {item.pengguna ? `${item.pengguna} ` : ""}
                                            <span className="font-semibold">{item.judul || "Pembaruan data"}</span>
                                        </p>
                                        {item.detail && (
                                            <p className="text-[11px] text-slate-600">{item.detail}</p>
                                        )}
                                        <time className="mt-0.5 block text-[10px] text-slate-500">
                                            {formatTanggal(item.tanggal || item.created_at)}
                                        </time>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex min-h-28 flex-col items-center justify-center text-center">
                                <Activity size={23} className="text-slate-300" />
                                <p className="mt-2 text-sm text-slate-600">
                                    Belum ada aktivitas terbaru.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AdminLayout>
    );
}
