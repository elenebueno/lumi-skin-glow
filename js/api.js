// js/api.js - Frontend Connector to Vercel & Google Apps Script
const LumiAPI = {
  async fetchProducts() {
    try {
      const res = await fetch(`${LUMI_CONFIG.apiEndpoint}?action=getProducts`);
      const json = await res.json();
      if (json.status === "success" && json.data.length > 0) return json.data;
    } catch (e) {
      console.warn("Using local fallback catalog while offline/unconfigured:", e);
    }
    return FALLBACK_PRODUCTS;
  },

  async fetchReviews() {
    try {
      const res = await fetch(`${LUMI_CONFIG.apiEndpoint}?action=getReviews`);
      const json = await res.json();
      if (json.status === "success") return json.data;
    } catch (e) {
      console.warn("Fallback reviews loaded.");
    }
    return [
      { name: "Bea Cruz", rating: 5, product: "Vice Blush Stick", comment: "So pretty and long-lasting! Fast GCash order!" },
      { name: "Clarissa M.", rating: 5, product: "Luxe Aloe Gel", comment: "Super hydrating and gentle on sensitive skin." }
    ];
  },

  async postAction(payload) {
    const res = await fetch(LUMI_CONFIG.apiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }
};

// Local backup catalog matching your exact uploaded assets
const FALLBACK_PRODUCTS = [
  { id: "p1", name: "Focallure Velvet Matte Pro-Blur Lip Tint", category: "Makeup", sub: "Lippies", price: 149, img: "assets/foccallure-velvet-tint.jpg", desc: "Long-wear, non-clumpy velvet matte tint in shades PK02 & NU01." },
  { id: "p2", name: "Brilliant Skin Rejuvenating Facial Set", category: "Skincare", sub: "Toner & Cleanser", price: 300, img: "assets/rejuv-set.jpg", desc: "Complete micro-exfoliating set with Kojic Soap, Toner, Sunscreen SPF 30 & Cream." },
  { id: "p3", name: "Luxe Organix 99.85% Aloe Vera Soothing Gel", category: "Skincare", sub: "Moisturizer", price: 129, img: "assets/aloe-gel.jpg", desc: "Paraben-free, alcohol-free daily soothing moisturizer for all skin types." },
  { id: "p4", name: "Focallure Dewy Gloss Lip Tint", category: "Makeup", sub: "Lippies", price: 159, img: "assets/focallure-gloss-tint.jpg", desc: "High-shine hydrating pink lip gloss tint with mirror finish." },
  { id: "p5", name: "O.TWO.O Liquid High-Coverage Concealer", category: "Makeup", sub: "Concealer", price: 165, img: "assets/otwoo-concealer.jpg", desc: "Lightweight, crease-proof liquid concealer for brightening under-eyes." },
  { id: "p6", name: "bareMinerals BAREPRO 24HR Liquid Foundation", category: "Makeup", sub: "Foundation", price: 890, img: "assets/bareminerals-foundation.jpg", desc: "Skin-perfecting matte liquid foundation with Broad Spectrum SPF 20." },
  { id: "p7", name: "Sea Makeup Acne Blur Loose Setting Powder", category: "Makeup", sub: "Powder", price: 249, img: "assets/sea-makeup-powder.jpg", desc: "Oil-control translucent setting powder in pastel pink packaging." },
  { id: "p8", name: "Vice Cosmetics One & Done Creamy Blush Stick", category: "Makeup", sub: "Blush", price: 225, img: "assets/vice-blush-stick.jpg", desc: "Smooth, blendable creamy multistick blush in Peony & Rosette." },
  { id: "p9", name: "Lumi Rosewater Niacinamide Glow Serum", category: "Skincare", sub: "Serum", price: 280, img: "assets/rejuv-set.jpg", desc: "Brightening 5% Niacinamide + Damask Rose serum for glass skin." }
];
