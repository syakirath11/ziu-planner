import React, { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { CheckCircle2, PencilLine, XCircle } from "lucide-react";

const KATEGORI = ["Hemat", "Nyaman", "Premium"];

const STATUS = {
    draft: ["Draft", "bg-slate-100 text-slate-600"],
    diajukan: ["Diajukan", "bg-amber-100 text-amber-800"],
    disetujui: ["Disetujui", "bg-emerald-100 text-[var(--brand)]"],
    perlu_revisi: ["Perlu Revisi", "bg-amber-100 text-amber-800"],
    ditolak: ["Ditolak", "bg-rose-100 text-rose-800"],
};

const rupiah = (nilai) =>
    `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(nilai || 0))}`;

const tanggal = (value) => {
    const date = value ? new Date(value) : null;

    return date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
        : "-";
};

const kategori = (nama) =>
    KATEGORI.find((k) => String(nama || "").toLowerCase().includes(k.toLowerCase()));

function DetailPengajuan({ perencanaan, alternatif, onBerhasil }) {
    const { data, setData, post, processing, errors, setError, clearErrors, transform } =
        useForm({ catatan: "" });

    const putuskan = (aksi, pesan) => {
        clearErrors();

        if (aksi !== "setujui" && !data.catatan.trim()) {
            setError("catatan", "Catatan wajib diisi untuk Minta Revisi atau Tolak.");
            return;
        }

        if (aksi === "setujui" && !window.confirm(`Setujui alternatif ${alternatif.nama_alternatif}?`)) {
            return;
        }

        transform((isi) => ({ catatan: isi.catatan.trim() }));
        post(`/paket/${perencanaan.id}/alternatif/${alternatif.id}/${aksi}`, {
            preserveScroll: true,
            onSuccess: () => onBerhasil(pesan),
        });
    };

    const penerbangan = perencanaan.penerbangan;
    const kurs = Number(alternatif.kurs_sar || 0);
    const tiket = alternatif.harga_tiket ?? penerbangan?.harga_tiket;
    const hotel = [...(alternatif.detail_hotel || [])].sort(
        (a, b) => (b.jenis_lokasi === "Makkah") - (a.jenis_lokasi === "Makkah")
    );
    const catatanLama = (alternatif.riwayat_keputusan || []).find((r) =>
        ["perlu_revisi", "ditolak"].includes(r.keputusan)
    );
    const [label, warna] = STATUS[alternatif.status_persetujuan] || STATUS.draft;
    const menunggu = alternatif.status_persetujuan === "diajukan";

    return (
        <section className="space-y-5 rounded-lg border border-slate-200 bg-white p-5">
            <header>
                <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] text-slate-500">
                        {perencanaan.kode_perencanaan} • Alternatif {alternatif.nama_alternatif}
                    </p>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${warna}`}>
                        {menunggu ? "Menunggu Keputusan" : label}
                    </span>
                </div>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                    {perencanaan.nama_perencanaan}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                    {tanggal(perencanaan.tanggal_keberangkatan)} • {perencanaan.jumlah_jamaah} Jamaah
                    {penerbangan &&
                        ` • ${penerbangan.nama_maskapai}${penerbangan.kode_penawaran ? ` (${penerbangan.kode_penawaran})` : ""}`}
                </p>
            </header>

            <div className="border-t border-slate-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-slate-900">Rincian Biaya dan Harga Jual</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                    {["quad", "triple", "double"].map((tipe) => (
                        <div key={tipe} className="rounded-lg border border-slate-200 bg-[var(--brand-50)] p-3">
                            <p className="text-[11px] font-bold uppercase text-slate-500">{tipe}</p>
                            <p className="text-xs text-slate-500">
                                Biaya: {rupiah(alternatif[`total_biaya_${tipe}`])}
                            </p>
                            <p className="mt-0.5 text-lg font-bold text-[var(--brand-darker)]">
                                {rupiah(alternatif[`harga_jual_${tipe}`])}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {hotel.map((h) => {
                        const bintang = h.penawaran_hotel?.hotel?.bintang;

                        return (
                            <div key={h.id} className="rounded-lg border border-slate-200 p-3">
                                <p className="text-[11px] text-slate-500">
                                    {h.jenis_lokasi} • {h.jumlah_malam} Malam
                                </p>
                                <p className="text-sm font-bold text-slate-900">
                                    {h.nama_hotel}
                                    {bintang ? ` (★${bintang})` : ""}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div>
                <h3 className="mb-2 text-sm font-bold text-slate-900">Komponen Biaya</h3>
                <table className="w-full overflow-hidden rounded-lg border border-slate-200 text-xs">
                    <thead className="bg-[var(--brand-50)] text-slate-600">
                        <tr>
                            <th className="px-3 py-2 text-left font-semibold">Komponen</th>
                            <th className="px-3 py-2 text-right font-semibold">Nominal</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        <tr>
                            <td className="px-3 py-2">
                                Tiket Pesawat {penerbangan?.nama_maskapai || ""} (PP)
                            </td>
                            <td className="px-3 py-2 text-right">{rupiah(tiket)}</td>
                        </tr>
                        {(alternatif.detail_komponen || []).map((k) => (
                            <tr key={k.id}>
                                <td className="px-3 py-2">
                                    {k.nama_komponen}
                                    {k.satuan === "per_grup" ? ` (per grup, dibagi ${perencanaan.jumlah_jamaah} jamaah)` : ""}
                                </td>
                                <td className="px-3 py-2 text-right">
                                    {k.mata_uang === "SAR"
                                        ? `SAR ${Number(k.nominal).toLocaleString("id-ID")} (${rupiah(k.nominal * kurs)})`
                                        : rupiah(k.nominal)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {catatanLama && (
                <div className="rounded-lg border border-slate-200 bg-[var(--brand-50)] p-3 text-xs text-slate-600">
                    <p className="font-bold text-slate-900">Catatan Revisi Sebelumnya</p>
                    <p className="mt-1 whitespace-pre-line">
                        {tanggal(catatanLama.created_at)}: “{catatanLama.catatan}”
                        {menunggu && " — Sudah diajukan ulang oleh Admin."}
                    </p>
                </div>
            )}

            {menunggu && (
                <div className="border-t border-slate-100 pt-4">
                    <h3 className="text-sm font-bold text-slate-900">Keputusan Pemilik</h3>
                    <label htmlFor="catatan" className="mt-2 block text-xs font-semibold text-slate-700">
                        Catatan Keputusan (Wajib diisi untuk Minta Revisi atau Tolak)
                    </label>
                    <textarea
                        id="catatan"
                        rows={3}
                        maxLength={2000}
                        value={data.catatan}
                        onChange={(e) => setData("catatan", e.target.value)}
                        placeholder="Tuliskan catatan evaluasi atau alasan keputusan..."
                        className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-[var(--brand)]"
                    />
                    {errors.catatan && <p className="text-xs text-red-600">{errors.catatan}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                        {[
                            ["setujui", "Setujui", "Alternatif disetujui.", CheckCircle2, "bg-[#146C43]"],
                            ["revisi", "Minta Revisi", "Permintaan revisi dikirim ke Admin.", PencilLine, "bg-[#997404]"],
                            ["tolak", "Tolak", "Alternatif ditolak.", XCircle, "bg-[#B02A37]"],
                        ].map(([aksi, teks, pesan, Icon, latar]) => (
                            <button
                                key={aksi}
                                type="button"
                                disabled={processing}
                                onClick={() => putuskan(aksi, pesan)}
                                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50 ${latar}`}
                            >
                                <Icon size={14} />
                                {teks}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

// Tinjau Alternatif: sistem menampilkan data semua alternatif dari satu
// perencanaan secara berdampingan (urutan sesuai susunan Admin, tanpa skor
// atau peringkat). Owner yang meninjau dan memutuskan setiap alternatif.
function TinjauAlternatif({ perencanaan, terpilihId, onPilih }) {
    const alternatif = perencanaan.alternatif || [];
    const hotel = (a, lokasi) =>
        (a.detail_hotel || [])
            .filter((h) => String(h.jenis_lokasi || "").toLowerCase() === lokasi)
            .map((h) => `${h.nama_hotel} (${h.jumlah_malam} mlm)`)
            .join(", ") || "-";
    const baris = [
        ["Status", (a) => {
            const [label, warna] = STATUS[a.status_persetujuan] || STATUS.draft;
            return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${warna}`}>{label}</span>;
        }],
        ["Hotel Makkah", (a) => hotel(a, "makkah")],
        ["Hotel Madinah", (a) => hotel(a, "madinah")],
        ["Harga jual quad", (a) => rupiah(a.harga_jual_quad), true],
        ["Harga jual triple", (a) => rupiah(a.harga_jual_triple), true],
        ["Harga jual double", (a) => rupiah(a.harga_jual_double), true],
        ["Total biaya quad", (a) => rupiah(a.total_biaya_quad), true],
    ];

    return (
        <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-3">
                <h2 className="text-sm font-bold text-slate-900">Tinjau Alternatif — {perencanaan.nama_perencanaan}</h2>
                <p className="text-[11px] text-slate-500">
                    Data setiap alternatif ditampilkan berdampingan. Klik nama alternatif untuk melihat rincian dan memberi keputusan.
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-xs">
                    <thead>
                        <tr className="border-b border-slate-100">
                            <th className="w-36 px-4 py-2" />
                            {alternatif.map((a) => (
                                <th key={a.id} className="px-3 py-2 text-left">
                                    <button
                                        type="button"
                                        onClick={() => onPilih(a.id)}
                                        className={`font-bold hover:underline ${a.id === terpilihId ? "text-[var(--brand)]" : "text-slate-900"}`}
                                    >
                                        {a.nama_alternatif}
                                    </button>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {baris.map(([label, isi, angka]) => (
                            <tr key={label} className="border-b border-slate-50 last:border-0">
                                <td className="px-4 py-2 text-slate-500">{label}</td>
                                {alternatif.map((a) => (
                                    <td key={a.id} className={`px-3 py-2 text-slate-800 ${angka ? "whitespace-nowrap tabular-nums" : ""}`}>
                                        {isi(a)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

export function RuangEvaluasi({ perencanaan = [], revisiHarga = [], statistik }) {
    const semua = perencanaan.flatMap((p) =>
        (p.alternatif || []).map((alternatif) => ({ perencanaan: p, alternatif }))
    );
    const awal =
        typeof window !== "undefined"
            ? Number(new URLSearchParams(window.location.search).get("alternatif"))
            : 0;

    const [terpilih, setTerpilih] = useState(awal || null);
    const [filter, setFilter] = useState("");
    const [pesan, setPesan] = useState("");

    const daftar = semua.filter((i) => !filter || kategori(i.alternatif.nama_alternatif) === filter);
    const aktif = daftar.find((i) => i.alternatif.id === terpilih) || daftar[0];
    const menunggu = semua.filter((i) => i.alternatif.status_persetujuan === "diajukan");
    const kartu = statistik && [
        ["Menunggu Evaluasi", menunggu.length],
        ...KATEGORI.map((k) => [k, menunggu.filter((i) => kategori(i.alternatif.nama_alternatif) === k).length]),
    ];

    return (
        <AdminLayout>
            <Head title="Evaluasi & Persetujuan" />

            <div className="space-y-4">
                {kartu && (
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {kartu.map(([judul, jumlah]) => (
                            <div key={judul} className="rounded-lg border border-slate-200 bg-white p-4">
                                <p className="text-xs text-slate-500">{judul}</p>
                                <p className="mt-1 text-2xl font-bold text-slate-900">{jumlah}</p>
                            </div>
                        ))}
                    </div>
                )}

                {pesan && (
                    <p role="status" className="rounded-lg border border-emerald-200 bg-[var(--brand-50)] px-4 py-2 text-sm text-[var(--brand)]">
                        {pesan}
                    </p>
                )}

                {revisiHarga.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                        <p className="font-bold">{revisiHarga.length} revisi harga menunggu keputusan</p>
                        {revisiHarga.map((r) => (
                            <Link
                                key={r.id}
                                href={`/paket/${r.alternatif.id_perencanaan}/alternatif/${r.id_alternatif}/revisi-harga`}
                                className="mt-1 block underline"
                            >
                                {r.alternatif.perencanaan?.nama_perencanaan} — {r.alternatif.nama_alternatif} (versi {r.versi})
                            </Link>
                        ))}
                    </div>
                )}

                <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
                    <aside className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-3">
                            <h2 className="text-sm font-bold text-slate-900">Daftar Pengajuan</h2>
                            <select
                                aria-label="Kategori"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="rounded-md border border-slate-200 px-2 py-1 text-[11px]"
                            >
                                <option value="">Semua Kategori</option>
                                {KATEGORI.map((k) => (
                                    <option key={k}>{k}</option>
                                ))}
                            </select>
                        </div>

                        {daftar.length === 0 && (
                            <p className="p-6 text-center text-xs text-slate-400">Tidak ada pengajuan.</p>
                        )}

                        {daftar.map(({ perencanaan: p, alternatif: a }) => {
                            const [label, warna] = STATUS[a.status_persetujuan] || STATUS.draft;
                            const dipilih = aktif?.alternatif.id === a.id;

                            return (
                                <button
                                    key={a.id}
                                    type="button"
                                    onClick={() => {
                                        setTerpilih(a.id);
                                        setPesan("");
                                    }}
                                    className={`block w-full border-b border-l-4 border-b-slate-100 p-3 text-left ${
                                        dipilih ? "border-l-[var(--brand)] bg-[var(--brand-50)]" : "border-l-transparent hover:bg-slate-50"
                                    }`}
                                >
                                    <span className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] text-slate-500">{p.kode_perencanaan}</span>
                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${warna}`}>{label}</span>
                                    </span>
                                    <span className="mt-1 block text-xs font-bold text-slate-900">
                                        {p.nama_perencanaan} — {a.nama_alternatif}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] text-slate-500">
                                        Quad {rupiah(a.harga_jual_quad)} • {p.jumlah_jamaah} Jamaah
                                    </span>
                                </button>
                            );
                        })}
                    </aside>

                    {aktif ? (
                        <div className="min-w-0 space-y-4">
                            {(aktif.perencanaan.alternatif || []).length > 1 && (
                                <TinjauAlternatif
                                    perencanaan={aktif.perencanaan}
                                    terpilihId={aktif.alternatif.id}
                                    onPilih={(id) => {
                                        setTerpilih(id);
                                        setFilter("");
                                        setPesan("");
                                    }}
                                />
                            )}
                            <DetailPengajuan key={aktif.alternatif.id} {...aktif} onBerhasil={setPesan} />
                        </div>
                    ) : (
                        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-400">
                            Belum ada pengajuan yang perlu dievaluasi.
                        </p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

export default function Index(props) {
    return <RuangEvaluasi {...props} statistik />;
}