import React, { useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Plus,
    Package,
    Hotel,
    Wallet,
    FileText,
    Pencil,
    ChevronDown,
    ChevronUp,
    CheckCircle2,
    Clock,
    AlertCircle,
    X,
    Send,
    Calculator,
} from "lucide-react";

/* =====================================================
   HELPER
===================================================== */

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatAngka = (value) =>
    new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const tanggal = (value) => {
    if (!value) return "-";

    const [y, m, d] = String(value).substring(0, 10).split("-");

    return new Date(
        Number(y),
        Number(m) - 1,
        Number(d)
    ).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const nilai = (value) =>
    value === null || value === undefined || value === ""
        ? "-"
        : value;

const tampilkanHarga = (nominal, mataUang) =>
    `${formatAngka(nominal)} ${mataUang || "IDR"}`;

/* =====================================================
   STYLE
===================================================== */

const btn =
    "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const button = {
    primary: `${btn} bg-[#10243A] text-white hover:bg-[#1b3856]`,
    secondary: `${btn} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`,
    blue: `${btn} bg-blue-600 text-white hover:bg-blue-700`,
    green: `${btn} bg-emerald-600 text-white hover:bg-emerald-700`,
    red: `${btn} bg-rose-600 text-white hover:bg-rose-700`,
};

const STATUS = {
    draft: {
        label: "Draft",
        color: "bg-slate-100 text-slate-600",
        icon: FileText,
        card: "border-l-4 border-l-transparent",
        number: "bg-[#10243A] text-white",
    },
    diajukan: {
        label: "Menunggu Persetujuan",
        color: "bg-blue-100 text-blue-700",
        icon: Clock,
        card: "border-l-4 border-l-blue-500 bg-blue-50/40",
        number: "bg-blue-600 text-white",
    },
    disetujui: {
        label: "Disetujui",
        color: "bg-emerald-100 text-emerald-700",
        icon: CheckCircle2,
        card: "border-l-4 border-l-emerald-500 bg-emerald-50/40",
        number: "bg-emerald-600 text-white",
    },
    ditolak: {
        label: "Perlu Revisi",
        color: "bg-rose-100 text-rose-700",
        icon: AlertCircle,
        card: "border-l-4 border-l-rose-500 bg-rose-50/40",
        number: "bg-rose-600 text-white",
    },
    perlu_revisi: {
        label: "Perlu Revisi",
        color: "bg-orange-100 text-orange-700",
        icon: AlertCircle,
        card: "border-l-4 border-l-orange-500 bg-orange-50/40",
        number: "bg-orange-600 text-white",
    },
};

const TIPE_KAMAR = [
    { key: "quad", label: "Quad" },
    { key: "triple", label: "Triple" },
    { key: "double", label: "Double" },
];

/* =====================================================
   KOMPONEN KECIL
===================================================== */

function Panel({ children, className = "" }) {
    return (
        <section
            className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}
        >
            {children}
        </section>
    );
}

function SectionTitle({ title, icon: Icon }) {
    return (
        <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#10243A]">
            {Icon && <Icon size={14} />}
            {title}
        </h4>
    );
}

