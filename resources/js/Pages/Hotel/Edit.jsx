import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    FileText,
    Hotel,
    Plus,
    Save,
    Star,
    Trash2,
} from 'lucide-react';

const inputClass =
    'h-10 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-700 outline-none transition focus:border-[var(--banner,#10243A)] focus:bg-white focus:ring-2 focus:ring-[var(--banner,#10243A)]/10';
const labelClass = 'mb-1.5 block text-[11px] font-medium text-slate-700';
const periodeKosong = () => ({
    mulai: '',
    akhir: '',
    double: '',
    triple: '',
    quad: '',
});
const urutkanPeriode = (periods) =>
    [...periods].sort((a, b) =>
        String(a.mulai || '9999-12-31').localeCompare(
            String(b.mulai || '9999-12-31')
        )
    );

export default function Edit({ hotel }) {
    const { data, setData, post, transform, processing, errors } = useForm({
        nama_hotel: hotel.nama_hotel ?? hotel.hotel?.nama_hotel ?? '',
        nama_vendor: hotel.nama_vendor ?? hotel.vendor?.nama_vendor ?? '',
        lokasi_hotel: hotel.lokasi_hotel ?? hotel.hotel?.lokasi_hotel ?? '',
        bintang: hotel.hotel?.bintang ?? hotel.bintang ?? '',
        tanggal_penawaran: hotel.tanggal_penawaran
            ? String(hotel.tanggal_penawaran).slice(0, 10)
            : '',
        mata_uang: hotel.mata_uang ?? 'SAR',
        data_periode_harga:
            Array.isArray(hotel.data_periode_harga) &&
            hotel.data_periode_harga.length > 0
                ? urutkanPeriode(
                      hotel.data_periode_harga.map((period) => ({
                          mulai: period.mulai ?? '',
                          akhir: period.akhir ?? '',
                          double: period.double ?? '',
                          triple: period.triple ?? '',
                          quad: period.quad ?? '',
                      }))
                  )
                : [periodeKosong()],
        status_penawaran: hotel.status_penawaran ?? 'aktif',
        file_penawaran: null,
    });

    const fileUrl = hotel.file_penawaran
        ? `/storage/${String(hotel.file_penawaran)
              .split('/')
              .map((part) => encodeURIComponent(part))
              .join('/')}`
        : null;
    const fileName = hotel.file_penawaran
        ? String(hotel.file_penawaran).split('/').pop()
        : '';

    const errorText = (field) =>
        errors[field] ? (
            <p className="mt-1 text-[10px] text-rose-600">{errors[field]}</p>
        ) : null;

    const ubahPeriode = (index, field, value) => {
        const next = [...data.data_periode_harga];
        next[index] = { ...next[index], [field]: value };
        setData('data_periode_harga', next);
    };

    const submit = (event) => {
        event.preventDefault();
        transform((formData) => ({
            ...formData,
            _method: 'put',
            data_periode_harga: urutkanPeriode(formData.data_periode_harga),
        }));
        post(`/penawaran-hotel/${hotel.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Edit Penawaran Hotel">
            <Head title="Edit Penawaran Hotel" />
            <div className="mx-auto max-w-7xl space-y-4 pb-8">
                    <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-4 text-white shadow-md sm:p-5">
                        <span className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border-[18px] border-white/[0.04]" />
                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                            <Link
                                href={`/penawaran-hotel/${hotel.id}`}
                                aria-label="Kembali ke detail penawaran"
                                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/85 transition hover:bg-white/[0.14] hover:text-white"
                            >
                                <ArrowLeft size={14} />
                                Kembali
                            </Link>
                            <span className="hidden h-10 w-px bg-white/15 sm:block" />
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                                <Hotel size={21} />
                            </span>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                    Data Akomodasi
                                </p>
                                <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                    Edit Penawaran Hotel
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Perbarui informasi hotel, vendor, dan tarif kamar.
                                </p>
                            </div>
                        </div>
                    </header>

                    <form onSubmit={submit} className="space-y-4">
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                            <h2 className="mb-4 text-sm font-bold text-slate-900">
                                1. Hotel &amp; Detail Penawaran
                            </h2>
                            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="nama_hotel">
                                        Nama Hotel
                                    </label>
                                    <input
                                        id="nama_hotel"
                                        value={data.nama_hotel}
                                        onChange={(event) =>
                                            setData('nama_hotel', event.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />
                                    {errorText('nama_hotel')}
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="nama_vendor">
                                        Nama Vendor
                                    </label>
                                    <input
                                        id="nama_vendor"
                                        value={data.nama_vendor}
                                        onChange={(event) =>
                                            setData('nama_vendor', event.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />
                                    {errorText('nama_vendor')}
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="lokasi_hotel">
                                        Lokasi Hotel
                                    </label>
                                    <select
                                        id="lokasi_hotel"
                                        value={data.lokasi_hotel}
                                        onChange={(event) =>
                                            setData('lokasi_hotel', event.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    >
                                        <option value="">Pilih Lokasi Hotel</option>
                                        <option value="Makkah">Makkah</option>
                                        <option value="Madinah">Madinah</option>
                                        <option value="Transit Domestik">
                                            Transit Domestik
                                        </option>
                                    </select>
                                    {errorText('lokasi_hotel')}
                                </div>
                                <div>
                                    <label className={labelClass}>Rating Hotel</label>
                                    <div className="flex h-[34px] items-center gap-1 rounded-md border border-slate-200 px-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                aria-label={`${star} bintang`}
                                                onClick={() => setData('bintang', star)}
                                            >
                                                <Star
                                                    size={16}
                                                    className={
                                                        Number(data.bintang) >= star
                                                            ? 'fill-amber-400 text-amber-400'
                                                            : 'text-slate-300'
                                                    }
                                                />
                                            </button>
                                        ))}
                                        <span className="ml-2 text-[10px] text-slate-500">
                                            {data.bintang
                                                ? `Bintang ${data.bintang}`
                                                : 'Pilih rating'}
                                        </span>
                                    </div>
                                    {errorText('bintang')}
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="tanggal_penawaran">
                                        Tanggal Penawaran
                                    </label>
                                    <input
                                        id="tanggal_penawaran"
                                        type="date"
                                        value={data.tanggal_penawaran}
                                        onChange={(event) =>
                                            setData('tanggal_penawaran', event.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    />
                                    {errorText('tanggal_penawaran')}
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="mata_uang">
                                        Mata Uang
                                    </label>
                                    <select
                                        id="mata_uang"
                                        value={data.mata_uang}
                                        onChange={(event) =>
                                            setData('mata_uang', event.target.value)
                                        }
                                        className={inputClass}
                                        required
                                    >
                                        <option value="SAR">SAR (Saudi Riyal)</option>
                                        <option value="IDR">IDR (Rupiah)</option>
                                    </select>
                                    {errorText('mata_uang')}
                                </div>
                                <div>
                                    <label className={labelClass} htmlFor="status_penawaran">
                                        Status
                                    </label>
                                    <select
                                        id="status_penawaran"
                                        value={data.status_penawaran}
                                        onChange={(event) =>
                                            setData('status_penawaran', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="aktif">Aktif</option>
                                        <option value="tidak_aktif">Tidak Aktif</option>
                                        <option value="kedaluwarsa">Kedaluwarsa</option>
                                    </select>
                                    {errorText('status_penawaran')}
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass} htmlFor="file_penawaran">
                                        Upload File Penawaran (PDF)
                                    </label>
                                    <div className="flex min-h-[54px] items-center gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-2">
                                        <FileText size={17} className="shrink-0 text-[#17365D]" />
                                        <div className="min-w-0 flex-1">
                                            {data.file_penawaran?.name ? (
                                                <p className="truncate text-[11px] font-medium text-slate-700">
                                                    {data.file_penawaran.name}
                                                </p>
                                            ) : fileUrl ? (
                                                <a
                                                    href={fileUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="block truncate text-[11px] font-medium text-blue-700 hover:underline"
                                                >
                                                    {fileName}
                                                </a>
                                            ) : (
                                                <p className="truncate text-[11px] font-medium text-slate-700">
                                                    {data.file_penawaran?.name ||
                                                        'Pilih file penawaran'}
                                                </p>
                                            )}
                                            <p className="text-[10px] text-slate-500">
                                                Format PDF, maksimal 30 MB
                                            </p>
                                        </div>
                                        <input
                                            id="file_penawaran"
                                            type="file"
                                            accept=".pdf"
                                            onChange={(event) =>
                                                setData(
                                                    'file_penawaran',
                                                    event.target.files?.[0] ?? null
                                                )
                                            }
                                            className="max-w-[130px] text-[10px] text-slate-600 file:rounded-md file:border-0 file:bg-white file:px-2 file:py-1 file:text-[10px] file:font-semibold file:text-slate-700"
                                        />
                                    </div>
                                    {errorText('file_penawaran')}
                                </div>
                            </div>
                        </section>

                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900">
                                        2. Periode Harga ({data.mata_uang} / Malam)
                                    </h2>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Tambahkan rentang tanggal dan tarif kamar per malam.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData('data_periode_harga', [
                                            ...data.data_periode_harga,
                                            periodeKosong(),
                                        ])
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    <Plus size={13} />
                                    Tambah Periode
                                </button>
                            </div>

                            <div className="overflow-x-auto rounded-md border border-slate-200">
                                <table className="w-full min-w-[690px] text-left">
                                    <thead className="bg-slate-100 text-[10px] font-medium text-slate-600">
                                        <tr>
                                            <th className="px-2.5 py-2">Tanggal Mulai</th>
                                            <th className="px-2.5 py-2">Tanggal Selesai</th>
                                            <th className="px-2.5 py-2">Quad ({data.mata_uang})</th>
                                            <th className="px-2.5 py-2">Triple ({data.mata_uang})</th>
                                            <th className="px-2.5 py-2">Double ({data.mata_uang})</th>
                                            <th className="px-2.5 py-2 text-center">Hapus</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {data.data_periode_harga.map((period, index) => (
                                            <tr key={index}>
                                                <td className="p-1.5">
                                                    <input
                                                        type="date"
                                                        value={period.mulai}
                                                        onChange={(event) =>
                                                            ubahPeriode(index, 'mulai', event.target.value)
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />
                                                    {errors[`data_periode_harga.${index}.mulai`] && (
                                                        <p className="mt-1 text-[9px] text-rose-600">
                                                            {errors[`data_periode_harga.${index}.mulai`]}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="p-1.5">
                                                    <input
                                                        type="date"
                                                        value={period.akhir}
                                                        onChange={(event) =>
                                                            ubahPeriode(index, 'akhir', event.target.value)
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />
                                                    {errors[`data_periode_harga.${index}.akhir`] && (
                                                        <p className="mt-1 text-[9px] text-rose-600">
                                                            {errors[`data_periode_harga.${index}.akhir`]}
                                                        </p>
                                                    )}
                                                </td>
                                                {['quad', 'triple', 'double'].map((field) => (
                                                    <td key={field} className="p-1.5">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="any"
                                                            value={period[field]}
                                                            onChange={(event) =>
                                                                ubahPeriode(index, field, event.target.value)
                                                            }
                                                            className={inputClass}
                                                            placeholder="0"
                                                            required
                                                        />
                                                        {errors[`data_periode_harga.${index}.${field}`] && (
                                                            <p className="mt-1 text-[9px] text-rose-600">
                                                                {errors[`data_periode_harga.${index}.${field}`]}
                                                            </p>
                                                        )}
                                                    </td>
                                                ))}
                                                <td className="p-1.5 text-center">
                                                    <button
                                                        type="button"
                                                        aria-label={`Hapus periode ${index + 1}`}
                                                        disabled={data.data_periode_harga.length === 1}
                                                        onClick={() =>
                                                            setData(
                                                                'data_periode_harga',
                                                                data.data_periode_harga.filter(
                                                                    (_, periodIndex) => periodIndex !== index
                                                                )
                                                            )
                                                        }
                                                        className="rounded p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {errors.data_periode_harga && (
                                <p className="mt-2 text-[10px] text-rose-600">
                                    {errors.data_periode_harga}
                                </p>
                            )}
                        </section>

                        <div className="flex justify-end gap-2 pb-4">
                            <Link
                                href={`/penawaran-hotel/${hotel.id}`}
                                className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-md bg-[#17365D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#244B78] disabled:opacity-60"
                            >
                                <Save size={14} />
                                {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
            </div>
        </AdminLayout>
    );
}
