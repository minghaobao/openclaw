#!/bin/bash

# RuleOS DOU 完整功能测试脚本
# 运行所有 API 和智能合约功能测试

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COLORS_RED='\033[0;31m'
COLORS_GREEN='\033[0;32m'
COLORS_YELLOW='\033[1;33m'
COLORS_BLUE='\033[0;34m'
COLORS_NC='\033[0m' # No Color

print_header() {
  echo -e "${COLORS_BLUE}╔════════════════════════════════════════════════════════════════════╗${COLORS_NC}"
  echo -e "${COLORS_BLUE}║${COLORS_NC} $1 ${COLORS_BLUE}║${COLORS_NC}"
  echo -e "${COLORS_BLUE}╚════════════════════════════════════════════════════════════════════╝${COLORS_NC}"
}

print_success() {
  echo -e "${COLORS_GREEN}✓ $1${COLORS_NC}"
}

print_error() {
  echo -e "${COLORS_RED}✗ $1${COLORS_NC}"
}

print_info() {
  echo -e "${COLORS_YELLOW}ℹ $1${COLORS_NC}"
}

print_section() {
  echo ""
  echo -e "${COLORS_BLUE}───────────────────────────────────────────────────────────────────${COLORS_NC}"
  echo -e "${COLORS_BLUE}$1${COLORS_NC}"
  echo -e "${COLORS_BLUE}───────────────────────────────────────────────────────────────────${COLORS_NC}"
}

# Check if wallet file exists
check_wallet() {
  local wallet_path="${RULEOS_DOU_WALLET_PATH:-.test-wallet.json}"

  if [ ! -f "$wallet_path" ]; then
    print_error "找不到钱包文件: $wallet_path"
    print_info "请创建钱包文件或设置 RULEOS_DOU_WALLET_PATH 环境变量"
    exit 1
  fi

  print_success "钱包配置正确: $wallet_path"
}

# Main test execution
main() {
  print_header "RuleOS DOU 完整功能测试"

  cd "$SCRIPT_DIR"

  print_section "预检查"

  # Check dependencies
  if ! command -v node &> /dev/null; then
    print_error "Node.js 未安装"
    exit 1
  fi
  print_success "Node.js 已安装"

  if ! command -v npx &> /dev/null; then
    print_error "npx 未安装"
    exit 1
  fi
  print_success "npx 已安装"

  # Check wallet
  check_wallet

  # Install dependencies if needed
  if [ ! -d "node_modules" ]; then
    print_info "安装依赖..."
    pnpm install || npm install
    print_success "依赖安装完成"
  fi

  print_section "运行测试"

  # Run each test
  local tests=(
    "test-all-api-endpoints.ts"
    "test-smart-contract-functions.ts"
    "test-governance-and-voting.ts"
  )

  local passed=0
  local failed=0

  for test in "${tests[@]}"; do
    if [ -f "$test" ]; then
      print_info "运行: $test"
      echo ""

      if npx tsx "$test" 2>&1; then
        print_success "$test 通过"
        ((passed++))
      else
        print_error "$test 失败"
        ((failed++))
      fi

      echo ""
    else
      print_error "测试文件不存在: $test"
      ((failed++))
    fi
  done

  print_section "测试总结"

  echo ""
  echo "通过: $passed / $((passed + failed))"
  echo ""

  if [ $failed -eq 0 ]; then
    print_success "所有测试通过！"
    echo ""
    echo "✓ API 端点测试完成"
    echo "✓ 智能合约功能测试完成"
    echo "✓ 治理和投票功能测试完成"
    echo ""
    print_header "完整功能测试成功完成"
    return 0
  else
    print_error "$failed 个测试失败"
    echo ""
    echo "请检查上述错误信息"
    return 1
  fi
}

# Environment variables
echo "环境配置:"
echo "  RPC URL: ${RULEOS_DOU_RPC_URL:=https://rpc-testnet.ruleos.com}"
echo "  API Base: ${RULEOS_DOU_API_BASE:=https://dou-testnet.ruleos.com}"
echo "  Chain ID: ${RULEOS_DOU_CHAIN_ID:=801}"
echo "  Wallet Path: ${RULEOS_DOU_WALLET_PATH:=.test-wallet.json}"
echo ""

main
exit $?
