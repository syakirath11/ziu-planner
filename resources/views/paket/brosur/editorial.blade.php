<style>
/* DESAIN 2 — EDITORIAL (merah anggur & krem): foto penuh, teks bergaya majalah, kolom ber-garis */
.d-editorial{padding:44px;background:#F2EDE3;color:#302E29;font-family:Georgia,"Times New Roman",serif}
.d-editorial .deco-a{top:44px;bottom:140px;left:50%;width:1px;background:rgba(182,139,89,.0)}
.d-editorial .deco-b{display:none}
.d-editorial .hero{height:360px}
.d-editorial .hero-shade{background:linear-gradient(180deg,rgba(40,14,22,.1) 0%,rgba(40,14,22,.12) 35%,rgba(36,12,20,.92) 100%)}
.d-editorial .brand{top:26px;left:26px;padding:12px 16px;background:#F2EDE3;color:#5A1F30}
.d-editorial .brand img{width:48px;height:48px;object-fit:contain}
.d-editorial .brand b{display:block;font-size:16px;letter-spacing:1px}
.d-editorial .brand span{display:block;margin-top:4px;color:#6B5A45;font:8px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}
.d-editorial .ribbon-brosur{top:26px;right:0;padding:12px 22px;background:#8A6335;color:#fff;font:700 10px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase}
.d-editorial .hero-copy{left:0;right:0;bottom:0;padding:36px;color:#F2EDE3}
.d-editorial .eyebrow{display:inline-block;padding:8px 13px;background:#D6BE9A;color:#5A1F30;font:700 9px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}
.d-editorial .hero h1{max-width:820px;margin:16px 0 12px;font-size:56px;font-weight:500;line-height:1.02;letter-spacing:-1.8px}
.d-editorial .hero h1.long{font-size:44px}
.d-editorial .alt-label{display:inline-block;padding:7px 12px;border:1px solid rgba(242,237,227,.55);font:10px Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase}
.d-editorial .content{margin-top:22px;grid-template-columns:.95fr 1.05fr;gap:18px 26px;grid-template-areas:"q q" "inc prc" "inc rte" "exc bon" "pho cta" "clo clo"}
.d-editorial .quick-grid{border-top:1px solid #CFC4B4;border-bottom:1px solid #CFC4B4}
.d-editorial .quick{padding:15px 16px;border-right:1px solid #CFC4B4}.d-editorial .quick:last-child{border-right:0}
.d-editorial .quick small{display:block;color:#6B5A45;font:9px Arial,sans-serif;letter-spacing:1.8px;text-transform:uppercase}
.d-editorial .quick b{display:block;margin-top:6px;color:#5A1F30;font-size:19px;font-weight:500}
.d-editorial .section-title{margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #CFC4B4;color:#5A1F30;font-size:22px;font-weight:500}
.d-editorial .include-grid{gap:9px;padding:18px 20px;border-top:2px solid #B68B59;background:#EAE3D7}
.d-editorial .include-item,.d-editorial .free-item,.d-editorial .exclude-item{position:relative;padding-left:18px;color:#4A453D;font:12px/1.55 Arial,sans-serif}
.d-editorial .include-item::before,.d-editorial .free-item::before{content:"◆";position:absolute;left:0;top:3px;color:#8A6335;font-size:8px}
.d-editorial .exclude-box{padding:16px;background:rgba(220,208,188,.5)}
.d-editorial .exclude-title{margin-bottom:10px;color:#5A1F30;font-size:15px}
.d-editorial .exclude-grid{grid-template-columns:1fr 1fr;gap:8px}
.d-editorial .exclude-item::before{content:"–";position:absolute;left:0;color:#8A6335}
.d-editorial .price-panel{padding:22px;background:#5A1F30;color:#F2EDE3}
.d-editorial .price-heading{margin-bottom:12px;padding-bottom:11px;border-bottom:1px solid rgba(255,255,255,.25);color:#E8D8BD;font-size:19px}
.d-editorial .price{padding:10px 6px;text-align:center;border-right:1px solid rgba(255,255,255,.25)}.d-editorial .price:last-child{border-right:0}
.d-editorial .price.featured{background:rgba(255,255,255,.08)}
.d-editorial .price small{display:block;color:#D6BE9A;font:700 9px Arial,sans-serif;letter-spacing:1.3px}
.d-editorial .price b{display:block;margin-top:8px;font-size:19px;font-weight:500}
.d-editorial .price em{display:block;margin-top:4px;color:#D6BE9A;font:9px Arial,sans-serif;font-style:normal}
.d-editorial .route span{margin:0 8px 8px 0;padding:8px 12px;border:1px solid #CFC4B4;color:#5A1F30;font:11px Arial,sans-serif}
.d-editorial .free-item{padding:10px 0 10px 18px;border-bottom:1px solid #CFC4B4}
.d-editorial .support-photos{gap:10px;height:105px}
.d-editorial .cta{padding:20px 24px;background:#DCD0BC;color:#5A1F30}
.d-editorial .cta strong{display:block;margin-bottom:5px;font-size:21px;font-weight:500}
.d-editorial .cta p{margin:0;color:#4A453D;font:11px/1.6 Arial,sans-serif}
.d-editorial .cta .phone{font-size:18px;font-weight:600;text-align:right;white-space:nowrap}
.d-editorial .closing{display:none}
.d-editorial .footer{left:44px;right:44px;padding-top:12px;border-top:1px solid #CFC4B4;color:#6B5A45;font-family:Arial,sans-serif}
.d-editorial .disclaimer{margin-bottom:8px;font-size:10px;line-height:1.5}.d-editorial .footer-row{font-size:10px}
.d-editorial .content.no-route{grid-template-areas:"q q" "inc prc" "inc prc" "exc bon" "pho cta" "clo clo"}
.d-editorial .content.no-route .price-panel{align-self:start}
.d-editorial .content.no-bonus{grid-template-areas:"q q" "inc prc" "inc rte" "exc exc" "pho cta" "clo clo"}
.d-editorial .content.no-route.no-bonus{grid-template-areas:"q q" "inc prc" "inc prc" "exc exc" "pho cta" "clo clo"}
.d-editorial .content.no-bonus .support-photos{height:190px}
</style>