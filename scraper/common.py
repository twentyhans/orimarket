"""Helper bersama: simpan data per toko, gabung jadi ../products.js."""
import glob, json, os, re, time

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
os.makedirs(DATA, exist_ok=True)

CATS = [
    ("Sepatu", r"sneaker|shoe|sandal|slide|flip|boot|runner|running|trainer|cleat|futsal|clog|loafer|sepatu|slip[\s-]on|moccasin|oxford|derby|air max|air force|dunk|samba|gazelle|spezial|superstar|chuck|jordan 1|530|550|574|1906|2002r|speedcat"),
    ("Celana", r"pants|short|jogger|legging|tights|trouser|jeans|skirt|celana|chino|denim|sweatpant|trackpant|cargo"),
    ("Baju", r"\btee\b|t-shirt|shirt|jersey|hoodie|jacket|\btop\b|polo|tank|sweater|singlet|vest|crew|kaos|baju|jaket|kemeja|pullover|windbreaker|anorak|parka|sweatshirt|longsleeve|flannel"),
]

def category(name, hint=None):
    if hint:
        return hint
    n = name.lower()
    for cat, rx in CATS:
        if re.search(rx, n):
            return cat
    return None

def rp(s):
    m = re.findall(r"([\d]+(?:[.,]\d{3})+|\d+)", (s or "").replace("Rp", ""))
    return int(re.sub(r"[.,]", "", m[0])) if m else None

def finish(price, retail):
    if not retail or retail <= price:
        retail = price
    return retail, round((retail - price) * 100 / retail)

def save(store, items):
    """Simpan hasil scrape. Kalau kosong, data lama toko ini dipertahankan."""
    path = os.path.join(DATA, store + ".json")
    if not items:
        print(f"[{store}] 0 produk, data lama dipertahankan")
        return False
    with open(path, "w") as f:
        json.dump(items, f, ensure_ascii=False)
    print(f"[{store}] {len(items)} produk disimpan")
    return True

BRAND_CANON = {
    "adidas": "Adidas", "adidas originals": "Adidas", "adidas performance": "Adidas",
    "nike": "Nike", "jordan": "Jordan", "air jordan": "Jordan",
    "new balance": "New Balance", "converse": "Converse", "puma": "Puma",
    "reebok": "Reebok", "asics": "Asics", "salomon": "Salomon",
    "on": "On", "on cloud": "On", "on running": "On",
    "hoka": "Hoka", "hoka one one": "Hoka", "vans": "Vans",
    "under armour": "Under Armour", "crocs": "Crocs", "uniqlo": "Uniqlo",
    "supreme": "Supreme", "kith": "Kith", "807 garage": "807 Garage", "807": "807 Garage",
}

def norm_brand(b):
    s = " ".join((b or "").split()).strip()
    if not s:
        return "Lainnya"
    low = s.lower()
    if low in BRAND_CANON:
        return BRAND_CANON[low]
    return s.title() if s.isupper() or s.islower() else s

def merge():
    items = []
    for p in sorted(glob.glob(os.path.join(DATA, "*.json"))):
        for it in json.load(open(p)):
            it["brand"] = norm_brand(it.get("brand"))
            items.append(it)
    with open(os.path.join(HERE, "..", "products.js"), "w") as f:
        f.write("// Digabung otomatis oleh scraper/common.py dari scraper/data/*.json\n")
        f.write("window.UPDATED = " + json.dumps(time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())) + ";\n")
        f.write("window.PRODUCTS = " + json.dumps(items, ensure_ascii=False, indent=1) + ";\n")
    print("total gabungan", len(items))

if __name__ == "__main__":
    merge()
