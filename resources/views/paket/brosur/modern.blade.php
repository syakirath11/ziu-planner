<style>
/* DESAIN 4 — MODERN: hero diagonal, kartu melayang, grid bento */
.d-modern{padding:48px;background:#F2F5F8;color:#172A40;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}
.d-modern .deco-a{top:-120px;right:-140px;width:380px;height:380px;border-radius:50%;background:rgba(229,168,59,.14)}
.d-modern .deco-b{bottom:90px;left:-100px;width:200px;height:200px;transform:rotate(35deg);border:18px solid rgba(16,36,58,.05)}
.d-modern .hero{height:410px;border-radius:20px;background:#10243A}
.d-modern .hero-photo{object-position:75% center}
.d-modern .hero-shade{background:#10243A;clip-path:polygon(0 0,66% 0,47% 100%,0 100%)}
.d-modern .brand{top:26px;left:26px;padding:9px 15px;border-radius:10px;background:#fff;color:#10243A}
.d-modern .brand img{width:44px;height:44px;object-fit:contain}
.d-modern .brand b{display:block;font-size:14px;font-weight:900;letter-spacing:1px}
.d-modern .brand span{display:block;margin-top:2px;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;color:#4A5B70}
.d-modern .ribbon-brosur{right:24px;bottom:24px;padding:11px 18px;border-radius:7px;background:#E5A83B;color:#10243A;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:1px}
.d-modern .hero-copy{left:0;bottom:0;width:48%;padding:0 0 72px 38px;color:#fff}
.d-modern .eyebrow{display:inline-block;padding:7px 12px;border-radius:6px;background:#E5A83B;color:#10243A;font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase}
.d-modern .hero h1{margin:14px 0 12px;font-size:44px;font-weight:900;line-height:1.02;letter-spacing:-1.5px;text-transform:uppercase}
.d-modern .hero h1.long{font-size:36px}
.d-modern .alt-label{color:#E5A83B;font-size:13px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
.d-modern .content{margin-top:0;grid-template-columns:1fr 1fr 1fr;grid-template-areas:"q q q" "inc inc prc" "exc rte prc" "pho pho bon" "cta cta cta" "clo clo clo"}
.d-modern .content>.quick-grid{margin:-40px 24px 0;position:relative;z-index:4;gap:12px}
.d-modern .quick{position:relative;padding:15px 17px 15px 22px;border-radius:12px;background:#fff;box-shadow:0 8px 22px rgba(16,36,58,.12)}
.d-modern .quick::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;border-radius:12px 0 0 12px;background:#E5A83B}
.d-modern .quick small{display:block;color:#5C6B7D;font-size:9px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}
.d-modern .quick b{display:block;margin-top:5px;color:#10243A;font-size:16px;font-weight:900}
.d-modern .section-title{margin:0 0 12px;padding-bottom:9px;border-bottom:3px solid #E5A83B;color:#10243A;font-size:15px;font-weight:900;text-transform:uppercase;letter-spacing:.5px}
.d-modern .include-grid,.d-modern .exclude-box{padding:18px;border-radius:14px;background:#fff;box-shadow:0 4px 14px rgba(16,36,58,.06)}
.d-modern .include-grid{grid-template-columns:1fr 1fr;gap:10px 16px}
.d-modern .include-item,.d-modern .exclude-item{position:relative;padding-left:24px;color:#34465A;font-size:12px;font-weight:500;line-height:1.45}
.d-modern .include-item::before{content:"✓";position:absolute;left:0;top:-1px;width:17px;height:17px;border-radius:5px;background:#EAF1F7;color:#10243A;font-size:10px;font-weight:900;text-align:center;line-height:17px}
.d-modern .exclude-title{display:none}
.d-modern .exclude-grid{gap:8px}
.d-modern .exclude-item::before{content:"✕";position:absolute;left:0;color:#C0504B;font-size:10px}
.d-modern .price-panel{display:flex;flex-direction:column;padding:22px;border-radius:16px;background:#10243A;color:#fff}
.d-modern .price-heading{margin-bottom:14px;padding-bottom:10px;border-bottom:3px solid #E5A83B;font-size:14px;font-weight:900;text-transform:uppercase}
.d-modern .price-grid{flex:1;grid-template-columns:1fr;gap:10px;align-content:stretch}
.d-modern .price{display:flex;flex-direction:column;justify-content:center;padding:14px 12px;border:1px solid rgba(255,255,255,.18);border-radius:11px;background:rgba(255,255,255,.06);text-align:center}
.d-modern .price.featured{border-color:#E5A83B;background:rgba(229,168,59,.14)}
.d-modern .price small{color:#E5A83B;font-size:10px;font-weight:900;letter-spacing:1.3px}
.d-modern .price b{margin-top:6px;font-size:21px;font-weight:900}
.d-modern .price em{margin-top:3px;color:rgba(255,255,255,.7);font-size:9px;font-style:normal}
.d-modern .route span{margin:0 6px 6px 0;padding:7px 12px;border-radius:7px;background:#E3EAF1;color:#10243A;font-size:11px;font-weight:800}
.d-modern .free-list{gap:7px}
.d-modern .free-item{padding:9px 12px;border:1px solid #E2E8EF;border-left:4px solid #E5A83B;border-radius:7px;background:#fff;color:#34465A;font-size:11px;font-weight:600}
.d-modern .support-photos{gap:12px;height:150px}
.d-modern .support-photos img{border-radius:14px}
.d-modern .cta{padding:20px 28px;border-radius:14px;background:#E5A83B;color:#10243A}
.d-modern .cta strong{display:block;margin-bottom:4px;font-size:21px;font-weight:900;text-transform:uppercase}
.d-modern .cta p{margin:0;color:#3A4658;font-size:12px;line-height:1.5}
.d-modern .cta .phone{font-size:19px;font-weight:900;text-align:right;white-space:nowrap}
.d-modern .closing{display:none}
.d-modern .footer{left:48px;right:48px;padding-top:11px;border-top:1px solid #D5DEE7;color:#5C6B7D}
.d-modern .disclaimer{margin-bottom:7px;font-size:10px;line-height:1.5}.d-modern .footer-row{font-size:10px}
.d-modern .content.no-route{grid-template-areas:"q q q" "inc inc prc" "exc exc prc" "pho pho bon" "cta cta cta" "clo clo clo"}
.d-modern .content.no-bonus{grid-template-areas:"q q q" "inc inc prc" "exc rte prc" "pho pho cta" "clo clo clo"}
.d-modern .content.no-route.no-bonus{grid-template-areas:"q q q" "inc inc prc" "exc exc prc" "pho pho cta" "clo clo clo"}
.d-modern .content.no-bonus .support-photos{height:230px}
.d-modern .content.no-bonus .cta{flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;text-align:left}
.d-modern .content.no-bonus .cta .phone{text-align:left}
</style>