#!/bin/sh
# Jalankan scraper di Mac, lalu kirim products.js ke GitHub.
export PATH="/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
cd /Users/rhndta/.gemini/antigravity/scratch/marketplace-ori/scraper || exit 1
python3 scrape_sportsstation.py || exit 1
cd .. || exit 1
git add products.js
git diff --cached --quiet && exit 0
git commit -qm "Update produk" && git push -q origin main
