#!/bin/bash
set -euo pipefail

ROLE="${POS_NODE_ROLE:-validator}"
DATA_DIR="/var/lib/ethermint"

/opt/pos/init-pos.sh

case "${ROLE}" in
  seed)
    ethermintd start --home "${DATA_DIR}" --p2p.seed_mode true
    ;;
  validator|sentry)
    ethermintd start --home "${DATA_DIR}"
    ;;
  *)
    echo "unknown role: ${ROLE}" >&2
    exit 1
    ;;
esac
