# KO‘CHATCHI — deploy (server)

| Qism | Manzil | Qayerda |
|---|---|---|
| Sayt (statik) | https://kochatchi.com (`www` → 301) | `/var/www/kochatchi/site/current` → `releases/<UTC>` (5 tasi saqlanadi) |
| Admin panel | https://kochatchi.com/admin | o'sha build (`admin.html`) |
| API | https://api.kochatchi.com | systemd `kochatchi-api` → `node server.cjs`, `127.0.0.1:8005` |
| Ma'lumot | — | `/var/lib/kochatchi/site.json` (katalog, matnlar, rasmlar, loyihalar) |
| Admin login | — | `/etc/kochatchi/kochatchi.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, chmod 600) |

Port 8005 — server port jadvali bo'yicha (`/root/.claude/CLAUDE.md`).

## Deploy

```bash
bash /root/Project/kochatchi/deploy/deploy.sh            # build + API restart + nginx + tekshiruv
bash /root/Project/kochatchi/deploy/deploy.sh rollback   # sayt: oldingi relizga qaytish
```

Skript takroriy ishga tushirishga xavfsiz. Bosqichlar:

1. `node --check` (server va barcha JS).
2. Build: `index.html`, `admin.html`, `assets/` → yangi reliz. Build paytida:
   `assets/js/api-config.js` → `window.KC_API_BASE = "https://api.kochatchi.com"`,
   `index.html` dagi `/content.js` → `https://api.kochatchi.com/content.js`, JS/CSS havolalariga `?v=<reliz>`.
   `current` atomik almashtiriladi.
3. Backend: env fayli yo'q bo'lsa tasodifiy parol bilan yaratiladi, unit o'rnatiladi, restart, `/health` kutiladi.
   API ko'tarilmasa — sayt oldingi relizga qaytariladi.
4. nginx: `deploy/nginx/kochatchi.conf` (+ `kochatchi-headers.conf` snippet), `nginx -t`, xato bo'lsa oldingi konfig tiklanadi.
5. Lokal nginx orqali tekshiruv (sayt, admin, API health/catalog/content.js, www redirect).

Faqat backend kodi o'zgarsa: `systemctl restart kochatchi-api` yetarli.

## Frontend ↔ backend

Sayt va API turli domenlarda. `server.cjs` muhit o'zgaruvchilari (`deploy/systemd/kochatchi-api.service`):

- `CORS_ORIGINS=https://kochatchi.com,https://www.kochatchi.com` — CORS (cookie bilan), preflight, POST uchun Origin tekshiruvi.
- `PUBLIC_URL=https://api.kochatchi.com` — `/media/...` rasm havolalari absolyut qaytadi.
- `SECURE_COOKIE=1`, `TRUST_PROXY=1` (login urinish limiti uchun `X-Real-IP`).
- `/health` — monitoring uchun yengil endpoint.
- `/api/partners` — saytdagi "Hamkorlar" bo'limi (faqat nashr qilinganlar; admin: Hamkorlar tabi). Logo
  `/media/partner/<id>?v=<versiya>` dan beriladi: versiya logo almashganda o'zgaradi, shuning uchun nashr qilingan
  logo uzoq keshlanadi (`immutable`); qoralama logosi faqat admin sessiyasi bilan ochiladi.

Admin sessiya cookie'si (`kc_session`, `SameSite=Strict`) `api.kochatchi.com` ga tegishli; kochatchi.com va
api.kochatchi.com bitta sayt (same-site) bo'lgani uchun brauzer uni yuboradi.

Lokal ishlatish o'zgarmagan: `start-local.cmd` / `ADMIN_PASSWORD=… node server.cjs` — `KC_API_BASE` bo'sh, hammasi bitta serverda.

## TLS

Cloudflare proxy ortida. Sertifikat: Let's Encrypt (webroot `/var/www/certbot`), bitta sertifikat
`/etc/letsencrypt/live/kochatchi.com` — kochatchi.com, www, api. Yangilash certbot timeri bilan,
`renewal-hooks/deploy/reload-nginx.sh` nginx'ni qayta yuklaydi. Sertifikat bo'lmasa deploy.sh vaqtinchalik
self-signed qo'yadi (`/etc/ssl/kochatchi`), keyin:

```bash
certbot certonly --webroot -w /var/www/certbot --cert-name kochatchi.com \
  -d kochatchi.com -d www.kochatchi.com -d api.kochatchi.com
bash deploy/deploy.sh
```

## Monitoring (status.nyrosoft.uz)

Manifest: `deploy/monitoring.json` (sayt: `/` + `id="landscape-projects"`; API: `/health` + systemd).

```bash
nyrosoft-status registry apply deploy/monitoring.json
nyrosoft-status registry validate
nyrosoft-status deploy-check kochatchi
```

## Zaxira

Barcha admin kontenti bitta faylda: `/var/lib/kochatchi/site.json`. Ko'chirishdan oldin shu faylni nusxalang.
Avvalgi (lokal) `data/site.json` bo'lsa: `systemctl stop kochatchi-api`, faylni `/var/lib/kochatchi/site.json`
ga ko'chiring (chmod 600), `systemctl start kochatchi-api`.
