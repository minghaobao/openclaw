#!/bin/bash
set -e

echo "========================================"
echo "启动Geth区块链节点"
echo "========================================"

DATA_DIR="/root/.ethereum"
PASSWORD_FILE="/root/.password"

# 读取验证者账户
if [ -f "$DATA_DIR/validator-account.txt" ]; then
    VALIDATOR_ACCOUNT=$(cat "$DATA_DIR/validator-account.txt")
    echo "✅ 验证者账户: $VALIDATOR_ACCOUNT"
else
    echo "❌ 错误: 找不到验证者账户"
    exit 1
fi

echo "========================================"
echo "启动Geth..."
echo "========================================"

# 启动Geth节点
exec geth \
  --datadir "$DATA_DIR" \
  --networkid 18789 \
  --http \
  --http.addr "0.0.0.0" \
  --http.port 8545 \
  --http.api "eth,net,web3,personal,admin,debug,txpool" \
  --http.corsdomain "*" \
  --http.vhosts "*" \
  --ws \
  --ws.addr "0.0.0.0" \
  --ws.port 8546 \
  --ws.api "eth,net,web3" \
  --ws.origins "*" \
  --port 30303 \
  --mine \
  --miner.threads 1 \
  --miner.etherbase "$VALIDATOR_ACCOUNT" \
  --unlock "$VALIDATOR_ACCOUNT" \
  --password "$PASSWORD_FILE" \
  --allow-insecure-unlock \
  --syncmode "full" \
  --gcmode "archive" \
  --verbosity 3
