
import { Head, Link, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import { ArrowLeft, Plane, PlaneLanding, PlaneTakeoff } from "lucide-react";

// ==========================================
// DATA BULAN
// ==========================================

const namaBulan = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember",
];

const bulanSingkat = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

// ==========================================
// ZONA WAKTU BANDARA
// ==========================================

const zonaBandara = {
    PLM: ["WIB", 420],
    CGK: ["WIB", 420],
    HLP: ["WIB", 420],
    SUB: ["WIB", 420],
    KNO: ["WIB", 420],
    PDG: ["WIB", 420],
    PKU: ["WIB", 420],
    BTH: ["WIB", 420],

    BDJ: ["WITA", 480],
    DPS: ["WITA", 480],
    UPG: ["WITA", 480],
    BPN: ["WITA", 480],

    AMQ: ["WIT", 540],
    DJJ: ["WIT", 540],

    JED: ["AST", 180],
    MED: ["AST", 180],
    RUH: ["AST", 180],
    DMM: ["AST", 180],

    IST: ["TRT", 180],
    SAW: ["TRT", 180],
    ESB: ["TRT", 180],
    AYT: ["TRT", 180],

    KUL: ["MYT", 480],
    PEN: ["MYT", 480],
    JHB: ["MYT", 480],
    SIN: ["SGT", 480],

    DXB: ["GST", 240],
    DWC: ["GST", 240],
};

// ==========================================
// FORMAT TANGGAL DAN WAKTU
// ==========================================

const ambilTanggalLokal = (value) => {
    if (!value) return null;

    const cocok = String(value).match(
        /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/
    );

    if (!cocok) return null;

    return {
        tahun: Number(cocok[1]),
        bulan: Number(cocok[2]),
        hari: Number(cocok[3]),
        jam: Number(cocok[4] || 0),
        menit: Number(cocok[5] || 0),
    };
};

const formatTanggal = (value) => {
    const t = ambilTanggalLokal(value);

    if (!t || !t.bulan || t.bulan > 12) return "-";

    return `${t.hari} ${namaBulan[t.bulan - 1]} ${t.tahun}`;
};

const formatTanggalWaktu = (value) => {
    const t = ambilTanggalLokal(value);

    if (!t || !t.bulan || t.bulan > 12) return "-";

    return `${t.hari} ${bulanSingkat[t.bulan - 1]} ${t.tahun}`;
};

const formatWaktu = (value) => {
    const t = ambilTanggalLokal(value);

    if (!t) return "-";

    return `${String(t.jam).padStart(2, "0")}.${String(
        t.menit
    ).padStart(2, "0")}`;
};

// ==========================================
// FORMAT RUPIAH
// ==========================================

const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(angka) || 0);

// ==========================================
// ZONA WAKTU
// ==========================================

const getZonaWaktu = (kode) => {
    const zona = zonaBandara[String(kode || "").toUpperCase()];

    return zona
        ? `${zona[0]} (UTC${zona[1] / 60 >= 0 ? "+" : ""}${zona[1] / 60})`
        : "Waktu lokal";
};

// ==========================================
// KONVERSI WAKTU KE UTC
// ==========================================

const keMenitUTC = (value, kodeBandara) => {
    const t = ambilTanggalLokal(value);

    if (!t) return null;

    const offset =
        zonaBandara[String(kodeBandara || "").toUpperCase()]?.[1];

    if (offset === undefined) return null;

    return (
        Date.UTC(t.tahun, t.bulan - 1, t.hari, t.jam, t.menit) -
        offset * 60000
    ) / 60000;
};

// ==========================================
// FORMAT DURASI
// ==========================================

const formatDurasi = (menit) => {
    if (menit === null || menit < 0) return "-";

    const jam = Math.floor(menit / 60);
    const sisaMenit = menit % 60;

    if (jam === 0) return `${sisaMenit} menit`;
    if (sisaMenit === 0) return `${jam} jam`;

    return `${jam} jam ${sisaMenit} menit`;
};

// ==========================================
// HITUNG WAKTU TERBANG
// ==========================================

const hitungWaktuTerbang = (berangkat, tiba, asal, tujuan) => {
    const awal = keMenitUTC(berangkat, asal);
    const akhir = keMenitUTC(tiba, tujuan);

    if (awal === null || akhir === null || akhir < awal) return "-";

    return formatDurasi(akhir - awal);
};

// ==========================================
// HITUNG WAKTU TRANSIT
// ==========================================

