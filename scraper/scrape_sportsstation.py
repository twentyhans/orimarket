"""Scraper Sports Station (penjual resmi). Hasil: ../products.js
Jalankan: python3 scrape_sportsstation.py [brand ...]
"""
import json, re, sys, time
from playwright.sync_api import sync_playwright

BASE = "https://www.sportsstation.id"
BRANDS = sys.argv[1:] or ["converse", "adidas", "asics", "brooks", "hoka", "puma", "nike", "new-balance", "under-armour", "reebok"]

CATS = [
    ("Sepatu", r"sneaker|shoe|sandal|slide|flip|boot|runner|running|trainer|cleat|futsal|clog|loafer"),
    ("Celana", r"pants|short|jogger|legging|tights|trouser|jeans|skirt"),
    ("Baju", r"\btee\b|t-shirt|shirt|jersey|hoodie|jacket|\btop\b|polo|tank|sweater|singlet|vest|crew"),
]

def category(name):
    n = name.lower()
    for cat, rx in CATS:
        if re.search(rx, n):
            return cat
    return None

def rp(s):
    m = re.findall(r"Rp\s*([\d.]+)", s or "")
    return int(m[0].replace(".", "")) if m else None

JS = """() => [...document.querySelectorAll('.sp-plp-card')].map(c => ({
  name: (c.querySelector('.product-name')||{}).textContent || '',
  sale: (c.querySelector('.sale-price')||{}).textContent || '',
  reg: (c.querySelector('.product-price')||{}).textContent || '',
  img: (c.querySelector('img')||{}).src || ''
}))"""

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    for brand in BRANDS:
        url = f"{BASE}/{brand}.html"
        try:
            pg.goto(url, wait_until="networkidle", timeout=60000)
            for _ in range(6):  # scroll supaya item lazy-load muncul
                pg.mouse.wheel(0, 4000)
                time.sleep(1)
            cards = pg.evaluate(JS)
        except Exception as e:
            print("skip", brand, e)
            continue
        n = 0
        for c in cards:
            name = " ".join(c["name"].split())
            price = rp(c["sale"]) or rp(c["reg"])
            cat = category(name)
            if not (name and price and c["img"].startswith("http") and cat) or name in seen:
                continue
            seen.add(name)
            retail = rp(c["reg"])
            if not retail or retail <= price:
                retail = price
            disc = round((retail - price) * 100 / retail)
            out.append({"name": name, "category": cat, "brand": brand.replace("-", " ").title(),
                        "price": price, "retail": retail, "discount": disc, "seller": "Sports Station", "url": url,
                        "image": c["img"], "official": True})
            n += 1
        print(brand, len(cards), "kartu,", n, "dipakai")
    b.close()

if out:
    with open("../products.js", "w") as f:
        f.write("// Data diambil dari sportsstation.id oleh scraper/scrape_sportsstation.py\n")
        f.write("window.UPDATED = " + json.dumps(time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())) + ";\n")
        f.write("window.PRODUCTS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
print("total", len(out))
