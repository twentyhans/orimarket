"""Scraper Foot Locker Indonesia (Magento). Jalankan: python3 scrape_footlocker.py"""
import time
from playwright.sync_api import sync_playwright
from common import category, rp, finish, save

BASE = "https://www.footlocker.id"
PAGES = [  # (path, kategori)
    ("men/shoes", "Sepatu"), ("women/shoes", "Sepatu"),
    ("kids/boys/shoes", "Sepatu"), ("kids/girls/shoes", "Sepatu"),
    ("men/clothing/tshirt", "Baju"), ("women/clothing/tshirt", "Baju"),
    ("men/clothing/hoodies", "Baju"), ("men/clothing/jackets", "Baju"), ("women/clothing/jackets", "Baju"),
    ("men/clothing/pants", "Celana"), ("men/clothing/shorts", "Celana"),
    ("women/clothing/pants", "Celana"), ("women/clothing/shorts", "Celana"),
]
MAX_PAGES = 15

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

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    for path, cat in PAGES:
        total = 0
        for n in range(1, MAX_PAGES + 1):
            try:
                pg.goto(f"{BASE}/{path}.html?p={n}", wait_until="domcontentloaded", timeout=60000)
                try:
                    pg.wait_for_selector("li.product-item", timeout=20000)
                except Exception:
                    cards = []
                    print("  kosong:", path, "hal", n)
                    break
                pg.wait_for_timeout(1500)
                for _ in range(4):
                    pg.mouse.wheel(0, 5000); time.sleep(0.8)
                cards = pg.evaluate(JS)
            except Exception as e:
                print("skip", path, n, str(e)[:80]); break
            new = 0
            for c in cards:
                name = " ".join(c["name"].split())
                price = rp(c["sale"])
                key = c["sku"] or name
                if not (name and price and key not in seen and c["url"]):
                    continue
                seen.add(key)
                retail, disc = finish(price, rp(c["reg"]))
                out.append({"name": name, "category": category(name, cat),
                            "brand": " ".join(c["brand"].split()) or "Lainnya",
                            "price": price, "retail": retail, "discount": disc,
                            "seller": "Foot Locker", "url": c["url"],
                            "image": c["img"], "official": True})
                new += 1
            total += new
            if new == 0:
                break
        print(path, total)
    b.close()
save("footlocker", out)
