"""Scraper 807 Garage (100% Authentic Sneaker & Apparel Store). Jalankan: python3 scrape_807garage.py"""
import re, time
from playwright.sync_api import sync_playwright
from common import category, rp, finish, save

BASE = "https://807garage.com"
URLS = [
    (f"{BASE}/product/promo/sales", None),
    (f"{BASE}/product/promo/great-sale", None),
    (f"{BASE}/product?category_slug=adidas", "Sepatu"),
    (f"{BASE}/product?category_slug=nike", "Sepatu"),
    (f"{BASE}/product?category_slug=new-balance", "Sepatu"),
    (f"{BASE}/product?category_slug=puma", "Sepatu"),
    (f"{BASE}/product?category_slug=asics", "Sepatu"),
    (f"{BASE}/product?category_slug=salomon", "Sepatu"),
    (f"{BASE}/product?category_slug=converse", "Sepatu"),
    (f"{BASE}/product?category_slug=hoka-one-one", "Sepatu"),
    (f"{BASE}/product?category_slug=on-cloud", "Sepatu"),
    (f"{BASE}/product?category_slug=air-jordan-low", "Sepatu"),
    (f"{BASE}/product?category_slug=slide-sandal-collection", "Sepatu"),
    (f"{BASE}/product?category_slug=tee-collection", "Baju"),
    (f"{BASE}/product?category_slug=807-garage-merch", None),
    (f"{BASE}/product?category_slug=supreme", None),
    (f"{BASE}/product?category_slug=kith", None),
]

KNOWN_BRANDS = [
    "New Balance", "Air Jordan", "On Cloud", "Under Armour", "807 Garage",
    "Adidas", "Nike", "Jordan", "Puma", "Asics", "Salomon", "Converse",
    "Hoka", "Vans", "Reebok", "Supreme", "Kith", "Crocs", "Timberland", "On"
]

def detect_brand(name):
    nl = name.lower()
    for b in KNOWN_BRANDS:
        if nl.startswith(b.lower()) or f" {b.lower()} " in f" {nl} ":
            return "Jordan" if b == "Air Jordan" else ("On" if b == "On Cloud" else b)
    return name.split()[0].title() if name else "Lainnya"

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
    for base_url, cat_hint in URLS:
        got = 0
        for page_num in range(1, 5):
            sep = "&" if "?" in base_url else "?"
            url = base_url if page_num == 1 else f"{base_url}{sep}page={page_num}"
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=45000)
                pg.wait_for_timeout(2800)
                for _ in range(3):
                    pg.mouse.wheel(0, 4000)
                    time.sleep(0.6)
                cards = pg.evaluate(JS)
            except Exception as e:
                print("skip", url, str(e)[:70])
                break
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
                cat = category(name) or cat_hint
                if not cat:
                    continue
                seen.add(c["url"])
                retail, disc = finish(price, retail_raw)
                out.append({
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
            got += added
            if added == 0:
                break
        print("807garage", base_url.split("/")[-1], got, flush=True)
    save("807garage", out)
    b.close()
