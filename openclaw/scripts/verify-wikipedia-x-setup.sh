#!/bin/bash

set -e

echo "🔍 Wikipedia → X 配置验证"
echo "========================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

CONFIG_FILE="/passinger/projects/ClawdBot/extensions/content-ops/config.wikipedia-to-x.json"
PASSED=0
FAILED=0

# 检查函数
check() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $1"
        ((FAILED++))
    fi
}

# 1. 检查配置文件
echo -e "${BLUE}1. 检查配置文件${NC}"
[ -f "$CONFIG_FILE" ]
check "配置文件存在"

# 2. 检查 JSON 格式
echo -e "${BLUE}2. 验证 JSON 格式${NC}"
jq empty "$CONFIG_FILE" 2>/dev/null
check "JSON 格式正确"

# 3. 检查必填字段
echo -e "${BLUE}3. 检查必填字段${NC}"

MYSQL_URL=$(jq -r '.mysql.baseUrl' "$CONFIG_FILE")
[ "$MYSQL_URL" != "null" ] && [ "$MYSQL_URL" != "mysql://root:password@localhost:3306" ]
check "MySQL baseUrl 已配置"

MYSQL_DB=$(jq -r '.mysql.database' "$CONFIG_FILE")
[ "$MYSQL_DB" != "null" ] && [ "$MYSQL_DB" != "" ]
check "MySQL database 已配置"

AUTH_TOKEN=$(jq -r '.http.authToken' "$CONFIG_FILE")
[ "$AUTH_TOKEN" != "null" ] && [ "$AUTH_TOKEN" != "your-secure-token-here" ]
check "Dashboard authToken 已配置"

X_TOKEN=$(jq -r '.accounts[0].credentials.accessToken' "$CONFIG_FILE")
[ "$X_TOKEN" != "null" ] && [ "$X_TOKEN" != "YOUR_X_BEARER_TOKEN_HERE" ]
check "X Bearer Token 已配置"

# 4. 检查数据库连接
echo -e "${BLUE}4. 测试数据库连接${NC}"

# 解析 MySQL 连接信息
MYSQL_HOST=$(echo "$MYSQL_URL" | sed -E 's|mysql://[^@]*@([^:/]+).*|\1|')
MYSQL_PORT=$(echo "$MYSQL_URL" | sed -E 's|.*:([0-9]+)$|\1|')
MYSQL_USER=$(echo "$MYSQL_URL" | sed -E 's|mysql://([^:]+):.*|\1|')
MYSQL_PASS=$(echo "$MYSQL_URL" | sed -E 's|mysql://[^:]+:([^@]+)@.*|\1|')

if [ "$MYSQL_PORT" = "$MYSQL_URL" ]; then
    MYSQL_PORT="3306"
fi

# 测试连接
mysql -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u "$MYSQL_USER" -p"$MYSQL_PASS" -e "SELECT 1;" "$MYSQL_DB" &>/dev/null
check "MySQL 连接成功"

# 5. 检查数据库表
echo -e "${BLUE}5. 检查数据库表${NC}"

TABLES=$(mysql -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u "$MYSQL_USER" -p"$MYSQL_PASS" -D "$MYSQL_DB" -e "SHOW TABLES;" 2>/dev/null | wc -l)

if [ "$TABLES" -ge 6 ]; then
    echo -e "${GREEN}✓${NC} 数据库表已创建 ($((TABLES-1)) 张表)"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} 数据库表未创建或不完整"
    echo "   请运行: mysql -h $MYSQL_HOST -P $MYSQL_PORT -u $MYSQL_USER -p$MYSQL_PASS $MYSQL_DB < init-database.sql"
    ((FAILED++))
fi

# 6. 检查配置有效性
echo -e "${BLUE}6. 验证配置逻辑${NC}"

SOURCE_COUNT=$(jq '.crawl.sources | length' "$CONFIG_FILE")
[ "$SOURCE_COUNT" -gt 0 ]
check "至少有 1 个爬虫源 (当前: $SOURCE_COUNT)"

ACCOUNT_COUNT=$(jq '.accounts | length' "$CONFIG_FILE")
[ "$ACCOUNT_COUNT" -gt 0 ]
check "至少有 1 个发布账号 (当前: $ACCOUNT_COUNT)"

TASK_COUNT=$(jq '.tasks | length' "$CONFIG_FILE")
[ "$TASK_COUNT" -gt 0 ]
check "至少有 1 个自动化任务 (当前: $TASK_COUNT)"

# 7. 检查端口可用性
echo -e "${BLUE}7. 检查端口可用性${NC}"

PORT=$(jq -r '.http.server.port' "$CONFIG_FILE")
! netstat -tuln 2>/dev/null | grep -q ":$PORT "
check "端口 $PORT 可用"

# 8. 检查依赖
echo -e "${BLUE}8. 检查系统依赖${NC}"

command -v jq &>/dev/null
check "jq 已安装"

command -v mysql &>/dev/null
check "mysql 客户端已安装"

command -v curl &>/dev/null
check "curl 已安装"

# 总结
echo ""
echo "================================"
echo -e "验证完成: ${GREEN}$PASSED 通过${NC}, ${RED}$FAILED 失败${NC}"
echo "================================"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ 所有检查通过！可以开始测试了。${NC}"
    echo ""
    echo "下一步:"
    echo "1. 启动 Content-Ops 服务"
    echo "2. 访问 Dashboard: http://localhost:$PORT/content-ops?token=$AUTH_TOKEN"
    echo "3. 点击 'Run Crawl Now' 测试爬取"
    echo "4. 查看 Content 标签页检查爬取结果"
    echo "5. 测试发布功能（建议先使用 DryRun）"
    echo ""
    exit 0
else
    echo -e "${YELLOW}⚠ 发现 $FAILED 个问题，请修复后再继续。${NC}"
    echo ""
    echo "常见解决方案:"
    echo "1. 运行配置向导: ./scripts/setup-wikipedia-x.sh"
    echo "2. 初始化数据库: mysql ... < extensions/content-ops/init-database.sql"
    echo "3. 检查配置文件: cat $CONFIG_FILE | jq ."
    echo ""
    exit 1
fi
