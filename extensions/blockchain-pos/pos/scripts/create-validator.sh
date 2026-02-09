#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
MONIKER="${POS_NODE_NAME:-validator}"
CHAIN_ID="${POS_CHAIN_ID:-openclaw-pos-1}"

if ! ethermintd keys show "${MONIKER}" --home "${DATA_DIR}" >/dev/null 2>&1; then
  ethermintd keys add "${MONIKER}" --home "${DATA_DIR}" --keyring-backend test
fi

echo "Validator key created for ${MONIKER} on chain ${CHAIN_ID}."
