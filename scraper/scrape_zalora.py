"""Scraper ZALORA Indonesia (hanya path /c/* sesuai robots.txt, merek resmi). Jalankan: python3 scrape_zalora.py"""
import time
from playwright.sync_api import sync_playwright
from common import category, rp, finish, save

BASE = "https://www.zalora.co.id"
# Path /c/* diizinkan eksplisit oleh robots.txt (Allow: /c/*)
BRAND_PAGES = [
    ("c/adidas/b-349?tab=products", "Adidas"),
    ("c/nike/b-126?tab=products", "Nike"),
    ("c/converse/b-302", "Converse"),
    ("c/vans/b-142", "Vans"),
    ("c/reebok/b-1246", "Reebok"),
    ("c/jordan/b-11188", "Jordan"),
    ("c/sports/on/b-6970", "On"),
    ("c/sports/all", None),
]

JS = """() => [...document.querySelectorAll('a[data-test-id="productLink"], [data-test-id="product-item"]')].map(c => {
  const a = c.tagName === 'A' ? c : c.querySelector('a[href*="/p/"]');
  const img = c.querySelector('img');
  const brandEl = c.querySelector('[data-test-id="productBrandName"], .font-bold.leading-5');
  const nameEl = c.querySelector('[data-test-id="productTitle"], .font-normal.leading-5');
  const priceEl = c.querySelector('[data-test-id="productPrice"]');
  const origEl = c.querySelector('[data-test-id="originalPrice"]');
  return {
    sku: c.dataset.sku || '',
    url: a ? a.href : '',
    img: img ? img.src : '',
    brand: brandEl ? brandEl.textContent : '',
    name: (nameEl ? nameEl.textContent : '') || (img ? img.alt : ''),
    sale: priceEl ? priceEl.textContent : '',
    reg: origEl ? origEl.textContent : ''
  };
})"""

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    for path, brand_hint in BRAND_PAGES:
        got = 0
        for page_num in range(1, 5):
            sep = "&" if "?" in path else "?"
            url = f"{BASE}/{path}" if page_num == 1 else f"{BASE}/{path}{sep}page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=50000)
                pg.wait_for_timeout(3200)
                for _ in range(4):
                    pg.mouse.wheel(0, 4500)
                    time.sleep(0.7)
                cards = pg.evaluate(JS)
            except Exception as e:
                print("skip", path, page_num, str(e)[:70])
                break
            added = 0
            for c in cards:
                name = " ".join((c["name"] or "").split())
                brand = " ".join((c["brand"] or brand_hint or "").split()) or "ZALORA"
                # Price element can contain both sale and original price text; take first Rp occurrence
                sale_part = (c["sale"] or "").split("Rp")
                price = rp("Rp" + sale_part[1]) if len(sale_part) > 1 else rp(c["sale"])
                key = c["sku"] or c["url"]
                cat = category(name)
                if not (name and price and key and key not in seen and c["url"] and c["img"].startswith("http") and cat):
                    continue
                seen.add(key)
                retail, disc = finish(price, rp(c["reg"]))
                out.append({
                    "name": name,
                    "category": cat,
                    "brand": brand,
                    "price": price,
                    "retail": retail,
                    "discount": disc,
                    "seller": "ZALORA",
                    "url": c["url"],
                    "image": c["img"],
                    "official": True
                })
                added += 1
            got += added
            if added == 0:
                break
        print("zalora", path.split("?")[0], got, flush=True)
    save("zalora", out)
    b.close()
