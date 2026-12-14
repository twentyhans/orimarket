"""Scraper ringan Department.co.id (Shopify JSON publik, 100% katalog in-stock tanpa Chrome).
Jalankan: python3 scrape_department.py
"""
import json
import re
import time
import urllib.request
from common import category, detect_brand, finish, save

BASE = "https://department.co.id"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "application/json",
}

SKIP_META = re.compile(
    r"\b(accessories|accessory|equipment|socks?|kaos\s*kaki|bags?|backpacks?|caps?|hats?|beanies?|balls?|rackets?|raket|shuttlecocks?|strings?|grips?|cleaners?|insoles?|bottles?|lanyards?|keychains?|wristbands?|headbands?|sleeves?|guards?|shin)\b",
    re.I,
)

def hint_from_meta(ptype, tags_str):
    meta = f"{ptype} {tags_str}".lower()
    if SKIP_META.search(meta):
        return "SKIP"
    if re.search(r"\b(shorts?|pants?|joggers?|tights?|leggings?|trousers?|celana)\b", meta):
        return "Celana"
    if re.search(r"\b(apparels?|clothings?|shirts?|tees?|t-shirts?|jerseys?|hoodies?|jackets?|tops?|tanks?|singlets?|sweaters?|vests?)\b", meta):
        return "Baju"
    if re.search(r"\b(footwears?|shoes?|sneakers?|running|hoops|basketball|football|futsal|court|tennis|badminton|sandals?|slides?)\b", meta):
        return "Sepatu"
    return None

def parse_idr(val):
    if not val:
        return None
    try:
        n = int(round(float(str(val).strip())))
        return n if n > 0 else None
    except Exception:
        return None

out, seen = [], set()
for page in range(1, 150):
    url = f"{BASE}/products.json?limit=250&page={page}"
    data = None
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8", "ignore"))
            break
        except Exception as e:
            if attempt == 1:
                print("department gagal hal", page, str(e)[:60], flush=True)
            time.sleep(1.5)

    products = (data or {}).get("products") or []
    if not products:
        break

    added = 0
    for p in products:
        handle = (p.get("handle") or "").strip()
        if not handle:
            continue
        prod_url = f"{BASE}/products/{handle}"
        if prod_url in seen:
            continue

        variants = p.get("variants") or []
        avail_vars = [v for v in variants if v.get("available")]
        if not avail_vars:
            continue

        tags = p.get("tags") or []
        tags_str = " ".join(tags) if isinstance(tags, list) else str(tags)
        ptype = p.get("product_type") or ""
        hint = hint_from_meta(ptype, tags_str)
        if hint == "SKIP":
            continue

        raw_title = " ".join((p.get("title") or "").split())
        cat = category(raw_title, None if hint == "SKIP" else hint)
        if not cat:
            continue

        # Ambil varian in-stock termurah
        prices = []
        for v in avail_vars:
            pr = parse_idr(v.get("price"))
            if pr and pr >= 50000:
                cmp_pr = parse_idr(v.get("compare_at_price")) or pr
                raw_sku = (v.get("sku") or "").split("/")[0].strip()
                prices.append((pr, cmp_pr, raw_sku))
        if not prices:
            continue
        prices.sort(key=lambda x: x[0])
        price, retail_raw, base_sku = prices[0]

        imgs = p.get("images") or []
        if not imgs or not imgs[0].get("src"):
            continue
        img_src = imgs[0]["src"]
        sep = "&" if "?" in img_src else "?"
        img = f"{img_src}{sep}width=600"

        seen.add(prod_url)
        retail, disc = finish(price, retail_raw)
        brand = detect_brand(raw_title, p.get("vendor") or "")

        out.append({
            "sku": base_sku or handle,
            "name": raw_title,
            "category": cat,
            "brand": brand,
            "price": price,
            "retail": retail,
            "discount": disc,
            "seller": "Department",
            "url": prod_url,
            "image": img,
            "official": True,
        })
        added += 1

    print(f"department hal {page}: {len(products)} raw -> +{added} dipakai (total {len(out)})", flush=True)
    if len(products) < 250:
        break
    time.sleep(0.4)

save("department", out, merge_old=False)
