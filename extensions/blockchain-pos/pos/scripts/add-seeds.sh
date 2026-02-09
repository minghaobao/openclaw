#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
SEEDS="${POS_SEEDS:-}"

if [ -z "${SEEDS}" ]; then
  echo "POS_SEEDS is empty" >&2
  exit 1
fi

CONFIG_FILE="${DATA_DIR}/config/config.toml"

if [ -f "${CONFIG_FILE}" ]; then
  tmp="$(mktemp)"
  awk -v seeds="${SEEDS}" '{
    if ($1 == "seeds") {
      print "seeds = \"" seeds "\""
    } else {
      print $0
    }
  }' "${CONFIG_FILE}" > "${tmp}"
  mv "${tmp}" "${CONFIG_FILE}"
fi
