#!/bin/bash

# RuleOS DOU 端到端测试运行脚本

set -e

echo "🚀 RuleOS DOU 端到端测试"
echo "=========================="
echo ""

# 检查 .env.test 文件
if [ ! -f .env.test ]; then
    echo "❌ 未找到 .env.test 文件"
    echo ""
    echo "请先创建配置文件:"
    echo "  cp .env.test.example .env.test"
    echo "  然后编辑 .env.test,填入实际的钱包私钥等信息"
    echo ""
    exit 1
fi

# 加载环境变量
export $(cat .env.test | grep -v '^#' | xargs)

# 检查必需的环境变量
if [ -z "$WALLET_PRIVATE_KEY" ]; then
    echo "❌ 缺少 WALLET_PRIVATE_KEY 环境变量"
    echo "请在 .env.test 中设置钱包私钥"
    exit 1
fi

echo "✅ 环境配置加载成功"
echo ""

# 显示配置信息(隐藏私钥)
echo "📋 测试配置:"
echo "   RPC URL: ${RPC_URL:-https://dou-testnet.ruleos.com/rpc}"
echo "   钱包私钥: ${WALLET_PRIVATE_KEY:0:10}...${WALLET_PRIVATE_KEY: -4}"
if [ -n "$TEST_DOU_CODE" ]; then
    echo "   测试 DOU Code: $TEST_DOU_CODE"
fi
if [ -n "$TEST_TOKEN_ADDRESS" ]; then
    echo "   测试 Token: $TEST_TOKEN_ADDRESS"
fi
echo "   测试模式: ${TEST_MODE:-read}"
echo ""

# 询问是否继续
read -p "是否继续执行测试? (y/N) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "测试已取消"
    exit 0
fi

echo ""
echo "⏳ 正在执行测试..."
echo ""

# 运行测试
if command -v tsx &> /dev/null; then
    # 使用 tsx (更快)
    tsx test-e2e.ts
elif command -v ts-node &> /dev/null; then
    # 使用 ts-node
    ts-node test-e2e.ts
else
    # 使用 node + jiti
    node --loader jiti test-e2e.ts
fi

echo ""
echo "✨ 测试完成!"