const hitungTransit = (tiba, berangkat, kodeBandara) => {
    const awal = keMenitUTC(tiba, kodeBandara);
    const akhir = keMenitUTC(berangkat, kodeBandara);

    if (awal === null || akhir === null || akhir < awal) {
        return null;
    }

    const tAwal = ambilTanggalLokal(tiba);
    const tAkhir = ambilTanggalLokal(berangkat);

    return {
        durasi: formatDurasi(akhir - awal),
        lintasTanggal:
            tAwal.tahun !== tAkhir.tahun ||
            tAwal.bulan !== tAkhir.bulan ||
            tAwal.hari !== tAkhir.hari,
    };
};

// ==========================================
// STATUS DP
// ==========================================

const statusConfig = {
    belum_dp: "bg-amber-50 text-amber-700 border-amber-200",
    dp: "bg-blue-50 text-blue-700 border-blue-200",
    lunas: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const statusLabel = (status) => ({
    belum_dp: "Belum DP",
    dp: "Sudah DP",
    lunas: "Lunas",
}[status] || "Tidak diketahui");

// ==========================================
// HALAMAN DETAIL
// ==========================================

export default function Show({ penawaran }) {
    const { auth } = usePage().props;

    const isAdmin = auth?.user?.role === "admin";

    // ==========================================
    // TEMA ADMIN DAN OWNER
    // ==========================================

    const tema = isAdmin
        ? {
              header: "bg-[#17365D]",
              primary: "text-[#17365D]",
              primaryBg: "bg-[#17365D]",
              primaryHover: "hover:bg-[#244B78]",
              accent: "text-[#7892B5]",
              soft: "bg-[#EAF1F8]",
              softText: "text-[#42658D]",
              line: "bg-[#17365D]",
              editText: "text-[#17365D]",
          }
        : {
              header: "bg-[#123B39]",
              primary: "text-[#123B39]",
              primaryBg: "bg-[#123B39]",
              primaryHover: "hover:bg-[#1B514D]",
              accent: "text-[#65918A]",
              soft: "bg-[#E8F2EF]",
              softText: "text-[#28736B]",
              line: "bg-[#123B39]",
              editText: "text-[#123B39]",
          };

    // ==========================================
    // PENGELOMPOKAN SEGMEN
    // ==========================================

    const semuaSegmen = [
        ...(penawaran.segmen_penerbangan || []),
    ].sort((a, b) => {
        const urutan = {
            pergi: 1,
            pulang: 2,
        };

        const beda =
            (urutan[a.jenis_perjalanan] || 3) -
            (urutan[b.jenis_perjalanan] || 3);

        return (
            beda ||
            Number(a.urutan || 0) - Number(b.urutan || 0)
        );
    });

    const segmenPergi = semuaSegmen.filter(
        (s) => s.jenis_perjalanan === "pergi"
    );

    const segmenPulang = semuaSegmen.filter(
        (s) => s.jenis_perjalanan === "pulang"
    );

    const segmenLainnya = semuaSegmen.filter(
        (s) => !["pergi", "pulang"].includes(s.jenis_perjalanan)
    );

    // ==========================================
    // TAMPILAN
    // ==========================================

    return (
        <>
            <Head title="Detail Penawaran Penerbangan" />

            <div className="space-y-4 pb-8">
                <header className={`relative overflow-hidden rounded-2xl ${tema.header} px-4 py-4 text-white shadow-md sm:px-5`}>
                    <span className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border-[18px] border-white/[0.04]" />
                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <Link
                                href="/penawaran-penerbangan"
                                aria-label="Kembali ke daftar penawaran"
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-white/85 transition hover:bg-white/[0.14] hover:text-white"
                            >
                                <ArrowLeft size={16} />
                            </Link>
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent">
                                <Plane size={21} />
                            </span>
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                    Data Penerbangan
                                </p>
                                <h1 className="mt-1 text-lg font-bold sm:text-xl">
                                    Detail Penawaran Penerbangan
                                </h1>
                                <p className="mt-1 text-xs text-white/70">
                                    Rincian harga, jadwal, dan rute maskapai.
                                </p>
                            </div>
                        </div>

                        {isAdmin && (
                            <Link
                                href={`/penawaran-penerbangan/${penawaran.id}/edit`}
                                className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg bg-accent px-3.5 text-xs font-semibold text-admin-dark shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 hover:shadow-md sm:self-auto"
                            >
                                Edit Penawaran
                            </Link>
                        )}
                    </div>
                </header>

                {/* INFORMASI PENAWARAN */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tema.soft} ${tema.primary}`}>
                                    <Plane size={18} />
                                </span>
                                <h2 className="text-base font-bold text-slate-900">
                                    {penawaran.nama_maskapai || "Nama Maskapai"}
                                </h2>
                                <span
                                    className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                                        statusConfig[penawaran.status_dp] ||
                                        "border-slate-200 bg-slate-50 text-slate-600"
                                    }`}
                                >
                                    {statusLabel(penawaran.status_dp)}
                                </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">
                                Durasi: {penawaran.durasi_hari || 0} Hari
                                <span className="mx-1.5">•</span>
                                Kapasitas: {penawaran.jumlah_seat || 0} Seat
                            </p>
                        </div>
                        <div className={`shrink-0 rounded-xl ${tema.soft} px-4 py-2.5 sm:text-right`}>
                            <p className="text-[10px] text-slate-500">
                                Harga Tiket per Jamaah
                            </p>
                            <p className={`text-lg font-bold ${tema.primary}`}>
                                {formatRupiah(penawaran.harga_tiket)}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 p-4 sm:grid-cols-4">
                        <DetailItem
                            label="Tanggal Keberangkatan"
                            value={formatTanggal(penawaran.tanggal_keberangkatan)}
                            tema={tema}
                        />
                        <DetailItem
                            label="Tanggal Kepulangan"
                            value={formatTanggal(penawaran.tanggal_kepulangan)}
                            tema={tema}
                        />
                        <DetailItem
                            label="Berlaku Sampai"
                            value={formatTanggal(penawaran.berlaku_sampai)}
                            tema={tema}
                        />
                        <DetailItem
                            label="Status Pembayaran DP"
                            value={statusLabel(penawaran.status_dp)}
                            tema={tema}
                        />
                    </div>

                    {penawaran.catatan && (
                        <div className="border-t border-slate-100 px-4 py-3">
                            <p className="text-[10px] font-medium text-slate-400">
                                Catatan
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-slate-700">
                                {penawaran.catatan}
                            </p>
                        </div>
                    )}
                </section>

                {/* RUTE PENERBANGAN */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3.5">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tema.soft} ${tema.primary}`}>
                            <PlaneTakeoff size={17} />
                        </span>
                        <div>
                            <h2 className={`text-sm font-bold ${tema.primary}`}>
                                Rute Penerbangan
                            </h2>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                                Jadwal, waktu terbang, dan informasi transit
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 items-start gap-3 p-3 lg:grid-cols-2">
                        {segmenPergi.length > 0 && (
                            <BagianPerjalanan
                                judul="Penerbangan Pergi"
                                keterangan="Menuju Arab Saudi"
                                segmen={segmenPergi}
                                tema={tema}
                            />
                        )}

                        {segmenPulang.length > 0 && (
                            <BagianPerjalanan
                                judul="Penerbangan Pulang"
                                keterangan="Kembali ke Indonesia"
                                segmen={segmenPulang}
                                tema={tema}
                            />
                        )}

                        {segmenLainnya.length > 0 && (
                            <div className="lg:col-span-2">
                                <BagianPerjalanan
                                    judul="Segmen Lainnya"
                                    segmen={segmenLainnya}
                                    tema={tema}
                                />
                            </div>
                        )}

                        {semuaSegmen.length === 0 && (
                            <div className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center lg:col-span-2">
                                <p className="text-xs font-semibold text-slate-600">
                                    Belum ada segmen penerbangan
                                </p>

                                <p className="mt-1 text-[11px] text-slate-400">
                                    Informasi rute belum tersedia.
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* FOOTER */}
                <div className="flex justify-between border-t border-slate-200 pt-3 text-[10px] text-slate-400">
                    <span>
                        ZIU Travel · Sistem Perencanaan Paket Umroh
                    </span>

                    <span>Detail Penawaran Penerbangan</span>
                </div>
            </div>
        </>
    );
}

// ==========================================
// KOMPONEN DETAIL ITEM
// ==========================================

function DetailItem({ label, value, highlight = false, tema }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition-colors hover:bg-white">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                {label}
            </p>

            <p
                className={`mt-1 break-words text-xs font-bold ${
                    highlight ? tema.primary : "text-slate-700"
                }`}
            >
                {value || "-"}
            </p>
        </div>
    );
}

// ==========================================
// KOMPONEN BAGIAN PERJALANAN
// ==========================================

function BagianPerjalanan({ judul, keterangan, segmen, tema }) {
    const Icon = judul.toLowerCase().includes("pulang")
        ? PlaneLanding
        : PlaneTakeoff;

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm transition-shadow hover:shadow-md">

            {/* HEADER CARD */}
            <div
                className={`flex items-center justify-between gap-2 px-3 py-2 ${tema.soft}`}
            >
                <div className="flex items-center gap-2">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white ${tema.primary}`}>
                        <Icon size={15} />
                    </span>
                    <div>
                        <h3 className={`text-xs font-bold ${tema.primary}`}>
                            {judul}
                        </h3>

                        {keterangan && (
                            <p className={`text-[10px] ${tema.accent}`}>
                                {keterangan}
                            </p>
                        )}
                    </div>
                </div>

                <span
                    className={`rounded-md bg-white px-2 py-1 text-[10px] font-semibold ${tema.primary}`}
                >
                    {segmen.length} Segmen
                </span>
            </div>

            {/* DAFTAR SEGMEN */}
            <div className="divide-y divide-slate-100">
                {segmen.map((item, index) => {
                    const next = segmen[index + 1];

                    const waktuTerbang = hitungWaktuTerbang(
                        item.tanggal_berangkat,
                        item.tanggal_tiba,
                        item.bandara_asal,
                        item.bandara_tujuan
                    );

                    const transit = next
                        ? hitungTransit(
                              item.tanggal_tiba,
                              next.tanggal_berangkat,
                              item.bandara_tujuan
                          )
                        : null;

                    return (
                        <div key={item.id || index}>
                            <div className="px-3 py-3">
                                <div className="mb-2 flex items-center justify-between">
                                    <span
                                        className={`text-[10px] font-bold uppercase tracking-wide ${tema.accent}`}
                                    >
                                        Segmen {item.urutan || index + 1}
                                    </span>

                                    <span className="rounded-md bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">
                                        {item.nomor_penerbangan ||
                                            "Nomor penerbangan -"}
                                    </span>
                                </div>

                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">

                                    {/* ASAL */}
                                    <div className="min-w-0">
                                        <p
                                            className={`text-xl font-bold leading-none ${tema.primary}`}
                                        >
                                            {item.bandara_asal || "-"}
                                        </p>

                                        <p className="mt-1.5 text-sm font-bold text-slate-700">
                                            {formatWaktu(
                                                item.tanggal_berangkat
                                            )}
                                        </p>

                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            {formatTanggalWaktu(
                                                item.tanggal_berangkat
                                            )}
                                        </p>

                                        <p
                                            className={`mt-0.5 text-[10px] ${tema.accent}`}
                                        >
                                            {getZonaWaktu(item.bandara_asal)}
                                        </p>
                                    </div>

                                    {/* DURASI TERBANG */}
                                    <div className="flex w-20 flex-col items-center sm:w-24">
                                        <div className="flex w-full items-center">
                                            <div className="h-px flex-1 bg-slate-300" />

                                            <span
                                                className={`px-1 text-base ${tema.primary}`}
                                            >
                                                ✈
                                            </span>

                                            <div className="h-px flex-1 bg-slate-300" />
                                        </div>

                                        <span
                                            className={`mt-1 text-[10px] font-bold ${tema.primary}`}
                                        >
                                            {waktuTerbang}
                                        </span>

                                        <span className="text-[9px] text-slate-400">
                                            Waktu terbang
                                        </span>
                                    </div>

                                    {/* TUJUAN */}
                                    <div className="min-w-0 text-right">
                                        <p
                                            className={`text-xl font-bold leading-none ${tema.primary}`}
                                        >
                                            {item.bandara_tujuan || "-"}
                                        </p>

                                        <p className="mt-1.5 text-sm font-bold text-slate-700">
                                            {formatWaktu(item.tanggal_tiba)}
                                        </p>

                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            {formatTanggalWaktu(
                                                item.tanggal_tiba
                                            )}
                                        </p>

                                        <p
                                            className={`mt-0.5 text-[10px] ${tema.accent}`}
                                        >
                                            {getZonaWaktu(item.bandara_tujuan)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* TRANSIT */}
                            {next && (
                                <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-dashed border-slate-200 px-3 py-2 ${transit?.lintasTanggal ? "bg-amber-50/70" : "bg-slate-50"}`}>
                                    <span
                                        className={`text-[10px] font-bold ${tema.primary}`}
                                    >
                                        TRANSIT
                                    </span>

                                    <span className="text-[10px] text-slate-600">
                                        {transit?.durasi ||
                                            "Durasi tidak tersedia"}
                                    </span>

                                    {transit?.lintasTanggal && (
                                        <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-700">
                                            Lintas tanggal
                                        </span>
                                    )}

                                    <span className="ml-auto text-[10px] text-slate-400">
                                        {item.bandara_tujuan} →{" "}
                                        {next.bandara_asal}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ==========================================
// LAYOUT
// ==========================================

Show.layout = (page) => (
    <AdminLayout title="Detail Penawaran Penerbangan">
        {page}
    </AdminLayout>
);
