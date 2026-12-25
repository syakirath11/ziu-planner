import React, { useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    ArrowLeft,
    Activity,
    Plane,
    Hotel,
    Wallet,
    RotateCcw,
    Calculator,
    Info,
    CheckCircle2,
    RefreshCw,
    Download,
    FileText,
    Plus,
    Save,
    Trash2,
} from "lucide-react";

const tipeKamar = [
    { key: "quad", label: "Quad", kapasitas: 4 },
    { key: "triple", label: "Triple", kapasitas: 3 },
    { key: "double", label: "Double", kapasitas: 2 },
];

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka || 0));

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "long",
              year: "numeric",
          });
};

const normalLokasi = (lokasi) => {
    const value = String(lokasi || "").toLowerCase();

    if (["makkah", "mekkah", "mekah", "mecca"].some((x) => value.includes(x)))
        return "Makkah";

    if (["madinah", "madina", "medina"].some((x) => value.includes(x)))
        return "Madinah";

    if (value.includes("transit")) return "Transit Domestik";

    return lokasi || "-";
};

const InputNominal = ({
    value,
    onChange,
    prefix = "Rp",
    step = "any",
}) => (
    <div className="flex min-w-[130px] items-center rounded-lg border border-slate-200 bg-white transition focus-within:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--brand)]/10">
        <span className="border-r border-slate-100 px-2.5 py-2 text-xs font-semibold text-slate-400">
            {prefix}
        </span>
        <input
            type="number"
            min="0"
            step={step}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-w-0 border-0 bg-transparent px-2.5 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-0"
        />
    </div>
);

