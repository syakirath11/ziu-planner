import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Pencil,
    MapPin,
    Building2,
    BedDouble,
    FileText,
    Star,
} from 'lucide-react';

// ==========================================
// HELPER (di luar komponen supaya tidak dibuat ulang)
// ==========================================

// Ubah string tanggal (YYYY-MM-DD...) jadi Date, null jika tidak valid
const keTanggal = (tanggal) => {
    if (!tanggal) return null;

    const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);

    return Number.isNaN(date.getTime()) ? null : date;
};

const formatTanggal = (tanggal) => {
    const date = keTanggal(tanggal);

    if (!date) return '-';

    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

// Rentang ringkas: tahun ditulis sekali jika sama
// "01 Jan – 31 Mar 2026" atau "01 Des 2026 – 28 Feb 2027"
const formatRentang = (mulai, akhir) => {
    const a = keTanggal(mulai);
    const b = keTanggal(akhir);

    if (!a || !b) return `${formatTanggal(mulai)} – ${formatTanggal(akhir)}`;

    const pendek = { day: '2-digit', month: 'short' };
    const penuh = { ...pendek, year: 'numeric' };

    if (a.getFullYear() === b.getFullYear()) {
        return `${a.toLocaleDateString('id-ID', pendek)} – ${b.toLocaleDateString('id-ID', penuh)}`;
    }

    return `${a.toLocaleDateString('id-ID', penuh)} – ${b.toLocaleDateString('id-ID', penuh)}`;
};

const formatHarga = (harga) => {
    if (harga === null || harga === undefined || harga === '') return '-';

    return new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 2,
    }).format(Number(harga));
};

// Normalisasi status dari berbagai penulisan di database
const kunciStatus = (status) => {
    const s = String(status ?? '').toLowerCase().trim().replaceAll('_', ' ');

    if (['aktif', 'active'].includes(s)) return 'aktif';
    if (['kedaluwarsa', 'expired'].includes(s)) return 'kedaluwarsa';
    if (['nonaktif', 'tidak aktif', 'inactive'].includes(s)) return 'nonaktif';

    return 'lainnya';
};

const STATUS = {
    aktif: {
        label: 'Aktif',
        style: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        urutan: 0,
    },
    lainnya: {
        label: 'Belum Ditentukan',
        style: 'bg-amber-50 text-amber-700 ring-amber-200',
        urutan: 1,
    },
    nonaktif: {
        label: 'Tidak Aktif',
        style: 'bg-slate-100 text-slate-600 ring-slate-200',
        urutan: 2,
    },
    kedaluwarsa: {
        label: 'Kedaluwarsa',
        style: 'bg-rose-50 text-rose-700 ring-rose-200',
        urutan: 3,
    },
};

// Petunjuk masa berlaku: hanya muncul jika perlu perhatian
const petunjukBerlaku = (berlakuSampai, kunci) => {
    const akhir = keTanggal(berlakuSampai);

    if (!akhir || kunci === 'kedaluwarsa') return null;

    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);

    const sisa = Math.round((akhir - hariIni) / 86400000);

    if (sisa < 0) return { teks: 'sudah lewat', warna: 'text-rose-600' };
    if (sisa <= 30) {
        return { teks: `tinggal ${sisa} hari`, warna: 'text-amber-600' };
    }

    return null;
};

