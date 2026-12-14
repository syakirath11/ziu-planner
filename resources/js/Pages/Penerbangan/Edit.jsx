
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import AdminLayout from "../../Layouts/AdminLayout";
import { ArrowLeft, Plane } from 'lucide-react';

const EMPTY_SEGMENT = {
    jenis_perjalanan: 'pergi',
    urutan: 1,
    bandara_asal: '',
    bandara_tujuan: '',
    nomor_penerbangan: '',
    tanggal_berangkat: '',
    tanggal_tiba: '',
};

const inputClass =
    'w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#163A66] focus:bg-white focus:ring-4 focus:ring-[#163A66]/10 disabled:bg-slate-100';

const zonaBandara = {
    PLM: 420, CGK: 420, HLP: 420, SUB: 420,
    KNO: 420, PDG: 420, PKU: 420, BTH: 420,
    BDJ: 480, DPS: 480, UPG: 480, BPN: 480,
    AMQ: 540, DJJ: 540,
    JED: 180, MED: 180, RUH: 180, DMM: 180,
    IST: 180, SAW: 180, ESB: 180, AYT: 180,
    KUL: 480, PEN: 480, JHB: 480, SIN: 480,
    DXB: 240, DWC: 240,
};

const formatDateInput = (value) => {
    if (!value) return '';
    return String(value).slice(0, 10);
};

const formatDateTimeInput = (value) => {
    if (!value) return '';
    return String(value).replace(' ', 'T').slice(0, 16);
};

const normalizeSegments = (segments = []) => {
    const pergi = segments
        .filter((segment) => (segment.jenis_perjalanan ?? 'pergi') === 'pergi')
        .map((segment, index) => ({
            jenis_perjalanan: 'pergi',
            urutan: segment.urutan ?? index + 1,
            bandara_asal: segment.bandara_asal ?? '',
            bandara_tujuan: segment.bandara_tujuan ?? '',
            nomor_penerbangan: segment.nomor_penerbangan ?? '',
            tanggal_berangkat: formatDateTimeInput(segment.tanggal_berangkat),
            tanggal_tiba: formatDateTimeInput(segment.tanggal_tiba),
        }));

    const pulang = segments
        .filter((segment) => segment.jenis_perjalanan === 'pulang')
        .map((segment, index) => ({
            jenis_perjalanan: 'pulang',
            urutan: segment.urutan ?? index + 1,
            bandara_asal: segment.bandara_asal ?? '',
            bandara_tujuan: segment.bandara_tujuan ?? '',
            nomor_penerbangan: segment.nomor_penerbangan ?? '',
            tanggal_berangkat: formatDateTimeInput(segment.tanggal_berangkat),
            tanggal_tiba: formatDateTimeInput(segment.tanggal_tiba),
        }));

    return [...pergi, ...pulang];
};

const keMenitUTC = (value, kodeBandara) => {
    if (!value) return null;

    const cocok = String(value).match(
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/
    );

    if (!cocok) return null;

    const offset = zonaBandara[String(kodeBandara || '').toUpperCase()];
    if (offset === undefined) return null;

    const [, tahun, bulan, hari, jam, menit] = cocok;

    return (
        Date.UTC(
            Number(tahun),
            Number(bulan) - 1,
            Number(hari),
            Number(jam),
            Number(menit)
        ) / 60000
    ) - offset;
};

const formatDurasi = (menit) => {
    if (menit === null || menit < 0) return '-';

    const jam = Math.floor(menit / 60);
    const sisa = menit % 60;

    if (jam === 0) return `${sisa} menit`;
    if (sisa === 0) return `${jam} jam`;

    return `${jam} jam ${sisa} menit`;
};

const hitungWaktuTerbang = (segment) => {
    const awal = keMenitUTC(
        segment.tanggal_berangkat,
        segment.bandara_asal
    );

    const akhir = keMenitUTC(
        segment.tanggal_tiba,
        segment.bandara_tujuan
    );

    if (awal === null || akhir === null || akhir < awal) return '-';

    return formatDurasi(akhir - awal);
};

