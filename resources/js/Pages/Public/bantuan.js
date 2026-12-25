// Fungsi bersama halaman publik.

export const WA_LINK = "https://wa.me/6282186227662";

export const TIPE_KAMAR = [
    { key: "harga_jual_quad", nama: "Quad", isi: "4 orang sekamar" },
    { key: "harga_jual_triple", nama: "Triple", isi: "3 orang sekamar" },
    { key: "harga_jual_double", nama: "Double", isi: "2 orang sekamar" },
];

export const rupiah = (nilai) =>
    Number(nilai) > 0
        ? new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
          }).format(Number(nilai))
        : "Hubungi kami";

export const hargaTerendah = (item) => {
    const harga = TIPE_KAMAR.map(({ key }) => Number(item[key])).filter((n) => n > 0);

    return harga.length ? Math.min(...harga) : null;
};

export const kunciTanggal = (tanggal) => String(tanggal || "").slice(0, 10);

// Tanggal dibaca apa adanya supaya tidak bergeser karena zona waktu.
export const formatTanggal = (tanggal, opsi) => {
    const date = new Date(`${kunciTanggal(tanggal)}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? ""
        : new Intl.DateTimeFormat("id-ID", opsi).format(date);
};
