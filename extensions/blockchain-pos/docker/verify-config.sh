#!/bin/bash
# 验证Docker配置文件的正确性

set -e

echo "========================================"
echo "验证区块链Docker配置"
echo "========================================"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查文件是否存在
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        return 0
    else
        echo -e "${RED}✗${NC} $1 (缺失)"
        return 1
    fi
}

# 检查脚本是否可执行
check_executable() {
    if [ -x "$1" ]; then
        echo -e "${GREEN}✓${NC} $1 (可执行)"
        return 0
    else
        echo -e "${YELLOW}⚠${NC} $1 (不可执行)"
        return 1
    fi
}

# 验证JSON格式
check_json() {
    if command -v jq &> /dev/null; then
        if jq empty "$1" 2>/dev/null; then
            echo -e "${GREEN}✓${NC} $1 (有效的JSON)"
            return 0
        else
            echo -e "${RED}✗${NC} $1 (无效的JSON)"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠${NC} jq未安装,跳过JSON验证"
        return 0
    fi
}

# 验证YAML格式
check_yaml() {
    if command -v python3 &> /dev/null; then
        python3 -c "import yaml; yaml.safe_load(open('$1'))" 2>/dev/null
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓${NC} $1 (有效的YAML)"
            return 0
        else
            echo -e "${RED}✗${NC} $1 (无效的YAML)"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠${NC} python3未安装,跳过YAML验证"
        return 0
    fi
}

echo ""
echo "1. 检查必需文件..."
echo "-----------------------------------"
check_file "Dockerfile.geth"
check_file "docker-compose.yml"
check_file "genesis-pos.json"
check_file "init-geth.sh"
check_file "start-geth.sh"
check_file "init-db.sql"
check_file ".env.example"
check_file "README.md"

echo ""
echo "2. 检查脚本权限..."
echo "-----------------------------------"
check_executable "init-geth.sh"
check_executable "start-geth.sh"

echo ""
echo "3. 验证配置文件格式..."
echo "-----------------------------------"
check_json "genesis-pos.json"
check_yaml "docker-compose.yml"

echo ""
echo "4. 检查创世块配置..."
echo "-----------------------------------"
if command -v jq &> /dev/null; then
    CHAIN_ID=$(jq -r '.config.chainId' genesis-pos.json)
    GAS_LIMIT=$(jq -r '.gasLimit' genesis-pos.json)
    CLIQUE_PERIOD=$(jq -r '.config.clique.period' genesis-pos.json)

    echo "Chain ID: $CHAIN_ID"
    echo "Gas Limit: $GAS_LIMIT"
    echo "出块间隔: ${CLIQUE_PERIOD}秒"

    if [ "$CHAIN_ID" -eq 18789 ]; then
        echo -e "${GREEN}✓${NC} Chain ID正确"
    else
        echo -e "${RED}✗${NC} Chain ID应为18789"
    fi
else
    echo -e "${YELLOW}⚠${NC} jq未安装,跳过详细检查"
fi

echo ""
echo "5. 检查Docker Compose配置..."
echo "-----------------------------------"
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓${NC} Docker已安装: $(docker --version)"

    if docker compose version &> /dev/null || docker-compose --version &> /dev/null; then
        echo -e "${GREEN}✓${NC} Docker Compose可用"
    else
        echo -e "${RED}✗${NC} Docker Compose不可用"
    fi
else
    echo -e "${RED}✗${NC} Docker未安装"
fi

echo ""
echo "6. 检查端口占用..."
echo "-----------------------------------"
check_port() {
    PORT=$1
    if command -v netstat &> /dev/null; then
        if netstat -tuln 2>/dev/null | grep -q ":$PORT "; then
            echo -e "${YELLOW}⚠${NC} 端口 $PORT 已被占用"
            return 1
        else
            echo -e "${GREEN}✓${NC} 端口 $PORT 可用"
            return 0
        fi
    elif command -v ss &> /dev/null; then
        if ss -tuln 2>/dev/null | grep -q ":$PORT "; then
            echo -e "${YELLOW}⚠${NC} 端口 $PORT 已被占用"
            return 1
        else
            echo -e "${GREEN}✓${NC} 端口 $PORT 可用"
            return 0
        fi
    else
        echo -e "${YELLOW}⚠${NC} 无法检查端口占用(netstat/ss未安装)"
        return 0
    fi
}

check_port 18545
check_port 18546
check_port 30303
check_port 5432

echo ""
echo "========================================"
echo "验证完成!"
echo "========================================"
echo ""
echo "下一步:"
echo "1. 复制环境变量: cp .env.example .env"
echo "2. 构建镜像: docker compose build"
echo "3. 启动服务: docker compose up -d"
echo "4. 查看日志: docker compose logs -f"
