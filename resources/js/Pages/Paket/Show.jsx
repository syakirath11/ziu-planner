
import React, { useState } from "react";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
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
    Clock,
    Copy,
    Send,
    Calculator,
    Trash2,
    X,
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
    primary: `${btn} bg-[var(--brand-dark)] text-white hover:bg-[#1b3856]`,
    secondary: `${btn} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`,
    blue: `${btn} bg-[var(--brand-600)] text-white hover:bg-[var(--brand)]`,
    red: `${btn} bg-rose-600 text-white hover:bg-rose-700`,
};

const STATUS = {
    draft: {
        label: "Draft",
        color: "bg-slate-100 text-slate-600",
        icon: FileText,
    },
    diajukan: {
        label: "Menunggu Persetujuan",
        color: "bg-[var(--brand-100)] text-[var(--brand)]",
        icon: Clock,
    },
    disetujui: {
        label: "Disetujui",
        color: "bg-emerald-100 text-emerald-700",
        icon: FileText,
    },
    ditolak: {
        label: "Perlu Revisi",
        color: "bg-rose-100 text-rose-700",
        icon: FileText,
    },
    perlu_revisi: {
        label: "Perlu Revisi",
        color: "bg-amber-100 text-amber-700",
        icon: FileText,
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

function SectionTitle({ title, icon: Icon, colorClass }) {
    return (
        <h4
            className={`mb-2 flex items-center gap-1.5 text-xs font-bold ${colorClass}`}
        >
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

function HargaRingkas({ item, tema }) {
    return (
        <div className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-100 pt-3">
            {TIPE_KAMAR.map(({ key, label }) => (
                <div key={key} className="min-w-0 px-2 first:pl-0 last:pr-0">
                    <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
                        {label} ({key === "quad" ? 4 : key === "triple" ? 3 : 2}/kamar)
                    </p>
                    <p className="mt-1 text-[9px] text-slate-400">
                        Biaya: {formatRupiah(item[`total_biaya_${key}`])}
                    </p>
                    <p className={`mt-0.5 text-[10px] font-bold ${tema.teks}`}>
                        Jual: {formatRupiah(item[`harga_jual_${key}`])}
                    </p>
                </div>
            ))}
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
   MODAL KONFIRMASI PENGAJUAN ADMIN
===================================================== */

function ConfirmModal({
    nama,
    loading,
    onClose,
    onConfirm,
}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => !loading && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-lg bg-white p-6 text-center shadow-xl"
            >
                <div className="mx-auto flex items-center justify-center text-[var(--brand-600)]">
                    <Send size={22} />
                </div>

                <h3 className="mt-4 text-base font-bold text-[var(--brand-dark)]">
                    Ajukan ke Owner?
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    Alternatif "{nama}" akan dikirim kepada Owner untuk
                    ditinjau.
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
                        className={button.blue}
                    >
                        {loading ? "Memproses..." : "Ya, Ajukan"}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* =====================================================
   HALAMAN DETAIL PAKET
===================================================== */

export default function Show({
    perencanaan = {},
    komponenMaster = [],
}) {
    const { auth } = usePage().props;

    const role = String(auth?.user?.role || "").toLowerCase();

    const isAdmin = role === "admin";
    const isOwner = role === "owner";

    // Admin mengelola alternatif, Owner hanya melihat detail.
    const bisaKelolaAlternatif = isAdmin;

    /* TEMA BERDASARKAN ROLE */

    const tema = isOwner
        ? {
              header: "bg-[#064E3B]",
              headerText: "text-emerald-100",
              teks: "text-emerald-800",
              tombol: "bg-[#047857] hover:bg-[#065F46]",
              tombolRingan:
                  "border-emerald-200 text-emerald-800 hover:bg-emerald-50",
              ikon: "text-emerald-700",
              judul: "text-emerald-900",
          }
        : {
              header: "bg-[var(--brand-dark)]",
              headerText: "text-slate-300",
              teks: "text-[var(--brand-dark)]",
              tombol: "bg-[var(--brand-dark)] hover:bg-[#1b3856]",
              tombolRingan:
                  "border-slate-200 text-slate-600 hover:bg-slate-50",
              ikon: "text-slate-500",
              judul: "text-[var(--brand-dark)]",
          };

    const [alternatifTerbuka, setAlternatifTerbuka] = useState(null);
    const [konfirmasi, setKonfirmasi] = useState(null);
    const [memproses, setMemproses] = useState(false);
    const [komponenEditorTerbuka, setKomponenEditorTerbuka] = useState(false);
    const [komponenEditId, setKomponenEditId] = useState(null);
    const komponenForm = useForm({
        nama_komponen: "",
        kategori: "Operasional",
        satuan: "per_jamaah",
        nominal_default: "",
        mata_uang: "IDR",
        keterangan: "",
    });

    const penerbangan = perencanaan?.penerbangan;

    const daftarAlternatif = Array.isArray(perencanaan?.alternatif)
        ? perencanaan.alternatif
        : [];

    const baseUrl = `/paket/${perencanaan.id}`;
    const urlBuatAlternatif = `${baseUrl}/alternatif/create`;

    /* =================================================
       AKSI PENGAJUAN ADMIN
    ================================================= */

    const ajukan = (item) => {
        setKonfirmasi(item);
    };

    const jalankanPengajuan = () => {
        if (!konfirmasi || memproses) return;

        router.post(
            konfirmasi.semua
                ? `${baseUrl}/ajukan-semua`
                : `${baseUrl}/alternatif/${konfirmasi.id}/ajukan`,
            {},
            {
                preserveScroll: true,

                onStart: () => setMemproses(true),

                onSuccess: () => setKonfirmasi(null),

                onFinish: () => setMemproses(false),
            }
        );
    };

    const salin = (item) => {
        router.post(
            `${baseUrl}/alternatif/${item.id}/salin`,
            {},
            {
                onStart: () => setMemproses(true),
                onFinish: () => setMemproses(false),
            }
        );
    };

    const daftarDraft = daftarAlternatif.filter(
        (item) => item.status_persetujuan === "draft"
    );

    const ajukanSemua = () =>
        setKonfirmasi({
            semua: true,
            nama_alternatif: daftarDraft
                .map((item) => item.nama_alternatif)
                .join(", "),
        });

    const tutupEditorKomponen = () => {
        setKomponenEditorTerbuka(false);
        setKomponenEditId(null);
        komponenForm.reset();
        komponenForm.clearErrors();
    };

    const bukaEditorKomponen = (komponen = null) => {
        setKomponenEditId(komponen?.id ?? null);
        komponenForm.clearErrors();
        komponenForm.setData({
            nama_komponen: komponen?.nama_komponen || "",
            kategori: komponen?.kategori || "Operasional",
            satuan: komponen?.satuan || "per_jamaah",
            nominal_default: komponen?.nominal_default ?? "",
            mata_uang: komponen?.mata_uang === "SAR" ? "SAR" : "IDR",
            keterangan: komponen?.keterangan || "",
        });
        setKomponenEditorTerbuka(true);
    };

    const simpanKomponen = (event) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: tutupEditorKomponen,
        };
        const endpoint = komponenEditId
            ? `/paket/${perencanaan.id}/komponen-biaya/${komponenEditId}`
            : `/paket/${perencanaan.id}/komponen-biaya`;

        if (komponenEditId) {
            komponenForm.put(endpoint, options);
        } else {
            komponenForm.post(endpoint, options);
        }
    };

    const nonaktifkanKomponen = (komponen) => {
        if (
            !confirm(
                `Nonaktifkan komponen "${komponen.nama_komponen}"?`
            )
        ) {
            return;
        }

        router.delete(
            `/paket/${perencanaan.id}/komponen-biaya/${komponen.id}`,
            { preserveScroll: true }
        );
    };

    /* =================================================
       AKSI ALTERNATIF
    ================================================= */

    const renderAksi = (item, terbuka) => {
        const status = item.status_persetujuan;

        const statusBisaDiedit = [
            "draft",
            "ditolak",
            "perlu_revisi",
        ];

        const bolehEdit =
            bisaKelolaAlternatif &&
            statusBisaDiedit.includes(status);

        const bolehAjukan =
            isAdmin && statusBisaDiedit.includes(status);

        return (
            <div className="flex flex-wrap justify-end gap-1.5">
                {bolehEdit && (
                    <Link
                        href={`${baseUrl}/alternatif/${item.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        <Pencil size={11} />
                        Edit
                    </Link>
                )}

                {bisaKelolaAlternatif && (
                    <button
                        type="button"
                        onClick={() => salin(item)}
                        disabled={memproses}
                        title="Buat alternatif baru dari isi alternatif ini"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <Copy size={11} />
                        Salin
                    </button>
                )}

                {bolehAjukan && (
                    <button
                        type="button"
                        onClick={() => ajukan(item)}
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--brand)] px-2.5 py-1.5 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                    >
                        <Send size={11} />
                        Ajukan ke Owner
                    </button>
                )}

                {status === "disetujui" && (
                    <Link
                        href={`${baseUrl}/alternatif/${item.id}/revisi-harga`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        <Clock size={11} />
                        Harga &amp; Riwayat
                    </Link>
                )}

                <button
                    type="button"
                    onClick={() =>
                        setAlternatifTerbuka(
                            terbuka ? null : item.id
                        )
                    }
                    className={`${btn} ${
                        isOwner
                            ? "bg-[#047857] text-white hover:bg-[#065F46]"
                            : "bg-[var(--brand-dark)] text-white hover:bg-[#1b3856]"
                    }`}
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
                className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5"
            >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className={`text-sm font-bold ${tema.judul}`}>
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

                {butuhRevisi && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                        <span className="font-bold">
                            Catatan revisi Owner:
                        </span>{" "}
                        <span className="whitespace-pre-line">
                            {item.catatan_revisi}
                        </span>
                    </div>
                )}

                {detailHotel.length > 0 && (
                    <div className="grid gap-2 rounded-lg bg-slate-50 p-2.5 sm:grid-cols-2">
                        {detailHotel.map((hotel, index) => (
                            <div
                                key={hotel.id ?? index}
                                className="min-w-0 px-1"
                            >
                                <p className="text-[9px] font-semibold text-slate-500">
                                    {hotel.jenis_lokasi} ({formatAngka(hotel.jumlah_malam)} Malam)
                                </p>
                                <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-700">
                                    {hotel.nama_hotel || "-"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                <HargaRingkas item={item} tema={tema} />

                {terbuka && (
                    <div className="space-y-4 border-t border-slate-100 pt-3">
                        {/* HOTEL */}

                        <div>
                            <SectionTitle
                                title="Hotel"
                                icon={Hotel}
                                colorClass={tema.teks}
                            />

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
                                                    {nilai(h.jenis_lokasi)} ·{" "}
                                                    {nilai(h.nama_vendor)}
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
                                                    {formatAngka(
                                                        h.jumlah_malam
                                                    )}{" "}
                                                    malam
                                                </p>
                                            </>
                                        ),
                                    },
                                    ...TIPE_KAMAR.map(
                                        ({ key, label }) => ({
                                            header: `${label} / malam`,
                                            align: "right",
                                            render: (h) =>
                                                tampilkanHarga(
                                                    h[`harga_${key}`],
                                                    h.mata_uang
                                                ),
                                        })
                                    ),
                                ]}
                            />
                        </div>

                        {/* KOMPONEN BIAYA */}

                        <div>
                            <SectionTitle
                                title="Komponen Biaya"
                                icon={Wallet}
                                colorClass={tema.teks}
                            />

                            <DataTable
                                rows={detailKomponen}
                                minWidth={360}
                                emptyText="Belum ada komponen biaya."
                                columns={[
                                    {
                                        header: "Komponen",
                                        className:
                                            "font-semibold text-slate-800",
                                        render: (k) =>
                                            k.satuan === "per_grup"
                                                ? `${nilai(k.nama_komponen)} (per grup)`
                                                : nilai(k.nama_komponen),
                                    },
                                    {
                                        header: "Nominal (Rp)",
                                        align: "right",
                                        className:
                                            "font-semibold text-slate-700",
                                        render: (k) => {
                                            const nominal = Number(
                                                k.nominal || 0
                                            );

                                            const nominalRupiah =
                                                String(
                                                    k.mata_uang || "IDR"
                                                ).toUpperCase() === "SAR"
                                                    ? nominal *
                                                      Number(
                                                          item.kurs_sar || 0
                                                      )
                                                    : nominal;

                                            return formatRupiah(
                                                nominalRupiah
                                            );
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

            <main className="mx-auto max-w-7xl space-y-4 pb-8">
                <div>
                    <Link
                        href="/paket"
                        className="mb-2 inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-[var(--brand)]"
                    >
                        <ArrowLeft size={14} />
                        Kembali
                    </Link>

                    <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[9px] font-semibold tracking-wide text-slate-400">
                                        {perencanaan.kode_perencanaan ||
                                            `PKT-${perencanaan.id}`}
                                    </span>
                                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold text-amber-800">
                                        {perencanaan.status === "selesai"
                                            ? "Selesai"
                                            : perencanaan.status === "proses"
                                              ? "Dalam Proses"
                                              : "Draft"}
                                    </span>
                                </div>
                                <h1 className="mt-1 text-lg font-bold text-slate-900">
                                    {perencanaan.nama_perencanaan ||
                                        "Detail Perencanaan Paket"}
                                </h1>
                                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
                                    <span>
                                        {tanggal(
                                            penerbangan?.tanggal_keberangkatan ||
                                                perencanaan.tanggal_keberangkatan
                                        )}
                                        {penerbangan?.tanggal_kepulangan
                                            ? ` – ${tanggal(penerbangan.tanggal_kepulangan)}`
                                            : ""}
                                    </span>
                                    <span>·</span>
                                    <span>
                                        {formatAngka(perencanaan.jumlah_jamaah)} Jamaah
                                    </span>
                                    <span>·</span>
                                    <span>
                                        {nilai(penerbangan?.nama_maskapai)}
                                        {penerbangan?.kode_penawaran
                                            ? ` (${penerbangan.kode_penawaran})`
                                            : ""}
                                        {" · "}
                                        {formatRupiah(penerbangan?.harga_tiket)}/tiket
                                    </span>
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-2">
                                <Link
                                    href={`${baseUrl}/tinjau-alternatif`}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    <Calculator size={13} />
                                    Tinjau
                                </Link>
                                {isAdmin && daftarDraft.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={ajukanSemua}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--brand)] px-3 py-2 text-[10px] font-semibold text-[var(--brand)] transition hover:bg-[var(--brand-50)]"
                                    >
                                        <Send size={13} />
                                        Ajukan Semua Draft ({daftarDraft.length})
                                    </button>
                                )}
                                {bisaKelolaAlternatif && (
                                    <Link
                                        href={urlBuatAlternatif}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        <Plus size={13} />
                                        Alternatif Baru
                                    </Link>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(260px,0.9fr)]">
                    <section className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-sm font-bold text-slate-800">
                                    Alternatif Paket
                                </h2>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    Rincian pilihan akomodasi dan harga per jamaah
                                </p>
                            </div>
                            <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                                {daftarAlternatif.length} Alternatif
                            </span>
                        </div>

                        {daftarAlternatif.length > 0 ? (
                            <div className="space-y-3">
                                {daftarAlternatif.map(renderAlternatif)}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-4 py-9 text-center">
                                <Package
                                    size={25}
                                    className="mx-auto text-slate-300"
                                />
                                <p className="mt-2 text-sm font-bold text-slate-700">
                                    Belum ada alternatif paket
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    {isAdmin
                                        ? "Buat alternatif untuk mulai menyusun pilihan paket."
                                        : "Admin belum menambahkan alternatif paket."}
                                </p>
                                {bisaKelolaAlternatif && (
                                    <Link
                                        href={urlBuatAlternatif}
                                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        <Plus size={14} />
                                        Buat Alternatif Pertama
                                    </Link>
                                )}
                            </div>
                        )}
                    </section>

                    <aside className="lg:sticky lg:top-14">
                        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
                                <div>
                                    <h2 className="text-xs font-bold text-slate-800">
                                        Komponen Biaya Default
                                    </h2>
                                    <p className="mt-0.5 text-[9px] text-slate-400">
                                        Acuan biaya untuk alternatif paket
                                    </p>
                                </div>
                                {isAdmin && (
                                    <button
                                        type="button"
                                        onClick={() => bukaEditorKomponen()}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--brand)] px-2.5 py-1.5 text-[9px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        <Plus size={11} />
                                        Tambah
                                    </button>
                                )}
                            </div>

                            {komponenMaster.length > 0 ? (
                                <div className="divide-y divide-slate-100 px-4">
                                    {komponenMaster.map((komponen) => {
                                        const aktif = komponen.status === "aktif";

                                        return (
                                            <div
                                                key={komponen.id}
                                                className="flex items-start justify-between gap-2 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-[10px] font-semibold text-slate-800">
                                                        {komponen.nama_komponen}
                                                    </p>
                                                    <p className="mt-0.5 text-[9px] text-slate-400">
                                                        {komponen.keterangan ||
                                                            `${komponen.kategori} · ${
                                                                komponen.satuan === "per_grup"
                                                                    ? "Per Grup"
                                                                    : "Per Jamaah"
                                                            }`}
                                                    </p>
                                                    <p className="mt-1 text-[10px] font-semibold text-[var(--brand)]">
                                                        {formatAngka(komponen.nominal_default)}{" "}
                                                        {komponen.mata_uang}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <span
                                                        className={`rounded-full px-2 py-1 text-[8px] font-bold ${
                                                            aktif
                                                                ? "bg-emerald-100 text-emerald-700"
                                                                : "bg-slate-100 text-slate-500"
                                                        }`}
                                                    >
                                                        {aktif ? "Aktif" : "Nonaktif"}
                                                    </span>
                                                    {isAdmin && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    bukaEditorKomponen(komponen)
                                                                }
                                                                aria-label={`Edit ${komponen.nama_komponen}`}
                                                                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-[var(--brand)]"
                                                            >
                                                                <Pencil size={12} />
                                                            </button>
                                                            {aktif && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        nonaktifkanKomponen(komponen)
                                                                    }
                                                                    aria-label={`Nonaktifkan ${komponen.nama_komponen}`}
                                                                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                                                >
                                                                    <Trash2 size={12} />
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="px-4 py-8 text-center text-[10px] text-slate-400">
                                    Belum ada komponen biaya default.
                                </p>
                            )}
                        </section>
                    </aside>
                </div>
            </main>

            {/* MODAL PENGAJUAN ADMIN */}

            {konfirmasi && (
                <ConfirmModal
                    nama={konfirmasi.nama_alternatif}
                    loading={memproses}
                    onClose={() => {
                        if (!memproses) setKonfirmasi(null);
                    }}
                    onConfirm={jalankanPengajuan}
                />
            )}

            {komponenEditorTerbuka && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            tutupEditorKomponen();
                        }
                    }}
                >
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="komponen-editor-title"
                        onSubmit={simpanKomponen}
                        className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-2xl"
                    >
                        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2
                                    id="komponen-editor-title"
                                    className="text-sm font-bold text-slate-800"
                                >
                                    {komponenEditId
                                        ? "Edit Komponen Biaya"
                                        : "Tambah Komponen Biaya"}
                                </h2>
                                <p className="mt-1 text-[10px] text-slate-400">
                                    Atur nama, satuan, dan nominal biaya acuan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={tutupEditorKomponen}
                                aria-label="Tutup formulir"
                                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="grid gap-3 p-5 sm:grid-cols-2">
                            {[
                                ["Nama Komponen", "nama_komponen"],
                                ["Kategori", "kategori"],
                            ].map(([label, field]) => (
                                <label
                                    key={field}
                                    className="text-[10px] font-semibold text-slate-600"
                                >
                                    {label}
                                    <input
                                        type="text"
                                        value={komponenForm.data[field]}
                                        onChange={(event) =>
                                            komponenForm.setData(
                                                field,
                                                event.target.value
                                            )
                                        }
                                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand-50)]"
                                    />
                                    {komponenForm.errors[field] && (
                                        <span className="mt-1 block text-[9px] font-normal text-rose-600">
                                            {komponenForm.errors[field]}
                                        </span>
                                    )}
                                </label>
                            ))}

                            <label className="text-[10px] font-semibold text-slate-600">
                                Nominal Default
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={komponenForm.data.nominal_default}
                                    onChange={(event) =>
                                        komponenForm.setData(
                                            "nominal_default",
                                            event.target.value
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand-50)]"
                                />
                                {komponenForm.errors.nominal_default && (
                                    <span className="mt-1 block text-[9px] font-normal text-rose-600">
                                        {komponenForm.errors.nominal_default}
                                    </span>
                                )}
                            </label>

                            <label className="text-[10px] font-semibold text-slate-600">
                                Mata Uang
                                <select
                                    value={komponenForm.data.mata_uang}
                                    onChange={(event) =>
                                        komponenForm.setData(
                                            "mata_uang",
                                            event.target.value
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-normal outline-none focus:border-[var(--brand)]"
                                >
                                    <option value="IDR">IDR</option>
                                    <option value="SAR">SAR</option>
                                </select>
                            </label>

                            <label className="text-[10px] font-semibold text-slate-600">
                                Satuan
                                <select
                                    value={komponenForm.data.satuan}
                                    onChange={(event) =>
                                        komponenForm.setData(
                                            "satuan",
                                            event.target.value
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-normal outline-none focus:border-[var(--brand)]"
                                >
                                    <option value="per_jamaah">Per Jamaah</option>
                                    <option value="per_grup">Per Grup</option>
                                </select>
                            </label>

                            <label className="text-[10px] font-semibold text-slate-600 sm:col-span-2">
                                Keterangan
                                <textarea
                                    rows={2}
                                    value={komponenForm.data.keterangan}
                                    onChange={(event) =>
                                        komponenForm.setData(
                                            "keterangan",
                                            event.target.value
                                        )
                                    }
                                    className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand-50)]"
                                />
                            </label>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
                            <button
                                type="button"
                                onClick={tutupEditorKomponen}
                                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={komponenForm.processing}
                                className="rounded-lg bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)] disabled:opacity-50"
                            >
                                {komponenForm.processing
                                    ? "Menyimpan..."
                                    : "Simpan Komponen"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
