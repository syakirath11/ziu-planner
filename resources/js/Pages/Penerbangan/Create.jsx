
import React, { useEffect, useMemo } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    ArrowLeft,
    Plane,
    CalendarDays,
    Users,
    Clock,
    Ticket,
    Wallet,
    Plus,
    Trash2,
    Save,
    Route,
    PlaneTakeoff,
    PlaneLanding,
    Info,
    ArrowRight,
    RotateCcw,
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
    const { data, setData, post, processing, errors } = useForm({
        nama_maskapai: "",
        kode_penawaran: "",
        tanggal_keberangkatan: "",
        tanggal_kepulangan: "",
        durasi_hari: "",
        jumlah_seat: "",
        harga_tiket: "",
        berlaku_sampai: "",
        catatan: "",
        segmen: [
            buatSegmen("pergi"),
            buatSegmen("pulang"),
        ],
    });

    // Durasi otomatis berdasarkan tanggal utama.
    useEffect(() => {
        const durasi = hitungDurasi(
            data.tanggal_keberangkatan,
            data.tanggal_kepulangan
        );

        if (String(data.durasi_hari) !== String(durasi)) {
            setData("durasi_hari", durasi);
        }
    }, [
        data.tanggal_keberangkatan,
        data.tanggal_kepulangan,
    ]);

    // Daftar segmen pergi.
    const segmenPergi = useMemo(
        () =>
            data.segmen
                .filter((item) => item.jenis_perjalanan === "pergi")
                .sort((a, b) => a.urutan - b.urutan),
        [data.segmen]
    );

    // Daftar segmen pulang.
    const segmenPulang = useMemo(
        () =>
            data.segmen
                .filter((item) => item.jenis_perjalanan === "pulang")
                .sort((a, b) => a.urutan - b.urutan),
        [data.segmen]
    );

    // Mengubah data segmen.
    const ubahSegmen = (localId, field, value) => {
        setData(
            "segmen",
            data.segmen.map((item) =>
                item.local_id === localId
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    // Menambahkan segmen baru.
    const tambahSegmen = (jenis) => {
        const daftar = data.segmen
            .filter((item) => item.jenis_perjalanan === jenis)
            .sort((a, b) => a.urutan - b.urutan);

        const terakhir = daftar[daftar.length - 1];

        const segmenBaru = buatSegmen(
            jenis,
            daftar.length + 1,
            terakhir?.bandara_tujuan || ""
        );

        setData("segmen", [...data.segmen, segmenBaru]);
    };

    // Menghapus segmen dan menyusun ulang urutannya.
    const hapusSegmen = (localId) => {
        const target = data.segmen.find(
            (item) => item.local_id === localId
        );

        if (!target) return;

        const jumlahJenis = data.segmen.filter(
            (item) => item.jenis_perjalanan === target.jenis_perjalanan
        ).length;

        // Setiap perjalanan harus memiliki minimal satu segmen.
        if (jumlahJenis <= 1) return;

        const updated = data.segmen.filter(
            (item) => item.local_id !== localId
        );

        const hasil = updated.map((item) => ({ ...item }));

        ["pergi", "pulang"].forEach((jenis) => {
            const daftar = hasil
                .filter((item) => item.jenis_perjalanan === jenis)
                .sort((a, b) => a.urutan - b.urutan);

            daftar.forEach((item, index) => {
                item.urutan = index + 1;
            });
        });

        setData("segmen", hasil);
    };

    // Menyusun rute untuk ringkasan.
    const getRoute = (daftar) => {
        if (!daftar.length) return [];

        const hasil = [daftar[0].bandara_asal];

        daftar.forEach((item) => {
            hasil.push(item.bandara_tujuan);
        });

        return hasil.filter(Boolean);
    };

    const routePergi = getRoute(segmenPergi);
    const routePulang = getRoute(segmenPulang);

    // Mengirim data tanpa local_id.
    const submit = (e) => {
        e.preventDefault();

        post("/penawaran-penerbangan", {
            transform: (formData) => ({
                ...formData,
                segmen: formData.segmen.map(
                    ({ local_id, ...item }) => item
                ),
            }),
        });
    };

    return (
        <AdminLayout>
            <Head title="Tambah Penawaran Penerbangan" />

            <div className="mx-auto max-w-6xl space-y-6 pb-10">

                {/* HEADER */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <Link
                            href="/penawaran-penerbangan"
                            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={19} />
                        </Link>

                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
                                    <Plane size={19} />
                                </span>

                                <h1 className="text-xl font-bold text-slate-800">
                                    Tambah Penawaran Penerbangan
                                </h1>
                            </div>

                            <p className="mt-1 text-sm text-slate-500">
                                Masukkan informasi penawaran maskapai dan rute perjalanan.
                            </p>
                        </div>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* INFORMASI PENAWARAN */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <SectionHeader
                            icon={<Ticket size={19} />}
                            title="Informasi Penawaran"
                            subtitle="Identitas maskapai, periode perjalanan, dan harga tiket."
                        />

                        <div className="grid gap-5 p-5 md:grid-cols-2">
                            <InputField
                                label="Nama Maskapai"
                                required
                                value={data.nama_maskapai}
                                onChange={(value) =>
                                    setData("nama_maskapai", value)
                                }
                                placeholder="Contoh: Garuda Indonesia"
                                error={errors.nama_maskapai}
                            />

                            <InputField
                                label="Kode Penawaran"
                                value={data.kode_penawaran}
                                onChange={(value) =>
                                    setData("kode_penawaran", value)
                                }
                                placeholder="Contoh: GRD-2026-001"
                                error={errors.kode_penawaran}
                            />

                            <InputField
                                label="Jumlah Seat"
                                required
                                type="number"
                                min="1"
                                value={data.jumlah_seat}
                                onChange={(value) =>
                                    setData("jumlah_seat", value)
                                }
                                placeholder="Masukkan jumlah seat"
                                icon={<Users size={16} />}
                                error={errors.jumlah_seat}
                            />

                            <InputField
                                label="Harga Tiket per Jamaah (Rp)"
                                required
                                type="number"
                                min="0"
                                value={data.harga_tiket}
                                onChange={(value) =>
                                    setData("harga_tiket", value)
                                }
                                placeholder="Contoh: 12500000"
                                icon={<Wallet size={16} />}
                                error={errors.harga_tiket}
                            />

                            <InputField
                                label="Tanggal Keberangkatan"
                                required
                                type="date"
                                value={data.tanggal_keberangkatan}
                                onChange={(value) =>
                                    setData("tanggal_keberangkatan", value)
                                }
                                error={errors.tanggal_keberangkatan}
                            />

                            <InputField
                                label="Tanggal Kepulangan"
                                required
                                type="date"
                                min={data.tanggal_keberangkatan || undefined}
                                value={data.tanggal_kepulangan}
                                onChange={(value) =>
                                    setData("tanggal_kepulangan", value)
                                }
                                error={errors.tanggal_kepulangan}
                            />

                            {/* DURASI OTOMATIS */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Durasi Perjalanan
                                </label>

                                <div className="flex h-11 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3">
                                    <div className="flex items-center gap-2 text-slate-500">
                                        <Clock size={16} />
                                        <span className="text-sm">
                                            {data.durasi_hari
                                                ? `${data.durasi_hari} hari`
                                                : "Belum dihitung"}
                                        </span>
                                    </div>

                                    <span className="text-xs font-medium text-emerald-600">
                                        Otomatis
                                    </span>
                                </div>

                                <p className="mt-1.5 text-xs text-slate-400">
                                    Dihitung dari tanggal keberangkatan hingga kepulangan.
                                </p>
                            </div>

                            <InputField
                                label="Berlaku Sampai"
                                type="date"
                                value={data.berlaku_sampai}
                                onChange={(value) =>
                                    setData("berlaku_sampai", value)
                                }
                                error={errors.berlaku_sampai}
                            />
                        </div>
                    </section>

                    {/* PERJALANAN PERGI */}
                    <SegmentSection
                        title="Perjalanan Pergi"
                        subtitle="Rute keberangkatan dari kota asal menuju tujuan."
                        icon={<PlaneTakeoff size={19} />}
                        type="pergi"
                        segments={segmenPergi}
                        errors={errors}
                        onAdd={() => tambahSegmen("pergi")}
                        onRemove={hapusSegmen}
                        onChange={ubahSegmen}
                    />

                    {/* PERJALANAN PULANG */}
                    <SegmentSection
                        title="Perjalanan Pulang"
                        subtitle="Rute kepulangan dari tujuan menuju kota asal."
                        icon={<PlaneLanding size={19} />}
                        type="pulang"
                        segments={segmenPulang}
                        errors={errors}
                        onAdd={() => tambahSegmen("pulang")}
                        onRemove={hapusSegmen}
                        onChange={ubahSegmen}
                    />

                    {/* RINGKASAN RUTE */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <SectionHeader
                            icon={<Route size={19} />}
                            title="Ringkasan Rute Penerbangan"
                            subtitle="Gambaran jalur penerbangan berdasarkan segmen yang dimasukkan."
                        />

                        <div className="grid gap-4 p-5 md:grid-cols-2">
                            <RouteSummary
                                title="Rute Pergi"
                                route={routePergi}
                                transit={Math.max(segmenPergi.length - 1, 0)}
                                color="amber"
                            />

                            <RouteSummary
                                title="Rute Pulang"
                                route={routePulang}
                                transit={Math.max(segmenPulang.length - 1, 0)}
                                color="slate"
                            />
                        </div>
                    </section>

                    {/* CATATAN */}
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <SectionHeader
                            icon={<Info size={19} />}
                            title="Catatan Penawaran"
                            subtitle="Informasi tambahan atau ketentuan dari maskapai."
                        />

                        <div className="p-5">
                            <textarea
                                rows="4"
                                value={data.catatan}
                                onChange={(e) =>
                                    setData("catatan", e.target.value)
                                }
                                placeholder="Contoh: Harga dapat berubah sewaktu-waktu, ketentuan bagasi, atau informasi lainnya..."
                                className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 ${
                                    errors.catatan
                                        ? "border-red-300"
                                        : "border-slate-200"
                                }`}
                            />

                            {errors.catatan && (
                                <p className="mt-1.5 text-xs text-red-500">
                                    {errors.catatan}
                                </p>
                            )}
                        </div>
                    </section>

                    {/* INFORMASI PENGISIAN */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                        <Info
                            size={18}
                            className="mt-0.5 shrink-0 text-blue-600"
                        />

                        <div className="text-xs leading-relaxed text-blue-800">
                            <p className="font-semibold">
                                Informasi pengisian
                            </p>

                            <p className="mt-1">
                                Bandara asal dan tujuan wajib diisi.
                                Nomor penerbangan serta tanggal dan waktu
                                pada setiap segmen bersifat opsional apabila
                                informasi tersebut belum tersedia dari maskapai.
                            </p>
                        </div>
                    </div>

                    {/* TOMBOL */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href="/penawaran-penerbangan"
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                            <RotateCcw size={16} />
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#10243A] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#193957] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={17} />
                            {processing
                                ? "Menyimpan..."
                                : "Simpan Penawaran"}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

/* =========================================================
   HEADER SECTION
========================================================= */

function SectionHeader({ icon, title, subtitle }) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
            <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
                {icon}
            </div>

            <div>
                <h2 className="font-semibold text-slate-800">
                    {title}
                </h2>

                <p className="text-xs text-slate-500">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   INPUT FIELD
========================================================= */

function InputField({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    required = false,
    error,
    icon,
    min,
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">*</span>
                )}
            </label>

            <div className="relative">
                {icon && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {icon}
                    </span>
                )}

                <input
                    type={type}
                    value={value ?? ""}
                    min={min}
                    required={required}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 ${
                        icon ? "pl-10" : ""
                    } ${
                        error ? "border-red-300" : "border-slate-200"
                    }`}
                />
            </div>

            {error && (
                <p className="mt-1.5 text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
}

/* =========================================================
   SEGMEN PERJALANAN
========================================================= */

function SegmentSection({
    title,
    subtitle,
    icon,
    type,
    segments,
    errors,
    onAdd,
    onRemove,
    onChange,
}) {
    const isPergi = type === "pergi";

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div
                        className={`rounded-xl p-2 ${
                            isPergi
                                ? "bg-amber-50 text-amber-600"
                                : "bg-slate-100 text-slate-700"
                        }`}
                    >
                        {icon}
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            {title}
                        </h2>

                        <p className="text-xs text-slate-500">
                            {subtitle}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                >
                    <Plus size={15} />
                    Tambah Segmen
                </button>
            </div>

            <div className="space-y-4 p-5">
                {segments.map((item, index) => (
                    <div key={item.local_id}>
                        <div className="overflow-hidden rounded-xl border border-slate-200">
                            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#10243A] text-xs font-bold text-white">
                                        {index + 1}
                                    </span>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-700">
                                            {index === 0
                                                ? "Penerbangan Awal"
                                                : `Segmen ${index + 1}`}
                                        </p>

                                        <p className="text-[11px] text-slate-400">
                                            {index === 0
                                                ? "Rute awal perjalanan"
                                                : "Penerbangan lanjutan / transit"}
                                        </p>
                                    </div>
                                </div>

                                {segments.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onRemove(item.local_id)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
                                    >
                                        <Trash2 size={14} />
                                        Hapus
                                    </button>
                                )}
                            </div>

                            <div className="grid gap-4 p-4 md:grid-cols-2">
                                <InputField
                                    label="Bandara Asal"
                                    required
                                    value={item.bandara_asal}
                                    onChange={(value) =>
                                        onChange(
                                            item.local_id,
                                            "bandara_asal",
                                            value.toUpperCase()
                                        )
                                    }
                                    placeholder="Contoh: PLM"
                                    error={
                                        errors[
                                            `segmen.${dataIndex(segments, item)}.bandara_asal`
                                        ]
                                    }
                                />

                                <InputField
                                    label="Bandara Tujuan"
                                    required
                                    value={item.bandara_tujuan}
                                    onChange={(value) =>
                                        onChange(
                                            item.local_id,
                                            "bandara_tujuan",
                                            value.toUpperCase()
                                        )
                                    }
                                    placeholder="Contoh: JED"
                                    error={
                                        errors[
                                            `segmen.${dataIndex(segments, item)}.bandara_tujuan`
                                        ]
                                    }
                                />

                                <InputField
                                    label="Nomor Penerbangan (Opsional)"
                                    value={item.nomor_penerbangan}
                                    onChange={(value) =>
                                        onChange(
                                            item.local_id,
                                            "nomor_penerbangan",
                                            value
                                        )
                                    }
                                    placeholder="Contoh: GA-123"
                                />

                                <div className="hidden md:block" />

                                <InputField
                                    label="Tanggal dan Waktu Berangkat (Opsional)"
                                    type="datetime-local"
                                    value={item.tanggal_berangkat}
                                    onChange={(value) =>
                                        onChange(
                                            item.local_id,
                                            "tanggal_berangkat",
                                            value
                                        )
                                    }
                                    error={
                                        errors[
                                            `segmen.${dataIndex(segments, item)}.tanggal_berangkat`
                                        ]
                                    }
                                />

                                <InputField
                                    label="Tanggal dan Waktu Tiba (Opsional)"
                                    type="datetime-local"
                                    value={item.tanggal_tiba}
                                    onChange={(value) =>
                                        onChange(
                                            item.local_id,
                                            "tanggal_tiba",
                                            value
                                        )
                                    }
                                    error={
                                        errors[
                                            `segmen.${dataIndex(segments, item)}.tanggal_tiba`
                                        ]
                                    }
                                />
                            </div>
                        </div>

                        {index < segments.length - 1 && (
                            <div className="flex items-center gap-2 py-3 pl-5">
                                <div className="h-5 border-l-2 border-dashed border-amber-300" />
                                <span className="text-xs font-medium text-amber-700">
                                    Transit / penerbangan lanjutan
                                </span>
                            </div>
                        )}
                    </div>
                ))}

                {errors.segmen && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                        {errors.segmen}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                        <Plane size={14} />
                        {segments.length} segmen penerbangan
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <Route size={14} />
                        {Math.max(segments.length - 1, 0)} transit
                    </span>
                </div>
            </div>
        </section>
    );
}

// Menghitung posisi item di antara seluruh segmen yang dikirim.
function dataIndex(segments, item) {
    // Segmen sudah dikelompokkan berdasarkan jenis perjalanan.
    // Posisi global ditentukan dari urutan dan jenisnya di form.
    // Nilai index error akan ditangani juga oleh validasi server.
    return item._formIndex ?? segments.indexOf(item);
}

/* =========================================================
   RINGKASAN RUTE
========================================================= */

function RouteSummary({ title, route, transit, color }) {
    const isAmber = color === "amber";

    return (
        <div className="rounded-xl border border-slate-200 p-4">
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">
                    {title}
                </p>

                <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        isAmber
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                    }`}
                >
                    {transit} Transit
                </span>
            </div>

            {route.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                    {route.map((airport, index) => (
                        <React.Fragment key={`${airport}-${index}`}>
                            <span
                                className={`rounded-lg px-3 py-2 text-sm font-bold ${
                                    isAmber
                                        ? "bg-amber-50 text-amber-800"
                                        : "bg-slate-100 text-slate-700"
                                }`}
                            >
                                {airport || "?"}
                            </span>

                            {index < route.length - 1 && (
                                <ArrowRight
                                    size={15}
                                    className="text-slate-400"
                                />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            ) : (
                <p className="text-xs text-slate-400">
                    Rute belum diisi.
                </p>
            )}

            <p className="mt-3 text-xs text-slate-400">
                {route.length > 1
                    ? `${route.length - 1} jalur penerbangan`
                    : "Menunggu informasi rute"}
            </p>
        </div>
    );
}
