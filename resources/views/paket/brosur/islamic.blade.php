
<style>
/* =====================================================
   DESAIN 5 — ISLAMIC
   Hero mihrab, bingkai emas, dua foto di sisi kanan
===================================================== */

.d-islamic {
    position: relative;
    padding: 50px 54px;
    background: #F7F2E6;
    color: #263C31;
    font-family: "Trebuchet MS", Arial, sans-serif;
}

/* ===== BINGKAI ===== */

.d-islamic::before {
    content: "";
    position: absolute;
    inset: 16px;
    z-index: 5;
    border: 1px solid rgba(199, 166, 106, .7);
    pointer-events: none;
}

.d-islamic::after {
    content: "";
    position: absolute;
    inset: 23px;
    z-index: 5;
    border: 1px solid rgba(199, 166, 106, .28);
    pointer-events: none;
}

/* ===== DEKORASI ===== */

.d-islamic .deco-a,
.d-islamic .deco-b {
    top: 62px;
    color: rgba(199, 166, 106, .55);
    font-size: 30px;
    letter-spacing: 8px;
}

.d-islamic .deco-a {
    left: 56px;
}

.d-islamic .deco-b {
    right: 48px;
}

.d-islamic .deco-a::before {
    content: "✦ ✧";
}

.d-islamic .deco-b::before {
    content: "✧ ✦";
}

/* ===== HERO MIHRAB ===== */

.d-islamic .hero {
    width: 720px;
    height: 380px;
    margin: 0 auto;
    border: 5px solid #155B43;
    border-radius: 360px 360px 14px 14px;
    background: #155B43;
}

.d-islamic .hero-shade {
    background: linear-gradient(
        180deg,
        rgba(10, 45, 32, .05) 10%,
        rgba(10, 45, 32, .25) 42%,
        rgba(10, 45, 32, .9) 100%
    );
}

/* ===== BRAND ===== */

.d-islamic .brand {
    top: 44px;
    left: 50%;
    transform: translateX(-50%);
    padding: 8px 18px;
    border: 1px solid rgba(199, 166, 106, .8);
    border-radius: 40px;
    background: rgba(247, 242, 230, .96);
    color: #155B43;
    white-space: nowrap;
}

.d-islamic .brand img {
    width: 42px;
    height: 42px;
    object-fit: contain;
}

.d-islamic .brand b {
    display: block;
    font: 16px Georgia, serif;
    letter-spacing: 1.2px;
}

