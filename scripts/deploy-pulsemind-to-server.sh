#!/usr/bin/env bash
# Deploy PulseMind website to remote server for pulsemind.my
# Usage: PULSEMIND_SERVER=root@159.198.44.136 ./scripts/deploy-pulsemind-to-server.sh
#    or: ./scripts/deploy-pulsemind-to-server.sh root@159.198.44.136

set -e
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WEBSITE_DIR="$REPO_ROOT/PulseMind/website"
OUT_DIR="$WEBSITE_DIR/out"
SERVER="${PULSEMIND_SERVER:-${1:-}}"
REMOTE_DIR="/var/www/pulsemind.my"
DOMAIN="pulsemind.my"

if [[ -z "$SERVER" ]]; then
  echo "Usage: PULSEMIND_SERVER=user@host $0   OR   $0 user@host"
  exit 1
fi

echo "Building PulseMind website..."
cd "$WEBSITE_DIR"
pnpm install --silent
pnpm build

if [[ ! -d "$OUT_DIR" ]]; then
  echo "Build failed: $OUT_DIR not found"
  exit 1
fi

echo "Syncing to ${SERVER}:${REMOTE_DIR}"
ssh "$SERVER" "mkdir -p $REMOTE_DIR"
rsync -av --delete "$OUT_DIR/" "$SERVER:${REMOTE_DIR}/"

echo "Configuring nginx for $DOMAIN..."
# Check if SSL cert exists; if not, use HTTP-only config first
if ssh "$SERVER" "test -f /etc/letsencrypt/live/pulsemind.my/fullchain.pem 2>/dev/null"; then
  echo "SSL cert found, creating HTTPS config..."
  ssh "$SERVER" "cat > /etc/nginx/sites-available/pulsemind.my" << NGINX_HTTPS
# HTTP -> redirect to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name pulsemind.my www.pulsemind.my;
    return 301 https://pulsemind.my\$request_uri;
}

# HTTPS - static site
server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name pulsemind.my www.pulsemind.my;
    root $REMOTE_DIR;
    index index.html;

    location / {
        try_files \$uri \$uri.html \$uri/ /index.html;
    }

    ssl_certificate /etc/letsencrypt/live/pulsemind.my/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pulsemind.my/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}
NGINX_HTTPS
else
  echo "SSL cert not found, creating HTTP-only config (run certbot on server for HTTPS)."
  ssh "$SERVER" "cat > /etc/nginx/sites-available/pulsemind.my" << NGINX_HTTP
server {
    listen 80;
    listen [::]:80;
    server_name pulsemind.my www.pulsemind.my;
    root $REMOTE_DIR;
    index index.html;
    location / {
        try_files \$uri \$uri.html \$uri/ /index.html;
    }
}
NGINX_HTTP
fi

echo "Enabling site and reloading nginx..."
ssh "$SERVER" "ln -sf /etc/nginx/sites-available/pulsemind.my /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx"

echo "If SSL cert is missing, on server run: certbot --nginx -d pulsemind.my -d www.pulsemind.my"
echo "Done. PulseMind website deployed at https://$DOMAIN"
