"""Scraper lengkap 807 Garage (seluruh halaman /product?page=1..N + promo).
Jalankan: python3 scrape_807garage.py
"""
import time
from playwright.sync_api import sync_playwright
from common import category, detect_brand, rp, finish, save

BASE = "https://807garage.com"

JS = """() => [...document.querySelectorAll('a[href*="/product/"]')].filter(a => !a.href.includes('/product/promo/')).map(a => {
  const img = a.querySelector('img');
  const nm = a.querySelector('.product-name');
  const texts = [...a.querySelectorAll('p, span, s, del')].map(e => e.textContent || '').filter(t => t.includes('Rp'));
  return {
    url: a.href,
    name: (nm ? nm.textContent : '') || (img ? img.alt : ''),
    img: img ? img.src : '',
    prices: texts
  };
})"""

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    pg.set_default_timeout(30000)

    def harvest(cards, cat_hint="Sepatu"):
        added = 0
        for c in cards:
            name = " ".join((c["name"] or "").split())
            if not name or c["url"] in seen or not c["img"].startswith("http"):
                continue
            nums = sorted({rp(t) for t in c["prices"] if rp(t) and rp(t) >= 50000})
            if not nums:
                continue
            price = nums[0]
            retail_raw = nums[-1] if len(nums) > 1 else price
            cat = category(name, cat_hint)
            if not cat:
                continue
            seen.add(c["url"])
            retail, disc = finish(price, retail_raw)
            slug = c["url"].rstrip("/").split("/")[-1]
            out.append({
                "sku": slug,
                "name": name,
                "category": cat,
                "brand": detect_brand(name),
                "price": price,
                "retail": retail,
                "discount": disc,
                "seller": "807 Garage",
                "url": c["url"],
                "image": c["img"],
                "official": True
            })
            added += 1
        return added

    # 1) Promo pages dulu
    for promo_path in ["product/promo/sales", "product/promo/great-sale"]:
        for page_num in range(1, 10):
            url = f"{BASE}/{promo_path}" if page_num == 1 else f"{BASE}/{promo_path}?page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=40000)
                pg.wait_for_timeout(2200)
                pg.mouse.wheel(0, 4000)
                time.sleep(0.5)
                if harvest(pg.evaluate(JS), "Sepatu") == 0:
                    break
            except Exception:
                break

    # 2) Seluruh katalog utama /product?page=1..80
    empty_streak = 0
    for page_num in range(1, 85):
        url = f"{BASE}/product?page={page_num}"
        try:
            pg.goto(url, wait_until="domcontentloaded", timeout=40000)
            pg.wait_for_timeout(2200)
            for _ in range(2):
                pg.mouse.wheel(0, 4500)
                time.sleep(0.4)
            cards = pg.evaluate(JS)
            added = harvest(cards, "Sepatu")
            print(f"807garage hal {page_num}: +{added} (total {len(out)})", flush=True)
            if len(cards) == 0 or added == 0:
                empty_streak += 1
                if empty_streak >= 2:
                    break
            else:
                empty_streak = 0
        except Exception as e:
            print("skip hal", page_num, str(e)[:60], flush=True)
            empty_streak += 1
            if empty_streak >= 3:
                break

    save("807garage", out)
    try:
        pg.close()
        b.close()
    except Exception:
        pass
