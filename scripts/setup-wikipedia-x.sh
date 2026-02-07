#!/bin/bash

set -e

echo "🚀 Wikipedia → X 任务配置向导"
echo "================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 配置文件路径
CONFIG_FILE="/passinger/projects/ClawdBot/extensions/content-ops/config.wikipedia-to-x.json"
SCHEMA_FILE="/passinger/projects/ClawdBot/extensions/content-store-mysql/src/schema.ts"

# 检查配置文件是否存在
if [ ! -f "$CONFIG_FILE" ]; then
    echo -e "${RED}❌ 配置文件不存在: $CONFIG_FILE${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} 找到配置文件"
echo ""

# 步骤 1: 数据库配置
echo "📊 步骤 1: 数据库配置"
echo "===================="
echo ""
read -p "使用 Docker 启动 MySQL? (y/n) [默认: y]: " use_docker
use_docker=${use_docker:-y}

if [ "$use_docker" = "y" ]; then
    echo ""
    read -p "输入 MySQL root 密码 [默认: openclaw123]: " mysql_password
    mysql_password=${mysql_password:-openclaw123}

    read -p "输入数据库名 [默认: content_ops]: " mysql_database
    mysql_database=${mysql_database:-content_ops}

    read -p "输入 MySQL 端口 [默认: 3306]: " mysql_port
    mysql_port=${mysql_port:-3306}

    echo ""
    echo "启动 MySQL Docker 容器..."

    # 检查容器是否已存在
    if docker ps -a --format '{{.Names}}' | grep -q "^content-ops-mysql$"; then
        echo -e "${YELLOW}⚠ 容器 content-ops-mysql 已存在，删除旧容器...${NC}"
        docker rm -f content-ops-mysql
    fi

    docker run -d \
        --name content-ops-mysql \
        -e MYSQL_ROOT_PASSWORD="$mysql_password" \
        -e MYSQL_DATABASE="$mysql_database" \
        -p "$mysql_port:3306" \
        mysql:8.0

    echo -e "${GREEN}✓${NC} MySQL 容器启动成功"
    echo ""
    echo "等待 MySQL 启动... (15秒)"
    sleep 15

    # 更新配置文件中的数据库连接
    MYSQL_URL="mysql://root:$mysql_password@localhost:$mysql_port"

    echo ""
    echo "更新配置文件中的数据库连接..."
    # 使用临时文件更新 JSON
    jq ".mysql.baseUrl = \"$MYSQL_URL\" | .mysql.database = \"$mysql_database\"" "$CONFIG_FILE" > "$CONFIG_FILE.tmp"
    mv "$CONFIG_FILE.tmp" "$CONFIG_FILE"

    echo -e "${GREEN}✓${NC} 数据库配置已更新"
else
    echo ""
    read -p "输入 MySQL 主机 [默认: localhost]: " mysql_host
    mysql_host=${mysql_host:-localhost}

    read -p "输入 MySQL 端口 [默认: 3306]: " mysql_port
    mysql_port=${mysql_port:-3306}

    read -p "输入 MySQL 用户名 [默认: root]: " mysql_user
    mysql_user=${mysql_user:-root}

    read -sp "输入 MySQL 密码: " mysql_password
    echo ""

    read -p "输入数据库名 [默认: content_ops]: " mysql_database
    mysql_database=${mysql_database:-content_ops}

    MYSQL_URL="mysql://$mysql_user:$mysql_password@$mysql_host:$mysql_port"

    # 更新配置文件
    jq ".mysql.baseUrl = \"$MYSQL_URL\" | .mysql.database = \"$mysql_database\"" "$CONFIG_FILE" > "$CONFIG_FILE.tmp"
    mv "$CONFIG_FILE.tmp" "$CONFIG_FILE"

    echo -e "${GREEN}✓${NC} 数据库配置已更新"
fi

echo ""
echo "提示: 你需要手动运行数据库迁移脚本创建表结构"
echo "查看 schema 文件: $SCHEMA_FILE"
echo ""

# 步骤 2: Dashboard Token
echo "🔐 步骤 2: Dashboard 认证 Token"
echo "=============================="
echo ""
read -p "自动生成随机 Token? (y/n) [默认: y]: " auto_token
auto_token=${auto_token:-y}

if [ "$auto_token" = "y" ]; then
    # 生成随机 token
    if command -v openssl &> /dev/null; then
        TOKEN=$(openssl rand -hex 32)
    else
        TOKEN=$(cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 64 | head -n 1)
    fi

    echo "生成的 Token: $TOKEN"
else
    read -p "输入自定义 Token: " TOKEN
fi

# 更新配置文件
jq ".http.authToken = \"$TOKEN\"" "$CONFIG_FILE" > "$CONFIG_FILE.tmp"
mv "$CONFIG_FILE.tmp" "$CONFIG_FILE"

echo -e "${GREEN}✓${NC} Dashboard Token 已配置"
echo ""

# 步骤 3: X API 凭据
echo "🐦 步骤 3: X (Twitter) API 凭据"
echo "==============================="
echo ""
read -p "配置 X API? (y/n) [默认: y]: " config_x
config_x=${config_x:-y}

if [ "$config_x" = "y" ]; then
    echo ""
    echo "请访问 https://developer.twitter.com/en/portal/dashboard"
    echo "获取你的 Bearer Token"
    echo ""
    read -p "输入 X Bearer Token: " x_token

    read -p "启用 DryRun 模式? (y/n) [默认: y, 测试时推荐]: " dryrun
    dryrun=${dryrun:-y}

    if [ "$dryrun" = "y" ]; then
        dryrun_value="true"
    else
        dryrun_value="false"
    fi

    # 更新配置文件
    jq ".accounts[0].credentials.accessToken = \"$x_token\" | .accounts[0].credentials.dryRun = \"$dryrun_value\"" "$CONFIG_FILE" > "$CONFIG_FILE.tmp"
    mv "$CONFIG_FILE.tmp" "$CONFIG_FILE"

    echo -e "${GREEN}✓${NC} X API 凭据已配置"
else
    echo -e "${YELLOW}⚠ 跳过 X API 配置${NC}"
fi

echo ""
echo ""

# 配置完成总结
echo "✨ 配置完成！"
echo "============="
echo ""
echo "配置文件: $CONFIG_FILE"
echo ""
echo "接下来的步骤:"
echo ""
echo "1. 查看配置文件确认无误:"
echo "   cat $CONFIG_FILE | jq ."
echo ""
echo "2. 运行数据库迁移 (手动执行 SQL):"
echo "   查看: $SCHEMA_FILE"
echo ""
echo "3. 启动 Content-Ops 服务"
echo ""
echo "4. 访问 Dashboard:"
echo "   http://localhost:18790/content-ops?token=$TOKEN"
echo ""
echo "5. 查看详细文档:"
echo "   cat /passinger/projects/ClawdBot/extensions/content-ops/WIKIPEDIA-X-SETUP.md"
echo ""
echo -e "${GREEN}配置文件已保存并准备就绪！${NC}"
echo ""
