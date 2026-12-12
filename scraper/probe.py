from playwright.sync_api import sync_playwright

URL = "https://www.sportsstation.id/converse.html"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    pg = b.new_page()
    pg.goto(URL, wait_until="networkidle", timeout=60000)
    pg.wait_for_timeout(3000)
    print("TITLE:", pg.title())
    print("LEN:", len(pg.content()))
    open("/tmp/ss_rendered.html", "w").write(pg.content())
    b.close()
