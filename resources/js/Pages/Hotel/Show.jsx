import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Pencil,
    MapPin,
    Building2,
    CalendarDays,
    Clock,
    BedDouble,
    FileText,
} from 'lucide-react';

export default function Show({ hotel, daftarPenawaran = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const formatTanggal = (tanggal) => {
        if (!tanggal) return '-';

        const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);

        if (Number.isNaN(date.getTime())) return '-';

        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatHarga = (harga) => {
        if (harga === null || harga === undefined || harga === '') {
            return '-';
        }

        return new Intl.NumberFormat('id-ID', {
            maximumFractionDigits: 2,
        }).format(Number(harga));
    };

    const namaHotel = hotel.hotel?.nama_hotel || hotel.nama_hotel || '-';
    const lokasiHotel = hotel.hotel?.lokasi_hotel || hotel.lokasi_hotel || '-';

    const statusStyle = (status) => {
        switch (String(status || '').toLowerCase()) {
            case 'aktif':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-200';

            case 'kedaluwarsa':
                return 'bg-rose-50 text-rose-700 ring-rose-200';

            case 'tidak_aktif':
            case 'tidak aktif':
                return 'bg-slate-100 text-slate-600 ring-slate-200';

            default:
                return 'bg-slate-100 text-slate-600 ring-slate-200';
        }
    };

    return (
        <AdminLayout title="Detail Penawaran Hotel">
            <Head title="Detail Penawaran Hotel" />

            <div>
                <div className="mx-auto max-w-7xl space-y-3 pb-8">

                    {/* HEADER */}
                    <header className="rounded-xl bg-[var(--banner,#10243A)] p-4 text-white">
                    <Link
                        href="/penawaran-hotel"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
                    >
                        <ArrowLeft size={14} />
                        Daftar penawaran
                    </Link>

                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <h1 className="text-lg font-bold sm:text-xl">
                                {namaHotel}
                            </h1>
                            <p className="mt-1 text-xs text-slate-300">
                                {lokasiHotel}
                            </p>
                        </div>
                    </div>
                </header>

                    {/* PENAWARAN VENDOR */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-[#17365D]">
                                    Penawaran dari Vendor
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Perbandingan harga kamar dari setiap vendor.
                                </p>
                            </div>

                            <span className="shrink-0 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1E3A5F]">
                                {daftarPenawaran.length} Penawaran
                            </span>
                        </div>

                        {daftarPenawaran.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center">
                                <Building2
                                    size={26}
                                    className="mx-auto mb-2 text-slate-300"
                                />
                                <p className="text-sm text-slate-500">
                                    Belum ada penawaran vendor.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
                                {daftarPenawaran.map((item) => {
                                    const periodeHarga = Array.isArray(item.data_periode_harga)
                                        ? [...item.data_periode_harga].sort((a, b) => {
                                            return String(a.mulai || '').slice(0, 10).localeCompare(
                                                String(b.mulai || '').slice(0, 10)
                                            );
                                        })
                                        : [];

                                    const namaVendor =
                                        item.vendor?.nama_vendor ||
                                        item.nama_vendor ||
                                        '-';

                                    return (
                                        <div
                                            key={item.id}
                                            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                                        >
                                            {/* IDENTITAS VENDOR */}
                                            <div className="p-5">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#17365D] text-white">
                                                            <Building2 size={18} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-bold text-[#17365D]">
                                                                {namaVendor}
                                                            </h3>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ring-1 ring-inset ${statusStyle(item.status_penawaran)}`}
                                                        >
                                                            {item.status_penawaran?.replaceAll('_', ' ') || '-'}
                                                        </span>

                                                        {isAdmin && (
                                                            <Link
                                                                href={`/penawaran-hotel/${item.id}/edit`}
                                                                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                                                            >
                                                                <Pencil size={13} />
                                                                Edit
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* TANGGAL PENAWARAN */}
                                                <div className="mt-5 grid grid-cols-2 gap-5 border-t border-slate-100 pt-4">
                                                    <div>
                                                        <div className="mb-1.5 flex items-center gap-1.5 text-slate-400">
                                                            <CalendarDays size={13} />
                                                            <span className="text-[10px] font-medium">
                                                                Tanggal Penawaran
                                                            </span>
                                                        </div>
                                                        <p className="text-xs font-semibold text-slate-700">
                                                            {formatTanggal(item.tanggal_penawaran)}
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <div className="mb-1.5 flex items-center gap-1.5 text-slate-400">
                                                            <Clock size={13} />
                                                            <span className="text-[10px] font-medium">
                                                                Berlaku Sampai
                                                            </span>
                                                        </div>
                                                        <p className="text-xs font-semibold text-slate-700">
                                                            {formatTanggal(item.berlaku_sampai)}
                                                        </p>
                                                    </div>
                                                </div>

                                            </div>

                                            {/* HARGA KAMAR */}
                                            <div className="border-t border-slate-100">
                                                <div className="flex items-center justify-between px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <BedDouble
                                                            size={16}
                                                            className="text-amber-600"
                                                        />
                                                        <h4 className="text-xs font-bold text-[#17365D]">
                                                            Harga Kamar
                                                        </h4>
                                                    </div>

                                                    <span className="rounded-md bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500">
                                                        {periodeHarga.length} Periode
                                                    </span>
                                                </div>

                                                {periodeHarga.length === 0 ? (
                                                    <div className="border-t border-slate-100 px-4 py-8 text-center">
                                                        <p className="text-xs text-slate-500">
                                                            Belum ada data periode harga.
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="border-t border-slate-100 px-4 pb-4">
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full min-w-[420px] table-fixed text-xs">
                                                                <colgroup>
                                                                    <col style={{ width: '34%' }} />
                                                                    <col style={{ width: '22%' }} />
                                                                    <col style={{ width: '22%' }} />
                                                                    <col style={{ width: '22%' }} />
                                                                </colgroup>

                                                                <thead>
                                                                    <tr className="text-slate-400">
                                                                        <th className="px-2 py-3 text-left text-[10px] font-semibold uppercase tracking-wide">
                                                                            Periode
                                                                        </th>
                                                                        <th className="px-1 py-3 text-center text-[10px] font-semibold uppercase tracking-wide">
                                                                            Double
                                                                        </th>
                                                                        <th className="px-1 py-3 text-center text-[10px] font-semibold uppercase tracking-wide">
                                                                            Triple
                                                                        </th>
                                                                        <th className="px-2 py-3 text-center text-[10px] font-semibold uppercase tracking-wide">
                                                                            Quad
                                                                        </th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody className="divide-y divide-slate-100">
                                                                    {periodeHarga.map((periode, periodeIndex) => (
                                                                        <tr
                                                                            key={periodeIndex}
                                                                            className="transition hover:bg-slate-50"
                                                                        >

                                                                            <td className="px-2 py-3 align-middle">
                                                                                <div className="flex flex-wrap items-center gap-1 whitespace-nowrap">
                                                                                    <span className="text-[11px] font-semibold text-slate-700">
                                                                                        {formatTanggal(periode.mulai)}
                                                                                    </span>
                                                                                    <span className="text-[10px] text-slate-400">
                                                                                        s.d.
                                                                                    </span>
                                                                                    <span className="text-[11px] font-semibold text-slate-700">
                                                                                        {formatTanggal(periode.akhir)}
                                                                                    </span>
                                                                                </div>
                                                                            </td>


                                                                            {[
                                                                                periode.double,
                                                                                periode.triple,
                                                                                periode.quad,
                                                                            ].map((harga, hargaIndex) => (
                                                                                <td
                                                                                    key={hargaIndex}
                                                                                    className="px-1 py-3 text-center align-middle"
                                                                                >
                                                                                    <span className="text-[9px] font-medium text-slate-400">
                                                                                        {item.mata_uang || 'SAR'}
                                                                                    </span>
                                                                                    <p className="mt-0.5 whitespace-nowrap text-xs font-bold tabular-nums text-[#17365D]">
                                                                                        {formatHarga(harga)}
                                                                                    </p>
                                                                                </td>
                                                                            ))}
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* CATATAN HOTEL */}
                    {hotel.catatan && (
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-2 flex items-center gap-2">
                                <FileText size={17} className="text-slate-400" />

                                <h2 className="text-sm font-bold text-[#17365D]">
                                    Catatan Penawaran
                                </h2>
                            </div>

                            <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                                {hotel.catatan}
                            </p>
                        </section>
                    )}

                </div>
            </div>
        </AdminLayout>
    );
}