"""Scraper Kick Avenue (100% Authentic). Jalankan: python3 scrape_kickavenue.py"""
import time
from playwright.sync_api import sync_playwright
from common import category, rp, finish, save

BASE = "https://www.kickavenue.com"
SECTIONS = [
    ("sneakers", "Sepatu", 10),
    ("apparels", None, 8),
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
    for sec, cat_hint, pages in SECTIONS:
        sec_count = 0
        for page_num in range(1, pages + 1):
            url = f"{BASE}/search?category={sec}&page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=50000)
                pg.wait_for_timeout(3000)
                for _ in range(3):
                    pg.mouse.wheel(0, 4000)
                    time.sleep(0.7)
                cards = pg.evaluate(JS)
            except Exception as e:
                print("skip", sec, page_num, str(e)[:80])
                break
            added = 0
            for c in cards:
                name = " ".join(c["name"].split())
                price = rp(c["sale"])
                if not (name and price and c["url"] and c["img"].startswith("http")):
                    continue
                if c["url"] in seen:
                    continue
                cat = category(name, cat_hint) or ("Baju" if sec == "apparels" else None)
                if not cat:
                    continue
                seen.add(c["url"])
                retail, disc = finish(price, rp(c["reg"]))
                brand = " ".join(c["brand"].split()) or name.split()[0]
                out.append({
                    "name": name,
                    "category": cat,
                    "brand": brand,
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
                break
        print("kickavenue", sec, sec_count, flush=True)
    save("kickavenue", out)
    try:
        pg.close()
        b.close()
    except Exception:
        pass
