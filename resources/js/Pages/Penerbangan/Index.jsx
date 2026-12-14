import { useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "../../Layouts/AdminLayout";
import {
    Eye,
    Pencil,
    Plane,
    Plus,
    Search,
    SlidersHorizontal,
    Trash2,
} from "lucide-react";

const formatTanggal = (value) => {
    if (!value) return "-";

    const tanggal = String(value).split(/[T ]/)[0];
    const [tahun, bulan, hari] = tanggal.split("-");
    const namaBulan = [
        "Januari", "Februari", "Maret", "April",
        "Mei", "Juni", "Juli", "Agustus",
        "September", "Oktober", "November", "Desember",
    ];

    if (!tahun || !bulan || !hari) return value;

    return `${parseInt(hari, 10)} ${namaBulan[parseInt(bulan, 10) - 1]} ${tahun}`;
};

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);

const getSegments = (item, type) =>
    (item.segmen_penerbangan || [])
        .filter((segment) => segment.jenis_perjalanan === type)
        .sort((a, b) => Number(a.urutan) - Number(b.urutan));

const getNamaLokasi = (segment, type) => {
    if (type === "asal") {
        return (
            segment.nama_bandara_asal ||
            segment.bandara_asal ||
            segment.kota_asal ||
            segment.lokasi_asal ||
            segment.asal ||
            "-"
        );
    }

    return (
        segment.nama_bandara_tujuan ||
        segment.bandara_tujuan ||
        segment.kota_tujuan ||
        segment.lokasi_tujuan ||
        segment.tujuan ||
        "-"
    );
};

const getRouteText = (segments) => {
    if (!segments.length) return "-";

    return [
        getNamaLokasi(segments[0], "asal"),
        ...segments.map((segment) => getNamaLokasi(segment, "tujuan")),
    ].join(" → ");
};

const getInfoTransit = (segments) => {
    if (!segments.length) return "Belum tersedia";
    if (segments.length === 1) return "Langsung";

    let tanggalTidakLengkap = false;

    for (let index = 0; index < segments.length - 1; index += 1) {
        const tanggalTiba = String(segments[index].tanggal_tiba || "").match(
            /^\d{4}-\d{2}-\d{2}/
        )?.[0];
        const tanggalBerangkat = String(
            segments[index + 1].tanggal_berangkat || ""
        ).match(/^\d{4}-\d{2}-\d{2}/)?.[0];

        if (!tanggalTiba || !tanggalBerangkat) {
            tanggalTidakLengkap = true;
        } else if (tanggalTiba !== tanggalBerangkat) {
            return "Menginap";
        }
    }

    return tanggalTidakLengkap ? "Belum diketahui" : "Tidak menginap";
};

const getTransitBadgeStyle = (status) => {
    if (status === "Menginap") return "bg-amber-50 text-amber-700";
    if (status === "Tidak menginap" || status === "Langsung") {
        return "bg-emerald-50 text-emerald-700";
    }

    return "bg-slate-100 text-slate-600";
};

const getTanggalBerangkat = (item, segments) =>
    segments[0]?.tanggal_berangkat || item.tanggal_keberangkatan;

const getTanggalPulang = (item, segments) =>
    segments[segments.length - 1]?.tanggal_tiba || item.tanggal_kepulangan;

