import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    Eye,
    Hotel,
    MapPin,
    Pencil,
    Plus,
    Search,
    Star,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const LOKASI = ['Semua Lokasi', 'Makkah', 'Madinah', 'Transit Domestik'];

const normalisasi = (value) => String(value ?? '').toLowerCase().trim();

const statusHotel = (status) => {
    const value = normalisasi(status);
    if (['aktif', 'active'].includes(value)) return 'aktif';
    if (['tidak aktif', 'tidak_aktif', 'nonaktif', 'inactive'].includes(value)) {
        return 'tidak_aktif';
    }
    if (['kedaluwarsa', 'expired'].includes(value)) return 'kedaluwarsa';
    return value;
};

const labelStatus = (status) => {
    const value = statusHotel(status);
    if (value === 'aktif') return 'Aktif';
    if (value === 'tidak_aktif') return 'Tidak Aktif';
    if (value === 'kedaluwarsa') return 'Kedaluwarsa';
    return status || 'Belum ditentukan';
};

const styleStatus = (status) => {
    const value = statusHotel(status);
    if (value === 'aktif') return 'bg-emerald-100 text-emerald-800';
    if (value === 'kedaluwarsa') return 'bg-rose-100 text-rose-700';
    if (value === 'tidak_aktif') return 'bg-slate-100 text-slate-600';
    return 'bg-amber-100 text-amber-800';
};

const hotelName = (hotel) =>
    hotel?.hotel?.nama_hotel || hotel?.nama_hotel || '-';

const hotelLocation = (hotel) =>
    hotel?.hotel?.lokasi_hotel || hotel?.lokasi_hotel || '-';

const hotelStars = (hotel) =>
    Math.min(
        5,
        Math.max(0, Number(hotel?.bintang ?? hotel?.hotel?.bintang ?? 0) || 0)
    );

const vendorName = (offer) =>
    offer?.vendor?.nama_vendor || offer?.nama_vendor || '-';

const hotelOffers = (hotel) =>
    hotel?.penawaran_hotel || hotel?.penawaranHotel || [];

const quadPrice = (offer) => {
    const prices = (Array.isArray(offer?.data_periode_harga)
        ? offer.data_periode_harga
        : []
    )
        .map((period) => Number(period.quad))
        .filter((price) => Number.isFinite(price));

    return prices.length ? Math.min(...prices) : null;
};

const formatTanggal = (value) => {
    if (!value) return '-';
    const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? '-'
        : date.toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          });
};

const formatHarga = (price, currency = 'SAR') => {
    if (price === null || price === undefined || !Number.isFinite(Number(price))) {
        return '-';
    }
    const formatted = new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 2,
    }).format(Number(price));
    return currency === 'IDR' ? `Rp ${formatted}` : `${currency} ${formatted}`;
};

