<style>
/* DESAIN 1 — MINIMALIS (terakota & putih hangat): hero terbelah (teks kiri, foto kanan), kartu putih bersih */
.d-minimalis{padding:54px;background:#FBF7F2;color:#3A2A22;font-family:"Segoe UI","Helvetica Neue",Arial,sans-serif}
.d-minimalis .deco-a{top:-130px;right:-110px;width:340px;height:340px;border-radius:50%;background:rgba(198,166,107,.16)}
.d-minimalis .deco-b{bottom:60px;left:-90px;width:200px;height:200px;border-radius:50%;border:2px solid rgba(154,74,50,.12)}
.d-minimalis .hero{height:385px;overflow:visible}
.d-minimalis .hero-photo{left:auto;width:54%;border-radius:26px}
.d-minimalis .hero-shade{display:none}
.d-minimalis .brand{top:0;left:0;gap:12px;color:#9A4A32}
.d-minimalis .brand img{width:54px;height:54px;object-fit:contain}
.d-minimalis .brand b{display:block;font-size:14px;letter-spacing:1.5px}
.d-minimalis .brand span{display:block;margin-top:3px;font-size:10px;letter-spacing:2px;color:#6B5648;text-transform:uppercase}
.d-minimalis .ribbon-brosur{top:20px;right:20px;padding:9px 16px;border-radius:30px;background:#fff;color:#9A4A32;font-size:12px;font-weight:700}
.d-minimalis .hero-copy{left:0;bottom:0;width:43%}
.d-minimalis .eyebrow{display:inline-block;padding:7px 12px;border-radius:5px;background:#F0D9C4;color:#9A4A32;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase}
.d-minimalis .hero h1{margin:16px 0 14px;color:#9A4A32;font-size:48px;line-height:1.06;letter-spacing:-1.5px;font-weight:700}
.d-minimalis .hero h1.long{font-size:42px}
.d-minimalis .alt-label{padding-left:12px;border-left:3px solid #C98F4A;color:#6B5648;font-size:13px;font-weight:600}
.d-minimalis .content{margin-top:32px;gap:24px 20px;grid-template-columns:1fr 1fr;grid-template-areas:"q q" "inc prc" "exc rte" "pho bon" "cta cta" "clo clo"}
.d-minimalis .quick{padding:14px 17px;border-left:3px solid #9A4A32;border-radius:6px;background:#F6ECE4}
.d-minimalis .quick small{display:block;color:#6B5648;font-size:10px;letter-spacing:1px;text-transform:uppercase}
.d-minimalis .quick b{display:block;margin-top:5px;color:#9A4A32;font-size:16px}
.d-minimalis .quick-grid{gap:12px}
.d-minimalis .section-title{margin:0 0 12px;color:#9A4A32;font-size:15px;font-weight:700}
.d-minimalis .include-grid,.d-minimalis .exclude-box{padding:18px;border:1px solid #EADFD6;border-radius:14px;background:#fff}
.d-minimalis .include-grid{grid-template-columns:1fr 1fr;gap:10px 16px}
.d-minimalis .include-item{position:relative;padding-left:22px;font-size:12px;line-height:1.45}
.d-minimalis .include-item::before{content:"✓";position:absolute;left:0;top:0;color:#9A4A32;font-weight:700}
.d-minimalis .exclude-title{display:none}
.d-minimalis .exclude-grid{grid-template-columns:1fr 1fr;gap:8px 14px}
.d-minimalis .exclude-item{font-size:12px;color:#6B5A50}
.d-minimalis .exclude-item::before{content:"– ";color:#B45A50}
.d-minimalis .price-panel{padding:22px;border-radius:18px;background:#9A4A32;color:#fff}
.d-minimalis .price-heading{margin-bottom:8px;color:#F0D9C4;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase}
.d-minimalis .price-grid{grid-template-columns:1fr}
.d-minimalis .price{display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-top:1px solid rgba(255,255,255,.22)}
.d-minimalis .price small{font-size:11px;font-weight:700;letter-spacing:1px;color:#F0D9C4}
.d-minimalis .price b{font-size:21px}
.d-minimalis .price em{display:none}
.d-minimalis .route span{margin:0 8px 8px 0;padding:8px 14px;border-radius:30px;background:#F3E4D8;color:#9A4A32;font-size:12px;font-weight:600}
.d-minimalis .free-list{grid-template-columns:1fr 1fr;gap:8px}
.d-minimalis .free-item{padding:10px 12px;border-left:3px solid #C98F4A;border-radius:4px;background:#F6EEE8;font-size:12px;font-weight:600}
.d-minimalis .support-photos{gap:12px;height:170px}
.d-minimalis .support-photos img{border-radius:14px}
.d-minimalis .cta{padding:22px 28px;border-radius:16px;background:#F3E4D8;color:#9A4A32}
.d-minimalis .cta strong{display:block;margin-bottom:5px;font-size:20px}
.d-minimalis .cta p{margin:0;color:#6B5648;font-size:12px;line-height:1.5}
.d-minimalis .cta .phone{font-size:18px;font-weight:700;text-align:right;white-space:nowrap}
.d-minimalis .closing{display:none}
.d-minimalis .footer{left:54px;right:54px;padding-top:12px;border-top:1px solid #E5D6CA;color:#6B5648}
.d-minimalis .disclaimer{margin-bottom:8px;font-size:10px;line-height:1.5}.d-minimalis .footer-row{font-size:10px}
.d-minimalis .content.no-route{grid-template-areas:"q q" "inc prc" "exc exc" "pho bon" "cta cta" "clo clo"}
.d-minimalis .content.no-bonus{grid-template-areas:"q q" "inc prc" "exc rte" "pho cta" "clo clo"}
.d-minimalis .content.no-route.no-bonus{grid-template-areas:"q q" "inc prc" "exc exc" "pho cta" "clo clo"}
.d-minimalis .content.no-bonus .support-photos{height:260px}
.d-minimalis .content.no-bonus .cta{flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;text-align:left}
.d-minimalis .content.no-bonus .cta .phone{text-align:left}
</style>