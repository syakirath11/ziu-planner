<style>
    .d-minimalis {
        padding: 38px 46px;
        background: #FBFCFD;
        color: #293846;
        font-family: Arial, Helvetica, sans-serif;
    }

    .d-minimalis .deco-a,
    .d-minimalis .deco-b {
        display: none;
    }

    .d-minimalis .hero {
        height: 420px;
        overflow: hidden;
    }

    .d-minimalis .hero-photo {
        top: 154px;
        right: 0;
        bottom: 0;
        left: 0;
        width: 100%;
        border-radius: 12px;
    }

    .d-minimalis .hero-shade {
        display: none;
    }

    .d-minimalis .brand {
        top: 0;
        left: 0;
        gap: 9px;
        color: #17365D;
    }

    .d-minimalis .brand img {
        width: 40px;
        height: 40px;
    }

    .d-minimalis .brand b {
        font-size: 18px;
    }

    .d-minimalis .brand span {
        color: #78838D;
        font-size: 9px;
    }

    .d-minimalis .ribbon-brosur {
        top: 4px;
        right: 0;
        padding: 8px 13px;
        border-radius: 5px;
        background: var(--ziu-navy);
        color: #fff;
        font-size: 9px;
        letter-spacing: 1.4px;
    }

    .d-minimalis .hero-copy {
        top: 55px;
        right: 0;
        bottom: auto;
        left: 0;
        width: 100%;
        padding: 0;
        color: #27394B;
    }

    .d-minimalis .eyebrow {
        color: var(--ziu-accent);
        font-size: 9px;
        letter-spacing: 2px;
    }

    .d-minimalis .hero h1 {
        max-width: 82%;
        margin: 8px 0;
        color: var(--ziu-navy);
        font-size: 34px;
        line-height: 1.1;
    }

    .d-minimalis .alt-label {
        margin: 8px 0 0;
        color: #78838D;
        font-size: 9px;
        letter-spacing: 1px;
    }

    .d-minimalis .content {
        margin-top: 15px;
        gap: 10px;
        grid-template-areas:
            "q q"
            "inc prc"
            "exc rte"
            "bon bon"
            "pho pho"
            "cta cta"
            "clo clo";
        grid-template-columns: 1fr 1fr;
    }

    .d-minimalis .quick-grid {
        gap: 8px;
    }

    .d-minimalis .quick {
        padding: 10px 12px;
        border: 1px solid #E1E6EB;
        border-radius: 7px;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
    }

    .d-minimalis .quick small {
        display: block;
        color: #75818B;
        font-size: 10px;
        letter-spacing: .5px;
    }

    .d-minimalis .quick b {
        display: block;
        margin-top: 4px;
        color: var(--ziu-navy);
        font-size: 14px;
    }

    .d-minimalis .hotel-detail {
        color: #75818B;
        font-size: 10px;
    }

    .d-minimalis .hotel-card,
    .d-minimalis .promo-item,
    .d-minimalis .include-box,
    .d-minimalis .exclude-box,
    .d-minimalis .bonus-box {
        border-color: #E1E6EB;
        border-radius: 7px;
        background: #fff;
    }

    .d-minimalis .hotel-label,
    .d-minimalis .promo-label,
    .d-minimalis .section-title {
        color: var(--ziu-accent);
    }

    .d-minimalis .hotel-card strong,
    .d-minimalis .promo-item strong {
        color: #293846;
    }

    .d-minimalis .section-title {
        margin: 0 0 9px;
        font-size: 12px;
        letter-spacing: 1.2px;
    }

    .d-minimalis .include-box,
    .d-minimalis .exclude-box,
    .d-minimalis .bonus-box {
        padding: 12px 14px;
    }

    .d-minimalis .include-grid,
    .d-minimalis .exclude-grid,
    .d-minimalis .free-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px 10px;
    }

    .d-minimalis .include-item,
    .d-minimalis .exclude-item,
    .d-minimalis .free-item,
    .d-minimalis .route,
    .d-minimalis .closing {
        color: #63707B;
        font-size: 11px;
        line-height: 1.45;
    }

    .d-minimalis .include-item,
    .d-minimalis .exclude-item,
    .d-minimalis .free-item {
        position: relative;
        padding-left: 12px;
    }

    .d-minimalis .include-item::before,
    .d-minimalis .free-item::before {
        position: absolute;
        left: 0;
        color: var(--ziu-accent);
        font-weight: 700;
    }

    .d-minimalis .include-item::before,
    .d-minimalis .free-item::before {
        content: "+";
    }

    .d-minimalis .exclude-item::before {
        position: absolute;
        left: 0;
        color: #A56A66;
        content: "-";
    }

    .d-minimalis .price-panel {
        padding: 12px;
        border-radius: 7px;
        background: var(--ziu-navy);
        color: #fff;
    }

    .d-minimalis .price-heading {
        margin-bottom: 10px;
        color: #E4C883;
        font-size: 12px;
        letter-spacing: 1px;
    }

    .d-minimalis .price-grid {
        gap: 6px;
    }

    .d-minimalis .price {
        padding: 8px 4px;
        border: 1px solid #E4E8EC;
        border-radius: 5px;
        background: #fff;
        text-align: center;
    }

    .d-minimalis .price small {
        display: block;
        color: var(--ziu-accent);
        font-size: 9px;
    }

    .d-minimalis .price b {
        display: block;
        margin-top: 6px;
        color: #293846;
        font-size: 14px;
    }

    .d-minimalis .support-photos {
        height: 160px;
        gap: 10px;
    }

    .d-minimalis .support-photos img {
        height: 100%;
        border-radius: 6px;
        object-fit: cover;
    }

    .d-minimalis .cta {
        padding: 13px 15px;
        border-radius: 5px;
        background: var(--ziu-accent);
        color: #fff;
        font-size: 11px;
    }

    .d-minimalis .cta strong {
        display: block;
        margin-bottom: 4px;
        font-size: 16px;
    }

    .d-minimalis .cta p {
        margin: 0;
        color: inherit;
        font-size: 10px;
        line-height: 1.45;
    }

    .d-minimalis .cta .phone {
        font-size: 15px;
        font-weight: 700;
        white-space: nowrap;
    }

    .d-minimalis .footer {
        color: #75818B;
        font-size: 9px;
    }

    .d-minimalis .content.no-route.no-bonus {
        grid-template-areas:
            "q q"
            "prc prc"
            "inc exc"
            "pho pho"
            "cta cta"
            "clo clo";
    }

    .d-minimalis .content.no-route:not(.no-bonus) {
        grid-template-areas:
            "q q"
            "prc prc"
            "inc exc"
            "bon bon"
            "pho pho"
            "cta cta"
            "clo clo";
    }

    .d-minimalis .content.no-bonus:not(.no-route) {
        grid-template-areas:
            "q q"
            "prc prc"
            "inc exc"
            "rte rte"
            "pho pho"
            "cta cta"
            "clo clo";
    }
</style>
