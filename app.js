(() => {
  const STORE_COLORS = {
    "Department": "#0284c7",
    "Sports Station": "#e65100",
    "Kick Avenue": "#1d4ed8",
    "ZALORA": "#0f766e",
    "Zalora": "#0f766e",
    "Foot Locker": "#111827",
    "807 Garage": "#7c3aed",
    "Senikersku": "#dc2626"
  };

  const COLOR_DEFS = [
    { id: "Hitam", hex: "#1f2937", rx: /\b(black|hitam|noir|blk|obsidian|anthracite|onyx|charcoal)\b/ },
    { id: "Putih", hex: "#f9fafb", rx: /\b(white|putih|sail|ivory|chalk|egret|wht)\b/ },
    { id: "Abu-abu", hex: "#9ca3af", rx: /\b(grey|gray|abu|silver|ash|fog|slate|wolf|smoke|metallic|heather)\b/ },
    { id: "Biru", hex: "#2563eb", rx: /\b(blue|biru|navy|indigo|cobalt|royal|sky|cyan|teal|denim|aqua)\b/ },
    { id: "Cokelat / Krem", hex: "#c29b6c", rx: /\b(brown|coklat|beige|cream|krem|tan|sand|camel|mocha|chocolate|taupe|bone|oatmeal|gum)\b/ },
    { id: "Pink / Ungu", hex: "#ec4899", rx: /\b(pink|rose|magenta|coral|mauve|peach|purple|violet|lilac|lavender|plum|ungu)\b/ },
    { id: "Hijau", hex: "#16a34a", rx: /\b(green|hijau|olive|mint|sage|lime|forest|emerald|khaki|army)\b/ },
    { id: "Merah", hex: "#dc2626", rx: /\b(red|merah|crimson|maroon|burgundy|scarlet|wine|cherry)\b/ },
    { id: "Kuning / Oranye", hex: "#f59e0b", rx: /\b(yellow|kuning|gold|amber|mustard|orange|jingga|rust)\b/ }
  ];

  const GENDER_ORDER = ["Pria", "Wanita", "Unisex", "Anak / Youth", "Balita / Preschool"];

  const SUBCAT_BY_CAT = {
    Sepatu: [
      "Sneakers & Lifestyle",
      "Running / Lari",
      "Bola & Futsal",
      "Sandal & Slide",
      "Tenis & Court",
      "Basket"
    ],
    Baju: [
      "Kaos / T-Shirt",
      "Polo & Kemeja",
      "Hoodie & Sweater",
      "Jaket & Outerwear",
      "Jersey",
      "Singlet & Sleeveless"
    ],
    Celana: [
      "Celana Pendek (Shorts)",
      "Celana Panjang",
      "Jogger & Trackpants",
      "Jeans, Chino & Cargo",
      "Legging & Tights"
    ]
  };

  const FALLBACK_SVG = `<svg class="img-fallback" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"/></svg>`;
  const EXT_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`;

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

  function detectAgeAndGender(name, url) {
    const s = `${name} ${url}`.toLowerCase();
    if (/(toddler|infant|babies|\bbaby\b|play[\s-]*school|pre[\s-]*school|preschool|preboys?|pregirls?|younger[\s-]*kids?|bungee[\s-]*lace|\btd\b|\bps\b|\bfx\s+samba\b)/.test(s)) {
      return { age: "toddler", gender: "Balita / Preschool" };
    }
    if (/(\bkids?\b|\banak\b|grade[\s-]*school|grade\s*boys?|grade\s*girls?|older[\s-]*kids?|\bjunior\b|\byouth\b|\bboys?\b|\bgirls?\b)/.test(s) && !/\bwomen/.test(s)) {
      return { age: "kids", gender: "Anak / Youth" };
    }
    if (/\b(women|womens|woman|wanita|cewek|ladies|wmns|ballerina|ballet|mary\s*jane|skirt|dress|bra)\b/.test(s) && !/\bunisex\b/.test(s)) {
      return { age: "adult", gender: "Wanita" };
    }
    if (/\b(men|mens|man|pria|cowok)\b/.test(s) && !/\bunisex\b/.test(s)) {
      return { age: "adult", gender: "Pria" };
    }
    return { age: "adult", gender: "Unisex" };
  }

  function detectSubLabel(name, url, cat) {
    const n = `${name} ${url}`.toLowerCase();
    if (cat === "Sepatu") {
      if (/\b(sandals?|slides?|flip[\s-]*flops?|clogs?|slippers?|mules?)\b/.test(n)) return { key: "sandal", label: "Sandal & Slide" };
      if (/\b(futsal|football|soccer|\bfg\b|\btf\b|cleats?|predator|tiempo|mercurial|copa|f50|ultra\s*play)\b/.test(n)) return { key: "football", label: "Bola & Futsal" };
      if (/\b(basketball|hoops|lebron|giannis|kd\s*\d|curry|ja\s*\d|tatum|luka|harden|dame|ae\s*1|book\s*1)\b/.test(n)) return { key: "basketball", label: "Basket" };
      if (/\b(running|runner|\brun\b|pegasus|vomero|ultraboost|adizero|novablast|kayano|nimbus|clifton|bondi|speedgoat|cloudmonster|cloudsurfer|cloudrunner|deviate\s*nitro|velocity\s*nitro|endorphin)\b/.test(n)) return { key: "running", label: "Running / Lari" };
      if (/\b(tennis|badminton|court|padel|exceed|barricade|gel-resolution|gel-dedicate)\b/.test(n)) return { key: "court", label: "Tenis & Court" };
      return { key: "sneaker", label: "Sneakers & Lifestyle" };
    }
    if (cat === "Baju") {
      if (/\b(hoodies?|pullovers?|sweatshirts?|crewnecks?|fleeces?|sweaters?|cardigans?)\b/.test(n)) return { key: "hoodie", label: "Hoodie & Sweater" };
      if (/\b(jackets?|jaket|windbreakers?|anoraks?|parkas?|coats?|vests?|rompi|track\s*tops?)\b/.test(n)) return { key: "jacket", label: "Jaket & Outerwear" };
      if (/\b(jerseys?)\b/.test(n)) return { key: "jersey", label: "Jersey" };
      if (/\b(polos?|kemeja|button|flannels?|collar)\b/.test(n)) return { key: "shirt", label: "Polo & Kemeja" };
      if (/\b(tanks?|singlets?|sleeveless|bra)\b/.test(n)) return { key: "tank", label: "Singlet & Sleeveless" };
      return { key: "tee", label: "Kaos / T-Shirt" };
    }
    if (cat === "Celana") {
      if (/\b(shorts?|celana\s*pendek|boardshorts?|trunks?)\b/.test(n)) return { key: "shorts", label: "Celana Pendek (Shorts)" };
      if (/\b(joggers?|sweatpants?|trackpants?|training\s*pants?)\b/.test(n)) return { key: "jogger", label: "Jogger & Trackpants" };
      if (/\b(leggings?|tights?)\b/.test(n)) return { key: "legging", label: "Legging & Tights" };
      if (/\b(jeans?|denims?|chinos?|cargos?)\b/.test(n)) return { key: "chino", label: "Jeans, Chino & Cargo" };
      return { key: "pants", label: "Celana Panjang" };
    }
    return { key: "other", label: "Lainnya" };
  }

  function detectColors(name, url) {
    const s = `${name} ${url}`.toLowerCase();
    const out = [];
    for (const c of COLOR_DEFS) {
      if (c.rx.test(s)) out.push(c.id);
    }
    return out;
  }

  function extractStyleCode(p) {
    const blob = `${p.sku || ""} ${p.url || ""} ${p.image || ""} ${p.name || ""}`.toLowerCase();
    const brand = (p.brand || "").toLowerCase();

    let m = blob.match(/\b([a-z]{2}\d{4})[-_](\d{3})\b/);
    if (m) return { full: `${m[1]}-${m[2]}`, base: m[1] };

    if (brand === "puma") {
      m = blob.match(/\b(\d{6})[-_](\d{2})\b/);
      if (m) return { full: `${m[1]}-${m[2]}`, base: m[1] };
    }

    if (brand === "new balance") {
      m = blob.match(/\b((?:mr|ml|ms|mt|mw|bb|gr|gs|u|m|w)(?:327|480|530|550|574|580|610|740|860|880|990|991|992|993|1080|1906|2002|9060)[a-z0-9]{2,4})\b/);
      if (m) return { full: m[1], base: m[1].slice(0, -2) };
    }

    if (brand === "converse") {
      m = blob.match(/\b((?:con)?a\d{5}c|1\d{5}c)\b/);
      if (m) {
        const clean = m[1].replace(/^con/, "");
        return { full: clean, base: clean };
      }
    }

    if (brand === "asics") {
      m = blob.match(/\b(1\d{3}[a-z]\d{3})[-_]?(\d{3})?\b/);
      if (m) return { full: m[2] ? `${m[1]}-${m[2]}` : m[1], base: m[1] };
    }

    if (brand === "adidas") {
      const candidates = blob.match(/\b([a-z]{2}\d{4})\b/g) || [];
      for (const c of candidates) {
        if (!/^(sp\d{4}|sk\d{4}|nb\d{4}|mr\d{4}|ml\d{4}|uk\d{4}|us\d{4}|eu\d{4}|rp\d{4})/.test(c)) {
          return { full: c, base: c };
        }
      }
    }
    return { full: "", base: "" };
  }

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
      if (/\bdeviate\s*nitro\s*(elite\s*\d+|\d+)\b/.test(n)) {
        return "deviate-nitro-" + n.match(/\bdeviate\s*nitro\s*(elite\s*\d+|\d+)\b/)[1].replace(/\s+/g, "-");
      }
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
      const nb = n.match(/\bnovablast\s*(\d+)\b/);
      if (nb) return `novablast-${nb[1]}`;
      const sb = n.match(/\bsuperblast\s*(\d+)?\b/);
      if (sb) return `superblast-${sb[1] || "1"}`;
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
      if (!w || brandParts.has(w) || STOP_WORDS.has(w)) continue;
      if (w === "cloud" && brand !== "On") continue;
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
    const saving = Math.max(0, retail - p.price);
    const ag = detectAgeAndGender(name, p.url || "");
    const subInfo = detectSubLabel(name, p.url || "", p.category);
    const colors = detectColors(name, p.url || "");
    const style = extractStyleCode(p);
    const canonModel = extractCanonicalModel({ name, brand });
    const modelGroup = canonModel ? `${brand}|${p.category}|${ag.age}|${canonModel}` : "";
    const sigTokens = extractSigTokens(name, brand);
    const searchBlob = `${name} ${brand} ${p.category || ""} ${subInfo.label} ${p.seller || ""} ${p.sku || ""} ${style.full}`.toLowerCase();

    return {
      ...p,
      _id: idx,
      brand,
      name,
      retail,
      discount,
      _saving: saving,
      _blob: searchBlob,
      _age: ag.age,
      _gender: ag.gender,
      _sub: subInfo.key,
      _subLabel: subInfo.label,
      _colors: colors,
      _skuFull: style.full,
      _skuBase: style.base,
      _canon: canonModel,
      _mgroup: modelGroup,
      _sig: sigTokens,
      _storeCount: 1
    };
  });

  const docFreq = new Map();
  for (const p of all) {
    for (const t of p._sig) docFreq.set(t, (docFreq.get(t) || 0) + 1);
  }
  const N_DOCS = Math.max(1, all.length);
  const idf = t => Math.log(1 + N_DOCS / (docFreq.get(t) || 1));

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
    let best = null;
    if (p._skuFull) {
      const gs = groupStats.get("S:" + p._skuFull);
      if (gs && gs.stores.size >= 2) best = { stores: gs.stores.size, minPrice: gs.minPrice, exact: true };
    }
    if (p._mgroup) {
      const gm = groupStats.get("M:" + p._mgroup);
      if (gm && gm.stores.size >= 2 && (!best || gm.stores.size > best.stores)) {
        best = { stores: gm.stores.size, minPrice: gm.minPrice, exact: false };
      }
    }
    return best;
  }

  for (const p of all) {
    const ms = getMultiStoreInfo(p);
    p._ms = ms;
    p._storeCount = ms ? ms.stores : 1;
  }

  const $ = id => document.getElementById(id);
  const rp = n => "Rp " + Number(n).toLocaleString("id-ID");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function optimizeImg(rawUrl, width = 340) {
    if (!rawUrl || !rawUrl.startsWith("http")) return "";
    if (rawUrl.includes("aliyuncs.com/") || rawUrl.includes("static.id.gtech.asia/")) {
      if (!rawUrl.includes("x-oss-process=")) {
        const sep = rawUrl.includes("?") ? "&" : "?";
        return `${rawUrl}${sep}x-oss-process=image/resize,w_${width}/format,webp,q_80`;
      }
      return rawUrl;
    }
    if (rawUrl.includes("image.807garage.com/")) {
      return `https://wsrv.nl/?url=${encodeURIComponent(rawUrl)}&w=${width}&output=webp&q=80`;
    }
    if (rawUrl.includes("cdn.shopify.com/")) {
      if (rawUrl.includes("width=")) return rawUrl.replace(/width=\d+/, `width=${width}`);
      const sep = rawUrl.includes("?") ? "&" : "?";
      return `${rawUrl}${sep}width=${width}`;
    }
    if (rawUrl.includes("senikersku.com/wp-content/uploads/") && width <= 360) {
      return rawUrl.replace(/-600x600\.(png|jpe?g|webp)$/i, "-300x300.$1");
    }
    return rawUrl;
  }

  function wsrvFallback(rawUrl, width = 340) {
    return `https://wsrv.nl/?url=${encodeURIComponent(rawUrl)}&w=${width}&output=webp&q=78`;
  }

  function bindImages(container) {
    container.querySelectorAll("img[data-orig]").forEach(img => {
      if (img.dataset.bound) return;
      img.dataset.bound = "1";
      const media = img.closest(".card-media");

      const markLoaded = () => {
        if (img._watchdog) { clearTimeout(img._watchdog); img._watchdog = null; }
        if (media) media.classList.remove("is-loading");
      };

      const tryFallback = () => {
        if (img._watchdog) { clearTimeout(img._watchdog); img._watchdog = null; }
        const orig = img.dataset.orig || "";
        const step = Number(img.dataset.step || "0");
        if (step === 0 && orig) {
          img.dataset.step = "1";
          const proxy = wsrvFallback(orig, 340);
          if (img.src !== proxy) {
            img.src = proxy;
            return;
          }
        }
        if (step <= 1 && orig && img.src !== orig) {
          img.dataset.step = "2";
          img.src = orig;
          return;
        }
        if (media) media.classList.remove("is-loading");
        const holder = document.createElement("div");
        holder.innerHTML = FALLBACK_SVG;
        img.replaceWith(holder.firstElementChild);
      };

      img.addEventListener("load", markLoaded);
      img.addEventListener("error", tryFallback);

      if (img.complete) {
        if (img.naturalWidth > 0) markLoaded();
        else tryFallback();
      } else {
        // Jika koneksi CDN menggantung > 9 detik tanpa selesai, alihkan otomatis ke proxy CDN
        img._watchdog = setTimeout(() => {
          if (!img.complete || img.naturalWidth === 0) tryFallback();
        }, 9000);
      }
    });
  }

  const PAGE_SIZE = 48;
  const state = {
    q: "",
    cat: "",
    subCats: new Set(),
    promo: "",
    min: 0,
    max: Infinity,
    sellers: new Set(),
    multiStoreOnly: false,
    adultOnly: false,
    genders: new Set(),
    brands: new Set(),
    brandQuery: "",
    showAllSubs: false,
    showAllBrands: false,
    colors: new Set(),
    sort: "rel",
    view: "grid",
    limit: PAGE_SIZE,
    sidebarCollapsed: false
  };

  let currentFiltered = [];

  const sellerTotal = new Set(all.map(p => p.seller)).size;
  $("updated").textContent = window.UPDATED
    ? `${all.length.toLocaleString("id-ID")} produk · ${sellerTotal} toko resmi · ${window.UPDATED}`
    : `${all.length.toLocaleString("id-ID")} produk · ${sellerTotal} toko resmi`;

  // Urutan dasar toko & merek
  const baseSellerOrder = [...new Set(all.map(p => p.seller))];
  const baseBrandTotals = new Map();
  for (const p of all) baseBrandTotals.set(p.brand, (baseBrandTotals.get(p.brand) || 0) + 1);
  baseSellerOrder.sort((a, b) => {
    let ca = 0, cb = 0;
    for (const p of all) { if (p.seller === a) ca++; else if (p.seller === b) cb++; }
    return cb - ca;
  });
  const baseBrandsSorted = [...baseBrandTotals.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]);

  // Uji apakah item cocok dengan seluruh filter KECUALI satu faset `skipFacet` (untuk hitungan angka real-time yang akurat)
  function matchesFilters(p, qTerms, skipFacet) {
    if (qTerms.length && !qTerms.every(t => p._blob.includes(t))) return false;
    if (skipFacet !== "cat" && state.cat && p.category !== state.cat) return false;
    if (skipFacet !== "sub" && state.subCats.size && !state.subCats.has(p._subLabel)) return false;
    if (skipFacet !== "seller" && state.sellers.size && !state.sellers.has(p.seller)) return false;
    if (skipFacet !== "multi" && state.multiStoreOnly && p._storeCount < 2) return false;
    if (skipFacet !== "adult" && state.adultOnly && p._age !== "adult") return false;
    if (skipFacet !== "gender" && state.genders.size && !state.genders.has(p._gender)) return false;
    if (skipFacet !== "brand" && state.brands.size && !state.brands.has(p.brand)) return false;
    if (skipFacet !== "color" && state.colors.size && !p._colors.some(c => state.colors.has(c))) return false;
    if (skipFacet !== "promo") {
      if (state.promo === "0" && p.discount !== 0) return false;
      if (state.promo && state.promo !== "0" && p.discount < Number(state.promo)) return false;
    }
    if (skipFacet !== "price" && (p.price < state.min || p.price > state.max)) return false;
    return true;
  }

  function renderFacets(qTerms) {
    // 1. Category tab counts
    const catCounts = { "": 0, Sepatu: 0, Baju: 0, Celana: 0 };
    for (const p of all) {
      if (matchesFilters(p, qTerms, "cat")) {
        catCounts[""]++;
        if (catCounts[p.category] != null) catCounts[p.category]++;
      }
    }
    document.querySelectorAll(".cat-tab").forEach(btn => {
      const c = btn.dataset.cat;
      const label = c || "Semua";
      btn.innerHTML = `${esc(label)} <span class="tab-cnt">${(catCounts[c] || 0).toLocaleString("id-ID")}</span>`;
      btn.classList.toggle("active", c === state.cat);
    });

    // 2. Sub-categories (kontekstual dengan kategori yang aktif)
    const subCounts = new Map();
    for (const p of all) {
      if (matchesFilters(p, qTerms, "sub")) {
        subCounts.set(p._subLabel, (subCounts.get(p._subLabel) || 0) + 1);
      }
    }
    const allowedSubs = state.cat
      ? (SUBCAT_BY_CAT[state.cat] || [])
      : [...SUBCAT_BY_CAT.Sepatu, ...SUBCAT_BY_CAT.Baju, ...SUBCAT_BY_CAT.Celana].sort((a, b) => {
          const ca = state.subCats.has(a) ? 1 : 0;
          const cb = state.subCats.has(b) ? 1 : 0;
          if (ca !== cb) return cb - ca;
          return (subCounts.get(b) || 0) - (subCounts.get(a) || 0);
        });

    const SUB_TOP = 6;
    const shownSubs = (state.cat || state.showAllSubs) ? allowedSubs : allowedSubs.slice(0, SUB_TOP);
    $("subCatList").innerHTML = shownSubs.map(sub => {
      const cnt = subCounts.get(sub) || 0;
      const checked = state.subCats.has(sub);
      return `
        <label class="check-row ${checked ? "checked" : ""} ${cnt === 0 && !checked ? "zero" : ""}">
          <input type="checkbox" data-sub="${esc(sub)}" ${checked ? "checked" : ""}>
          <span class="item-label">${esc(sub)}</span>
          <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
        </label>`;
    }).join("");

    const toggleSubsBtn = $("toggleSubsBtn");
    if (!state.cat && allowedSubs.length > SUB_TOP) {
      toggleSubsBtn.hidden = false;
      toggleSubsBtn.textContent = state.showAllSubs
        ? "Ringkas jenis barang"
        : `+ Lihat semua ${allowedSubs.length} jenis barang`;
    } else {
      toggleSubsBtn.hidden = true;
    }

    // 3. Sellers
    const sellerCounts = new Map();
    for (const p of all) {
      if (matchesFilters(p, qTerms, "seller")) {
        sellerCounts.set(p.seller, (sellerCounts.get(p.seller) || 0) + 1);
      }
    }
    $("sellerList").innerHTML = baseSellerOrder.map(seller => {
      const cnt = sellerCounts.get(seller) || 0;
      const checked = state.sellers.has(seller);
      return `
        <label class="check-row ${checked ? "checked" : ""} ${cnt === 0 && !checked ? "zero" : ""}">
          <input type="checkbox" data-seller="${esc(seller)}" ${checked ? "checked" : ""}>
          <span class="store-dot" style="background:${STORE_COLORS[seller] || "#1a73e8"}"></span>
          <span class="item-label">${esc(seller)}</span>
          <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
        </label>`;
    }).join("");

    // 4. Gender & Usia
    const genderCounts = new Map();
    for (const p of all) {
      if (matchesFilters(p, qTerms, "gender")) {
        genderCounts.set(p._gender, (genderCounts.get(p._gender) || 0) + 1);
      }
    }
    $("genderList").innerHTML = GENDER_ORDER.map(g => {
      const cnt = genderCounts.get(g) || 0;
      const checked = state.genders.has(g);
      return `
        <label class="check-row ${checked ? "checked" : ""} ${cnt === 0 && !checked ? "zero" : ""}">
          <input type="checkbox" data-gender="${esc(g)}" ${checked ? "checked" : ""}>
          <span class="item-label">${esc(g)}</span>
          <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
        </label>`;
    }).join("");

    // 5. Brands (yang dicentang di atas, lalu berdasarkan jumlah produk saat ini, tampil rapi Top 8 kecuali diperluas/dicari)
    const brandCounts = new Map();
    for (const p of all) {
      if (matchesFilters(p, qTerms, "brand")) {
        brandCounts.set(p.brand, (brandCounts.get(p.brand) || 0) + 1);
      }
    }
    const bq = state.brandQuery.toLowerCase();
    const filteredBrands = baseBrandsSorted
      .filter(b => (!bq || b.toLowerCase().includes(bq)) && ((brandCounts.get(b) || 0) > 0 || state.brands.has(b)))
      .sort((a, b) => {
        const ca = state.brands.has(a) ? 1 : 0;
        const cb = state.brands.has(b) ? 1 : 0;
        if (ca !== cb) return cb - ca;
        return (brandCounts.get(b) || 0) - (brandCounts.get(a) || 0) || a.localeCompare(b);
      });

    const TOP_N = 8;
    const shownBrands = (bq || state.showAllBrands) ? filteredBrands : filteredBrands.slice(0, TOP_N);
    $("brandList").innerHTML = shownBrands.length ? shownBrands.map(brand => {
      const cnt = brandCounts.get(brand) || 0;
      const checked = state.brands.has(brand);
      return `
        <label class="check-row ${checked ? "checked" : ""}">
          <input type="checkbox" data-brand="${esc(brand)}" ${checked ? "checked" : ""}>
          <span class="item-label">${esc(brand)}</span>
          <span class="item-count">${cnt.toLocaleString("id-ID")}</span>
        </label>`;
    }).join("") : `<div style="color:#5f6368;font-size:.79rem;padding:6px">Merek tidak ditemukan</div>`;

    const toggleBrandsBtn = $("toggleBrandsBtn");
    if (!bq && filteredBrands.length > TOP_N) {
      toggleBrandsBtn.hidden = false;
      toggleBrandsBtn.textContent = state.showAllBrands
        ? "Ringkas daftar merek"
        : `+ Lihat semua ${filteredBrands.length} merek`;
    } else {
      toggleBrandsBtn.hidden = true;
    }

    // 6. Visual Color Swatches
    const colorCounts = new Map();
    for (const p of all) {
      if (matchesFilters(p, qTerms, "color")) {
        for (const c of p._colors) colorCounts.set(c, (colorCounts.get(c) || 0) + 1);
      }
    }
    $("colorList").innerHTML = COLOR_DEFS.map(c => {
      const cnt = colorCounts.get(c.id) || 0;
      const active = state.colors.has(c.id);
      return `
        <button type="button" class="color-chip ${active ? "active" : ""}" data-color="${esc(c.id)}">
          <span class="c-swatch" style="background:${c.hex}"></span>
          <span class="c-name">${esc(c.id)}</span>
          <span class="c-cnt">${cnt.toLocaleString("id-ID")}</span>
        </button>`;
    }).join("");
  }

  function setBadge(id, count) {
    const el = $(id);
    if (!el) return;
    el.hidden = count <= 0;
    el.textContent = count;
  }

  function syncUIControls() {
    $("clearQ").hidden = !state.q;
    $("multiStoreCheck").checked = state.multiStoreOnly;
    $("adultOnlyCheck").checked = state.adultOnly;
    $("quickAdultBtn").classList.toggle("active", state.adultOnly);
    $("quickMultiBtn").classList.toggle("active", state.multiStoreOnly);

    document.querySelectorAll(".p-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.promo === state.promo);
    });
    document.querySelectorAll(".chip[data-qpromo]").forEach(btn => {
      btn.classList.toggle("active", state.promo === btn.dataset.qpromo);
    });
    document.querySelectorAll("#pricePresets .preset-link").forEach(btn => {
      const bMin = Number(btn.dataset.min) || 0;
      const bMax = btn.dataset.max ? Number(btn.dataset.max) : Infinity;
      btn.classList.toggle("active", state.min === bMin && state.max === bMax);
    });

    // Section badges
    const hasPrice = state.min > 0 || state.max < Infinity;
    setBadge("badgeSub", state.subCats.size);
    setBadge("badgeSeller", state.sellers.size + (state.multiStoreOnly ? 1 : 0));
    setBadge("badgePromo", state.promo !== "" ? 1 : 0);
    setBadge("badgePrice", hasPrice ? 1 : 0);
    setBadge("badgeGender", state.genders.size + (state.adultOnly ? 1 : 0));
    setBadge("badgeBrand", state.brands.size);
    setBadge("badgeColor", state.colors.size);

    // Active filter chips
    const tags = [];
    if (state.cat) tags.push({ label: `Kategori: ${state.cat}`, clear: () => { state.cat = ""; state.subCats.clear(); } });
    for (const sc of state.subCats) tags.push({ label: sc, clear: () => { state.subCats.delete(sc); } });
    if (state.adultOnly) tags.push({ label: "Dewasa Saja", clear: () => { state.adultOnly = false; } });
    for (const g of state.genders) tags.push({ label: `Usia/Gender: ${g}`, clear: () => { state.genders.delete(g); } });
    if (state.multiStoreOnly) tags.push({ label: "Ada di ≥ 2 Toko", clear: () => { state.multiStoreOnly = false; } });
    if (state.promo === "1") tags.push({ label: "Semua Promo", clear: () => { state.promo = ""; } });
    else if (state.promo === "0") tags.push({ label: "Harga Retail Normal", clear: () => { state.promo = ""; } });
    else if (state.promo) tags.push({ label: `Diskon ≥ ${state.promo}%`, clear: () => { state.promo = ""; } });
    if (hasPrice) {
      const minTxt = state.min > 0 ? rp(state.min) : "Rp 0";
      const maxTxt = state.max < Infinity ? rp(state.max) : "∞";
      tags.push({ label: `${minTxt} – ${maxTxt}`, clear: () => { state.min = 0; state.max = Infinity; $("min").value = ""; $("max").value = ""; } });
    }
    for (const s of state.sellers) tags.push({ label: `Toko: ${s}`, clear: () => { state.sellers.delete(s); } });
    for (const b of state.brands) tags.push({ label: `Merek: ${b}`, clear: () => { state.brands.delete(b); } });
    for (const c of state.colors) tags.push({ label: `Warna: ${c}`, clear: () => { state.colors.delete(c); } });

    $("resetAllBtn").hidden = tags.length === 0 && !state.q;
    $("activeFilterBar").hidden = tags.length === 0;
    $("filterBadgeCount").hidden = tags.length === 0;
    $("filterBadgeCount").textContent = tags.length;
    $("toggleSidebarBtn").classList.toggle("has-active", tags.length > 0);
    $("sidebarActiveSummary").textContent = tags.length ? `${tags.length} filter aktif` : "Semua produk";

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

  function cardHTML(p, idxInView = 99) {
    const color = STORE_COLORS[p.seller] || "#1a73e8";
    const eager = idxInView < 12;
    const loadAttr = eager ? `loading="eager" fetchpriority="high"` : `loading="lazy"`;
    const thumb = p.image ? optimizeImg(p.image, 340) : "";
    const imgBlock = thumb
      ? `<img src="${esc(thumb)}" data-orig="${esc(p.image)}" alt="${esc(p.name)}" ${loadAttr} decoding="async" referrerpolicy="no-referrer">`
      : FALLBACK_SVG;
    const mediaCls = thumb ? "card-media is-loading" : "card-media";

    const dealBadge = p.discount > 0 ? `<span class="deal-badge">-${p.discount}%</span>` : "";
    const oldPrice = p.discount > 0 ? `<span class="price-old">${rp(p.retail)}</span>` : "";
    const ms = p._ms;
    const compareText = ms
      ? `Bandingkan ${ms.stores} toko &middot; mulai ${rp(ms.minPrice)}`
      : "Cek detail &amp; perbandingan";

    if (state.view === "list") {
      return `
        <article class="card" tabindex="0" data-id="${p._id}">
          <div class="${mediaCls}">${dealBadge}${imgBlock}</div>
          <div class="card-body">
            <div class="list-main">
              <div class="card-brand">${esc(p.brand)} &middot; ${esc(p._subLabel)}${p._age !== "adult" ? " &middot; Anak" : ""}</div>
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
        <div class="${mediaCls}">
          ${dealBadge}
          ${imgBlock}
          <span class="cat-pill">${esc(p._subLabel)}${p._age !== "adult" ? " · Anak" : ""}</span>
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
    const qTerms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    renderFacets(qTerms);
    syncUIControls();

    currentFiltered = all.filter(p => matchesFilters(p, qTerms, ""));

    if (state.sort === "asc") {
      currentFiltered.sort((a, b) => a.price - b.price);
    } else if (state.sort === "desc") {
      currentFiltered.sort((a, b) => b.price - a.price);
    } else if (state.sort === "disc") {
      currentFiltered.sort((a, b) => b.discount - a.discount || a.price - b.price);
    } else if (state.sort === "save") {
      currentFiltered.sort((a, b) => b._saving - a._saving || b.discount - a.discount);
    } else if (state.sort === "stores") {
      currentFiltered.sort((a, b) => b._storeCount - a._storeCount || a.price - b.price);
    } else if (state.sort === "az") {
      currentFiltered.sort((a, b) => a.name.localeCompare(b.name));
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
    $("applyMobileBtn").textContent = `Lihat ${currentFiltered.length.toLocaleString("id-ID")} Produk`;

    const slice = currentFiltered.slice(0, state.limit);
    const grid = $("grid");
    grid.classList.toggle("list-view", state.view === "list");

    if (!slice.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Tidak ada produk yang cocok</h3>
          <p>Coba hapus beberapa filter aktif atau gunakan kata kunci pencarian yang lebih umum.</p>
        </div>`;
    } else {
      grid.innerHTML = slice.map((p, i) => cardHTML(p, i)).join("");
      bindImages(grid);
    }

    updateLoadMore(slice.length);
  }

  function updateLoadMore(shownCount) {
    const remaining = currentFiltered.length - shownCount;
    $("loadMoreWrap").hidden = remaining <= 0;
    if (remaining > 0) {
      $("loadMoreBtn").textContent = `Tampilkan lebih banyak (${remaining.toLocaleString("id-ID")} produk lagi)`;
    }
  }

  function findComparisons(target) {
    const exactModels = [];
    const alternatives = [];

    const tSig = target._sig;
    const tSet = new Set(tSig);
    const tWeightTotal = tSig.reduce((acc, w) => acc + idf(w), 0) || 1;

    for (const p of all) {
      if (p._id === target._id) continue;
      if (p.category !== target.category) continue;
      if (p._age !== target._age) continue;

      if (target._skuFull && p._skuFull && target._skuFull === p._skuFull) {
        exactModels.push({ p, badge: "Seri & Warna Sama", priority: 100 + (p.seller !== target.seller ? 10 : 0) });
        continue;
      }

      if (p.brand !== target.brand) continue;
      if (p._sub !== target._sub) continue;

      if (target._skuBase && p._skuBase && target._skuBase.length >= 5 && target._skuBase === p._skuBase) {
        exactModels.push({ p, badge: "Model Sama", priority: 90 + (p.seller !== target.seller ? 8 : 0) });
        continue;
      }

      if (target._canon && p._canon) {
        if (target._canon === p._canon) {
          exactModels.push({ p, badge: "Model Sama", priority: 85 + (p.seller !== target.seller ? 8 : 0) });
        } else {
          const ratio = p.price / target.price;
          if (ratio >= 0.55 && ratio <= 1.85) {
            alternatives.push({ p, score: 1 + (p.seller !== target.seller ? 0.5 : 0) });
          }
        }
        continue;
      }

      if (target._canon || p._canon) {
        const ratio = p.price / target.price;
        if (ratio >= 0.6 && ratio <= 1.7) {
          alternatives.push({ p, score: 0.8 + (p.seller !== target.seller ? 0.4 : 0) });
        }
        continue;
      }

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
    const thumb = p.image ? optimizeImg(p.image, 140) : "";
    return `
      <a class="compare-item" href="${esc(p.url)}" target="_blank" rel="noopener">
        ${thumb ? `<img src="${esc(thumb)}" data-orig="${esc(p.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}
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
        ${p.image ? `<img src="${esc(optimizeImg(p.image, 640))}" data-orig="${esc(p.image)}" alt="${esc(p.name)}" decoding="async" referrerpolicy="no-referrer">` : FALLBACK_SVG}
      </div>
      <div class="drawer-badges">
        <span class="pill-neutral">${esc(p.brand)}</span>
        <span class="pill-neutral">${esc(p._subLabel)}</span>
        <span class="pill-neutral">${esc(p._gender)}</span>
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
    bindImages($("drawerBody"));
    const drawer = $("detailDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    bindImages($("drawerBody"));
    const drawer = $("detailDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  // Event listeners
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
      toggleMobileSidebar(false);
    }
  });

  document.querySelectorAll(".cat-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      state.cat = btn.dataset.cat;
      // Bersihkan sub-kategori yang bukan milik kategori baru
      if (state.cat) {
        const valid = new Set(SUBCAT_BY_CAT[state.cat] || []);
        for (const sc of [...state.subCats]) if (!valid.has(sc)) state.subCats.delete(sc);
      }
      state.limit = PAGE_SIZE;
      render();
    });
  });

  $("subCatList").addEventListener("change", e => {
    const sc = e.target.dataset.sub;
    if (!sc) return;
    e.target.checked ? state.subCats.add(sc) : state.subCats.delete(sc);
    state.limit = PAGE_SIZE;
    render();
  });

  $("toggleSubsBtn").addEventListener("click", () => {
    state.showAllSubs = !state.showAllSubs;
    renderFacets(state.q.toLowerCase().split(/\s+/).filter(Boolean));
  });

  $("sellerList").addEventListener("change", e => {
    const s = e.target.dataset.seller;
    if (!s) return;
    e.target.checked ? state.sellers.add(s) : state.sellers.delete(s);
    state.limit = PAGE_SIZE;
    render();
  });

  $("multiStoreCheck").addEventListener("change", e => {
    state.multiStoreOnly = e.target.checked;
    state.limit = PAGE_SIZE;
    render();
  });

  $("quickMultiBtn").addEventListener("click", () => {
    state.multiStoreOnly = !state.multiStoreOnly;
    state.limit = PAGE_SIZE;
    render();
  });

  $("adultOnlyCheck").addEventListener("change", e => {
    state.adultOnly = e.target.checked;
    state.limit = PAGE_SIZE;
    render();
  });

  $("quickAdultBtn").addEventListener("click", () => {
    state.adultOnly = !state.adultOnly;
    state.limit = PAGE_SIZE;
    render();
  });

  $("genderList").addEventListener("change", e => {
    const g = e.target.dataset.gender;
    if (!g) return;
    e.target.checked ? state.genders.add(g) : state.genders.delete(g);
    state.limit = PAGE_SIZE;
    render();
  });

  $("promoPills").addEventListener("click", e => {
    const btn = e.target.closest(".p-pill");
    if (!btn) return;
    state.promo = btn.dataset.promo;
    state.limit = PAGE_SIZE;
    render();
  });

  document.querySelectorAll(".chip[data-qpromo]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.promo = state.promo === btn.dataset.qpromo ? "" : btn.dataset.qpromo;
      state.limit = PAGE_SIZE;
      render();
    });
  });

  $("pricePresets").addEventListener("click", e => {
    const btn = e.target.closest(".preset-link");
    if (!btn) return;
    $("min").value = btn.dataset.min;
    $("max").value = btn.dataset.max;
    state.min = Number(btn.dataset.min) || 0;
    state.max = btn.dataset.max ? Number(btn.dataset.max) : Infinity;
    state.limit = PAGE_SIZE;
    render();
  });

  ["min", "max"].forEach(id => {
    $(id).addEventListener("input", () => {
      state.min = Number($("min").value) || 0;
      state.max = $("max").value ? Number($("max").value) : Infinity;
      state.limit = PAGE_SIZE;
      render();
    });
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
    renderFacets(state.q.toLowerCase().split(/\s+/).filter(Boolean));
  });

  $("toggleBrandsBtn").addEventListener("click", () => {
    state.showAllBrands = !state.showAllBrands;
    renderFacets(state.q.toLowerCase().split(/\s+/).filter(Boolean));
  });

  $("colorList").addEventListener("click", e => {
    const btn = e.target.closest(".color-chip");
    if (!btn) return;
    const c = btn.dataset.color;
    state.colors.has(c) ? state.colors.delete(c) : state.colors.add(c);
    state.limit = PAGE_SIZE;
    render();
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
    const prev = state.limit;
    state.limit += PAGE_SIZE;
    const nextSlice = currentFiltered.slice(prev, state.limit);
    if (nextSlice.length) {
      const grid = $("grid");
      grid.insertAdjacentHTML("beforeend", nextSlice.map((p, i) => cardHTML(p, prev + i)).join(""));
      bindImages(grid);
    }
    updateLoadMore(Math.min(state.limit, currentFiltered.length));
  });

  function resetAll() {
    state.q = ""; $("q").value = "";
    state.cat = "";
    state.subCats.clear();
    state.promo = "";
    state.min = 0; state.max = Infinity; $("min").value = ""; $("max").value = "";
    state.sellers.clear();
    state.multiStoreOnly = false;
    state.adultOnly = false;
    state.genders.clear();
    state.brands.clear();
    state.brandQuery = ""; $("brandSearch").value = "";
    state.colors.clear();
    state.limit = PAGE_SIZE;
    render();
  }

  $("resetAllBtn").addEventListener("click", resetAll);
  $("clearAllTagsBtn").addEventListener("click", resetAll);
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

  function toggleMobileSidebar(open) {
    $("sidebar").classList.toggle("open", open);
    $("sidebarBackdrop").hidden = !open;
  }

  $("toggleSidebarBtn").addEventListener("click", () => {
    if (window.matchMedia("(max-width: 960px)").matches) {
      toggleMobileSidebar(!$("sidebar").classList.contains("open"));
    } else {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      $("workspace").classList.toggle("sidebar-collapsed", state.sidebarCollapsed);
    }
  });

  $("closeSidebarBtn").addEventListener("click", () => toggleMobileSidebar(false));
  $("applyMobileBtn").addEventListener("click", () => toggleMobileSidebar(false));
  $("sidebarBackdrop").addEventListener("click", () => toggleMobileSidebar(false));

  render();
})();
