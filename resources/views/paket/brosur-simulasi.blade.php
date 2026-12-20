<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>
        Brosur {{ $judulBrosur ?? $namaPerencanaan ?? data_get($perencanaan ?? null, 'nama_perencanaan', 'Umroh') }}
        - ZIU Tour &amp; Travel
    </title>

    @php
        /* ---------- INFORMASI BROSUR ---------- */

        $judulUtama = trim((string) (
            $judulBrosur
            ?? data_get($perencanaan ?? null, 'nama_perencanaan')
            ?? ($namaPerencanaan ?? 'Perencanaan Paket Umroh')
        ));

        if ($judulUtama === '') {
            $judulUtama = 'Perencanaan Paket Umroh';
        }

        $namaAlternatifFinal = trim((string) (
            data_get($alternatif ?? null, 'nama_alternatif')
            ?? ($namaAlternatif ?? 'Paket Umroh')
        ));

        $daftarDesain = ['minimalis', 'editorial', 'luxury', 'modern', 'islamic'];

        $desain = in_array($desain ?? null, $daftarDesain, true)
            ? $desain
            : 'minimalis';

        $badgeFinal  = trim((string) ($badge ?? ''));
        $ribbonFinal = trim((string) ($ribbon ?? ''));

        /* ---------- TANGGAL DAN PENERBANGAN ---------- */

        $tanggalBerangkatFinal = $tanggalBerangkat ?? '-';
        $tanggalPulangFinal    = $tanggalPulang ?? '-';

        $jumlahHariFinal = !empty($jumlahHari) && (int) $jumlahHari > 0
            ? (int) $jumlahHari
            : null;

        $maskapaiFinal = $maskapai ?? '-';

        /* ---------- HARGA PAKET ---------- */

        $hargaJual = is_array($hargaJual ?? null) ? $hargaJual : [];

        $hargaList = [
            'quad'   => $hargaJual['quad'] ?? 0,
            'triple' => $hargaJual['triple'] ?? 0,
            'double' => $hargaJual['double'] ?? 0,
        ];

        $fmtRupiah = function ($nominal) {
            $angka = (float) preg_replace('/[^0-9.\-]/', '', (string) $nominal);

            return $angka > 0
                ? 'Rp ' . number_format($angka, 0, ',', '.')
                : 'Hubungi kami';
        };

        $labelTipeKamar = [
            'quad'   => 'QUAD · 4 ORANG',
            'triple' => 'TRIPLE · 3 ORANG',
            'double' => 'DOUBLE · 2 ORANG',
        ];

        /* ---------- FASILITAS PAKET ---------- */

        $includeFinal = is_array($include ?? null)
            ? $include
            : [
                'Tiket pesawat pulang-pergi',
                'Visa umroh',
                'Transportasi selama program',
                'Makan sesuai program',
                'Manasik dan bimbingan',
                'Tour leader dan muthawwif',
                'Handling bandara',
                'Asuransi perjalanan',
                'Air zamzam 5 liter',
                'Perlengkapan umroh',
            ];

        $includeFinal = array_values(array_filter(
            $includeFinal,
            function ($item) {
                return trim((string) $item) !== ''
                    && stripos((string) $item, 'hotel') === false;
            }
        ));

        $excludeFinal = $exclude ?? $tidakTermasuk ?? [
            'Force Majeure',
            'Pembuatan paspor',
            'Suntik vaksin',
            'Keperluan pribadi',
        ];

        if (!is_array($excludeFinal)) {
            $excludeFinal = array_filter(
                array_map('trim', preg_split('/[\r\n,;]+/', (string) $excludeFinal))
            );
        }

        /* ---------- RUTE PENERBANGAN ---------- */

        $infoRuteFinal = is_array($infoRute ?? null)
            ? $infoRute
            : (
                is_string($infoRute ?? null)
                    ? array_filter(array_map('trim', explode(',', $infoRute)))
                    : []
            );

        /* ---------- BONUS DAN INFORMASI TAMBAHAN ---------- */

        $bonusInfo = [];

        foreach ((array) ($bonus ?? []) as $item) {
            if (trim((string) $item) !== '') {
                $bonusInfo[] = trim((string) $item);
            }
        }

        $promoFinal = array_values(array_filter(
            (array) ($elemenPromosi ?? []),
            fn ($item) => is_array($item)
                && trim((string) ($item['teks'] ?? '')) !== ''
        ));

        /* ---------- CATATAN DAN KONTAK ---------- */

        $jenisKhusus = ($jenis ?? 'reguler') === 'khusus';

        $labelHarga = $jenisKhusus ? 'Harga spesial' : 'Harga paket';

        $catatanFinal = trim((string) ($catatan ?? ''))
            ?: '*Harga dan jadwal dapat berubah sewaktu-waktu mengikuti ketersediaan tiket, layanan, kurs, serta ketentuan pemerintah.';

        $kontakWa = [
            '+62 821 8622 7662',
            '+62 813 7516 6380',
        ];

        /* ---------- FOTO PER DESAIN ----------
           Ganti nilainya dengan asset('images/brosur/namafile.jpg')
           kalau sudah punya foto sendiri. */

        $fotoKaabah = asset('images/makkah-login.jpg');
        $fotoNabawi = asset('images/galeri/makkah-jamaah.jpg');

        $gambarDesain = [
            'minimalis' => ['hero' => $fotoKaabah, 'foto1' => $fotoKaabah, 'foto2' => $fotoNabawi, 'pos' => 'center 40%'],
            'editorial' => ['hero' => $fotoKaabah, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => 'center 35%'],
            'luxury'    => ['hero' => $fotoKaabah, 'foto1' => $fotoKaabah, 'foto2' => $fotoNabawi, 'pos' => 'center 50%'],
            'modern'    => ['hero' => $fotoNabawi, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => '75% center'],
            'islamic'   => ['hero' => $fotoKaabah, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => 'center 42%'],
        ];

        $fotoHero    = $fotoUtama ?: $gambarDesain[$desain]['hero'];
        $fotoHaram   = $gambarDesain[$desain]['foto1'];
        $fotoMasjid  = $gambarDesain[$desain]['foto2'];
        $posisiFoto  = $gambarDesain[$desain]['pos'];
        $gayaFoto    = 'object-position: ' . $posisiFoto;
        if (!empty($fokusFoto)) {
            // Titik fokus & zoom dari studio brosur (x, y dalam persen).
            $titik    = $fokusFoto['x'] . '% ' . $fokusFoto['y'] . '%';
            $gayaFoto = 'object-position: ' . $titik . ' !important; transform-origin: ' . $titik
                . '; transform: scale(' . $fokusFoto['zoom'] . ')';
        }

        $tanggalCetakFinal = now()->format('d/m/Y H:i');
    @endphp

    {{-- CSS UTAMA DAN CSS DESAIN --}}
    @include('paket.brosur.style')
    @include('paket.brosur.' . $desain)
    @php
        $warnaUtamaBrosur = preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($warnaUtama ?? ''))
            ? $warnaUtama
            : null;
        $warnaAksenBrosur = preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($warnaAksen ?? ''))
            ? $warnaAksen
            : null;
    @endphp
    @if ($warnaUtamaBrosur && $warnaAksenBrosur)
        <style>
            #brosur {
                --brosur-utama: {{ $warnaUtamaBrosur }};
                --brosur-aksen: {{ $warnaAksenBrosur }};
            }
            #brosur.d-minimalis .brand,
            #brosur.d-minimalis .quick b,
            #brosur.d-minimalis .section-title,
            #brosur.d-minimalis .hero h1,
            #brosur.d-editorial .brand,
            #brosur.d-editorial .quick b,
            #brosur.d-editorial .section-title,
            #brosur.d-editorial .hero h1 {
                color: var(--brosur-utama) !important;
            }
            #brosur.d-luxury .section-title,
            #brosur.d-luxury .brand,
            #brosur.d-luxury .price-heading,
            #brosur.d-luxury .price small,
            #brosur.d-luxury .quick small,
            #brosur.d-luxury .hotel-label,
            #brosur.d-luxury .promo-label {
                color: var(--brosur-aksen) !important;
            }
            #brosur .price-panel {
                background: var(--brosur-utama) !important;
            }
            #brosur .price-heading,
            #brosur .price small {
                color: var(--brosur-aksen) !important;
            }
            #brosur .ribbon-brosur,
            #brosur .cta {
                background: var(--brosur-aksen) !important;
            }
            #brosur .footer {
                border-color: var(--brosur-aksen) !important;
            }
        </style>
    @endif

    {{-- MODE PRATINJAU (dipakai kartu di halaman Paket Umroh): tanpa toolbar & tanpa margin --}}
    @if (request()->boolean('preview'))
        <style>
            .toolbar { display: none !important; }
            body { padding: 0 !important; background: transparent !important; overflow: hidden; }
            .sheet { margin: 0 !important; }
            @if (request()->boolean('thumbnail'))
                html, body { width: 100% !important; height: 100% !important; }
                .sheet {
                    position: relative !important;
                    width: 100vw !important;
                    height: 100vh !important;
                    margin: 0 !important;
                    padding: 0 !important;
                }
                .sheet > :not(.hero) { display: none !important; }
                .sheet .hero {
                    position: absolute !important;
                    inset: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                }
                .sheet .hero > :not(.hero-photo) {
                    display: none !important;
                }
                .sheet .hero-photo {
                    position: absolute !important;
                    inset: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    object-fit: cover !important;
                    /* Zoom diatur untuk bingkai brosur; kartu memakai titik fokus saja. */
                    transform: none !important;
                }
            @endif
        </style>
    @endif

