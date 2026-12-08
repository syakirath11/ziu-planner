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

        $fotoKaabah = 'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?auto=format&fit=crop&w=1600&q=85';
        $fotoNabawi = 'https://images.unsplash.com/photo-1605976528013-638e49b6599f?auto=format&fit=crop&w=1200&q=85';

        $gambarDesain = [
            'minimalis' => ['hero' => $fotoKaabah, 'foto1' => $fotoKaabah, 'foto2' => $fotoNabawi, 'pos' => 'center 40%'],
            'editorial' => ['hero' => $fotoKaabah, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => 'center 35%'],
            'luxury'    => ['hero' => $fotoKaabah, 'foto1' => $fotoKaabah, 'foto2' => $fotoNabawi, 'pos' => 'center 50%'],
            'modern'    => ['hero' => $fotoNabawi, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => '75% center'],
            'islamic'   => ['hero' => $fotoKaabah, 'foto1' => $fotoNabawi, 'foto2' => $fotoKaabah, 'pos' => 'center 42%'],
        ];

        $fotoHero    = $gambarDesain[$desain]['hero'];
        $fotoHaram   = $gambarDesain[$desain]['foto1'];
        $fotoMasjid  = $gambarDesain[$desain]['foto2'];
        $posisiFoto  = $gambarDesain[$desain]['pos'];

        $tanggalCetakFinal = now()->format('d/m/Y H:i');
    @endphp

    {{-- CSS UTAMA DAN CSS DESAIN --}}
    @include('paket.brosur.style')
    @include('paket.brosur.' . $desain)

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
            <img class="hero-photo" src="{{ $fotoHero }}" style="object-position: {{ $posisiFoto }}" alt="Foto utama perjalanan umroh ZIU">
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
                    <div class="exclude-title">BIAYA DI LUAR PAKET</div>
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
                    <p>Segera hubungi tim ZIU Tour &amp; Travel untuk informasi, konsultasi, dan pendaftaran.</p>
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