export default function Index({ penawaran = [] }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";
    const isOwner = ["owner", "pemilik"].includes(
        String(auth?.user?.role || "").toLowerCase()
    );
    const [search, setSearch] = useState("");
    const [maskapai, setMaskapai] = useState("semua");
    const [rute, setRute] = useState("semua");

    const opsiMaskapai = useMemo(
        () =>
            [...new Set(penawaran.map((item) => item.nama_maskapai).filter(Boolean))]
                .sort((a, b) => a.localeCompare(b)),
        [penawaran]
    );

    const opsiRute = useMemo(
        () =>
            [...new Set(
                penawaran
                    .map((item) => getRouteText(getSegments(item, "pergi")))
                    .filter((value) => value !== "-")
            )].sort((a, b) => a.localeCompare(b)),
        [penawaran]
    );

    const filteredPenawaran = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return penawaran.filter((item) => {
            const pergi = getSegments(item, "pergi");
            const pulang = getSegments(item, "pulang");
            const routePergi = getRouteText(pergi);
            const routePulang = getRouteText(pulang);
            const nomorPenerbangan = [...pergi, ...pulang]
                .map((segment) => segment.nomor_penerbangan || "")
                .join(" ");

            const cocokSearch =
                !keyword ||
                (item.nama_maskapai || "").toLowerCase().includes(keyword) ||
                routePergi.toLowerCase().includes(keyword) ||
                routePulang.toLowerCase().includes(keyword) ||
                nomorPenerbangan.toLowerCase().includes(keyword);

            return (
                cocokSearch &&
                (maskapai === "semua" || item.nama_maskapai === maskapai) &&
                (rute === "semua" || routePergi === rute)
            );
        });
    }, [penawaran, search, maskapai, rute]);

    const handleDelete = (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus penawaran ini?")) {
            router.delete(`/penawaran-penerbangan/${id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AdminLayout title="Penawaran Penerbangan">
            <Head title="Penawaran Penerbangan" />

            <div className="space-y-4 pb-8">
                <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-5 text-white shadow-md sm:px-6">
                    <span className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border-[20px] border-white/[0.04]" />
                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent shadow-inner">
                                <Plane size={24} />
                            </span>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                    Data Penerbangan
                                </p>
                                <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                    Penawaran Penerbangan
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Kelola jadwal, rute, kapasitas, dan harga maskapai.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                            <span className="rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/85">
                                {penawaran.length} penawaran
                            </span>
                            {isAdmin && (
                                <Link
                                    href="/penawaran-penerbangan/tambah"
                                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-admin-dark shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 hover:shadow-md"
                                >
                                    <Plus size={16} />
                                    Tambah Penawaran
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <SlidersHorizontal size={14} className={isOwner ? "text-primary" : "text-admin-primary"} />
                        Cari dan filter
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative min-w-0 flex-1">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari maskapai atau rute..."
                                aria-label="Cari maskapai atau rute"
                                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[var(--banner,#10243A)] focus:bg-white focus:ring-2 focus:ring-[var(--banner,#10243A)]/10 sm:min-w-56"
                            />
                        </div>

                        <select
                            value={maskapai}
                            onChange={(event) => setMaskapai(event.target.value)}
                            aria-label="Filter maskapai"
                            className="h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-600 outline-none transition focus:border-[var(--banner,#10243A)] focus:bg-white"
                        >
                            <option value="semua">Semua Maskapai</option>
                            {opsiMaskapai.map((nama) => (
                                <option key={nama} value={nama}>{nama}</option>
                            ))}
                        </select>

                        <select
                            value={rute}
                            onChange={(event) => setRute(event.target.value)}
                            aria-label="Filter rute"
                            className="h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-600 outline-none transition focus:border-[var(--banner,#10243A)] focus:bg-white"
                        >
                            <option value="semua">Semua Rute</option>
                            {opsiRute.map((namaRute) => (
                                <option key={namaRute} value={namaRute}>{namaRute}</option>
                            ))}
                        </select>
                    </div>

                </section>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3.5">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Daftar Penawaran
                        </h2>
                        <p className="text-xs text-slate-500">
                            {filteredPenawaran.length} penawaran
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1040px] text-left text-xs">
                            <thead className="bg-white text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-3 py-3">Maskapai</th>
                                    <th className="px-3 py-3">Rute</th>
                                    <th className="px-3 py-3">Transit</th>
                                    <th className="px-3 py-3">Berangkat</th>
                                    <th className="px-3 py-3">Pulang</th>
                                    <th className="px-3 py-3">Durasi</th>
                                    <th className="px-3 py-3">Seat</th>
                                    <th className="px-3 py-3">Harga Tiket</th>
                                    <th className="px-3 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredPenawaran.length > 0 ? (
                                    filteredPenawaran.map((item) => {
                                        const pergi = getSegments(item, "pergi");
                                        const pulang = getSegments(item, "pulang");

                                        return (
                                        <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                                            <td className="px-3 py-3">
                                                <div className="flex items-center gap-2.5">
                                                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isOwner ? "bg-primary-container text-primary" : "bg-admin text-admin-primary"}`}>
                                                        <Plane size={15} />
                                                    </span>
                                                    <span className="font-semibold text-slate-800">
                                                        {item.nama_maskapai || "-"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="max-w-64 px-3 py-3">
                                                <p className="truncate font-medium text-slate-700">
                                                    {getRouteText(pergi)}
                                                </p>
                                                <p className="mt-1 text-[10px] text-slate-400">
                                                    {pergi.map((segment) => segment.nomor_penerbangan).filter(Boolean).join(" · ") || "Nomor penerbangan belum tersedia"}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-[10px] text-slate-600">
                                                {[
                                                    ["Pergi", getInfoTransit(pergi)],
                                                    ["Pulang", getInfoTransit(pulang)],
                                                ].map(([label, status]) => (
                                                    <p key={label} className={label === "Pulang" ? "mt-1" : ""}>
                                                        <span className="mr-1 text-slate-400">{label}</span>
                                                        <span className={`inline-flex rounded-full px-2 py-0.5 font-medium ${getTransitBadgeStyle(status)}`}>
                                                            {status}
                                                        </span>
                                                    </p>
                                                ))}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                {formatTanggal(getTanggalBerangkat(item, pergi))}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                {formatTanggal(getTanggalPulang(item, pulang))}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                {item.durasi_hari ? `${item.durasi_hari} Hari` : "-"}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                                                {item.jumlah_seat || 0} Seat
                                            </td>
                                            <td className={`whitespace-nowrap px-3 py-3 font-bold ${isOwner ? "text-primary" : "text-admin-primary"}`}>
                                                {formatRupiah(item.harga_tiket)}
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <ActionLink
                                                        href={`/penawaran-penerbangan/${item.id}`}
                                                        icon={Eye}
                                                        label="Detail"
                                                    />
                                                    {isAdmin && (
                                                        <>
                                                            <ActionLink
                                                                href={`/penawaran-penerbangan/${item.id}/edit`}
                                                                icon={Pencil}
                                                                label="Edit"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(item.id)}
                                                                title="Hapus"
                                                                aria-label="Hapus penawaran"
                                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-12 text-center">
                                            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-admin text-admin-primary">
                                                <Plane size={22} />
                                            </span>
                                            <p className="mt-2 text-sm font-semibold text-slate-700">
                                                Penawaran tidak ditemukan
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Coba ubah kata kunci atau filter pencarian.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

function ActionLink({ href, icon: Icon, label }) {
    return (
        <Link
            href={href}
            title={label}
            aria-label={label}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-admin hover:text-admin-primary"
        >
            <Icon size={15} />
        </Link>
    );
}
