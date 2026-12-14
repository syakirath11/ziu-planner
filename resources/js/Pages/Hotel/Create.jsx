import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronDown,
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

const tanggalHariIni = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
};

const periodeKosong = () => ({
    mulai: '',
    akhir: '',
    double: '',
    triple: '',
    quad: '',
});

export default function Create({ daftarVendor = [], daftarHotel = [] }) {
    const { data, setData, post, transform, processing, errors } = useForm({
        id_hotel: '',
        nama_vendor: '',
        nama_hotel: '',
        lokasi_hotel: '',
        bintang: '',
        tanggal_penawaran: tanggalHariIni(),
        mata_uang: 'SAR',
        status_penawaran: 'aktif',
        file_penawaran: null,
        data_periode_harga: [periodeKosong()],
    });

    const hotelBaru = data.id_hotel === 'baru';

    const errorText = (field) =>
        errors[field] ? (
            <p className="mt-1 text-[10px] text-rose-600">{errors[field]}</p>
        ) : null;

    const pilihHotel = (value) => {
        if (value === 'baru') {
            setData({
                ...data,
                id_hotel: 'baru',
                nama_hotel: '',
                lokasi_hotel: '',
                bintang: '',
            });
            return;
        }

        const selected = daftarHotel.find((hotel) => String(hotel.id) === value);
        setData({
            ...data,
            id_hotel: value,
            nama_hotel: selected?.nama_hotel || '',
            lokasi_hotel: selected?.lokasi_hotel || '',
            bintang: selected?.bintang ? String(selected.bintang) : '',
        });
    };

    const urutkanPeriode = (periods) =>
        [...periods].sort((a, b) =>
            String(a.mulai || '9999-12-31').localeCompare(
                String(b.mulai || '9999-12-31')
            )
        );

    const ubahPeriode = (index, field, value) => {
        const next = [...data.data_periode_harga];
        next[index] = { ...next[index], [field]: value };
        setData('data_periode_harga', next);
    };

    const submit = (event) => {
        event.preventDefault();
        transform((formData) => ({
            ...formData,
            id_hotel:
                formData.id_hotel === 'baru' || formData.id_hotel === ''
                    ? null
                    : formData.id_hotel,
            bintang: formData.id_hotel === 'baru' ? formData.bintang || null : null,
            data_periode_harga: urutkanPeriode(formData.data_periode_harga),
        }));
        post('/penawaran-hotel', { preserveScroll: true });
    };

    return (
        <AdminLayout title="Tambah Penawaran Hotel">
            <Head title="Tambah Penawaran Hotel" />
            <div className="mx-auto max-w-7xl space-y-4 pb-8">
                    <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-4 text-white shadow-md sm:p-5">
                        <span className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border-[18px] border-white/[0.04]" />
                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                            <Link
                                href="/penawaran-hotel"
                                aria-label="Kembali ke daftar penawaran hotel"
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
                                    Tambah Penawaran Hotel
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Lengkapi informasi hotel, vendor, dan tarif kamar.
                                </p>
                            </div>
                        </div>
                    </header>

                    <form onSubmit={submit} className="space-y-4">
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-sm font-bold text-slate-900">
                                    1. Hotel &amp; Detail Penawaran
                                </h2>
                                {!hotelBaru && (
                                    <button
                                        type="button"
                                        onClick={() => pilihHotel('baru')}
                                        className="shrink-0 text-[11px] font-semibold text-[#17365D] hover:underline"
                                    >
                                        + Tambah Hotel Baru
                                    </button>
                                )}
                            </div>

                            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass} htmlFor="id_hotel">
                                        Pilih Hotel
                                    </label>
                                    <div className="relative">
                                        <select
                                            id="id_hotel"
                                            value={data.id_hotel}
                                            onChange={(event) => pilihHotel(event.target.value)}
                                            className={`${inputClass} appearance-none pr-8`}
                                            required
                                        >
                                            <option value="">Pilih Hotel</option>
                                            {daftarHotel.map((hotel) => (
                                                <option key={hotel.id} value={hotel.id}>
                                                    {hotel.nama_hotel} — {hotel.lokasi_hotel}
                                                    {hotel.bintang ? ` (Bintang ${hotel.bintang})` : ''}
                                                </option>
                                            ))}
                                            <option value="baru">+ Tambah Hotel Baru</option>
                                        </select>
                                        <ChevronDown
                                            size={14}
                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                    </div>
                                    {errorText('id_hotel')}
                                </div>

                                <div>
                                    <label className={labelClass} htmlFor="nama_vendor">
                                        Nama Vendor
                                    </label>
                                    <input
                                        id="nama_vendor"
                                        list="daftar-vendor"
                                        value={data.nama_vendor}
                                        onChange={(event) =>
                                            setData('nama_vendor', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Masukkan nama vendor"
                                        required
                                    />
                                    <datalist id="daftar-vendor">
                                        {daftarVendor.map((vendor) => (
                                            <option key={vendor.id} value={vendor.nama_vendor} />
                                        ))}
                                    </datalist>
                                    {errorText('nama_vendor')}
                                </div>

                                {hotelBaru && (
                                    <>
                                        <div>
                                            <label className={labelClass} htmlFor="nama_hotel">
                                                Nama Hotel Baru
                                            </label>
                                            <input
                                                id="nama_hotel"
                                                value={data.nama_hotel}
                                                onChange={(event) =>
                                                    setData('nama_hotel', event.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="Masukkan nama hotel"
                                                required
                                            />
                                            {errorText('nama_hotel')}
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
                                                    {data.bintang ? `Bintang ${data.bintang}` : 'Pilih rating'}
                                                </span>
                                            </div>
                                            {errorText('bintang')}
                                        </div>
                                    </>
                                )}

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
                                        onChange={(event) => setData('mata_uang', event.target.value)}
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
                                            <p className="truncate text-[11px] font-medium text-slate-700">
                                                {data.file_penawaran?.name || 'Pilih file penawaran'}
                                            </p>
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
                                href="/penawaran-hotel"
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
                                {processing ? 'Menyimpan...' : 'Simpan Penawaran'}
                            </button>
                        </div>
                    </form>
            </div>
        </AdminLayout>
    );
}