function StatusBadge({ status }) {
    const { label, color, icon: Icon } =
        STATUS[status] || STATUS.draft;

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-bold ${color}`}
        >
            <Icon size={11} />
            {label}
        </span>
    );
}

function HargaRingkas({ item }) {
    return (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs" style={{ minWidth: 420 }}>
                <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        <th className="px-3 py-2 text-left font-semibold">
                            Per jamaah
                        </th>
                        {TIPE_KAMAR.map(({ key, label }) => (
                            <th
                                key={key}
                                className="px-3 py-2 text-right font-semibold"
                            >
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    <tr className="border-t border-slate-100">
                        <td className="px-3 py-2 text-slate-500">
                            Total biaya
                        </td>
                        {TIPE_KAMAR.map(({ key }) => (
                            <td
                                key={key}
                                className="px-3 py-2 text-right font-semibold text-slate-700"
                            >
                                {formatRupiah(item[`total_biaya_${key}`])}
                            </td>
                        ))}
                    </tr>

                    <tr className="border-t border-slate-100">
                        <td className="px-3 py-2 font-semibold text-[#10243A]">
                            Harga jual
                        </td>
                        {TIPE_KAMAR.map(({ key }) => (
                            <td
                                key={key}
                                className="px-3 py-2 text-right font-bold text-[#10243A]"
                            >
                                {formatRupiah(item[`harga_jual_${key}`])}
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

function DataTable({
    columns,
    rows,
    minWidth = 400,
    emptyText = "Belum ada data.",
}) {
    if (!rows?.length) {
        return (
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                {emptyText}
            </p>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-xs" style={{ minWidth }}>
                <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.header}
                                className={`px-3 py-2 font-semibold ${
                                    col.align === "right"
                                        ? "text-right"
                                        : ""
                                }`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((row, index) => (
                        <tr
                            key={row.id ?? index}
                            className="border-t border-slate-100"
                        >
                            {columns.map((col) => (
                                <td
                                    key={col.header}
                                    className={`px-3 py-2 ${
                                        col.align === "right"
                                            ? "text-right"
                                            : ""
                                    } ${col.className || ""}`}
                                >
                                    {col.render(row, index)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/* =====================================================
   MODAL REVISI
===================================================== */

function RevisiModal({
    catatan,
    setCatatan,
    onClose,
    onSubmit,
    loading,
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-base font-bold text-[#10243A]">
                            Minta Revisi Alternatif
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Berikan catatan bagian yang perlu diperbaiki.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <X size={18} />
                    </button>
                </div>

                <textarea
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    rows={4}
                    maxLength={2000}
                    placeholder="Tuliskan catatan revisi..."
                    className="mt-4 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />

                <p className="mt-1 text-right text-[10px] text-slate-400">
                    {catatan.length}/2000 karakter
                </p>

                <div className="mt-4 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className={button.secondary}
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        disabled={!catatan.trim() || loading}
                        onClick={onSubmit}
                        className={button.red}
                    >
                        <Send size={13} />
                        {loading ? "Mengirim..." : "Kirim Revisi"}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* =====================================================
   MODAL KONFIRMASI
===================================================== */

const KONFIRMASI = {
    ajukan: {
        icon: Send,
        iconClass: "bg-blue-100 text-blue-600",
        title: "Ajukan ke Owner?",
        description: (nama) =>
            `Alternatif "${nama}" akan dikirim kepada Owner untuk ditinjau.`,
        confirmLabel: "Ya, Ajukan",
        confirmClass: button.blue,
    },
    setujui: {
        icon: CheckCircle2,
        iconClass: "bg-emerald-100 text-emerald-600",
        title: "Setujui alternatif ini?",
        description: (nama) =>
            `Alternatif "${nama}" akan ditandai sebagai disetujui.`,
        confirmLabel: "Ya, Setujui",
        confirmClass: button.green,
    },
};

function ConfirmModal({
    jenis,
    nama,
    loading,
    onClose,
    onConfirm,
}) {
    const cfg = KONFIRMASI[jenis];
    const Icon = cfg.icon;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => !loading && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
            >
                <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${cfg.iconClass}`}
                >
                    <Icon size={22} />
                </div>

                <h3 className="mt-4 text-base font-bold text-[#10243A]">
                    {cfg.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {cfg.description(nama)}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className={button.secondary}
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={cfg.confirmClass}
                    >
                        {loading ? "Memproses..." : cfg.confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* =====================================================
   HALAMAN DETAIL PAKET
===================================================== */

export default function Show({ perencanaan = {} }) {
    const { auth } = usePage().props;

    const role = String(auth?.user?.role || "").toLowerCase();

    const isAdmin = role === "admin";
    const isOwner = role === "owner";
    // Hanya Admin yang menyusun alternatif; Owner hanya mengevaluasi.
    const bisaKelolaAlternatif = isAdmin;

    const [alternatifTerbuka, setAlternatifTerbuka] = useState(null);
    const [alternatifRevisi, setAlternatifRevisi] = useState(null);
    const [catatanRevisi, setCatatanRevisi] = useState("");
    const [konfirmasi, setKonfirmasi] = useState(null);
    const [memproses, setMemproses] = useState(false);

    const penerbangan = perencanaan?.penerbangan;
    const daftarAlternatif = Array.isArray(perencanaan?.alternatif)
        ? perencanaan.alternatif
        : [];

    const baseUrl = `/paket/${perencanaan.id}`;
    const urlBuatAlternatif = `${baseUrl}/alternatif/create`;

    /* =================================================
       AKSI KONFIRMASI
    ================================================= */

    const ajukan = (item) => {
        setKonfirmasi({ jenis: "ajukan", item });
    };

    const setujui = (item) => {
        setKonfirmasi({ jenis: "setujui", item });
    };

    const jalankanKonfirmasi = () => {
        if (!konfirmasi || memproses) return;

        router.post(
            `${baseUrl}/alternatif/${konfirmasi.item.id}/${konfirmasi.jenis}`,
            {},
            {
                preserveScroll: true,

                onStart: () => setMemproses(true),

                onSuccess: () => setKonfirmasi(null),

                onFinish: () => setMemproses(false),
            }
        );
    };

    /* =================================================
       AKSI REVISI
       Catatan dikirim dengan nama catatan_revisi.
    ================================================= */

    const tutupRevisi = () => {
        if (memproses) return;

        setAlternatifRevisi(null);
        setCatatanRevisi("");
    };

    const kirimRevisi = () => {
        if (
            !catatanRevisi.trim() ||
            !alternatifRevisi ||
            memproses
        ) {
            return;
        }

        router.post(
            `${baseUrl}/alternatif/${alternatifRevisi}/tolak`,
            {
                catatan_revisi: catatanRevisi.trim(),
            },
            {
                preserveScroll: true,

                onStart: () => setMemproses(true),

                onSuccess: () => {
                    setAlternatifRevisi(null);
                    setCatatanRevisi("");
                },

                onFinish: () => setMemproses(false),
            }
        );
    };

    /* =================================================
       AKSI ALTERNATIF
    ================================================= */

    const renderAksi = (item, terbuka) => {
        const status = item.status_persetujuan;

        const statusBisaDiedit = ["draft", "ditolak", "perlu_revisi"];

        const bolehEdit =
            bisaKelolaAlternatif &&
            statusBisaDiedit.includes(status);

        const bolehAjukan =
            isAdmin &&
            statusBisaDiedit.includes(status);

        const bolehEvaluasi =
            isOwner && status === "diajukan";

        return (
            <div className="flex flex-wrap gap-2">
                {bolehEdit && (
                    <Link
                        href={`${baseUrl}/alternatif/${item.id}/edit`}
                        className={button.secondary}
                    >
                        <Pencil size={13} />
                        Edit
                    </Link>
                )}

                {bolehAjukan && (
                    <button
                        type="button"
                        onClick={() => ajukan(item)}
                        className={button.blue}
                    >
                        <Send size={13} />
                        Ajukan ke Owner
                    </button>
                )}

                {bolehEvaluasi && (
                    <>
                        <button
                            type="button"
                            onClick={() => setujui(item)}
                            className={button.green}
                        >
                            <CheckCircle2 size={13} />
                            Setujui
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setAlternatifRevisi(item.id);
                                setCatatanRevisi("");
                            }}
                            className={button.red}
                        >
                            <AlertCircle size={13} />
                            Minta Revisi
                        </button>
                    </>
                )}

                <button
                    type="button"
                    onClick={() =>
                        setAlternatifTerbuka(
                            terbuka ? null : item.id
                        )
                    }
                    className={button.primary}
                >
                    {terbuka ? "Tutup" : "Rincian"}

                    {terbuka ? (
                        <ChevronUp size={14} />
                    ) : (
                        <ChevronDown size={14} />
                    )}
                </button>
            </div>
        );
    };

    /* =================================================
       KARTU ALTERNATIF
    ================================================= */

    const renderAlternatif = (item) => {
        const terbuka = alternatifTerbuka === item.id;

        const tampilan =
            STATUS[item.status_persetujuan] || STATUS.draft;

        const detailHotel = Array.isArray(item.detail_hotel)
            ? item.detail_hotel
            : [];

        const detailKomponen = Array.isArray(item.detail_komponen)
            ? item.detail_komponen
            : [];

        const butuhRevisi =
            ["ditolak", "perlu_revisi"].includes(
                item.status_persetujuan
            ) && item.catatan_revisi;

        return (
            <div
                key={item.id}
                className={`space-y-3 p-4 ${tampilan.card}`}
            >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#10243A]">
                                {item.nama_alternatif}
                            </h3>

                            <StatusBadge
                                status={item.status_persetujuan}
                            />
                        </div>

                        {item.deskripsi && (
                            <p className="mt-0.5 text-xs text-slate-500">
                                {item.deskripsi}
                            </p>
                        )}
                    </div>

                    {renderAksi(item, terbuka)}
                </div>

                {item.status_persetujuan === "disetujui" && (
                    <p className="text-xs text-emerald-700">
                        Perubahan selanjutnya perlu persetujuan ulang.
                    </p>
                )}

                {butuhRevisi && (
                    <div className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-800">
                        <span className="font-bold">
                            Catatan revisi Owner:
                        </span>{" "}
                        <span className="whitespace-pre-line">
                            {item.catatan_revisi}
                        </span>
                    </div>
                )}

                <HargaRingkas item={item} />

                {terbuka && (
                    <div className="space-y-4 border-t border-slate-100 pt-3">
                        <div>
                            <SectionTitle title="Hotel" icon={Hotel} />

                            <DataTable
                                rows={detailHotel}
                                minWidth={650}
                                emptyText="Belum ada rincian hotel."
                                columns={[
                                    {
                                        header: "Hotel",
                                        render: (h) => (
                                            <>
                                                <p className="font-semibold text-slate-800">
                                                    {nilai(h.nama_hotel)}
                                                </p>
                                                <p className="mt-0.5 text-[10px] text-slate-400">
                                                    {nilai(h.jenis_lokasi)} · {nilai(h.nama_vendor)}
                                                </p>
                                            </>
                                        ),
                                    },
                                    {
                                        header: "Periode / malam",
                                        render: (h) => (
                                            <>
                                                <p>
                                                    {h.periode_mulai
                                                        ? `${tanggal(h.periode_mulai)} - ${tanggal(h.periode_akhir)}`
                                                        : nilai(h.periode_harga)}
                                                </p>
                                                <p className="mt-0.5 text-[10px] text-slate-400">
                                                    {formatAngka(h.jumlah_malam)} malam
                                                </p>
                                            </>
                                        ),
                                    },
                                    ...TIPE_KAMAR.map(({ key, label }) => ({
                                        header: `${label} / malam`,
                                        align: "right",
                                        render: (h) =>
                                            tampilkanHarga(
                                                h[`harga_${key}`],
                                                h.mata_uang
                                            ),
                                    })),
                                ]}
                            />
                        </div>

                        <div>
                            <SectionTitle
                                title="Komponen Biaya"
                                icon={Wallet}
                            />

                            <DataTable
                                rows={detailKomponen}
                                minWidth={360}
                                emptyText="Belum ada komponen biaya."
                                columns={[
                                    {
                                        header: "Komponen",
                                        className: "font-semibold text-slate-800",
                                        render: (k) => nilai(k.nama_komponen),
                                    },
                                    {
                                        header: "Nominal (Rp)",
                                        align: "right",
                                        className: "font-semibold text-slate-700",
                                        render: (k) => {
                                            const nominal = Number(k.nominal || 0);

                                            const nominalRupiah =
                                                String(k.mata_uang || "IDR").toUpperCase() === "SAR"
                                                    ? nominal * Number(item.kurs_sar || 0)
                                                    : nominal;

                                            return formatRupiah(nominalRupiah);
                                        },
                                    },
                                ]}
                            />

                            <p className="mt-1.5 text-[10px] text-slate-400">
                                Komponen SAR dikonversi dengan kurs{" "}
                                {formatAngka(item.kurs_sar)}.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    /* =================================================
       RENDER HALAMAN
    ================================================= */

    return (
        <AdminLayout title="Detail Paket Umroh">
            <Head title="Detail Paket Umroh" />

            <main className="mx-auto max-w-7xl space-y-3 pb-8">
                <header className="rounded-xl bg-[#10243A] p-4 text-white">
                    <Link
                        href="/paket"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
                    >
                        <ArrowLeft size={14} />
                        Daftar paket
                    </Link>

                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-lg font-bold sm:text-xl">
                                    {perencanaan.nama_perencanaan}
                                </h1>

                                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                                    {perencanaan.kode_perencanaan ||
                                        `PAKET-${perencanaan.id}`}
                                </span>
                            </div>

                            <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                                <span>
                                    Berangkat{" "}
                                    {tanggal(perencanaan.tanggal_keberangkatan)}
                                </span>
                                <span>
                                    {formatAngka(perencanaan.jumlah_jamaah)} jamaah
                                </span>
                                <span>
                                    {nilai(penerbangan?.nama_maskapai)} · tiket{" "}
                                    {formatRupiah(penerbangan?.harga_tiket)}
                                </span>
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href={`${baseUrl}/perbandingan`}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/10"
                            >
                                <Calculator size={14} />
                                Bandingkan
                            </Link>

                            {bisaKelolaAlternatif && (
                                <Link
                                    href={urlBuatAlternatif}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D5A447] px-3.5 py-2 text-xs font-bold text-[#10243A] transition hover:bg-[#e3b85e]"
                                >
                                    <Plus size={15} />
                                    Alternatif Baru
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                <Panel className="overflow-hidden !p-0">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                        <h2 className="text-sm font-bold text-[#10243A]">
                            Alternatif Paket
                        </h2>

                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                            {daftarAlternatif.length}
                        </span>
                    </div>

                    {daftarAlternatif.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {daftarAlternatif.map(renderAlternatif)}
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center">
                            <Package
                                size={26}
                                className="mx-auto text-slate-300"
                            />

                            <p className="mt-2 text-sm font-bold text-[#10243A]">
                                Belum ada alternatif paket
                            </p>

                            {bisaKelolaAlternatif && (
                                <Link
                                    href={urlBuatAlternatif}
                                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-[#10243A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1b3856]"
                                >
                                    <Plus size={15} />
                                    Buat Alternatif Pertama
                                </Link>
                            )}
                        </div>
                    )}
                </Panel>
            </main>

            {konfirmasi && (
                <ConfirmModal
                    jenis={konfirmasi.jenis}
                    nama={konfirmasi.item.nama_alternatif}
                    loading={memproses}
                    onClose={() => {
                        if (!memproses) setKonfirmasi(null);
                    }}
                    onConfirm={jalankanKonfirmasi}
                />
            )}

            {alternatifRevisi && (
                <RevisiModal
                    catatan={catatanRevisi}
                    setCatatan={setCatatanRevisi}
                    onClose={tutupRevisi}
                    onSubmit={kirimRevisi}
                    loading={memproses}
                />
            )}
        </AdminLayout>
    );
}