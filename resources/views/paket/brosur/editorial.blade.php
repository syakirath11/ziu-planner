<style>
    .d-editorial {
        padding: 44px 48px;
        background: #FBF9F5;
        color: #273443;
        font-family: Georgia, "Times New Roman", serif;
    }

    .d-editorial .deco-a,
    .d-editorial .deco-b {
        display: none;
    }

    .d-editorial .hero {
        height: 360px;
        overflow: hidden;
    }

    .d-editorial .hero-photo {
        top: 0;
        right: 0;
        bottom: 0;
        left: auto;
        width: 49%;
        border-radius: 12px;
    }

    .d-editorial .hero-shade {
        display: none;
    }

    .d-editorial .brand {
        top: 0;
        left: 0;
        gap: 9px;
        color: #17365D;
        font-family: Arial, sans-serif;
    }

    .d-editorial .brand img {
        width: 42px;
        height: 42px;
    }

    .d-editorial .brand b {
        font-size: 18px;
    }

    .d-editorial .brand span {
        color: #737D87;
        font-size: 9px;
    }

    .d-editorial .ribbon-brosur {
        top: 10px;
        right: 10px;
        padding: 8px 13px;
        border-radius: 4px;
        background: var(--ziu-navy);
        color: #fff;
        font-family: Arial, sans-serif;
        font-size: 9px;
        letter-spacing: 1.5px;
    }

    .d-editorial .hero-copy {
        top: 86px;
        right: auto;
        bottom: auto;
        left: 0;
        width: 45%;
        padding: 0;
        color: #25364A;
    }

    .d-editorial .eyebrow {
        display: inline-block;
        color: var(--ziu-accent);
        font-family: Arial, sans-serif;
        font-size: 10px;
        letter-spacing: 2px;
    }

    .d-editorial .hero h1 {
        margin: 11px 0;
        color: var(--ziu-navy);
        font-family: Georgia, "Times New Roman", serif;
        font-size: 39px;
        line-height: 1.08;
    }

    .d-editorial .alt-label {
        margin: 11px 0 0;
        color: #78818A;
        font-family: Arial, sans-serif;
        font-size: 10px;
        letter-spacing: 1.2px;
    }

    .d-editorial .content {
        margin-top: 18px;
        gap: 15px;
        grid-template-areas:
            "q q"
            "inc prc"
            "exc bon"
            "rte rte"
            "pho pho"
            "cta cta"
            "clo clo";
        grid-template-columns: 1fr 1fr;
    }

    .d-editorial .quick-grid {
        gap: 9px;
    }

    .d-editorial .quick {
        padding: 10px 12px;
        border: 1px solid #E5E0D7;
        border-radius: 7px;
        background: #fff;
        font-family: Arial, Helvetica, sans-serif;
        text-align: left;
    }

    .d-editorial .quick small {
        display: block;
        color: #7D858D;
        font-size: 10px;
        letter-spacing: .5px;
    }

    .d-editorial .quick b {
        display: block;
        margin-top: 4px;
        color: var(--ziu-navy);
        font-family: Arial, sans-serif;
        font-size: 14px;
    }

    .d-editorial .quick span {
        color: #7D858D;
        font-family: Arial, sans-serif;
        font-size: 8px;
    }

    .d-editorial .hotel-card {
        border-color: #E5E0D7;
        background: #fff;
    }

    .d-editorial .hotel-label,
    .d-editorial .promo-label,
    .d-editorial .section-title {
        color: var(--ziu-accent);
        font-family: Arial, sans-serif;
    }

    .d-editorial .hotel-label,
    .d-editorial .promo-label {
        font-size: 9px;
    }

    .d-editorial .hotel-card strong,
    .d-editorial .promo-item strong {
        color: var(--ziu-navy);
    }

    .d-editorial .section-title {
        margin: 0 0 10px;
        font-size: 13px;
        letter-spacing: 1.3px;
    }

    .d-editorial .include-box,
    .d-editorial .exclude-box,
    .d-editorial .bonus-box {
        padding: 13px 15px;
        border: 1px solid #E5E0D7;
        border-radius: 8px;
        background: #fff;
    }

    .d-editorial .include-grid,
    .d-editorial .exclude-grid,
    .d-editorial .free-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px 10px;
    }

    .d-editorial .include-item,
    .d-editorial .exclude-item,
    .d-editorial .free-item,
    .d-editorial .route,
    .d-editorial .closing {
        color: #5E6872;
        font-family: Arial, sans-serif;
        font-size: 11px;
    }

    .d-editorial .include-item,
    .d-editorial .exclude-item,
    .d-editorial .free-item {
        position: relative;
        padding-left: 13px;
        line-height: 1.45;
    }

    .d-editorial .include-item::before,
    .d-editorial .free-item::before {
        position: absolute;
        left: 0;
        color: var(--ziu-accent);
        content: "+";
        font-weight: 700;
    }

    .d-editorial .exclude-item::before {
        position: absolute;
        left: 0;
        color: #A56A66;
        content: "-";
    }

    .d-editorial .price-panel {
        padding: 13px 14px;
        border-radius: 8px;
        background: var(--ziu-navy);
        color: #fff;
    }

    .d-editorial .price-heading {
        margin-bottom: 10px;
        color: #E4C883;
        font-family: Arial, sans-serif;
        font-size: 12px;
        letter-spacing: 1px;
    }

    .d-editorial .price-grid {
        gap: 7px;
    }

    .d-editorial .price {
        padding: 9px 5px;
        border: 1px solid rgba(255,255,255,.2);
        border-radius: 6px;
        background: rgba(255,255,255,.08);
        text-align: center;
    }

    .d-editorial .price small {
        display: block;
        color: #E4C883;
        font-family: Arial, sans-serif;
        font-size: 9px;
    }

    .d-editorial .price b {
        display: block;
        margin-top: 6px;
        color: #fff;
        font-family: Arial, sans-serif;
        font-size: 14px;
    }

    .d-editorial .support-photos {
        height: 160px;
        gap: 10px;
    }

    .d-editorial .support-photos img {
        height: 100%;
        border-radius: 7px;
        object-fit: cover;
    }

    .d-editorial .cta {
        padding: 13px 15px;
        border-radius: 6px;
        background: var(--ziu-accent);
        color: #17283B;
        font-family: Arial, sans-serif;
        font-size: 11px;
    }

    .d-editorial .cta strong {
        display: block;
        margin-bottom: 4px;
        font-size: 17px;
    }

    .d-editorial .cta p {
        margin: 0;
        color: inherit;
        font-size: 10px;
        line-height: 1.45;
    }

    .d-editorial .cta .phone {
        font-size: 15px;
        font-weight: 700;
        white-space: nowrap;
    }

    .d-editorial .footer {
        color: #7D858D;
        font-family: Arial, sans-serif;
        font-size: 8px;
    }

    .d-editorial .content.no-route.no-bonus {
        grid-template-areas:
            "q q"
            "inc prc"
            "exc exc"
            "pho pho"
            "cta cta"
            "clo clo";
    }

    .d-editorial .content.no-route:not(.no-bonus) {
        grid-template-areas:
            "q q"
            "inc prc"
            "exc bon"
            "pho pho"
            "cta cta"
            "clo clo";
    }

    .d-editorial .content.no-bonus:not(.no-route) {
        grid-template-areas:
            "q q"
            "inc prc"
            "exc rte"
            "pho pho"
            "cta cta"
            "clo clo";
    }
</style>
