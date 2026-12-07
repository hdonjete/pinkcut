#!/usr/bin/env bash
# One-time setup of PinkCut AI on an Ubuntu/Debian VPS. Safe to run again.
#
#   Usage (as root):  bash setup-server.sh [yourdomain.com]
#
# With a domain or subdomain (its DNS A record must already point to this server) the site
# is added next to any other Nginx sites, and HTTPS is set up. Other sites are not touched.
# Without a domain the site becomes the server's default site; this is refused if
# other websites already run on the server.
set -euo pipefail

DOMAIN="${1:-}"
REPO="https://github.com/hdonjete/pinkcut.git"
APP_DIR="/var/www/pinkcut"
SITE="/etc/nginx/sites-available/pinkcut"

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run as root (or with sudo)." >&2
  exit 1
fi

echo "==> Checking the server"
# Port 80 must be free or already used by Nginx (not Apache, LiteSpeed, a hosting panel, ...)
WEB_PROC=$(ss -ltnpH 'sport = :80' 2>/dev/null | grep -o 'users:(("[^"]*"' | head -1 | cut -d'"' -f2 || true)
if [ -n "$WEB_PROC" ] && [ "$WEB_PROC" != "nginx" ]; then
  echo "Port 80 is used by '$WEB_PROC', not Nginx. This script only works with Nginx," >&2
  echo "so it stopped without changing anything. Set the site up in '$WEB_PROC' instead." >&2
  exit 1
fi
# Without a domain this site would take over the server's IP: refuse if other sites exist
if [ -z "$DOMAIN" ] && [ -d /etc/nginx/sites-enabled ]; then
  OTHERS=$(ls /etc/nginx/sites-enabled | grep -v -x -e default -e pinkcut || true)
  if [ -n "$OTHERS" ]; then
    echo "Other websites are configured on this server ($OTHERS)." >&2
    echo "Run again with a domain or subdomain, e.g.: bash setup-server.sh pinkcut.yourdomain.com" >&2
    exit 1
  fi
fi
# Never upgrade an existing Node.js: another app on the server may depend on it
NODE_MAJOR=$(command -v node >/dev/null && node -p 'process.versions.node.split(".")[0]' || echo none)
if [ "$NODE_MAJOR" != "none" ] && [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Node.js $(node -v) is installed, but building PinkCut needs Node 20 or newer." >&2
  echo "Not upgrading it, in case another app uses it. Install nvm and Node 22, then run again." >&2
  exit 1
fi

echo "==> Installing Nginx, Git and Node.js"
apt-get update -y
apt-get install -y nginx git curl ca-certificates
if [ "$NODE_MAJOR" = "none" ]; then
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
# A bare domain (example.com) also gets www.example.com; a subdomain does not
WWW=""
if [ -n "$DOMAIN" ] && [ "$(echo "$DOMAIN" | tr -cd '.' | wc -c)" -eq 1 ]; then
  WWW="www.$DOMAIN"
fi
if [ -n "$DOMAIN" ]; then
  SERVER_NAME="$DOMAIN $WWW"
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
  if [ -n "$WWW" ]; then
    $CERTBOT -d "$DOMAIN" -d "$WWW" || $CERTBOT -d "$DOMAIN"
    # One official address for search engines: send www to the bare domain
    if ! grep -q "send www to the bare domain" "$SITE"; then
      sed -i "0,/server_name $DOMAIN $WWW;/s||server_name $DOMAIN $WWW;\n\n    # One official address: send www to the bare domain\n    if (\$host = $WWW) {\n        return 301 https://$DOMAIN\$request_uri;\n    }|" "$SITE"
      nginx -t && systemctl reload nginx
    fi
  else
    $CERTBOT -d "$DOMAIN"
  fi
  echo "Done: https://$DOMAIN"
else
  echo "Done: http://$(curl -fsS -4 https://ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')"
fi
