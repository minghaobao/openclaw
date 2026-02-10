#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
NODE_NAME="${POS_NODE_NAME:-node}"
CHAIN_ID="${POS_CHAIN_ID:-openclaw-pos-1}"

if [ ! -d "${DATA_DIR}/config" ]; then
  ethermintd init "${NODE_NAME}" --chain-id "${CHAIN_ID}" --home "${DATA_DIR}"
fi

cp -f /opt/pos/config/genesis.json "${DATA_DIR}/config/genesis.json"
cp -f /opt/pos/config/config.toml "${DATA_DIR}/config/config.toml"
cp -f /opt/pos/config/app.toml "${DATA_DIR}/config/app.toml"

if [ -n "${POS_SEEDS:-}" ]; then
  /opt/pos/add-seeds.sh
fi
if [ -n "${POS_PERSISTENT_PEERS:-}" ]; then
  /opt/pos/add-persistent-peers.sh
fi
