"""Scraper lengkap Kick Avenue (Sneakers + Apparels per merek populer).
Jalankan: python3 scrape_kickavenue.py
"""
import time
from playwright.sync_api import sync_playwright
from common import category, detect_brand, rp, finish, save

BASE = "https://www.kickavenue.com"
QUERIES = [
    ("category=sneakers", "Sepatu", 20),
    ("category=apparels", None, 15),
    ("category=sneakers&keyword=nike", "Sepatu", 10),
    ("category=sneakers&keyword=adidas", "Sepatu", 10),
    ("category=sneakers&brands=new-balance", "Sepatu", 10),
    ("category=sneakers&brands=air-jordan", "Sepatu", 10),
    ("category=sneakers&brands=asics", "Sepatu", 8),
    ("category=sneakers&brands=puma", "Sepatu", 8),
    ("category=sneakers&keyword=on+cloud", "Sepatu", 8),
    ("category=sneakers&brands=salomon", "Sepatu", 8),
    ("category=sneakers&brands=converse", "Sepatu", 6),
    ("category=sneakers&brands=vans", "Sepatu", 6),
    ("category=sneakers&brands=hoka", "Sepatu", 6),
    ("category=apparels&keyword=hoodie", "Baju", 6),
    ("category=apparels&keyword=tee", "Baju", 6),
    ("category=apparels&keyword=jacket", "Baju", 5),
    ("category=apparels&keyword=pants", "Celana", 6),
    ("category=apparels&keyword=shorts", "Celana", 6),
]

JS = """() => [...document.querySelectorAll('a:has([class*="_product-name"])')].map(a => {
  const q = s => (a.querySelector(s) || {}).textContent || '';
  const img = a.querySelector('img');
  let src = img ? (img.getAttribute('src') || '') : '';
  const srcset = img ? (img.getAttribute('srcset') || '') : '';
  if (srcset) {
    const pick = srcset.split(',').map(s => s.trim().split(' ')[0]).find(u => u.startsWith('http'));
    const mid = srcset.split(',').map(s => s.trim()).find(s => s.endsWith(' 384w') || s.endsWith(' 480w'));
    src = mid ? mid.split(' ')[0] : (pick || src);
  }
  return {
    url: a.href,
    brand: q('[class*="_brand"]'),
    name: q('[class*="_product-name"]') || (img ? img.alt : ''),
    sale: q('[class*="_price-value"]'),
    reg: q('[class*="_original-price"]'),
    img: src
  };
})"""

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    pg.set_default_timeout(25000)

    for qs, cat_hint, pages in QUERIES:
        sec_count = 0
        empty_streak = 0
        for page_num in range(1, pages + 1):
            url = f"{BASE}/search?{qs}&page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=40000)
                pg.wait_for_selector('a:has([class*="_product-name"])', timeout=14000)
                for _ in range(3):
                    pg.mouse.wheel(0, 4000)
                    time.sleep(0.45)
                cards = pg.evaluate(JS)
            except Exception:
                empty_streak += 1
                if empty_streak >= 2:
                    break
                continue
            added = 0
            for c in cards:
                name = " ".join(c["name"].split())
                price = rp(c["sale"])
                if not (name and price and c["url"] and c["img"].startswith("http")):
                    continue
                if c["url"] in seen:
                    continue
                cat = category(name, cat_hint) or ("Baju" if "apparels" in qs else None)
                if not cat:
                    continue
                seen.add(c["url"])
                retail, disc = finish(price, rp(c["reg"]))
                slug_parts = c["url"].rstrip("/").split("/")
                slug = slug_parts[-2] if len(slug_parts) >= 2 else slug_parts[-1]
                out.append({
                    "sku": slug,
                    "name": name,
                    "category": cat,
                    "brand": detect_brand(name, c["brand"]),
                    "price": price,
                    "retail": retail,
                    "discount": disc,
                    "seller": "Kick Avenue",
                    "url": c["url"],
                    "image": c["img"],
                    "official": True
                })
                added += 1
            sec_count += added
            if added == 0:
                empty_streak += 1
                if empty_streak >= 2:
                    break
            else:
                empty_streak = 0
        print("kickavenue", qs, sec_count, flush=True)

    save("kickavenue", out)
    try:
        pg.close()
        b.close()
    except Exception:
        pass
