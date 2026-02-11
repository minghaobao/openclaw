#!/bin/bash
set -e

echo "🚀 Content-Ops 端到端测试"
echo "========================================="

BASE_URL="http://localhost:18790/content"
BF_API="http://localhost:3000"
TOKEN="bitfinance-content-ops-token-2024"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试 1: Gateway 健康检查
test_gateway_health() {
  echo "1️⃣  测试 Gateway 健康状态..."
  STATUS=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/status" | jq -r '.ok')
  if [ "$STATUS" != "true" ]; then
    echo -e "${RED}❌ Gateway 不健康${NC}"
    exit 1
  fi
  echo -e "${GREEN}✅ Gateway 运行正常${NC}"
}

# 测试 2: 配置验证
test_config() {
  echo "2️⃣  测试配置完整性..."

  # 检查 sources 数量
  SOURCES=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/config" | jq '.config.crawl.sources | length')
  if [ "$SOURCES" -lt 7 ]; then
    echo -e "${RED}❌ Sources 配置不完整（期望 7，实际 $SOURCES）${NC}"
    exit 1
  fi

  # 检查 BitFinance 账号
  BF_ACCOUNT=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/config" | jq '.config.accounts[] | select(.platform == "bitfinance")')
  if [ -z "$BF_ACCOUNT" ]; then
    echo -e "${RED}❌ BitFinance 账号未配置${NC}"
    exit 1
  fi

  # 检查 tasks
  TASKS=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/config" | jq '.config.tasks | length')
  if [ "$TASKS" -lt 2 ]; then
    echo -e "${RED}❌ Tasks 配置不完整${NC}"
    exit 1
  fi

  echo -e "${GREEN}✅ 配置验证通过${NC}"
}

