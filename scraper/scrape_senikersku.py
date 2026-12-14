"""Scraper ringan Senikersku (100% Authentic Sneakers & Streetwear, tanpa Chrome/Playwright).
Jalankan: python3 scrape_senikersku.py
"""
import html as html_lib
import math
import re
import time
import urllib.error
import urllib.request
from common import category, detect_brand, rp, finish, save

BASE = "https://senikersku.com"
SECTIONS = [
    ("product-category/footwear", "Sepatu"),
    ("product-category/apparel", "Baju"),
    ("product-category/baby-kids-collection", "Sepatu"),
    ("product-category/performance", None),
    ("shop", None),
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
}

def fetch_html(url):
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as resp:
                return resp.read().decode("utf-8", "ignore")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return ""
            time.sleep(1.5)
        except Exception:
            time.sleep(1.5)
    return ""

def parse_cards(page_html, cat_hint):
    items = []
    # Pisahkan tiap blok div.product-grid-item
    parts = re.split(r'<div\s+class="[^"]*?\bproduct-grid-item\b', page_html)
    for chunk in parts[1:]:
        header_end = chunk.find(">")
        if header_end == -1:
            continue
        cls_attr = chunk[:header_end]
        body = chunk[header_end + 1 : header_end + 12000]

        # Abaikan item out-of-stock total atau murni aksesoris
        if "outofstock" in cls_attr:
            continue
        if "product_cat-accessories" in cls_attr and "product_cat-footwear" not in cls_attr and "product_cat-apparel" not in cls_attr:
            continue

        pid_m = re.search(r'data-id="(\d+)"', cls_attr)
        pid = pid_m.group(1) if pid_m else ""

        title_m = re.search(r'<h3\s+class="wd-entities-title">\s*<a\s+href="([^"]+)"[^>]*>(.*?)</a>', body, re.S)
        if not title_m:
            continue
        url = title_m.group(1).strip()
        name = " ".join(html_lib.unescape(re.sub(r"<[^>]+>", "", title_m.group(2))).split())

        # Gambar utama di atribut data-src (fallback ke src non-lazy.svg)
        imgs = re.findall(r'data-src="(https://senikersku\.com/wp-content/uploads/[^"]+)"', body)
        if not imgs:
            imgs = re.findall(r'src="(https://senikersku\.com/wp-content/uploads/[^"]+)"', body)
        img = imgs[0] if imgs else ""

        # Harga di dalam wrapp-product-price (hindari menangkap widget lain)
        price_box_m = re.search(r'<div\s+class="wrapp-product-price">(.*?)</div>\s*</div>', body, re.S)
        pbox = price_box_m.group(1) if price_box_m else body[:4500]

        ins_m = re.search(r"<ins>(.*?)</ins>", pbox, re.S)
        del_m = re.search(r"<del>(.*?)</del>", pbox, re.S)
        if ins_m and del_m:
            sale_vals = [rp(x) for x in re.findall(r"Rp\s*</span[^>]*>\s*([\d.,]+)", ins_m.group(1))]
            reg_vals = [rp(x) for x in re.findall(r"Rp\s*</span[^>]*>\s*([\d.,]+)", del_m.group(1))]
            price = min([v for v in sale_vals if v], default=None)
            retail_raw = max([v for v in reg_vals if v], default=price)
        else:
            vals = [rp(x) for x in re.findall(r"Rp\s*</span[^>]*>\s*([\d.,]+)", pbox)]
            vals = [v for v in vals if v]
            price = vals[0] if vals else None
            retail_raw = price

        local_hint = "Sepatu" if "product_cat-footwear" in cls_attr else cat_hint
        cat = category(name, local_hint)
        if not (name and price and url and img and cat):
            continue

        slug = url.rstrip("/").split("/")[-1]
        retail, disc = finish(price, retail_raw)
        items.append({
            "sku": slug or pid,
            "name": name,
            "category": cat,
            "brand": detect_brand(name),
            "price": price,
            "retail": retail,
            "discount": disc,
            "seller": "Senikersku",
            "url": url,
            "image": img,
            "official": True,
        })
    return items

out, seen = [], set()
for sec_path, cat_hint in SECTIONS:
    first_url = f"{BASE}/{sec_path}/"
    h1 = fetch_html(first_url)
    if not h1:
        print("senikersku skip", sec_path, flush=True)
        continue

    # Cek total item & ukuran halaman dari teks WooCommerce: "Showing 1–16 of 512 results"
    cnt_m = re.search(r"Showing\s+\d+\D+(\d+)\s+of\s+(\d+)\s+results", h1)
    if cnt_m:
        per_page = max(1, int(cnt_m.group(1)))
        total_res = int(cnt_m.group(2))
        max_pages = math.ceil(total_res / per_page)
    else:
        single_m = re.search(r"Showing all\s+(\d+)\s+results", h1)
        max_pages = 1 if single_m else 40

    sec_added = 0
    for pnum in range(1, max_pages + 1):
        page_html = h1 if pnum == 1 else fetch_html(f"{BASE}/{sec_path}/page/{pnum}/")
        if not page_html:
            break
        parsed = parse_cards(page_html, cat_hint)
        if '<div class="wd-product' not in page_html and 'product-grid-item' not in page_html:
            break
        for it in parsed:
            if it["url"] in seen:
                continue
            seen.add(it["url"])
            out.append(it)
            sec_added += 1
        if pnum > 1:
            time.sleep(0.45)
    print(f"senikersku {sec_path}: +{sec_added} ({max_pages} hal)", flush=True)

save("senikersku", out, merge_old=False)
