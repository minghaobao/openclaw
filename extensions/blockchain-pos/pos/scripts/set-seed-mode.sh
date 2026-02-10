#!/bin/bash
set -euo pipefail

DATA_DIR="/var/lib/ethermint"
CONFIG_FILE="${DATA_DIR}/config/config.toml"

if [ -f "${CONFIG_FILE}" ]; then
  tmp="$(mktemp)"
  awk '{
    if ($1 == "seed_mode") {
      print "seed_mode = true"
    } else {
      print $0
    }
  }' "${CONFIG_FILE}" > "${tmp}"
  mv "${tmp}" "${CONFIG_FILE}"
fi
