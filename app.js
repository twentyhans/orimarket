const ICON = { Sepatu: "👟", Celana: "👖", Baju: "👕" };
// Hanya produk dari penjual resmi yang ditampilkan
const all = window.PRODUCTS.filter(p => p.official);
const $ = id => document.getElementById(id);
const rp = n => "Rp" + n.toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function fill(id, key) {
  [...new Set(all.map(p => p[key]))].sort().forEach(v => {
    const o = document.createElement("option");
    o.textContent = v;
    $(id).appendChild(o);
  });
}
fill("brand", "brand");
fill("seller", "seller");

function render() {
  const q = $("q").value.trim().toLowerCase();
  const min = parseInt($("min").value) || 0;
  const max = parseInt($("max").value) || Infinity;
  const promo = $("promo").value;
  const d = p => p.discount || 0;
  const list = all
    .filter(p => (!q || (p.name + " " + p.brand).toLowerCase().includes(q))
      && (!$("cat").value || p.category === $("cat").value)
      && (!$("brand").value || p.brand === $("brand").value)
      && (!$("seller").value || p.seller === $("seller").value)
      && (promo === "" || (promo === "0" ? d(p) === 0 : d(p) >= +promo))
      && p.price >= min && p.price <= max)
    .sort((a, b) => {
      const s = $("sort").value;
      if (s === "disc") return d(b) - d(a) || a.price - b.price;
      return s === "asc" ? a.price - b.price : b.price - a.price;
    });

  $("count").textContent = list.length + " produk";
  $("grid").innerHTML = list.length ? list.map(p => `
    <article class="card">
      <div class="img">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">` : (ICON[p.category] || "🛍️")}</div>
      <div class="info">
        <small>${esc(p.brand)} · ${esc(p.category)}</small>
        <h3>${esc(p.name)}</h3>
        <div class="price">${rp(p.price)}${d(p) ? ` <s>${rp(p.retail)}</s> <span class="off">-${d(p)}%</span>` : ""}</div>
        <div class="seller"><span class="badge">✔ Ori</span> ${esc(p.seller)}</div>
        <a href="${esc(p.url)}" target="_blank" rel="noopener">Lihat di toko</a>
      </div>
    </article>`).join("") : "<p class='empty'>Tidak ada produk cocok.</p>";
}

["q", "promo", "cat", "brand", "seller", "min", "max", "sort"].forEach(id =>
  $(id).addEventListener("input", render));
render();
