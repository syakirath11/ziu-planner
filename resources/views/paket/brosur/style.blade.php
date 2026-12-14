<style>
    :root {
        --ziu-navy: #10243A;
        --ziu-gold: #C69A48;
        --ziu-cream: #F8F5ED;
        --ziu-text: #263445;
        --ziu-muted: #718096;
    }

    * { box-sizing: border-box; }

    html, body {
        margin: 0;
        padding: 0;
        font-family: Arial, Helvetica, sans-serif;
        color: var(--ziu-text);
    }

    body {
        padding: 28px 0;
        overflow-x: hidden;
        background: #E9EDF2;
    }

    button { font: inherit; }

    /* ===== TOOLBAR ===== */
    .toolbar {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 12px;
        margin: 0 auto 24px;
    }

    .toolbar button {
        padding: 12px 22px;
        border: 0;
        border-radius: 8px;
        background: var(--ziu-navy);
        color: white;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: .2s ease;
    }

    .toolbar button:last-child {
        background: var(--ziu-gold);
        color: var(--ziu-navy);
    }

    .toolbar button:hover {
        transform: translateY(-2px);
        opacity: .9;
    }

    /* ===== LEMBAR BROSUR (1080 x 1350) ===== */
    .sheet {
        position: relative;
        display: block;
        width: 1080px;
        height: 1350px;
        margin: 0 auto;
        padding: 54px;
        overflow: hidden;
        background: var(--ziu-cream);
        color: var(--ziu-text);
        isolation: isolate;
    }

    .sheet img {
        display: block;
        max-width: 100%;
    }

    /* ===== HERO ===== */
    .hero {
        position: relative;
        width: 100%;
        overflow: hidden;
    }

    .hero img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .hero-photo {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .hero-shade {
        position: absolute;
        inset: 0;
    }

    .hero-copy,
    .brand,
    .ribbon-brosur {
        position: absolute;
        z-index: 3;
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .brand img {
        width: 68px;
        height: 68px;
        object-fit: contain;
    }

    /* ===== KONTEN (diatur per desain lewat grid-template-areas) ===== */
    .content {
        position: relative;
        z-index: 1;
        display: grid;
        align-content: start;
        gap: 18px;
    }

    .content > * {
        min-width: 0;
        margin: 0;
    }

    .content > .quick-grid   { grid-area: q; display: grid; grid-template-columns: repeat(3, 1fr); }
    .content > .blk-include  { grid-area: inc; }
    .content > .blk-exclude  { grid-area: exc; }
    .content > .price-panel  { grid-area: prc; }
    .content > .blk-route    { grid-area: rte; }
    .content > .blk-bonus    { grid-area: bon; }
    .content > .support-photos { grid-area: pho; }
    .content > .cta          { grid-area: cta; }
    .content > .closing      { grid-area: clo; }

    .hotel-grid,
    .promo-elements {
        grid-column: 1 / -1;
    }

    .hotel-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
    }

    .hotel-card {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 4px;
        padding: 12px 14px;
        border: 1px solid #DCE3EA;
        border-radius: 9px;
        background: #F7F9FB;
    }

    .hotel-label,
    .promo-label {
        font-size: 8px;
        font-weight: 800;
        letter-spacing: 1px;
        text-transform: uppercase;
    }

    .hotel-card strong {
        overflow: hidden;
        color: var(--ziu-navy);
        font-size: 13px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .hotel-detail {
        color: var(--ziu-muted);
        font-size: 10px;
    }

    .promo-elements {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }

    .promo-item {
        display: flex;
        min-width: 0;
        flex: 1 1 150px;
        flex-direction: column;
        gap: 4px;
        padding: 10px 12px;
        border: 1px solid #DCE3EA;
        border-radius: 8px;
        background: #F7F9FB;
        overflow-wrap: anywhere;
    }

    .promo-item strong {
        color: var(--ziu-navy);
        font-size: 11px;
        line-height: 1.4;
    }

    .promo-diskon,
    .promo-promo {
        border-color: #D5A447;
        background: #FFF8E8;
    }

    .promo-gratis,
    .promo-bonus {
        border-color: #B7D8C8;
        background: #EFF8F3;
    }

    .promo-tagline {
        border-color: #C8D6E4;
        background: #EEF4FA;
    }

    .promo-informasi {
        border-color: #DCE3EA;
        background: #F7F9FB;
    }

    .section-title {
        margin: 0 0 14px;
        font-size: 19px;
        font-weight: 800;
    }

    .include-grid,
    .exclude-grid,
    .free-list,
    .price-grid,
    .support-photos { display: grid; }

    .price-grid { grid-template-columns: repeat(3, 1fr); }

    .route {
        display: flex;
        flex-wrap: wrap;
    }

    .support-photos {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: minmax(0, 1fr);
        overflow: hidden;
    }

    .support-photos img {
        width: 100%;
        height: 100%;
        min-height: 0;
        object-position: center 30%;
        object-fit: cover;
    }

    .cta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
    }

    .footer {
        position: absolute;
        z-index: 6;
        bottom: 24px;
    }

    .footer-row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
    }

    .deco {
        position: absolute;
        z-index: 0;
        pointer-events: none;
    }

    /* ===== CETAK ===== */
    @media print {
        @page {
            size: 1080px 1350px;
            margin: 0;
        }

        html, body {
            width: 1080px;
            height: 1350px;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
        }

        .toolbar { display: none !important; }

        .sheet {
            margin: 0 !important;
            width: 1080px !important;
            height: 1350px !important;
            transform: none !important;
            box-shadow: none !important;
            page-break-after: avoid;
            break-after: avoid;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
    }
</style>