const SelectField = ({ label, value, onChange, children, hint }) => (
    <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            {label}
        </label>
        <select
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
        >
            {children}
        </select>
        {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
);

const SectionHeader = ({ title, description, icon: Icon }) => (
    <div className="mb-4 flex items-center gap-3">
        <span className="flex shrink-0 items-center justify-center text-[var(--brand)]">
            <Icon size={16} />
        </span>
        <div>
            <h2 className="text-sm font-bold text-slate-900">{title}</h2>
            {description && (
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            )}
        </div>
    </div>
);

const TableShell = ({ children }) => (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">{children}</div>
    </div>
);

const TableHead = ({ children }) => (
    <thead className="bg-[var(--brand-50)] text-xs font-semibold text-slate-600">
        {children}
    </thead>
);

const TableCell = ({ children, className = "" }) => (
    <td className={`border-b border-slate-100 px-3 py-2 ${className}`}>
        {children}
    </td>
);

export default function Show({
    perencanaan = {},
    alternatif = {},
    daftarHotel = [],
    hasilAwal = {},
    hasilSimulasi = null,
    perbandingan = null,
    inputSimulasi = {},
    riwayatId = null,
    sudahDihitung = false,
}) {
    const [komponenBaru, setKomponenBaru] = useState({
        nama_komponen: "",
        nominal: "",
    });

    const dataAwal = {
    harga_tiket: Number(alternatif?.harga_tiket ?? 0),
    kurs_sar: Number(alternatif?.kurs_sar ?? 4900),

    hotel: (alternatif?.hotel || []).map((item) => ({
        id: item.id,
        id_penawaran_hotel: "",
        periode_index: "",
        jumlah_malam: Number(item.jumlah_malam || 1),
        mata_uang: item.mata_uang || "SAR",
        harga_quad: Number(item.harga_quad || 0),
        harga_triple: Number(item.harga_triple || 0),
        harga_double: Number(item.harga_double || 0),
    })),

    komponen: (alternatif?.komponen || []).map((item) => ({
        id: item.id,
        id_komponen_biaya:
            item.id_komponen_biaya ??
            item.komponen_biaya_id ??
            null,
        jenis_input: "alternatif",
        nama_komponen: item.nama_komponen,
        kategori: item.kategori,
        satuan: item.satuan || "per_jamaah",
        mata_uang: item.mata_uang || "IDR",
        nominal: Number(item.nominal || 0),
    })),
};
    const {
        data,
        setData,
        post,
        processing,
        errors,
        setError,
        clearErrors,
        transform,
    } = useForm({
        judul_skenario:
            inputSimulasi.judul_skenario ?? "Paket Request Jamaah",
        nama_paket: inputSimulasi.nama_paket ?? "",
        harga_tiket: Number(
            inputSimulasi.harga_tiket ?? dataAwal.harga_tiket
        ),
        kurs_sar: Number(
            inputSimulasi.kurs_sar ?? dataAwal.kurs_sar
        ),
        hotel: dataAwal.hotel.map((item, index) => ({
            ...item,
            ...(inputSimulasi.hotel?.[index] || {}),
            id: item.id,
            id_penawaran_hotel:
                inputSimulasi.hotel?.[index]?.id_penawaran_hotel ?? "",
            periode_index:
                inputSimulasi.hotel?.[index]?.periode_index ?? "",
        })),
        komponen: inputSimulasi.komponen
            ? inputSimulasi.komponen.map((item) => ({ ...item }))
            : dataAwal.komponen.map((item) => ({ ...item })),
    });

    const setHotel = (index, changes) => {
        const rows = [...data.hotel];
        rows[index] = { ...rows[index], ...changes };
        setData("hotel", rows);
    };

    const pilihHotel = (index, idPenawaran) => {
        const hotelAwal = dataAwal.hotel[index];

        const pilihan = daftarHotel.find(
            (item) => String(item.id) === String(idPenawaran)
        );

        if (!pilihan) {
            setHotel(index, { ...hotelAwal });
            return;
        }

        setHotel(index, {
            id: hotelAwal.id,
            id_penawaran_hotel: pilihan.id,
            periode_index: "",
            mata_uang: pilihan.mata_uang || "SAR",
            harga_quad: 0,
            harga_triple: 0,
            harga_double: 0,
        });
    };

    const pilihPeriode = (index, periodeIndex) => {
        const hotel = data.hotel[index];

        const pilihan = daftarHotel.find(
            (item) =>
                String(item.id) === String(hotel.id_penawaran_hotel)
        );

        const periode = pilihan?.periode?.find(
            (item) => String(item.index) === String(periodeIndex)
        );

        if (!periode) {
            setHotel(index, {
                periode_index: "",
                harga_quad: 0,
                harga_triple: 0,
                harga_double: 0,
            });
            return;
        }

        setHotel(index, {
            periode_index: periodeIndex,
            mata_uang: pilihan.mata_uang || "SAR",
            harga_quad: Number(periode.quad || 0),
            harga_triple: Number(periode.triple || 0),
            harga_double: Number(periode.double || 0),
        });
    };

    const getHotelPilihan = (hotel) =>
        daftarHotel.find(
            (item) =>
                String(item.id) === String(hotel.id_penawaran_hotel)
        );

    const getHotelSesuaiLokasi = (hotelAwal) =>
        daftarHotel.filter(
            (item) =>
                normalLokasi(item.lokasi_hotel) ===
                normalLokasi(hotelAwal.jenis_lokasi)
        );

    const ubahKomponen = (index, changes) => {
        const rows = [...data.komponen];
        rows[index] = { ...rows[index], ...changes };
        setData("komponen", rows);
    };

    const tambahKomponen = () => {
        const nama = komponenBaru.nama_komponen.trim();
        const nominal = komponenBaru.nominal;

        if (!nama) {
            alert("Nama komponen harus diisi.");
            return;
        }

        if (nominal === "" || Number(nominal) < 0) {
            alert("Nominal biaya harus diisi dengan benar.");
            return;
        }

        setData("komponen", [
            ...data.komponen,
            {
                id: null,
                id_komponen_biaya: null,
                jenis_input: "manual",
                nama_komponen: nama,
                kategori: "Komponen tambahan",
                satuan: "per_jamaah",
                mata_uang: "IDR",
                nominal: Number(nominal),
            },
        ]);

        setKomponenBaru({
            nama_komponen: "",
            nominal: "",
        });
    };

    const hapusKomponen = (index) => {
        setData(
            "komponen",
            data.komponen.filter((_, i) => i !== index)
        );
    };

    const jumlahPerubahan = (() => {
        let total = 0;

        if (Number(data.harga_tiket) !== dataAwal.harga_tiket) total++;
        if (Number(data.kurs_sar) !== dataAwal.kurs_sar) total++;

        data.hotel.forEach((hotel, index) => {
            const awal = dataAwal.hotel[index];
            if (!awal) return;

            if (
                Boolean(hotel.id_penawaran_hotel) ||
                [
                    "jumlah_malam",
                    "harga_quad",
                    "harga_triple",
                    "harga_double",
                ].some(
                    (key) => Number(hotel[key]) !== Number(awal[key])
                )
            ) {
                total++;
            }
        });

        data.komponen.forEach((item) => {
            if (!item.id) {
                total++;
                return;
            }

            const awal = dataAwal.komponen.find((k) => k.id === item.id);

            if (
                awal &&
                Number(item.nominal) !== Number(awal.nominal)
            ) {
                total++;
            }
        });

        dataAwal.komponen.forEach((awal) => {
            if (!data.komponen.some((item) => item.id === awal.id)) {
                total++;
            }
        });

        return total;
    })();

    const urlSimulasi =
        `/paket/${perencanaan.id}/alternatif/${alternatif.id}/simulasi`;

    const kirimSimulasi = (simpan) => {
        clearErrors();

        // Dicek di sini supaya hasil hitung tidak hilang saat nama belum diisi.
        if (simpan && !data.nama_paket.trim()) {
            setError("nama_paket", "Isi nama paket sebelum menyimpan simulasi.");
            document.getElementById("nama-paket")?.focus();
            return;
        }

        transform((isi) => ({ ...isi, simpan }));
        post(urlSimulasi, {
            preserveScroll: true,
            onSuccess: () => {
                setTimeout(() => {
                    document
                        .getElementById("hasil-simulasi")
                        ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                        });
                }, 150);
            },
        });
    };

    const jalankanSimulasi = (e) => {
        e.preventDefault();
        kirimSimulasi(false);
    };

    const resetSimulasi = () => {
        router.get(
            urlSimulasi,
            {},
            {
                preserveScroll: true,
                preserveState: false,
                replace: true,
            }
        );
    };

    const hasilTersedia = Boolean(sudahDihitung && hasilSimulasi && perbandingan);

    const formatSelisih = (nilai) => {
        const angka = Number(nilai || 0);
        return `${angka > 0 ? "+" : ""}${formatRupiah(angka)}`;
    };

    const warnaSelisih = (nilai) =>
        Number(nilai || 0) > 0
            ? "text-red-600"
            : Number(nilai || 0) < 0
              ? "text-emerald-600"
              : "text-slate-500";

    const labelMataUang = (mu) => (mu === "IDR" ? "Rp" : mu || "SAR");

    return (
        <AdminLayout>
            <Head title={`Simulasi ${alternatif.nama_alternatif}`} />

            <div className="mx-auto max-w-7xl space-y-4 pb-8">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/paket/simulasi"
                            aria-label="Kembali ke daftar simulasi"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                        >
                            <ArrowLeft size={16} />
                        </Link>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                                Simulasi What-If
                            </p>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                Simulasi Biaya Paket
                            </h1>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">
                        <CheckCircle2 size={13} />
                        Alternatif Disetujui
                    </span>
                </header>

                <div className="flex items-start gap-3 rounded-lg border border-[var(--brand-200)] bg-[var(--brand-50)] px-4 py-3">
                    <Info size={15} className="mt-0.5 shrink-0 text-[var(--brand)]" />
                    <p className="text-[11px] leading-relaxed text-[var(--brand-dark)]">
                        Simulasi ini hanya menguji skenario biaya. Alternatif
                        paket yang telah disetujui Owner tidak akan berubah.
                    </p>
                </div>

                <div className="rounded-lg border border-slate-200 border-l-4 border-l-[#D5A447] bg-white px-4 py-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                        <span className="font-bold text-slate-900">
                            {perencanaan.nama_perencanaan ||
                                perencanaan.nama_paket ||
                                "-"}
                        </span>
                        <span className="text-slate-500">
                            {alternatif.nama_alternatif ||
                                alternatif.label ||
                                "-"}
                        </span>
                        <span className="text-slate-500">
                            {formatTanggal(perencanaan.tanggal_keberangkatan)}
                        </span>
                        {perencanaan.jumlah_jamaah && (
                            <span className="text-slate-500">
                                {perencanaan.jumlah_jamaah} jamaah
                            </span>
                        )}
                    </div>
                </div>

                <form onSubmit={jalankanSimulasi} className="space-y-4">
                    <div className="grid items-start gap-3 lg:grid-cols-2">
                <section className="rounded-lg border border-slate-200 bg-white p-4">
                    <SectionHeader
                        icon={Calculator}
                        title="Kondisi Awal (Disetujui)"
                        description="Per jamaah, sebelum perubahan"
                    />

                    <TableShell>
                        <table className="w-full min-w-[460px] text-sm">
                            <TableHead>
                                <tr>
                                    <th className="px-3 py-2 text-left">
                                        &nbsp;
                                    </th>
                                    {tipeKamar.map((t) => (
                                        <th
                                            key={t.key}
                                            className="px-3 py-2 text-right"
                                        >
                                            {t.label}
                                        </th>
                                    ))}
                                </tr>
                            </TableHead>
                            <tbody>
                                <tr>
                                    <TableCell className="text-slate-600">
                                        Total biaya
                                    </TableCell>
                                    {tipeKamar.map((t) => (
                                        <TableCell
                                            key={t.key}
                                            className="text-right font-semibold"
                                        >
                                            {formatRupiah(hasilAwal.biaya?.[t.key])}
                                        </TableCell>
                                    ))}
                                </tr>
                                <tr className="bg-slate-50">
                                    <TableCell className="font-bold text-[var(--brand)]">
                                        Harga jual
                                    </TableCell>
                                    {tipeKamar.map((t) => (
                                        <TableCell
                                            key={t.key}
                                            className="text-right font-bold text-[var(--brand)]"
                                        >
                                            {formatRupiah(hasilAwal.jual?.[t.key])}
                                        </TableCell>
                                    ))}
                                </tr>
                            </tbody>
                        </table>
                    </TableShell>
                </section>

                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <SectionHeader
                            icon={FileText}
                            title="1. Identitas & Alasan Simulasi"
                            description="Beri nama skenario agar mudah ditemukan di riwayat."
                        />
                        <div className="mb-3 flex flex-wrap gap-1.5">
                            {[
                                "Fluktuasi Kurs & Tiket",
                                "Upgrade Hotel Makkah",
                                "Penyesuaian Komponen",
                                "Permintaan Khusus Jamaah",
                            ].map((judul) => (
                                <button
                                    key={judul}
                                    type="button"
                                    onClick={() => setData("judul_skenario", judul)}
                                    className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold transition ${
                                        data.judul_skenario === judul
                                            ? "border-[var(--brand)] bg-[var(--brand-50)] text-[var(--brand)]"
                                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                    }`}
                                >
                                    {judul}
                                </button>
                            ))}
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                    Nama Skenario
                                </label>
                                <input
                                    type="text"
                                    value={data.judul_skenario}
                                    onChange={(e) =>
                                        setData("judul_skenario", e.target.value)
                                    }
                                    placeholder="Contoh: Fluktuasi Kurs SAR"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                    Nama paket
                                </label>
                                <input
                                    id="nama-paket"
                                    type="text"
                                    value={data.nama_paket}
                                    onChange={(e) =>
                                        setData("nama_paket", e.target.value)
                                    }
                                    placeholder="Contoh: Paket Request Jamaah"
                                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
                                />
                                <p className={`mt-1 text-xs ${errors.nama_paket ? "text-red-600" : "text-slate-500"}`}>
                                    {errors.nama_paket || "Wajib diisi saat menyimpan."}
                                </p>
                            </div>
                        </div>
                    </section>
                    </div>

                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <SectionHeader
                            icon={Calculator}
                            title="2. Parameter Perubahan Biaya"
                            description="Ubah data tiket, kurs SAR, hotel, atau komponen sesuai skenario."
                        />
                        <div className="space-y-4">
                    <div className="border-b border-slate-100 pb-4">
                        <SectionHeader
                            icon={Plane}
                            title="A. Tiket Pesawat & Kurs SAR"
                        />

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                    Harga tiket per jamaah
                                </label>
                                <InputNominal
                                    prefix="Rp"
                                    value={data.harga_tiket}
                                    onChange={(v) => setData("harga_tiket", v)}
                                />
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Awal: {formatRupiah(dataAwal.harga_tiket)}
                                </p>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                    Kurs SAR
                                </label>
                                <InputNominal
                                    prefix="Rp"
                                    value={data.kurs_sar}
                                    onChange={(v) => setData("kurs_sar", v)}
                                />
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Awal: {formatRupiah(dataAwal.kurs_sar)} per 1 SAR
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-slate-100 pb-4">
                        <SectionHeader
                            icon={Hotel}
                            title="B. Akomodasi Hotel (Makkah & Madinah)"
                            description="Pilih penawaran lain atau ubah harga langsung"
                        />

                        <div className="space-y-3">
                            {data.hotel.map((hotel, index) => {
                                const hotelAwal = alternatif.hotel?.[index] || {};
                                const hotelPilihan = getHotelPilihan(hotel);
                                const pilihanLokasi = getHotelSesuaiLokasi(hotelAwal);
                                const periodeTersedia = hotelPilihan?.periode || [];

                                return (
                                    <div
                                        key={hotel.id || index}
                                        className="rounded-lg border border-slate-200"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2">
                                            <p className="text-sm font-bold text-slate-800">
                                                {normalLokasi(hotelAwal.jenis_lokasi)}
                                                <span className="ml-2 text-xs font-normal text-slate-500">
                                                    {hotelAwal.nama_hotel || "-"} ·{" "}
                                                    {hotelAwal.nama_vendor || "-"}
                                                </span>
                                            </p>

                                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                                                {hotel.mata_uang || "SAR"}
                                            </span>
                                        </div>

                                        <div className="space-y-3 p-3">
                                            <div className="grid gap-3 md:grid-cols-2">
                                                <SelectField
                                                    label="Penawaran hotel"
                                                    value={hotel.id_penawaran_hotel}
                                                    onChange={(v) => pilihHotel(index, v)}
                                                >
                                                    <option value="">
                                                        Gunakan hotel awal
                                                    </option>
                                                    {pilihanLokasi.map((item) => (
                                                        <option key={item.id} value={item.id}>
                                                            {item.nama_vendor || "Vendor tidak tercantum"}{" "}
                                                            — {item.nama_hotel || "Nama hotel tidak tercantum"}
                                                        </option>
                                                    ))}
                                                </SelectField>

                                                <SelectField
                                                    label="Periode"
                                                    value={hotel.periode_index}
                                                    onChange={(v) => pilihPeriode(index, v)}
                                                >
                                                    <option value="">
                                                        {hotelPilihan ? "Pilih periode" : "Hotel awal"}
                                                    </option>
                                                    {periodeTersedia.map((p) => (
                                                        <option key={p.index} value={p.index}>
                                                            {p.label}
                                                        </option>
                                                    ))}
                                                </SelectField>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                                                <div>
                                                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                                                        Jumlah malam
                                                    </label>
                                                    <InputNominal
                                                        prefix="Malam"
                                                        step="1"
                                                        value={hotel.jumlah_malam}
                                                        onChange={(v) =>
                                                            setHotel(index, { jumlah_malam: v })
                                                        }
                                                    />
                                                </div>

                                                {tipeKamar.map((t) => (
                                                    <div key={t.key}>
                                                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                                                            {t.label} ({t.kapasitas} jamaah) / malam
                                                        </label>
                                                        <InputNominal
                                                            prefix={labelMataUang(hotel.mata_uang)}
                                                            value={hotel[`harga_${t.key}`]}
                                                            onChange={(v) =>
                                                                setHotel(index, {
                                                                    [`harga_${t.key}`]: v,
                                                                })
                                                            }
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {data.hotel.length === 0 && (
                                <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                                    Tidak ada data hotel pada alternatif ini.
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <SectionHeader
                                icon={Wallet}
                                title="C. Komponen Biaya Operasional"
                                description={`${data.komponen.length} komponen · tambah atau hapus hanya berlaku di simulasi`}
                            />
                        </div>

                        <div className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                    Tambah komponen
                                </label>
                                <input
                                    type="text"
                                    value={komponenBaru.nama_komponen}
                                    onChange={(e) =>
                                        setKomponenBaru({
                                            ...komponenBaru,
                                            nama_komponen: e.target.value,
                                        })
                                    }
                                    placeholder="Contoh: Transportasi tambahan"
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/10"
                                />
                            </div>

                            <InputNominal
                                prefix="Rp"
                                value={komponenBaru.nominal}
                                onChange={(v) =>
                                    setKomponenBaru({ ...komponenBaru, nominal: v })
                                }
                            />

                            <button
                                type="button"
                                onClick={tambahKomponen}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-600)]"
                            >
                                <Plus size={15} />
                                Tambah
                            </button>
                        </div>

                        <div className="mt-3">
                            {data.komponen.length > 0 ? (
                                <TableShell>
                                    <table className="w-full min-w-[480px] text-sm">
                                        <TableHead>
                                            <tr>
                                                <th className="px-3 py-2 text-left">Komponen</th>
                                                <th className="px-3 py-2 text-left">Nominal</th>
                                                <th className="px-3 py-2 text-center">Hapus</th>
                                            </tr>
                                        </TableHead>
                                        <tbody>
                                            {data.komponen.map((item, index) => {
                                                const awal = dataAwal.komponen.find(
                                                    (k) => k.id && k.id === item.id
                                                );

                                                return (
                                                    <tr
                                                        key={item.id || `manual-${index}`}
                                                        className={
                                                            item.jenis_input === "manual"
                                                                ? "bg-slate-50"
                                                                : "hover:bg-slate-50"
                                                        }
                                                    >
                                                        <TableCell>
                                                            <p className="font-semibold text-slate-700">
                                                                {item.nama_komponen || `Komponen ${index + 1}`}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400">
                                                                {item.jenis_input === "manual"
                                                                    ? "Komponen tambahan"
                                                                    : item.kategori || "Komponen alternatif"}
                                                                {item.satuan === "per_grup" ? " · per grup" : ""}
                                                            </p>
                                                        </TableCell>

                                                        <TableCell>
                                                            <InputNominal
                                                                prefix={item.mata_uang === "SAR" ? "SAR" : "Rp"}
                                                                value={item.nominal}
                                                                onChange={(v) =>
                                                                    ubahKomponen(index, { nominal: v })
                                                                }
                                                            />
                                                            {awal &&
                                                                Number(awal.nominal) !== Number(item.nominal) && (
                                                                    <p className="mt-1 text-[11px] text-slate-400">
                                                                        Awal: {Number(awal.nominal).toLocaleString("id-ID")}
                                                                    </p>
                                                                )}
                                                        </TableCell>

                                                        <TableCell className="text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() => hapusKomponen(index)}
                                                                title="Hapus komponen dari simulasi"
                                                                className="inline-flex items-center justify-center rounded-lg border border-red-100 p-1.5 text-red-600 hover:bg-red-50"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </TableCell>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </TableShell>
                            ) : (
                                <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
                                    Belum ada komponen biaya.
                                </p>
                            )}
                        </div>
                    </div>
                        </div>
                    </section>

                    {Object.keys(errors).length > 0 && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                            <p className="mb-1 text-sm font-bold text-red-700">
                                Periksa kembali input simulasi:
                            </p>
                            <ul className="space-y-0.5 text-sm text-red-600">
                                {Object.entries(errors).map(([key, message]) => (
                                    <li key={key}>• {message}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="sticky bottom-3 z-10 flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-lg sm:flex-row sm:items-center">
                        <p className="text-sm text-slate-500">
                            {jumlahPerubahan > 0 ? (
                                <>
                                    <span className="font-semibold text-slate-800">
                                        {jumlahPerubahan} perubahan
                                    </span>{" "}
                                    dari data awal.
                                </>
                            ) : (
                                "Belum ada perubahan dari data awal."
                            )}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={resetSimulasi}
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                            >
                                <RotateCcw size={15} />
                                Reset ke Awal
                            </button>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-600)] disabled:opacity-60"
                            >
                                {processing ? (
                                    <>
                                        <RefreshCw size={15} className="animate-spin" />
                                        Menghitung...
                                    </>
                                ) : (
                                    <>
                                        <Calculator size={15} />
                                        Hitung Simulasi
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                {hasilTersedia && (
                    <section
                        id="hasil-simulasi"
                        className="scroll-mt-6 rounded-lg border border-slate-200 bg-white p-4 sm:p-5"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <SectionHeader
                                icon={Activity}
                                title="3. Hasil Simulasi"
                                description="Ringkasan biaya dan harga jual per jamaah."
                            />
                            {riwayatId && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-700">
                                    <CheckCircle2 size={11} />
                                    Tersimpan di Riwayat
                                </span>
                            )}
                        </div>

                        <TableShell>
                            <table className="w-full min-w-[560px] text-sm">
                                <TableHead>
                                    <tr>
                                        <th className="px-3 py-2 text-left">Tipe Kamar</th>
                                        <th className="px-3 py-2 text-right">Total Biaya Simulasi</th>
                                        <th className="px-3 py-2 text-right">Harga Jual Simulasi</th>
                                    </tr>
                                </TableHead>
                                <tbody>
                                    {tipeKamar.map((t) => {
                                        const h = perbandingan[t.key] || {};

                                        return (
                                            <tr key={t.key} className="hover:bg-slate-50">
                                                <TableCell>
                                                    <p className="font-bold text-slate-700">
                                                        {t.label}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400">
                                                        {t.kapasitas} jamaah per kamar
                                                    </p>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <p className="font-bold text-slate-800">
                                                        {formatRupiah(h.biaya_simulasi)}
                                                    </p>
                                                    <p className="mt-0.5 text-[9px] text-slate-400">
                                                        Awal {formatRupiah(h.biaya_awal)} ·{" "}
                                                        <span className={warnaSelisih(h.selisih_biaya)}>
                                                            Selisih {formatSelisih(h.selisih_biaya)}
                                                        </span>
                                                    </p>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <p className="font-bold text-[var(--brand)]">
                                                        {formatRupiah(h.harga_jual_simulasi)}
                                                    </p>
                                                    <p className="mt-0.5 text-[9px] text-slate-400">
                                                        Awal {formatRupiah(h.harga_jual_awal)} ·{" "}
                                                        <span className={warnaSelisih(h.selisih_harga_jual)}>
                                                            Selisih {formatSelisih(h.selisih_harga_jual)}
                                                        </span>
                                                    </p>
                                                </TableCell>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </TableShell>

                        <div className="mt-3 flex flex-col justify-between gap-3 rounded-lg bg-[var(--brand-50)] p-3 sm:flex-row sm:items-center">
                            <div>
                                <p className="text-sm font-bold text-[var(--brand)]">
                                    {riwayatId
                                        ? "Hasil simulasi sudah tersimpan"
                                        : "Hasil simulasi belum disimpan"}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {riwayatId
                                        ? "Buka riwayat untuk melihat skenario ini kembali atau buat brosur."
                                        : "Simpan jika hasilnya sudah sesuai permintaan jamaah. Brosur bisa dibuat setelah disimpan."}
                                </p>
                            </div>

                            {riwayatId ? (
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href="/paket/riwayat-simulasi"
                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--brand)]/20 bg-white px-3 py-2 text-xs font-semibold text-[var(--brand)] transition hover:bg-slate-50"
                                    >
                                        Lihat Riwayat
                                    </Link>
                                    <a
                                        href={`/paket/riwayat-simulasi/${riwayatId}/brosur`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        <Download size={14} />
                                        Buat Brosur
                                    </a>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => kirimSimulasi(true)}
                                    disabled={processing || jumlahPerubahan === 0}
                                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-600)] disabled:opacity-50"
                                >
                                    <Save size={15} />
                                    Simpan ke Riwayat
                                </button>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}