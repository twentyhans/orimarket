(() => {
  const STORE_COLORS = {
    "Sports Station": "#e65100",
    "Foot Locker": "#111827",
    "Kick Avenue": "#1d4ed8",
    "ZALORA": "#0f766e",
    "Zalora": "#0f766e",
    "807 Garage": "#7c3aed",
    "Senikersku": "#dc2626",
    "Department": "#0284c7"
  };

  const FALLBACK_SVG = `<svg class="img-fallback" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"/></svg>`;
  const EXT_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`;

  // Kata warna & kata generik yang tidak membedakan model produk
  const STOP_WORDS = new Set([
    "men", "mens", "man", "women", "womens", "woman", "unisex", "pria", "wanita", "cowok", "cewek", "adult",
    "kids", "kid", "anak", "boys", "boy", "girls", "girl", "grade", "school", "play", "pre", "preschool",
    "toddlers", "toddler", "infants", "infant", "baby", "babies", "youth", "junior", "younger", "older",
    "shoe", "shoes", "sneaker", "sneakers", "footwear", "sepatu", "pakaian", "apparel", "clothing",
    "baju", "kaos", "celana", "original", "authentic", "ori", "resmi", "official", "new", "terbaru",
    "casual", "lifestyle", "sport", "sports", "sportswear", "athletic", "active", "everyday", "daily",
    "black", "white", "grey", "gray", "silver", "metallic", "gold", "golden", "blue", "navy", "indigo",
    "cobalt", "royal", "sky", "teal", "cyan", "red", "crimson", "burgundy", "maroon", "wine", "scarlet",
    "green", "olive", "khaki", "mint", "lime", "forest", "sage", "emerald", "pink", "rose", "coral",
    "mauve", "magenta", "peach", "purple", "violet", "lilac", "lavender", "plum", "yellow", "amber",
    "mustard", "lemon", "orange", "rust", "brown", "chocolate", "mocha", "coffee", "tan", "camel",
    "beige", "cream", "ivory", "ecru", "oatmeal", "sand", "sandy", "taupe", "sail", "bone", "chalk",
    "phantom", "alabaster", "egret", "gum", "clear", "multi", "multicolor", "colorful", "triple", "tonal",
    "dark", "light", "med", "medium", "deep", "bright", "pale", "soft", "pastel", "neon", "matte",
    "ftwr", "core", "wonder", "shadow", "baroque", "university", "college", "summit", "vast", "smoke",
    "wolf", "fog", "tint", "ash", "noir", "off", "natural", "twilight", "haze", "mist", "obsidian",
    "anthracite", "orewood", "brn", "blk", "wht", "gry", "nvy", "hitam", "putih", "merah", "biru",
    "hijau", "abu", "coklat", "kuning", "ungu", "jingga", "krem", "muda", "tua", "with", "and", "for",
    "the", "in", "by", "edition", "collection", "pack", "series", "ka", "fx", "id", "gs"
  ]);

  function detectAgeGroup(name, url) {
    const s = `${name} ${url}`.toLowerCase();
    if (/(toddler|infant|babies|\bbaby\b|play[\s-]*school|pre[\s-]*school|preschool|preboys?|pregirls?|younger[\s-]*kids?|bungee[\s-]*lace|\btd\b|\bps\b|\bfx\s+samba\b)/.test(s)) {
      return "toddler";
    }
    if (/(\bkids?\b|\banak\b|grade[\s-]*school|grade\s*boys?|grade\s*girls?|older[\s-]*kids?|\bjunior\b|\byouth\b|\bboys?\b|\bgirls?\b)/.test(s) && !/\bwomen/.test(s)) {
      return "kids";
    }
    return "adult";
  }

  function detectSubType(name, cat) {
    const n = name.toLowerCase();
    if (cat === "Sepatu") {
      if (/\b(sandals?|slides?|flip[\s-]*flops?|clogs?|slippers?|mules?)\b/.test(n)) return "sandal";
      if (/\b(boots?|ankle\s*boots?|chelsea)\b/.test(n)) return "boot";
      if (/\b(futsal|indoor\s*soccer|\bin\b\s*football|turf|cleats?|fg|tf)\b/.test(n)) return "football";
      return "sneaker";
    }
    if (cat === "Baju") {
      if (/\b(hoodies?|pullovers?|sweatshirts?|crewnecks?|fleeces?|sweaters?|cardigans?)\b/.test(n)) return "hoodie";
      if (/\b(jackets?|jaket|windbreakers?|anoraks?|parkas?|coats?|vests?|rompi|track\s*tops?)\b/.test(n)) return "jacket";
      if (/\b(polos?|kemeja|button|flannels?|oxford\s*shirts?)\b/.test(n)) return "shirt";
      if (/\b(tanks?|singlets?|sleeveless|bra)\b/.test(n)) return "tank";
      if (/\b(jerseys?)\b/.test(n)) return "jersey";
      return "tee";
    }
    if (cat === "Celana") {
      if (/\b(shorts?|celana\s*pendek|boardshorts?|trunks?)\b/.test(n)) return "shorts";
      if (/\b(jeans?|denims?)\b/.test(n)) return "jeans";
      if (/\b(leggings?|tights?)\b/.test(n)) return "legging";
      if (/\b(skirts?|rok)\b/.test(n)) return "skirt";
      if (/\b(chinos?|trousers?|slacks?)\b/.test(n)) return "chino";
      return "pants";
    }
    return "other";
  }

  function extractStyleCode(p) {
    const blob = `${p.sku || ""} ${p.url || ""} ${p.image || ""} ${p.name || ""}`.toLowerCase();
    const brand = (p.brand || "").toLowerCase();

    // Nike / Jordan: cw2288-111, hj4320-001, hf0015-002
    let m = blob.match(/\b([a-z]{2}\d{4})[-_](\d{3})\b/);
    if (m) return { full: `${m[1]}-${m[2]}`, base: m[1] };

    // Puma: 398846-01
    if (brand === "puma") {
      m = blob.match(/\b(\d{6})[-_](\d{2})\b/);
      if (m) return { full: `${m[1]}-${m[2]}`, base: m[1] };
    }

    // New Balance: mr530sg, m1906rch, bb550pb1, u740bm2, u9060eca
    if (brand === "new balance") {
      m = blob.match(/\b((?:mr|ml|ms|mt|mw|bb|gr|gs|u|m|w)(?:327|480|530|550|574|580|610|740|860|880|990|991|992|993|1080|1906|2002|9060)[a-z0-9]{2,4})\b/);
      if (m) return { full: m[1], base: m[1].slice(0, -2) };
    }

    // Converse: a16647c, 162058c
    if (brand === "converse") {
      m = blob.match(/\b((?:con)?a\d{5}c|1\d{5}c)\b/);
      if (m) {
        const clean = m[1].replace(/^con/, "");
        return { full: clean, base: clean };
      }
    }

    // Adidas: b75806, jp7149, ih6561, ji2060, id0477
    if (brand === "adidas") {
      const candidates = blob.match(/\b([a-z]{2}\d{4})\b/g) || [];
      for (const c of candidates) {
        if (!/^(sp|sk|nb|mr|ml|uk|us|eu|id\d{0}|rp)/.test(c) || /^id\d{4}$/.test(c)) {
          if (!/^(sp\d{4}|sk\d{4})/.test(c)) return { full: c, base: c };
        }
      }
    }
    return { full: "", base: "" };
  }

  // Ekstraksi nama model kanonik agar Samba OG tidak tercampur Samba Jane, Vomero 5 tidak tercampur Vomero 18, dst.
  function extractCanonicalModel(p) {
    const n = p.name.toLowerCase().replace(/['’]/g, "");
    const b = p.brand;

    if (b === "Adidas") {
      if (/\bsambarose\b/.test(n)) return "sambarose";
      if (/\bsamba\b/.test(n)) {
        if (/\b(jane|mj)\b/.test(n)) return "samba-jane";
        if (/\bballet\b/.test(n)) return "samba-ballet";
        if (/\bxl[g]?\b/.test(n)) return "samba-xlg";
        if (/\blt\b/.test(n)) return "samba-lt";
        if (/\badv\b/.test(n)) return "samba-adv";
        if (/\bmessi\b/.test(n)) return "samba-messi";
        return "samba-og";
      }
      if (/\bspezial\b/.test(n)) return "handball-spezial";
      if (/\bgazelle\b/.test(n)) {
        if (/\bbold\b/.test(n)) return "gazelle-bold";
        if (/\blo\s*pro\b/.test(n)) return "gazelle-lo-pro";
        if (/\bindoor\b/.test(n)) return "gazelle-indoor";
        return "gazelle";
      }
      if (/\bcampus\b/.test(n)) return /\b80s?\b/.test(n) ? "campus-80s" : "campus-00s";
      if (/\bsuperstar\b/.test(n)) return /\bxl[g]?\b/.test(n) ? "superstar-xlg" : "superstar";
      if (/\bstan\s*smith\b/.test(n)) return "stan-smith";
      if (/\bsl\s*72\b/.test(n)) return "sl-72";
      if (/\badizero\b/.test(n)) {
        if (/\bevo\s*sl\b/.test(n)) return "adizero-evo-sl";
        const bm = n.match(/\bboston\s*(\d+)\b/);
        if (bm) return `adizero-boston-${bm[1]}`;
        const ap = n.match(/\badios\s*pro\s*(\d+)\b/);
        if (ap) return `adizero-adios-pro-${ap[1]}`;
        if (/\bsl\s*2\b/.test(n)) return "adizero-sl2";
      }
      const ub = n.match(/\bultraboost\s*(\d+|light|5x)?\b/);
      if (ub) return `ultraboost-${ub[1] || "core"}`;
      const dur = n.match(/\bduramo\s*(sl|rc|speed)?\b/);
      if (dur) return `duramo-${dur[1] || "core"}`;
    }

    if (b === "Nike") {
      if (/\b(air\s*force\s*1|af1)\b/.test(n)) {
        if (/\bhigh\b|\bhi\b/.test(n)) return "af1-high";
        if (/\bmid\b/.test(n)) return "af1-mid";
        if (/\bshadow\b/.test(n)) return "af1-shadow";
        if (/\bplt\.?af\.?orm\b/.test(n)) return "af1-platform";
        return "af1-low";
      }
      if (/\bdunk\b/.test(n)) {
        const sb = /\bsb\b/.test(n) ? "sb-" : "";
        if (/\bhigh\b|\bhi\b/.test(n)) return `${sb}dunk-high`;
        if (/\bmid\b/.test(n)) return `${sb}dunk-mid`;
        return `${sb}dunk-low`;
      }
      const vm = n.match(/\bvomero\s*(\d+|plus)?\b/);
      if (vm) return `vomero-${vm[1] || "5"}`;
      const pg = n.match(/\bpegasus\s*(\d+|plus|trail\s*\d*)?\b/);
      if (pg) return `pegasus-${(pg[1] || "core").replace(/\s+/g, "-")}`;
      if (/\bp[\s-]*6000\b/.test(n)) return "p-6000";
      if (/\bv2k\s*run\b/.test(n)) return "v2k-run";
      if (/\bcortez\b/.test(n)) return "cortez";
      if (/\bkillshot\b/.test(n)) return "killshot-2";
      if (/\binitiator\b/.test(n)) return "initiator";
      const am = n.match(/\bair\s*max\s*(1|90|95|97|270|720|dn8?|plus|pulse|portal|excee|sc|ap|systm|ishod|drift|solo|alpha|intrlk)\b/);
      if (am) return `air-max-${am[1]}`;
      const rev = n.match(/\brevolution\s*(\d+)\b/);
      if (rev) return `revolution-${rev[1]}`;
      if (/\bcourt\s*vision\b/.test(n)) return /\bmid\b|\bhigh\b/.test(n) ? "court-vision-mid" : "court-vision-low";
      if (/\bblazer\b/.test(n)) return /\bmid\b|\bhigh\b/.test(n) ? "blazer-mid" : "blazer-low";
    }

    if (b === "Jordan") {
      const jm = n.match(/\bjordan\s*(1|2|3|4|5|6|11|12|13|spizike|stadium\s*90|legacy\s*312|mvp)\b/);
      if (jm) {
        const num = jm[1].replace(/\s+/g, "-");
        if (num === "1") {
          if (/\bhigh\b|\bhi\b/.test(n)) return "jordan-1-high";
          if (/\bmid\b/.test(n)) return "jordan-1-mid";
          return "jordan-1-low";
        }
        if (num === "4" && /\brm\b/.test(n)) return "jordan-4-rm";
        return `jordan-${num}`;
      }
    }

    if (b === "New Balance") {
      const nbm = n.match(/\b(?:mr|ml|ms|bb|gr|gs|u|m|w)?(327|480|530|550|574|580|610|740|860|880|990v?\d?|991v?\d?|992|993|1000|1080v?\d?|1906[a-z]?|2002[a-z]?|9060)\b/);
      if (nbm) {
        let code = nbm[1];
        if (/^1906/.test(code)) code = /\blace\b/.test(n) ? "1906-lace" : "1906r";
        if (/^2002/.test(code)) code = "2002r";
        if (/^990/.test(code)) code = code;
        return `nb-${code}`;
      }
    }

    if (b === "Puma") {
      if (/\bspeedcat\b/.test(n)) {
        if (/\bballet\b/.test(n)) return "speedcat-ballet";
        if (/\bmid\b/.test(n)) return "speedcat-mid";
        return "speedcat-og";
      }
      if (/\bpalermo\b/.test(n)) return "palermo";
      if (/\bsuede\s*(classic|xl)?\b/.test(n)) return /\bxl\b/.test(n) ? "suede-xl" : "suede-classic";
    }

    if (b === "Converse") {
      if (/\brun\s*star\s*(hike|trainer|motion|legacy)\b/.test(n)) {
        return "run-star-" + n.match(/\brun\s*star\s*(hike|trainer|motion|legacy)\b/)[1];
      }
      if (/\bchuck\s*70\b/.test(n)) return /\bhi\b|\bhigh\b/.test(n) ? "chuck-70-hi" : "chuck-70-ox";
      if (/\b(chuck\s*taylor|all\s*star)\b/.test(n)) {
        if (/\blift\b|\bplatform\b/.test(n)) return "chuck-lift";
        return /\bhi\b|\bhigh\b/.test(n) ? "chuck-allstar-hi" : "chuck-allstar-ox";
      }
    }

    if (b === "Asics") {
      const gm = n.match(/\bgel[\s-]*(kayano\s*\d+|nyc|1130|nimbus\s*\d+|quantum\s*\d*|cumulus\s*\d+)\b/);
      if (gm) return "gel-" + gm[1].replace(/\s+/g, "-");
      if (/\bgt[\s-]*2160\b/.test(n)) return "gt-2160";
    }

    if (b === "Salomon") {
      if (/\bxt[\s-]*6\b/.test(n)) return "xt-6";
      if (/\bxt[\s-]*4\b/.test(n)) return "xt-4";
      if (/\bacs\s*pro\b/.test(n)) return "acs-pro";
    }

    if (b === "On") {
      const om = n.match(/\bcloud\s*(monster\s*\d*|tilt|swift\s*\d*|surfer\s*\d*|runner\s*\d*|vista\s*\d*|nova|horizon|eclipse|flow\s*\d*|5|6)\b/);
      if (om) return "cloud-" + om[1].replace(/\s+/g, "-");
    }

    if (b === "Hoka") {
      const hm = n.match(/\b(clifton\s*\d+|bondi\s*\d+|arahi\s*\d+|mach\s*\d+|speedgoat\s*\d+|transport|ora\s*recovery)\b/);
      if (hm) return hm[1].replace(/\s+/g, "-");
    }

    return "";
  }

  function extractSigTokens(name, brand) {
    const brandParts = new Set(brand.toLowerCase().split(/\W+/).filter(Boolean));
    const cleaned = name
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/\bdri[\s-]*fit\b/g, "drifit")
      .replace(/\btech[\s-]*fleece\b/g, "techfleece")
      .replace(/\bclub[\s-]*fleece\b/g, "clubfleece")
      .replace(/\bgore[\s-]*tex\b/g, "goretex")
      .replace(/\b3[\s-]*stripes\b/g, "3stripes")
      .replace(/\bt[\s-]*shirt\b/g, "tee")
      .replace(/[^a-z0-9\s]/g, " ");

    const out = [];
    for (const w of cleaned.split(/\s+/)) {
      if (!w) continue;
      if (brandParts.has(w)) continue;
      if (STOP_WORDS.has(w)) continue;
      if (w === "cloud" && brand !== "On") continue;
      // Simpan angka model penting (mis. 530, 550, 90, 97, 70, 5) dan kata >= 2 huruf
      if (w.length >= 2 || /^\d+$/.test(w)) {
        if (!out.includes(w)) out.push(w);
      }
    }
    return out;
  }

  const raw = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const all = raw.filter(p => p && p.official && p.price > 0).map((p, idx) => {
    const brand = (p.brand || "Lainnya").trim();
    const name = (p.name || "").trim();
    const retail = p.retail && p.retail > p.price ? p.retail : p.price;
    const discount = p.discount != null ? p.discount : Math.round((retail - p.price) * 100 / retail);
    const searchBlob = `${name} ${brand} ${p.category || ""} ${p.seller || ""} ${p.sku || ""}`.toLowerCase();
    const age = detectAgeGroup(name, p.url || "");
    const subType = detectSubType(name, p.category);
    const style = extractStyleCode(p);
    const canonModel = extractCanonicalModel({ name, brand });
    const modelGroup = canonModel ? `${brand}|${p.category}|${age}|${canonModel}` : "";
    const sigTokens = extractSigTokens(name, brand);

    return {
      ...p,
      _id: idx,
      brand,
      name,
      retail,
      discount,
      _blob: searchBlob,
      _age: age,
      _sub: subType,
      _skuFull: style.full,
      _skuBase: style.base,
      _canon: canonModel,
      _mgroup: modelGroup,
      _sig: sigTokens
    };
  });

  // Hitung IDF tiap token model untuk kemiripan presisi pada baju/celana/sepatu non-kanonik
  const docFreq = new Map();
  for (const p of all) {
    for (const t of p._sig) docFreq.set(t, (docFreq.get(t) || 0) + 1);
  }
  const N_DOCS = Math.max(1, all.length);
  const idf = t => Math.log(1 + N_DOCS / (docFreq.get(t) || 1));

  // Kelompokkan lintas toko berdasarkan _mgroup atau _skuFull agar kartu menampilkan "Ada di X toko · mulai Rp..."
  const groupStats = new Map();
  for (const p of all) {
    const keys = [];
    if (p._mgroup) keys.push("M:" + p._mgroup);
    if (p._skuFull) keys.push("S:" + p._skuFull);
    for (const k of keys) {
      let g = groupStats.get(k);
      if (!g) {
        g = { stores: new Set(), minPrice: p.price, count: 0 };
        groupStats.set(k, g);
      }
      g.stores.add(p.seller);
      if (p.price < g.minPrice) g.minPrice = p.price;
      g.count++;
    }
  }

  function getMultiStoreInfo(p) {
    if (p._skuFull) {
      const gs = groupStats.get("S:" + p._skuFull);
      if (gs && gs.stores.size >= 2) return { stores: gs.stores.size, minPrice: gs.minPrice, exact: true };
    }
    if (p._mgroup) {
      const gm = groupStats.get("M:" + p._mgroup);
      if (gm && gm.stores.size >= 2) return { stores: gm.stores.size, minPrice: gm.minPrice, exact: false };
    }
    return null;
  }

  const $ = id => document.getElementById(id);
  const rp = n => "Rp " + Number(n).toLocaleString("id-ID");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PAGE_SIZE = 48;
  const state = {
    q: "",
    cat: "",
    promo: "",
    min: 0,
    max: Infinity,
    sellers: new Set(),
    brands: new Set(),
    brandQuery: "",
    sort: "rel",
    view: "grid",
    limit: PAGE_SIZE
  };

  let currentFiltered = [];

  const sellerTotal = new Set(all.map(p => p.seller)).size;
  $("updated").textContent = window.UPDATED
    ? `${all.length.toLocaleString("id-ID")} produk · ${sellerTotal} toko resmi · ${window.UPDATED}`
    : `${all.length.toLocaleString("id-ID")} produk · ${sellerTotal} toko resmi`;

  function countBy(items, key) {
    const m = new Map();
    for (const p of items) m.set(p[key], (m.get(p[key]) || 0) + 1);
    return m;
  }

  const allSellers = [...countBy(all, "seller").entries()].sort((a, b) => b[1] - a[1]);
  const allBrands = [...countBy(all, "brand").entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  function renderCheckboxes() {
    $("sellerList").innerHTML = allSellers.map(([seller, cnt]) => `
      <label class="check-row">
        <input type="checkbox" data-seller="${esc(seller)}" ${state.sellers.has(seller) ? "checked" : ""}>
        <span class="store-dot" style="background:${STORE_COLORS[seller] || "#1a73e8"}"></span>
        <span class="item-label">${esc(seller)}</span>
        <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
      </label>
    `).join("");

    const bq = state.brandQuery.toLowerCase();
    const visibleBrands = allBrands.filter(([b]) => !bq || b.toLowerCase().includes(bq));
    $("brandList").innerHTML = visibleBrands.length ? visibleBrands.map(([brand, cnt]) => `
      <label class="check-row">
        <input type="checkbox" data-brand="${esc(brand)}" ${state.brands.has(brand) ? "checked" : ""}>
        <span class="item-label">${esc(brand)}</span>
        <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
      </label>
    `).join("") : `<div style="color:#5f6368;font-size:.8rem;padding:6px">Merek tidak ditemukan</div>`;
  }

  function scoreRelevance(p, qTerms) {
    if (!qTerms.length) return (p.discount > 0 ? 15 : 0);
    let score = 0;
    const nl = p.name.toLowerCase();
    const bl = p.brand.toLowerCase();
    for (const t of qTerms) {
      if (bl === t) score += 40;
      else if (bl.includes(t)) score += 20;
      if (p._canon && p._canon.includes(t)) score += 35;
      if (p._skuFull && p._skuFull.includes(t)) score += 50;
      if (nl.startsWith(t)) score += 25;
      else if (nl.includes(t)) score += 15;
    }
    if (p._age === "adult") score += 4;
    return score;
  }

  function syncUIControls() {
    $("clearQ").hidden = !state.q;
    document.querySelectorAll(".cat-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.cat === state.cat);
    });
    document.querySelectorAll("input[name='promoRadio']").forEach(r => {
      r.checked = r.value === state.promo;
    });
    document.querySelectorAll(".chip[data-qpromo]").forEach(btn => {
      btn.classList.toggle("active", state.promo === btn.dataset.qpromo);
    });
    document.querySelectorAll(".chip[data-qmax]").forEach(btn => {
      btn.classList.toggle("active", state.min === 0 && state.max === Number(btn.dataset.qmax));
    });
    document.querySelectorAll(".chip[data-qrange]").forEach(btn => {
      const [lo, hi] = btn.dataset.qrange.split("-").map(Number);
      btn.classList.toggle("active", state.min === lo && state.max === hi);
    });

    const tags = [];
    if (state.cat) tags.push({ label: `Kategori: ${state.cat}`, clear: () => { state.cat = ""; } });
    if (state.promo === "1") tags.push({ label: "Sedang Promo", clear: () => { state.promo = ""; } });
    else if (state.promo === "0") tags.push({ label: "Harga Retail Normal", clear: () => { state.promo = ""; } });
    else if (state.promo) tags.push({ label: `Diskon ≥ ${state.promo}%`, clear: () => { state.promo = ""; } });
    if (state.min > 0 || state.max < Infinity) {
      const minTxt = state.min > 0 ? rp(state.min) : "Rp 0";
      const maxTxt = state.max < Infinity ? rp(state.max) : "∞";
      tags.push({ label: `${minTxt} – ${maxTxt}`, clear: () => { state.min = 0; state.max = Infinity; $("min").value = ""; $("max").value = ""; } });
    }
    for (const s of state.sellers) tags.push({ label: `Toko: ${s}`, clear: () => { state.sellers.delete(s); renderCheckboxes(); } });
    for (const b of state.brands) tags.push({ label: `Merek: ${b}`, clear: () => { state.brands.delete(b); renderCheckboxes(); } });

    $("resetAllBtn").hidden = tags.length === 0 && !state.q;
    $("mobileFilterCount").hidden = tags.length === 0;
    $("mobileFilterCount").textContent = tags.length;

    $("activeTags").innerHTML = tags.map((t, i) =>
      `<button type="button" class="active-tag" data-tag-idx="${i}">${esc(t.label)} &times;</button>`
    ).join("");
    $("activeTags").querySelectorAll(".active-tag").forEach(btn => {
      btn.addEventListener("click", () => {
        tags[Number(btn.dataset.tagIdx)].clear();
        state.limit = PAGE_SIZE;
        render();
      });
    });
  }

  function cardHTML(p) {
    const color = STORE_COLORS[p.seller] || "#1a73e8";
    const imgBlock = p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">`
      : FALLBACK_SVG;

    const dealBadge = p.discount > 0 ? `<span class="deal-badge">-${p.discount}%</span>` : "";
    const oldPrice = p.discount > 0 ? `<span class="price-old">${rp(p.retail)}</span>` : "";
    const ms = getMultiStoreInfo(p);
    const compareText = ms
      ? `Bandingkan ${ms.stores} toko &middot; mulai ${rp(ms.minPrice)}`
      : "Cek detail &amp; perbandingan";

    if (state.view === "list") {
      return `
        <article class="card" tabindex="0" data-id="${p._id}">
          <div class="card-media">${dealBadge}${imgBlock}</div>
          <div class="card-body">
            <div class="list-main">
              <div class="card-brand">${esc(p.brand)} · ${esc(p.category)}${p._age !== "adult" ? " · Anak" : ""}</div>
              <h3 class="card-title">${esc(p.name)}</h3>
              <div class="card-seller">
                <span class="store-dot" style="background:${color}"></span>
                <span class="seller-name">${esc(p.seller)}</span>
                <span class="ori-check" title="Penjual resmi terverifikasi">${CHECK_SVG}</span>
              </div>
              <div class="compare-hint ${ms ? "multi" : ""}" style="margin-top:4px">${compareText}</div>
            </div>
            <div class="card-actions">
              <div class="card-price-row">
                <span class="price-now">${rp(p.price)}</span>
                ${oldPrice}
              </div>
              <a class="visit-link" href="${esc(p.url)}" target="_blank" rel="noopener" data-stop="1">Ke Toko ${EXT_SVG}</a>
            </div>
          </div>
        </article>`;
    }

    return `
      <article class="card" tabindex="0" data-id="${p._id}">
        <div class="card-media">
          ${dealBadge}
          ${imgBlock}
          <span class="cat-pill">${esc(p.category)}${p._age !== "adult" ? " · Anak" : ""}</span>
        </div>
        <div class="card-body">
          <div class="card-brand">${esc(p.brand)}</div>
          <h3 class="card-title">${esc(p.name)}</h3>
          <div class="card-price-row">
            <span class="price-now">${rp(p.price)}</span>
            ${oldPrice}
          </div>
          <div class="card-seller">
            <span class="store-dot" style="background:${color}"></span>
            <span class="seller-name">${esc(p.seller)}</span>
            <span class="ori-check" title="Penjual resmi terverifikasi">${CHECK_SVG}</span>
          </div>
          <div class="card-actions">
            <span class="compare-hint ${ms ? "multi" : ""}">${compareText}</span>
            <a class="visit-link" href="${esc(p.url)}" target="_blank" rel="noopener" data-stop="1">Toko ${EXT_SVG}</a>
          </div>
        </div>
      </article>`;
  }

  function render() {
    syncUIControls();
    const qTerms = state.q.toLowerCase().split(/\s+/).filter(Boolean);

    currentFiltered = all.filter(p => {
      if (qTerms.length && !qTerms.every(t => p._blob.includes(t))) return false;
      if (state.cat && p.category !== state.cat) return false;
      if (state.sellers.size && !state.sellers.has(p.seller)) return false;
      if (state.brands.size && !state.brands.has(p.brand)) return false;
      if (state.promo === "0" && p.discount !== 0) return false;
      if (state.promo && state.promo !== "0" && p.discount < Number(state.promo)) return false;
      if (p.price < state.min || p.price > state.max) return false;
      return true;
    });

    if (state.sort === "asc") {
      currentFiltered.sort((a, b) => a.price - b.price);
    } else if (state.sort === "desc") {
      currentFiltered.sort((a, b) => b.price - a.price);
    } else if (state.sort === "disc") {
      currentFiltered.sort((a, b) => b.discount - a.discount || a.price - b.price);
    } else if (qTerms.length) {
      currentFiltered.sort((a, b) => scoreRelevance(b, qTerms) - scoreRelevance(a, qTerms) || a.price - b.price);
    } else {
      const buckets = new Map();
      for (const p of currentFiltered) {
        if (!buckets.has(p.seller)) buckets.set(p.seller, []);
        buckets.get(p.seller).push(p);
      }
      const mixed = [];
      const lists = [...buckets.values()];
      let idx = 0;
      while (mixed.length < currentFiltered.length) {
        for (const arr of lists) {
          if (idx < arr.length) mixed.push(arr[idx]);
        }
        idx++;
      }
      currentFiltered = mixed;
    }

    const activeStores = new Set(currentFiltered.map(p => p.seller)).size;
    $("count").innerHTML = `Menampilkan <strong>${currentFiltered.length.toLocaleString("id-ID")}</strong> produk ori dari <strong>${activeStores}</strong> toko resmi`;

    const slice = currentFiltered.slice(0, state.limit);
    const grid = $("grid");
    grid.classList.toggle("list-view", state.view === "list");

    if (!slice.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Tidak ada produk yang cocok</h3>
          <p>Coba kurangi filter harga/toko atau gunakan kata kunci yang lebih umum.</p>
        </div>`;
    } else {
      grid.innerHTML = slice.map(cardHTML).join("");
      grid.querySelectorAll("img").forEach(img => {
        img.addEventListener("error", () => {
          img.replaceWith(Object.assign(document.createElement("div"), { innerHTML: FALLBACK_SVG }).firstChild);
        }, { once: true });
      });
    }

    const remaining = currentFiltered.length - slice.length;
    $("loadMoreWrap").hidden = remaining <= 0;
    if (remaining > 0) {
      $("loadMoreBtn").textContent = `Tampilkan lebih banyak (${remaining.toLocaleString("id-ID")} produk lagi)`;
    }
  }

  // Algoritma 2-Tingkat:
  // 1) exactModels: kode seri sama ATAU model kanonik sama ATAU kecocokan token model IDF sangat tinggi (>= 0.68) pada brand + kategori + kelompok usia + subtipe yang sama.
  // 2) alternatives: produk sejenis dari brand, kategori, usia, subtipe, dan rentang harga yang sebanding.
  function findComparisons(target) {
    const exactModels = [];
    const alternatives = [];

    const tSig = target._sig;
    const tSet = new Set(tSig);
    const tWeightTotal = tSig.reduce((acc, w) => acc + idf(w), 0) || 1;

    for (const p of all) {
      if (p._id === target._id) continue;
      // Wajib kategori sama & kelompok usia sama (dewasa tidak boleh dicampur sepatu bayi/anak)
      if (p.category !== target.category) continue;
      if (p._age !== target._age) continue;

      // 1a. Kode SKU pabrikan sama persis (lintas merek penulisan pun pasti barang sama)
      if (target._skuFull && p._skuFull && target._skuFull === p._skuFull) {
        exactModels.push({ p, badge: "Seri & Warna Sama", priority: 100 + (p.seller !== target.seller ? 10 : 0) });
        continue;
      }

      // Selanjutnya wajib merek sama dan subtipe sama (hoodie != kaos, celana pendek != celana panjang, sandal != sneaker)
      if (p.brand !== target.brand) continue;
      if (p._sub !== target._sub) continue;

      // 1b. Kode SKU dasar sama (model sama beda warna, mis. Puma 398846-01 vs 398846-02, Nike CW2288-111 vs CW2288-001)
      if (target._skuBase && p._skuBase && target._skuBase.length >= 5 && target._skuBase === p._skuBase) {
        exactModels.push({ p, badge: "Model Sama", priority: 90 + (p.seller !== target.seller ? 8 : 0) });
        continue;
      }

      // 1c. Kedua produk punya model kanonik: hanya cocok jika model kanoniknya SAMA PERSIS
      if (target._canon && p._canon) {
        if (target._canon === p._canon) {
          exactModels.push({ p, badge: "Model Sama", priority: 85 + (p.seller !== target.seller ? 8 : 0) });
        } else {
          // Beda model kanonik di brand sama -> bisa masuk alternatif jika harga sebanding
          const ratio = p.price / target.price;
          if (ratio >= 0.55 && ratio <= 1.85) {
            alternatives.push({ p, score: 1 + (p.seller !== target.seller ? 0.5 : 0) });
          }
        }
        continue;
      }

      // Jika hanya salah satu punya model kanonik terkenal, jangan anggap model sama
      if (target._canon || p._canon) {
        const ratio = p.price / target.price;
        if (ratio >= 0.6 && ratio <= 1.7) {
          alternatives.push({ p, score: 0.8 + (p.seller !== target.seller ? 0.4 : 0) });
        }
        continue;
      }

      // 1d. Pencocokan token model berbobot IDF (untuk pakaian, celana, atau sepatu seri lainnya)
      let sharedWeight = 0;
      let sharedCount = 0;
      for (const w of p._sig) {
        if (tSet.has(w)) {
          sharedWeight += idf(w);
          sharedCount++;
        }
      }
      const pWeightTotal = p._sig.reduce((acc, w) => acc + idf(w), 0) || 1;
      const diceIdf = (2 * sharedWeight) / (tWeightTotal + pWeightTotal);

      if (sharedCount >= 2 && diceIdf >= 0.66) {
        exactModels.push({ p, badge: "Model Sama", priority: Math.round(diceIdf * 70) + (p.seller !== target.seller ? 8 : 0) });
      } else if (sharedCount >= 1 && diceIdf >= 0.34) {
        const ratio = p.price / target.price;
        if (ratio >= 0.5 && ratio <= 2.0) {
          alternatives.push({ p, score: diceIdf * 10 + (p.seller !== target.seller ? 1.2 : 0) });
        }
      }
    }

    // Utamakan penawaran termurah dari TIAP toko berbeda lebih dulu (agar perbandingan lintas toko langsung terlihat), baru varian warna tambahan
    exactModels.sort((a, b) => a.p.price - b.p.price || b.priority - a.priority);
    const firstPerStore = [];
    const extraColorways = [];
    const seenStore = new Set();
    const perStoreCount = new Map();
    for (const item of exactModels) {
      const s = item.p.seller;
      const sc = perStoreCount.get(s) || 0;
      if (sc >= 3) continue;
      perStoreCount.set(s, sc + 1);
      if (!seenStore.has(s) && s !== target.seller) {
        seenStore.add(s);
        firstPerStore.push(item);
      } else {
        extraColorways.push(item);
      }
    }
    firstPerStore.sort((a, b) => a.p.price - b.p.price);
    extraColorways.sort((a, b) => a.p.price - b.p.price);
    const pickedExact = [...firstPerStore, ...extraColorways].slice(0, 10);

    alternatives.sort((a, b) => b.score - a.score || a.p.price - b.p.price);
    const pickedAlt = alternatives.slice(0, 6).map(x => x.p).sort((a, b) => a.price - b.price);

    return { exactModels: pickedExact, alternatives: pickedAlt };
  }

  function renderCompareRow(p, badgeText) {
    const dot = STORE_COLORS[p.seller] || "#1a73e8";
    return `
      <a class="compare-item" href="${esc(p.url)}" target="_blank" rel="noopener">
        ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
        <div class="compare-info">
          <div class="compare-name">${esc(p.name)}</div>
          <div class="compare-store">
            <span class="store-dot" style="background:${dot};display:inline-block;vertical-align:middle;margin-right:4px"></span>
            <strong>${esc(p.seller)}</strong>
            ${badgeText ? ` &middot; <span class="match-tag">${esc(badgeText)}</span>` : ""}
            ${p.discount > 0 ? ` &middot; -${p.discount}%` : ""}
          </div>
        </div>
        <div class="compare-price">${rp(p.price)}</div>
      </a>`;
  }

  function openDrawer(id) {
    const p = all[id];
    if (!p) return;
    const { exactModels, alternatives } = findComparisons(p);
    const savedRp = p.retail - p.price;

    $("drawerBody").innerHTML = `
      <div class="drawer-hero-img">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" referrerpolicy="no-referrer">` : FALLBACK_SVG}
      </div>
      <div class="drawer-badges">
        <span class="pill-neutral">${esc(p.brand)}</span>
        <span class="pill-neutral">${esc(p.category)}${p._age !== "adult" ? " · Anak" : ""}</span>
        ${p._skuFull ? `<span class="pill-neutral">SKU: ${esc(p._skuFull.toUpperCase())}</span>` : ""}
        ${p.discount > 0 ? `<span class="deal-badge" style="position:static">Diskon ${p.discount}%</span>` : ""}
      </div>
      <h3 class="drawer-title" id="drawerTitle">${esc(p.name)}</h3>
      <div class="drawer-price-box">
        <div class="drawer-price-main">${rp(p.price)}</div>
        ${savedRp > 0 ? `<div class="drawer-saving">Harga retail ${rp(p.retail)} &middot; Hemat ${rp(savedRp)} (${p.discount}%)</div>` : ""}
        <div class="drawer-seller-line">${CHECK_SVG} Dijual resmi oleh ${esc(p.seller)}</div>
      </div>
      <a class="drawer-cta" href="${esc(p.url)}" target="_blank" rel="noopener">
        Buka Produk di ${esc(p.seller)} ${EXT_SVG}
      </a>

      <div class="compare-section">
        <h4>Perbandingan Harga Model Sama (${exactModels.length} penawaran, termurah dulu)</h4>
        ${exactModels.length
          ? `<div class="compare-list">${exactModels.map(x => renderCompareRow(x.p, x.badge)).join("")}</div>`
          : `<p class="compare-empty">Model spesifik ini saat ini hanya ditemukan di ${esc(p.seller)}.</p>`}
      </div>

      ${alternatives.length ? `
      <div class="compare-section" style="margin-top:18px">
        <h4>Alternatif Sejenis dari ${esc(p.brand)}</h4>
        <div class="compare-list">${alternatives.map(a => renderCompareRow(a, "")).join("")}</div>
      </div>` : ""}
    `;
    const drawer = $("detailDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    const drawer = $("detailDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  let searchTimer;
  $("q").addEventListener("input", e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = e.target.value.trim();
      state.limit = PAGE_SIZE;
      render();
    }, 120);
  });

  $("clearQ").addEventListener("click", () => {
    $("q").value = "";
    state.q = "";
    state.limit = PAGE_SIZE;
    $("q").focus();
    render();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      $("q").focus();
    } else if (e.key === "Escape") {
      closeDrawer();
      toggleSidebar(false);
    }
  });

  document.querySelectorAll(".cat-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      state.cat = btn.dataset.cat;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  document.querySelectorAll(".chip[data-qpromo]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.promo = state.promo === btn.dataset.qpromo ? "" : btn.dataset.qpromo;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  document.querySelectorAll(".chip[data-qmax]").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetMax = Number(btn.dataset.qmax);
      if (state.min === 0 && state.max === targetMax) {
        state.max = Infinity;
        $("max").value = "";
      } else {
        state.min = 0;
        state.max = targetMax;
        $("min").value = "";
        $("max").value = targetMax;
      }
      state.limit = PAGE_SIZE;
      render();
    });
  });

  document.querySelectorAll(".chip[data-qrange]").forEach(btn => {
    btn.addEventListener("click", () => {
      const [lo, hi] = btn.dataset.qrange.split("-").map(Number);
      if (state.min === lo && state.max === hi) {
        state.min = 0; state.max = Infinity;
        $("min").value = ""; $("max").value = "";
      } else {
        state.min = lo; state.max = hi;
        $("min").value = lo; $("max").value = hi;
      }
      state.limit = PAGE_SIZE;
      render();
    });
  });

  document.querySelectorAll("input[name='promoRadio']").forEach(r => {
    r.addEventListener("change", () => {
      state.promo = r.value;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  document.querySelectorAll(".preset-link").forEach(btn => {
    btn.addEventListener("click", () => {
      $("min").value = btn.dataset.min;
      $("max").value = btn.dataset.max;
      state.min = Number(btn.dataset.min) || 0;
      state.max = btn.dataset.max ? Number(btn.dataset.max) : Infinity;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  ["min", "max"].forEach(id => {
    $(id).addEventListener("input", () => {
      state.min = Number($("min").value) || 0;
      state.max = $("max").value ? Number($("max").value) : Infinity;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  $("sellerList").addEventListener("change", e => {
    const s = e.target.dataset.seller;
    if (!s) return;
    e.target.checked ? state.sellers.add(s) : state.sellers.delete(s);
    state.limit = PAGE_SIZE;
    render();
  });

  $("brandList").addEventListener("change", e => {
    const b = e.target.dataset.brand;
    if (!b) return;
    e.target.checked ? state.brands.add(b) : state.brands.delete(b);
    state.limit = PAGE_SIZE;
    render();
  });

  $("brandSearch").addEventListener("input", e => {
    state.brandQuery = e.target.value.trim();
    renderCheckboxes();
  });

  $("sort").addEventListener("change", e => {
    state.sort = e.target.value;
    state.limit = PAGE_SIZE;
    render();
  });

  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      document.querySelectorAll(".view-btn").forEach(b => b.classList.toggle("active", b === btn));
      render();
    });
  });

  document.querySelectorAll(".pop-tag").forEach(btn => {
    btn.addEventListener("click", () => {
      $("q").value = btn.dataset.pop;
      state.q = btn.dataset.pop;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  $("loadMoreBtn").addEventListener("click", () => {
    state.limit += PAGE_SIZE;
    render();
  });

  function resetAll() {
    state.q = ""; $("q").value = "";
    state.cat = "";
    state.promo = "";
    state.min = 0; state.max = Infinity; $("min").value = ""; $("max").value = "";
    state.sellers.clear();
    state.brands.clear();
    state.brandQuery = ""; $("brandSearch").value = "";
    state.limit = PAGE_SIZE;
    renderCheckboxes();
    render();
  }

  $("resetAllBtn").addEventListener("click", resetAll);
  $("resetLogo").addEventListener("click", e => { e.preventDefault(); resetAll(); });

  $("grid").addEventListener("click", e => {
    if (e.target.closest("[data-stop]")) return;
    const card = e.target.closest(".card[data-id]");
    if (card) openDrawer(Number(card.dataset.id));
  });
  $("grid").addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches(".card[data-id]")) {
      openDrawer(Number(e.target.dataset.id));
    }
  });

  $("closeDrawerBtn").addEventListener("click", closeDrawer);
  $("drawerBackdrop").addEventListener("click", closeDrawer);

  function toggleSidebar(open) {
    $("sidebar").classList.toggle("open", open);
    $("sidebarBackdrop").hidden = !open;
  }
  $("openSidebarBtn").addEventListener("click", () => toggleSidebar(true));
  $("closeSidebarBtn").addEventListener("click", () => toggleSidebar(false));
  $("sidebarBackdrop").addEventListener("click", () => toggleSidebar(false));

  renderCheckboxes();
  render();
})();
