#!/bin/bash

# RuleOS DOU 完整测试套件运行脚本
# 用法: ./run-all-tests.sh [unit|integration|e2e|all|coverage]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEST_TYPE="${1:-all}"
COLORS_RED='\033[0;31m'
COLORS_GREEN='\033[0;32m'
COLORS_YELLOW='\033[1;33m'
COLORS_BLUE='\033[0;34m'
COLORS_NC='\033[0m' # No Color

print_header() {
  echo -e "${COLORS_BLUE}════════════════════════════════════════${COLORS_NC}"
  echo -e "${COLORS_BLUE}$1${COLORS_NC}"
  echo -e "${COLORS_BLUE}════════════════════════════════════════${COLORS_NC}"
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

# Check dependencies
check_deps() {
  print_info "检查依赖..."

  if ! command -v pnpm &> /dev/null; then
    print_error "pnpm 未安装"
    exit 1
  fi

  if ! command -v node &> /dev/null; then
    print_error "Node.js 未安装"
    exit 1
  fi

  print_success "依赖检查通过"
  echo ""
}

# Install dependencies
install_deps() {
  print_header "安装依赖"
  cd "$SCRIPT_DIR"
  pnpm install
  echo ""
}

# Run unit tests
run_unit_tests() {
  print_header "运行单元测试"
  cd "$SCRIPT_DIR"
  pnpm test:unit || exit 1
  echo ""
}

# Run integration tests
run_integration_tests() {
  print_header "运行集成测试"
  cd "$SCRIPT_DIR"
  pnpm test:integration || exit 1
  echo ""
}

# Run E2E tests
run_e2e_tests() {
  print_header "运行 E2E 测试"
  cd "$SCRIPT_DIR"

  if [ -z "$LIVE" ]; then
    print_info "使用 mock 模式运行 E2E 测试（不连接真实网络）"
    print_info "要使用真实网络，运行: LIVE=1 ./run-all-tests.sh e2e"
  else
    print_info "使用真实网络模式运行 E2E 测试"
    check_wallet_config
  fi

  pnpm test:e2e || exit 1
  echo ""
}

# Check wallet configuration for live tests
check_wallet_config() {
  local wallet_path="${RULEOS_DOU_WALLET_PATH:-.test-wallet.json}"

  if [ ! -f "$wallet_path" ]; then
    print_error "找不到钱包文件: $wallet_path"
    print_info "请创建钱包文件或设置 RULEOS_DOU_WALLET_PATH 环境变量"
    exit 1
  fi

  print_success "钱包配置正确: $wallet_path"
}

# Generate coverage report
run_coverage() {
  print_header "生成测试覆盖率报告"
  cd "$SCRIPT_DIR"
  pnpm test:coverage || exit 1

  if [ -f "coverage/index.html" ]; then
    print_success "覆盖率报告已生成: coverage/index.html"
  fi
  echo ""
}

# Print summary
print_summary() {
  print_header "测试总结"

  if [ "$TEST_TYPE" = "all" ]; then
    echo "已运行的测试:"
    echo "  • 单元测试 (unit/)"
    echo "  • 集成测试 (integration/)"
    echo "  • E2E 测试 (e2e/)"
  else
    echo "已运行的测试:"
    echo "  • $TEST_TYPE"
  fi

  echo ""
  echo "测试配置:"
  echo "  • RPC URL: ${RULEOS_DOU_RPC_URL:=https://rpc-testnet.ruleos.com}"
  echo "  • API Base: ${RULEOS_DOU_API_BASE:=https://dou-testnet.ruleos.com}"
  echo "  • Chain ID: ${RULEOS_DOU_CHAIN_ID:=801}"
  echo ""

  print_success "所有测试通过!"
}

# Main
main() {
  check_deps
  install_deps

  case "$TEST_TYPE" in
    unit)
      run_unit_tests
      print_summary
      ;;
    integration)
      run_integration_tests
      print_summary
      ;;
    e2e)
      run_e2e_tests
      print_summary
      ;;
    coverage)
      run_unit_tests
      run_integration_tests
      run_coverage
      print_summary
      ;;
    all)
      run_unit_tests
      run_integration_tests
      run_e2e_tests
      print_summary
      ;;
    *)
      print_error "未知的测试类型: $TEST_TYPE"
      echo ""
      echo "用法: $0 [unit|integration|e2e|all|coverage]"
      echo ""
      echo "示例:"
      echo "  $0 unit          # 仅运行单元测试"
      echo "  $0 integration   # 仅运行集成测试"
      echo "  $0 e2e           # 仅运行 E2E 测试"
      echo "  $0 all           # 运行所有测试（默认）"
      echo "  $0 coverage      # 运行所有测试并生成覆盖率报告"
      echo ""
      echo "环境变量:"
      echo "  LIVE=1                        # 使用真实网络运行 E2E 测试"
      echo "  RULEOS_DOU_RPC_URL            # RPC 节点 URL"
      echo "  RULEOS_DOU_API_BASE           # API 基础 URL"
      echo "  RULEOS_DOU_WALLET_PATH        # 测试钱包文件路径"
      echo "  RULEOS_DOU_CHAIN_ID           # 区块链 Chain ID"
      exit 1
      ;;
  esac
}

main
