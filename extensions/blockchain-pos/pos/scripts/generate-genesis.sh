#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
CHAIN_ID="${POS_CHAIN_ID:-openclaw-pos-1}"
MONIKER="${POS_NODE_NAME:-validator}"
DENOM="${POS_DENOM:-aopenclaw}"
KEYRING="${POS_KEYRING_BACKEND:-test}"

/opt/pos/init-pos.sh

if ! ethermintd keys show "${MONIKER}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}" >/dev/null 2>&1; then
  ethermintd keys add "${MONIKER}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}"
fi

ADDRESS=$(ethermintd keys show "${MONIKER}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}" -a)

ethermintd add-genesis-account "${ADDRESS}" "1000000000000${DENOM}" --home "${DATA_DIR}"
ethermintd gentx "${MONIKER}" "1000000000${DENOM}" --chain-id "${CHAIN_ID}" --home "${DATA_DIR}" --keyring-backend "${KEYRING}"

echo "Genesis and gentx generated for ${MONIKER} (${ADDRESS})"
