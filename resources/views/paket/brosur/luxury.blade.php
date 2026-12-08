<style>
/* DESAIN 3 — LUXURY: gelap & emas, simetris, harga tampil tepat di bawah hero */
.d-luxury{padding:54px;background:#171817;color:#F5F0E5;font-family:"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif}
.d-luxury::before{content:"";position:absolute;inset:18px;z-index:5;border:1px solid rgba(197,161,93,.7);pointer-events:none}
.d-luxury::after{content:"";position:absolute;inset:26px;z-index:5;border:1px solid rgba(197,161,93,.22);pointer-events:none}
.d-luxury .deco-a{top:0;left:0;right:0;height:500px;background:radial-gradient(ellipse at 50% 0,rgba(197,161,93,.16),transparent 70%)}
.d-luxury .deco-b{display:none}
.d-luxury .hero{height:340px;border:1px solid #9B7A42}
.d-luxury .hero-shade{background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.45) 45%,rgba(0,0,0,.92) 100%)}
.d-luxury .brand{top:24px;left:50%;transform:translateX(-50%);padding:9px 18px;border:1px solid rgba(197,161,93,.8);background:rgba(20,21,19,.9);color:#E5C98F;white-space:nowrap}
.d-luxury .brand img{width:44px;height:44px;object-fit:contain}
.d-luxury .brand b{display:block;font-size:15px;letter-spacing:2.5px}
.d-luxury .brand span{display:block;margin-top:3px;color:#C5A15D;font:8px Arial,sans-serif;letter-spacing:2.5px;text-transform:uppercase}
.d-luxury .ribbon-brosur{bottom:0;right:0;padding:10px 20px;background:#C5A15D;color:#171817;font:700 10px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase}
.d-luxury .hero-copy{left:0;right:0;bottom:0;padding:0 30px 30px;text-align:center}
.d-luxury .eyebrow{display:inline-block;color:#C5A15D;font:10px Arial,sans-serif;letter-spacing:4px;text-transform:uppercase}
.d-luxury .hero h1{margin:10px auto 10px;max-width:800px;color:#FFF8E8;font-size:50px;font-weight:400;line-height:1.05;letter-spacing:.5px}
.d-luxury .hero h1.long{font-size:40px}
.d-luxury .alt-label{display:inline-block;padding:6px 16px;border:1px solid #C5A15D;color:#E5C98F;font:10px Arial,sans-serif;letter-spacing:2.5px;text-transform:uppercase}
.d-luxury .content{margin-top:18px;grid-template-columns:1fr 1fr;grid-template-areas:"q q" "prc prc" "inc exc" "inc rte" "pho bon" "cta cta" "clo clo"}
.d-luxury .quick-grid{gap:12px}
.d-luxury .quick{padding:14px;border:1px solid rgba(197,161,93,.45);background:#222522;text-align:center}
.d-luxury .quick small{display:block;color:#C5A15D;font:9px Arial,sans-serif;letter-spacing:2.5px;text-transform:uppercase}
.d-luxury .quick b{display:block;margin-top:6px;color:#F5EBD7;font-size:18px;font-weight:400}
.d-luxury .section-title{margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid rgba(197,161,93,.5);color:#D9B875;font-size:18px;font-weight:400;letter-spacing:2px;text-transform:uppercase}
.d-luxury .include-grid,.d-luxury .exclude-box{padding:18px;border:1px solid rgba(197,161,93,.35);background:#222522}
.d-luxury .include-grid{grid-template-columns:1fr 1fr;gap:10px 14px}
.d-luxury .include-item,.d-luxury .exclude-item,.d-luxury .free-item{position:relative;padding-left:17px;color:#E9E1D3;font:12px/1.5 Arial,sans-serif}
.d-luxury .include-item::before,.d-luxury .free-item::before{content:"✦";position:absolute;left:0;top:1px;color:#C5A15D;font-size:10px}
.d-luxury .exclude-title{display:none}
.d-luxury .exclude-grid{grid-template-columns:1fr 1fr;gap:8px}
.d-luxury .exclude-item::before{content:"–";position:absolute;left:0;color:#B58B75}
.d-luxury .price-panel{padding:18px 22px;border:1px solid #C5A15D;background:#101210}
.d-luxury .price-heading{margin-bottom:12px;color:#E5C98F;font-size:14px;letter-spacing:3px;text-align:center;text-transform:uppercase}
.d-luxury .price-grid{gap:12px}
.d-luxury .price{padding:14px 8px;border:1px solid rgba(197,161,93,.5);background:linear-gradient(145deg,#2A2C27,#171817);text-align:center}
.d-luxury .price.featured{border-color:#E5C98F;box-shadow:inset 0 0 0 1px rgba(229,201,143,.4)}
.d-luxury .price small{display:block;color:#C5A15D;font:700 10px Arial,sans-serif;letter-spacing:2px}
.d-luxury .price b{display:block;margin-top:7px;color:#F5E5C1;font-size:22px;font-weight:400}
.d-luxury .price em{display:block;margin-top:3px;color:#B8A98D;font:9px Arial,sans-serif;font-style:normal}
.d-luxury .route span{margin:0 8px 8px 0;padding:7px 13px;border:1px solid rgba(197,161,93,.5);color:#E5C98F;font:11px Arial,sans-serif;letter-spacing:1px}
.d-luxury .free-list{gap:6px}
.d-luxury .free-item{padding:9px 12px 9px 28px;border:1px solid rgba(197,161,93,.3);border-left:2px solid #C5A15D;background:#222522}
.d-luxury .free-item::before{left:11px;top:10px}
.d-luxury .support-photos{gap:10px;height:150px}
.d-luxury .support-photos img{border:1px solid #9B7A42}
.d-luxury .cta{padding:18px 28px;border:1px solid #C5A15D;background:#C5A15D;color:#171817}
.d-luxury .cta strong{display:block;margin-bottom:4px;font-size:21px;font-weight:400}
.d-luxury .cta p{margin:0;color:#342B1D;font:11px/1.5 Arial,sans-serif}
.d-luxury .cta .phone{font-size:18px;text-align:right;white-space:nowrap}
.d-luxury .closing{display:none}
.d-luxury .footer{left:54px;right:54px;padding-top:11px;border-top:1px solid rgba(197,161,93,.5);color:#B8A98D;font-family:Arial,sans-serif}
.d-luxury .disclaimer{margin-bottom:7px;font-size:10px;line-height:1.5}.d-luxury .footer-row{font-size:10px}
.d-luxury .content.no-route{grid-template-areas:"q q" "prc prc" "inc exc" "inc exc" "pho bon" "cta cta" "clo clo"}
.d-luxury .content.no-bonus{grid-template-areas:"q q" "prc prc" "inc exc" "inc rte" "pho cta" "clo clo"}
.d-luxury .content.no-route.no-bonus{grid-template-areas:"q q" "prc prc" "inc exc" "inc exc" "pho cta" "clo clo"}
.d-luxury .content.no-bonus .support-photos{height:240px}
.d-luxury .content.no-bonus .cta{flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}
.d-luxury .content.no-bonus .cta .phone{text-align:center}
</style>