export default function Edit({ penawaran }) {
    const segmenAwal = normalizeSegments(
        penawaran.segmen_penerbangan ??
        penawaran.segmenPenerbangan ??
        []
    );

    const { data, setData, put, processing, errors } = useForm({
        nama_maskapai: penawaran.nama_maskapai ?? '',
        tanggal_keberangkatan: formatDateInput(penawaran.tanggal_keberangkatan),
        tanggal_kepulangan: formatDateInput(penawaran.tanggal_kepulangan),
        durasi_hari: penawaran.durasi_hari ?? '',
        jumlah_seat: penawaran.jumlah_seat ?? '',
        harga_tiket: penawaran.harga_tiket ?? '',
        berlaku_sampai: formatDateInput(penawaran.berlaku_sampai),
        status_dp: penawaran.status_dp ?? 'belum_dp',
        catatan: penawaran.catatan ?? '',
        segmen: segmenAwal.length
            ? segmenAwal
            : [
                { ...EMPTY_SEGMENT, jenis_perjalanan: 'pergi', urutan: 1 },
                { ...EMPTY_SEGMENT, jenis_perjalanan: 'pulang', urutan: 1 },
            ],
    });

    useEffect(() => {
        const { tanggal_keberangkatan, tanggal_kepulangan } = data;

        if (!tanggal_keberangkatan || !tanggal_kepulangan) {
            setData('durasi_hari', '');
            return;
        }

        const [ys, ms, ds] = tanggal_keberangkatan.split('-').map(Number);
        const [ye, me, de] = tanggal_kepulangan.split('-').map(Number);

        const start = Date.UTC(ys, ms - 1, ds);
        const end = Date.UTC(ye, me - 1, de);
        const difference = Math.round((end - start) / 86400000);

        setData('durasi_hari', difference >= 0 ? difference + 1 : '');
    }, [data.tanggal_keberangkatan, data.tanggal_kepulangan]);

    const tambahSegmen = (jenisPerjalanan) => {
        const segmenPerjalanan = data.segmen.filter(
            (segment) => segment.jenis_perjalanan === jenisPerjalanan
        );

        setData('segmen', [
            ...data.segmen,
            {
                ...EMPTY_SEGMENT,
                jenis_perjalanan: jenisPerjalanan,
                urutan: segmenPerjalanan.length + 1,
            },
        ]);
    };

    const hapusSegmen = (index) => {
        const segmenTersisa = data.segmen.filter((_, i) => i !== index);

        const segmenDiurutkan = ['pergi', 'pulang'].flatMap(
            (jenisPerjalanan) =>
                segmenTersisa
                    .filter((segment) => segment.jenis_perjalanan === jenisPerjalanan)
                    .map((segment, i) => ({
                        ...segment,
                        urutan: i + 1,
                    }))
        );

        setData('segmen', segmenDiurutkan);
    };

    const ubahSegmen = (index, field, value) => {
        setData(
            'segmen',
            data.segmen.map((segment, i) =>
                i === index ? { ...segment, [field]: value } : segment
            )
        );
    };

    const submit = (e) => {
        e.preventDefault();

        put(`/penawaran-penerbangan/${penawaran.id}`, {
            preserveScroll: true,
        });
    };

    const errorList = Object.entries(errors);

    const segmenPergi = data.segmen
        .map((segment, index) => ({ ...segment, index }))
        .filter((segment) => segment.jenis_perjalanan === 'pergi')
        .sort((a, b) => a.urutan - b.urutan);

    const segmenPulang = data.segmen
        .map((segment, index) => ({ ...segment, index }))
        .filter((segment) => segment.jenis_perjalanan === 'pulang')
        .sort((a, b) => a.urutan - b.urutan);

    return (
        <>
            <Head title="Edit Penawaran Penerbangan" />

            <AdminLayout title="Edit Penawaran Penerbangan">
                <div className="mx-auto max-w-7xl space-y-4 pb-8">
                    <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-4 text-white shadow-md sm:p-5">
                        <span className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border-[18px] border-white/[0.04]" />
                        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                        <Link
                            href="/penawaran-penerbangan"
                            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/85 transition hover:bg-white/[0.14] hover:text-white"
                        >
                            <ArrowLeft size={14} />
                            Kembali
                        </Link>
                        <span className="hidden h-10 w-px bg-white/15 sm:block" />
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                                <Plane size={21} />
                            </span>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                    Data Penerbangan
                                </p>
                                <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                    Edit Penawaran Penerbangan
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Perbarui informasi maskapai dan jadwal perjalanan.
                                </p>
                            </div>
                        </div>
                        </div>
                    </header>

                    {/* ERROR */}
                    {errorList.length > 0 && (
                        <div
                            role="alert"
                            className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 shadow-sm"
                        >
                            <p className="mb-2 font-semibold">
                                Periksa kembali data berikut:
                            </p>

                            <ul className="list-inside list-disc space-y-1">
                                {errorList.map(([field, message]) => (
                                    <li key={field}>
                                        <span className="font-medium">{field}</span>: {message}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">

                        {/* INFORMASI PENAWARAN */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                            <SectionHeader
                                number="01"
                                title="Informasi Penawaran"
                                description="Informasi utama dari penawaran maskapai."
                            />

                            <div className="grid gap-4 p-4 sm:grid-cols-2">
                                <InputField
                                    label="Nama Maskapai"
                                    value={data.nama_maskapai}
                                    onChange={(value) => setData('nama_maskapai', value)}
                                    error={errors.nama_maskapai}
                                    placeholder="Contoh: Garuda Indonesia"
                                    required
                                />

                                <InputField
                                    label="Jumlah Seat"
                                    type="number"
                                    min="1"
                                    value={data.jumlah_seat}
                                    onChange={(value) => setData('jumlah_seat', value)}
                                    error={errors.jumlah_seat}
                                    placeholder="Jumlah kursi"
                                    required
                                />

                                <InputField
                                    label="Tanggal Keberangkatan"
                                    type="date"
                                    value={data.tanggal_keberangkatan}
                                    onChange={(value) => setData('tanggal_keberangkatan', value)}
                                    error={errors.tanggal_keberangkatan}
                                    required
                                />

                                <InputField
                                    label="Tanggal Kepulangan"
                                    type="date"
                                    min={data.tanggal_keberangkatan || undefined}
                                    value={data.tanggal_kepulangan}
                                    onChange={(value) => setData('tanggal_kepulangan', value)}
                                    error={errors.tanggal_kepulangan}
                                    required
                                />

                                <div>
                                    <FieldLabel label="Durasi Perjalanan" required />
                                    <input
                                        type="number"
                                        value={data.durasi_hari}
                                        readOnly
                                        placeholder="Otomatis dihitung"
                                        className={`${inputClass} bg-slate-100 text-slate-600`}
                                    />
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        Termasuk hari keberangkatan dan kepulangan.
                                    </p>
                                    <FieldError message={errors.durasi_hari} />
                                </div>

                                <InputField
                                    label="Harga Tiket (Rp)"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.harga_tiket}
                                    onChange={(value) => setData('harga_tiket', value)}
                                    error={errors.harga_tiket}
                                    placeholder="Masukkan harga tiket"
                                    required
                                />

                                <InputField
                                    label="Berlaku Sampai"
                                    type="date"
                                    value={data.berlaku_sampai}
                                    onChange={(value) => setData('berlaku_sampai', value)}
                                    error={errors.berlaku_sampai}
                                />

                                <div>
                                    <FieldLabel label="Status DP" required />
                                    <select
                                        value={data.status_dp}
                                        onChange={(e) => setData('status_dp', e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="belum_dp">Belum DP</option>
                                        <option value="dp">Sudah DP</option>
                                        <option value="lunas">Lunas</option>
                                    </select>
                                    <FieldError message={errors.status_dp} />
                                </div>

                                <div className="sm:col-span-2">
                                    <FieldLabel label="Catatan" />
                                    <textarea
                                        value={data.catatan}
                                        onChange={(e) => setData('catatan', e.target.value)}
                                        rows={2}
                                        placeholder="Catatan tambahan atau ketentuan maskapai..."
                                        className={`${inputClass} resize-y`}
                                    />
                                    <FieldError message={errors.catatan} />
                                </div>
                            </div>
                        </section>

                        {/* CARD PERGI DAN PULANG */}
                        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">

                            {/* PERJALANAN PERGI */}
                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                                <SectionHeader
                                    number="02"
                                    title="Penerbangan Pergi"
                                    description="Rute menuju Arab Saudi."
                                    action={
                                        <button
                                            type="button"
                                            onClick={() => tambahSegmen('pergi')}
                                            className="rounded-lg bg-[var(--banner,#10243A)] px-3 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-110"
                                        >
                                            + Tambah Transit
                                        </button>
                                    }
                                />

                                <div className="space-y-3 p-3">
                                    {segmenPergi.length === 0 && <EmptySegment />}

                                    {segmenPergi.map((segment, index) => (
                                        <SegmentCard
                                            key={`pergi-${segment.index}`}
                                            segment={segment}
                                            index={index}
                                            total={segmenPergi.length}
                                            errors={errors}
                                            onChange={ubahSegmen}
                                            onDelete={hapusSegmen}
                                        />
                                    ))}
                                </div>
                            </section>

                            {/* PERJALANAN PULANG */}
                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                                <SectionHeader
                                    number="03"
                                    title="Penerbangan Pulang"
                                    description="Rute kembali ke Indonesia."
                                    action={
                                        <button
                                            type="button"
                                            onClick={() => tambahSegmen('pulang')}
                                            className="rounded-lg bg-[var(--banner,#10243A)] px-3 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-110"
                                        >
                                            + Tambah Transit
                                        </button>
                                    }
                                />

                                <div className="space-y-3 p-3">
                                    {segmenPulang.length === 0 && <EmptySegment />}

                                    {segmenPulang.map((segment, index) => (
                                        <SegmentCard
                                            key={`pulang-${segment.index}`}
                                            segment={segment}
                                            index={index}
                                            total={segmenPulang.length}
                                            errors={errors}
                                            onChange={ubahSegmen}
                                            onDelete={hapusSegmen}
                                        />
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* TOMBOL SIMPAN */}
                        <div className="flex flex-col-reverse gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:justify-end">
                            <Link
                                href="/penawaran-penerbangan"
                                className="rounded-lg border border-slate-200 px-5 py-2.5 text-center text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-[var(--banner,#10243A)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                            >
                                {processing ? 'Menyimpan perubahan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </AdminLayout>
        </>
    );
}

/* KOMPONEN FORM */

function SegmentCard({ segment, index, total, errors, onChange, onDelete }) {
    const waktuTerbang = hitungWaktuTerbang(segment);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--banner,#10243A)] text-[10px] font-bold text-white shadow-sm">
                        {String(index + 1).padStart(2, '0')}
                    </span>

                    <div>
                        <p className="text-xs font-bold text-slate-800">
                            Segmen {index + 1}
                        </p>
                        <p className="text-[10px] text-slate-400">
                            {index === 0 ? 'Penerbangan awal' : `Transit ke-${index}`}
                        </p>
                    </div>
                </div>

                {total > 1 && (
                    <button
                        type="button"
                        onClick={() => onDelete(segment.index)}
                        className="rounded-md px-2 py-1 text-[10px] font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                        Hapus
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <InputField
                    label="Bandara Asal"
                    value={segment.bandara_asal}
                    onChange={(value) => onChange(segment.index, 'bandara_asal', value.toUpperCase())}
                    error={errors[`segmen.${segment.index}.bandara_asal`]}
                    placeholder="Contoh: PLM"
                    maxLength={3}
                    required
                />

                <InputField
                    label="Bandara Tujuan"
                    value={segment.bandara_tujuan}
                    onChange={(value) => onChange(segment.index, 'bandara_tujuan', value.toUpperCase())}
                    error={errors[`segmen.${segment.index}.bandara_tujuan`]}
                    placeholder="Contoh: CGK"
                    maxLength={3}
                    required
                />

                <div className="col-span-2">
                    <InputField
                        label="Nomor Penerbangan"
                        value={segment.nomor_penerbangan}
                        onChange={(value) => onChange(segment.index, 'nomor_penerbangan', value.toUpperCase())}
                        error={errors[`segmen.${segment.index}.nomor_penerbangan`]}
                        placeholder="Contoh: GA 119"
                    />
                </div>

                <InputField
                    label="Waktu Berangkat"
                    type="datetime-local"
                    value={segment.tanggal_berangkat}
                    onChange={(value) => onChange(segment.index, 'tanggal_berangkat', value)}
                    error={errors[`segmen.${segment.index}.tanggal_berangkat`]}
                    required
                />

                <InputField
                    label="Waktu Tiba"
                    type="datetime-local"
                    min={segment.tanggal_berangkat || undefined}
                    value={segment.tanggal_tiba}
                    onChange={(value) => onChange(segment.index, 'tanggal_tiba', value)}
                    error={errors[`segmen.${segment.index}.tanggal_tiba`]}
                    required
                />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div>
                    <p className="text-[10px] font-medium text-slate-500">
                        Estimasi Waktu Terbang
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[var(--banner,#10243A)]">
                        {waktuTerbang}
                    </p>
                </div>

                <span className="text-lg text-[var(--banner,#10243A)]">✈</span>
            </div>
        </div>
    );
}

function SectionHeader({ number, title, description, action }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
            <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-container text-[10px] font-bold text-admin-primary shadow-sm">
                    {number}
                </span>

                <div>
                    <h2 className="text-sm font-bold text-slate-800">
                        {title}
                    </h2>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                        {description}
                    </p>
                </div>
            </div>

            {action}
        </div>
    );
}

function FieldLabel({ label, required = false }) {
    return (
        <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
            {label}
            {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
    );
}

function FieldError({ message }) {
    if (!message) return null;

    return (
        <p className="mt-1 text-[10px] font-medium text-rose-600">
            {message}
        </p>
    );
}

function InputField({
    label,
    value,
    onChange,
    type = 'text',
    placeholder = '',
    error,
    required = false,
    min,
    maxLength,
    step,
}) {
    return (
        <div className="min-w-0">
            <FieldLabel label={label} required={required} />

            <input
                type={type}
                value={value}
                placeholder={placeholder}
                min={min}
                maxLength={maxLength}
                step={step}
                required={required}
                onChange={(e) => onChange(e.target.value)}
                className={inputClass}
            />

            <FieldError message={error} />
        </div>
    );
}

function EmptySegment() {
    return (
        <div className="rounded-lg border border-dashed border-slate-200 px-3 py-7 text-center">
            <p className="text-xs font-semibold text-slate-600">
                Belum ada segmen penerbangan
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
                Klik Tambah Transit untuk menambahkan rute.
            </p>
        </div>
    );
}
