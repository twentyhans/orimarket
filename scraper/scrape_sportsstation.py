"""Scraper lengkap Sports Station (seluruh halaman kategori & paginasi Element-UI).
Jalankan: python3 scrape_sportsstation.py
"""
import time
from playwright.sync_api import sync_playwright
from common import category, detect_brand, rp, finish, save

BASE = "https://www.sportsstation.id"
TARGETS = [
    ("men-footwear", "Sepatu", 30),
    ("women-footwear", "Sepatu", 25),
    ("kids-footwear", "Sepatu", 20),
    ("men-clothing-t-shirts-polos", "Baju", 18),
    ("men-clothing-hoodies-jackets", "Baju", 12),
    ("men-clothing-pants-shorts", "Celana", 15),
    ("women-clothing-t-shirts-polos", "Baju", 15),
    ("women-clothing-hoodies-jackets", "Baju", 10),
    ("women-clothing-pants-shorts", "Celana", 15),
    ("kids-clothing-t-shirts-polos", "Baju", 10),
    ("kids-clothing-hoodies-jackets", "Baju", 8),
    ("kids-clothing-pants-shorts", "Celana", 8),
]

JS = """() => [...document.querySelectorAll('.sp-plp-card')].map(c => ({
  pid: c.getAttribute('data-pid') || '',
  name: (c.querySelector('.product-name') || {}).textContent || '',
  sale: (c.querySelector('.sale-price') || {}).textContent || '',
  reg: (c.querySelector('.product-price') || {}).textContent || '',
  img: (c.querySelector('img') || {}).src || ''
}))"""

out, seen = [], set()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    pg.set_default_timeout(30000)
    for slug, cat_hint, max_pages in TARGETS:
        url = f"{BASE}/{slug}.html"
        try:
            pg.goto(url, wait_until="domcontentloaded", timeout=45000)
            pg.wait_for_selector(".sp-plp-card", timeout=18000)
        except Exception as e:
            print("skip", slug, str(e)[:70], flush=True)
            continue

        sec_total = 0
        for page_idx in range(1, max_pages + 1):
            for _ in range(4):
                pg.mouse.wheel(0, 4500)
                time.sleep(0.35)
            cards = pg.evaluate(JS)
            first_pid = cards[0]["pid"] if cards else ""
            added = 0
            for c in cards:
                name = " ".join((c["name"] or "").split())
                price = rp(c["sale"]) or rp(c["reg"])
                key = c["pid"] or name
                cat = category(name, cat_hint)
                if not (name and price and c["img"].startswith("http") and cat) or key in seen:
                    continue
                seen.add(key)
                retail, disc = finish(price, rp(c["reg"]))
                out.append({
                    "sku": c["pid"],
                    "name": name,
                    "category": cat,
                    "brand": detect_brand(name),
                    "price": price,
                    "retail": retail,
                    "discount": disc,
                    "seller": "Sports Station",
                    "url": url,
                    "image": c["img"],
                    "official": True
                })
                added += 1
            sec_total += added

            # Klik halaman berikutnya jika tombol btn-next aktif
            has_next = pg.evaluate("""() => {
              const btn = document.querySelector('.el-pagination button.btn-next:not([disabled])');
              if (!btn) return false;
              btn.click();
              return true;
            }""")
            if not has_next:
                break
            # Tunggu daftar kartu berganti
            for _ in range(12):
                time.sleep(0.35)
                cur_first = pg.evaluate("() => { const c = document.querySelector('.sp-plp-card'); return c ? (c.getAttribute('data-pid')||'') : ''; }")
                if cur_first and cur_first != first_pid:
                    break
        print("sportsstation", slug, sec_total, flush=True)
    save("sportsstation", out)
    try:
        pg.close()
        b.close()
    except Exception:
        pass
