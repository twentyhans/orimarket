import sys, urllib.request
from playwright.sync_api import sync_playwright

SITES = {
    "footlocker": "https://www.footlocker.id",
    "kickavenue": "https://kickavenue.com",
    "807garage": "https://807garage.com",
    "zalora": "https://www.zalora.co.id",
}
for n, u in SITES.items():
    print("=====", n)
    try:
        r = urllib.request.Request(u + "/robots.txt", headers={"User-Agent": "Mozilla/5.0"})
        t = urllib.request.urlopen(r, timeout=15).read().decode("utf8", "ignore")
        print("\n".join(t.splitlines()[:25]))
    except Exception as e:
        print("robots err", e)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    for n, u in SITES.items():
        pg = b.new_page()
        try:
            resp = pg.goto(u, wait_until="domcontentloaded", timeout=45000)
            pg.wait_for_timeout(4000)
            body = pg.inner_text("body")[:300].replace("\n", " ")
            print("#####", n, resp.status if resp else None, pg.title(), "|", body)
        except Exception as e:
            print("#####", n, "ERR", str(e)[:150])
        pg.close()
    b.close()
