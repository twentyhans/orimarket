"""Helper bersama: normalisasi merek, deteksi kategori, simpan data per toko, gabung jadi ../products.js."""
import glob, json, os, re, time

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
os.makedirs(DATA, exist_ok=True)

CATS = [
    ("Sepatu", r"sneaker|shoe|sandal|slide|flip|boot|runner|running|trainer|cleat|futsal|clog|loafer|sepatu|slip[\s-]on|moccasin|oxford|derby|heels|flatshoes|air max|air force|\bdunk\b|samba|gazelle|spezial|superstar|campus|chuck|jordan \d|\b530\b|\b550\b|\b574\b|\b327\b|\b740\b|\b990|\b1906|\b2002r|\b9060\b|speedcat|palermo|vomero|pegasus|cortez|gel-|gt-2160|xt-6|xt-4|cloudmonster|cloudtilt|cloudswift|cloudsurfer|clifton|bondi"),
    ("Baju", r"\btees?\b|t-shirt|shirt|jersey|hoodie|jacket|\btops?\b|polo|\btank\b|sweater|singlet|\bvest\b|crewneck|kaos|baju|jaket|kemeja|pullover|windbreaker|anorak|parka|sweatshirt|longsleeve|flannel|cardigan|blouse|dress|tun[ik]"),
    ("Celana", r"\bpants?\b|\bshorts?\b|jogger|legging|tights|trouser|jeans|skirt|celana|chino|denim|sweatpant|trackpant|cargo\s*pant|cargo\s*short|culotte|kulot|boardshort|trunks"),
]

# Urutan dari frasa paling spesifik ke umum
BRAND_PATTERNS = [
    ("New Balance", r"^(new balance|\bnb\b|mr530|u530|gr530|bb550|m1906|u1906|1906r|m2002|2002r|u9060|ml574|u740)\b"),
    ("Jordan", r"^(air jordan|jordan)\b"),
    ("Nike", r"^(nike|fx air|nocta|sb dunk|\bdunk\b|air force 1|air max|zoom vomero|\bvomero\b|\bkobe\b|air zoom|pegasus|cortez|blazer|vapormax)\b"),
    ("Adidas", r"^(adidas|yeezy|samba|sambarose|gazelle|handball spezial|adizero|ultraboost)\b"),
    ("Converse", r"^(converse|chuck 70|chuck taylor|run star)\b"),
    ("Puma", r"^(puma|speedcat|palermo)\b"),
    ("Asics", r"^(asics|onitsuka tiger|gel-kayano|gel-nyc|gel-1130|gt-2160)\b"),
    ("Salomon", r"^(salomon|xt-6|xt-4|acs pro)\b"),
    ("On", r"^(on cloud|on running|\bon\b|cloudmonster|cloudtilt|cloudswift|cloudsurfer|cloudrunner)\b"),
    ("Hoka", r"^(hoka one one|hoka|clifton|bondi|speedgoat)\b"),
    ("Under Armour", r"^(under armour|\bua\b)\b"),
    ("Reebok", r"^reebok\b"),
    ("Vans", r"^vans\b"),
    ("Skechers", r"^skechers\b"),
    ("Crocs", r"^crocs\b"),
    ("Diadora", r"^diadora\b"),
    ("Airwalk", r"^airwalk\b"),
    ("Brooks", r"^brooks\b"),
    ("Ellesse", r"^ellesse\b"),
    ("Timberland", r"^timberland\b"),
    ("Lacoste", r"^lacoste\b"),
    ("Levi's", r"^(levi'?s)\b"),
    ("Calvin Klein", r"^calvin klein\b"),
    ("Tommy Hilfiger", r"^tommy hilfiger\b"),
    ("Hush Puppies", r"^hush puppies\b"),
    ("Uniqlo", r"^uniqlo\b"),
    ("Fear of God Essentials", r"^(fear of god|essentials)\b"),
    ("Stussy", r"^(stussy|stüssy)\b"),
    ("Supreme", r"^supreme\b"),
    ("Kith", r"^kith\b"),
    ("Carhartt", r"^carhartt\b"),
    ("Satisfy", r"^satisfy\b"),
    ("Human Made", r"^human made\b"),
    ("Stone Island", r"^stone island\b"),
    ("ADLV", r"^(adlv|acme de la vie)\b"),
    ("Represent", r"^represent\b"),
    ("Palace", r"^palace\b"),
    ("Neighborhood", r"^neighborhood\b"),
    ("Off-White", r"^off[\s-]white\b"),
    ("Kenzo", r"^kenzo\b"),
    ("Marithe", r"^(marithe|marithé)\b"),
    ("Mardi Mercredi", r"^mardi\b"),
    ("Saucony", r"^saucony\b"),
    ("Mizuno", r"^mizuno\b"),
    ("Li-Ning", r"^li[\s-]?ning\b"),
    ("Yonex", r"^yonex\b"),
    ("Victor", r"^victor\b"),
    ("Ortuseight", r"^ortuseight\b"),
    ("Specs", r"^specs\b"),
    ("Mills", r"^mills\b"),
    ("Arc'teryx", r"^(arc'?teryx)\b"),
    ("Bandit", r"^bandit\b"),
    ("UVU", r"^uvu\b"),
    ("2XU", r"^2xu\b"),
    ("K-Swiss", r"^k[\.\- ]?swiss\b"),
    ("Jack Wills", r"^jack wills\b"),
    ("Nautica", r"^nautica\b"),
    ("Lotto", r"^lotto\b"),
    ("Anta", r"^anta\b"),
    ("Reef", r"^reef\b"),
    ("Teva", r"^teva\b"),
    ("Speedo", r"^speedo\b"),
    ("807 Garage", r"^807\b"),
]

