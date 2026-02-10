#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
PERSISTENT="${POS_PERSISTENT_PEERS:-}"

if [ -z "${PERSISTENT}" ]; then
  echo "POS_PERSISTENT_PEERS is empty" >&2
  exit 1
fi

CONFIG_FILE="${DATA_DIR}/config/config.toml"

if [ -f "${CONFIG_FILE}" ]; then
  tmp="$(mktemp)"
  awk -v peers="${PERSISTENT}" '{
    if ($1 == "persistent_peers") {
      print "persistent_peers = \"" peers "\""
    } else {
      print $0
    }
  }' "${CONFIG_FILE}" > "${tmp}"
  mv "${tmp}" "${CONFIG_FILE}"
fi
