#!/bin/bash
set -e

echo "========================================"
echo "初始化Geth区块链节点"
echo "========================================"

# 数据目录
DATA_DIR="/root/.ethereum"
GENESIS_FILE="/root/genesis.json"
PASSWORD_FILE="/root/.password"

# 创建密码文件(用于解锁账户)
if [ ! -f "$PASSWORD_FILE" ]; then
    echo "changeme" > "$PASSWORD_FILE"
    chmod 600 "$PASSWORD_FILE"
    echo "✅ 密码文件已创建"
fi

# 检查是否已初始化
if [ ! -d "$DATA_DIR/geth" ]; then
    echo "📦 初始化创世块..."
    geth init --datadir "$DATA_DIR" "$GENESIS_FILE"
    echo "✅ 创世块初始化完成"
else
    echo "⚠️  数据目录已存在,跳过初始化"
fi

# 创建验证者账户(如果不存在)
ACCOUNT_FILE="$DATA_DIR/validator-account.txt"
if [ ! -f "$ACCOUNT_FILE" ]; then
    echo "🔑 创建验证者账户..."
    ACCOUNT=$(geth account new --datadir "$DATA_DIR" --password "$PASSWORD_FILE" 2>&1 | grep -oP '(?<=Public address of the key:   )0x[a-fA-F0-9]{40}')
    echo "$ACCOUNT" > "$ACCOUNT_FILE"
    echo "✅ 验证者账户已创建: $ACCOUNT"
else
    ACCOUNT=$(cat "$ACCOUNT_FILE")
    echo "✅ 使用现有验证者账户: $ACCOUNT"
fi

echo "========================================"
echo "初始化完成!"
echo "验证者地址: $ACCOUNT"
echo "数据目录: $DATA_DIR"
echo "========================================"
