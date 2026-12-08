
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Plus,
    Trash2,
    Save,
    Hotel,
    Star,
    CalendarDays,
    BedDouble,
    Clock,
} from 'lucide-react';

const urutkanPeriode = (periode) => {
    return [...periode].sort((a, b) => {
        const tanggalA = a.mulai || '9999-12-31';
        const tanggalB = b.mulai || '9999-12-31';

        return tanggalA.localeCompare(tanggalB);
    });
};

export default function Edit({ hotel }) {
    const { data, setData, put, transform, processing, errors } = useForm({
        nama_hotel: hotel.nama_hotel ?? hotel.hotel?.nama_hotel ?? '',
        nama_vendor: hotel.nama_vendor ?? hotel.vendor?.nama_vendor ?? '',
        lokasi_hotel: hotel.lokasi_hotel ?? hotel.hotel?.lokasi_hotel ?? '',
        bintang: hotel.hotel?.bintang ?? hotel.bintang ?? '',
        tanggal_penawaran: hotel.tanggal_penawaran
            ? String(hotel.tanggal_penawaran).substring(0, 10)
            : '',
        mata_uang: hotel.mata_uang ?? 'SAR',

        data_periode_harga:
            Array.isArray(hotel.data_periode_harga) &&
                hotel.data_periode_harga.length > 0
                ? urutkanPeriode(
                    hotel.data_periode_harga.map((periode) => ({
                        mulai: periode.mulai ?? '',
                        akhir: periode.akhir ?? '',
                        double: periode.double ?? '',
                        triple: periode.triple ?? '',
                        quad: periode.quad ?? '',
                    }))
                )
                : [
                    {
                        mulai: '',
                        akhir: '',
                        double: '',
                        triple: '',
                        quad: '',
                    },
                ],

        berlaku_sampai: hotel.berlaku_sampai
            ? String(hotel.berlaku_sampai).substring(0, 10)
            : '',
        status_penawaran: hotel.status_penawaran ?? 'aktif',
    });

    const inputClass =
        'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-100';

    const labelClass =
        'mb-1.5 block text-sm font-medium text-slate-700';

    const tambahPeriode = () => {
        setData('data_periode_harga', [
            {
                mulai: '',
                akhir: '',
                double: '',
                triple: '',
                quad: '',
            },
            ...data.data_periode_harga,
        ]);
    };

    const hapusPeriode = (index) => {
        if (data.data_periode_harga.length === 1) {
            alert('Minimal harus ada satu periode harga.');
            return;
        }

        setData(
            'data_periode_harga',
            data.data_periode_harga.filter((_, i) => i !== index)
        );
    };

    const ubahPeriode = (index, field, value) => {
        const periodeBaru = [...data.data_periode_harga];

        periodeBaru[index] = {
            ...periodeBaru[index],
            [field]: value,
        };

        // Tidak mengurutkan saat input diedit agar posisi periode tetap.
        setData('data_periode_harga', periodeBaru);
    };

    const submit = (e) => {
        e.preventDefault();

        transform((formData) => ({
            ...formData,
            data_periode_harga: urutkanPeriode(
                formData.data_periode_harga
            ),
        }));

        put(`/penawaran-hotel/${hotel.id}`, {
            preserveScroll: true,
        });
    };

    const errorText = (field) =>
        errors[field] ? (
            <p className="mt-1.5 text-xs text-rose-600">
                {errors[field]}
            </p>
        ) : null;

    const errorPeriode = (index, field) => {
        const message = errors[`data_periode_harga.${index}.${field}`];

        return message ? (
            <p className="mt-1 text-xs text-rose-600">{message}</p>
        ) : null;
    };

    return (
        <AdminLayout title="Edit Penawaran Hotel">
            <Head title="Edit Penawaran Hotel" />

            <div className="min-h-screen bg-slate-50/70">
                <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">

                    {/* HEADER */}
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Ubah Penawaran Hotel
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {hotel.hotel?.nama_hotel || hotel.nama_hotel}
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-5">

                        {/* INFORMASI HOTEL */}
                        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sky-50 text-sky-800">
                                    <Hotel size={18} />
                                </div>

                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Informasi Hotel
                                    </h2>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-2">

                                {/* NAMA HOTEL */}
                                <div>
                                    <label className={labelClass}>
                                        Nama Hotel <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nama_hotel}
                                        onChange={(e) =>
                                            setData('nama_hotel', e.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Masukkan nama hotel"
                                        required
                                    />
                                    {errorText('nama_hotel')}
                                </div>

                                {/* NAMA VENDOR */}
                                <div>
                                    <label className={labelClass}>
                                        Nama Vendor <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nama_vendor}
                                        onChange={(e) =>
                                            setData('nama_vendor', e.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Masukkan nama vendor"
                                        required
                                    />
                                    {errorText('nama_vendor')}
                                </div>

                                {/* LOKASI */}
                                <div>
                                    <label className={labelClass}>
                                        Lokasi Hotel <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={data.lokasi_hotel}
                                        onChange={(e) =>
                                            setData('lokasi_hotel', e.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    >
                                        <option value="">Pilih lokasi hotel</option>
                                        <option value="Makkah">Makkah</option>
                                        <option value="Madinah">Madinah</option>
                                        <option value="Transit Domestik">
                                            Transit Domestik
                                        </option>
                                    </select>
                                    {errorText('lokasi_hotel')}
                                </div>

                                {/* RATING */}
                                <div>
                                    <label className={labelClass}>
                                        Rating Hotel
                                    </label>

                                    <div className="flex min-h-[42px] items-center gap-3 rounded-xl border border-slate-200 px-3">
                                        <div className="flex items-center gap-0.5">
                                            {[1, 2, 3, 4, 5].map((bintang) => (
                                                <button
                                                    key={bintang}
                                                    type="button"
                                                    onClick={() =>
                                                        setData('bintang', bintang)
                                                    }
                                                    className="rounded p-0.5 transition hover:scale-110"
                                                    title={`${bintang} bintang`}
                                                >
                                                    <Star
                                                        size={20}
                                                        className={
                                                            Number(data.bintang) >= bintang
                                                                ? 'fill-amber-400 text-amber-400'
                                                                : 'text-slate-300'
                                                        }
                                                    />
                                                </button>
                                            ))}
                                        </div>

                                        <span className="border-l border-slate-200 pl-3 text-xs font-semibold text-slate-600">
                                            {data.bintang
                                                ? `${data.bintang} Bintang`
                                                : 'Belum dipilih'}
                                        </span>
                                    </div>
                                    {errorText('bintang')}
                                </div>

                                {/* TANGGAL PENAWARAN */}
                                <div>
                                    <label className={labelClass}>
                                        Tanggal Penawaran <span className="text-rose-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <CalendarDays
                                            size={15}
                                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            type="date"
                                            value={data.tanggal_penawaran}
                                            onChange={(e) =>
                                                setData(
                                                    'tanggal_penawaran',
                                                    e.target.value
                                                )
                                            }
                                            className={`${inputClass} pl-9`}
                                            required
                                        />
                                    </div>
                                    {errorText('tanggal_penawaran')}
                                </div>

                                {/* BERLAKU SAMPAI */}
                                <div>
                                    <label className={labelClass}>
                                        Berlaku Sampai
                                    </label>
                                    <div className="relative">
                                        <Clock
                                            size={15}
                                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            type="date"
                                            value={data.berlaku_sampai}
                                            onChange={(e) =>
                                                setData(
                                                    'berlaku_sampai',
                                                    e.target.value
                                                )
                                            }
                                            className={`${inputClass} pl-9`}
                                        />
                                    </div>
                                    {errorText('berlaku_sampai')}
                                </div>

                                {/* MATA UANG */}
                                <div>
                                    <label className={labelClass}>
                                        Mata Uang
                                    </label>
                                    <select
                                        value={data.mata_uang}
                                        onChange={(e) =>
                                            setData('mata_uang', e.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="SAR">SAR - Riyal Saudi</option>
                                        <option value="IDR">IDR - Rupiah</option>
                                    </select>
                                    {errorText('mata_uang')}
                                </div>
                            </div>
                        </section>

                        {/* PERIODE DAN HARGA KAMAR */}
                        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                        <BedDouble size={18} />
                                    </div>

                                    <div>
                                        <h2 className="text-sm font-bold text-[#17365D]">
                                            Periode dan Harga Kamar
                                        </h2>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            Harga kamar berdasarkan periode menginap.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={tambahPeriode}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1E3A5F]/20 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#1E3A5F] transition hover:bg-blue-100"
                                >
                                    <Plus size={15} />
                                    Tambah Periode
                                </button>
                            </div>

                            <div className="space-y-3 p-4 sm:p-5">
                                {data.data_periode_harga.map((periode, index) => (
                                    <div
                                        key={index}
                                        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                    >
                                        {/* HEADER PERIODE */}
                                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
                                            <div className="flex items-center gap-2">
                                                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#17365D] text-[10px] font-bold text-white">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <h3 className="text-xs font-bold text-[#17365D]">
                                                    Periode Harga {index + 1}
                                                </h3>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => hapusPeriode(index)}
                                                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                                            >
                                                <Trash2 size={14} />
                                                Hapus
                                            </button>
                                        </div>

                                        <div className="space-y-4 p-4">

                                            {/* TANGGAL PERIODE */}
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label className={labelClass}>
                                                        Tanggal Mulai
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={periode.mulai}
                                                        onChange={(e) =>
                                                            ubahPeriode(
                                                                index,
                                                                'mulai',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />
                                                    {errorPeriode(index, 'mulai')}
                                                </div>

                                                <div>
                                                    <label className={labelClass}>
                                                        Tanggal Akhir
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={periode.akhir}
                                                        onChange={(e) =>
                                                            ubahPeriode(
                                                                index,
                                                                'akhir',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />
                                                    {errorPeriode(index, 'akhir')}
                                                </div>
                                            </div>

                                            {/* HARGA KAMAR */}
                                            <div className="border-t border-slate-100 pt-4">
                                                <div className="mb-3 flex items-center justify-between">
                                                    <p className="text-xs font-bold text-[#17365D]">
                                                        Harga Kamar per Malam
                                                    </p>
                                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                                                        {data.mata_uang}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                                    {[
                                                        ['double', 'Double'],
                                                        ['triple', 'Triple'],
                                                        ['quad', 'Quad'],
                                                    ].map(([field, title]) => (
                                                        <div key={field}>
                                                            <label className={labelClass}>
                                                                {title}
                                                            </label>

                                                            <div className="relative">
                                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                                                    {data.mata_uang}
                                                                </span>

                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="any"
                                                                    value={periode[field]}
                                                                    onChange={(e) =>
                                                                        ubahPeriode(
                                                                            index,
                                                                            field,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className={`${inputClass} pl-14 font-semibold tabular-nums`}
                                                                    placeholder="0"
                                                                    required
                                                                />
                                                            </div>
                                                            {errorPeriode(index, field)}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {errors.data_periode_harga && (
                                    <p className="text-xs text-rose-600">
                                        {errors.data_periode_harga}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* STATUS PENAWARAN */}
                        <section className="rounded-lg border border-slate-200 bg-white p-5">
                            <div className="mb-4">
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Status Penawaran
                                </h2>
                            </div>

                            <div className="max-w-sm">
                                <label className={labelClass}>
                                    Status
                                </label>
                                <select
                                    value={data.status_penawaran}
                                    onChange={(e) =>
                                        setData(
                                            'status_penawaran',
                                            e.target.value
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="aktif">Aktif</option>
                                    <option value="tidak_aktif">Tidak Aktif</option>
                                    <option value="kedaluwarsa">Kedaluwarsa</option>
                                </select>
                                {errorText('status_penawaran')}
                            </div>
                        </section>

                        {/* TOMBOL AKSI */}
                        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
                            <Link
                                href={`/penawaran-hotel/${hotel.id}`}
                                className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={16} />
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
