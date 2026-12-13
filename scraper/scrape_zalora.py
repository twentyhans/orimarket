"""Scraper lengkap ZALORA Indonesia (path /c/* resmi sesuai robots.txt, 20+ brand & kategori).
Jalankan: python3 scrape_zalora.py
"""
import time
from playwright.sync_api import sync_playwright
from common import category, detect_brand, rp, finish, save

BASE = "https://www.zalora.co.id"
BRAND_PAGES = [
    ("c/adidas/b-349?tab=products", "Adidas", 8),
    ("c/nike/b-126?tab=products", "Nike", 8),
    ("c/new-balance/b-348", "New Balance", 8),
    ("c/puma/b-1245", "Puma", 8),
    ("c/converse/b-302", "Converse", 7),
    ("c/jordan/b-11188", "Jordan", 7),
    ("c/reebok/b-1246", "Reebok", 6),
    ("c/vans/b-142", "Vans", 6),
    ("c/sports/on/b-6970", "On", 6),
    ("c/asics/b-1367", "Asics", 6),
    ("c/hoka/b-10891", "Hoka", 6),
    ("c/under-armour/b-4099", "Under Armour", 6),
    ("c/skechers/b-677", "Skechers", 6),
    ("c/crocs/b-399", "Crocs", 6),
    ("c/levis/b-524", "Levi's", 6),
    ("c/calvin-klein/b-423", "Calvin Klein", 5),
    ("c/tommy-hilfiger/b-1337", "Tommy Hilfiger", 5),
    ("c/lacoste/b-594", "Lacoste", 5),
    ("c/hush-puppies/b-196", "Hush Puppies", 5),
    ("c/sports/all", None, 8),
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
    pg.set_default_timeout(28000)

    for path, brand_hint, max_p in BRAND_PAGES:
        got = 0
        empty_streak = 0
        for page_num in range(1, max_p + 1):
            sep = "&" if "?" in path else "?"
            url = f"{BASE}/{path}" if page_num == 1 else f"{BASE}/{path}{sep}page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=42000)
                pg.wait_for_selector('a[data-test-id="productLink"], [data-test-id="product-item"]', timeout=12000)
                for _ in range(3):
                    pg.mouse.wheel(0, 4500)
                    time.sleep(0.45)
                cards = pg.evaluate(JS)
            except Exception:
                empty_streak += 1
                if empty_streak >= 2:
                    break
                continue
            added = 0
            for c in cards:
                name = " ".join((c["name"] or "").split())
                sale_part = (c["sale"] or "").split("Rp")
                price = rp("Rp" + sale_part[1]) if len(sale_part) > 1 else rp(c["sale"])
                key = c["sku"] or c["url"]
                cat = category(name)
                if not (name and price and key and key not in seen and c["url"] and c["img"].startswith("http") and cat):
                    continue
                seen.add(key)
                retail, disc = finish(price, rp(c["reg"]))
                out.append({
                    "sku": c["sku"],
                    "name": name,
                    "category": cat,
                    "brand": detect_brand(name, c["brand"] or brand_hint),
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
                empty_streak += 1
                if empty_streak >= 2:
                    break
            else:
                empty_streak = 0
        print("zalora", path.split("?")[0], got, flush=True)

    save("zalora", out)
    try:
        pg.close()
        b.close()
    except Exception:
        pass
