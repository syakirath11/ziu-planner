import { useEffect, useMemo, useState } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Clock,
    PlaneLanding,
    PlaneTakeoff,
    Plus,
    Save,
    Trash2,
} from "lucide-react";

const createLocalId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const buatSegmen = (jenis, urutan = 1, bandaraAsal = "") => ({
    local_id: createLocalId(),
    jenis_perjalanan: jenis,
    urutan,
    bandara_asal: bandaraAsal,
    bandara_tujuan: "",
    nomor_penerbangan: "",
    tanggal_berangkat: "",
    tanggal_tiba: "",
});

const hitungDurasi = (mulai, selesai) => {
    if (!mulai || !selesai) return "";

    const tanggalMulai = new Date(`${mulai}T00:00:00`);
    const tanggalSelesai = new Date(`${selesai}T00:00:00`);

    if (
        Number.isNaN(tanggalMulai.getTime()) ||
        Number.isNaN(tanggalSelesai.getTime()) ||
        tanggalSelesai < tanggalMulai
    ) {
        return "";
    }

    return (
        Math.round(
            (tanggalSelesai.getTime() - tanggalMulai.getTime()) /
                (1000 * 60 * 60 * 24)
        ) + 1
    );
};

export default function Create() {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";
    const [activeSegment, setActiveSegment] = useState("pergi");
    const tema = isAdmin
        ? {
              primary: "text-[#17365D]",
              primaryBg: "bg-[#17365D]",
              primaryHover: "hover:bg-[#244B78]",
              focus: "focus:border-[#17365D] focus:ring-[#EAF1F8]",
              soft: "bg-[#EAF1F8]",
          }
        : {
              primary: "text-[#123B39]",
              primaryBg: "bg-[#123B39]",
              primaryHover: "hover:bg-[#1B514D]",
              focus: "focus:border-[#123B39] focus:ring-[#E8F2EF]",
              soft: "bg-[#E8F2EF]",
          };

    const { data, setData, post, processing, errors } = useForm({
        nama_maskapai: "",
        tanggal_keberangkatan: "",
        tanggal_kepulangan: "",
        durasi_hari: "",
        jumlah_seat: "",
        harga_tiket: "",
        status_dp: "belum_dp",
        catatan: "",
        segmen: [buatSegmen("pergi"), buatSegmen("pulang")],
    });

    useEffect(() => {
        const durasi = hitungDurasi(
            data.tanggal_keberangkatan,
            data.tanggal_kepulangan
        );

        if (String(data.durasi_hari) !== String(durasi)) {
            setData("durasi_hari", durasi);
        }
    }, [data.tanggal_keberangkatan, data.tanggal_kepulangan]);

    const segmenAktif = useMemo(
        () =>
            data.segmen
                .filter((segment) => segment.jenis_perjalanan === activeSegment)
                .sort((a, b) => a.urutan - b.urutan),
        [data.segmen, activeSegment]
    );

    const ubahSegmen = (localId, field, value) => {
        setData(
            "segmen",
            data.segmen.map((segment) =>
                segment.local_id === localId
                    ? { ...segment, [field]: value }
                    : segment
            )
        );
    };

    const tambahSegmen = () => {
        const daftar = data.segmen
            .filter((segment) => segment.jenis_perjalanan === activeSegment)
            .sort((a, b) => a.urutan - b.urutan);
        const terakhir = daftar[daftar.length - 1];

        setData("segmen", [
            ...data.segmen,
            buatSegmen(
                activeSegment,
                daftar.length + 1,
                terakhir?.bandara_tujuan || ""
            ),
        ]);
    };

    const hapusSegmen = (localId) => {
        const target = data.segmen.find(
            (segment) => segment.local_id === localId
        );

        if (!target) return;

        const jumlahJenis = data.segmen.filter(
            (segment) => segment.jenis_perjalanan === target.jenis_perjalanan
        ).length;

        if (jumlahJenis <= 1) return;

        const updated = data.segmen
            .filter((segment) => segment.local_id !== localId)
            .map((segment) => ({ ...segment }));

        ["pergi", "pulang"].forEach((jenis) => {
            updated
                .filter((segment) => segment.jenis_perjalanan === jenis)
                .sort((a, b) => a.urutan - b.urutan)
                .forEach((segment, index) => {
                    segment.urutan = index + 1;
                });
        });

        setData("segmen", updated);
    };

    const submit = (event) => {
        event.preventDefault();

        post("/penawaran-penerbangan", {
            transform: (formData) => ({
                ...formData,
                segmen: formData.segmen.map(
                    ({ local_id, ...segment }) => segment
                ),
            }),
        });
    };

    return (
        <AdminLayout>
            <Head title="Tambah Penawaran Penerbangan" />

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
                                <PlaneTakeoff size={21} />
                            </span>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                    Data Penerbangan
                                </p>
                                <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                    Tambah Penawaran Penerbangan
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Lengkapi informasi maskapai dan rute perjalanan.
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                <form onSubmit={submit} className="space-y-4">
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                        <SectionHeader
                            number="1."
                            title="Informasi Penawaran Penerbangan"
                            tema={tema}
                        />

                        <div className="grid gap-x-4 gap-y-3 p-4 sm:grid-cols-2">
                            <InputField
                                label="Maskapai"
                                value={data.nama_maskapai}
                                onChange={(value) => setData("nama_maskapai", value)}
                                placeholder="Contoh: Saudi Airlines"
                                error={errors.nama_maskapai}
                                tema={tema}
                                required
                            />

                            <InputField
                                label="Tanggal Keberangkatan"
                                type="date"
                                value={data.tanggal_keberangkatan}
                                onChange={(value) => setData("tanggal_keberangkatan", value)}
                                error={errors.tanggal_keberangkatan}
                                tema={tema}
                                required
                            />

                            <div>
                                <label className="mb-1.5 block text-[11px] font-medium text-slate-600">
                                    Durasi Perjalanan
                                </label>
                                <div className={`flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 ${tema.soft}`}>
                                    <Clock size={15} className={tema.primary} />
                                    <span className="text-xs text-slate-700">
                                        {data.durasi_hari ? `${data.durasi_hari} Hari` : "Otomatis dihitung"}
                                    </span>
                                </div>
                            </div>

                            <InputField
                                label="Tanggal Kepulangan"
                                type="date"
                                min={data.tanggal_keberangkatan || undefined}
                                value={data.tanggal_kepulangan}
                                onChange={(value) => setData("tanggal_kepulangan", value)}
                                error={errors.tanggal_kepulangan}
                                tema={tema}
                                required
                            />

                            <InputField
                                label="Jumlah Seat"
                                type="number"
                                min="1"
                                value={data.jumlah_seat}
                                onChange={(value) => setData("jumlah_seat", value)}
                                placeholder="Masukkan jumlah seat"
                                error={errors.jumlah_seat}
                                tema={tema}
                                required
                            />

                            <InputField
                                label="Harga Tiket per Jamaah (Rp)"
                                type="number"
                                min="0"
                                value={data.harga_tiket}
                                onChange={(value) => setData("harga_tiket", value)}
                                placeholder="Contoh: 14800000"
                                error={errors.harga_tiket}
                                tema={tema}
                                required
                            />

                            <div>
                                <label className="mb-1.5 block text-[11px] font-medium text-slate-600">
                                    Status DP
                                </label>
                                <select
                                    value={data.status_dp}
                                    onChange={(event) => setData("status_dp", event.target.value)}
                                    className={`h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:ring-2 ${tema.focus}`}
                                >
                                    <option value="belum_dp">Belum DP</option>
                                    <option value="dp">Sudah DP</option>
                                    <option value="lunas">Lunas</option>
                                </select>
                                <FieldError message={errors.status_dp} />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-1.5 block text-[11px] font-medium text-slate-600">
                                    Catatan
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.catatan}
                                    onChange={(event) => setData("catatan", event.target.value)}
                                    placeholder="Informasi bagasi atau ketentuan maskapai..."
                                    className={`w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 ${tema.focus}`}
                                />
                                <FieldError message={errors.catatan} />
                            </div>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-sm font-semibold text-slate-800">
                                    2. Segmen Penerbangan
                                </h2>
                                <p className="mt-0.5 text-[10px] text-slate-500">
                                    Atur detail rute untuk keberangkatan (Pergi) dan kepulangan (Pulang).
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={tambahSegmen}
                                className="inline-flex h-9 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-300 bg-white px-3 text-[11px] font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow sm:self-auto"
                            >
                                <Plus size={14} />
                                Tambah Segmen
                            </button>
                        </div>

                        <div role="tablist" aria-label="Jenis perjalanan" className="flex gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2">
                            {[
                                { key: "pergi", label: "Pergi", icon: PlaneTakeoff },
                                { key: "pulang", label: "Pulang", icon: PlaneLanding },
                            ].map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeSegment === key}
                                    onClick={() => setActiveSegment(key)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                        activeSegment === key
                                            ? `${tema.primaryBg} text-white shadow-sm`
                                            : "text-slate-500 hover:bg-white hover:text-slate-800"
                                    }`}
                                >
                                    <Icon size={14} />
                                    {label}
                                </button>
                            ))}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[880px] text-left text-[10px]">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2 font-semibold">Bandara Asal</th>
                                        <th className="px-3 py-2 font-semibold">Bandara Tujuan</th>
                                        <th className="px-3 py-2 font-semibold">No. Penerbangan</th>
                                        <th className="px-3 py-2 font-semibold">Waktu Berangkat</th>
                                        <th className="px-3 py-2 font-semibold">Waktu Tiba</th>
                                        <th className="w-12 px-3 py-2 text-center font-semibold">Hapus</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {segmenAktif.map((segment) => {
                                        const globalIndex = data.segmen.findIndex(
                                            (item) => item.local_id === segment.local_id
                                        );

                                        return (
                                            <tr key={segment.local_id} className="transition-colors hover:bg-slate-50/70">
                                                <td className="px-2 py-2 align-top">
                                                    <SegmentInput
                                                        value={segment.bandara_asal}
                                                        onChange={(value) => ubahSegmen(segment.local_id, "bandara_asal", value.toUpperCase())}
                                                        placeholder="CGK"
                                                        ariaLabel="Bandara asal"
                                                        required
                                                        error={errors[`segmen.${globalIndex}.bandara_asal`]}
                                                    />
                                                </td>
                                                <td className="px-2 py-2 align-top">
                                                    <SegmentInput
                                                        value={segment.bandara_tujuan}
                                                        onChange={(value) => ubahSegmen(segment.local_id, "bandara_tujuan", value.toUpperCase())}
                                                        placeholder="JED"
                                                        ariaLabel="Bandara tujuan"
                                                        required
                                                        error={errors[`segmen.${globalIndex}.bandara_tujuan`]}
                                                    />
                                                </td>
                                                <td className="px-2 py-2 align-top">
                                                    <SegmentInput
                                                        value={segment.nomor_penerbangan}
                                                        onChange={(value) => ubahSegmen(segment.local_id, "nomor_penerbangan", value.toUpperCase())}
                                                        placeholder="SV 817"
                                                        ariaLabel="Nomor penerbangan"
                                                        error={errors[`segmen.${globalIndex}.nomor_penerbangan`]}
                                                    />
                                                </td>
                                                <td className="px-2 py-2 align-top">
                                                    <SegmentInput
                                                        type="datetime-local"
                                                        value={segment.tanggal_berangkat}
                                                        onChange={(value) => ubahSegmen(segment.local_id, "tanggal_berangkat", value)}
                                                        ariaLabel="Waktu berangkat"
                                                        error={errors[`segmen.${globalIndex}.tanggal_berangkat`]}
                                                    />
                                                </td>
                                                <td className="px-2 py-2 align-top">
                                                    <SegmentInput
                                                        type="datetime-local"
                                                        value={segment.tanggal_tiba}
                                                        onChange={(value) => ubahSegmen(segment.local_id, "tanggal_tiba", value)}
                                                        ariaLabel="Waktu tiba"
                                                        error={errors[`segmen.${globalIndex}.tanggal_tiba`]}
                                                    />
                                                </td>
                                                <td className="px-2 py-2 text-center align-top">
                                                    <button
                                                        type="button"
                                                        onClick={() => hapusSegmen(segment.local_id)}
                                                        disabled={segmenAktif.length <= 1}
                                                        title="Hapus segmen"
                                                        aria-label="Hapus segmen"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {errors.segmen && (
                            <p className="border-t border-slate-100 px-4 py-2 text-xs text-red-600">
                                {errors.segmen}
                            </p>
                        )}
                    </section>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Link
                            href="/penawaran-penerbangan"
                            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg ${tema.primaryBg} px-5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 ${tema.primaryHover} disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0`}
                        >
                            <Save size={15} />
                            {processing ? "Menyimpan..." : "Simpan Penawaran"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

function SectionHeader({ number, title, tema }) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-4 py-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tema.soft} text-xs font-bold ${tema.primary}`}>
                {number}
            </span>
            <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
        </div>
    );
}

function InputField({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    required = false,
    error,
    min,
    tema,
}) {
    return (
        <div>
            <label className="mb-1.5 block text-[11px] font-medium text-slate-600">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
            </label>
            <input
                type={type}
                value={value ?? ""}
                onChange={(event) => onChange(event.target.value)}
                min={min}
                required={required}
                placeholder={placeholder}
                className={`h-10 w-full rounded-lg border bg-white px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:ring-2 ${tema.focus} ${
                    error ? "border-red-300" : "border-slate-200"
                }`}
            />
            <FieldError message={error} />
        </div>
    );
}

function SegmentInput({
    type = "text",
    value,
    onChange,
    placeholder,
    ariaLabel,
    required = false,
    error,
}) {
    return (
        <>
            <input
                type={type}
                value={value ?? ""}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={ariaLabel}
                required={required}
                className={`h-8 w-full min-w-28 rounded-md border bg-white px-2 text-[10px] text-slate-700 outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/10 ${
                    error ? "border-red-300" : "border-slate-200"
                }`}
            />
            {error && <p className="mt-1 text-[9px] text-red-600">{error}</p>}
        </>
    );
}

function FieldError({ message }) {
    if (!message) return null;

    return <p className="mt-1 text-[10px] text-red-600">{message}</p>;
}