BRAND_CANON = {b.lower(): b for b, _ in BRAND_PATTERNS}
BRAND_CANON.update({
    "adidas originals": "Adidas",
    "adidas performance": "Adidas",
    "adidas sportswear": "Adidas",
    "nike": "Nike",
    "air jordan": "Jordan",
    "on cloud": "On",
    "on running": "On",
    "hoka one one": "Hoka",
    "levis": "Levi's",
    "stüssy": "Stussy",
    "fear of god": "Fear of God Essentials",
    "essentials": "Fear of God Essentials",
    "carhartt wip": "Carhartt",
    "807": "807 Garage",
    "k.swiss": "K-Swiss",
    "k-swiss": "K-Swiss",
})

BAD_BRANDS = {"", "lainnya", "dunk", "sb", "air", "zoom", "fx", "mens", "womens", "unisex", "original", "zalora"}

def detect_brand(name, raw_brand=""):
    rb = " ".join((raw_brand or "").split()).strip()
    rlow = rb.lower()
    if rlow in BRAND_CANON:
        return BRAND_CANON[rlow]
    nl = " ".join((name or "").split()).lower()
    for canon, rx in BRAND_PATTERNS:
        if re.search(rx, nl):
            return canon
    if rb and rlow not in BAD_BRANDS:
        return rb.title() if (rb.isupper() or rb.islower()) else rb
    first = (name or "").split()
    return first[0].title() if first else "Lainnya"

def category(name, hint=None):
    n = (name or "").lower()
    # Tolak aksesoris non-fashion utama jika tidak ada hint eksplisit
    if re.search(r"\b(backpack|ransel|\bbag\b|\btas\b|wallet|dompet|\bsocks?\b|kaos kaki|\bcap\b|\bhat\b|topi|beanie|lanyard|keychain|shoe care|cleaner|insole|bottle|tumbler|ball|bola|racket|raket|goggle|watch|jam tangan)\b", n):
        return None
    for cat, rx in CATS:
        if re.search(rx, n):
            return cat
    return hint

def rp(s):
    m = re.findall(r"([\d]+(?:[.,]\d{3})+|\d+)", (s or "").replace("Rp", ""))
    return int(re.sub(r"[.,]", "", m[0])) if m else None

def finish(price, retail):
    if not retail or retail <= price:
        retail = price
    return retail, round((retail - price) * 100 / retail)

def item_key(it):
    u = (it.get("url") or "").rstrip("/")
    # Sports Station memakai URL kategori bersama; gunakan nama produk sebagai kunci unik lintas versi
    if "sportsstation.id" in u:
        return "ss|" + " ".join((it.get("name") or "").lower().split())
    return u or it.get("sku") or (" ".join((it.get("name") or "").lower().split()))

def save(store, items, merge_old=True):
    """Simpan hasil scrape. Gabungkan dengan data lama tanpa duplikat jika ada halaman yang sempat timeout."""
    path = os.path.join(DATA, store + ".json")
    if not items:
        print(f"[{store}] 0 produk, data lama dipertahankan")
        return False
    by_key = {}
    if merge_old and os.path.exists(path):
        try:
            for it in json.load(open(path)):
                by_key[item_key(it)] = it
        except Exception:
            by_key = {}
    for it in items:
        by_key[item_key(it)] = it
    final = list(by_key.values())
    with open(path, "w") as f:
        json.dump(final, f, ensure_ascii=False)
    print(f"[{store}] {len(items)} ditarik -> {len(final)} unik tersimpan")
    return True

def merge():
    seen_keys = {}
    for p in sorted(glob.glob(os.path.join(DATA, "*.json"))):
        for it in json.load(open(p)):
            cat = category(it.get("name", ""), it.get("category"))
            if not cat:
                continue
            it["category"] = cat
            it["brand"] = detect_brand(it.get("name", ""), it.get("brand", ""))
            seen_keys[it.get("seller", "") + "|" + item_key(it)] = it
    items = list(seen_keys.values())
    with open(os.path.join(HERE, "..", "products.js"), "w") as f:
        f.write("// Digabung otomatis oleh scraper/common.py dari scraper/data/*.json\n")
        f.write("window.UPDATED = " + json.dumps(time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())) + ";\n")
        f.write("window.PRODUCTS = " + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("total gabungan", len(items))

if __name__ == "__main__":
    merge()
