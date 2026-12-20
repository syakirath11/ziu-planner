import { useEffect, useMemo, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import {
    AlertTriangle,
    CheckCircle2,
    ExternalLink,
    Globe,
    ImagePlus,
    Move,
    Loader2,
    Plus,
    RotateCcw,
    Trash2,
    X,
} from "lucide-react";

// Ukuran asli brosur (lihat resources/views/paket/brosur/style.blade.php)
const LEBAR_BROSUR = 1080;
const TINGGI_BROSUR = 1350;

export const PILIHAN_DESAIN = [
    { value: "minimalis", nama: "Minimalis", deskripsi: "Bersih dan sederhana" },
    { value: "editorial", nama: "Editorial", deskripsi: "Gaya majalah perjalanan" },
    { value: "luxury", nama: "Luxury", deskripsi: "Gelap, kesan premium" },
    { value: "modern", nama: "Modern", deskripsi: "Kontemporer dan tegas" },
    { value: "islamic", nama: "Islami", deskripsi: "Ornamen hangat" },
];

const PILIHAN_WARNA = [
    { value: "navy", nama: "Navy", swatch: "#17365D" },
    { value: "zamzam", nama: "Zamzam", swatch: "#0F684F" },
    { value: "emas", nama: "Emas", swatch: "#8A6335" },
    { value: "teal", nama: "Teal", swatch: "#087E8B" },
    { value: "mono", nama: "Mono", swatch: "#292D32" },
];

const JENIS_PROMO = ["Tagline", "Diskon", "Gratis", "Bonus", "Promo", "Informasi Khusus"];

const TIPE_KAMAR = [
    { key: "quad", label: "Quad (4/kamar)" },
    { key: "triple", label: "Triple (3/kamar)" },
    { key: "double", label: "Double (2/kamar)" },
];

const rupiah = (n) =>
    Number(n) > 0 ? `Rp ${Math.round(Number(n)).toLocaleString("id-ID")}` : "-";

function Bagian({ judul, keterangan, children, aksi }) {
    return (
        <section className="border-b border-slate-100 px-5 py-4">
            <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold text-slate-900">{judul}</h3>
                    {keterangan && <p className="mt-0.5 text-xs text-slate-500">{keterangan}</p>}
                </div>
                {aksi}
            </div>
            {children}
        </section>
    );
}

// bisaKelola = Admin: boleh unggah/hapus foto dan menyimpan desain untuk
// website. Owner tetap bisa melihat pratinjau, cek harga, dan mengunduh.
export default function BrosurStudio({ paket, bankFoto = [], bisaKelola = false, onClose }) {
    // Mulai dari pengaturan yang terakhir diterbitkan (kalau ada).
    const tersimpan = paket.pengaturan_brosur || {};
    const [desain, setDesain] = useState(tersimpan.tema_brosur || "editorial");
    const [warna, setWarna] = useState(tersimpan.warna_brosur || "navy");
    const [foto, setFoto] = useState(tersimpan.foto || null); // null = foto bawaan desain
    const [promosi, setPromosi] = useState(
        (tersimpan.elemen_promosi || []).map((p, i) => ({ id: i + 1, jenis: p.jenis, teks: p.teks }))
    );
    const [menerbitkan, setMenerbitkan] = useState(false);
    const [waktuTerbit, setWaktuTerbit] = useState(tersimpan.diterbitkan_at || null);
    const [promoBaru, setPromoBaru] = useState({ jenis: "Tagline", teks: "" });
    const [mengunggah, setMengunggah] = useState(false);
    const [errorUnggah, setErrorUnggah] = useState("");
    const [memuat, setMemuat] = useState(true);
    const [sudahCek, setSudahCek] = useState(false);
    const [skala, setSkala] = useState(0.4);

    // Titik fokus foto utama (persen 0-100) dan zoom. null = posisi bawaan desain.
    const [fokus, setFokus] = useState(
        tersimpan.fokus_x != null && tersimpan.fokus_y != null
            ? { x: Number(tersimpan.fokus_x), y: Number(tersimpan.fokus_y) }
            : null
    );
    const [zoom, setZoom] = useState(Number(tersimpan.zoom) || 1);
    // Data area foto utama yang dibaca dari dalam pratinjau.
    const [hero, setHero] = useState(null); // { left, top, width, height, src, natW, natH, bawaan: {x,y} }
    const [menggeser, setMenggeser] = useState(false);
    const iframeRef = useRef(null);
    const gayaAsli = useRef("");
    const geser = useRef(null);

    const areaPratinjau = useRef(null);
    const inputFile = useRef(null);
    const jumlahFotoSebelumUnggah = useRef(0);

    // Ganti foto = posisi & zoom kembali ke bawaan, karena titik fokus milik foto lama.
    const pilihFoto = (path) => {
        setFoto(path);
        setFokus(null);
        setZoom(1);
    };

    // --- Cek harga: harga disetujui owner vs harga yang dihitung untuk brosur
    const cekHarga = useMemo(
        () =>
            TIPE_KAMAR.map(({ key, label }) => {
                const disetujui = Number(paket[`harga_jual_${key}`]) || 0;
                const brosur = Number(paket.harga_brosur?.[key]) || 0;
                return { key, label, disetujui, brosur, selisih: brosur - disetujui };
            }),
        [paket]
    );
    const hargaBeda = cekHarga.filter((r) => r.disetujui > 0 && r.selisih !== 0);
    const hargaKosong = cekHarga.every((r) => !r.brosur);
    const bolehUnduh = hargaBeda.length === 0 || sudahCek;

    // --- URL brosur (pratinjau & unduh memakai parameter yang sama)
    const parameter = useMemo(() => {
        const p = new URLSearchParams({ tema_brosur: desain, warna_brosur: warna });
        if (foto) p.set("foto", foto);
        const promoBersih = promosi.filter((x) => x.teks.trim());
        if (promoBersih.length) {
            p.set("elemen_promosi", JSON.stringify(promoBersih.map(({ jenis, teks }) => ({ jenis, teks: teks.trim() }))));
        }
        return p.toString();
    }, [desain, warna, foto, promosi]);

    const parameterUnduh = useMemo(() => {
        if (!fokus) return parameter;
        const p = new URLSearchParams(parameter);
        p.set("fokus_x", fokus.x.toFixed(1));
        p.set("fokus_y", fokus.y.toFixed(1));
        p.set("zoom", zoom.toFixed(2));
        return p.toString();
    }, [parameter, fokus, zoom]);

    const urlDasar = `/paket/${paket.perencanaan.id}/alternatif/${paket.id}/brosur`;

    // Tunda sedikit supaya pratinjau tidak dimuat ulang di setiap ketikan.
    const [parameterPratinjau, setParameterPratinjau] = useState(parameter);
    useEffect(() => {
        const t = setTimeout(() => setParameterPratinjau(parameter), 450);
        return () => clearTimeout(t);
    }, [parameter]);
    useEffect(() => setMemuat(true), [parameterPratinjau]);

    // ---- Foto utama di dalam pratinjau -------------------------------------
    const ambilFotoPratinjau = () => {
        try {
            return iframeRef.current?.contentDocument?.querySelector(".hero-photo") || null;
        } catch {
            return null;
        }
    };

    const bacaAreaFoto = () => {
        const img = ambilFotoPratinjau();
        if (!img) return setHero(null);
        const simpan = () => {
            // Area foto = kotak gambar itu sendiri, dipotong oleh bingkai .hero
            // (di beberapa desain foto hanya mengisi sebagian area hero).
            const r1 = img.getBoundingClientRect();
            const r2 = (img.closest(".hero") || img.parentElement).getBoundingClientRect();
            const kiri = Math.max(r1.left, r2.left);
            const atasK = Math.max(r1.top, r2.top);
            const kotak = {
                left: kiri,
                top: atasK,
                width: Math.min(r1.right, r2.right) - kiri,
                height: Math.min(r1.bottom, r2.bottom) - atasK,
            };
            gayaAsli.current = img.getAttribute("style") || "";
            const pos = (img.ownerDocument.defaultView.getComputedStyle(img).objectPosition || "50% 50%")
                .split(" ")
                .map((v) => (v.endsWith("%") ? parseFloat(v) : 50));
            setHero({
                left: kotak.left,
                top: kotak.top,
                width: kotak.width,
                height: kotak.height,
                boxW: r1.width,
                boxH: r1.height,
                src: img.currentSrc || img.src,
                natW: img.naturalWidth,
                natH: img.naturalHeight,
                bawaan: { x: pos[0] ?? 50, y: pos[1] ?? 50 },
            });
        };
        if (img.complete && img.naturalWidth) simpan();
        else img.addEventListener("load", simpan, { once: true });
    };

    // Terapkan titik fokus & zoom langsung ke pratinjau (tanpa memuat ulang).
    useEffect(() => {
        const img = ambilFotoPratinjau();
        if (!img || !hero) return;
        if (!fokus) {
            img.setAttribute("style", gayaAsli.current);
            return;
        }
        const titik = `${fokus.x}% ${fokus.y}%`;
        img.style.setProperty("object-position", titik, "important");
        img.style.transformOrigin = titik;
        img.style.transform = `scale(${zoom})`;
    }, [fokus, zoom, hero]);

    // Bagian foto yang terlihat (dalam pecahan 0-1 dari foto asli).
    const titikAktif = fokus || hero?.bawaan || { x: 50, y: 50 };
    const areaTerlihat = useMemo(() => {
        if (!hero?.natW) return null;
        const W = hero.boxW || hero.width;
        const H = hero.boxH || hero.height;
        const s0 = Math.max(W / hero.natW, H / hero.natH);
        const lebar = Math.min(1, W / (hero.natW * s0 * zoom));
        const tinggi = Math.min(1, H / (hero.natH * s0 * zoom));
        return {
            lebar,
            tinggi,
            kiri: (1 - lebar) * (titikAktif.x / 100),
            atas: (1 - tinggi) * (titikAktif.y / 100),
            s0,
        };
    }, [hero, zoom, titikAktif.x, titikAktif.y]);

    const batas = (v) => Math.max(0, Math.min(100, v));

    const mulaiGeser = (e) => {
        if (!hero || !areaTerlihat) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        geser.current = { x: e.clientX, y: e.clientY, awal: { ...titikAktif } };
        setMenggeser(true);
    };
    const saatGeser = (e) => {
        if (!geser.current || !areaTerlihat) return;
        const dx = (e.clientX - geser.current.x) / skala;
        const dy = (e.clientY - geser.current.y) / skala;
        const lebihX = hero.natW * areaTerlihat.s0 * zoom - (hero.boxW || hero.width);
        const lebihY = hero.natH * areaTerlihat.s0 * zoom - (hero.boxH || hero.height);
        setFokus({
            x: lebihX > 1 ? batas(geser.current.awal.x - (dx / lebihX) * 100) : geser.current.awal.x,
            y: lebihY > 1 ? batas(geser.current.awal.y - (dy / lebihY) * 100) : geser.current.awal.y,
        });
    };
    const selesaiGeser = () => {
        geser.current = null;
        setMenggeser(false);
    };

    // Roda mouse di atas foto = zoom (listener non-pasif supaya halaman tidak ikut bergulir).
    const lapisanGeser = useRef(null);
    useEffect(() => {
        const el = lapisanGeser.current;
        if (!el) return;
        const onWheel = (e) => {
            e.preventDefault();
            setZoom((z) => Math.max(1, Math.min(2.5, +(z - e.deltaY * 0.001).toFixed(2))));
            setFokus((f) => f || { ...(hero?.bawaan || { x: 50, y: 50 }) });
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [hero, memuat]);

    const peringatanFoto = [];
    if (hero?.natW) {
        if (hero.natW < 1200) peringatanFoto.push(`Resolusi foto kecil (${hero.natW} px). Hasil cetak bisa buram; gunakan foto minimal 1600 px.`);
        if (hero.natH > hero.natW) peringatanFoto.push("Foto berbentuk tegak, jadi banyak bagian atas/bawah yang terpotong.");
        if (zoom > 1 && hero.natW / zoom < 1000) peringatanFoto.push("Zoom terlalu besar untuk resolusi foto ini, hasil bisa pecah.");
    }
    if (desain === "modern") peringatanFoto.push("Desain Modern: sisi kiri foto tertutup panel warna. Letakkan objek utama di sisi kanan.");

    // Skala iframe agar brosur 1080×1350 muat di area pratinjau.
    useEffect(() => {
        const el = areaPratinjau.current;
        if (!el) return;
        const hitung = () => {
            const { width, height } = el.getBoundingClientRect();
            setSkala(Math.min((width - 48) / LEBAR_BROSUR, (height - 48) / TINGGI_BROSUR));
        };
        hitung();
        const ro = new ResizeObserver(hitung);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    // Setelah unggah berhasil, otomatis pilih foto unggahan terbaru.
    useEffect(() => {
        if (mengunggah) return;
        if (bankFoto.length > jumlahFotoSebelumUnggah.current && jumlahFotoSebelumUnggah.current > 0) {
            const terbaru = bankFoto.find((f) => f.unggahan);
            if (terbaru) pilihFoto(terbaru.path);
        }
        jumlahFotoSebelumUnggah.current = bankFoto.length;
    }, [bankFoto, mengunggah]);

    const unggah = (file) => {
        if (!file) return;
        setErrorUnggah("");
        jumlahFotoSebelumUnggah.current = bankFoto.length;
        setMengunggah(true);
        router.post(
            "/katalog-paket/foto",
            { foto: file },
            {
                forceFormData: true,
                preserveScroll: true,
                preserveState: true,
                only: ["bankFoto", "fotoKatalog"],
                onError: (e) => setErrorUnggah(e.foto || "Foto gagal diunggah."),
                onFinish: () => {
                    setMengunggah(false);
                    if (inputFile.current) inputFile.current.value = "";
                },
            }
        );
    };

    const hapusFoto = (path) => {
        if (!window.confirm("Hapus foto ini dari bank foto?")) return;
        if (foto === path) pilihFoto(null);
        router.delete("/katalog-paket/foto", {
            data: { path },
            preserveScroll: true,
            preserveState: true,
            only: ["bankFoto", "fotoKatalog"],
        });
    };

    // Kunci sederhana untuk tahu apakah pilihan sekarang sama dengan yang tayang.
    const kunciFokus = (x, y, z) => (x == null || y == null ? null : [Number(x).toFixed(1), Number(y).toFixed(1), Number(z || 1).toFixed(2)]);
    const kunciSekarang = JSON.stringify([
        desain,
        warna,
        foto || null,
        promosi.map((p) => [p.jenis, p.teks.trim()]),
        kunciFokus(fokus?.x, fokus?.y, zoom),
    ]);
    const [kunciTerbit, setKunciTerbit] = useState(() =>
        tersimpan.diterbitkan_at
            ? JSON.stringify([
                  tersimpan.tema_brosur,
                  tersimpan.warna_brosur,
                  tersimpan.foto || null,
                  (tersimpan.elemen_promosi || []).map((p) => [p.jenis, p.teks]),
                  kunciFokus(tersimpan.fokus_x, tersimpan.fokus_y, tersimpan.zoom),
              ])
            : null
    );
    const sudahTayang = kunciTerbit !== null && kunciTerbit === kunciSekarang;

    const terbitkan = () => {
        setMenerbitkan(true);
        router.post(
            `/katalog-paket/${paket.id}/terbitkan`,
            {
                tema_brosur: desain,
                warna_brosur: warna,
                foto,
                elemen_promosi: promosi
                    .filter((p) => p.teks.trim())
                    .map(({ jenis, teks }) => ({ jenis, teks: teks.trim() })),
                ...(fokus ? { fokus_x: +fokus.x.toFixed(1), fokus_y: +fokus.y.toFixed(1), zoom: +zoom.toFixed(2) } : {}),
            },
            {
                preserveScroll: true,
                preserveState: true,
                only: ["alternatifList"],
                onSuccess: () => {
                    setKunciTerbit(kunciSekarang);
                    setWaktuTerbit(new Date().toISOString());
                },
                onFinish: () => setMenerbitkan(false),
            }
        );
    };

    const tambahPromo = () => {
        const teks = promoBaru.teks.trim();
        if (!teks) return;
        setPromosi((p) => [...p, { id: Date.now(), jenis: promoBaru.jenis, teks }]);
        setPromoBaru((p) => ({ ...p, teks: "" }));
    };

    return (
        <div className="fixed inset-0 z-[100] flex bg-slate-950/50 p-0 sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Studio brosur"
                className="mx-auto flex h-full w-full max-w-7xl flex-col overflow-hidden bg-white sm:rounded-lg"
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-slate-900">Studio brosur</h2>
                        <p className="truncate text-xs text-slate-500">
                            {paket.perencanaan?.nama_perencanaan || "Paket Umroh"} · {paket.nama_alternatif}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="hidden text-xs text-slate-500 md:inline">
                            {sudahTayang
                                ? "Desain ini yang tampil di website"
                                : waktuTerbit
                                  ? "Ada perubahan yang belum disimpan"
                                  : "Website memakai desain bawaan"}
                        </span>
                        {bisaKelola && (
                        <button
                            type="button"
                            onClick={terbitkan}
                            disabled={!bolehUnduh || menerbitkan || sudahTayang}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {menerbitkan ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
                            {sudahTayang ? "Tersimpan" : "Simpan untuk website"}
                        </button>
                        )}
                        <a
                            href={bolehUnduh ? `${urlDasar}?${parameterUnduh}` : undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-disabled={!bolehUnduh}
                            onClick={(e) => !bolehUnduh && e.preventDefault()}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                                bolehUnduh
                                    ? "bg-[var(--brand)] text-white hover:bg-[var(--brand-dark)]"
                                    : "cursor-not-allowed bg-slate-100 text-slate-400"
                            }`}
                        >
                            <ExternalLink size={14} />
                            Buka untuk unduh PNG / PDF
                        </a>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label="Tutup"
                        >
                            <X size={17} />
                        </button>
                    </div>
                </div>

                <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
                    {/* PANEL PENGATURAN */}
                    <aside className="order-2 min-h-0 overflow-y-auto border-slate-200 lg:order-1 lg:w-[400px] lg:shrink-0 lg:border-r">
                        {/* CEK HARGA */}
                        <Bagian
                            judul="Cek harga"
                            keterangan="Harga yang tercetak di brosur dicocokkan dengan harga yang disetujui owner."
                        >
                            <div className={`rounded-md border ${hargaBeda.length ? "border-amber-300" : "border-slate-200"}`}>
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-slate-500">
                                            <th className="px-3 py-2 text-left font-medium">Kamar</th>
                                            <th className="px-3 py-2 text-right font-medium">Disetujui</th>
                                            <th className="px-3 py-2 text-right font-medium">Di brosur</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cekHarga.map((r) => {
                                            const beda = r.disetujui > 0 && r.selisih !== 0;
                                            return (
                                                <tr key={r.key} className={`border-b border-slate-50 last:border-0 ${beda ? "bg-amber-50" : ""}`}>
                                                    <td className="px-3 py-2 text-slate-700">{r.label}</td>
                                                    <td className="px-3 py-2 text-right tabular-nums text-slate-700">{rupiah(r.disetujui)}</td>
                                                    <td className={`px-3 py-2 text-right tabular-nums font-medium ${beda ? "text-amber-800" : "text-slate-900"}`}>
                                                        {rupiah(r.brosur)}
                                                        {beda && (
                                                            <span className="block text-[10px] font-normal">
                                                                {r.selisih > 0 ? "+" : "−"}
                                                                {rupiah(Math.abs(r.selisih))}
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {hargaKosong ? (
                                <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
                                    <AlertTriangle size={14} className="mt-px shrink-0" />
                                    Rincian biaya alternatif ini belum lengkap, jadi harga di brosur bisa kosong.
                                </p>
                            ) : hargaBeda.length === 0 ? (
                                <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
                                    <CheckCircle2 size={14} />
                                    Harga brosur sama dengan harga yang disetujui owner.
                                </p>
                            ) : (
                                <div className="mt-2 rounded-md bg-amber-50 p-3 text-xs text-amber-900">
                                    <p className="flex items-start gap-1.5 font-medium">
                                        <AlertTriangle size={14} className="mt-px shrink-0" />
                                        {hargaBeda.length} harga berbeda dari keputusan owner.
                                    </p>
                                    <p className="mt-1 text-amber-800">
                                        Biasanya karena kurs atau komponen biaya berubah setelah disetujui. Ajukan revisi harga
                                        kalau perlu, atau centang di bawah kalau selisihnya memang disengaja.
                                    </p>
                                    <label className="mt-2 flex items-center gap-2 font-medium">
                                        <input
                                            type="checkbox"
                                            checked={sudahCek}
                                            onChange={(e) => setSudahCek(e.target.checked)}
                                            className="rounded border-amber-400"
                                        />
                                        Sudah saya cek, tetap pakai harga brosur
                                    </label>
                                </div>
                            )}
                        </Bagian>

                        {/* FOTO */}
                        <Bagian
                            judul="Foto utama"
                            keterangan={bisaKelola ? "Pilih dari bank foto atau unggah foto sendiri (JPG/PNG/WEBP, maks. 5 MB)." : "Pilih dari bank foto untuk melihat pratinjau."}
                            aksi={
                                foto && (
                                    <button
                                        type="button"
                                        onClick={() => pilihFoto(null)}
                                        className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
                                    >
                                        <RotateCcw size={12} />
                                        Bawaan
                                    </button>
                                )
                            }
                        >
                            <div className="grid grid-cols-3 gap-2">
                                {bisaKelola && (
                                <button
                                    type="button"
                                    onClick={() => inputFile.current?.click()}
                                    disabled={mengunggah}
                                    className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-md border border-dashed border-slate-300 text-[11px] text-slate-500 transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)] disabled:opacity-60"
                                >
                                    {mengunggah ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}
                                    {mengunggah ? "Mengunggah" : "Unggah"}
                                </button>
                                )}
                                {bankFoto.map((f) => {
                                    const aktif = foto === f.path;
                                    return (
                                        <div key={f.path} className="group relative">
                                            <button
                                                type="button"
                                                onClick={() => pilihFoto(aktif ? null : f.path)}
                                                aria-pressed={aktif}
                                                title={f.nama}
                                                className={`block aspect-[4/3] w-full overflow-hidden rounded-md border-2 bg-slate-100 ${
                                                    aktif ? "border-[var(--brand)]" : "border-transparent hover:border-slate-300"
                                                }`}
                                            >
                                                <img src={f.url} alt={f.nama} loading="lazy" className="h-full w-full object-contain" />
                                                {aktif && (
                                                    <span className="absolute left-1 top-1 rounded bg-[var(--brand)] p-0.5 text-white">
                                                        <CheckCircle2 size={12} />
                                                    </span>
                                                )}
                                            </button>
                                            {bisaKelola && f.unggahan && (
                                                <button
                                                    type="button"
                                                    onClick={() => hapusFoto(f.path)}
                                                    className="absolute right-1 top-1 hidden rounded bg-white/90 p-1 text-rose-600 group-hover:block"
                                                    aria-label={`Hapus ${f.nama}`}
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            <input
                                ref={inputFile}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => unggah(e.target.files?.[0])}
                            />
                            {errorUnggah && <p className="mt-2 text-xs text-rose-600">{errorUnggah}</p>}
                        </Bagian>

                        {/* POSISI FOTO */}
                        {hero?.natW > 0 && areaTerlihat && (
                            <Bagian
                                judul="Posisi foto"
                                keterangan="Geser foto langsung di pratinjau, atau klik bagian penting foto di bawah. Kotak terang = bagian yang tampil di brosur."
                                aksi={
                                    fokus && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFokus(null);
                                                setZoom(1);
                                            }}
                                            className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-500 hover:text-slate-800"
                                        >
                                            <RotateCcw size={12} />
                                            Reset
                                        </button>
                                    )
                                }
                            >
                                <div
                                    className="relative mx-auto cursor-crosshair overflow-hidden rounded-md bg-slate-200"
                                    style={{ aspectRatio: `${hero.natW} / ${hero.natH}`, maxHeight: 220, maxWidth: "100%" }}
                                    onClick={(e) => {
                                        const k = e.currentTarget.getBoundingClientRect();
                                        setFokus({
                                            x: batas(((e.clientX - k.left) / k.width) * 100),
                                            y: batas(((e.clientY - k.top) / k.height) * 100),
                                        });
                                    }}
                                    role="button"
                                    aria-label="Klik untuk menentukan titik fokus foto"
                                >
                                    <img src={hero.src} alt="" className="h-full w-full select-none object-contain" draggable={false} />
                                    <div
                                        className="pointer-events-none absolute rounded-sm ring-2 ring-white"
                                        style={{
                                            left: `${areaTerlihat.kiri * 100}%`,
                                            top: `${areaTerlihat.atas * 100}%`,
                                            width: `${areaTerlihat.lebar * 100}%`,
                                            height: `${areaTerlihat.tinggi * 100}%`,
                                            boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.55)",
                                        }}
                                    />
                                    <span
                                        className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--brand)]"
                                        style={{ left: `${titikAktif.x}%`, top: `${titikAktif.y}%` }}
                                    />
                                </div>

                                <label className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                                    <span className="w-10 shrink-0">Zoom</span>
                                    <input
                                        type="range"
                                        min={1}
                                        max={2.5}
                                        step={0.05}
                                        value={zoom}
                                        onChange={(e) => {
                                            setZoom(Number(e.target.value));
                                            setFokus((f) => f || { ...hero.bawaan });
                                        }}
                                        className="flex-1 accent-[var(--brand)]"
                                    />
                                    <span className="w-10 text-right tabular-nums">{Math.round(zoom * 100)}%</span>
                                </label>

                                <p className="mt-2 text-[11px] text-slate-500">
                                    Foto {hero.natW} × {hero.natH} px · {fokus ? `fokus ${Math.round(fokus.x)}%, ${Math.round(fokus.y)}%` : "posisi bawaan desain"}
                                </p>

                                {peringatanFoto.length > 0 && (
                                    <ul className="mt-2 space-y-1">
                                        {peringatanFoto.map((p) => (
                                            <li key={p} className="flex items-start gap-1.5 text-[11px] text-amber-700">
                                                <AlertTriangle size={12} className="mt-px shrink-0" />
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Bagian>
                        )}

                        {/* DESAIN & WARNA */}
                        <Bagian judul="Desain & warna">
                            <div className="grid grid-cols-2 gap-1.5">
                                {PILIHAN_DESAIN.map((d) => (
                                    <button
                                        key={d.value}
                                        type="button"
                                        onClick={() => setDesain(d.value)}
                                        aria-pressed={desain === d.value}
                                        className={`rounded-md border px-3 py-2 text-left transition-colors ${
                                            desain === d.value
                                                ? "border-[var(--brand)] bg-[var(--brand-50)]"
                                                : "border-slate-200 hover:border-slate-300"
                                        }`}
                                    >
                                        <span className="block text-xs font-medium text-slate-900">{d.nama}</span>
                                        <span className="block text-[11px] text-slate-500">{d.deskripsi}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {PILIHAN_WARNA.map((w) => (
                                    <button
                                        key={w.value}
                                        type="button"
                                        onClick={() => setWarna(w.value)}
                                        aria-pressed={warna === w.value}
                                        className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs transition-colors ${
                                            warna === w.value ? "border-slate-900 text-slate-900" : "border-slate-200 text-slate-600 hover:border-slate-300"
                                        }`}
                                    >
                                        <span className="h-4 w-4 rounded-full" style={{ backgroundColor: w.swatch }} />
                                        {w.nama}
                                    </button>
                                ))}
                            </div>
                        </Bagian>

                        {/* PROMOSI */}
                        <Bagian judul="Teks promosi" keterangan="Opsional. Langsung terlihat di pratinjau.">
                            <div className="flex gap-2">
                                <select
                                    value={promoBaru.jenis}
                                    onChange={(e) => setPromoBaru((p) => ({ ...p, jenis: e.target.value }))}
                                    className="rounded-md border border-slate-200 px-2 py-2 text-xs text-slate-700 focus:border-[var(--brand)] focus:outline-none"
                                    aria-label="Jenis promosi"
                                >
                                    {JENIS_PROMO.map((j) => (
                                        <option key={j}>{j}</option>
                                    ))}
                                </select>
                                <input
                                    value={promoBaru.teks}
                                    onChange={(e) => setPromoBaru((p) => ({ ...p, teks: e.target.value }))}
                                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), tambahPromo())}
                                    maxLength={150}
                                    placeholder="Gratis perlengkapan umroh"
                                    className="min-w-0 flex-1 rounded-md border border-slate-200 px-3 py-2 text-xs focus:border-[var(--brand)] focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={tambahPromo}
                                    className="rounded-md border border-slate-300 px-2.5 text-slate-700 hover:bg-slate-50"
                                    aria-label="Tambah promosi"
                                >
                                    <Plus size={15} />
                                </button>
                            </div>
                            {promosi.length > 0 && (
                                <ul className="mt-2 divide-y divide-slate-100 rounded-md border border-slate-200">
                                    {promosi.map((p) => (
                                        <li key={p.id} className="flex items-center gap-2 px-3 py-2 text-xs">
                                            <span className="shrink-0 font-medium text-slate-500">{p.jenis}</span>
                                            <input
                                                value={p.teks}
                                                maxLength={150}
                                                onChange={(e) =>
                                                    setPromosi((list) => list.map((x) => (x.id === p.id ? { ...x, teks: e.target.value } : x)))
                                                }
                                                className="min-w-0 flex-1 border-0 p-0 text-xs text-slate-800 focus:ring-0"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setPromosi((list) => list.filter((x) => x.id !== p.id))}
                                                className="text-slate-400 hover:text-rose-600"
                                                aria-label="Hapus promosi"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Bagian>
                    </aside>

                    {/* PRATINJAU */}
                    <div
                        ref={areaPratinjau}
                        className="relative order-1 flex h-[55vh] shrink-0 items-center justify-center overflow-hidden bg-slate-100 lg:order-2 lg:h-auto lg:flex-1"
                    >
                        <div
                            className="relative overflow-hidden bg-white ring-1 ring-slate-200"
                            style={{ width: LEBAR_BROSUR * skala, height: TINGGI_BROSUR * skala }}
                        >
                            <iframe
                                ref={iframeRef}
                                key={parameterPratinjau}
                                title="Pratinjau brosur"
                                src={`${urlDasar}?${parameterPratinjau}&preview=1`}
                                onLoad={() => {
                                    setMemuat(false);
                                    bacaAreaFoto();
                                }}
                                className="origin-top-left border-0"
                                style={{ width: LEBAR_BROSUR, height: TINGGI_BROSUR, transform: `scale(${skala})` }}
                            />
                            {hero && !memuat && (
                                <div
                                    ref={lapisanGeser}
                                    onPointerDown={mulaiGeser}
                                    onPointerMove={saatGeser}
                                    onPointerUp={selesaiGeser}
                                    onPointerCancel={selesaiGeser}
                                    onDoubleClick={() => {
                                        setFokus(null);
                                        setZoom(1);
                                    }}
                                    title="Geser untuk mengatur posisi foto · gulir untuk zoom · klik dua kali untuk reset"
                                    className={`group absolute touch-none ${menggeser ? "cursor-grabbing" : "cursor-grab"}`}
                                    style={{
                                        left: hero.left * skala,
                                        top: hero.top * skala,
                                        width: hero.width * skala,
                                        height: hero.height * skala,
                                    }}
                                >
                                    <span
                                        className={`pointer-events-none absolute inset-0 rounded-sm ring-2 ring-[var(--brand)] transition-opacity ${menggeser ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                                    />
                                    <span
                                        className={`pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-slate-900/75 px-2 py-1 text-[10px] text-white transition-opacity ${menggeser ? "opacity-0" : "opacity-0 group-hover:opacity-100"}`}
                                    >
                                        <Move size={11} />
                                        Geser foto · gulir untuk zoom
                                    </span>
                                </div>
                            )}
                            {memuat && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                                    <Loader2 size={22} className="animate-spin text-slate-400" />
                                </div>
                            )}
                        </div>
                        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] text-slate-500">
                            Pratinjau 1080 × 1350 px · {Math.round(skala * 100)}%
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
