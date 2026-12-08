#!/usr/bin/env bash
# Pull the latest code from GitHub and rebuild the site, with no downtime.
#
#   Usage (on the server):  bash /var/www/pinkcut/deploy/update.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR"

if [ "${1:-}" != "--no-pull" ]; then
  git pull --ff-only
fi

npm ci --no-audit --no-fund
# Build into a new folder, then swap it in, so the live site never has missing files
rm -rf dist-new
npx vite build --outDir dist-new --emptyOutDir
node scripts/seo-build.mjs dist-new   # per-page SEO tags, sitemap.xml, robots.txt
# Keep the previous builds' page files for 7 days, so tabs opened before this
# deploy can still load them (otherwise they would show a blank screen)
if [ -d dist/assets ]; then
  cp -rpn dist/assets/. dist-new/assets/
  find dist-new/assets -type f -mtime +7 -delete
fi
rm -rf dist-old
[ -d dist ] && mv dist dist-old
mv dist-new dist
rm -rf dist-old

echo "Site updated: $(git log -1 --format='%h %s')"

# Background removal service: reinstall only if it is installed and its files changed
if [ -f /etc/systemd/system/pinkcut-ai.service ]; then
  if ! cmp -s server/app.py /opt/pinkcut-ai/app.py \
    || ! cmp -s server/requirements.txt /opt/pinkcut-ai/requirements.txt \
    || ! cmp -s server/pinkcut-ai.service /etc/systemd/system/pinkcut-ai.service; then
    bash server/install.sh
  fi
fi
