
import AdminLayout from "@/Layouts/AdminLayout";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Hotel,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    Building2,
    MapPin,
    CheckCircle2,
    Clock,
    XCircle,
    Star,
} from "lucide-react";
import { useMemo, useState } from "react";

// Pilihan filter lokasi
const PILIHAN_LOKASI = [
    { value: "semua", label: "Semua" },
    { value: "makkah", label: "Makkah" },
    { value: "madinah", label: "Madinah" },
    { value: "transit domestik", label: "Transit Domestik" },
];

export default function Index({ penawaranHotel }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === "admin";

    const [search, setSearch] = useState("");
    const [filterLokasi, setFilterLokasi] = useState("semua");

    // ==========================================
    // TEMA ADMIN DAN OWNER
    // ==========================================

    const tema = isAdmin
        ? {
              primary: "bg-[#17365D]",
              primaryHover: "hover:bg-[#244B78]",
              text: "text-[#17365D]",
              icon: "text-[#42658D]",
              light: "bg-[#EAF1F8]",
              filterActive: "bg-[#17365D] text-white",
              detailHover:
                  "hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700",
              paginationHover: "hover:bg-blue-50",
              focus:
                  "focus:border-blue-400 focus:ring-2 focus:ring-blue-100",
              addButton:
                  "bg-slate-900 hover:bg-slate-700",
          }
        : {
              primary: "bg-[#123B39]",
              primaryHover: "hover:bg-[#1B514D]",
              text: "text-[#123B39]",
              icon: "text-[#28736B]",
              light: "bg-[#E8F2EF]",
              filterActive: "bg-[#123B39] text-white",
              detailHover:
                  "hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800",
              paginationHover: "hover:bg-emerald-50",
              focus:
                  "focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100",
              addButton:
                  "bg-[#123B39] hover:bg-[#1B514D]",
          };

    const dataHotel = penawaranHotel?.data ?? [];

    // ==========================================
    // DATA HOTEL DAN VENDOR
    // ==========================================

    const namaHotel = (item) =>
        item.hotel?.nama_hotel ?? item.nama_hotel ?? "-";

    const namaVendor = (item) =>
        item.vendor?.nama_vendor ?? item.nama_vendor ?? "-";

    const daftarPenawaran = (hotel) =>
        hotel.penawaran_hotel ?? hotel.penawaranHotel ?? [];

    const lokasiHotel = (item) =>
        item.hotel?.lokasi_hotel ?? item.lokasi_hotel ?? "-";

    const bintangHotel = (item) =>
        Math.min(
            5,
            Math.max(
                0,
                Number(
                    item.bintang_hotel ??
                        item.bintang ??
                        item.hotel?.bintang_hotel ??
                        0
                ) || 0
            )
        );

    const statusNormal = (status) =>
        String(status ?? "").toLowerCase().trim();

    const isAktif = (status) =>
        ["aktif", "active"].includes(statusNormal(status));

    const isNonaktif = (status) =>
        ["nonaktif", "tidak aktif", "tidak_aktif", "inactive"].includes(
            statusNormal(status)
        );

    const isKedaluwarsa = (status) =>
        ["kedaluwarsa", "expired"].includes(statusNormal(status));

    // ==========================================
    // STATUS PENAWARAN
    // ==========================================

    const statusLabel = (status) => {
        if (isAktif(status)) return "Aktif";
        if (isNonaktif(status)) return "Tidak Aktif";
        if (isKedaluwarsa(status)) return "Kedaluwarsa";

        return status || "Belum Ditentukan";
    };

    const statusStyle = (status) => {
        if (isAktif(status)) {
            return "bg-emerald-50 text-emerald-700 ring-emerald-200";
        }

        if (isNonaktif(status)) {
            return "bg-slate-100 text-slate-600 ring-slate-200";
        }

        if (isKedaluwarsa(status)) {
            return "bg-rose-50 text-rose-700 ring-rose-200";
        }

        return "bg-amber-50 text-amber-700 ring-amber-200";
    };

    const StatusBadge = ({ status }) => (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${statusStyle(
                status
            )}`}
        >
            {isAktif(status) ? (
                <CheckCircle2 size={11} />
            ) : isKedaluwarsa(status) ? (
                <XCircle size={11} />
            ) : (
                <Clock size={11} />
            )}

            {statusLabel(status)}
        </span>
    );

    // ==========================================
    // BADGE LOKASI
    // ==========================================

    const LokasiBadge = ({ lokasi }) => (
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
            <MapPin size={12} className="shrink-0" />
            {lokasi}
        </span>
    );

    // ==========================================
    // BINTANG HOTEL
    // ==========================================

    const BintangHotel = ({ jumlah }) => {
        if (!jumlah) return null;

        return (
            <div
                className="mt-2 flex items-center gap-0.5"
                title={`Hotel bintang ${jumlah}`}
                aria-label={`Hotel bintang ${jumlah}`}
            >
                {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                        key={n}
                        size={13}
                        className={
                            n <= jumlah
                                ? "fill-amber-400 text-amber-400"
                                : "fill-slate-200 text-slate-200"
                        }
                    />
                ))}

                <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                    {jumlah}
                </span>
            </div>
        );
    };

    // ==========================================
    // JUMLAH HOTEL PER LOKASI
    // ==========================================

    const jumlahPerLokasi = useMemo(() => {
        const hitung = { semua: dataHotel.length };

        PILIHAN_LOKASI.forEach(({ value }) => {
            if (value === "semua") return;

            hitung[value] = dataHotel.filter(
                (item) =>
                    lokasiHotel(item).toLowerCase().trim() === value
            ).length;
        });

        return hitung;
    }, [dataHotel]);

    // ==========================================
    // PENCARIAN DAN FILTER LOKASI
    // ==========================================

    const filteredHotel = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return dataHotel.filter((item) => {
            const lokasi = lokasiHotel(item).toLowerCase().trim();

            const cocokVendor = daftarPenawaran(item).some((penawaran) =>
                namaVendor(penawaran).toLowerCase().includes(keyword)
            );

            const cocokPencarian =
                namaHotel(item).toLowerCase().includes(keyword) ||
                cocokVendor ||
                lokasi.includes(keyword);

            const cocokLokasi =
                filterLokasi === "semua" ||
                lokasi === filterLokasi.toLowerCase();

            return cocokPencarian && cocokLokasi;
        });
    }, [dataHotel, search, filterLokasi]);

    const hasilPenawaran = filteredHotel;

    // ==========================================
    // HAPUS PENAWARAN
    // ==========================================

    const handleDelete = (item, hotel) => {
        if (!isAdmin) return;

        const konfirmasi = window.confirm(
            `Hapus penawaran ${namaVendor(item)} untuk ${namaHotel(hotel)}?`
        );

        if (konfirmasi) {
            router.delete(`/penawaran-hotel/${item.id}`, {
                preserveScroll: true,
            });
        }
    };

    // ==========================================
    // TAMPILAN
    // ==========================================

    return (
        <>
            <Head title="Penawaran Hotel" />

            <AdminLayout title="Penawaran Hotel">
                <div className="min-h-screen bg-slate-50/70">
                    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">

                        
{/* HEADER */}
<div
    className={`rounded-xl px-6 py-5 text-white shadow-sm ${
        isAdmin ? "bg-[#17365D]" : "bg-[#123B39]"
    }`}
>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 className="text-2xl font-semibold tracking-tight">
                Penawaran Hotel
            </h1>

            <p className="mt-1 text-sm text-white/75">
                Harga dan masa berlaku penawaran per hotel.
            </p>
        </div>

        {isAdmin && (
            <Link
                href="/penawaran-hotel/tambah"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#17365D] transition hover:bg-slate-100"
            >
                <Plus size={17} />
                Tambah Penawaran
            </Link>
        )}
    </div>
</div>


                        {/* DAFTAR HOTEL */}
                        <section className="space-y-4">

                            {/* HEADER DAFTAR */}
                            <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Hasil Penawaran
                                    </h2>

                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">

                                        {/* PENCARIAN */}
                                        <div className="relative">
                                            <Search
                                                size={16}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type="text"
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                                placeholder="Cari hotel, vendor, lokasi..."
                                                className={`w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none transition sm:w-64 ${tema.focus}`}
                                            />
                                        </div>

                                        <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-600">
                                            {hasilPenawaran.length} hasil
                                        </span>
                                    </div>
                                </div>

                                {/* FILTER LOKASI */}
                                <div
                                    className="flex flex-wrap gap-2 border-t border-slate-100 pt-4"
                                    role="tablist"
                                    aria-label="Filter lokasi hotel"
                                >
                                    {PILIHAN_LOKASI.map(({ value, label }) => {
                                        const aktif = filterLokasi === value;

                                        return (
                                            <button
                                                key={value}
                                                type="button"
                                                role="tab"
                                                aria-selected={aktif}
                                                onClick={() =>
                                                    setFilterLokasi(value)
                                                }
                                                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                                                    aktif
                                                        ? tema.filterActive
                                                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                                }`}
                                            >
                                                {label}

                                                <span
                                                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                                                        aktif
                                                            ? "bg-white/20 text-white"
                                                            : "bg-slate-100 text-slate-500"
                                                    }`}
                                                >
                                                    {jumlahPerLokasi[value] ?? 0}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* CARD HOTEL */}
                            <div className="grid gap-4 md:grid-cols-2">
                                {hasilPenawaran.length > 0 ? (
                                    hasilPenawaran.map((hotel) => (
                                        <div
                                            key={hotel.id}
                                            className="flex min-w-0 flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm sm:p-5"
                                        >
                                            {/* IDENTITAS HOTEL */}
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="flex min-w-0 items-start gap-3">
                                                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${tema.primary}`}>
                                                        <Hotel size={21} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h3 className={`break-words text-base font-bold ${tema.text}`}>
                                                            {namaHotel(hotel)}
                                                        </h3>

                                                        <div>
                                                            <LokasiBadge
                                                                lokasi={lokasiHotel(hotel)}
                                                            />
                                                        </div>

                                                        <BintangHotel
                                                            jumlah={bintangHotel(hotel)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* DAFTAR VENDOR */}
                                            <div className="mt-4 divide-y divide-slate-100">
                                                {daftarPenawaran(hotel).map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="py-3 first:pt-0 last:pb-0"
                                                    >
                                                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                                                            {/* VENDOR DAN STATUS */}
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <Building2
                                                                        size={14}
                                                                        className={tema.icon}
                                                                    />

                                                                    <span className="text-sm font-semibold text-slate-800">
                                                                        {namaVendor(item)}
                                                                    </span>

                                                                    <StatusBadge
                                                                        status={item.status_penawaran}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* AKSI */}
                                                            <div className="flex shrink-0 items-center gap-1.5 border-t border-slate-100 pt-3 lg:border-l lg:border-t-0 lg:pl-3 lg:pt-0">

                                                                {/* DETAIL */}
                                                                <Link
                                                                    href={`/penawaran-hotel/${item.id}`}
                                                                    title="Detail Penawaran"
                                                                    className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 transition ${tema.detailHover}`}
                                                                >
                                                                    <Eye size={14} />
                                                                    Detail
                                                                </Link>

                                                                {/* EDIT DAN HAPUS - ADMIN SAJA */}
                                                                {isAdmin && (
                                                                    <>
                                                                        <Link
                                                                            href={`/penawaran-hotel/${item.id}/edit`}
                                                                            title="Edit Penawaran"
                                                                            aria-label={`Edit penawaran ${namaVendor(item)}`}
                                                                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                                                                        >
                                                                            <Pencil size={14} />
                                                                        </Link>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                handleDelete(item, hotel)
                                                                            }
                                                                            title="Hapus Penawaran"
                                                                            aria-label={`Hapus penawaran ${namaVendor(item)}`}
                                                                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    /* EMPTY STATE */
                                    <div className="rounded-lg border border-slate-200 bg-white px-4 py-14 text-center md:col-span-2">
                                        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${tema.light} ${tema.text}`}>
                                            <Hotel size={24} />
                                        </div>

                                        <h3 className={`mt-3 text-sm font-bold ${tema.text}`}>
                                            Tidak ada penawaran hotel
                                        </h3>

                                        <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                            {search || filterLokasi !== "semua"
                                                ? "Tidak ditemukan hotel yang sesuai dengan pencarian atau filter."
                                                : "Tambahkan penawaran hotel untuk mulai menyusun alternatif paket Umroh."}
                                        </p>

                                        {/* TAMBAH - ADMIN SAJA */}
                                        {isAdmin &&
                                            !search &&
                                            filterLokasi === "semua" && (
                                                <Link
                                                    href="/penawaran-hotel/tambah"
                                                    className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition ${tema.primary} ${tema.primaryHover}`}
                                                >
                                                    <Plus size={14} />
                                                    Tambah Penawaran
                                                </Link>
                                            )}
                                    </div>
                                )}
                            </div>

                            {/* PAGINATION */}
                            {penawaranHotel?.links &&
                                penawaranHotel.links.length > 3 && (
                                    <div className="flex flex-col gap-2 px-1 py-2 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-[10px] text-slate-500">
                                            Menampilkan{" "}
                                            <span className="font-semibold text-slate-700">
                                                {penawaranHotel.from ?? 0}
                                            </span>{" "}
                                            sampai{" "}
                                            <span className="font-semibold text-slate-700">
                                                {penawaranHotel.to ?? 0}
                                            </span>{" "}
                                            dari{" "}
                                            <span className="font-semibold text-slate-700">
                                                {penawaranHotel.total ?? 0}
                                            </span>{" "}
                                            penawaran
                                        </p>

                                        <div className="flex flex-wrap items-center gap-1">
                                            {penawaranHotel.links.map((link, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    disabled={!link.url}
                                                    onClick={() =>
                                                        link.url &&
                                                        router.visit(link.url, {
                                                            preserveScroll: true,
                                                        })
                                                    }
                                                    className={`min-w-8 rounded-lg px-3 py-2 text-xs font-medium transition ${
                                                        link.active
                                                            ? `${tema.primary} text-white`
                                                            : link.url
                                                                ? `border border-slate-200 bg-white text-slate-600 ${tema.paginationHover}`
                                                                : "cursor-not-allowed text-slate-300"
                                                    }`}
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                        </section>
                    </div>
                </div>
            </AdminLayout>
        </>
    );
}