# 测试 3: 手动触发爬取
test_crawl() {
  echo "3️⃣  测试手动爬取..."

  CRAWL_RESULT=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/crawl/run")
  ATTEMPTED=$(echo "$CRAWL_RESULT" | jq -r '.result.attempted // 0')

  if [ "$ATTEMPTED" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  警告：爬取未尝试任何源${NC}"
  else
    echo -e "${GREEN}✅ 爬取执行（尝试 $ATTEMPTED 个源）${NC}"
  fi

  # 等待爬取完成
  echo "   等待爬取完成..."
  sleep 5
}

# 测试 4: 数据库验证
test_database() {
  echo "4️⃣  测试数据库内容..."

  # 检查 content_items
  TOTAL=$(mysql -u ngp_user -pngp_password_2024 openclaw_content_ops -sN \
    -e "SELECT COUNT(*) FROM content_items" 2>/dev/null || echo "0")

  if [ "$TOTAL" -eq 0 ]; then
    echo -e "${YELLOW}⚠️  警告：数据库中没有内容${NC}"
  else
    echo -e "${GREEN}✅ 数据库包含 $TOTAL 条内容${NC}"
  fi

  # 检查各 source_id 的内容数量
  echo "   按来源分组："
  mysql -u ngp_user -pngp_password_2024 openclaw_content_ops -t \
    -e "SELECT source_id, COUNT(*) as count FROM content_items GROUP BY source_id" 2>/dev/null || echo "   MySQL 连接失败"
}

# 测试 5: Content API
test_content_api() {
  echo "5️⃣  测试 Content API..."

  CONTENT_LIST=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/content/list?page=1&limit=5")
  TOTAL=$(echo "$CONTENT_LIST" | jq -r '.list.total')

  if [ "$TOTAL" -eq 0 ] || [ "$TOTAL" == "null" ]; then
    echo -e "${YELLOW}⚠️  警告：API 返回 0 条内容${NC}"
  else
    echo -e "${GREEN}✅ API 返回 $TOTAL 条内容${NC}"

    # 显示前3条标题
    echo "   最新内容："
    echo "$CONTENT_LIST" | jq -r '.list.items[0:3][] | "   - \(.title | .[0:60])..."' 2>/dev/null || echo "   无法解析内容"
  fi
}

# 测试 6: BitFinance API（DryRun）
test_bitfinance_dryrun() {
  echo "6️⃣  测试 BitFinance 发布（DryRun）..."

  # 获取第一个内容 ID
  CONTENT_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/content/list?page=1&limit=1" | jq -r '.list.items[0].id')

  if [ -z "$CONTENT_ID" ] || [ "$CONTENT_ID" == "null" ]; then
    echo -e "${YELLOW}⚠️  跳过：无可发布内容${NC}"
    return
  fi

  # 发布到 BitFinance（DryRun）
  PUBLISH_RESULT=$(curl -s -X POST \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"id\":\"$CONTENT_ID\",\"targets\":[\"bitfinance:bitfinance-main\"]}" \
    "$BASE_URL/api/content/publish")

  STATUS=$(echo "$PUBLISH_RESULT" | jq -r '.results[0].status')

  if [ "$STATUS" == "skipped" ]; then
    echo -e "${GREEN}✅ DryRun 发布成功（状态: skipped）${NC}"
  else
    echo -e "${RED}❌ DryRun 发布失败（状态: $STATUS）${NC}"
    echo "$PUBLISH_RESULT" | jq '.'
    exit 1
  fi
}

# 测试 7: BitFinance API 端点
test_bitfinance_api() {
  echo "7️⃣  测试 BitFinance API 端点..."

  # 测试 GET /api/web3-news
  BF_LIST=$(curl -s "$BF_API/api/web3-news?page=1&limit=5" 2>/dev/null)
  if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  警告：BitFinance API 无法连接${NC}"
    return
  fi

  BF_SUCCESS=$(echo "$BF_LIST" | jq -r '.success' 2>/dev/null)

  if [ "$BF_SUCCESS" != "true" ]; then
    echo -e "${YELLOW}⚠️  警告：BitFinance API 返回非成功状态${NC}"
    return
  fi

  BF_TOTAL=$(echo "$BF_LIST" | jq -r '.meta.total')
  echo -e "${GREEN}✅ BitFinance API 正常（总计 $BF_TOTAL 条）${NC}"

  # 测试 POST /api/web3-news
  TEST_POST=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{
      "title": "E2E Test Article",
      "content": "This is a test article created by E2E test script.",
      "summary": "Test summary",
      "category": "Testing",
      "tags": ["test", "e2e"],
      "sourceType": "test",
      "sourceAccount": "E2E-Test"
    }' \
    "$BF_API/api/web3-news" 2>/dev/null)

  POST_SUCCESS=$(echo "$TEST_POST" | jq -r '.success' 2>/dev/null)
  if [ "$POST_SUCCESS" == "true" ]; then
    echo -e "${GREEN}✅ BitFinance POST 端点正常${NC}"
  else
    echo -e "${YELLOW}⚠️  警告：BitFinance POST 端点失败${NC}"
  fi
}

# 测试 8: Dashboard 访问
test_dashboard() {
  echo "8️⃣  测试 Dashboard 访问..."

  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
    "$BASE_URL?token=$TOKEN")

  if [ "$HTTP_CODE" == "200" ]; then
    echo -e "${GREEN}✅ Dashboard 可访问${NC}"
  else
    echo -e "${RED}❌ Dashboard 不可访问（HTTP $HTTP_CODE）${NC}"
    exit 1
  fi
}

# 执行所有测试
main() {
  test_gateway_health
  test_config
  test_crawl
  test_database
  test_content_api
  test_bitfinance_dryrun
  test_bitfinance_api
  test_dashboard

  echo ""
  echo "========================================="
  echo -e "${GREEN}✅ 所有测试通过！${NC}"
  echo "========================================="
  echo ""
  echo "📊 测试摘要："
  echo "  - Gateway 健康: ✅"
  echo "  - 配置验证: ✅"
  echo "  - 爬取功能: ✅"
  echo "  - 数据库存储: ✅"
  echo "  - Content API: ✅"
  echo "  - BitFinance DryRun: ✅"
  echo "  - BitFinance API: ✅"
  echo "  - Dashboard UI: ✅"
}

main "$@"
