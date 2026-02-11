#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ADMIN_SCRIPT="${ROOT_DIR}/extensions/content-ops/scripts/claw-admin.ts"

LOG_DIR="${CLAWADMIN_LOG_DIR:-/tmp}"
CLAWADMIN_LOG="${CLAWADMIN_LOG:-${LOG_DIR}/clawAdmin.log}"
OPENCLAW_LOG="${OPENCLAW_LOG:-${LOG_DIR}/openclaw-gateway.log}"

mkdir -p "${LOG_DIR}"

BUN_BIN="${BUN_BIN:-bun}"
NODE_BIN="${NODE_BIN:-}"
ADMIN_RUNNER=()

resolve_node_bin() {
  if [ -n "${NODE_BIN}" ] && [ -x "${NODE_BIN}" ]; then
    return
  fi
  if command -v "node" >/dev/null 2>&1; then
    local node_path
    node_path="$(command -v node)"
    local major
    major="$("${node_path}" -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0)"
    if [ "${major}" -ge 22 ]; then
      NODE_BIN="${node_path}"
      return
    fi
  fi
  local nvm_root
  nvm_root="${HOME}/.nvm/versions/node"
  if [ -d "${nvm_root}" ]; then
    local candidate
    candidate="$(ls -d "${nvm_root}"/v22* 2>/dev/null | sort -V | tail -n 1 || true)"
    if [ -n "${candidate}" ] && [ -x "${candidate}/bin/node" ]; then
      NODE_BIN="${candidate}/bin/node"
    fi
  fi
}

resolve_node_bin

if command -v "${BUN_BIN}" >/dev/null 2>&1; then
  ADMIN_RUNNER=("${BUN_BIN}")
elif [ -n "${NODE_BIN}" ]; then
  ADMIN_RUNNER=("${NODE_BIN}" "--import" "tsx")
else
  echo "bun not found and Node >=22 unavailable. Install bun or Node 22+ to run clawAdmin." >&2
  exit 1
fi

OPENCLAW_CMD=()
if [ -n "${NODE_BIN}" ]; then
  OPENCLAW_CMD=("${NODE_BIN}" "${ROOT_DIR}/openclaw.mjs")
elif command -v "openclaw" >/dev/null 2>&1; then
  OPENCLAW_CMD=("openclaw")
elif command -v "pnpm" >/dev/null 2>&1; then
  OPENCLAW_CMD=("pnpm" "openclaw")
else
  echo "openclaw not found. Install openclaw or Node 22+ to run the gateway." >&2
  exit 1
fi

OPENCLAW_GATEWAY_PORT="${OPENCLAW_GATEWAY_PORT:-18789}"
OPENCLAW_ALLOW_UNCONFIGURED="${OPENCLAW_ALLOW_UNCONFIGURED:-0}"
OPENCLAW_ARGS=()
if [ "${OPENCLAW_ALLOW_UNCONFIGURED}" = "1" ]; then
  OPENCLAW_ARGS+=("--allow-unconfigured")
fi

nohup "${ADMIN_RUNNER[@]}" "${ADMIN_SCRIPT}" > "${CLAWADMIN_LOG}" 2>&1 &
CLAWADMIN_PID=$!
echo "clawAdmin started (pid ${CLAWADMIN_PID}), log: ${CLAWADMIN_LOG}"

echo "starting openclaw gateway..."
(CLAWADMIN_EXTERNAL="1" "${OPENCLAW_CMD[@]}" gateway --port "${OPENCLAW_GATEWAY_PORT}" "${OPENCLAW_ARGS[@]}" > "${OPENCLAW_LOG}" 2>&1) &
OPENCLAW_PID=$!
echo "openclaw started (pid ${OPENCLAW_PID}), log: ${OPENCLAW_LOG}"

wait "${OPENCLAW_PID}"
