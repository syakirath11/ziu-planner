import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    History,
    PlaneTakeoff,
    X,
} from "lucide-react";
import AdminLayout from "@/Layouts/AdminLayout";

const rupiah = (n) =>
    `Rp ${Math.round(Number(n) || 0).toLocaleString("id-ID")}`;

const tanggal = (v, opsi = { day: "numeric", month: "short", year: "numeric" }) =>
    v ? new Date(v).toLocaleDateString("id-ID", opsi) : "-";

function Metrik({ label, nilai, catatan, nada = "text-slate-900" }) {
    return (
        <article className="rounded-lg border border-slate-200 bg-white px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`mt-1 text-2xl font-semibold tabular-nums ${nada}`}>
                {nilai}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-500">{catatan}</p>
        </article>
    );
}

function LabelHari({ sisa }) {
    if (sisa === null || sisa === undefined) return null;
    const dekat = sisa <= 45;
    return (
        <span
            className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${dekat ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600"}`}
        >
            H-{sisa}
        </span>
    );
}

// Dialog keputusan singkat. Setujui: catatan opsional. Revisi: catatan wajib.
// Keputusan tetap diambil Owner; dialog hanya mempersingkat langkahnya.
function DialogKeputusan({ item, jenis, onClose, onSelesai }) {
    const [catatan, setCatatan] = useState("");
    const [error, setError] = useState("");
    const [proses, setProses] = useState(false);
    const setuju = jenis === "setujui";

    const kirim = (e) => {
        e.preventDefault();
        if (!setuju && !catatan.trim()) {
            setError("Tuliskan apa yang perlu direvisi.");
            return;
        }
        setProses(true);
        router.post(
            `/paket/${item.id_perencanaan}/alternatif/${item.id}/${jenis}`,
            { catatan: catatan.trim() || null },
            {
                preserveScroll: true,
                onSuccess: () => onSelesai(`${item.nama_alternatif} ${setuju ? "disetujui" : "dikembalikan untuk revisi"}.`),
                onError: (err) => setError(err.catatan || "Keputusan gagal disimpan."),
                onFinish: () => setProses(false),
            }
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4" onClick={onClose}>
            <form
                onSubmit={kirim}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-lg bg-white"
                role="dialog"
                aria-modal="true"
            >
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                            {setuju ? "Setujui alternatif" : "Minta revisi"}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {item.nama_alternatif} · {item.nama_perencanaan}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100" aria-label="Tutup">
                        <X size={16} />
                    </button>
                </div>

                <div className="space-y-3 px-5 py-4">
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                        <dt className="text-slate-500">Harga jual quad</dt>
                        <dd className="text-right tabular-nums text-slate-900">{item.harga_jual ? rupiah(item.harga_jual) : "-"}</dd>
                        <dt className="text-slate-500">Keberangkatan</dt>
                        <dd className="text-right text-slate-900">{tanggal(item.tanggal_keberangkatan)}</dd>
                    </dl>

                    <label className="block">
                        <span className="text-xs font-medium text-slate-700">
                            Catatan {setuju ? "(opsional)" : "revisi"}
                        </span>
                        <textarea
                            value={catatan}
                            onChange={(e) => {
                                setCatatan(e.target.value);
                                setError("");
                            }}
                            rows={3}
                            maxLength={2000}
                            autoFocus={!setuju}
                            placeholder={setuju ? "Contoh: Silakan dipasarkan." : "Contoh: Ganti hotel Makkah ke yang lebih dekat."}
                            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-100)]"
                        />
                    </label>
                    {error && <p className="text-xs text-rose-600">{error}</p>}
                    <p className="text-[11px] text-slate-500">
                        Perlu melihat hotel dan komponen biaya dulu?{" "}
                        <Link href={`/persetujuan-alternatif?alternatif=${item.id}`} className="font-medium text-[var(--brand)] hover:underline">
                            Buka rincian lengkap
                        </Link>
                    </p>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
                    <button type="button" onClick={onClose} className="rounded-md px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100">
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={proses}
                        className={`rounded-md px-4 py-2 text-xs font-medium text-white disabled:opacity-60 ${
                            setuju ? "bg-[var(--brand)] hover:bg-[var(--brand-dark)]" : "bg-amber-600 hover:bg-amber-700"
                        }`}
                    >
                        {proses ? "Menyimpan..." : setuju ? "Setujui" : "Kirim revisi"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function OwnerDashboard({ owner, aktivitas = [] }) {
    const [dialog, setDialog] = useState(null); // { item, jenis }
    const [pesan, setPesan] = useState("");
    const {
        antrean = [],
        jumlahAntrean = 0,
        jumlahMendesak = 0,
        keputusan30 = {},
        keberangkatan = [],
        kedaluwarsa = [],
        berangkat45 = { jumlah: 0, belumSiap: 0 },
    } = owner || {};

    const totalKeputusan =
        (keputusan30.disetujui || 0) + (keputusan30.revisi || 0) + (keputusan30.ditolak || 0);

    const kalimatStatus =
        jumlahAntrean === 0
            ? "Tidak ada pengajuan yang menunggu. Semua paket sudah diputuskan."
            : `${jumlahAntrean} alternatif paket menunggu keputusan Anda${jumlahMendesak ? `, ${jumlahMendesak} di antaranya perlu diputuskan segera` : ""}.`;

    return (
        <AdminLayout>
            <Head title="Dashboard Owner" />

            <div className="mx-auto max-w-7xl space-y-5 pb-8">
                <header className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs text-slate-500">
                            {tanggal(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                        </p>
                        <h1 className="mt-1 text-xl font-semibold text-slate-900 sm:text-2xl">
                            Ruang Keputusan
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">{kalimatStatus}</p>
                    </div>

                    {jumlahAntrean > 0 && antrean[0] && (
                        <Link
                            href={`/persetujuan-alternatif?alternatif=${antrean[0].id}`}
                            className="inline-flex items-center gap-1.5 self-start rounded-md bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-dark)] sm:self-auto"
                        >
                            Mulai evaluasi
                            <ArrowRight size={15} />
                        </Link>
                    )}
                </header>

                <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Metrik
                        label="Menunggu keputusan"
                        nilai={jumlahAntrean}
                        catatan={jumlahMendesak ? `${jumlahMendesak} mendesak` : "Tidak ada yang mendesak"}
                        nada={jumlahMendesak ? "text-rose-600" : "text-slate-900"}
                    />
                    <Metrik
                        label="Keberangkatan 45 hari ke depan"
                        nilai={berangkat45.jumlah}
                        catatan={berangkat45.belumSiap ? `${berangkat45.belumSiap} belum punya paket disetujui` : "Semua sudah punya paket disetujui"}
                        nada={berangkat45.belumSiap ? "text-amber-600" : "text-slate-900"}
                    />
                    <Metrik
                        label="Keputusan 30 hari"
                        nilai={totalKeputusan}
                        catatan={`${keputusan30.disetujui || 0} setuju · ${keputusan30.revisi || 0} revisi · ${keputusan30.ditolak || 0} tolak`}
                    />
                </section>

                <div className="grid gap-5 lg:grid-cols-3">
                    {/* ANTREAN KEPUTUSAN */}
                    <section className="rounded-lg border border-slate-200 bg-white lg:col-span-2">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                            <div>
                                <h2 className="text-sm font-semibold text-slate-900">Perlu keputusan Anda</h2>
                                <p className="text-[11px] text-slate-500">
                                    Diurutkan berdasarkan tanggal keberangkatan terdekat.
                                </p>
                            </div>
                            <Link href="/persetujuan-alternatif" className="text-xs font-medium text-[var(--brand)] hover:underline">
                                Semua
                            </Link>
                        </div>

                        {antrean.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
                                <CheckCircle2 size={22} className="text-emerald-500" />
                                <p className="text-sm font-medium text-slate-700">Semua pengajuan sudah diputuskan</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[600px] text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-[11px] text-slate-500">
                                            <th className="px-5 py-2 font-medium">Paket</th>
                                            <th className="px-3 py-2 font-medium">Berangkat</th>
                                            <th className="px-3 py-2 text-right font-medium">Harga quad</th>
                                            <th className="px-5 py-2" />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {antrean.map((item) => (
                                            <tr key={item.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70">
                                                <td className="px-5 py-3">
                                                    <Link
                                                        href={`/persetujuan-alternatif?alternatif=${item.id}`}
                                                        className="font-medium text-slate-900 hover:text-[var(--brand)] hover:underline"
                                                    >
                                                        {item.nama_alternatif}
                                                    </Link>
                                                    <p className="text-[11px] text-slate-500">
                                                        {item.nama_perencanaan}
                                                        {item.maskapai ? ` · ${item.maskapai}` : ""}
                                                        {item.jumlah_jamaah ? ` · ${item.jumlah_jamaah} jamaah` : ""}
                                                    </p>
                                                    {item.menunggu_hari >= 3 && (
                                                        <p className="mt-0.5 text-[11px] text-amber-700">
                                                            Menunggu {item.menunggu_hari} hari
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="whitespace-nowrap text-xs text-slate-700">{tanggal(item.tanggal_keberangkatan)}</span>
                                                        <LabelHari sisa={item.sisa_hari} />
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-900">
                                                    {item.harga_jual ? rupiah(item.harga_jual) : "-"}
                                                </td>
                                                <td className="whitespace-nowrap px-5 py-3 text-right">
                                                    <div className="inline-flex gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setDialog({ item, jenis: "revisi" })}
                                                            className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                                        >
                                                            Revisi
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDialog({ item, jenis: "setujui" })}
                                                            className="rounded-md bg-[var(--brand)] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[var(--brand-dark)]"
                                                        >
                                                            Setujui
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <div className="space-y-5">
                        {/* KEBERANGKATAN */}
                        <section className="rounded-lg border border-slate-200 bg-white">
                            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
                                <PlaneTakeoff size={15} className="text-slate-400" />
                                <h2 className="text-sm font-semibold text-slate-900">Keberangkatan terdekat</h2>
                            </div>
                            {keberangkatan.length === 0 ? (
                                <p className="px-5 py-6 text-center text-xs text-slate-500">Belum ada jadwal keberangkatan.</p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {keberangkatan.map((k) => {
                                        const siap = k.disetujui > 0;
                                        return (
                                            <li key={k.id} className="flex items-start justify-between gap-3 px-5 py-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-slate-900">{k.nama}</p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {tanggal(k.tanggal)}
                                                        {k.maskapai ? ` · ${k.maskapai}` : ""}
                                                    </p>
                                                    <p className={`mt-1 text-[11px] font-medium ${siap ? "text-emerald-700" : k.menunggu ? "text-amber-700" : "text-rose-600"}`}>
                                                        {siap
                                                            ? "Paket siap dijual"
                                                            : k.menunggu
                                                              ? `${k.menunggu} alternatif menunggu Anda`
                                                              : "Belum ada alternatif diajukan"}
                                                    </p>
                                                </div>
                                                <LabelHari sisa={k.sisa_hari} />
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>

                        {/* PENAWARAN HAMPIR HABIS */}
                        <section className="rounded-lg border border-slate-200 bg-white">
                            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
                                <CalendarClock size={15} className="text-slate-400" />
                                <h2 className="text-sm font-semibold text-slate-900">Penawaran vendor hampir habis</h2>
                            </div>
                            {kedaluwarsa.length === 0 ? (
                                <p className="px-5 py-6 text-center text-xs text-slate-500">Tidak ada yang habis dalam 14 hari.</p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {kedaluwarsa.map((k) => (
                                        <li key={`${k.jenis}-${k.href}`}>
                                            <Link href={k.href} className="flex items-center justify-between gap-3 px-5 py-2.5 hover:bg-slate-50">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm text-slate-900">{k.nama}</p>
                                                    <p className="text-[11px] text-slate-500">{k.jenis} · {k.detail}</p>
                                                </div>
                                                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-amber-700">
                                                    <AlertTriangle size={12} />
                                                    {tanggal(k.berlaku_sampai, { day: "numeric", month: "short" })}
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>

                {/* KEPUTUSAN TERAKHIR */}
                <section className="rounded-lg border border-slate-200 bg-white">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                        <div className="flex items-center gap-2">
                            <History size={15} className="text-slate-400" />
                            <h2 className="text-sm font-semibold text-slate-900">Keputusan terakhir</h2>
                        </div>
                        <Link href="/riwayat-persetujuan" className="text-xs font-medium text-[var(--brand)] hover:underline">
                            Riwayat lengkap
                        </Link>
                    </div>
                    {aktivitas.length === 0 ? (
                        <p className="px-5 py-6 text-center text-xs text-slate-500">Belum ada keputusan yang tercatat.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {aktivitas.map((a) => (
                                <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm">
                                    <p className="min-w-0 truncate text-slate-700">
                                        <span className="font-medium text-slate-900">Anda</span> {a.judul}
                                        {a.detail ? <span className="text-slate-500"> · {a.detail}</span> : null}
                                    </p>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
                                        <Clock3 size={11} />
                                        {tanggal(a.tanggal, { day: "numeric", month: "short" })}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            {dialog && (
                <DialogKeputusan
                    item={dialog.item}
                    jenis={dialog.jenis}
                    onClose={() => setDialog(null)}
                    onSelesai={(teks) => {
                        setDialog(null);
                        setPesan(teks);
                        setTimeout(() => setPesan(""), 4000);
                    }}
                />
            )}

            {pesan && (
                <div role="status" className="fixed bottom-5 right-5 z-[110] flex items-center gap-2 rounded-md bg-slate-900 px-4 py-3 text-sm text-white">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    {pesan}
                </div>
            )}
        </AdminLayout>
    );
}
