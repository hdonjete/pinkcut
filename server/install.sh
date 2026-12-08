#!/usr/bin/env bash
# Installs or updates the PinkCut AI background removal service on the VPS.
# Run as root from the repo: bash server/install.sh
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
DEST=/opt/pinkcut-ai

id pinkcut-ai >/dev/null 2>&1 || useradd --system --home-dir "$DEST" --shell /usr/sbin/nologin pinkcut-ai
mkdir -p "$DEST/models"
cp "$SRC/app.py" "$SRC/requirements.txt" "$DEST/"

[ -x "$DEST/.venv/bin/python" ] || python3 -m venv "$DEST/.venv"
"$DEST/.venv/bin/pip" install -q --upgrade pip
"$DEST/.venv/bin/pip" install -q -r "$DEST/requirements.txt"

# Download the model now (as root), so the service itself can run read-only.
U2NET_HOME="$DEST/models" "$DEST/.venv/bin/python" -c "from rembg import new_session; new_session('ben3')" >/dev/null

chown -R root:root "$DEST"
chmod -R a+rX "$DEST"

cp "$SRC/pinkcut-ai.service" /etc/systemd/system/pinkcut-ai.service
systemctl daemon-reload
systemctl enable pinkcut-ai >/dev/null
systemctl restart pinkcut-ai

for i in $(seq 1 60); do
  if curl -fs http://127.0.0.1:7010/health >/dev/null; then
    echo "pinkcut-ai service is running"
    exit 0
  fi
  sleep 2
done
echo "pinkcut-ai service did not start; see: journalctl -u pinkcut-ai -n 50" >&2
exit 1
