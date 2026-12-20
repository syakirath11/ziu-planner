import React, { useMemo, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Info,
    Plane,
    Search,
    Users,
} from "lucide-react";

const formatTanggal = (tanggal) => {
    if (!tanggal) return "-";

    const [year, month, day] = String(tanggal).slice(0, 10).split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
          });
};

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka || 0));

const tipeHarga = [
    { key: "quad", label: "Quad" },
    { key: "triple", label: "Triple" },
    { key: "double", label: "Double" },
];

export default function Index({ perencanaan = [] }) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState("");
    const keyword = search.trim().toLowerCase();

    const alternatifTersedia = useMemo(
        () =>
            perencanaan.flatMap((paket) =>
                (paket.alternatif || []).map((alternatif) => ({
                    ...alternatif,
                    id_perencanaan: paket.id,
                    kode_perencanaan:
                        paket.kode_perencanaan || `PKT-${paket.id}`,
                    nama_perencanaan:
                        paket.nama_perencanaan ||
                        paket.nama_paket ||
                        `Perencanaan #${paket.id}`,
                    tanggal_keberangkatan: paket.tanggal_keberangkatan,
                    jumlah_jamaah: paket.jumlah_jamaah,
                    maskapai: paket.maskapai,
                }))
            ),
        [perencanaan]
    );

    const daftarTampil = alternatifTersedia.filter((alternatif) => {
        if (!keyword) return true;

        return [
            alternatif.nama_alternatif,
            alternatif.nama_perencanaan,
            alternatif.kode_perencanaan,
            alternatif.maskapai,
        ].some((value) => String(value || "").toLowerCase().includes(keyword));
    });

    return (
        <AdminLayout>
            <Head title="Simulasi What-If" />

            <main className="mx-auto max-w-7xl space-y-4 pb-8">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex items-center justify-center text-[var(--brand)]">
                            <ClipboardList size={20} />
                        </span>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                                Perencanaan Paket
                            </p>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                                Simulasi What-If
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/paket/riwayat-simulasi"
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            Riwayat Simulasi
                        </Link>
                        <span className="hidden rounded-full bg-[var(--brand-50)] px-2.5 py-1 text-[10px] font-semibold text-[var(--brand)] sm:inline-flex">
                            {auth?.user?.name || "Admin"}
                        </span>
                    </div>
                </header>

                <section className="flex items-start gap-3 rounded-lg border border-[var(--brand-200)] bg-[var(--brand-50)] px-4 py-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[var(--brand)]">
                        <Info size={15} />
                    </span>
                    <div>
                        <h2 className="text-xs font-bold text-[var(--brand-dark)]">
                            Tentang What-If Analysis
                        </h2>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--brand)]">
                            Uji perubahan kurs SAR, harga tiket, hotel, atau
                            komponen biaya pada alternatif yang sudah disetujui
                            Owner. Simulasi hanya membuat skenario dan tidak
                            mengubah paket yang disetujui.
                        </p>
                    </div>
                </section>

                <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                Alternatif Disetujui
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Pilih paket untuk mulai menguji skenario biaya.
                            </p>
                        </div>
                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Cari paket, alternatif, maskapai..."
                                aria-label="Cari alternatif paket"
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/10"
                            />
                        </div>
                    </div>

                    {daftarTampil.length > 0 ? (
                        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
                            {daftarTampil.map((alternatif) => (
                                <article
                                    key={`${alternatif.id_perencanaan}-${alternatif.id}`}
                                    className="flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-3.5 transition hover:border-[var(--brand)]/30"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-600">
                                            {alternatif.kode_perencanaan}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                                            <CheckCircle2 size={11} />
                                            Disetujui
                                        </span>
                                    </div>

                                    <h3 className="mt-2 text-sm font-bold text-slate-900">
                                        {alternatif.nama_alternatif ||
                                            `Alternatif #${alternatif.id}`}
                                    </h3>
                                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                        {alternatif.nama_perencanaan}
                                    </p>

                                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-[10px] text-slate-500">
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDays size={12} />
                                            {formatTanggal(
                                                alternatif.tanggal_keberangkatan
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Users size={12} />
                                            {alternatif.jumlah_jamaah || "-"} jamaah
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Plane size={12} />
                                            {alternatif.maskapai || "Maskapai -"}
                                        </span>
                                    </div>

                                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                                        {tipeHarga.map(({ key, label }) => (
                                            <div
                                                key={key}
                                                className="min-w-0 rounded-md bg-[var(--brand-50)] px-2 py-1.5"
                                            >
                                                <p className="text-[9px] text-slate-500">
                                                    {label}
                                                </p>
                                                <p className="mt-0.5 truncate text-[10px] font-bold text-[var(--brand)]">
                                                    {alternatif.harga_jual?.[key] != null
                                                        ? formatRupiah(
                                                              alternatif.harga_jual[key]
                                                          )
                                                        : "—"}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <Link
                                        href={`/paket/${alternatif.id_perencanaan}/alternatif/${alternatif.id}/simulasi`}
                                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[var(--brand-600)]"
                                    >
                                        Mulai Simulasi
                                        <ArrowRight size={13} />
                                    </Link>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="px-4 py-12 text-center">
                            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                {search ? <Search size={19} /> : <ClipboardList size={19} />}
                            </span>
                            <h3 className="mt-3 text-sm font-bold text-slate-800">
                                {search
                                    ? "Alternatif tidak ditemukan"
                                    : "Belum ada alternatif disetujui"}
                            </h3>
                            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                                {search
                                    ? "Coba kata kunci lain untuk mencari paket atau alternatif."
                                    : "Alternatif yang sudah disetujui Owner akan muncul di sini untuk disimulasikan."}
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </AdminLayout>
    );
}
