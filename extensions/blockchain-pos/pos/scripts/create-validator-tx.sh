#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
CHAIN_ID="${POS_CHAIN_ID:-openclaw-pos-1}"
MONIKER="${POS_NODE_NAME:-validator}"
DENOM="${POS_DENOM:-aopenclaw}"
KEYRING="${POS_KEYRING_BACKEND:-test}"

if ! ethermintd keys show "${MONIKER}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}" >/dev/null 2>&1; then
  ethermintd keys add "${MONIKER}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}"
fi

ethermintd gentx "${MONIKER}" "1000000000${DENOM}" --chain-id "${CHAIN_ID}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}"
