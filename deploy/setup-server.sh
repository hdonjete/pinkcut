#!/usr/bin/env bash
# One-time setup of PinkCut AI on an Ubuntu/Debian VPS. Safe to run again.
#
#   Usage (as root):  bash setup-server.sh [yourdomain.com]
#
# Without a domain the site is served at http://<server-ip>.
# With a domain (its DNS A record must already point to this server) HTTPS is set up too.
set -euo pipefail

DOMAIN="${1:-}"
REPO="https://github.com/hdonjete/pinkcut.git"
APP_DIR="/var/www/pinkcut"
SITE="/etc/nginx/sites-available/pinkcut"

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (or with sudo)." >&2
  exit 1
fi

echo "==> Installing Nginx, Git and Node.js"
apt-get update -y
apt-get install -y nginx git curl ca-certificates
NODE_MAJOR=$(command -v node >/dev/null && node -p 'process.versions.node.split(".")[0]' || echo 0)
if [ "$NODE_MAJOR" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

echo "==> Getting the code"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" pull --ff-only
else
  git clone "$REPO" "$APP_DIR"
fi

echo "==> Building"
bash "$APP_DIR/deploy/update.sh" --no-pull

echo "==> Configuring Nginx"
if [ -n "$DOMAIN" ]; then
  SERVER_NAME="$DOMAIN www.$DOMAIN"
else
  # No domain: make this the server's default site (replaces Nginx's welcome page)
  SERVER_NAME="_"
  rm -f /etc/nginx/sites-enabled/default
fi
sed -e "s|__SERVER_NAME__|$SERVER_NAME|" -e "s|__ROOT__|$APP_DIR/dist|" "$APP_DIR/deploy/nginx.conf" > "$SITE"
if [ -z "$DOMAIN" ]; then
  sed -i "s|listen 80;|listen 80 default_server;|; s|listen \[::\]:80;|listen [::]:80 default_server;|" "$SITE"
fi
ln -sf "$SITE" /etc/nginx/sites-enabled/pinkcut
nginx -t
systemctl enable --now nginx
systemctl reload nginx

# Open the firewall if ufw is active
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 'Nginx Full'
fi

if [ -n "$DOMAIN" ]; then
  echo "==> Setting up HTTPS for $DOMAIN"
  apt-get install -y certbot python3-certbot-nginx
  CERTBOT="certbot --nginx --non-interactive --agree-tos --register-unsafely-without-email --redirect"
  # www is optional: fall back to the bare domain if www has no DNS record
  $CERTBOT -d "$DOMAIN" -d "www.$DOMAIN" || $CERTBOT -d "$DOMAIN"
  echo "Done: https://$DOMAIN"
else
  echo "Done: http://$(curl -fsS -4 https://ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
fi
