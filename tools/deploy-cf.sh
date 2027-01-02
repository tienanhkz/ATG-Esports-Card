#!/usr/bin/env bash
# Thêm --bao-tri: đưa lên nhưng khóa mọi thao tác chơi, dùng lúc sửa database (chạy lại không có cờ này là mở)
# Đưa site/ và functions/ lên Cloudflare Pages (dự án atg-esports-card). Lần đầu trên máy mới: wrangler login
set -e
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo 'Còn thay đổi chưa commit'; exit 1; }
W=E:/Claude/Extension/wrangler/node_modules/wrangler/bin/wrangler.js; D=$(mktemp -d); V=$(git rev-parse --short=7 HEAD)
cp -r site functions wrangler.toml "$D/"; cd "$D"
sed -i "s/?v=dev/?v=$V/g" site/index.html site/*.js # như pages.yml
[ "$1" != --bao-tri ] || sed -i 's/^\[vars\]/[vars]\nBAOTRI = "1"/' wrangler.toml
CLOUDFLARE_ACCOUNT_ID=ea0657ea8fcaf2b059c2834f6176bbc9 node "$W" pages deploy --project-name atg-esports-card --branch main --commit-hash "$V" --commit-dirty=true
rm -rf "$D"
