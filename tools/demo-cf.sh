#!/usr/bin/env bash
# Bản demo cho người khác xem trước: https://demo.atg-esports-card.pages.dev. Database riêng (atg-esports-card-demo), dữ liệu giả, không đụng bản chính thức
# Chạy lại thì dữ liệu demo làm mới từ đầu
set -e
cd "$(dirname "$0")/.."
export CLOUDFLARE_ACCOUNT_ID=ea0657ea8fcaf2b059c2834f6176bbc9 WRANGLER_HIDE_BANNER=true
W=E:/Claude/Extension/wrangler/node_modules/wrangler/bin/wrangler.js; N=atg-esports-card-demo; MAIN=85d242ae-81dc-49de-8c4c-dc77288cd33d; D=$(mktemp -d); V=demo$(date +%H%M%S)
id() { node "$W" d1 list --json | node -e "const x=JSON.parse(require('fs').readFileSync(0)).find(d=>d.name==='$N');console.log(x?x.uuid:'')"; }
ID=$(id); [ -n "$ID" ] || { node "$W" d1 create $N > /dev/null; ID=$(id); }
[ -n "$ID" ] && [ "$ID" != $MAIN ] || { echo 'Chưa có database demo riêng, dừng'; exit 1; }
cp -r site functions "$D/"; cp tools/demo/atg.js "$D/functions/api/auth/atg.js"
printf 'name = "atg-esports-card"\npages_build_output_dir = "site"\ncompatibility_date = "2026-12-01"\n[vars]\nDEMO = "1"\n[[d1_databases]]\nbinding = "DB"\ndatabase_name = "%s"\ndatabase_id = "%s"\n' "$N" "$ID" > "$D/wrangler.toml"
node tools/demo/hat-giong.mjs > "$D/hat-giong.sql"; cp db/schema.sql "$D/"
cd "$D"; ! grep -q $MAIN wrangler.toml
# Bộ đệm Cloudflare dùng chung cho cả tên miền: demo phải có khóa riêng, nếu không chợ của demo và của web thật lẫn vào nhau
sed -i 's#https://dem\.atg#https://dem-demo.atg#' functions/_lib/keep.js; grep -q 'https://dem-demo\.atg' functions/_lib/keep.js
node "$W" d1 execute $N --remote --yes --file schema.sql > /dev/null; node "$W" d1 execute $N --remote --yes --file hat-giong.sql > /dev/null; rm hat-giong.sql schema.sql
sed -i "s/?v=dev/?v=$V/g" site/index.html site/*.js; sed -i 's/<h1>Esports Card/<h1>Card DEMO/; s/<title>/<title>DEMO · /' site/index.html
node "$W" pages deploy --project-name atg-esports-card --branch demo --commit-dirty=true
rm -rf "$D"
