#!/bin/sh
# Jalankan semua scraper di Mac, gabungkan ke products.js, lalu kirim ke GitHub.
export PATH="/usr/bin:/bin:/usr/local/bin:/opt/homebrew/bin"
cd /Users/rhndta/.gemini/antigravity/scratch/marketplace-ori/scraper || exit 1
for s in scrape_sportsstation.py scrape_footlocker.py scrape_kickavenue.py scrape_807garage.py scrape_zalora.py scrape_senikersku.py scrape_department.py; do
  python3 "$s" || echo "GAGAL: $s (data lama dipakai)"
done
python3 common.py || exit 1
cd .. || exit 1
git add products.js scraper/data
git diff --cached --quiet && exit 0
git commit -qm "Update katalog produk multi-toko" && git push -q origin main
