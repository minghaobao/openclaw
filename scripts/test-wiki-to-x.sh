#!/bin/bash

set -e

echo "🚀 Wikipedia → X E2E Test"
echo "=========================="
echo ""

BASE_URL="http://0.0.0.0:18790/content"
TOKEN="test-token-12345"

# 1. 检查服务器状态
echo "1️⃣  Checking server status..."
STATUS=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/status" | jq -r '.ok')
if [ "$STATUS" != "true" ]; then
  echo "❌ Server not responding"
  exit 1
fi
echo "✅ Server is running"
echo ""

# 2. 触发手动爬取
echo "2️⃣  Triggering manual crawl..."
CRAWL_RESULT=$(curl -s -X POST -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/crawl/run")
echo "$CRAWL_RESULT" | jq '.'

ATTEMPTED=$(echo "$CRAWL_RESULT" | jq -r '.result.attempted')
FETCHED=$(echo "$CRAWL_RESULT" | jq -r '.result.fetched')
echo "📊 Attempted: $ATTEMPTED, Fetched: $FETCHED"
echo ""

# 3. 等待爬取完成
echo "3️⃣  Waiting for crawl to complete..."
sleep 5

# 4. 查询内容列表
echo "4️⃣  Fetching content list..."
CONTENT_LIST=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/content/list?page=1&limit=5")
echo "$CONTENT_LIST" | jq '.'

TOTAL=$(echo "$CONTENT_LIST" | jq -r '.list.total')
echo "📝 Total content items: $TOTAL"

if [ "$TOTAL" -eq "0" ]; then
  echo "❌ No content items found"
  exit 1
fi
echo ""

# 5. 获取第一个内容项 ID
CONTENT_ID=$(echo "$CONTENT_LIST" | jq -r '.list.items[0].id')
echo "5️⃣  Selected content ID: $CONTENT_ID"
echo ""

# 6. 查看内容详情
echo "6️⃣  Fetching content details..."
CONTENT_ITEM=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/api/content/item?id=$CONTENT_ID")
TITLE=$(echo "$CONTENT_ITEM" | jq -r '.item.title')
TEXT_LENGTH=$(echo "$CONTENT_ITEM" | jq -r '.item.text | length')
echo "📄 Title: $TITLE"
echo "📏 Text length: $TEXT_LENGTH characters"
echo ""

# 7. 执行 DryRun 发布
echo "7️⃣  Publishing (DryRun mode)..."
PUBLISH_RESULT=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"id\":\"$CONTENT_ID\",\"targets\":[\"x:x-test-dryrun\"]}" \
  "$BASE_URL/api/content/publish")
echo "$PUBLISH_RESULT" | jq '.'

PUBLISH_STATUS=$(echo "$PUBLISH_RESULT" | jq -r '.results[0].status')
if [ "$PUBLISH_STATUS" != "skipped" ]; then
  echo "❌ Expected 'skipped' status in DryRun, got: $PUBLISH_STATUS"
  exit 1
fi
echo "✅ DryRun publish successful (status: skipped)"
echo ""

# 8. 验证数据库记录
echo "8️⃣  Verifying database records..."
mysql -h 127.0.0.1 -P 3307 -u root -ptestpass123 content_ops_test <<SQL
SELECT 'Content Items:' as '', COUNT(*) as count FROM content_items;
SELECT 'Publish Results:' as '', COUNT(*) as count FROM publish_results;
SELECT 'Latest Publish:' as '', id, platform, status, error_message, created_at
FROM publish_results ORDER BY created_at DESC LIMIT 1;
SQL
echo ""

echo "✅ E2E Test completed successfully!"
echo ""
echo "Summary:"
echo "- Crawled: $FETCHED items"
echo "- Stored: $TOTAL items"
echo "- Published (DryRun): 1 item"
