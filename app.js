(() => {
  const STORE_COLORS = {
    "Sports Station": "#e65100",
    "Foot Locker": "#111827",
    "Kick Avenue": "#1d4ed8",
    "ZALORA": "#0f766e",
    "Zalora": "#0f766e",
    "807 Garage": "#7c3aed"
  };

  const FALLBACK_SVG = `<svg class="img-fallback" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"/></svg>`;
  const EXT_SVG = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`;

  const raw = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  const all = raw.filter(p => p && p.official && p.price > 0).map((p, idx) => {
    const brand = (p.brand || "Lainnya").trim();
    const name = (p.name || "").trim();
    const retail = p.retail && p.retail > p.price ? p.retail : p.price;
    const discount = p.discount != null ? p.discount : Math.round((retail - p.price) * 100 / retail);
    const searchBlob = `${name} ${brand} ${p.category || ""} ${p.seller || ""}`.toLowerCase();
    const tokens = name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length > 2 && !["mens","womens","unisex","shoes","sneakers","pria","wanita","anak","black","white"].includes(w));
    return { ...p, _id: idx, brand, name, retail, discount, _blob: searchBlob, _tokens: tokens };
  });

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

  // Header timestamp
  const sellerTotal = new Set(all.map(p => p.seller)).size;
  $("updated").textContent = window.UPDATED
    ? `${sellerTotal} toko resmi · Diperbarui ${window.UPDATED}`
    : `${sellerTotal} toko resmi`;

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
        <span class="item-count">${cnt}</span>
      </label>
    `).join("");

    const bq = state.brandQuery.toLowerCase();
    const visibleBrands = allBrands.filter(([b]) => !bq || b.toLowerCase().includes(bq));
    $("brandList").innerHTML = visibleBrands.length ? visibleBrands.map(([brand, cnt]) => `
      <label class="check-row">
        <input type="checkbox" data-brand="${esc(brand)}" ${state.brands.has(brand) ? "checked" : ""}>
        <span class="item-label">${esc(brand)}</span>
        <span class="item-count">${cnt}</span>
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
      if (nl.startsWith(t)) score += 25;
      else if (nl.includes(t)) score += 15;
    }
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

    // Active filter tags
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

    if (state.view === "list") {
      return `
        <article class="card" tabindex="0" data-id="${p._id}">
          <div class="card-media">${dealBadge}${imgBlock}</div>
          <div class="card-body">
            <div class="list-main">
              <div class="card-brand">${esc(p.brand)} · ${esc(p.category)}</div>
              <h3 class="card-title">${esc(p.name)}</h3>
              <div class="card-seller">
                <span class="store-dot" style="background:${color}"></span>
                <span class="seller-name">${esc(p.seller)}</span>
                <span class="ori-check" title="Penjual resmi terverifikasi">${CHECK_SVG}</span>
              </div>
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
          <span class="cat-pill">${esc(p.category)}</span>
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
            <span class="compare-hint">Detail &amp; bandingkan</span>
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
      // Interleave stores when browsing so results feel rich like Google Shopping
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

  function findSimilar(target) {
    const tSet = new Set(target._tokens);
    const scored = all
      .filter(p => p._id !== target._id && p.category === target.category)
      .map(p => {
        let overlap = 0;
        for (const w of p._tokens) if (tSet.has(w)) overlap++;
        const sameBrand = p.brand.toLowerCase() === target.brand.toLowerCase() ? 1.5 : 0;
        const diffStore = p.seller !== target.seller ? 2.2 : 0;
        return { p, overlap, score: overlap * 2.5 + sameBrand + diffStore };
      })
      .filter(x => x.overlap >= 1 && x.score >= 3.5)
      .sort((a, b) => b.score - a.score || a.p.price - b.p.price);

    return scored.slice(0, 8).map(x => x.p).sort((a, b) => a.price - b.price);
  }

  function openDrawer(id) {
    const p = all[id];
    if (!p) return;
    const similar = findSimilar(p);
    const savedRp = p.retail - p.price;

    $("drawerBody").innerHTML = `
      <div class="drawer-hero-img">
        ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" referrerpolicy="no-referrer">` : FALLBACK_SVG}
      </div>
      <div class="drawer-badges">
        <span class="pill-neutral">${esc(p.brand)}</span>
        <span class="pill-neutral">${esc(p.category)}</span>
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
        <h4>Perbandingan Produk Serupa (Termurah lebih dulu)</h4>
        ${similar.length ? `<div class="compare-list">${similar.map(s => `
          <a class="compare-item" href="${esc(s.url)}" target="_blank" rel="noopener">
            ${s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
            <div class="compare-info">
              <div class="compare-name">${esc(s.name)}</div>
              <div class="compare-store">${esc(s.seller)} ${s.discount > 0 ? `&middot; -${s.discount}%` : ""}</div>
            </div>
            <div class="compare-price">${rp(s.price)}</div>
          </a>`).join("")}</div>` : `<p style="color:#5f6368;font-size:.82rem">Belum ada model serupa di toko lain.</p>`}
      </div>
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

  // Event bindings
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