export default function Show({ hotel, daftarPenawaran = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const namaHotel = hotel.hotel?.nama_hotel || hotel.nama_hotel || '-';
    const lokasiHotel = hotel.hotel?.lokasi_hotel || hotel.lokasi_hotel || '-';

    // Bintang hotel (0-5). Sesuaikan nama field dengan kolom di database
    const bintang = Math.min(
        5,
        Math.max(
            0,
            Number(hotel.hotel?.bintang_hotel ?? hotel.bintang_hotel ?? 0) || 0
        )
    );

    // Urutkan: aktif dulu, kedaluwarsa paling bawah
    const penawaranUrut = [...daftarPenawaran].sort(
        (a, b) =>
            STATUS[kunciStatus(a.status_penawaran)].urutan -
            STATUS[kunciStatus(b.status_penawaran)].urutan
    );

    const jumlahAktif = daftarPenawaran.filter(
        (item) => kunciStatus(item.status_penawaran) === 'aktif'
    ).length;

    return (
        <AdminLayout title="Detail Penawaran Hotel">
            <Head title={`${namaHotel} | Penawaran Hotel`} />

            <div className="min-h-screen bg-slate-50">
                <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">

                    {/* HEADER: identitas hotel + ringkasan */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-3">
                            <Link
                                href="/penawaran-hotel"
                                aria-label="Kembali ke daftar penawaran hotel"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                            >
                                <ArrowLeft size={18} />
                            </Link>

                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                                    {namaHotel}
                                </h1>

                                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin size={14} />
                                        {lokasiHotel}
                                    </span>

                                    {/* Bintang hotel (tersembunyi jika kosong) */}
                                    {bintang > 0 && (
                                        <span
                                            className="inline-flex items-center gap-0.5"
                                            aria-label={`Hotel bintang ${bintang}`}
                                        >
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <Star
                                                    key={n}
                                                    size={13}
                                                    className={
                                                        n <= bintang
                                                            ? 'fill-amber-400 text-amber-400'
                                                            : 'fill-slate-200 text-slate-200'
                                                    }
                                                />
                                            ))}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Ringkasan: jumlah ditampilkan sekali di sini */}
                        <div className="flex shrink-0 gap-2 pl-[52px] sm:pl-0">
                            <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-center">
                                <p className="text-lg font-semibold leading-none text-[#17365D]">
                                    {daftarPenawaran.length}
                                </p>
                                <p className="mt-1 text-[10px] font-medium text-slate-500">
                                    Penawaran
                                </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-center">
                                <p className="text-lg font-semibold leading-none text-emerald-600">
                                    {jumlahAktif}
                                </p>
                                <p className="mt-1 text-[10px] font-medium text-slate-500">
                                    Aktif
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* PENAWARAN VENDOR */}
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-base font-bold text-[#17365D]">
                                Penawaran dari Vendor
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Bandingkan harga kamar dari setiap vendor.
                            </p>
                        </div>

                        {penawaranUrut.length === 0 ? (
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
                                {penawaranUrut.map((item) => {
                                    const kunci = kunciStatus(item.status_penawaran);
                                    const status = STATUS[kunci];
                                    const petunjuk = petunjukBerlaku(
                                        item.berlaku_sampai,
                                        kunci
                                    );

                                    const namaVendor =
                                        item.vendor?.nama_vendor ||
                                        item.nama_vendor ||
                                        '-';

                                    const mataUang = item.mata_uang || 'SAR';

                                    // Periode diurutkan dari tanggal mulai
                                    const periodeHarga = Array.isArray(item.data_periode_harga)
                                        ? [...item.data_periode_harga].sort((a, b) =>
                                            String(a.mulai || '')
                                                .slice(0, 10)
                                                .localeCompare(String(b.mulai || '').slice(0, 10))
                                        )
                                        : [];

                                    return (
                                        <div
                                            key={item.id}
                                            // Kedaluwarsa dipudarkan agar fokus ke penawaran aktif
                                            className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md ${
                                                kunci === 'kedaluwarsa' ? 'opacity-75' : ''
                                            }`}
                                        >
                                            {/* VENDOR, STATUS, AKSI */}
                                            <div className="p-5">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#17365D] text-white">
                                                            <Building2 size={18} />
                                                        </div>

                                                        <h3 className="truncate text-sm font-bold text-[#17365D]">
                                                            {namaVendor}
                                                        </h3>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${status.style}`}
                                                        >
                                                            {status.label}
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

                                                {/* MASA PENAWARAN */}
                                                <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                                                    <div>
                                                        <dt className="text-[10px] font-medium text-slate-400">
                                                            Tanggal Penawaran
                                                        </dt>
                                                        <dd className="mt-1 text-xs font-semibold text-slate-700">
                                                            {formatTanggal(item.tanggal_penawaran)}
                                                        </dd>
                                                    </div>

                                                    <div>
                                                        <dt className="text-[10px] font-medium text-slate-400">
                                                            Berlaku Sampai
                                                        </dt>
                                                        <dd className="mt-1 text-xs font-semibold text-slate-700">
                                                            {formatTanggal(item.berlaku_sampai)}
                                                            {petunjuk && (
                                                                <span
                                                                    className={`ml-1.5 font-medium ${petunjuk.warna}`}
                                                                >
                                                                    ({petunjuk.teks})
                                                                </span>
                                                            )}
                                                        </dd>
                                                    </div>
                                                </dl>
                                            </div>

                                            {/* HARGA KAMAR */}
                                            <div className="border-t border-slate-100">
                                                <div className="flex items-center justify-between px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <BedDouble
                                                            size={16}
                                                            className="text-amber-600"
                                                        />
                                                        {/* Mata uang cukup ditulis sekali di sini */}
                                                        <h4 className="text-xs font-bold text-[#17365D]">
                                                            Harga Kamar
                                                            <span className="ml-1.5 font-medium text-slate-400">
                                                                ({mataUang})
                                                            </span>
                                                        </h4>
                                                    </div>

                                                    <span className="text-[10px] font-medium text-slate-400">
                                                        {periodeHarga.length} periode
                                                    </span>
                                                </div>

                                                {periodeHarga.length === 0 ? (
                                                    <div className="border-t border-slate-100 px-4 py-8 text-center">
                                                        <p className="text-xs text-slate-500">
                                                            Belum ada data periode harga.
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="overflow-x-auto border-t border-slate-100 px-4 pb-4">
                                                        <table className="w-full min-w-[380px] text-xs">
                                                            <thead>
                                                                <tr className="text-slate-400">
                                                                    <th className="px-2 py-3 text-left text-[10px] font-semibold uppercase tracking-wide">
                                                                        Periode
                                                                    </th>
                                                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wide">
                                                                        Double
                                                                    </th>
                                                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wide">
                                                                        Triple
                                                                    </th>
                                                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wide">
                                                                        Quad
                                                                    </th>
                                                                </tr>
                                                            </thead>

                                                            <tbody className="divide-y divide-slate-100">
                                                                {periodeHarga.map((periode, index) => (
                                                                    <tr
                                                                        key={index}
                                                                        className="transition hover:bg-slate-50"
                                                                    >
                                                                        <td className="whitespace-nowrap px-2 py-3 text-[11px] font-semibold text-slate-700">
                                                                            {formatRentang(
                                                                                periode.mulai,
                                                                                periode.akhir
                                                                            )}
                                                                        </td>

                                                                        {/* Hanya angka, mata uang sudah di judul */}
                                                                        {[
                                                                            periode.double,
                                                                            periode.triple,
                                                                            periode.quad,
                                                                        ].map((harga, i) => (
                                                                            <td
                                                                                key={i}
                                                                                className="whitespace-nowrap px-2 py-3 text-right text-xs font-bold tabular-nums text-[#17365D]"
                                                                            >
                                                                                {formatHarga(harga)}
                                                                            </td>
                                                                        ))}
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* CATATAN */}
                    {hotel.catatan && (
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-2 flex items-center gap-2">
                                <FileText size={17} className="text-slate-400" />
                                <h2 className="text-sm font-bold text-[#17365D]">
                                    Catatan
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