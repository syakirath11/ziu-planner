import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { Search } from "lucide-react";

const FILTER = [
    ["", "Semua"],
    ["disetujui", "Disetujui"],
    ["perlu_revisi", "Perlu Revisi"],
    ["ditolak", "Ditolak"],
];

const BADGE = {
    disetujui: ["Disetujui", "bg-emerald-100 text-[var(--brand)]"],
    perlu_revisi: ["Perlu Revisi", "bg-amber-100 text-amber-800"],
    ditolak: ["Ditolak", "bg-rose-100 text-rose-800"],
};

const tanggal = (value) =>
    value
        ? new Date(value).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
        : "-";

export default function Riwayat({ riwayat = {}, filter = {} }) {
    const [cari, setCari] = useState(filter.cari || "");
    const daftar = riwayat.data || [];

    const muat = (keputusan) =>
        router.get(
            "/riwayat-persetujuan",
            { keputusan: keputusan || undefined, cari: cari || undefined },
            { preserveState: true, preserveScroll: true, replace: true }
        );

    return (
        <AdminLayout>
            <Head title="Riwayat Keputusan" />

            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex flex-wrap gap-2">
                        {FILTER.map(([nilai, label]) => (
                            <button
                                key={label}
                                type="button"
                                onClick={() => muat(nilai)}
                                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                                    (filter.keputusan || "") === nilai
                                        ? "bg-[#0F5132] text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            muat(filter.keputusan);
                        }}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5"
                    >
                        <Search size={14} className="text-slate-400" />
                        <input
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari lalu tekan Enter"
                            className="w-44 text-xs outline-none"
                        />
                    </form>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                    <table className="w-full text-xs">
                        <thead className="bg-[var(--brand-50)] text-slate-600">
                            <tr>
                                {["Perencanaan & Alternatif", "Keputusan", "Catatan Owner", "Diputuskan Oleh", "Tanggal", "Detail"].map(
                                    (judul) => (
                                        <th key={judul} className="px-4 py-3 text-left font-semibold">
                                            {judul}
                                        </th>
                                    )
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {daftar.map((item) => {
                                const alternatif = item.alternatif;
                                const perencanaan = alternatif?.perencanaan;
                                const [label, warna] = BADGE[item.keputusan] || [item.keputusan, "bg-slate-100"];

                                return (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-bold text-slate-900">
                                                {perencanaan?.nama_perencanaan || "-"} — {alternatif?.nama_alternatif || "-"}
                                            </p>
                                            <p className="font-mono text-[10px] text-slate-500">
                                                {perencanaan?.kode_perencanaan}
                                            </p>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${warna}`}>{label}</span>
                                        </td>
                                        <td className="max-w-xs px-4 py-3 text-slate-600">{item.catatan || "-"}</td>
                                        <td className="px-4 py-3">{item.pengguna?.username || "-"}</td>
                                        <td className="whitespace-nowrap px-4 py-3">{tanggal(item.created_at)}</td>
                                        <td className="px-4 py-3">
                                            {perencanaan && (
                                                <Link
                                                    href={`/persetujuan-alternatif/${perencanaan.id}?alternatif=${alternatif.id}`}
                                                    className="font-semibold text-slate-900 hover:underline"
                                                >
                                                    Lihat
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {daftar.length === 0 && (
                        <p className="p-10 text-center text-sm text-slate-400">Belum ada riwayat keputusan.</p>
                    )}
                </div>

                {riwayat.last_page > 1 && (
                    <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                            Halaman {riwayat.current_page} dari {riwayat.last_page}
                        </span>
                        <span className="flex gap-3">
                            {riwayat.prev_page_url && <Link href={riwayat.prev_page_url}>Sebelumnya</Link>}
                            {riwayat.next_page_url && <Link href={riwayat.next_page_url}>Berikutnya</Link>}
                        </span>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}