#!/usr/bin/env bash
# Sync ruleos-dou extension to a remote server and restart the gateway.
# Usage: RULEOS_DOU_SERVER=root@159.198.44.136 ./scripts/deploy-ruleos-dou-to-server.sh
#    or: ./scripts/deploy-ruleos-dou-to-server.sh root@159.198.44.136

set -e
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SERVER="${RULEOS_DOU_SERVER:-${1:-}}"
EXT_ID="ruleos-dou"
REMOTE_EXT_DIR="/root/.openclaw/extensions/${EXT_ID}"

if [[ -z "$SERVER" ]]; then
  echo "Usage: RULEOS_DOU_SERVER=user@host $0   OR   $0 user@host"
  exit 1
fi

echo "Syncing extensions/${EXT_ID} to ${SERVER}:${REMOTE_EXT_DIR}"
rsync -av --delete \
  --exclude node_modules \
  --exclude '*.test.ts' \
  --exclude '__tests__' \
  --exclude '.git' \
  "$REPO_ROOT/extensions/${EXT_ID}/" \
  "$SERVER:${REMOTE_EXT_DIR}/"

echo "Installing deps and restarting gateway on server..."
ssh "$SERVER" "cd ${REMOTE_EXT_DIR} && npm install --omit=dev && pkill -9 -f openclaw-gateway || true; nohup openclaw gateway run --bind loopback --port 18789 --force > /tmp/openclaw-gateway.log 2>&1 &"
echo "Done. Gateway restarted on $SERVER."