</head>

<body>

    <div class="toolbar">
        <button type="button" onclick="unduhPng()">Unduh PNG</button>
        <button type="button" onclick="window.print()">Cetak / Simpan PDF</button>
    </div>

    <main class="sheet d-{{ $desain }}" id="brosur">

        <i class="deco deco-a"></i>
        <i class="deco deco-b"></i>

        <section class="hero">
            <img class="hero-photo" src="{{ $fotoHero }}" style="{{ $gayaFoto }}" alt="Foto utama perjalanan umroh ZIU">
            <div class="hero-shade"></div>

            <div class="brand">
                <img src="{{ asset('images/logoziu.png') }}" alt="Logo ZIU">
                <div>
                    <b>ZIU TOUR &amp; TRAVEL</b>
                    <span>Haji &amp; Umroh Service</span>
                </div>
            </div>

            @if ($ribbonFinal !== '')
                <div class="ribbon-brosur">{{ $ribbonFinal }}</div>
            @endif

            <div class="hero-copy">
                <div class="eyebrow">Perencanaan perjalanan umroh</div>
                <h1 class="{{ mb_strlen($judulUtama) > 22 ? 'long' : '' }}">{{ $judulUtama }}</h1>
                <div class="alt-label">{{ $badgeFinal !== '' ? $badgeFinal : $namaAlternatifFinal }}</div>
            </div>
        </section>

        {{-- Semua blok di bawah ini langsung anak .content; posisinya diatur CSS tiap desain --}}
        <section class="content {{ count($infoRuteFinal) ? 'has-route' : 'no-route' }} {{ count($bonusInfo) ? 'has-bonus' : 'no-bonus' }}">

            <div class="quick-grid">
                <div class="quick"><small>Keberangkatan</small><b>{{ $tanggalBerangkatFinal }}</b></div>
                <div class="quick"><small>Durasi perjalanan</small><b>{{ $jumlahHariFinal ? $jumlahHariFinal . ' Hari' : '-' }}</b></div>
                <div class="quick"><small>Maskapai</small><b>{{ $maskapaiFinal ?: '-' }}</b></div>

                @if (count($hotelBrosur ?? []))
                    <div class="hotel-grid">
                        @foreach ($hotelBrosur as $hotel)
                            <div class="hotel-card">
                                <span class="hotel-label">
                                    {{ strtoupper($hotel['lokasi'] ?? 'Hotel') }}
                                    @if (!empty($hotel['jumlah_malam']))
                                        · {{ $hotel['jumlah_malam'] }} MALAM
                                    @endif
                                </span>
                                <strong>{{ $hotel['nama_hotel'] ?? '-' }}</strong>
                                <span class="hotel-detail">
                                    @if (!empty($hotel['bintang']))
                                        Bintang {{ $hotel['bintang'] }} ·
                                    @endif
                                    Akomodasi perjalanan umroh
                                </span>
                            </div>
                        @endforeach
                    </div>
                @endif

                @if (count($promoFinal))
                    <div class="promo-elements">
                        @foreach ($promoFinal as $promo)
                            @php
                                $jenisPromo = strtolower(trim((string) ($promo['jenis'] ?? 'promo')));
                                $classPromo = preg_replace('/[^a-z0-9-]+/', '-', $jenisPromo);
                            @endphp
                            <div class="promo-item promo-{{ $classPromo }}">
                                <span class="promo-label">{{ strtoupper($jenisPromo) }}</span>
                                <strong>{{ $promo['teks'] }}</strong>
                            </div>
                        @endforeach
                    </div>
                @endif
            </div>

            <div class="blk blk-include">
                <h2 class="section-title">Fasilitas termasuk</h2>
                <div class="include-grid">
                    @foreach ($includeFinal as $item)
                        @if (trim((string) $item) !== '')
                            <div class="include-item">{{ $item }}</div>
                        @endif
                    @endforeach
                </div>
            </div>

            <div class="blk blk-exclude">
                <h2 class="section-title">Tidak termasuk</h2>
                <div class="exclude-box">
                    <div class="exclude-grid">
                        @foreach ($excludeFinal as $item)
                            @if (trim((string) $item) !== '')
                                <div class="exclude-item">{{ $item }}</div>
                            @endif
                        @endforeach
                    </div>
                </div>
            </div>

            <div class="price-panel">
                <div class="price-heading">{{ $labelHarga }} · Harga per jamaah</div>
                <div class="price-grid">
                    @foreach ($hargaList as $tipe => $harga)
                        <div class="price {{ $tipe === 'quad' ? 'featured' : '' }}">
                            <small>{{ $labelTipeKamar[$tipe] }}</small>
                            <b>{{ $fmtRupiah($harga) }}</b>
                            <em>per orang</em>
                        </div>
                    @endforeach
                </div>
            </div>

            @if (count($infoRuteFinal))
                <div class="blk blk-route">
                    <h2 class="section-title">Rute penerbangan</h2>
                    <div class="route">
                        @foreach ($infoRuteFinal as $rute)
                            <span>{{ $rute }}</span>
                        @endforeach
                    </div>
                </div>
            @endif

            @if (count($bonusInfo))
                <div class="blk blk-bonus">
                    <h2 class="section-title">Bonus &amp; informasi</h2>
                    <div class="free-list">
                        @foreach ($bonusInfo as $item)
                            <span class="free-item">{{ $item }}</span>
                        @endforeach
                    </div>
                </div>
            @endif

            <div class="support-photos">
                <img src="{{ $fotoHaram }}" alt="Masjidil Haram">
                <img src="{{ $fotoMasjid }}" alt="Masjid Nabawi">
            </div>

            <div class="cta">
                <div>
                    <strong>Wujudkan niat ibadah Anda</strong>
                    <p>Segera hubungi tim ZIU Tour &amp; Travel untuk informasi dan konsultasi paket.</p>
                </div>
                <div class="phone">0821 8622 7662</div>
            </div>

            <div class="closing">Perjalanan Ibadah Lebih Nyaman</div>
        </section>

        <footer class="footer">
            <div class="disclaimer">{{ $catatanFinal }}</div>
            <div class="footer-row">
                <span>{{ implode(' · ', $kontakWa) }}</span>
                <span>Instagram: Ziutourandtravel</span>
                <span>{{ $jenisKhusus ? 'Paket khusus' : 'Paket reguler' }} · Dicetak {{ $tanggalCetakFinal }}</span>
            </div>
        </footer>
    </main>

    {{-- LIBRARY DOWNLOAD PNG --}}
    <script src="https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js"></script>

    <script>
        async function tungguGambarSelesai(root) {
            const gambar = Array.from(root.querySelectorAll('img'));

            await Promise.all(
                gambar.map(async (img) => {
                    if (!img.complete) {
                        await new Promise(resolve => {
                            img.addEventListener('load', resolve, { once: true });
                            img.addEventListener('error', resolve, { once: true });
                        });
                    }

                    if (img.decode) {
                        try { await img.decode(); } catch (e) {}
                    }
                })
            );
        }

        @if (!request()->boolean('preview'))
            function sesuaikanPratinjauBrosur() {
                const brosur = document.getElementById('brosur');
                const lebarAsli = brosur.offsetWidth;
                const tinggiAsli = brosur.offsetHeight;
                const lebarTersedia = document.documentElement.clientWidth;
                const skala = Math.min(1, Math.max(0.1, (lebarTersedia - 24) / lebarAsli));
                const geserX = skala < 1
                    ? Math.max(0, (lebarTersedia - lebarAsli * skala) / 2)
                    : 0;

                brosur.style.transformOrigin = 'top left';
                brosur.style.transform = `translateX(${geserX}px) scale(${skala})`;
                brosur.style.marginBottom = `${tinggiAsli * (skala - 1)}px`;
            }

            window.addEventListener('resize', sesuaikanPratinjauBrosur);
            sesuaikanPratinjauBrosur();
        @endif

        async function unduhPng() {
            const tombol = document.querySelector('.toolbar button');
            const teksAwal = tombol.textContent;

            tombol.disabled = true;
            tombol.textContent = 'Menyiapkan PNG...';

            try {
                if (!window.htmlToImage) {
                    throw new Error('Pustaka unduh belum termuat. Periksa koneksi internet lalu muat ulang halaman.');
                }

                const elemen = document.getElementById('brosur');

                await tungguGambarSelesai(elemen);

                if (document.fonts && document.fonts.ready) {
                    await document.fonts.ready;
                }

                await new Promise(resolve =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve))
                );

                const dataUrl = await htmlToImage.toPng(elemen, {
                    pixelRatio: 2,
                    cacheBust: true,
                    backgroundColor: getComputedStyle(elemen).backgroundColor,
                    style: {
                        margin: '0',
                        boxShadow: 'none',
                        transform: 'none'
                    }
                });

                const link = document.createElement('a');

                link.download = 'brosur-{{ \Illuminate\Support\Str::slug($judulUtama) }}-{{ $desain }}.png';
                link.href = dataUrl;

                document.body.appendChild(link);
                link.click();
                link.remove();

            } catch (error) {
                console.error(error);
                alert('Brosur belum berhasil diunduh. Periksa koneksi internet atau gunakan Cetak / Simpan PDF.');
            } finally {
                tombol.disabled = false;
                tombol.textContent = teksAwal;
            }
        }
    </script>

</body>
</html>