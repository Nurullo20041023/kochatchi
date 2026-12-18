#!/usr/bin/env bash
# KO'CHATCHI deploy: kochatchi.com (statik sayt) + api.kochatchi.com (node, 127.0.0.1:8005). Root sifatida:
#   bash /root/Project/kochatchi/deploy/deploy.sh            deploy
#   bash /root/Project/kochatchi/deploy/deploy.sh rollback   sayt: oldingi relizga qaytish
# 1. tekshiruv (node --check)
# 2. build -> /var/www/kochatchi/site/releases/<UTC>, API manzili qo'yiladi, current -> unga (5 tasi saqlanadi)
# 3. backend: env fayli (yo'q bo'lsa yaratiladi), systemd unit, restart, /health; xato bo'lsa sayt rollback
# 4. nginx (+ sertifikat tanlash), nginx -t, reload; xato bo'lsa oldingi konfig tiklanadi
# 5. lokal tekshiruv (haqiqiy SNI bilan)
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
WWW=/var/www/kochatchi/site
API_URL=https://api.kochatchi.com
API_PORT=8005
UNIT=kochatchi-api.service
ENV_FILE=/etc/kochatchi/kochatchi.env
NGINX_CONF=/etc/nginx/sites-available/kochatchi.conf
LE_DIR=/etc/letsencrypt/live/kochatchi.com
SELF_DIR=/etc/ssl/kochatchi
ID="$(date -u +%Y%m%dT%H%M%SZ)"
say() { printf '\n== %s\n' "$*"; }
switch_to() { ln -sfn "releases/$1" "$WWW/current.new" && mv -T "$WWW/current.new" "$WWW/current"; echo "current -> releases/$1"; }
previous_release() { ls -1dt "$WWW"/releases/*/ 2>/dev/null | xargs -n1 basename | grep -vx "$(basename "$(readlink "$WWW/current")")" | head -1; }

if [[ "${1:-}" == "rollback" ]]; then
  prev="$(previous_release)"
  [[ -n "$prev" ]] || { echo "no previous release in $WWW/releases"; exit 1; }
  switch_to "$prev"
  exit 0
fi

say "tests"
node --check "$REPO/server.cjs"
for f in "$REPO"/assets/js/*.js; do node --check "$f"; done
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' "$REPO/catalog-seed.json"
echo ok

say "build -> $WWW/releases/$ID"
install -d -m 0755 "$WWW/releases"
DEST="$WWW/releases/$ID"
mkdir "$DEST"
cp "$REPO/index.html" "$REPO/admin.html" "$DEST/"
( cd "$REPO" && tar --exclude='.keep' -cf - assets ) | tar -xf - -C "$DEST"
# Backend boshqa domenda: API manzili va server yaratadigan /content.js
printf '// deploy %s\nwindow.KC_API_BASE = "%s";\n' "$ID" "$API_URL" > "$DEST/assets/js/api-config.js"
sed -i "s#<script src=\"/content.js\"></script>#<script src=\"$API_URL/content.js\"></script>#" "$DEST/index.html"
grep -q "src=\"$API_URL/content.js\"" "$DEST/index.html" || { echo "! index.html: /content.js topilmadi"; rm -rf "$DEST"; exit 1; }
# Kesh: JS/CSS havolalariga reliz versiyasi
sed -i -E "s#((src|href)=\"/?assets/[^\"?]+\.(js|css))\"#\1?v=$ID\"#g" "$DEST/index.html" "$DEST/admin.html"
chmod -R a+rX "$DEST"
PREVIOUS="$(readlink "$WWW/current" 2>/dev/null | xargs -r basename || true)"
switch_to "$ID"
ls -1dt "$WWW"/releases/*/ | tail -n +6 | xargs -r rm -rf

say "backend ($UNIT, 127.0.0.1:$API_PORT)"
if [[ ! -s "$ENV_FILE" ]]; then
  install -d -m 0700 "$(dirname "$ENV_FILE")"
  ( umask 077; printf 'ADMIN_EMAIL=admin@kochatchi.com\nADMIN_PASSWORD=%s\n' "$(openssl rand -base64 18 | tr -d '/+=')" > "$ENV_FILE" )
  echo "! $ENV_FILE yaratildi (admin paroli shu faylda)"
fi
install -m 0644 "$REPO/deploy/systemd/$UNIT" "/etc/systemd/system/$UNIT"
systemctl daemon-reload
systemctl enable "$UNIT" >/dev/null
systemctl restart "$UNIT"
ok=""
for _ in $(seq 1 20); do
  if curl -fsS -m 2 "http://127.0.0.1:$API_PORT/health" 2>/dev/null | grep -q '"ok"'; then ok=1; break; fi
  sleep 0.5
done
if [[ -z "$ok" ]]; then
  echo "! $UNIT ishga tushmadi:"; journalctl -u "$UNIT" -n 20 --no-pager
  [[ -n "$PREVIOUS" ]] && switch_to "$PREVIOUS"
  exit 1
fi
echo "active, /health ok"

say "nginx"
if [[ -s "$LE_DIR/fullchain.pem" ]]; then
  CERT="$LE_DIR/fullchain.pem"; KEY="$LE_DIR/privkey.pem"
else  # birinchi deploy: certbot haqiqiysini bergunga qadar vaqtinchalik self-signed (Cloudflare Full rejimi qabul qiladi)
  install -d -m 0700 "$SELF_DIR"
  if [[ ! -s "$SELF_DIR/kochatchi.pem" ]]; then
    openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=kochatchi.com" \
      -addext "subjectAltName=DNS:kochatchi.com,DNS:www.kochatchi.com,DNS:api.kochatchi.com" \
      -keyout "$SELF_DIR/kochatchi.key" -out "$SELF_DIR/kochatchi.pem" 2>/dev/null
  fi
  CERT="$SELF_DIR/kochatchi.pem"; KEY="$SELF_DIR/kochatchi.key"
  echo "! Let's Encrypt sertifikati hali yo'q, $CERT ishlatilmoqda (DEPLOY.md: TLS)"
fi
install -d -m 0755 /var/www/certbot
install -m 0644 "$REPO/deploy/nginx/kochatchi-headers.conf" /etc/nginx/snippets/kochatchi-headers.conf
BACKUP="$(mktemp)"; [[ -f "$NGINX_CONF" ]] && cp "$NGINX_CONF" "$BACKUP" || : > "$BACKUP"
sed -e "s#__CERT__#$CERT#" -e "s#__KEY__#$KEY#" "$REPO/deploy/nginx/kochatchi.conf" > "$NGINX_CONF"
ln -sfn "$NGINX_CONF" /etc/nginx/sites-enabled/kochatchi.conf
if ! nginx -t 2>/dev/null; then
  echo "! nginx -t xato, oldingi $NGINX_CONF tiklanmoqda"
  if [[ -s "$BACKUP" ]]; then cp "$BACKUP" "$NGINX_CONF"; else rm -f "$NGINX_CONF" /etc/nginx/sites-enabled/kochatchi.conf; fi
  nginx -t; exit 1
fi
rm -f "$BACKUP"
systemctl reload nginx
sleep 2

say "check (lokal nginx)"
fail=0
check() {  # host path kutilgan_kod [matn]
  local body code
  body="$(curl -sk -m 10 -w '\n%{http_code}' --resolve "$1:443:127.0.0.1" "https://$1$2" || true)"
  code="${body##*$'\n'}"
  printf '%s  https://%s%s\n' "$code" "$1" "$2"
  [[ "$code" == "$3" ]] || fail=1
  [[ -z "${4:-}" || "$body" == *"$4"* ]] || { echo "   ! '$4' topilmadi"; fail=1; }
}
check kochatchi.com / 200 'id="landscape-projects"'
check kochatchi.com /admin 200 'id="login-layout"'
check kochatchi.com /assets/js/api-config.js 200 "$API_URL"
check api.kochatchi.com /health 200 '"ok"'
check api.kochatchi.com /api/catalog 200
check api.kochatchi.com /content.js 200 'KC_CONTENT'
check www.kochatchi.com / 301
[[ "$fail" == 0 ]] || { echo "! tekshiruvda xato bor (yuqoriga qarang)"; exit 1; }
echo "deploy ok: $ID"