export default function Index({ penawaranHotel }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [search, setSearch] = useState('');
    const [filterLokasi, setFilterLokasi] = useState('Semua Lokasi');
    const [filterBintang, setFilterBintang] = useState('');
    const [expandedHotel, setExpandedHotel] = useState({});
    const hotels = penawaranHotel?.data ?? [];

    const filteredHotels = useMemo(() => {
        const keyword = normalisasi(search);

        return hotels.filter((hotel) => {
            const location = normalisasi(hotelLocation(hotel));
            const matchesSearch =
                !keyword ||
                normalisasi(hotelName(hotel)).includes(keyword) ||
                location.includes(keyword) ||
                hotelOffers(hotel).some((offer) =>
                    normalisasi(vendorName(offer)).includes(keyword)
                );
            const matchesLocation =
                filterLokasi === 'Semua Lokasi' ||
                location === normalisasi(filterLokasi);
            const matchesStars =
                filterBintang === '' || hotelStars(hotel) === Number(filterBintang);

            return matchesSearch && matchesLocation && matchesStars;
        });
    }, [hotels, search, filterLokasi, filterBintang]);

    const visibleOffers = (hotel) => {
        const keyword = normalisasi(search);
        const searchMatchesHotel =
            normalisasi(hotelName(hotel)).includes(keyword) ||
            normalisasi(hotelLocation(hotel)).includes(keyword);

        return [...hotelOffers(hotel)]
            .filter(
                (offer) =>
                    !keyword ||
                    searchMatchesHotel ||
                    normalisasi(vendorName(offer)).includes(keyword)
            )
            .sort(
                (a, b) => (quadPrice(a) ?? Infinity) - (quadPrice(b) ?? Infinity)
            );
    };

    const cheapestOffer = (hotel) =>
        [...hotelOffers(hotel)].sort(
            (a, b) => (quadPrice(a) ?? Infinity) - (quadPrice(b) ?? Infinity)
        )[0];

    const handleDelete = (offer, hotel) => {
        if (!isAdmin) return;
        if (
            window.confirm(
                `Hapus penawaran ${vendorName(offer)} untuk ${hotelName(hotel)}?`
            )
        ) {
            router.delete(`/penawaran-hotel/${offer.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title="Penawaran Hotel" />
            <AdminLayout title="Penawaran Hotel">
                <div className="space-y-4 pb-8">
                        <header className="relative overflow-hidden rounded-2xl bg-[var(--banner,#10243A)] p-5 text-white shadow-md sm:px-6">
                            <span className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border-[20px] border-white/[0.04]" />
                            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent shadow-inner">
                                        <Hotel size={24} />
                                    </span>
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                            Data Akomodasi
                                        </p>
                                        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                                            Penawaran Hotel
                                        </h1>
                                        <p className="mt-1 text-xs text-white/70">
                                            Kelola hotel, vendor, dan perbandingan harga kamar.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-3 sm:justify-end">
                                    <span className="rounded-lg border border-white/15 bg-white/[0.08] px-3 py-2 text-xs font-medium text-white/85">
                                        {filteredHotels.length} hotel
                                    </span>
                                    {isAdmin && (
                                        <Link
                                            href="/penawaran-hotel/tambah"
                                            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-admin-dark shadow-sm transition hover:-translate-y-0.5 hover:brightness-105 hover:shadow-md"
                                        >
                                            <Plus size={16} />
                                            Tambah Penawaran
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </header>

                        <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                                <Star size={14} className="text-[var(--banner,#10243A)]" />
                                Cari dan filter penawaran hotel
                            </div>
                            <div className="grid gap-2 sm:grid-cols-3">
                                <div className="relative">
                                    <Search
                                        size={16}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        aria-label="Cari hotel atau vendor"
                                        placeholder="Cari hotel atau vendor..."
                                        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[var(--banner,#10243A)] focus:bg-white focus:ring-2 focus:ring-[var(--banner,#10243A)]/10"
                                    />
                                </div>
                                <select
                                    value={filterBintang}
                                    onChange={(event) => setFilterBintang(event.target.value)}
                                    aria-label="Filter bintang"
                                    className="h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-600 outline-none transition focus:border-[var(--banner,#10243A)] focus:bg-white"
                                >
                                    <option value="">Semua Bintang</option>
                                    {[5, 4, 3, 2, 1].map((stars) => (
                                        <option key={stars} value={stars}>
                                            {stars} Bintang
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={filterLokasi}
                                    onChange={(event) => setFilterLokasi(event.target.value)}
                                    aria-label="Filter lokasi"
                                    className="h-10 rounded-lg border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-600 outline-none transition focus:border-[var(--banner,#10243A)] focus:bg-white"
                                >
                                    {LOKASI.map((location) => (
                                        <option key={location} value={location}>
                                            {location}
                                        </option>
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
                                    {filteredHotels.length} hotel
                                </p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] text-left text-xs">
                                    <thead className="bg-white text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-3 py-3">Hotel</th>
                                            <th className="px-3 py-3">Lokasi</th>
                                            <th className="px-3 py-3">Penawaran Vendor</th>
                                            <th className="px-3 py-3">Harga Termurah (Quad/Mlm)</th>
                                            <th className="px-3 py-3">Status</th>
                                            <th className="px-3 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {filteredHotels.length ? (
                                            filteredHotels.map((hotel) => {
                                                const offers = hotelOffers(hotel);
                                                const cheapest = cheapestOffer(hotel);
                                                const isExpanded = Boolean(expandedHotel[hotel.id]);

                                                return (
                                                    <FragmentRow
                                                        key={hotel.id}
                                                        hotel={hotel}
                                                        offers={offers}
                                                        visibleOffers={visibleOffers(hotel)}
                                                        cheapest={cheapest}
                                                        isExpanded={isExpanded}
                                                        isAdmin={isAdmin}
                                                        onToggle={() =>
                                                            setExpandedHotel((current) => ({
                                                                ...current,
                                                                [hotel.id]: !current[hotel.id],
                                                            }))
                                                        }
                                                        onDelete={handleDelete}
                                                    />
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-14 text-center">
                                                    <Hotel size={26} className="mx-auto text-slate-300" />
                                                    <p className="mt-2 text-sm font-semibold text-slate-700">
                                                        Tidak ada penawaran hotel
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Coba sesuaikan filter bintang atau lokasi.
                                                    </p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {penawaranHotel?.links?.length > 3 && (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-slate-500">
                                    Menampilkan {penawaranHotel.from ?? 0}–{penawaranHotel.to ?? 0} dari{' '}
                                    {penawaranHotel.total ?? 0} hotel
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {penawaranHotel.links.map((link, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() =>
                                                link.url &&
                                                router.visit(link.url, { preserveScroll: true })
                                            }
                                            className={`min-w-8 rounded-md px-3 py-2 text-xs ${
                                                link.active
                                                    ? 'bg-[#17365D] text-white'
                                                    : link.url
                                                        ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                        : 'cursor-not-allowed text-slate-300'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                </div>
            </AdminLayout>
        </>
    );
}

function FragmentRow({
    hotel,
    offers,
    visibleOffers,
    cheapest,
    isExpanded,
    isAdmin,
    onToggle,
    onDelete,
}) {
    const lowestPrice = cheapest ? quadPrice(cheapest) : null;
    const currency = cheapest?.mata_uang || 'SAR';
    const summaryStatus = cheapest?.status_penawaran || offers[0]?.status_penawaran;
    const stars = hotelStars(hotel);

    return (
        <>
            <tr className="text-xs text-slate-700 transition-colors hover:bg-slate-50/80">
                <td className="min-w-[165px] px-3 py-3 align-middle">
                    <div className="font-semibold text-slate-900">{hotelName(hotel)}</div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-600">
                        {stars > 0 && (
                            <>
                                <Star size={12} className="fill-amber-400 text-amber-400" />
                                <span>Bintang {stars}</span>
                            </>
                        )}
                    </div>
                </td>
                <td className="px-3 py-3 align-middle">
                    <span className="inline-flex items-center gap-1">
                        <MapPin size={12} className="text-slate-400" />
                        {hotelLocation(hotel)}
                    </span>
                </td>
                <td className="px-3 py-3 align-middle">
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-800">
                        {offers.length} Vendor
                    </span>
                </td>
                <td className="px-3 py-3 align-middle font-semibold text-slate-900">
                    {formatHarga(lowestPrice, currency)}
                </td>
                <td className="px-3 py-3 align-middle">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styleStatus(summaryStatus)}`}>
                        {labelStatus(summaryStatus)}
                    </span>
                </td>
                <td className="px-3 py-3 text-right align-middle">
                    <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={onToggle}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                        {isExpanded ? 'Tutup Vendor' : 'Lihat Vendor'}
                        <ChevronDown
                            size={12}
                            className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        />
                    </button>
                </td>
            </tr>
            {isExpanded && (
                <tr>
                    <td colSpan="6" className="bg-slate-50/80 px-4 py-3">
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-3 py-2.5">
                                <h3 className="text-[11px] font-semibold text-slate-800">
                                    Perbandingan Vendor — {hotelName(hotel)}
                                </h3>
                                <p className="text-[10px] text-slate-500">
                                    Diurutkan dari harga Quad termurah
                                </p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[740px] text-left">
                                    <thead className="text-[10px] font-medium text-slate-500">
                                        <tr>
                                            <th className="px-3 py-2">Nama Vendor</th>
                                            <th className="px-3 py-2">Harga Quad / Malam</th>
                                            <th className="px-3 py-2">Tanggal Penawaran</th>
                                            <th className="px-3 py-2">Status</th>
                                            <th className="px-3 py-2 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-[10px] text-slate-700">
                                        {visibleOffers.length ? (
                                            visibleOffers.map((offer) => (
                                                <tr key={offer.id}>
                                                    <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-800">
                                                        {vendorName(offer)}
                                                        {offer.id === cheapest?.id && (
                                                            <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-semibold text-emerald-800">
                                                                Termurah
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-2.5 font-semibold">
                                                        {formatHarga(quadPrice(offer), offer.mata_uang || 'SAR')}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-2.5">
                                                        {formatTanggal(offer.tanggal_penawaran)}
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${styleStatus(offer.status_penawaran)}`}>
                                                            {labelStatus(offer.status_penawaran)}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <div className="flex justify-end gap-1">
                                                            <Link
                                                                href={`/penawaran-hotel/${offer.id}`}
                                                                title="Lihat detail"
                                                                className="rounded p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                                                            >
                                                                <Eye size={14} />
                                                            </Link>
                                                            {isAdmin && (
                                                                <>
                                                                    <Link
                                                                        href={`/penawaran-hotel/${offer.id}/edit`}
                                                                        title="Edit penawaran"
                                                                        className="rounded p-1 text-slate-500 hover:bg-amber-50 hover:text-amber-700"
                                                                    >
                                                                        <Pencil size={14} />
                                                                    </Link>
                                                                    <button
                                                                        type="button"
                                                                        title="Hapus penawaran"
                                                                        onClick={() => onDelete(offer, hotel)}
                                                                        className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="px-3 py-5 text-center text-slate-500">
                                                    Tidak ada vendor yang sesuai filter.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
}
