#!/bin/bash
set -euo pipefail

RPC_URL="${POS_RPC_URL:-http://localhost:26657}"

STATUS=$(curl -s "${RPC_URL}/status" | jq -r '.result.node_info')

echo "${STATUS}"
