import { useMemo, useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Clock,
    Download,
    FileText,
    Hotel,
    MapPin,
    Pencil,
    Star,
} from 'lucide-react';

const FIELD_LABELS = {
    nama_vendor: 'Vendor',
    nama_hotel: 'Hotel',
    lokasi_hotel: 'Lokasi hotel',
    bintang: 'Rating hotel',
    tanggal_penawaran: 'Tanggal penawaran',
    mata_uang: 'Mata uang',
    data_periode_harga: 'Periode dan harga',
    status_penawaran: 'Status',
};

const formatTanggal = (value) => {
    if (!value) return '-';
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? '-'
        : date.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          });
};

const formatWaktu = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? '-'
        : date.toLocaleString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          });
};

const formatHarga = (price) => {
    if (price === null || price === undefined || price === '') return '-';
    const number = Number(price);
    return Number.isFinite(number)
        ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(number)
        : '-';
};

export default function Show({ hotel }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [activeTab, setActiveTab] = useState('periode');
    const name = hotel?.hotel?.nama_hotel || hotel?.nama_hotel || '-';
    const location = hotel?.hotel?.lokasi_hotel || hotel?.lokasi_hotel || '-';
    const vendor = hotel?.vendor || {};
    const vendorName = vendor.nama_vendor || hotel?.nama_vendor || '-';
    const stars = Math.min(
        5,
        Math.max(0, Number(hotel?.hotel?.bintang ?? hotel?.bintang) || 0)
    );
    const status = String(hotel?.status_penawaran || '').toLowerCase();
    const statusLabel =
        status === 'tidak_aktif' || status === 'tidak aktif'
            ? 'Tidak Aktif'
            : status
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : 'Belum ditentukan';
    const statusClass =
        status === 'aktif'
            ? 'bg-emerald-100 text-emerald-800'
            : status === 'kedaluwarsa'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-slate-100 text-slate-600';
    const currency = hotel?.mata_uang || 'SAR';
    const fileUrl = hotel?.file_penawaran
        ? `/storage/${String(hotel.file_penawaran)
              .split('/')
              .map((part) => encodeURIComponent(part))
              .join('/')}`
        : null;

    const periods = useMemo(
        () =>
            Array.isArray(hotel?.data_periode_harga)
                ? [...hotel.data_periode_harga].sort((a, b) =>
                      String(a.mulai || '').slice(0, 10).localeCompare(
                          String(b.mulai || '').slice(0, 10)
                      )
                  )
                : [],
        [hotel?.data_periode_harga]
    );
    const history = useMemo(
        () =>
            Array.isArray(hotel?.riwayat)
                ? [...hotel.riwayat].sort((a, b) =>
                      String(b.created_at || '').localeCompare(
                          String(a.created_at || '')
                      )
                  )
                : [],
        [hotel?.riwayat]
    );

    const changedFields = (entry) => {
        const before = entry?.data_sebelumnya || {};
        const after = entry?.data_perubahan || {};
        return Object.keys(FIELD_LABELS).filter(
            (field) => JSON.stringify(before[field]) !== JSON.stringify(after[field])
        );
    };

    return (
        <AdminLayout title="Detail Penawaran Hotel">
            <Head title={`Detail ${name}`} />
            <div className="space-y-4 pb-8">
                    <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-4 text-white shadow-md sm:px-5">
                        <span className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border-[18px] border-white/[0.04]" />
                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/penawaran-hotel"
                                    aria-label="Kembali ke daftar penawaran hotel"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-white/85 transition hover:bg-white/[0.14] hover:text-white"
                                >
                                    <ArrowLeft size={16} />
                                </Link>
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                                    <Hotel size={21} />
                                </span>
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                        Data Akomodasi
                                    </p>
                                    <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                        Detail Penawaran Hotel
                                    </h1>
                                    <p className="mt-1 text-xs text-white/70">
                                        Rincian hotel, vendor, dan tarif kamar.
                                    </p>
                                </div>
                            </div>
                            {isAdmin && (
                                <Link
                                    href={`/penawaran-hotel/${hotel.id}/edit`}
                                    className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg bg-accent px-3.5 text-xs font-semibold text-admin-dark shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 hover:shadow-md sm:self-auto"
                                >
                                    <Pencil size={14} />
                                    Edit Penawaran
                                </Link>
                            )}
                        </div>
                    </header>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {name}
                                    </h2>
                                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass}`}>
                                        {statusLabel}
                                    </span>
                                </div>
                                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                        <MapPin size={11} />
                                        {location}
                                    </span>
                                    {stars > 0 && (
                                        <>
                                            <span>•</span>
                                            <span className="inline-flex items-center gap-1">
                                                <Star
                                                    size={11}
                                                    className="fill-amber-400 text-amber-400"
                                                />
                                                Bintang {stars}
                                            </span>
                                        </>
                                    )}
                                    <span>•</span>
                                    <span>Mata Uang: {currency}</span>
                                </p>
                            </div>

                            {fileUrl ? (
                                <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-[#17365D] transition hover:bg-blue-100"
                                >
                                    <FileText size={13} />
                                    Lihat File Penawaran (PDF)
                                    <Download size={12} />
                                </a>
                            ) : (
                                <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3.5 py-2.5 text-xs text-slate-500">
                                    <FileText size={13} />
                                    File penawaran belum tersedia
                                </span>
                            )}
                        </div>

                        <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-[11px] text-slate-500">Vendor</p>
                                <p className="mt-1 text-xs font-semibold text-slate-800">
                                    {vendorName}
                                </p>
                                {vendor.nama_kontak && (
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        PIC: {vendor.nama_kontak}
                                    </p>
                                )}
                            </div>
                            <div>
                                <p className="text-[11px] text-slate-500">Telepon Vendor</p>
                                {vendor.nomor_telepon ? (
                                    <a
                                        href={`tel:${vendor.nomor_telepon}`}
                                        className="mt-1 block text-xs font-semibold text-slate-800 hover:text-blue-700"
                                    >
                                        {vendor.nomor_telepon}
                                    </a>
                                ) : (
                                    <p className="mt-1 text-xs font-semibold text-slate-800">
                                        -
                                    </p>
                                )}
                            </div>
                            <div>
                                <p className="text-[11px] text-slate-500">
                                    Tanggal Penawaran
                                </p>
                                <p className="mt-1 text-xs font-semibold text-slate-800">
                                    {formatTanggal(hotel?.tanggal_penawaran)}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                        <div className="flex gap-5 border-b border-slate-200 px-4 sm:px-5">
                            <button
                                type="button"
                                onClick={() => setActiveTab('periode')}
                                className={`border-b-2 px-1 py-3 text-[10px] font-semibold transition ${
                                    activeTab === 'periode'
                                        ? 'border-[#17365D] text-[#17365D]'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Periode Harga
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('riwayat')}
                                className={`border-b-2 px-1 py-3 text-[10px] font-semibold transition ${
                                    activeTab === 'riwayat'
                                        ? 'border-[#17365D] text-[#17365D]'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Riwayat Perubahan
                            </button>
                        </div>

                        {activeTab === 'periode' ? (
                            periods.length ? (
                                <div className="overflow-x-auto p-3 sm:p-4">
                                    <table className="w-full min-w-[560px] text-left">
                                        <thead className="bg-slate-100 text-[9px] font-medium text-slate-600">
                                            <tr>
                                                <th className="px-2.5 py-2">Periode</th>
                                                <th className="px-2.5 py-2">Quad / Malam</th>
                                                <th className="px-2.5 py-2">Triple / Malam</th>
                                                <th className="px-2.5 py-2">Double / Malam</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-[10px]">
                                            {periods.map((period, index) => (
                                                <tr key={`${period.mulai}-${index}`}>
                                                    <td className="whitespace-nowrap px-2.5 py-2.5 text-slate-700">
                                                        {formatTanggal(period.mulai)} – {formatTanggal(period.akhir)}
                                                    </td>
                                                    {[period.quad, period.triple, period.double].map(
                                                        (price, priceIndex) => (
                                                            <td
                                                                key={priceIndex}
                                                                className="whitespace-nowrap px-2.5 py-2.5 font-semibold text-slate-800"
                                                            >
                                                                {currency} {formatHarga(price)}
                                                            </td>
                                                        )
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="px-5 py-10 text-center text-xs text-slate-500">
                                    Belum ada periode harga.
                                </p>
                            )
                        ) : history.length ? (
                            <div className="divide-y divide-slate-100">
                                {history.map((entry) => {
                                    const fields = changedFields(entry);
                                    return (
                                        <article
                                            key={entry.id}
                                            className="flex items-start gap-3 px-4 py-4 sm:px-5"
                                        >
                                            <div className="mt-0.5 rounded-full bg-blue-50 p-2 text-[#17365D]">
                                                <Clock size={13} />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <p className="text-[10px] font-semibold text-slate-800">
                                                        {entry.jenis_perubahan ||
                                                            'Perubahan penawaran'}
                                                    </p>
                                                    <time className="text-[9px] text-slate-500">
                                                        {formatWaktu(entry.created_at)}
                                                    </time>
                                                </div>
                                                <p className="mt-1 text-[9px] text-slate-500">
                                                    {fields.length
                                                        ? `Data diperbarui: ${fields
                                                              .map((field) => FIELD_LABELS[field])
                                                              .join(', ')}`
                                                        : 'Dokumen penawaran diperbarui.'}
                                                </p>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="px-5 py-10 text-center">
                                <Clock size={20} className="mx-auto text-slate-300" />
                                <p className="mt-2 text-xs font-medium text-slate-700">
                                    Belum ada riwayat perubahan.
                                </p>
                            </div>
                        )}
                    </section>
            </div>
        </AdminLayout>
    );
}