.d-islamic .brand span {
    display: block;
    margin-top: 3px;
    color: #6B5A45;
    font-size: 8px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

/* ===== RIBBON ===== */

.d-islamic .ribbon-brosur {
    top: 116px;
    left: 50%;
    transform: translateX(-50%);
    padding: 7px 16px;
    border-radius: 30px;
    background: #C7A66A;
    color: #155B43;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

/* ===== HERO TEXT ===== */

.d-islamic .hero-copy {
    left: 0;
    right: 0;
    bottom: 0;
    padding: 0 40px 30px;
    text-align: center;
    color: #FFF9E9;
}

.d-islamic .eyebrow {
    display: inline-block;
    padding: 7px 15px;
    border-radius: 30px;
    background: #D8BD82;
    color: #155B43;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.d-islamic .hero h1 {
    margin: 14px auto 0;
    max-width: 640px;
    font: 500 44px/1.08 Georgia, serif;
    letter-spacing: -.5px;
}

.d-islamic .hero h1.long {
    font-size: 36px;
}

.d-islamic .alt-label {
    display: inline-block;
    margin-top: 12px;
    padding: 6px 14px;
    border: 1px solid rgba(255, 249, 233, .55);
    border-radius: 30px;
    color: #F1E5C9;
    font-size: 9px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

/* =====================================================
   KONTEN UTAMA
===================================================== */

.d-islamic .content {
    margin-top: 20px;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
        "q q"
        "promo promo"
        "inc prc"
        "exc rte"
        "bon pho"
        "cta cta"
        "clo clo";
    gap: 16px;
}

/* ===== QUICK INFORMATION ===== */

.d-islamic .quick-grid {
    gap: 12px;
}

.d-islamic .quick {
    padding: 13px 12px;
    border: 1px solid #D9CBAE;
    border-radius: 10px;
    background: #FFFCF5;
    text-align: center;
}

.d-islamic .quick small {
    display: block;
    color: #7A6238;
    font-size: 9px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.d-islamic .quick b {
    display: block;
    margin-top: 5px;
    color: #155B43;
    font: 600 18px Georgia, serif;
}

/* =====================================================
   ELEMEN PROMOSI
===================================================== */

.d-islamic .content > .promo-elements {
    grid-area: promo;
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    width: 100%;
    min-width: 0;
}

.d-islamic .promo-item {
    flex: 1 1 140px;
    min-width: 0;
    padding: 11px 14px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    border: 1px solid #D7C59F;
    border-radius: 10px;
    background: #FFFCF5;
    overflow-wrap: anywhere;
}

.d-islamic .promo-label {
    color: #9A7536;
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 1.3px;
}

.d-islamic .promo-item strong {
    color: #155B43;
    font-size: 12px;
    line-height: 1.4;
}

.d-islamic .promo-tagline {
    background: #E9DFC9;
    border-color: #C7A66A;
    text-align: center;
}

.d-islamic .promo-tagline strong {
    font: 600 16px Georgia, serif;
}

.d-islamic .promo-diskon,
.d-islamic .promo-promo {
    background: #155B43;
    border-color: #C7A66A;
}

.d-islamic .promo-diskon .promo-label,
.d-islamic .promo-promo .promo-label,
.d-islamic .promo-diskon strong,
.d-islamic .promo-promo strong {
    color: #FFF9E9;
}

.d-islamic .promo-gratis,
.d-islamic .promo-bonus {
    background: #EDF4EE;
    border-color: #C9DDCC;
}

.d-islamic .promo-gratis .promo-label,
.d-islamic .promo-bonus .promo-label {
    color: #39734A;
}

.d-islamic .promo-informasi {
    background: #F1F4F7;
    border-color: #D6DEE7;
}

.d-islamic .promo-informasi .promo-label {
    color: #536B82;
}

/* ===== JUDUL SECTION ===== */

.d-islamic .section-title {
    margin: 0 0 12px;
    color: #155B43;
    font: 600 20px Georgia, serif;
    text-align: center;
}

.d-islamic .section-title::after {
    content: "✦";
    display: block;
    margin-top: 5px;
    color: #C7A66A;
    font-size: 12px;
}

/* ===== INCLUDE ===== */

.d-islamic .include-grid,
.d-islamic .exclude-box {
    padding: 16px;
    border: 1px solid #E3D7BF;
    border-radius: 12px;
    background: #FFFCF5;
}

.d-islamic .include-grid {
    grid-template-columns: 1fr 1fr;
    gap: 9px 14px;
}

.d-islamic .include-item,
.d-islamic .exclude-item,
.d-islamic .free-item {
    position: relative;
    padding-left: 20px;
    color: #405548;
    font-size: 12px;
    line-height: 1.45;
}

.d-islamic .include-item::before {
    content: "✧";
    position: absolute;
    left: 0;
    top: -2px;
    color: #9A7536;
    font-size: 14px;
}

/* ===== EXCLUDE ===== */

.d-islamic .exclude-title {
    display: none;
}

.d-islamic .exclude-grid {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}

.d-islamic .exclude-item::before {
    content: "–";
    position: absolute;
    left: 4px;
    color: #9A7536;
}

/* ===== PRICE ===== */

.d-islamic .price-panel {
    padding: 20px;
    border: 2px solid #C7A66A;
    border-radius: 16px;
    background: #155B43;
    color: #FFF9E9;
}

.d-islamic .price-heading {
    margin-bottom: 12px;
    color: #F4E5C3;
    font: 600 17px Georgia, serif;
    text-align: center;
}

.d-islamic .price-grid {
    grid-template-columns: 1fr;
    gap: 8px;
}

.d-islamic .price {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 11px 16px;
    border: 1px solid rgba(216, 189, 130, .55);
    border-radius: 10px;
    background: rgba(255, 255, 255, .06);
}

.d-islamic .price.featured {
    background: rgba(255, 255, 255, .14);
}

.d-islamic .price small {
    color: #E2C990;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.3px;
}

.d-islamic .price b {
    color: #FFF7E4;
    font: 600 20px Georgia, serif;
}

.d-islamic .price em {
    display: none;
}

/* ===== ROUTE ===== */

.d-islamic .route {
    justify-content: center;
}

.d-islamic .route span {
    margin: 0 4px 8px;
    padding: 7px 13px;
    border: 1px solid #D7C59F;
    border-radius: 30px;
    background: #EFE7D5;
    color: #155B43;
    font-size: 11px;
}

/* ===== BONUS ===== */

.d-islamic .free-list {
    gap: 6px;
}

.d-islamic .free-item {
    padding: 7px 12px 7px 28px;
    border: 1px solid #E3D7BF;
    border-left: 3px solid #C7A66A;
    border-radius: 8px;
    background: #FFFCF5;
}

.d-islamic .free-item::before {
    content: "✦";
    position: absolute;
    left: 10px;
    top: 8px;
    color: #9A7536;
    font-size: 10px;
}

/* =====================================================
   DUA FOTO PENDUKUNG
===================================================== */

.d-islamic .support-photos {
    grid-area: pho;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: minmax(0, 1fr);
    gap: 10px;
    width: 100%;
    height: 190px;
    min-height: 190px;
    overflow: hidden;
}

.d-islamic .support-photos img {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    object-position: center 30%;
    object-fit: cover;
    border: 2px solid #D7C59F;
    border-radius: 90px 90px 10px 10px;
}

/* ===== CTA ===== */

.d-islamic .cta {
    padding: 18px 26px;
    border: 1px solid #C7A66A;
    border-radius: 14px;
    background: #E9DFC9;
    color: #155B43;
}

.d-islamic .cta strong {
    display: block;
    margin-bottom: 4px;
    font: 600 21px Georgia, serif;
}

.d-islamic .cta p {
    margin: 0;
    color: #4F5F52;
    font-size: 12px;
    line-height: 1.5;
}

.d-islamic .cta .phone {
    font: 600 18px Georgia, serif;
    text-align: right;
    white-space: nowrap;
}

/* ===== CLOSING ===== */

.d-islamic .closing {
    display: none;
}

/* ===== FOOTER ===== */

.d-islamic .footer {
    left: 54px;
    right: 54px;
    padding-top: 11px;
    border-top: 1px solid #D7C59F;
    color: #6B6250;
}

.d-islamic .disclaimer {
    margin-bottom: 7px;
    font-size: 10px;
    line-height: 1.5;
}

.d-islamic .footer-row {
    font-size: 10px;
}

/* =====================================================
   KONDISI KONTEN OPSIONAL
===================================================== */

/* Tanpa route */
.d-islamic .content.no-route {
    grid-template-areas:
        "q q"
        "promo promo"
        "inc prc"
        "exc exc"
        "bon pho"
        "cta cta"
        "clo clo";
}

/* Tanpa bonus */
.d-islamic .content.no-bonus {
    grid-template-areas:
        "q q"
        "promo promo"
        "inc prc"
        "exc rte"
        "pho pho"
        "cta cta"
        "clo clo";
}

/* Tanpa route dan bonus */
.d-islamic .content.no-route.no-bonus {
    grid-template-areas:
        "q q"
        "promo promo"
        "inc prc"
        "exc exc"
        "pho pho"
        "cta cta"
        "clo clo";
}
</style>
