"""Scraper lengkap Foot Locker Indonesia (katalog utama + per kategori dengan retry).
Jalankan: python3 scrape_footlocker.py
"""
import sys, time
from playwright.sync_api import sync_playwright
from common import category, detect_brand, rp, finish, save

BASE = "https://www.footlocker.id"
ALL_PAGES = [
    ("men/shoes", "Sepatu", 25),
    ("women/shoes", "Sepatu", 20),
    ("kids/boys/shoes", "Sepatu", 15),
    ("kids/girls/shoes", "Sepatu", 15),
    ("men/clothing/tshirt", "Baju", 12),
    ("women/clothing/tshirt", "Baju", 10),
    ("men/clothing/hoodies", "Baju", 8),
    ("men/clothing/jackets", "Baju", 8),
    ("women/clothing/jackets", "Baju", 8),
    ("men/clothing/pants", "Celana", 8),
    ("men/clothing/shorts", "Celana", 8),
    ("women/clothing/pants", "Celana", 8),
    ("women/clothing/shorts", "Celana", 8),
]

JS = """() => [...document.querySelectorAll('li.product-item')].map(c => {
  const t = s => (c.querySelector(s)||{}).textContent || '';
  const a = c.querySelector('a.product-item-link');
  const sp = c.querySelector('.special-price .price');
  const op = c.querySelector('.old-price .price');
  const any = c.querySelector('.price');
  return { sku: c.dataset.sku || '', name: t('a.product-item-link'), brand: t('.product-brand'),
    url: a ? a.href : '', img: (c.querySelector('img.product-image-main')||c.querySelector('img')||{}).src || '',
    sale: sp ? sp.textContent : (any ? any.textContent : ''), reg: op ? op.textContent : '' };
})"""

FILTER = set(sys.argv[1:])
PAGES = [x for x in ALL_PAGES if not FILTER or x[0] in FILTER]

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)

    for path, cat, max_p in PAGES:
        ctx = b.new_context()
        pg = ctx.new_page()
        pg.set_default_timeout(28000)
        total = 0
        empty_streak = 0
        for n in range(1, max_p + 1):
            cards = None
            for attempt in range(2):
                try:
                    pg.goto(f"{BASE}/{path}.html?p={n}", wait_until="domcontentloaded", timeout=45000)
                    pg.wait_for_selector("li.product-item", timeout=16000)
                    for _ in range(3):
                        pg.mouse.wheel(0, 5000)
                        time.sleep(0.45)
                    cards = pg.evaluate(JS)
                    break
                except Exception as e:
                    if attempt == 1:
                        print("  gagal:", path, "hal", n, str(e)[:60], flush=True)
            if not cards:
                empty_streak += 1
                if empty_streak >= 2:
                    break
                continue

            new = 0
            for c in cards:
                name = " ".join(c["name"].split())
                price = rp(c["sale"])
                key = c["sku"] or c["url"] or name
                if not (name and price and key not in seen and c["url"]):
                    continue
                seen.add(key)
                retail, disc = finish(price, rp(c["reg"]))
                out.append({
                    "sku": c["sku"],
                    "name": name,
                    "category": category(name, cat) or cat,
                    "brand": detect_brand(name, c["brand"]),
                    "price": price,
                    "retail": retail,
                    "discount": disc,
                    "seller": "Foot Locker",
                    "url": c["url"],
                    "image": c["img"],
                    "official": True
                })
                new += 1
            total += new
            if new == 0:
                empty_streak += 1
                if empty_streak >= 2:
                    break
            else:
                empty_streak = 0
        print("footlocker", path, total, flush=True)
        if out:
            save("footlocker", out)
        try:
            ctx.close()
        except Exception:
            pass
        time.sleep(2)

    try:
        b.close()
    except Exception:
        pass
